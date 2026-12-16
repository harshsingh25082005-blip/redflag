import { h, $, store } from './dom.js';
import { COUNTRIES, RECOVERY, GOLDEN_RULES } from '../data/help.js';

export function detectCountry() {
  const saved = store.get('country');
  if (saved && COUNTRIES.some((c) => c.id === saved)) return saved;
  let tz = '';
  try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch { /* ignore */ }
  const lang = (navigator.language || '').toLowerCase();
  if (/kolkata|calcutta/i.test(tz) || lang.endsWith('-in') || lang.startsWith('hi')) return 'in';
  if (/^australia\//i.test(tz) || lang.endsWith('-au')) return 'au';
  if (/^europe\/london/i.test(tz) || lang.endsWith('-gb')) return 'uk';
  if (/toronto|vancouver|winnipeg|halifax|edmonton|regina|st_johns|montreal/i.test(tz) || lang.endsWith('-ca')) return 'ca';
  if (/^america\//i.test(tz) || lang === 'en-us') return 'us';
  return 'other';
}

let current = null;
const listeners = new Set();
export function getCountry() { return current || (current = detectCountry()); }
export function setCountry(id) { current = id; store.set('country', id); listeners.forEach((fn) => fn(id)); }
export function onCountry(fn) { listeners.add(fn); }

export function countryById(id) { return COUNTRIES.find((c) => c.id === id) || COUNTRIES[COUNTRIES.length - 1]; }

export function reportList(country) {
  const c = countryById(country);
  const items = [];
  if (c.urgent) items.push(h('li', null, c.urgent.tel ? h('a', { href: `tel:${c.urgent.tel}` }, c.urgent.label) : h('b', null, c.urgent.label), h('span', null, c.urgent.note)));
  for (const r of c.report.slice(0, 3)) items.push(h('li', null, r.href ? h('a', { href: r.href, target: '_blank', rel: 'noopener noreferrer' }, r.label + ' →') : h('b', null, r.label), h('span', null, r.note)));
  return h('ul', { class: 'report-list' }, items);
}

export function countrySelect(onChange) {
  const sel = h('select', { 'aria-label': 'Country' }, COUNTRIES.map((c) => h('option', { value: c.id, selected: c.id === getCountry() }, `${c.flag} ${c.name}`)));
  sel.addEventListener('change', () => { setCountry(sel.value); onChange && onChange(sel.value); });
  return sel;
}

export function initHelp() {
  const picker = $('#country-picker');
  const panel = $('#country-panel');
  const renderPicker = () => {
    picker.replaceChildren(...COUNTRIES.map((c) => h('button', {
      class: 'chip', type: 'button', role: 'tab', 'aria-selected': String(c.id === getCountry()),
      onclick: () => { setCountry(c.id); },
    }, `${c.flag} ${c.name}`)));
  };
  const renderPanel = () => {
    const c = countryById(getCountry());
    panel.replaceChildren(
      h('div', { class: 'urgent reveal' },
        h('span', { class: 'big', 'aria-hidden': 'true' }, '🚨'),
        h('div', null, h('strong', null, c.urgent.label), h('p', null, c.urgent.note)),
        c.urgent.tel ? h('a', { class: 'btn', href: `tel:${c.urgent.tel}` }, `Call ${c.urgent.tel.length > 6 ? c.urgent.tel.replace(/^1(\d{3})(\d{3})(\d{4})$/, '1-$1-$2-$3') : c.urgent.tel}`) : null,
      ),
      h('div', { class: 'report-cards' }, c.report.map((r) => h('div', { class: 'card report-card' },
        r.href ? h('a', { href: r.href, target: '_blank', rel: 'noopener noreferrer' }, r.label + ' →') : h('strong', null, r.label),
        h('p', null, r.note),
      ))),
    );
  };
  renderPicker();
  renderPanel();
  onCountry(() => { renderPicker(); renderPanel(); });

  $('#recovery').replaceChildren(...RECOVERY.map((r, i) => h('details', { class: 'card', open: i === 0 },
    h('summary', null, h('span', { class: 'ico', 'aria-hidden': 'true' }, r.icon), r.title),
    h('ol', { class: 'steps' }, r.steps.map((s) => h('li', null, s))),
  )));
  $('#rules').replaceChildren(...GOLDEN_RULES.map((r) => h('div', { class: 'card rule' }, h('span', { class: 'ico', 'aria-hidden': 'true' }, r.icon), h('h3', null, r.title), h('p', null, r.text))));
}
