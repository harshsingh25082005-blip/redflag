import { h, $ } from './dom.js';
import { SCAMS } from '../data/scams.js';

const REGIONS = ['All', 'India', 'US', 'UK', 'Global'];

export function initGuide({ onAnalyze }) {
  let region = 'All';
  let query = '';
  const grid = $('#guide-grid');
  const filter = $('#guide-filter');

  const card = (s) => h('article', { class: 'card scam-card', id: `scam-${s.id}` },
    h('div', { class: 'scam-top' },
      h('span', { class: 'scam-icon', 'aria-hidden': 'true' }, s.icon),
      h('div', null, h('h3', null, s.name), h('span', { class: 'scam-where' }, s.where.join(' · '))),
    ),
    h('p', { class: 'scam-hook' }, s.hook),
    h('details', null,
      h('summary', null, 'How it works & how to spot it'),
      h('div', { class: 'scam-body' },
        h('p', null, s.how),
        h('div', null, h('b', null, 'Tell-tale signs'), h('ul', null, s.signs.map((x) => h('li', null, x)))),
        h('div', { class: 'example' }, h('b', null, 'Real example: '), s.example),
        h('div', { class: 'instead' }, h('b', null, 'Do this instead: '), s.doInstead),
        h('button', { class: 'btn ghost sm', type: 'button', onclick: () => onAnalyze(s.example) }, 'Analyse this example →'),
      ),
    ),
  );

  const render = () => {
    const q = query.toLowerCase();
    const list = SCAMS.filter((s) => (region === 'All' || s.where.includes(region) || (region !== 'India' && s.where.includes('Global')))
      && (!q || [s.name, s.hook, s.how, s.example, ...s.signs].join(' ').toLowerCase().includes(q)));
    grid.replaceChildren(...(list.length ? list.map(card) : [h('p', { class: 'empty' }, 'No scams match that search.')]));
  };
  const renderFilter = () => filter.replaceChildren(...REGIONS.map((r) => h('button', {
    class: 'chip', type: 'button', 'aria-pressed': String(r === region), onclick: () => { region = r; renderFilter(); render(); },
  }, r)));

  $('#guide-search').addEventListener('input', (e) => { query = e.target.value.trim(); render(); });
  renderFilter();
  render();

  return {
    open(id) {
      region = 'All'; query = ''; $('#guide-search').value = ''; renderFilter(); render();
      const el = document.getElementById(`scam-${id}`);
      if (el) {
        el.querySelector('details').open = true;
        setTimeout(() => el.scrollIntoView({ behavior: 'smooth', block: 'center' }), 60);
      }
    },
  };
}
