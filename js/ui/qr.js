import { h, $, toast } from './dom.js';
import { parseQrPayload } from '../engine/qr.js';
import { linkCard, flagItem } from './linkview.js';

const QR_VERDICT = { ok: 'Looks normal', caution: 'Be careful', warn: 'Suspicious', danger: 'Dangerous' };
import { LEVELS } from '../engine/analyzer.js';

let stream = null;
let raf = 0;
let detector = null;
let jsQRLoading = null;

function loadJsQR() {
  if (window.jsQR) return Promise.resolve(window.jsQR);
  if (jsQRLoading) return jsQRLoading;
  jsQRLoading = new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = 'vendor/jsQR.js';
    s.onload = () => resolve(window.jsQR);
    s.onerror = () => reject(new Error('Could not load the QR decoder'));
    document.head.append(s);
  });
  return jsQRLoading;
}

async function getDetector() {
  if (detector !== null) return detector;
  try {
    if ('BarcodeDetector' in window) {
      const formats = await window.BarcodeDetector.getSupportedFormats();
      if (formats.includes('qr_code')) { detector = new window.BarcodeDetector({ formats: ['qr_code'] }); return detector; }
    }
  } catch { /* fall through */ }
  detector = false;
  return detector;
}

async function decodeFrom(source, w, h_) {
  const det = await getDetector();
  if (det) {
    try {
      const codes = await det.detect(source);
      if (codes.length) return codes[0].rawValue;
    } catch { /* fall back to jsQR */ }
  }
  const jsQR = await loadJsQR();
  const canvas = $('#qr-canvas');
  const scale = Math.min(1, 1000 / Math.max(w, h_));
  canvas.width = Math.round(w * scale);
  canvas.height = Math.round(h_ * scale);
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(source, 0, 0, canvas.width, canvas.height);
  const img = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const res = jsQR(img.data, img.width, img.height, { inversionAttempts: 'attemptBoth' });
  return res ? res.data : null;
}

function stopCamera() {
  cancelAnimationFrame(raf);
  if (stream) stream.getTracks().forEach((t) => t.stop());
  stream = null;
  const vp = $('#qr-viewport');
  vp.classList.remove('live');
  $('#qr-video').srcObject = null;
  $('#qr-camera').textContent = 'Start camera';
}

async function startCamera() {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { toast('Camera not available here. Try uploading a photo.'); return; }
  try {
    stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 1280 } }, audio: false });
  } catch {
    toast('Camera permission was blocked. You can upload a photo instead.');
    return;
  }
  const vp = $('#qr-viewport');
  vp.querySelector('img.qr-preview')?.remove();
  const video = $('#qr-video');
  video.srcObject = stream;
  await video.play().catch(() => {});
  vp.classList.add('live');
  $('#qr-camera').textContent = 'Stop camera';
  let last = 0;
  let busy = false;
  const tick = async (t) => {
    if (!stream) return;
    raf = requestAnimationFrame(tick);
    if (busy || t - last < 220 || video.readyState < 2) return;
    last = t; busy = true;
    try {
      const data = await decodeFrom(video, video.videoWidth, video.videoHeight);
      if (data) {
        if (navigator.vibrate) navigator.vibrate(60);
        stopCamera();
        explain(data);
      }
    } catch (e) { toast(e.message); stopCamera(); }
    busy = false;
  };
  raf = requestAnimationFrame(tick);
}

async function decodeFile(file) {
  if (!file || !file.type.startsWith('image/')) { toast('That’s not an image'); return; }
  stopCamera();
  const url = URL.createObjectURL(file);
  const vp = $('#qr-viewport');
  vp.querySelector('img.qr-preview')?.remove();
  const img = h('img', { class: 'qr-preview', alt: 'Uploaded image', src: url });
  vp.append(img);
  vp.classList.add('live');
  try {
    await img.decode();
    const data = await decodeFrom(img, img.naturalWidth, img.naturalHeight);
    if (data) explain(data);
    else {
      $('#qr-result').replaceChildren(h('div', { class: 'card reveal' }, h('h3', null, 'No QR code found'), h('p', { class: 'muted' }, 'Try a sharper, closer photo with the whole code visible and good lighting.')));
    }
  } catch (e) {
    toast(e.message || 'Couldn’t read that image');
  }
  vp.classList.remove('live');
}

const KIND_ICON = { upi: '💸', emv: '🏪', crypto: '🪙', url: '🔗', wifi: '📶', contact: '👤', tel: '📞', sms: '💬', email: '✉️', geo: '📍', otp: '🔑', app: '📲', text: '📝' };

function fieldList(fields) {
  const labels = { payee: 'Pays to (UPI ID)', name: 'Display name', amount: 'Amount', currency: 'Currency', note: 'Note', merchant: 'Merchant', city: 'City', address: 'Wallet address', label: 'Label', message: 'Message', ssid: 'Network name', security: 'Security', password: 'Password', phone: 'Phone', email: 'Email', org: 'Organisation', url: 'Website', number: 'Number', body: 'Message', to: 'To', subject: 'Subject', lat: 'Latitude', lon: 'Longitude', account: 'Account', issuer: 'Issuer', site: 'Website', target: 'Target', hidden: 'Hidden network' };
  const rows = Object.entries(fields).filter(([k, v]) => v !== '' && v != null && v !== false && k !== 'mode');
  if (!rows.length) return null;
  return h('dl', { class: 'kv' }, rows.flatMap(([k, v]) => [h('dt', null, labels[k] || k), h('dd', null, String(v))]));
}

export function explain(data) {
  const r = parseQrPayload(data);
  const out = $('#qr-result');
  const parts = [];
  const badge = h('span', { class: `risk-badge verdict-${r.verdict}` }, QR_VERDICT[r.verdict], ' · ', h('b', null, String(r.risk)), '/100');
  parts.push(h('div', { class: 'link-head' }, h('h3', null, h('span', { 'aria-hidden': 'true' }, KIND_ICON[r.kind] || '🔳', ' '), r.title), badge));

  if (r.direction === 'send') {
    const amt = r.fields.amount ? `${r.fields.currency === 'INR' || !r.fields.currency ? '₹' : ''}${r.fields.amount}${r.fields.currency && r.fields.currency !== 'INR' ? ' ' + r.fields.currency : ''}` : 'money';
    const who = r.fields.name || r.fields.merchant || r.fields.payee || r.fields.address || 'someone';
    parts.push(h('div', { class: 'money-banner' },
      h('span', { class: 'big', 'aria-hidden': 'true' }, '💸'),
      h('div', null, h('strong', null, `Scanning this SENDS ${amt} to ${who}.`), h('p', null, 'A QR code can only take money out of your account. If someone told you to scan it to receive money, a refund or a prize, it’s a scam.')),
    ));
  }
  const fl = fieldList(r.fields);
  if (fl) parts.push(fl);
  const flags = r.flags.filter((f) => f.sev !== 'info' || r.kind !== 'url');
  if (flags.length) parts.push(h('ul', { class: 'flags', style: { marginTop: '14px' } }, flags.map(flagItem)));

  const card = h('div', { class: `card reveal verdict-${r.verdict}` }, parts);
  const extra = [];
  if (r.url) extra.push(linkCard(r.url));
  if (r.analysis) {
    extra.push(h('div', { class: 'card reveal', style: { padding: '18px' } },
      h('p', null, h('b', null, LEVELS[r.analysis.level].label), ` (${r.analysis.score}/100)`),
      r.analysis.findings.length ? h('ul', { class: 'flags', style: { marginTop: '10px' } }, r.analysis.findings.slice(0, 5).map((f) => flagItem({ ...f, detail: f.link ? f.detail : f.detail }))) : h('p', { class: 'muted' }, 'No warning signs in this text.'),
      h('pre', { class: 'annotated', style: { marginTop: '12px' } }, r.raw),
    ));
  }
  out.replaceChildren(h('div', { style: { display: 'grid', gap: '14px' } }, card, extra));
  out.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

export function initQr() {
  $('#qr-camera').addEventListener('click', () => (stream ? stopCamera() : startCamera()));
  $('#qr-file').addEventListener('change', (e) => { decodeFile(e.target.files[0]); e.target.value = ''; });
  $('#qr-text-form').addEventListener('submit', (e) => { e.preventDefault(); const v = $('#qr-text').value.trim(); if (v) explain(v); });
  document.addEventListener('paste', (e) => {
    if (location.hash.replace('#', '').split('/')[0] !== 'qr') return;
    const item = [...(e.clipboardData?.items || [])].find((i) => i.type.startsWith('image/'));
    if (item) { e.preventDefault(); decodeFile(item.getAsFile()); }
  });
  // drag & drop
  const vp = $('#qr-viewport');
  vp.addEventListener('dragover', (e) => { e.preventDefault(); });
  vp.addEventListener('drop', (e) => { e.preventDefault(); decodeFile(e.dataTransfer.files[0]); });
  return { stop: stopCamera };
}
