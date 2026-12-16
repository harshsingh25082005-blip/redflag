// Link inspector: explains where a link *really* goes and what looks wrong with it.
// Pure functions, no network access – the link is never opened or fetched.

import { BRANDS, GOV_SUFFIXES, PHISHY_WORDS } from './brands.js';

// ── Public-suffix subset ─────────────────────────────────────────────────────
// Multi-label suffixes under which people register their own names.
const MULTI_SUFFIXES = new Set([
  'co.uk', 'org.uk', 'me.uk', 'ltd.uk', 'plc.uk', 'net.uk', 'ac.uk', 'gov.uk', 'nhs.uk', 'police.uk', 'sch.uk',
  'co.in', 'net.in', 'org.in', 'firm.in', 'gen.in', 'ind.in', 'ac.in', 'edu.in', 'res.in', 'gov.in', 'nic.in', 'mil.in', 'bank.in', 'fin.in',
  'com.au', 'net.au', 'org.au', 'edu.au', 'gov.au', 'asn.au', 'id.au',
  'co.nz', 'org.nz', 'net.nz', 'govt.nz', 'ac.nz',
  'com.br', 'net.br', 'org.br', 'gov.br', 'com.mx', 'org.mx', 'gob.mx', 'com.ar', 'com.co', 'com.pe', 'com.ve',
  'co.jp', 'ne.jp', 'or.jp', 'go.jp', 'ac.jp', 'co.kr', 'or.kr', 'go.kr',
  'com.sg', 'edu.sg', 'gov.sg', 'com.my', 'gov.my', 'com.ph', 'gov.ph', 'co.id', 'go.id', 'com.vn', 'co.th', 'in.th',
  'com.cn', 'net.cn', 'org.cn', 'gov.cn', 'com.hk', 'org.hk', 'gov.hk', 'com.tw', 'org.tw',
  'co.za', 'org.za', 'gov.za', 'com.ng', 'gov.ng', 'co.ke', 'or.ke', 'com.eg', 'com.pk', 'gov.pk', 'com.bd', 'gov.bd', 'com.lk', 'gov.lk', 'com.np', 'gov.np',
  'com.tr', 'gov.tr', 'com.sa', 'gov.sa', 'co.ae', 'gov.ae', 'co.il', 'gov.il', 'com.ru', 'com.ua', 'com.pl', 'co.at', 'or.at', 'gv.at',
  'gc.ca', 'gouv.fr', 'gov.ie',
]);

// Free hosting, site builders and tunnels. Anyone can create "<anything>.<suffix>" in minutes.
export const HOSTING_SUFFIXES = {
  'web.app': 'Firebase Hosting', 'firebaseapp.com': 'Firebase Hosting', 'pages.dev': 'Cloudflare Pages', 'workers.dev': 'Cloudflare Workers',
  'r2.dev': 'Cloudflare R2 storage', 'trycloudflare.com': 'a Cloudflare tunnel', 'vercel.app': 'Vercel', 'netlify.app': 'Netlify', 'github.io': 'GitHub Pages',
  'gitlab.io': 'GitLab Pages', 'glitch.me': 'Glitch', 'herokuapp.com': 'Heroku', 'onrender.com': 'Render', 'fly.dev': 'Fly.io', 'up.railway.app': 'Railway',
  'replit.app': 'Replit', 'repl.co': 'Replit', 'surge.sh': 'Surge', 'weebly.com': 'Weebly', 'weeblysite.com': 'Weebly', 'wixsite.com': 'Wix', 'wixstudio.io': 'Wix',
  'square.site': 'Square Online', 'webflow.io': 'Webflow', 'framer.app': 'Framer', 'framer.website': 'Framer', 'godaddysites.com': 'GoDaddy Website Builder',
  'blogspot.com': 'Blogger', 'wordpress.com': 'WordPress.com', 'ngrok-free.app': 'an ngrok tunnel', 'ngrok.io': 'an ngrok tunnel', 'ngrok.app': 'an ngrok tunnel',
  'azurewebsites.net': 'Azure App Service', 'blob.core.windows.net': 'Azure Blob storage', 'web.core.windows.net': 'Azure static website', 'cloudfront.net': 'Amazon CloudFront',
  'appspot.com': 'Google App Engine', 's3.amazonaws.com': 'Amazon S3 storage', 'translate.goog': 'Google Translate proxy', 'carrd.co': 'Carrd', 'notion.site': 'Notion',
  '000webhostapp.com': '000webhost', 'free.nf': 'InfinityFree', 'rf.gd': 'InfinityFree', 'epizy.com': 'InfinityFree', 'infinityfreeapp.com': 'InfinityFree',
  'yolasite.com': 'Yola', 'jimdosite.com': 'Jimdo', 'mystrikingly.com': 'Strikingly', 'site123.me': 'SITE123', 'tilda.ws': 'Tilda', 'myshopify.com': 'Shopify',
  'business.site': 'Google Business Sites', 'dweb.link': 'IPFS gateway', 'ipfs.io': 'IPFS gateway', 'mypinata.cloud': 'Pinata IPFS', 'webcindario.com': 'Webcindario',
  'firebasestorage.googleapis.com': 'Firebase Storage', 'storage.googleapis.com': 'Google Cloud Storage', 'atwebpages.com': 'AwardSpace', 'freehostia.com': 'Freehostia',
  'zapier.app': 'Zapier Interfaces', 'typedream.app': 'Typedream', 'bubbleapps.io': 'Bubble', 'softr.app': 'Softr', 'glide.page': 'Glide', 'start.page': 'Start.page',
};

// Hosts where anyone can publish a page or form under a big brand's domain.
const USER_CONTENT_HOSTS = {
  'sites.google.com': 'Google Sites', 'docs.google.com': 'Google Docs/Forms', 'forms.gle': 'Google Forms', 'drive.google.com': 'Google Drive',
  'forms.office.com': 'Microsoft Forms', '1drv.ms': 'OneDrive', 'onedrive.live.com': 'OneDrive', 'dropbox.com': 'Dropbox', 'linktr.ee': 'Linktree',
  'telegra.ph': 'Telegraph', 'pastebin.com': 'Pastebin', 'jotform.com': 'Jotform', 'form.jotform.com': 'Jotform', 'typeform.com': 'Typeform',
};

export const SHORTENERS = new Set([
  'bit.ly', 'bitly.com', 'tinyurl.com', 't.co', 'goo.gl', 'ow.ly', 'is.gd', 'v.gd', 'buff.ly', 'rebrand.ly', 'cutt.ly', 'shorturl.at', 'rb.gy', 't.ly',
  's.id', 'tiny.cc', 'bl.ink', 'surl.li', 'shorte.st', 'adf.ly', 'tiny.one', 'qr.co', 'qrco.de', 'short.io', 'shor.by', 'urlz.fr', 'clck.ru', 'u.to',
  'x.gd', 'tr.ee', 'lnkd.in', 'trib.al', 'dub.sh', 'dub.co', 'y2u.be', 'shorturl.asia', 'urlzs.com', 'gg.gg', 'kutt.it', 'i8.ae', 'han.gl', 'me-qr.com',
  'linkly.link', 'l.ead.me', 'cli.re', 'smarturl.it', 'ift.tt', 'zpr.io', 'n9.cl', 'did.li', 'hyperurl.co', 'tny.sh', 'lih.kg', 'rotf.lol', 'msha.ke',
]);

// TLDs heavily abused for phishing/spam (Spamhaus, Interisle & APWG reports). Weight = how suspicious.
const RISKY_TLDS = {
  top: 0.3, xyz: 0.25, icu: 0.35, cfd: 0.35, sbs: 0.35, cyou: 0.35, bond: 0.3, click: 0.3, buzz: 0.3, rest: 0.3, monster: 0.3, quest: 0.3, lol: 0.25,
  zip: 0.35, mov: 0.3, tk: 0.35, ml: 0.35, ga: 0.35, cf: 0.35, gq: 0.35, pw: 0.3, cn: 0.12, su: 0.25, win: 0.3, loan: 0.35, men: 0.3, date: 0.3,
  download: 0.35, review: 0.25, country: 0.3, kim: 0.25, science: 0.25, party: 0.3, gdn: 0.3, racing: 0.3, stream: 0.25, cam: 0.3, mom: 0.25, hair: 0.25,
  autos: 0.25, beauty: 0.25, skin: 0.25, makeup: 0.25, boats: 0.25, yachts: 0.25, homes: 0.2, motorcycles: 0.25, bar: 0.2, bid: 0.3, trade: 0.25,
  accountant: 0.3, cricket: 0.3, faith: 0.3, webcam: 0.3, work: 0.2, support: 0.2, help: 0.2, vip: 0.2, shop: 0.12, store: 0.1, online: 0.15,
  site: 0.15, website: 0.15, live: 0.12, life: 0.12, fun: 0.15, space: 0.15, info: 0.1, biz: 0.12, club: 0.12, link: 0.2, today: 0.12, email: 0.15,
  host: 0.2, pics: 0.2, christmas: 0.2, gift: 0.2, plus: 0.12, finance: 0.15, money: 0.2, cash: 0.2, claims: 0.2, ink: 0.15, pro: 0.08,
};

const DOWNLOAD_EXT = {
  apk: ['high', 0.55, 'Android app file (.apk). Installing apps from links is the most common way scammers take over phones and read your OTPs.'],
  xapk: ['high', 0.55, 'Android app bundle. Installing apps from links lets scammers control your phone.'],
  exe: ['high', 0.5, 'Windows program (.exe). Running it gives the sender control of your computer.'],
  msi: ['high', 0.5, 'Windows installer (.msi).'], scr: ['high', 0.55, 'Screensaver file (.scr), a classic malware disguise.'],
  bat: ['high', 0.5, 'Windows script (.bat).'], cmd: ['high', 0.5, 'Windows script (.cmd).'], vbs: ['high', 0.5, 'Windows script (.vbs).'],
  ps1: ['high', 0.5, 'PowerShell script (.ps1).'], jar: ['high', 0.45, 'Java program (.jar).'], js: ['medium', 0.3, 'JavaScript file. It can run code if opened on Windows.'],
  hta: ['high', 0.55, 'HTML application (.hta), almost always malware.'], lnk: ['high', 0.5, 'Windows shortcut (.lnk) that can launch commands.'],
  iso: ['medium', 0.35, 'Disk image (.iso), often used to sneak malware past filters.'], img: ['medium', 0.3, 'Disk image (.img).'],
  zip: ['medium', 0.2, 'Compressed archive (.zip). Check what is inside before opening anything.'], rar: ['medium', 0.25, 'Compressed archive (.rar).'],
  '7z': ['medium', 0.25, 'Compressed archive (.7z).'], dmg: ['medium', 0.3, 'Mac app installer (.dmg).'], pkg: ['medium', 0.3, 'Mac installer package (.pkg).'],
  ipa: ['medium', 0.3, 'iPhone app file (.ipa).'], mobileconfig: ['high', 0.55, 'iPhone configuration profile. It can route your traffic or install certificates.'],
  docm: ['medium', 0.35, 'Word document with macros (.docm).'], xlsm: ['medium', 0.35, 'Excel file with macros (.xlsm).'],
};

const HOST_WORDS = ['login', 'logon', 'signin', 'sign-in', 'verify', 'verification', 'secure', 'security', 'account', 'update', 'confirm', 'unlock', 'recover', 'wallet', 'kyc',
  'reward', 'rewards', 'claim', 'bonus', 'gift', 'free', 'refund', 'tracking', 'track', 'delivery', 'parcel', 'redeliver', 'toll', 'tolls', 'billing', 'invoice', 'payment',
  'auth', 'support', 'helpdesk', 'service', 'customer', 'webscr', 'cashback', 'prize', 'lucky', 'airdrop', 'validate', 'suspend', 'blocked', 'customs'];

const REDIRECT_PARAMS = ['url', 'u', 'redirect', 'redirect_uri', 'redirect_url', 'redir', 'next', 'target', 'dest', 'destination', 'link', 'goto', 'go', 'out', 'r', 'q', 'continue', 'return', 'returnurl', 'return_to', 'to', 'adurl', 'rurl'];

// ── Punycode (RFC 3492) decoder ──────────────────────────────────────────────
export function punycodeDecode(input) {
  const base = 36, tMin = 1, tMax = 26, skew = 38, damp = 700, initialBias = 72, initialN = 128;
  const output = [];
  let i = 0, n = initialN, bias = initialBias;
  let basic = input.lastIndexOf('-');
  if (basic < 0) basic = 0;
  for (let j = 0; j < basic; ++j) output.push(input.charCodeAt(j));
  const adapt = (delta, numPoints, firstTime) => {
    let k = 0;
    delta = firstTime ? Math.floor(delta / damp) : delta >> 1;
    delta += Math.floor(delta / numPoints);
    for (; delta > ((base - tMin) * tMax) >> 1; k += base) delta = Math.floor(delta / (base - tMin));
    return Math.floor(k + ((base - tMin + 1) * delta) / (delta + skew));
  };
  const digit = (cp) => (cp - 48 < 10 ? cp - 22 : cp - 65 < 26 ? cp - 65 : cp - 97 < 26 ? cp - 97 : base);
  for (let index = basic > 0 ? basic + 1 : 0; index < input.length;) {
    const oldi = i;
    for (let w = 1, k = base; ; k += base) {
      if (index >= input.length) throw new Error('bad punycode');
      const d = digit(input.charCodeAt(index++));
      if (d >= base) throw new Error('bad punycode');
      i += d * w;
      const t = k <= bias ? tMin : k >= bias + tMax ? tMax : k - bias;
      if (d < t) break;
      w *= base - t;
    }
    const out = output.length + 1;
    bias = adapt(i - oldi, out, oldi === 0);
    n += Math.floor(i / out);
    i %= out;
    output.splice(i++, 0, n);
  }
  return String.fromCodePoint(...output);
}

export function hostToUnicode(host) {
  return host.split('.').map((label) => {
    if (label.toLowerCase().startsWith('xn--')) {
      try { return punycodeDecode(label.slice(4)); } catch { return label; }
    }
    return label;
  }).join('.');
}

// ── Look-alike normalisation ─────────────────────────────────────────────────
const CONFUSABLES = {
  'а': 'a', 'е': 'e', 'о': 'o', 'р': 'p', 'с': 'c', 'у': 'y', 'х': 'x', 'і': 'i', 'ј': 'j', 'ѕ': 's', 'ԁ': 'd', 'ɡ': 'g', 'ӏ': 'l', 'һ': 'h', 'ԛ': 'q', 'ԝ': 'w',
  'ν': 'v', 'ο': 'o', 'α': 'a', 'ρ': 'p', 'τ': 't', 'ι': 'i', 'κ': 'k', 'ϲ': 'c', 'ε': 'e', 'η': 'n', 'υ': 'u', 'χ': 'x', 'ѡ': 'w', 'ɩ': 'l', 'ı': 'i', 'ł': 'l',
  'à': 'a', 'á': 'a', 'â': 'a', 'ã': 'a', 'ä': 'a', 'å': 'a', 'ā': 'a', 'ç': 'c', 'è': 'e', 'é': 'e', 'ê': 'e', 'ë': 'e', 'ē': 'e', 'ì': 'i', 'í': 'i', 'î': 'i', 'ï': 'i',
  'ñ': 'n', 'ò': 'o', 'ó': 'o', 'ô': 'o', 'õ': 'o', 'ö': 'o', 'ø': 'o', 'ù': 'u', 'ú': 'u', 'û': 'u', 'ü': 'u', 'ý': 'y', 'ÿ': 'y', 'ṃ': 'm', 'ṅ': 'n', 'ạ': 'a', 'ọ': 'o',
};
export const TEXT_CONFUSABLES = CONFUSABLES;

export function skeleton(s) {
  let out = '';
  for (const ch of s.normalize('NFKC').toLowerCase()) out += CONFUSABLES[ch] || ch;
  return out
    .replace(/[-_.\s]/g, '')
    .replace(/0/g, 'o').replace(/[1|!]/g, 'l').replace(/3/g, 'e').replace(/4/g, 'a').replace(/5/g, 's').replace(/7/g, 't').replace(/8/g, 'b').replace(/2/g, 'z')
    .replace(/@/g, 'a').replace(/\$/g, 's')
    .replace(/rn/g, 'm').replace(/vv/g, 'w').replace(/i/g, 'l');
}

export function levenshtein(a, b) {
  if (a === b) return 0;
  if (Math.abs(a.length - b.length) > 2) return 3;
  const prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let last = prev[0];
    prev[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const tmp = prev[j];
      prev[j] = Math.min(prev[j] + 1, prev[j - 1] + 1, last + (a[i - 1] === b[j - 1] ? 0 : 1));
      last = tmp;
    }
  }
  return prev[b.length];
}

const PHISHY_SKEL = [...new Set(PHISHY_WORDS.map(skeleton))].sort((a, b) => b.length - a.length);
function isPhishyRemainder(rest) {
  if (!rest) return true;
  // segment rest into phishy words / digits
  const memo = new Map();
  const ok = (s) => {
    if (s === '') return true;
    if (memo.has(s)) return memo.get(s);
    let r = false;
    for (const w of PHISHY_SKEL) if (s.startsWith(w) && ok(s.slice(w.length))) { r = true; break; }
    memo.set(s, r);
    return r;
  };
  return ok(rest);
}

// ── Host anatomy ─────────────────────────────────────────────────────────────
export function isIPv4(host) { return /^\d{1,3}(\.\d{1,3}){3}$/.test(host); }

export function splitHost(host) {
  const h = host.replace(/\.$/, '').toLowerCase();
  const labels = h.split('.');
  if (isIPv4(h) || h.startsWith('[')) return { host: h, registrable: h, suffix: '', subdomain: '', siteLabel: h, hosting: null, ip: true };
  // hosting suffixes (may be 2–4 labels)
  for (let n = Math.min(4, labels.length - 1); n >= 2; n--) {
    const suf = labels.slice(-n).join('.');
    if (HOSTING_SUFFIXES[suf] && labels.length > n) {
      const site = labels[labels.length - n - 1];
      return { host: h, registrable: `${site}.${suf}`, suffix: suf, subdomain: labels.slice(0, -n - 1).join('.'), siteLabel: site, hosting: HOSTING_SUFFIXES[suf], ip: false };
    }
  }
  let sufLen = 1;
  if (labels.length >= 3 && MULTI_SUFFIXES.has(labels.slice(-2).join('.'))) sufLen = 2;
  if (labels.length <= sufLen) return { host: h, registrable: h, suffix: h, subdomain: '', siteLabel: '', hosting: null, ip: false };
  const suffix = labels.slice(-sufLen).join('.');
  const siteLabel = labels[labels.length - sufLen - 1];
  return { host: h, registrable: `${siteLabel}.${suffix}`, suffix, subdomain: labels.slice(0, -sufLen - 1).join('.'), siteLabel, hosting: null, ip: false };
}

export function isGovHost(host) {
  const h = host.toLowerCase();
  return GOV_SUFFIXES.some((s) => h === s || h.endsWith('.' + s));
}

export function isOfficialFor(brand, host) {
  const h = host.toLowerCase().replace(/\.$/, '');
  if (brand.domains.some((d) => h === d || h.endsWith('.' + d))) return true;
  if (brand.gov && isGovHost(h)) return true;
  return false;
}

export function officialBrandsFor(host) {
  return BRANDS.filter((b) => isOfficialFor(b, host));
}

// Which brands does this host *pretend* to be?
export function brandLookalikes(host) {
  const parts = splitHost(host);
  if (parts.ip) return [];
  const found = new Map();
  const labels = [parts.siteLabel, ...(parts.subdomain ? parts.subdomain.split('.') : [])].filter(Boolean);
  for (const brand of BRANDS) {
    if (isOfficialFor(brand, parts.host)) continue;
    for (const tok of brand.tokens) {
      const bt = skeleton(tok);
      const isShort = bt.length < 5;
      for (const [li, label] of labels.entries()) {
        const inSub = li > 0;
        const raw = label.toLowerCase();
        const sk = skeleton(raw);
        const wordsB = raw.split(/[-_]+|\d+/).filter(Boolean).map(skeleton);
        let how = null;
        if (sk === bt) how = raw === tok ? 'name' : 'spoof';
        else if (wordsB.includes(bt)) how = 'name';
        else if (sk.startsWith(bt) && isPhishyRemainder(sk.slice(bt.length))) how = 'name+word';
        else if (!isShort && sk.endsWith(bt) && isPhishyRemainder(sk.slice(0, -bt.length))) how = 'name+word';
        else if (!isShort && sk.includes(bt)) {
          const idx = sk.indexOf(bt);
          if (isPhishyRemainder(sk.slice(0, idx)) && isPhishyRemainder(sk.slice(idx + bt.length))) how = 'name+word';
        }
        if (!how && bt.length >= 6) {
          if (levenshtein(sk, bt) === 1) how = 'typo';
          else if (wordsB.some((w) => w.length >= 5 && levenshtein(w, bt) === 1)) how = 'typo';
        }
        if (!how && raw !== sk && !isShort) {
          // digits / homoglyphs inside a bigger word (e.g. "paypa1-secure")
          const wordsA = raw.split(/[-_]+/).filter(Boolean);
          if (wordsA.some((w) => skeleton(w) === bt && w !== tok)) how = 'spoof';
        }
        if (how) {
          const prev = found.get(brand.id);
          const rank = { spoof: 4, typo: 3, name: 2, 'name+word': 2 };
          if (!prev || rank[how] > rank[prev.how]) found.set(brand.id, { brand, how, inSub, label });
        }
      }
    }
  }
  return [...found.values()];
}

// ── Main entry: inspect one URL ──────────────────────────────────────────────
const SEV_ORDER = { high: 0, medium: 1, low: 2, info: 3, good: 4 };

export function inspectUrl(rawInput, { depth = 0 } = {}) {
  const raw = String(rawInput || '').trim().replace(/^<|>$/g, '');
  const result = { input: raw, ok: false, flags: [], risk: 0, verdict: 'unknown' };
  if (!raw) return result;

  let candidate = raw.replace(/^hxxp/i, 'http').replace(/\[\.\]/g, '.').replace(/\(\.\)/g, '.');
  const schemeMatch = candidate.match(/^([a-z][a-z0-9+.-]*):/i);
  let scheme = schemeMatch ? schemeMatch[1].toLowerCase() : '';
  const add = (sev, w, id, title, detail) => result.flags.push({ sev, w, id, title, detail });

  if (['javascript', 'vbscript', 'data'].includes(scheme)) {
    result.ok = true; result.scheme = scheme;
    add('high', 0.7, 'code-scheme', `“${scheme}:” link`, scheme === 'data' ? 'This link carries a whole page or file inside it instead of pointing to a website, a trick used to hide phishing pages.' : 'This link runs code instead of opening a website. Never open it.');
    return finalize(result);
  }
  if (scheme === 'intent') add('medium', 0.3, 'intent', 'Android “intent” link', 'Opens or installs an Android app directly. Be careful.');
  if (scheme && !['http', 'https', 'intent', 'ftp'].includes(scheme)) {
    // other schemes (mailto, tel, upi …) are handled by the QR module
    if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(candidate)) {
      result.ok = true; result.scheme = scheme; result.other = true;
      return finalize(result);
    }
  }
  const hadScheme = !!scheme;
  if (!hadScheme) candidate = 'http://' + candidate;

  let u;
  try { u = new URL(candidate); } catch { result.error = 'That doesn’t look like a valid link.'; return result; }
  if (!u.hostname) { result.error = 'That doesn’t look like a valid link.'; return result; }

  result.ok = true;
  result.url = u.href;
  result.scheme = u.protocol.replace(':', '');
  result.hadScheme = hadScheme;
  const host = u.hostname.toLowerCase().replace(/\.$/, '');
  const hostUni = hostToUnicode(host);
  const parts = splitHost(host);
  Object.assign(result, {
    host, hostUnicode: hostUni, registrable: parts.registrable, registrableUnicode: hostToUnicode(parts.registrable), suffix: parts.suffix,
    subdomain: parts.subdomain, hosting: parts.hosting, path: u.pathname, query: u.search, fragment: u.hash, port: u.port,
  });

  // what the user typed as the host (to catch disguised IPs)
  const typedHost = (candidate.match(/^[a-z][a-z0-9+.-]*:\/\/(?:[^@/?#]*@)?([^/:?#]+)/i) || [])[1] || '';

  // 1 – credentials trick
  if (u.username || u.password) {
    add('high', 0.55, 'userinfo', 'Hidden “@” trick', `Everything before the “@” is ignored by your browser. This link really goes to ${host}, not “${decodeURIComponent(u.username)}”.`);
  }
  // 2 – IP addresses
  if (isIPv4(host) || host.startsWith('[')) {
    add('high', 0.45, 'ip', 'Uses a raw IP address', 'Real companies use their own domain names. A link that goes straight to a numeric address is a big warning sign.');
    if (typedHost && typedHost.toLowerCase() !== host && !host.startsWith('[')) add('high', 0.4, 'ip-obfuscated', 'Disguised IP address', `The address “${typedHost}” is a disguised form of the IP ${host}. This trick is used to get past filters.`);
  }
  // 3 – port
  if (u.port && !['80', '443'].includes(u.port)) add('medium', 0.2, 'port', `Unusual port (:${u.port})`, 'Normal websites don’t need a port number in the link.');
  // 4 – scheme
  if (result.scheme === 'http' && hadScheme) add('low', 0.08, 'http', 'Not encrypted (http)', 'Anything you type on this page could be read by others. Real login and payment pages always use https.');

  // 5 – punycode / look-alike characters
  if (host.includes('xn--')) {
    // a label that mixes Latin letters with other scripts, or whose foreign letters all have Latin twins, is a homograph attack
    const mixed = hostUni.split('.').some((l) => /[a-z]/i.test(l) && /[\p{Script=Cyrillic}\p{Script=Greek}]/u.test(l));
    const allTwins = /[\p{Script=Cyrillic}\p{Script=Greek}]/u.test(hostUni) && /^[\x00-\x7f]+$/.test(skeleton(hostUni));
    if (mixed || allTwins || brandLookalikes(hostUni).length) add('high', 0.5, 'homograph', 'Look-alike letters', `The address is shown as “${hostUni}” but uses foreign letters that look like Latin ones. Underneath it is really “${host}”.`);
    else add('medium', 0.15, 'idn', 'International characters', `The address contains non-Latin characters (“${hostUni}”). Fine for local sites, but double-check it.`);
  }

  // 6 – brand impersonation
  const looks = brandLookalikes(hostUni);
  for (const l of looks) {
    const real = hostToUnicode(parts.registrable);
    if (l.inSub) add('high', 0.6, 'brand-sub', `Pretends to be ${l.brand.name}`, `“${l.label}” is just a sub-label in front. The site really belongs to ${real}, which is not ${l.brand.name}.`);
    else if (l.how === 'spoof') add('high', 0.65, 'brand-spoof', `Fake ${l.brand.name} spelling`, `“${l.label}” swaps letters or numbers to look like ${l.brand.name}. The real site is not ${real}.`);
    else if (l.how === 'typo') add('high', 0.55, 'brand-typo', `Misspelled ${l.brand.name}`, `“${l.label}” is one letter off from ${l.brand.name}, a classic typo-squat.`);
    else add('high', 0.5, 'brand-name', `Uses the name “${l.brand.name}” but isn’t theirs`, `${real} is not one of ${l.brand.name}’s official websites. Anyone can register a domain containing a brand name.`);
  }
  result.lookalikes = looks.map((l) => l.brand.name);
  // brand.com.evil.tld pattern
  const embedded = host.match(/^(?:[a-z0-9-]+\.)*?([a-z0-9-]+\.(?:com|net|org|co\.uk|co\.in|in|gov))\.(?=.+\.)/);
  if (embedded && parts.subdomain && parts.subdomain.includes(embedded[1].split('.')[0]) && !looks.some((l) => l.inSub)) {
    add('high', 0.5, 'domain-prefix', 'Real-looking name in front', `It starts with “${embedded[1]}” to look trustworthy, but the actual website is ${hostToUnicode(parts.registrable)}.`);
  }

  // 7 – hosting / user content
  if (parts.hosting) add(looks.length ? 'high' : 'medium', looks.length ? 0.3 : 0.25, 'hosting', `Free website on ${parts.hosting}`, `Anyone can create a site like ${parts.registrable} for free in minutes. Banks, couriers and governments don’t use these for official pages.`);
  const ucHost = Object.keys(USER_CONTENT_HOSTS).find((h) => host === h || host.endsWith('.' + h));
  if (ucHost) add('medium', 0.2, 'user-content', `User-made page on ${USER_CONTENT_HOSTS[ucHost]}`, `This is a page or form anyone can create on ${USER_CONTENT_HOSTS[ucHost]}. The big-brand domain doesn't make it official. Never enter passwords or card details in such forms.`);

  // 8 – shorteners & chat links
  if (SHORTENERS.has(host) || SHORTENERS.has(parts.registrable)) add('medium', 0.25, 'shortener', 'Shortened link', 'Short links hide where you will really end up. Banks and government services rarely send them.');
  if (host === 'wa.me' || host === 'api.whatsapp.com' || host === 'chat.whatsapp.com') add('info', 0.05, 'whatsapp-link', 'Opens a WhatsApp chat', 'This starts a WhatsApp chat or group with someone. Scammers use it to move you to a private channel.');
  if (host === 't.me' || host === 'telegram.me') add('low', 0.12, 'telegram-link', 'Opens Telegram', 'Telegram links are heavily used for fake job, “task” and investment groups.');

  // 9 – TLD
  const tld = host.split('.').pop();
  if (RISKY_TLDS[tld] && !looks.length && !officialBrandsFor(host).length) {
    const w = RISKY_TLDS[tld];
    add(w >= 0.25 ? 'medium' : 'low', w, 'tld', `Risky ending “.${tld}”`, w >= 0.25 ? `“.${tld}” addresses are cheap and heavily used by scammers. Real banks and couriers almost never use them.` : `“.${tld}” is cheap to register and often used by short-lived scam sites.`);
  } else if (RISKY_TLDS[tld] && looks.length) {
    add('medium', 0.15, 'tld', `Risky ending “.${tld}”`, `“.${tld}” addresses are cheap and heavily used by scammers.`);
  }

  // 10 – structure
  const subCount = parts.subdomain ? parts.subdomain.split('.').length : 0;
  if (subCount >= 3) add('medium', 0.2, 'deep-sub', 'Lots of sub-labels', `“${parts.subdomain}” is stacked in front of the real domain to make the link look official or confusing.`);
  const hyphens = (parts.siteLabel.match(/-/g) || []).length;
  if (hyphens >= 3) add('medium', 0.2, 'hyphens', 'Many hyphens', `“${parts.siteLabel}” strings words together like “secure-login-verify”, typical of throwaway scam domains.`);
  else if (hyphens === 2) add('low', 0.08, 'hyphens', 'Hyphenated name', `“${parts.siteLabel}” strings several words together.`);
  if (host.length > 45) add('low', 0.08, 'long-host', 'Very long address', 'Long addresses are used to push the real domain out of view on phone screens.');
  if (/\d{4,}/.test(parts.siteLabel) && !parts.ip) add('low', 0.08, 'digits', 'Random-looking numbers', 'Random numbers in a domain name often mean it was registered in bulk.');

  // 11 – keywords
  if (!officialBrandsFor(host).length && !parts.ip) {
    const words = HOST_WORDS.filter((w) => host.includes(w));
    if (words.length) add(words.length >= 2 ? 'medium' : 'low', Math.min(0.3, 0.1 * words.length + 0.05), 'host-words', 'Bait words in the address', `The address contains ${words.map((w) => `“${w}”`).join(', ')}. Scam domains use words like these to sound official.`);
  }

  // 12 – path & query
  const pathLower = decodeSafe(u.pathname + u.search).toLowerCase();
  const extMatch = u.pathname.toLowerCase().match(/\.([a-z0-9]{1,12})$/);
  if (extMatch && DOWNLOAD_EXT[extMatch[1]]) {
    const [sev, w, detail] = DOWNLOAD_EXT[extMatch[1]];
    add(sev, w, 'download', `Downloads a .${extMatch[1]} file`, detail);
  }
  if (!looks.length && !officialBrandsFor(host).length) {
    const pathBrand = BRANDS.find((b) => b.tokens.some((t) => t.length >= 5 && pathLower.includes(t)));
    if (pathBrand) add('medium', 0.3, 'path-brand', `Mentions ${pathBrand.name} only in the path`, `The page path talks about ${pathBrand.name}, but the website is ${hostToUnicode(parts.registrable)}. Real ${pathBrand.name} pages live on their own domain.`);
  }
  if (/\/(wp-(admin|includes|content)|\.well-known)\/.*(login|signin|verify|secure|account|bank|pay)/i.test(u.pathname)) add('medium', 0.25, 'hacked-site', 'Hidden inside another website', 'A login page tucked inside a WordPress or system folder is a sign of a hacked site hosting a phishing kit.');
  for (const [k, v] of u.searchParams) {
    if (REDIRECT_PARAMS.includes(k.toLowerCase()) && /^(https?:\/\/|www\.|\/\/)/i.test(v.trim())) {
      const inner = depth < 2 ? inspectUrl(v.trim(), { depth: depth + 1 }) : null;
      result.redirectTo = inner;
      add(inner && inner.risk >= 45 ? 'high' : 'medium', inner && inner.risk >= 45 ? 0.4 : 0.2, 'redirect', 'Bounces you to another site', `This link forwards you to ${inner && inner.registrable ? inner.registrable : 'another address'}. Scammers route through trusted sites to hide the real destination.`);
      break;
    }
  }
  if (raw.length > 160) add('low', 0.06, 'long-url', 'Extremely long link', 'Very long links are often used to hide the important part.');
  if ((raw.match(/%[0-9a-f]{2}/gi) || []).length > 12) add('low', 0.08, 'encoded', 'Heavily encoded', 'Lots of %-codes can hide what a link really does.');

  // 13 – good signs
  const officials = officialBrandsFor(host);
  if (officials.length) add('good', 0, 'official', `Official ${officials.map((b) => b.name).slice(0, 2).join(' / ')} domain`, `${hostToUnicode(parts.registrable)} belongs to ${officials[0].name}. Even so, it's safest to open their app or type the address yourself.`);
  else if (isGovHost(host)) add('good', 0, 'gov', 'Government domain', `${parts.registrable} is under a government-only ending (${parts.suffix}).`);
  if (parts.suffix === 'bank.in') add('good', 0, 'bank-in', 'Verified Indian bank domain (.bank.in)', 'Only banks regulated by the Reserve Bank of India can register “.bank.in” addresses. A good sign, as long as the bank name is the one you expect.');
  result.official = officials.map((b) => b.name);
  return finalize(result);
}

function decodeSafe(s) { try { return decodeURIComponent(s); } catch { return s; } }

function finalize(result) {
  result.flags.sort((a, b) => SEV_ORDER[a.sev] - SEV_ORDER[b.sev] || b.w - a.w);
  let keep = 1;
  for (const f of result.flags) keep *= 1 - f.w;
  let risk = Math.round((1 - keep) * 100);
  const hasHigh = result.flags.some((f) => f.sev === 'high');
  if ((result.official && result.official.length) && !hasHigh) risk = Math.min(risk, 8);
  result.risk = risk;
  result.verdict = risk >= 60 ? 'danger' : risk >= 30 ? 'warn' : risk >= 12 ? 'caution' : 'ok';
  return result;
}

// ── Find links, emails and phone numbers inside free text ───────────────────
const BARE_TLDS = ['com', 'net', 'org', 'info', 'biz', 'io', 'co', 'ai', 'app', 'dev', 'me', 'tv', 'cc', 'xyz', 'top', 'site', 'online', 'shop', 'store', 'live', 'vip', 'club',
  'icu', 'buzz', 'click', 'link', 'cfd', 'sbs', 'cyou', 'bond', 'rest', 'monster', 'quest', 'lol', 'pw', 'tk', 'ml', 'ga', 'cf', 'gq', 'win', 'loan', 'work', 'support',
  'help', 'life', 'fun', 'website', 'space', 'email', 'page', 'us', 'in', 'uk', 'ca', 'au', 'de', 'fr', 'es', 'nl', 'ru', 'cn', 'jp', 'br', 'mx', 'za', 'ng', 'pk', 'bd',
  'lk', 'np', 'ae', 'sa', 'sg', 'ph', 'vn', 'th', 'kr', 'tr', 'pl', 'se', 'ch', 'ie', 'nz', 'gov', 'edu', 'ly', 'gl', 'gd', 'sh', 'ws', 'su', 'cx', 'im', 'gg', 'ms',
  'bank', 'sbi', 'cam', 'mom', 'cash', 'money', 'finance', 'claims', 'gift', 'today', 'host', 'pro', 'cloud', 'digital', 'tech', 'one', 'ink', 'pics', 'run', 'gle', 'goog', 'ee', 'id', 'lat', 'hk', 'tw', 'my', 'eu', 'asia', 'mobi', 'name', 'tel', 'tools'];
const TLD_ALT = BARE_TLDS.sort((a, b) => b.length - a.length).join('|');

const RE_SCHEME = /\b(?:https?|hxxps?|ftp):\/\/[^\s<>"'`​]+/giu;
const RE_WWW = /(?<![\p{L}\p{N}@._/-])www\.[^\s<>"'`​]+/giu;
const RE_BARE = new RegExp(`(?<![\\p{L}\\p{N}@._/:-])(?:[\\p{L}\\p{N}](?:[\\p{L}\\p{N}-]{0,61}[\\p{L}\\p{N}])?\\.)+(?:${TLD_ALT})(?![\\p{L}\\p{N}-])(?:[/?#][^\\s<>"'\`\\u200b]*)?`, 'giu');
const RE_EMAIL = /[\p{L}\p{N}._%+-]+@((?:[\p{L}\p{N}-]+\.)+[\p{L}]{2,})/giu;

function trimUrl(s) {
  let out = s.replace(/[.,;:!?'"»”’)\]}>]+$/u, '');
  // keep a trailing ")" only if balanced
  const open = (s.match(/\(/g) || []).length;
  const close = (out.match(/\)/g) || []).length;
  if (open > close && s.slice(out.length).startsWith(')')) out += ')';
  return out;
}

export function extractLinks(text) {
  const found = [];
  const overlaps = (s, e) => found.some((f) => s < f.end && e > f.start);
  for (const re of [RE_SCHEME, RE_WWW, RE_BARE]) {
    re.lastIndex = 0;
    let m;
    while ((m = re.exec(text))) {
      const value = trimUrl(m[0]);
      const start = m.index, end = m.index + value.length;
      if (!value || overlaps(start, end)) continue;
      if (re === RE_BARE) {
        // skip things that are clearly not domains: emails, "e.g.", decimals, file names in prose
        if (/^\d+(\.\d+)+$/.test(value)) continue;
        if (/\.(jpg|jpeg|png|gif|pdf|docx?|xlsx?|txt)$/i.test(value)) continue;
      }
      found.push({ value, start, end });
    }
  }
  return found.sort((a, b) => a.start - b.start);
}

export function extractEmails(text) {
  const out = [];
  RE_EMAIL.lastIndex = 0;
  let m;
  while ((m = RE_EMAIL.exec(text))) out.push({ value: m[0], domain: m[1].toLowerCase(), start: m.index, end: m.index + m[0].length });
  return out;
}

export const FREEMAIL = new Set(['gmail.com', 'googlemail.com', 'yahoo.com', 'yahoo.co.in', 'yahoo.co.uk', 'ymail.com', 'rocketmail.com', 'outlook.com', 'hotmail.com', 'live.com',
  'msn.com', 'aol.com', 'icloud.com', 'me.com', 'proton.me', 'protonmail.com', 'gmx.com', 'gmx.net', 'mail.com', 'zoho.com', 'zohomail.in', 'rediffmail.com', 'yandex.com',
  'yandex.ru', 'mail.ru', 'tutanota.com', 'tuta.io', 'qq.com', '163.com', 'inbox.com', 'hushmail.com']);

export function extractPhones(text) {
  const out = [];
  const re = /(?<![\w+])\+?\(?\d[\d\s().-]{6,18}\d(?!\w)/g;
  let m;
  while ((m = re.exec(text))) {
    const digits = m[0].replace(/\D/g, '');
    if (digits.length < 8 || digits.length > 15) continue;
    if (/^\d{1,2}[-/.]\d{1,2}[-/.]\d{2,4}$/.test(m[0].trim())) continue; // dates
    if (/^\d{1,3}(,\d{2,3})+/.test(m[0])) continue;
    out.push({ value: m[0].trim(), digits, start: m.index, end: m.index + m[0].length });
  }
  return out;
}
