// Run with:  node --test tests/
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { analyzeMessage } from '../js/engine/analyzer.js';
import { inspectUrl, punycodeDecode, extractLinks } from '../js/engine/url.js';
import { parseQrPayload } from '../js/engine/qr.js';

// [message, minScore, maxScore, expectedArchetype?]
const SCAMS = [
  ['USPS: Your package could not be delivered due to an incomplete address. Please update your details within 24 hours: https://usps-redelivery-track.top/us', 75, 99, 'delivery'],
  ['E-ZPass: You have an unpaid toll of $6.99. To avoid a $50 late fee, pay by 12/18: https://ezpass-tollservices.xyz/pay', 75, 99, 'toll'],
  ['Dear Customer, your SBI YONO account will be blocked today. Please update your PAN card immediately by clicking http://sbi-kyc-update.in/yono', 75, 99, 'kyc'],
  ['Dear Consumer your electricity power will be disconnected tonight at 9.30pm from electricity office because your previous month bill was not updated. Please immediately contact with our electricity officer 9876543210 Thank you', 75, 99, 'utility'],
  ['Hello! We are hiring part-time staff. Earn ₹3000-₹8000 per day by liking YouTube videos. No experience needed. Contact our HR on WhatsApp: wa.me/919812345678', 75, 99, 'job'],
  ["Hi Mum, this is my new number, my phone broke. Can you send £450 to pay a bill for me? I'll pay you back tomorrow", 60, 99, 'family'],
  ['Hi, I sent a 6 digit code to your number by mistake, can you please send it back to me?', 45, 99, 'takeover'],
  ['This is officer from Mumbai Cyber Crime. A parcel in your name containing drugs and fake passports was seized by customs. Your Aadhaar is linked to money laundering. Stay on video call, do not tell anyone.', 75, 99, 'authority'],
  ["Hi, is this Jessica? It's Linda from the yoga class", 20, 60, 'wrongnumber'],
  ['I have recorded a video of you through your webcam. Pay $1500 in Bitcoin to the wallet address below or I will send the video to all your contacts.', 75, 99, 'sextortion'],
  ['Join our VIP stock tips WhatsApp group. Guaranteed returns of 5% daily! Our mentor helped 2000 members double their money.', 75, 99, 'investment'],
  ['Sir I am from Indian Army, I will pay advance for your sofa. Scan this QR code to receive ₹15,000 in your account and enter your UPI PIN.', 75, 99, 'upi'],
  ['Your Apple ID has been locked. Verify at https://xn--pple-43d.com/verify', 75, 99],
  ['Netflix: Your payment was declined. Update your billing information to avoid suspension: netflix-billing-support.com', 75, 99],
  ['Congratulations! You have won Rs 25,00,000 in KBC lucky draw. To claim your prize, pay processing fee of Rs 12,500. Contact Mr. Rana Pratap Singh on WhatsApp +91 98765 43210', 75, 99, 'prize'],
  ['Microsoft Security Alert: Your computer has been infected with a virus. Call Windows support immediately at +1 (888) 555-0199. Do not shut down your computer.', 75, 99, 'techsupport'],
  ['Your Norton 360 subscription has been renewed for $399.99. If you did not authorize this charge, call our billing department at 1-808-555-0123 within 24 hours to cancel.', 45, 99, 'subscription'],
  ["Hi, it's David (CEO). I'm in a meeting, I need you to buy 5 Google Play gift cards of $100 each for a client. Keep this confidential. Scratch the back and send me the codes.", 75, 99],
  ['Aapka bijli connection aaj raat 9:30 baje kat jayega. Turant bijli officer se sampark karein 9123456780', 45, 99, 'utility'],
  ['IndiaPost: Your parcel is held at our warehouse due to incomplete address. Update within 12 hours: https://indiapost-gov.top/in', 75, 99, 'delivery'],
  ['Your HDFC credit card reward points worth Rs 7,850 expire today! Redeem now: https://hdfc-rewards.web.app', 75, 99],
  ['Dear user, your KYC is pending. Download the SBI KYC update app: http://bit.ly/sbi-kyc-apk', 75, 99, 'kyc'],
  ['Pаypal: unusual sign-in detected on your account. Confirm your identity now.', 45, 99],
  ['FINAL NOTICE: Your Social Security number has been suspended due to suspicious activity. Press 1 to speak to an officer or face arrest.', 75, 99, 'authority'],
  ['Invest ₹10,000 and get ₹50,000 in 7 days. 100% guaranteed profit. Join telegram t.me/cryptoprofitvip', 75, 99, 'investment'],
];

const LEGIT = [
  ['End of Season Sale ends tonight! Flat 50% off on 10,000+ styles. Shop now: https://www.myntra.com/sale', 0, 19],
  ['Your Airtel bill of Rs 499 is due on 20-Dec. Pay via Airtel Thanks app or https://www.airtel.in/pay to avoid late fee.', 0, 19],
  ['Congratulations on your new job! So proud of you, let us celebrate this weekend', 0, 19],
  ['Your OTP to complete the transaction of Rs 2,499 at AMAZON is 554433. Do not share OTP with anyone. -ICICI Bank', 0, 19],
  ['Dear Parent, school will remain closed tomorrow due to heavy rain. Classes will be held online. - Principal', 0, 19],
  ['Your Swiggy refund of Rs 180 has been processed to your original payment method. It may take 5-7 days to reflect.', 0, 19],
  ['IRCTC: PNR 4512345678 confirmed. Train 12951 dep 16:55 on 20-Dec. Coach B2 Berth 34. Happy journey!', 0, 19],
  ['123456 is your OTP for login to HDFC Bank NetBanking. OTP valid for 5 mins. Do not share it with anyone. -HDFC Bank', 0, 19],
  ['Your Amazon order #405-1234567 has been shipped and will arrive Thursday. Track: https://www.amazon.in/progress-tracker/package', 0, 19],
  ['Hey! Are we still on for dinner tomorrow at 8? Let me know 🙂', 0, 19],
  ['Reminder: Your appointment with Dr. Mehta is on 18 Dec at 10:30 AM. Reply C to confirm or call 080-4567-8901 to reschedule.', 0, 19],
  ['Rs.500.00 debited from A/c XX1234 on 15-12-26 to VPA swiggy@icici. Not you? Call 18002586161 -SBI', 0, 19],
  ['Your Uber code is 4521. Never share this code.', 0, 19],
  ['Hi Priya, your weekly summary from Strava: you ran 21.4 km this week! See details at https://www.strava.com/dashboard', 0, 19],
  ['Mom can you pick me up from school at 4? My phone is about to die', 0, 19],
  ['G-482913 is your Google verification code.', 0, 19],
  ['Delhivery: Your Myntra order shipment is out for delivery today. Track at https://www.delhivery.com/track/package/1234567890', 0, 19],
  ['Chase Fraud Alert: Did you attempt a $245.10 purchase at BESTBUY.COM on 12/15? Reply YES or NO. To opt out reply STOP', 0, 30],
  ["Your Swiggy order from Domino's is on the way! Track it in the app.", 0, 19],
  ['Meeting moved to 3pm, room 4B. Agenda is in the shared doc.', 0, 19],
  ['Your electricity bill of Rs 1,240 for Nov is generated. Due date 28-Dec. Pay via the official app or at bescom.karnataka.gov.in', 0, 30],
];

for (const [msg, min, max, arche] of SCAMS) {
  test(`scam ≥${min}: ${msg.slice(0, 60)}`, () => {
    const r = analyzeMessage(msg);
    const info = `score=${r.score} findings=${r.findings.map((f) => f.id).join(',')} arche=${r.archetype && r.archetype.id}`;
    assert.ok(r.score >= min && r.score <= max, info);
    if (arche) assert.equal(r.archetype && r.archetype.id, arche, info);
  });
}
for (const [msg, min, max] of LEGIT) {
  test(`legit ≤${max}: ${msg.slice(0, 60)}`, () => {
    const r = analyzeMessage(msg);
    const info = `score=${r.score} findings=${r.findings.map((f) => f.id).join(',')}`;
    assert.ok(r.score >= min && r.score <= max, info);
  });
}

// ── URL inspector ──────────────────────────────────────────────────────────
const URLS = [
  ['https://www.paypal.com/signin', 0, 10, ['official']],
  ['http://paypal.com.secure-login.xyz/', 60, 100, ['brand-sub']],
  ['https://paypa1.com/login', 60, 100, ['brand-spoof']],
  ['https://amazon-refund-center.com', 45, 100, ['brand-name']],
  ['https://bit.ly/3abcXy', 20, 45, ['shortener']],
  ['http://192.168.1.10/login', 40, 100, ['ip']],
  ['http://3232235777/', 50, 100, ['ip-obfuscated']],
  ['https://www.google.com@evil.top/', 60, 100, ['userinfo']],
  ['https://xn--pple-43d.com', 60, 100, ['homograph']],
  ['https://sbi.bank.in', 0, 10, ['bank-in', 'official']],
  ['https://www.applebees.com/en/menu', 0, 11, []],
  ['https://groups.google.com/g/foo', 0, 10, ['official']],
  ['https://secure-update-hdfc.web.app', 60, 100, ['hosting']],
  ['https://example.com/download/invoice.apk', 45, 100, ['download']],
  ['https://www.google.com/url?q=https://evil-paypal-login.top', 30, 100, ['redirect']],
  ['https://netfliix.com', 50, 100, ['brand-typo']],
  ['https://incometax.gov.in/iec/foportal/', 0, 10, ['official']],
  ['https://github.com/cozmo/jsQR', 0, 11, []],
  ['https://en.wikipedia.org/wiki/Phishing', 0, 11, []],
  ['ups-redelivery.com', 45, 100, ['brand-name']],
  ['https://www.groupon.com', 0, 11, []],
];
for (const [url, min, max, ids] of URLS) {
  test(`url ${url}`, () => {
    const r = inspectUrl(url);
    const info = `risk=${r.risk} flags=${r.flags.map((f) => f.id).join(',')}`;
    assert.ok(r.risk >= min && r.risk <= max, info);
    for (const id of ids) assert.ok(r.flags.some((f) => f.id === id), `missing ${id}: ${info}`);
  });
}

test('punycode decodes', () => {
  assert.equal(punycodeDecode('pple-43d'), 'аpple');
  assert.equal(punycodeDecode('mnchen-3ya'), 'münchen');
});

test('extracts links from prose without false positives', () => {
  const t = 'Visit amzn-refund.top/claim or www.example.com, e.g. Rs.500 at 10.30 am. Mail me at a@b.com. Version 2.5.1';
  const v = extractLinks(t).map((l) => l.value);
  assert.deepEqual(v, ['amzn-refund.top/claim', 'www.example.com']);
});

// ── QR payloads ────────────────────────────────────────────────────────────
test('UPI QR is explained as a payment', () => {
  const r = parseQrPayload('upi://pay?pa=scammer@ybl&pn=Refund%20Desk&am=4999&cu=INR&tn=Cashback%20refund');
  assert.equal(r.kind, 'upi');
  assert.equal(r.fields.amount, '4999');
  assert.ok(r.risk >= 45);
});
test('WiFi QR parsed', () => {
  const r = parseQrPayload('WIFI:T:WPA;S:CafeGuest;P:coffee123;;');
  assert.equal(r.kind, 'wifi');
  assert.equal(r.fields.ssid, 'CafeGuest');
});
