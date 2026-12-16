# 🚩 RedFlag: check a message before you click

**RedFlag is a free, private scam checker for text messages, WhatsApp messages, emails, links and QR codes.**
Paste anything suspicious and it explains, in plain language, exactly which tricks it uses and what to do next.

Everything runs **in your browser**. The page's Content-Security-Policy blocks all network requests, so messages *cannot* be uploaded anywhere. No accounts, no tracking, no server.

![RedFlag](icons/og.png)

## Why

Scam texts are now one of the most common crimes worldwide: fake parcel fees, toll fines, KYC/PAN “account blocked” alerts, “Hi Mum” texts, task-based job scams, fake investment groups, “digital arrest” calls and UPI “scan to receive money” tricks. Most people only need someone to point at the red flags. RedFlag does that instantly, for free, on any phone.

## Features

| | |
|---|---|
| **Message checker** | 41 rules / 136 patterns (English, Hinglish and Hindi), plus link, email, call-back and combination checks, for pressure tactics, secret/OTP requests, payment tricks (gift cards, crypto, UPI), impersonation (banks, couriers, police, tax offices), job/investment/romance scripts, invisible characters and look-alike letters. Highlights each warning sign in your message and explains why it matters. |
| **Link inspector** | Shows the *real* website behind a link without opening it: look-alike brands (`paypa1`, `аpple` with a Cyrillic “а”), brand-in-subdomain tricks (`paypal.com.verify-account.xyz`), `@` tricks, raw/disguised IPs, free-hosting phishing pages, shorteners, risky TLDs, redirect hops, APK/EXE downloads. Recognises 90+ brands' official domains, government domains and India's RBI-only `.bank.in` domains. |
| **QR code checker** | Camera or screenshot. Decodes on-device and explains what the code will do. For UPI / Bharat QR / crypto codes it states plainly: *“Scanning this SENDS ₹4,999 to …”*. Also handles Wi-Fi, contacts, 2FA secrets and app-install links. |
| **Scam field guide** | The 18 scam scripts that are most common right now: how each works, the tell-tale signs, a real example, and what to do instead. |
| **“Scam or legit?” quiz** | 14 real-world messages (both scams and genuine ones) with explanations. Built for sharing with parents and grandparents. |
| **Get help** | What to do if you already paid, shared an OTP, installed an app or are being blackmailed, plus official reporting channels for India (1930, cybercrime.gov.in, Chakshu), the US (FTC, IC3, 7726), the UK (Report Fraud, 159, 7726), Canada and Australia. |
| **Installable PWA** | Works offline. Once installed on Android, you can **share a message straight from WhatsApp/SMS into RedFlag**. The shared text is served from the service-worker cache, so it never reaches the server. |

## Deploy (free, about 2 minutes)

RedFlag is a static site with no build step. Any static host works.

**GitHub Pages**
```bash
git init && git add . && git commit -m "RedFlag"
gh repo create redflag --public --source=. --push
```
Then go to repo **Settings → Pages → Source: GitHub Actions**. The included workflow (`.github/workflows/pages.yml`) runs the tests and deploys on every push to `main`.

**Netlify**: drag the folder onto <https://app.netlify.com/drop> (or connect the repo; `netlify.toml` and `_headers` are included).

**Vercel**: `npx vercel --prod` in this folder (`vercel.json` adds the security headers).

**Cloudflare Pages**: `npx wrangler pages deploy .` (`_headers` is picked up automatically).

## Run locally

```bash
npm start        # http://localhost:5173 (zero-dependency static server)
npm test         # engine test-suite: real scams, real legit messages, links, QR payloads
```
No `npm install` needed. There are no dependencies.

> On `localhost` the service worker is disabled so edits show up immediately. Add `?sw` to the URL to test offline mode.

## How it works

```
js/
  engine/            pure, framework-free logic (also runs in Node for tests)
    analyzer.js      message rules → findings, score, highlights, scam type
    url.js           link anatomy, look-alike detection, punycode, public-suffix logic
    brands.js        impersonated brands + their official domains
    qr.js            QR payload decoding (UPI, EMV, crypto, Wi-Fi, vCard, otpauth…)
  data/              scam guide, quiz, country help resources
  ui/                views (vanilla JS, no framework)
vendor/jsQR.js       QR decoder fallback when the browser has no BarcodeDetector
```

**Scoring.** Each rule has a weight *w*. Findings combine as `1 − Π(1 − wᵢ)`, so independent signals add up but never exceed 100. Multiple independent patterns for the same rule strengthen it, and combinations such as *threat + link* or *“official” + gift cards* add extra weight. Bands: **<20** low · **20–44** suspicious · **45–74** likely scam · **75+** almost certainly a scam.

**Adding a rule.** Add an entry to `RULES` in `js/engine/analyzer.js` (regexes run on lower-cased, homoglyph-folded text), then add a scam *and* a legitimate example to `tests/engine.test.mjs` and run `npm test`.

## Limitations

RedFlag uses transparent pattern checks, not an AI model or a live blocklist. It can miss new scam wording, and a clean result never proves a message is safe. The site says this clearly to users. When money, codes or passwords are involved, verify through the official app or a known phone number.

## License

MIT. `vendor/jsQR.js` is Apache-2.0 (© Cosmo Wolfe).
