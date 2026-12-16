import { h } from './dom.js';
import { hostToUnicode } from '../engine/url.js';

export const LINK_VERDICT = {
  ok: 'No obvious problems',
  caution: 'Be careful',
  warn: 'Suspicious link',
  danger: 'Dangerous link',
  unknown: 'Unknown',
};

const SEV_ICON = { high: '!', medium: '!', low: '·', info: 'i', good: '✓' };

function clip(s, n) { return s.length > n ? s.slice(0, n - 1) + '…' : s; }
function decode(s) { try { return decodeURI(s); } catch { return s; } }

export function anatomy(r) {
  if (!r.ok || r.other || !r.host) return h('div', { class: 'anatomy' }, r.input);
  let user = '';
  try { const u = new URL(r.url); if (u.username) user = decodeURIComponent(u.username) + (u.password ? ':' + decodeURIComponent(u.password) : '') + '@'; } catch { /* ignore */ }
  const sub = r.subdomain ? hostToUnicode(r.subdomain) + '.' : '';
  return h('div', { class: 'anatomy', 'aria-label': 'Link broken into parts' },
    h('span', { class: 'a-scheme' }, r.hadScheme ? `${r.scheme}://` : ''),
    user && h('span', { class: 'a-user', title: 'Ignored by the browser' }, user),
    sub && h('span', { class: 'a-sub' }, sub),
    h('span', { class: 'a-domain', title: 'The real website' }, r.registrableUnicode || r.host),
    r.port && h('span', { class: 'a-port' }, ':' + r.port),
    h('span', { class: 'a-path' }, clip(decode(r.path === '/' && !r.query ? '' : r.path), 140)),
    h('span', { class: 'a-query' }, clip(decode(r.query || ''), 120)),
  );
}

export function flagItem(f) {
  return h('li', { class: `flag sev-${f.sev}` },
    h('span', { class: 'sev', 'aria-hidden': 'true' }, SEV_ICON[f.sev] || '!'),
    h('div', null, h('strong', null, f.title), f.detail && h('p', null, f.detail)),
  );
}

export function riskBadge(r) {
  return h('span', { class: `risk-badge verdict-${r.verdict}` }, LINK_VERDICT[r.verdict], ' · ', h('b', null, String(r.risk)), '/100');
}

function externalChecks(r) {
  const url = r.url || r.input;
  return h('div', { class: 'ext-checks' },
    h('a', { class: 'btn ghost sm', href: `https://www.virustotal.com/gui/search/${encodeURIComponent(url)}`, target: '_blank', rel: 'noopener noreferrer' }, 'Check on VirusTotal →'),
    h('a', { class: 'btn ghost sm', href: `https://transparencyreport.google.com/safe-browsing/search?url=${encodeURIComponent(url)}`, target: '_blank', rel: 'noopener noreferrer' }, 'Google Safe Browsing →'),
    h('span', { class: 'muted' }, 'Second opinion: these buttons send only the link (not your message) to that service.'),
  );
}

export function linkCard(r) {
  if (!r.ok) return h('div', { class: 'card link-card' }, h('p', null, r.error || 'That doesn’t look like a link.'));
  const bad = r.flags.filter((f) => f.sev !== 'good');
  const good = r.flags.filter((f) => f.sev === 'good');
  const realLabel = r.hosting ? `Free site on ${r.hosting}` : r.official && r.official.length ? `Belongs to ${r.official[0]}` : 'Not a site we recognise';
  return h('div', { class: `card link-card reveal verdict-${r.verdict}` },
    h('div', { class: 'link-head' }, riskBadge(r)),
    h('div', { class: 'real-site' },
      h('span', { class: 'label' }, 'You would actually be visiting'),
      h('span', { class: 'domain' }, r.registrableUnicode || r.host, r.registrableUnicode !== r.registrable ? h('small', null, `(really: ${r.registrable})`) : null, h('small', null, realLabel)),
    ),
    anatomy(r),
    bad.length ? h('ul', { class: 'flags' }, bad.map(flagItem)) : h('p', { class: 'muted' }, 'We found no warning signs in the address itself. That doesn’t guarantee the page is safe, so check who sent it and why.'),
    good.length ? h('ul', { class: 'flags' }, good.map(flagItem)) : null,
    r.redirectTo && r.redirectTo.ok ? h('div', null, h('p', { class: 'sub-h' }, 'Final destination after the redirect'), anatomy(r.redirectTo)) : null,
    externalChecks(r),
  );
}

export function linkMini(r) {
  const bad = r.flags.filter((f) => f.sev === 'high' || f.sev === 'medium');
  const good = r.flags.filter((f) => f.sev === 'good');
  return h('div', { class: `link-mini verdict-${r.verdict}` },
    h('div', { class: 'link-mini-head' }, h('strong', null, r.registrableUnicode || r.host || r.input), riskBadge(r)),
    anatomy(r),
    bad.length ? h('ul', null, bad.slice(0, 4).map((f) => h('li', null, h('b', null, f.title), ': ', f.detail))) : null,
    !bad.length && good.length ? h('ul', null, good.map((f) => h('li', null, f.title))) : null,
  );
}
