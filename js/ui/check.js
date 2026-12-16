import { h, svg, $, $$, toast, shareOrCopy, siteUrl, animateNumber } from './dom.js';
import { analyzeMessage, LEVELS } from '../engine/analyzer.js';
import { SCAM_BY_ID } from '../data/scams.js';
import { linkMini } from './linkview.js';
import { reportList, countrySelect, onCountry, getCountry } from './help.js';

const EXAMPLES = [
  { id: 'delivery', label: '📦 Parcel' },
  { id: 'kyc', label: '🪪 KYC block' },
  { id: 'upi', label: '📲 Scan to receive' },
  { id: 'family', label: '👨‍👩‍👧 Hi Mum' },
  { id: 'job', label: '🧑‍💻 Part-time job' },
  { id: 'authority', label: '👮 Digital arrest' },
  { id: 'toll', label: '🚗 Unpaid toll' },
  { id: 'takeover', label: '🔐 Code by mistake' },
  { id: '_legit', label: '✅ A real OTP', text: '482913 is your OTP for login to HDFC Bank NetBanking. Valid for 5 mins. Do not share it with anyone. -HDFC Bank' },
];

const SEV_ICON = { high: '!', medium: '!', low: '·' };
let refreshReport = null;
onCountry(() => refreshReport && refreshReport());
const step = (...c) => h('li', null, h('span', null, c));

function gauge(score) {
  const el = svg(`<svg viewBox="0 0 200 112" role="img" aria-label="Risk score ${score} out of 100">
    <defs><linearGradient id="rfg" gradientUnits="userSpaceOnUse" x1="20" y1="0" x2="180" y2="0">
      <stop offset="0" stop-color="#21b87a"/><stop offset=".42" stop-color="#f5b83d"/><stop offset=".7" stop-color="#ff8a3d"/><stop offset="1" stop-color="#ff4d4f"/></linearGradient></defs>
    <path class="track" d="M20 100 A80 80 0 0 1 180 100" fill="none" stroke-width="14" stroke-linecap="round"/>
    <path class="arc" d="M20 100 A80 80 0 0 1 180 100" fill="none" stroke="url(#rfg)" stroke-width="14" stroke-linecap="round" stroke-dasharray="251.33" stroke-dashoffset="251.33" style="transition: stroke-dashoffset 1.1s cubic-bezier(.2,.9,.2,1)"/>
    <g class="needle" style="transform: rotate(-90deg)"><line x1="100" y1="100" x2="100" y2="36"/><circle cx="100" cy="100" r="7"/></g>
  </svg>`);
  requestAnimationFrame(() => requestAnimationFrame(() => {
    el.querySelector('.arc').style.strokeDashoffset = String(251.33 * (1 - score / 100));
    el.querySelector('.needle').style.transform = `rotate(${-90 + score * 1.8}deg)`;
  }));
  return el;
}

function annotated(text, highlights) {
  const box = h('div', { class: 'annotated', tabindex: '0', 'aria-label': 'Your message with warning signs highlighted' });
  let pos = 0;
  highlights.forEach((m, i) => {
    if (m.start > pos) box.append(text.slice(pos, m.start));
    if (m.hidden) {
      box.append(h('span', { class: 'hl hl-hidden', title: 'Invisible character', 'data-start': m.start, 'data-end': m.end }));
    } else {
      box.append(h('mark', { class: `hl hl-${m.sev}`, title: m.titles.join(' · '), 'data-start': m.start, 'data-end': m.end, 'data-i': i }, text.slice(m.start, m.end)));
    }
    pos = Math.max(pos, m.end);
  });
  if (pos < text.length) box.append(text.slice(pos));
  return box;
}

function pulseRanges(ranges) {
  const marks = $$('#result .hl');
  let first = null;
  for (const mk of marks) {
    const s = +mk.dataset.start, e = +mk.dataset.end;
    if (ranges.some(([a, b]) => s < b && e > a)) {
      mk.classList.remove('pulse');
      void mk.offsetWidth;
      mk.classList.add('pulse');
      first = first || mk;
    }
  }
  if (first) first.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
}

function findingItem(f) {
  const li = h('li', { class: `flag sev-${f.sev}`, tabindex: f.ranges.length ? '0' : null, 'data-target': f.ranges.length ? '1' : null },
    h('span', { class: 'sev', 'aria-hidden': 'true' }, SEV_ICON[f.sev] || '!'),
    h('div', null,
      h('strong', null, f.title),
      h('p', null, f.link ? 'This link has warning signs:' : f.detail),
      f.reasons ? h('ul', { class: 'reasons' }, f.reasons.map((r) => h('li', null, r.title))) : null,
      !f.link && f.evidence && f.evidence.length ? h('div', { class: 'evidence' }, f.evidence.map((e) => h('q', { title: e }, e))) : null,
    ),
  );
  if (f.ranges.length) {
    const go = () => pulseRanges(f.ranges);
    li.addEventListener('click', go);
    li.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
  }
  return li;
}

function nextSteps(a) {
  const arche = a.archetype && SCAM_BY_ID[a.archetype.id];
  const steps = [];
  if (a.level === 'danger' || a.level === 'warn') {
    steps.push(step(h('b', null, 'Don’t click, reply or call back.'), ' Even replying “STOP” tells scammers your number is active.'));
    steps.push(step(h('b', null, 'Don’t pay, scan a QR or share any code.'), ' No real company or official needs your OTP, PIN or password.'));
    if (arche) steps.push(step(h('b', null, 'For this type of scam: '), arche.doInstead));
    else steps.push(step(h('b', null, 'Check independently.'), ' Open the official app or type the website yourself, or call a number you already trust.'));
    steps.push(step(h('b', null, 'Report it, then block and delete.'), ' Reporting helps get the number or site shut down for everyone.'));
    steps.push(step(h('b', null, 'Already clicked, paid or shared something? '), h('a', { href: '#help' }, 'Here’s what to do right now →')));
  } else if (a.level === 'caution') {
    steps.push(step(h('b', null, 'Treat it with suspicion.'), ' Some signs here are common in scams, though it could be genuine.'));
    steps.push(step(h('b', null, 'Verify through another channel.'), ' Contact the sender or company using details you already have, not the ones in this message.'));
    if (arche) steps.push(step(h('b', null, 'Tip: '), arche.doInstead));
    steps.push(step(h('b', null, 'Never share codes or pay to “unlock” anything.'), ' That’s where most scams end up.'));
  } else {
    steps.push(step(h('b', null, 'Looks normal,'), ' but stay alert if the conversation later turns to money, codes, apps or urgency.'));
    steps.push(step(h('b', null, 'Still unsure?'), ' Contact the sender through a channel you already trust.'));
  }
  const reportBox = h('div', { class: 'report-box' });
  const renderReport = () => reportBox.replaceChildren(
    h('h4', null, 'Report it', countrySelect()),
    reportList(getCountry()),
  );
  renderReport();
  refreshReport = () => reportBox.isConnected && renderReport();
  return h('div', { class: `card next level-${a.level}` },
    h('div', null, h('h3', { class: 'sub-h', style: { marginTop: '0' } }, 'What to do now'), h('ol', { class: 'steps' }, steps)),
    a.level === 'safe' ? h('div', { class: 'report-box' }, h('h4', null, 'Got a different message?'), h('p', { class: 'muted small' }, 'Scammers often send a harmless first message, then follow up. Check every message that asks for money, codes or an app install.')) : reportBox,
  );
}

function summaryText(a) {
  const lines = [`${a.level === 'safe' ? '✅' : '🚩'} RedFlag check: ${LEVELS[a.level].label} (${a.score}/100)`];
  if (a.archetype && SCAM_BY_ID[a.archetype.id]) lines.push(`Looks like: ${SCAM_BY_ID[a.archetype.id].name}`);
  const top = a.findings.filter((f) => f.sev !== 'low').slice(0, 4);
  if (top.length) { lines.push('Red flags:'); top.forEach((f) => lines.push(`• ${f.title}`)); }
  lines.push('Check suspicious messages privately (nothing is uploaded):');
  return lines.join('\n');
}

function verdictSub(a) {
  const n = a.findings.length;
  const highs = a.findings.filter((f) => f.sev === 'high').length;
  if (a.level === 'safe') return n ? `We found ${n} minor sign${n > 1 ? 's' : ''}, nothing that strongly suggests a scam. Still, never share codes or pay through a link you didn’t expect.` : 'We didn’t find the usual scam signs. That doesn’t prove it’s safe, so stay alert if it asks for money, codes or an app.';
  if (a.level === 'caution') return `We found ${n} warning sign${n > 1 ? 's' : ''}. It may be genuine, but check it independently before you act.`;
  return `We found ${n} red flag${n > 1 ? 's' : ''}${highs ? `, ${highs} of them serious` : ''}. Don’t click, pay or share anything.`;
}

export function renderAnalysis(text, { scroll = false } = {}) {
  const root = $('#result');
  const a = analyzeMessage(text);
  if (!a) { root.replaceChildren(); return null; }
  const level = LEVELS[a.level];
  const arche = a.archetype && SCAM_BY_ID[a.archetype.id];
  const num = h('span', null, '0');

  const verdict = h('div', { class: `card verdict level-${a.level} reveal` },
    h('div', { class: 'gauge' }, gauge(a.score), h('div', { class: 'gauge-num' }, num, h('small', null, ' / 100'))),
    h('div', null,
      h('p', { class: 'eyebrow' }, 'Risk score'),
      h('h2', null, level.label),
      h('p', { class: 'verdict-sub' }, verdictSub(a)),
      arche && a.level !== 'safe' ? h('a', { class: 'arche-tag', href: `#guide/${arche.id}` }, h('span', { 'aria-hidden': 'true' }, arche.icon), `Looks like: ${arche.name}`, h('span', { class: 'muted' }, '→')) : null,
      h('div', { class: 'verdict-actions' },
        a.level !== 'safe' ? h('button', { class: 'btn ghost sm', type: 'button', onclick: () => shareOrCopy({ title: 'RedFlag scam check', text: summaryText(a), url: siteUrl() }) }, 'Warn someone / share result') : null,
        h('button', { class: 'btn ghost sm', type: 'button', onclick: () => { const t = $('#msg'); t.value = ''; t.dispatchEvent(new Event('input')); t.focus(); window.scrollTo({ top: 0, behavior: 'smooth' }); } }, 'Check another message'),
      ),
    ),
  );
  animateNumber(num, a.score);

  const legend = h('div', { class: 'legend' },
    h('span', null, h('i', { style: { background: 'var(--red)' } }), 'Serious'),
    h('span', null, h('i', { style: { background: 'var(--orange)' } }), 'Warning'),
    h('span', null, h('i', { style: { background: 'var(--amber)' } }), 'Minor'),
  );
  const textPanel = h('div', { class: 'card panel reveal' },
    h('h3', null, 'Your message, annotated'),
    annotated(text, a.highlights),
    a.highlights.length ? legend : h('p', { class: 'muted small', style: { marginTop: '10px' } }, 'Nothing to highlight.'),
  );

  const flagsPanel = h('div', { class: 'card panel reveal' },
    h('h3', null, a.findings.length ? 'Red flags' : 'Red flags', h('span', { class: 'count' }, String(a.findings.length))),
    a.findings.length ? h('ol', { class: 'flags' }, a.findings.map(findingItem)) : h('p', { class: 'muted' }, 'None of our checks were triggered.'),
    a.good.length && (a.level === 'safe' || a.level === 'caution') ? [h('p', { class: 'sub-h' }, 'Good signs'), h('ul', { class: 'goods' }, a.good.map((g) => h('li', null, g)))] : null,
    a.findings.some((f) => f.ranges.length) ? h('p', { class: 'muted small', style: { marginTop: '12px' } }, 'Tip: tap a red flag to see it in your message.') : null,
  );

  const parts = [verdict, h('div', { class: 'result-grid' }, textPanel, flagsPanel)];
  if (a.links.length) {
    parts.push(h('div', { class: 'card panel reveal' },
      h('h3', null, 'Links inside', h('span', { class: 'count' }, String(a.links.length))),
      a.links.map((l) => linkMini(l.report)),
      h('p', { class: 'muted small', style: { marginTop: '10px' } }, 'We never open these links. Everything is worked out from the address itself.'),
    ));
  }
  parts.push(nextSteps(a));
  root.replaceChildren(...parts);
  if (scroll) verdict.scrollIntoView({ behavior: 'smooth', block: 'start' });
  return a;
}

export function initCheck() {
  const ta = $('#msg');
  const btnClear = $('#btn-clear');
  const count = $('#char-count');
  let timer;

  const update = () => {
    const v = ta.value;
    btnClear.hidden = !v;
    const words = (v.match(/\S+/g) || []).length;
    count.textContent = v ? `${words} word${words === 1 ? '' : 's'} · checked on your device` : '';
  };
  const run = (scroll) => { clearTimeout(timer); if (ta.value.trim()) renderAnalysis(ta.value, { scroll }); else $('#result').replaceChildren(); };

  ta.addEventListener('input', () => {
    update();
    clearTimeout(timer);
    if (!ta.value.trim()) { $('#result').replaceChildren(); return; }
    if (ta.value.trim().length >= 12) timer = setTimeout(() => run(false), 450);
  });
  ta.addEventListener('paste', () => setTimeout(() => { update(); run(true); }, 0));
  ta.addEventListener('keydown', (e) => { if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); run(true); } });
  $('#btn-check').addEventListener('click', () => { if (!ta.value.trim()) { ta.focus(); toast('Paste a message first'); return; } run(true); });
  btnClear.addEventListener('click', () => { ta.value = ''; update(); run(false); ta.focus(); });
  $('#btn-paste').addEventListener('click', async () => {
    try {
      const t = await navigator.clipboard.readText();
      if (!t) { toast('Clipboard is empty'); return; }
      ta.value = t; update(); run(true);
    } catch { toast('Allow clipboard access, or press Ctrl/⌘+V in the box'); ta.focus(); }
  });

  $('#example-chips').replaceChildren(...EXAMPLES.map((ex) => h('button', {
    class: 'chip', type: 'button',
    onclick: () => { ta.value = ex.text || SCAM_BY_ID[ex.id].example; update(); run(true); },
  }, ex.label)));

  return { setText(text, scroll = true) { ta.value = text; update(); run(scroll); } };
}
