import { $, $$, store, shareOrCopy, siteUrl, toast } from './ui/dom.js';
import { initCheck } from './ui/check.js';
import { initLink } from './ui/link.js';
import { initQr } from './ui/qr.js';
import { initGuide } from './ui/guide.js';
import { initQuiz } from './ui/quiz.js';
import { initHelp } from './ui/help.js';

const VIEWS = ['check', 'link', 'qr', 'guide', 'quiz', 'help'];
const TITLES = {
  check: 'RedFlag: check a message before you click',
  link: 'Link inspector · RedFlag',
  qr: 'QR code checker · RedFlag',
  guide: 'Scam field guide · RedFlag',
  quiz: 'Scam or legit? Quiz · RedFlag',
  help: 'Get help after a scam · RedFlag',
};

// ── Theme ────────────────────────────────────────────────────────────────────
const savedTheme = store.get('theme');
if (savedTheme) document.documentElement.dataset.theme = savedTheme;
$('.theme-toggle').addEventListener('click', () => {
  const dark = document.documentElement.dataset.theme
    ? document.documentElement.dataset.theme === 'dark'
    : matchMedia('(prefers-color-scheme: dark)').matches;
  const next = dark ? 'light' : 'dark';
  document.documentElement.dataset.theme = next;
  store.set('theme', next);
});

// ── Views ────────────────────────────────────────────────────────────────────
const check = initCheck();
const link = initLink();
const qr = initQr();
const goCheck = (text) => { location.hash = '#check'; check.setText(text, true); };
const guide = initGuide({ onAnalyze: goCheck });
initQuiz({ onAnalyze: goCheck });
initHelp();

let currentView = null;
function route() {
  const [view, param] = location.hash.replace(/^#\/?/, '').split('/');
  const v = VIEWS.includes(view) ? view : 'check';
  if (v !== currentView) {
    if (currentView === 'qr') qr.stop();
    $$('.view').forEach((s) => { s.hidden = s.dataset.view !== v; });
    $$('[data-nav]').forEach((a) => (a.dataset.nav === v ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));
    document.title = TITLES[v];
    if (!param) window.scrollTo({ top: 0 });
    currentView = v;
  }
  if (v === 'guide' && param) guide.open(param);
}
window.addEventListener('hashchange', route);
route();

// ── Incoming shares (installed PWA share target) & deep links ───────────────
const params = new URLSearchParams(location.search);
const shared = [params.get('title'), params.get('text'), params.get('url')].filter(Boolean).join('\n').trim();
if (shared) {
  history.replaceState(null, '', location.pathname + (location.hash || '#check'));
  if (/^\S+$/.test(shared) && /^(https?:\/\/|www\.)/i.test(shared)) { location.hash = '#link'; link.setUrl(shared); }
  else goCheck(shared);
}

// ── PWA: offline support & install ───────────────────────────────────────────
const devHost = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && !params.has('sw');
if ('serviceWorker' in navigator && location.protocol.startsWith('http') && !devHost) {
  window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
}
let installEvent = null;
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installEvent = e; $('#btn-install').hidden = false; });
$('#btn-install').addEventListener('click', async () => {
  if (!installEvent) return;
  installEvent.prompt();
  const { outcome } = await installEvent.userChoice;
  if (outcome === 'accepted') toast('Installed! Share messages straight to RedFlag from other apps.');
  installEvent = null; $('#btn-install').hidden = true;
});
$('#btn-share-site').addEventListener('click', () => shareOrCopy({
  title: 'RedFlag: free scam checker',
  text: 'Got a suspicious text, email, link or QR code? Check it privately with RedFlag. Nothing gets uploaded.',
  url: siteUrl(),
}));
