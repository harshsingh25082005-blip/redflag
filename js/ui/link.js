import { h, $ } from './dom.js';
import { inspectUrl } from '../engine/url.js';
import { linkCard } from './linkview.js';

const SAMPLES = [
  'https://paypal.com.account-verify.xyz/login',
  'https://www.amazon.in/gp/your-account/order-history',
  'http://xn--pple-43d.com/verify',
  'https://sbi-kyc-update.web.app',
  'https://bit.ly/3xYz12',
  'https://www.google.com/url?q=https://netfliix-billing.top',
];

export function inspect(value) {
  const out = $('#url-result');
  const v = (value || '').trim();
  if (!v) { out.replaceChildren(); return; }
  out.replaceChildren(linkCard(inspectUrl(v)));
}

export function initLink() {
  const input = $('#url-input');
  $('#url-form').addEventListener('submit', (e) => { e.preventDefault(); inspect(input.value); });
  input.addEventListener('paste', () => setTimeout(() => inspect(input.value), 0));
  let t;
  input.addEventListener('input', () => { clearTimeout(t); t = setTimeout(() => inspect(input.value), 350); });
  $('#url-chips').replaceChildren(...SAMPLES.map((s) => h('button', {
    class: 'chip', type: 'button', onclick: () => { input.value = s; inspect(s); },
  }, s.replace(/^https?:\/\//, '').slice(0, 34) + (s.replace(/^https?:\/\//, '').length > 34 ? '…' : ''))));
  return { setUrl(u) { input.value = u; inspect(u); } };
}
