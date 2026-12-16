// Explains what a QR code will actually do before you act on it.
import { inspectUrl } from './url.js';
import { analyzeMessage } from './analyzer.js';

const BAIT_NOTE = /(refund|cash\s?back|prize|reward|receive|winning|lottery|kyc|bonus|credit(ed)?|claim|gift|lucky|return|advance|verify|verification|unlock|release)/i;
const OFFICIAL_NAME = /(bank|rbi|npci|government|govt|police|income tax|customer care|support|helpdesk|refund|amazon|flipkart|paytm|phonepe|google|sbi|hdfc|icici|axis|electricity|courier|customs|army)/i;

function params(query) {
  const out = {};
  for (const part of query.split('&')) {
    if (!part) continue;
    const [k, ...v] = part.split('=');
    let val = v.join('=');
    try { val = decodeURIComponent(val.replace(/\+/g, ' ')); } catch { /* keep raw */ }
    out[k.toLowerCase()] = val;
  }
  return out;
}

function finalize(r) {
  let keep = 1;
  for (const f of r.flags) keep *= 1 - (f.w || 0);
  const base = Math.round((1 - keep) * 100);
  r.risk = Math.max(r.risk || 0, base);
  r.verdict = r.risk >= 60 ? 'danger' : r.risk >= 30 ? 'warn' : r.risk >= 12 ? 'caution' : 'ok';
  return r;
}

// EMV merchant-presented QR (Bharat QR, PIX, PayNow, DuitNow …): TLV "IDLLVALUE"
function parseEmv(s) {
  const tags = {};
  let i = 0;
  while (i + 4 <= s.length) {
    const id = s.slice(i, i + 2);
    const len = parseInt(s.slice(i + 2, i + 4), 10);
    if (Number.isNaN(len)) break;
    tags[id] = s.slice(i + 4, i + 4 + len);
    i += 4 + len;
  }
  return tags;
}

export function parseQrPayload(raw) {
  const text = String(raw || '').trim();
  const r = { raw: text, kind: 'text', title: 'Text', fields: {}, flags: [], risk: 0 };
  const add = (sev, w, title, detail) => r.flags.push({ sev, w, title, detail });
  if (!text) return finalize(r);

  // UPI
  if (/^upi:\/\//i.test(text)) {
    const q = params(text.split('?').slice(1).join('?'));
    Object.assign(r, { kind: 'upi', title: 'UPI payment request' });
    r.fields = { payee: q.pa || '', name: q.pn || '', amount: q.am || '', currency: q.cu || 'INR', note: q.tn || '', mode: q.mode || '' };
    r.direction = 'send';
    if (!q.pa) add('high', 0.4, 'No payee address', 'This UPI code has no payee. It’s malformed or tampered with.');
    if (q.am) add('low', 0.1, `Amount is pre-filled: ${q.cu === 'INR' || !q.cu ? '₹' : ''}${q.am}`, 'Scanning this and entering your PIN will send exactly this amount.');
    if (q.tn && BAIT_NOTE.test(q.tn)) add('high', 0.55, `The note says “${q.tn}”`, 'This is bait. A UPI QR can only TAKE money from you. You never scan a QR or enter your PIN to receive a refund, prize or payment.');
    if (q.pn && OFFICIAL_NAME.test(q.pn) && !/^[\w.-]+@(ok(sbi|hdfcbank|icici|axis)|ybl|paytm|ibl|axl)$/i.test('')) add('medium', 0.25, `Payee name sounds official: “${q.pn}”`, 'Anyone can set any display name on a UPI ID. Check the actual UPI ID before paying.');
    if (q.pa && /^\d{10}@/.test(q.pa)) add('info', 0, 'Personal UPI ID (mobile number)', 'This pays an individual’s account, not a registered business.');
    return finalize(r);
  }

  // EMV merchant QR (starts with payload format indicator "000201")
  if (/^000201/.test(text)) {
    const t = parseEmv(text);
    Object.assign(r, { kind: 'emv', title: 'Shop payment QR (EMV / Bharat QR)' });
    r.fields = { merchant: t['59'] || '', city: t['60'] || '', amount: t['54'] || '', currency: t['53'] === '356' ? 'INR' : t['53'] === '986' ? 'BRL' : t['53'] || '' };
    r.direction = 'send';
    if (t['54']) add('low', 0.1, `Amount is pre-filled: ${t['54']}`, 'Scanning this will send this amount to the merchant.');
    if (t['59'] && OFFICIAL_NAME.test(t['59'])) add('medium', 0.2, `Merchant name sounds official: “${t['59']}”`, 'Make sure you are paying the business you think you are.');
    return finalize(r);
  }

  // Crypto
  const crypto = text.match(/^(bitcoin|ethereum|litecoin|dogecoin|tron|solana|bitcoincash|monero|usdt):([^?]+)(\?.*)?$/i);
  if (crypto) {
    const q = params((crypto[3] || '').slice(1));
    Object.assign(r, { kind: 'crypto', title: `${crypto[1][0].toUpperCase()}${crypto[1].slice(1).toLowerCase()} payment request` });
    r.fields = { address: crypto[2], amount: q.amount || q.value || '', label: q.label || '', message: q.message || '' };
    r.direction = 'send';
    add('medium', 0.35, 'Crypto payments can’t be reversed', 'Once sent, crypto is gone for good. Police, tax offices, utilities and real businesses do not demand crypto payments.');
    if (/(refund|prize|reward|airdrop|bonus|giveaway|double)/i.test(`${q.label} ${q.message}`)) add('high', 0.5, 'Giveaway/refund bait', 'Crypto “giveaways” and “refunds” that ask you to send first are always scams.');
    return finalize(r);
  }

  // Wi-Fi
  if (/^WIFI:/i.test(text)) {
    const get = (k) => { const m = text.match(new RegExp(`[;:]${k}:((?:\\\\.|[^;])*)`, 'i')); return m ? m[1].replace(/\\(.)/g, '$1') : ''; };
    Object.assign(r, { kind: 'wifi', title: 'Wi-Fi network' });
    r.fields = { ssid: get('S'), security: get('T') || 'nopass', password: get('P'), hidden: /H:true/i.test(text) };
    if (!get('T') || /nopass/i.test(get('T'))) add('low', 0.1, 'Open network (no password)', 'Anyone nearby can see unencrypted traffic. Avoid banking or logging in on it.');
    add('info', 0, 'Joins a Wi-Fi network', 'Fake “free Wi-Fi” QR codes in public places can route your traffic through an attacker. Only join networks you trust.');
    return finalize(r);
  }

  // Contacts
  if (/^BEGIN:VCARD/i.test(text) || /^MECARD:/i.test(text)) {
    const grab = (re) => { const m = text.match(re); return m ? m[1].trim() : ''; };
    Object.assign(r, { kind: 'contact', title: 'Contact card' });
    r.fields = {
      name: grab(/(?:^|\n)FN[^:]*:(.+)/i) || grab(/N:([^;\n]+)/i),
      phone: grab(/TEL[^:]*:([^;\n]+)/i), email: grab(/EMAIL[^:]*:([^;\n]+)/i), org: grab(/ORG[^:]*:([^;\n]+)/i), url: grab(/URL[^:]*:([^\n;]+(?::\/\/[^\n;]+)?)/i),
    };
    if (r.fields.url) { r.url = inspectUrl(r.fields.url); r.risk = r.url.risk; }
    return finalize(r);
  }

  // Phone / SMS / email / geo / 2FA
  let m;
  if ((m = text.match(/^tel:(.+)$/i))) { Object.assign(r, { kind: 'tel', title: 'Phone call' }); r.fields = { number: m[1] }; add('info', 0, 'Calls a phone number', 'Scam QR codes on posters or parking meters sometimes lead to fake “support” lines.'); return finalize(r); }
  if ((m = text.match(/^(?:smsto|sms):([^:?]*)[:?]?(?:body=)?(.*)$/i))) {
    Object.assign(r, { kind: 'sms', title: 'Send a text message' }); r.fields = { number: m[1], body: decodeURIComponent(m[2] || '') };
    if (/^\d{4,6}$/.test(m[1])) add('medium', 0.25, 'Short code', 'Texting a short code can sign you up to a premium-rate subscription.');
    return finalize(r);
  }
  if ((m = text.match(/^mailto:([^?]+)(\?.*)?$/i))) { Object.assign(r, { kind: 'email', title: 'Write an email' }); const q = params((m[2] || '').slice(1)); r.fields = { to: decodeURIComponent(m[1]), subject: q.subject || '', body: q.body || '' }; return finalize(r); }
  if ((m = text.match(/^geo:([-\d.]+),([-\d.]+)/i))) { Object.assign(r, { kind: 'geo', title: 'Map location' }); r.fields = { lat: m[1], lon: m[2] }; return finalize(r); }
  if (/^otpauth(-migration)?:\/\//i.test(text)) {
    Object.assign(r, { kind: 'otp', title: 'Two-factor (2FA) secret' });
    const label = decodeURIComponent((text.match(/^otpauth:\/\/[^/]+\/([^?]+)/i) || [])[1] || '');
    r.fields = { account: label, issuer: params(text.split('?')[1] || '').issuer || '' };
    add('medium', 0.3, 'Contains a login secret', 'This QR holds the key that generates your 2FA codes. Only scan it when YOU are setting up an account, and never share a photo of it with anyone.');
    return finalize(r);
  }
  if (/^(market|intent|itms-services|itms-apps):/i.test(text)) {
    Object.assign(r, { kind: 'app', title: 'Opens or installs an app' });
    r.fields = { target: text };
    add(/itms-services/i.test(text) ? 'high' : 'medium', /itms-services/i.test(text) ? 0.5 : 0.25, 'Installs or launches an app', /itms-services/i.test(text) ? 'This installs an app outside the App Store, which is a common way to plant spyware.' : 'Only install apps you were already planning to get from the official store.');
    return finalize(r);
  }

  // URL
  if (/^(https?:\/\/|www\.)/i.test(text) || /^[a-z0-9-]+(\.[a-z0-9-]+)+(\/\S*)?$/i.test(text)) {
    const rep = inspectUrl(text);
    if (rep.ok && !rep.other) {
      Object.assign(r, { kind: 'url', title: 'Website link', url: rep, risk: rep.risk });
      r.fields = { site: rep.registrableUnicode || rep.host };
      return finalize(r);
    }
  }

  // Plain text → message analysis
  const a = analyzeMessage(text);
  Object.assign(r, { kind: 'text', title: 'Text', analysis: a, risk: a ? a.score : 0 });
  return finalize(r);
}
