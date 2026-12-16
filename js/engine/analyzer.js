// Message analyzer: finds the tell-tale signs of scam messages (SMS, WhatsApp, email, DMs).
// Everything runs locally. No text ever leaves the device.

import { BRANDS } from './brands.js';
import { inspectUrl, extractLinks, extractEmails, extractPhones, FREEMAIL, isOfficialFor, brandLookalikes, SHORTENERS, splitHost, TEXT_CONFUSABLES } from './url.js';

// Gap that stays inside one sentence.
const G = (n) => `[^.!?\\n]{0,${n}}?`;
const re = (src) => new RegExp(src, 'giu');

const MONEY = '(?:₹|rs\\.?|inr|\\$|£|€|usd|gbp|eur|rupees?|dollars?|pounds?|lakh|crore|k\\b)';

export const RULES = [
  // ── Requests for secrets ─────────────────────────────────────────────────
  {
    id: 'ask-secret', sev: 'high', w: 0.5, arche: ['bank', 'kyc', 'takeover'], neg: true,
    title: 'Asks for a code, PIN or password',
    detail: 'No real bank, shop, courier or government office will ever ask you to share an OTP, PIN, CVV or password. Anyone who asks is trying to get into your account.',
    re: [
      re(`\\b(share|send|provide|tell|give|enter|confirm|reply|forward|submit|type|read out|disclose|fill|update|verify|mention|note down)\\b${G(40)}\\b(otp|one[\\s-]?time[\\s-]?(password|pin|code)|upi pin|atm pin|m-?pin|pin\\b|cvv|cvc|password|passcode|security code|verification code|6[\\s-]?digit code|card (number|details|no)|bank (details|account details)|account (number|details|no)\\b|login (details|credentials)|credentials|net ?banking (id|details|password)|ssn|social security (number|no)|aadhaa?r (number|no|otp|details)|pan (card|number|no|details)|date of birth|mother'?s maiden|seed phrase|recovery phrase|secret (phrase|key|words)|private key|12[\\s-]?words?|wallet phrase)`),
      re(`\\b(otp|pin|cvv|password|verification code|security code)\\b${G(25)}\\b(is required|is needed|required to|needed to|to (proceed|cancel|stop|receive|unblock) (the|your|this))`),
      re(`(otp|pin|password|code)\\s*(bata|batao|bataiye|bhejo|bhejiye|share kar(o|e|ein)?|de do|dijiye)`),
      re(`(ओटीपी|पिन|पासवर्ड)${G(20)}(बताएं|बताइए|भेजें|शेयर)`),
    ],
  },
  {
    id: 'code-mistake', sev: 'high', w: 0.65, arche: ['takeover'],
    title: 'Says a code was sent to you “by mistake”',
    detail: 'This is how WhatsApp, Telegram and social accounts get hijacked: the code you received is the key to YOUR account. Never forward it.',
    re: [
      re(`\\b(sent|send|texted|forwarded|got)\\b${G(40)}\\b(code|otp|pin|sms|text)\\b${G(40)}\\b(by mistake|accidentally|by accident|mistakenly|wrongly|to your number)`),
      re(`\\b(send|forward|share|give)\\s+(me\\s+)?(it|that|the code|the otp|that code|the 6[\\s-]?digit code)\\s+(back|to me|please)`),
      re(`\\b(code|otp)\\b${G(30)}\\b(by mistake|accidentally|mistakenly)\\b`),
    ],
  },

  // ── Pressure ─────────────────────────────────────────────────────────────
  {
    id: 'urgency', sev: 'medium', w: 0.18, arche: [],
    title: 'Rushes you',
    detail: 'Scammers create a deadline so you act before you think. Real organisations give you time and let you check through their official app or website.',
    re: [
      re(`\\b(urgent(ly)?|immediately|right away|right now|asap|act now|act fast|hurry|last (chance|warning|reminder|date)|final (notice|warning|reminder|attempt)|expires? (today|tonight|soon|in \\d+)|expiring (today|soon)|within (the next )?\\d+\\s?(hours?|hrs?|minutes?|mins?|days?)|before (midnight|today|tonight)|today itself|time[\\s-]?sensitive|don'?t delay|limited[\\s-]?time|only \\d+ (left|remaining)|ends (today|tonight)|by (tonight|end of (the )?day)|24\\s?(hrs|hours))\\b`),
      re(`\\b(turant|jaldi|abhi turant|aaj hi|aaj raat)\\b`),
      re(`(तुरंत|जल्दी|आज ही|आज रात)`),
    ],
  },
  {
    id: 'threat-account', sev: 'medium', w: 0.28, arche: ['bank', 'kyc', 'utility', 'subscription', 'toll'],
    title: 'Threatens to block or close something',
    detail: 'Messages that threaten to suspend your account, card, SIM or electricity unless you click or call are a classic scare tactic.',
    re: [
      re(`\\b(account|a\\/c|card|sim|mobile number|number|service|connection|electricity|power|wallet|upi|kyc|pan|aadhaa?r|subscription|membership|profile|apple id|access|license|licence|benefits?)\\b${G(50)}\\b(will be|has been|have been|is being|are being|was|is|gets?|getting|will get)\\s+(temporarily\\s+|permanently\\s+|soon\\s+)?(suspend|block|deactivat|disabl|terminat|clos|lock|restrict|disconnect|cancel|frozen|freez|expir|discontinu|cut|on hold|limited|barred|revok|seiz)\\w*`),
      re(`\\b(suspend|block|deactivat|disconnect|terminat|freez|lock)\\w*\\s+(your|the)\\s+(account|card|sim|number|service|connection|wallet|upi|license|licence)`),
      re(`\\b(band|block|bandh)\\s+(ho jayega|ho jaega|kar diya jayega|kar diya jaega|hoga|ho jayegi|ho jaegi)`),
      re(`(बंद|ब्लॉक)${G(10)}(हो जाएगा|कर दिया जाएगा|हो जाएगी)`),
    ],
  },
  {
    id: 'threat-legal', sev: 'high', w: 0.35, arche: ['authority', 'toll'],
    title: 'Threatens police, court or fines',
    detail: 'Police, tax offices and courts do not threaten arrest by text, WhatsApp or phone call, and never demand payment to “settle” a case.',
    re: [
      re(`\\b(legal action|legal proceedings|lawsuit|arrest(ed)?|arrest warrant|warrant|police (case|complaint|action)|fir\\b|court (case|notice|summons|order)|summons|prosecut\\w*|jail|imprison\\w*|criminal (case|charges|complaint)|non[\\s-]?bailable|deport\\w*|license (suspension|revocation)|credit score (damage|impact)|wage garnish\\w*)\\b`),
      re(`\\b(penalt(y|ies)|fine of)\\b`),
      re(`(गिरफ्तार|गिरफ्तारी|कानूनी कार्रवाई|एफआईआर)`),
    ],
  },
  {
    id: 'digital-arrest', sev: 'high', w: 0.65, arche: ['authority'],
    title: '“Digital arrest” / illegal-parcel script',
    detail: 'There is no such thing as a “digital arrest”. Fake officers claim your parcel, SIM or ID was used in a crime, keep you on a video call for hours and make you transfer money. Hang up and call 1930 (India) or your local police.',
    re: [
      re(`\\bdigital(ly)?[\\s-]?arrest\\w*`),
      re(`\\b(parcel|package|courier|shipment|consignment)\\b${G(80)}\\b(drugs|narcotics|mdma|contraband|illegal (items|goods|substances)|fake passports?|weapons|seized)\\b`),
      re(`\\b(aadhaa?r|pan|sim|mobile number|bank account|ssn|social security number|identity)\\b${G(50)}\\b(misused|used in|involved in|linked to|suspended for)\\b${G(40)}\\b(crime|fraud|money laundering|illegal|case|terror\\w*|drug|trafficking)`),
      re(`\\bmoney[\\s-]?laundering\\b`),
      re(`\\b(stay|remain) on (the )?(video )?call\\b`),
      re(`\\b(do not|don'?t) (disconnect|cut|end) (the|this) call\\b`),
      re(`(डिजिटल अरेस्ट)`),
    ],
  },
  {
    id: 'authority', sev: 'medium', w: 0.18, arche: ['authority'],
    title: 'Claims to be police, tax office or government',
    detail: 'Impersonating officials is one of the most effective scams. Real agencies contact you by official letter and never ask for payment over chat.',
    re: [
      re(`\\b(cbi|ncb|narcotics (control )?bureau|customs (department|officer|dept|duty|office)|cyber ?(crime|cell)( (police|department|branch|cell|officer))?|crime branch|police (officer|station|department|headquarters|inspector)|enforcement directorate|ed officer|trai|dot officer|income tax (department|officer)|irs (agent|officer)|hmrc|fbi|dhs|interpol|supreme court|high court|magistrate|federal agent|homeland security|immigration (officer|department)|sheriff'?s? (office|department)|treasury department|social security administration|ministry of)\\b`),
    ],
  },

  // ── Money ────────────────────────────────────────────────────────────────
  {
    id: 'gift-card', sev: 'high', w: 0.5, arche: ['techsupport', 'authority', 'family'],
    title: 'Wants payment in gift cards',
    detail: 'Gift cards are like cash: once you share the code the money is gone. No government, company or utility accepts gift cards as payment. Only scammers ask for them.',
    re: [re(`\\b(gift ?cards?|google play (cards?|codes?|gift)|itunes (cards?|codes?)|apple gift cards?|steam (cards?|wallet codes?)|amazon (gift )?card codes?|scratch (the|off) (back|card)|(card|voucher) (pin|codes?) (on the back|and send)|razer gold|vanilla (visa|card)|ebay gift)\\b`)],
  },
  {
    id: 'crypto-pay', sev: 'high', w: 0.38, arche: ['investment', 'sextortion', 'authority'],
    title: 'Mentions paying or investing in crypto',
    detail: 'Crypto payments can’t be reversed or traced, which makes them the favourite of scammers, especially in “investment” and blackmail scams.',
    re: [re(`\\b(bitcoin|btc|usdt|tether|crypto ?(currency|wallet|address|atm|exchange|trading|investment)|ethereum|eth wallet|wallet address|bitcoin atm|trc-?20|erc-?20|bnb|solana|airdrop)\\b`)],
  },
  {
    id: 'odd-payment', sev: 'medium', w: 0.22, arche: ['authority', 'family', 'job'],
    title: 'Asks you to move money in an unusual way',
    detail: 'Wire transfers, money apps and direct transfers to personal accounts are almost impossible to get back once sent.',
    re: [re(`\\b(wire transfer|western union|money ?gram|zelle (me|payment|it)|cash ?app (me|payment|it)|venmo me|send (the )?(money|cash|amount|payment) (via|through|by|to)|pay (via|through|by|on) (upi|gpay|google pay|phonepe|paytm|zelle|cash ?app|venmo)|transfer (the )?(amount|money|funds|payment) to|deposit (the )?(money|amount|cash) (in|into)|safe account|secure account|bitcoin atm)\\b`)],
  },
  {
    id: 'fee-upfront', sev: 'high', w: 0.4, arche: ['delivery', 'prize', 'job', 'loan'],
    title: 'Asks you to pay a fee to receive something',
    detail: 'Paying a “small” fee to release a parcel, prize, loan or job is the hook. Once you pay or enter card details, they take far more.',
    re: [
      re(`\\b(pay|small|nominal|minor|refundable|one[\\s-]?time|just|only)\\b${G(30)}\\b(processing|registration|redelivery|re-?delivery|re-?schedul\\w*|customs|clearance|release|handling|activation|verification|security|token|insurance|admin(istration)?|unlock(ing)?|withdraw(al)?|shipping|delivery|gst|tax|service|courier|postage|transfer)\\s*(fee|charge|charges|amount|deposit|duty|payment)\\b`),
      re(`\\b(redelivery|re-delivery|customs clearance|release|unpaid shipping|address correction) (fee|charge|payment)\\b`),
      re(`\\bpay\\b${G(30)}\\bto (receive|claim|get|unlock|release|withdraw|collect|activate)\\b`),
      re(`\\b(small|nominal|token) (amount|payment|fee)\\b`),
    ],
  },
  {
    id: 'upi-receive', sev: 'high', w: 0.6, arche: ['upi'],
    title: 'Tells you to scan a QR or enter a PIN to RECEIVE money',
    detail: 'You never need to scan a QR code, approve a request or enter your UPI PIN to receive money. Doing any of these SENDS money from your account.',
    re: [
      re(`\\b(scan|qr ?code|qr)\\b${G(60)}\\b(receive|get|claim|accept|credit)\\w*\\b${G(30)}(\\b(money|payment|amount|refund|cashback|prize|reward|advance|funds|rs\\.?|inr)\\b|₹|\\$)`),
      re(`\\b(enter|put|type|use|approve)\\b${G(20)}\\b(upi )?pin\\b${G(40)}\\b(receive|get|claim|accept|credit|refund|cashback)`),
      re(`\\b(receive|get|accept|claim)\\b${G(30)}\\b(money|payment|refund|cashback|amount)\\b${G(30)}\\b(enter|scan|approve|accept)\\b${G(20)}\\b(pin|qr|collect request|request)`),
      re(`\\b(approve|accept) (the )?(collect )?request\\b${G(30)}\\b(receive|refund|cashback|get)`),
      re(`\\b(paise|paisa|payment|refund)\\s+(milenge|mil jayenge|aa jayenge|receive kar)`),
    ],
  },
  {
    id: 'prize', sev: 'medium', w: 0.35, arche: ['prize'],
    title: 'Promises a prize, lottery or free gift',
    detail: 'If you didn’t enter a contest, you didn’t win one. “Prizes” are bait to collect fees or your bank details.',
    re: [
      re(`\\b(congratulations|congrats)\\b${G(60)}\\b(won|win|winner|selected|chosen|prize|reward|lucky|claim|lottery|gift|cashback|eligible|jackpot)`),
      re(`\\b(you('ve| have)? (won|been selected|been chosen|been shortlisted)|winner|lucky (draw|winner|customer|number|user)|lottery|jackpot|sweepstakes|claim (your|the) (prize|reward|gift|cashback|winnings|bonus)|free (gift|iphone|recharge|voucher|laptop|data|scooty|car)|kbc|kaun banega crorepati|spin (the|and) win)\\b`),
      re(`\\b(won|win|winning)\\b${G(30)}${MONEY}\\s?\\d[\\d,.]*`),
      re(`\\b(won|win|winning)\\b${G(30)}\\b(iphone|car|prize|lakh|crore|million|voucher|gift card|cash prize)`),
      re(`\\b(aapne|apne|aap ne)\\b${G(30)}\\b(jeeta|jeete|jita|jeet)`),
      re(`(बधाई हो|लॉटरी|इनाम|जीत लिया|जीते हैं)`),
    ],
  },
  {
    id: 'reward-points', sev: 'medium', w: 0.35, arche: ['prize', 'bank'],
    title: 'Reward points or cashback “about to expire”',
    detail: 'Fake reward-point messages lead to pages that copy your card details and OTP. Check points only in your bank’s own app.',
    re: [
      re(`\\b(reward|credit card|loyalty|bonus|cashback) points?\\b${G(60)}\\b(expir|redeem|lapse|worth|convert|cash)`),
      re(`\\bredeem (your|now|today|them|it)\\b`),
      re(`\\bcashback\\b${G(40)}\\b(claim|pending|receive|redeem|approved)`),
    ],
  },
  {
    id: 'returns', sev: 'high', w: 0.45, arche: ['investment'],
    title: 'Promises guaranteed or huge returns',
    detail: 'No legitimate investment guarantees high returns. “Double your money”, “assured daily profit” and “risk-free” are hallmarks of Ponzi and crypto scams.',
    re: [
      re(`\\b(guaranteed|assured|fixed|risk[\\s-]?free|100% (safe|sure|guaranteed))\\b${G(30)}\\b(returns?|profits?|income|earnings?|gains?)\\b`),
      re(`\\b(double|triple|10x|multiply|doubled|tripled) (your |their |my |the )?(money|investment|capital|amount)\\b`),
      re(`\\b\\d{1,3}\\s?%\\s?(daily|per day|a day|weekly|per week|monthly|per month)\\s*(returns?|profits?|income|interest|roi)?\\b`),
      re(`\\b(daily|weekly) (profit|returns?|income)\\b${G(30)}\\d`),
      re(`\\b(invest|deposit)\\b${G(20)}${MONEY}\\s?[\\d,]+${G(30)}\\b(get|earn|receive|withdraw)\\b${G(15)}${MONEY}\\s?[\\d,]+`),
    ],
  },
  {
    id: 'invest-group', sev: 'medium', w: 0.35, arche: ['investment'],
    title: 'Invites you to a trading tips or VIP investing group',
    detail: 'Fake “stock tips” and crypto groups on WhatsApp/Telegram show fake profits, then lock your money in a fake trading app.',
    re: [
      re(`\\b(vip|premium|exclusive|private) (group|channel|club|community|membership)\\b`),
      re(`\\b(stock|share|trading|crypto|forex|ipo|f&o|option)s? (tips|signals|mentor|coach|group|class|expert|guru|advisor|recommendations?)\\b`),
      re(`\\b(join|add|invite)\\b${G(40)}\\b(whatsapp|telegram) group\\b${G(60)}\\b(stock|invest|trad|profit|earn|crypto|ipo|returns?)`),
      re(`\\b(institutional|block trade|ipo allotment|pre[\\s-]?ipo|otc) (account|shares|quota|trading)\\b`),
    ],
  },
  {
    id: 'job', sev: 'medium', w: 0.38, arche: ['job'],
    title: 'Too-easy job or “task” offer',
    detail: 'Real employers don’t hire over random texts, pay you to like videos or rate products, or ask you to pre-pay to unlock “tasks”. These end with you losing money.',
    re: [
      re(`\\b(part[\\s-]?time|work from home|wfh|home[\\s-]?based|online|remote) (job|work|opportunity|position|vacancy|income|earning|staff|workers?|employees?|candidates?)s?\\b`),
      re(`\\b(like|liking|rate|rating|review|reviewing|subscribe to|subscribing to|follow|following|watch|watching)\\b${G(25)}\\b(videos?|products?|hotels?|youtube|google maps|instagram|restaurants?|movies?|apps?)\\b${G(50)}\\b(earn|pay|paid|commission|income|salary|money|${MONEY})`),
      re(`\\b(earn|income|salary|make|making|get paid)\\b${G(25)}${MONEY}\\s?\\d[\\d,]*\\s*(k\\b)?\\s*((-|to)\\s*${MONEY}?\\s?[\\d,]*\\s*(k\\b)?)?\\s*(per|\\/|a|every|daily|each)\\s*(day|hour|hr|week|task)`),
      re(`\\b(daily|per day) (income|earning|salary|payment)\\b`),
      re(`\\bno (experience|investment|qualification|skills?) (needed|required|necessary)\\b`),
      re(`\\b(hr|recruiter|hiring manager|recruitment team)\\b${G(60)}\\b(whatsapp|telegram)\\b`),
      re(`\\b(ghar baithe|ghar se)\\b${G(20)}\\b(kamaye|kamao|kamayein|earning|income|paise)`),
      re(`(घर बैठे|पार्ट टाइम जॉब)`),
    ],
  },
  {
    id: 'move-chat', sev: 'medium', w: 0.2, arche: ['job', 'investment', 'wrongnumber'], allowInLink: true,
    title: 'Moves you to WhatsApp or Telegram',
    detail: 'Scammers move the conversation to private chat apps where they can’t be filtered or reported as easily.',
    re: [
      re(`\\b(add|contact|message|text|join|reach|dm|chat with|ping|connect with)\\b${G(30)}\\b(on|via|through|at|in)\\s+(whatsapp|telegram|signal|wechat|line app)\\b`),
      re(`\\b(t\\.me|wa\\.me|chat\\.whatsapp\\.com)\\/`),
      re(`\\b(join|add)\\s+(our\\s+|us\\s+on\\s+|the\\s+|my\\s+)?(telegram|whatsapp)\\b`),
    ],
  },
  {
    id: 'remote-app', sev: 'high', w: 0.5, arche: ['techsupport', 'bank'],
    title: 'Asks you to install a remote-control or screen-sharing app',
    detail: 'Apps like AnyDesk, TeamViewer or QuickSupport let the other person see and control your phone or PC, including your banking apps and OTPs.',
    re: [re(`\\b(any ?desk|team ?viewer|quick ?support|rust ?desk|ultra ?viewer|airdroid|screen[\\s-]?shar(e|ing)|share (your )?screen|remote (access|desktop|control|support app)|supremo|zoho assist|logmein|splashtop|ammyy|connectwise|screenconnect)\\b`)],
  },
  {
    id: 'apk', sev: 'high', w: 0.55, arche: ['bank', 'kyc', 'utility', 'delivery'],
    title: 'Wants you to install an app from a link or file',
    detail: 'Apps sent as files or links (especially .apk on Android) are the most common way scammers take over phones, read your SMS/OTPs and empty bank accounts. Only install apps from the official Play Store or App Store.',
    re: [
      re(`\\.apk\\b`),
      re(`\\b(apk|app file|application file)\\b`),
      re(`\\b(install|download)\\b${G(30)}\\b(this|the|our|attached|below|given|following|new|updated)\\b${G(15)}\\b(app|application|software)\\b`),
    ],
  },
  {
    id: 'tech-virus', sev: 'medium', w: 0.4, arche: ['techsupport'],
    title: 'Says your device is infected or hacked',
    detail: 'Pop-ups and messages claiming a virus or “hacked device” push you to call fake support, who then charge you or take over your computer.',
    re: [
      re(`\\b(virus|malware|trojan|spyware|infected|hacked|compromised)\\b${G(40)}\\b(computer|device|pc|phone|system|laptop|mac|iphone|windows)\\b`),
      re(`\\b(microsoft|windows|apple|google|mac) (support|security|technician|helpdesk|help desk|defender|tech team)\\b`),
      re(`\\byour (computer|device|pc|phone|mac|ip address) (has been|is|was) (locked|blocked|infected|hacked|compromised)\\b`),
      re(`\\b(do not|don'?t)\\s+(shut down|turn off|restart|close|switch off)\\s+(your\\s+|the\\s+)?(computer|pc|device|browser|laptop|system)\\b`),
    ],
  },
  {
    id: 'invoice-callback', sev: 'medium', w: 0.38, arche: ['subscription', 'techsupport'],
    title: 'Fake invoice or renewal that asks you to call',
    detail: 'The “invoice” is fake. When you call to cancel, the “agent” asks for remote access or bank details to “refund” you.',
    re: [
      re(`\\b(norton|mcafee|geek ?squad|paypal|antivirus|amazon prime|apple care|microsoft|windows|best buy|coinbase|bitcoin)\\b${G(80)}\\b(invoice|renewal|auto[\\s-]?renew\\w*|subscription|order|charged|purchase|deducted|debited)\\b`),
      re(`\\b(invoice|renewal|subscription|order|purchase|charge|transaction)\\b${G(80)}\\b(if you (did not|didn'?t) (authori[sz]e|make|place|order|recogni[sz]e|request)|not (authori[sz]ed by you|you)|to cancel|to dispute|for (a )?refund)\\b${G(60)}\\b(call|contact|dial|ring)\\b`),
    ],
  },
  {
    id: 'delivery', sev: 'medium', w: 0.3, arche: ['delivery'],
    title: 'Delivery problem that needs you to act',
    detail: 'Fake “failed delivery” texts are among the most reported scams worldwide. Check deliveries only in the courier’s or shop’s own app.',
    re: [
      re(`\\b(package|parcel|shipment|delivery|courier|consignment|order|item)\\b${G(60)}\\b(failed|unable|held|pending|on hold|could not|couldn'?t|cannot|can'?t|missed|returned|incomplete|suspended|undeliverable|reschedul\\w*|has been stopped|was stopped|detained|in the warehouse|awaiting (payment|action|confirmation))\\b`),
      re(`\\b(address|zip ?code|postcode|pin ?code|house number)\\b${G(15)}\\b(is |was )?(incomplete|incorrect|invalid|wrong|missing|unclear)\\b`),
      re(`\\b(update|confirm|verify|correct)\\b${G(10)}\\b(your )?(delivery |shipping )?(address|details)\\b${G(40)}\\b(parcel|package|delivery|shipment|redeliver|link)`),
    ],
  },
  {
    id: 'toll', sev: 'high', w: 0.4, arche: ['toll'],
    title: 'Unpaid toll, parking or traffic fine',
    detail: 'Toll and traffic-fine texts are a fast-growing scam. Toll agencies and police don’t text payment links for fines. Check your account on the official website.',
    re: [
      re(`\\b(unpaid|outstanding|overdue|pending|due)\\b${G(20)}\\b(toll|tolls|toll charges?|parking|traffic (fine|ticket|violation|challan)|e-?challan|challan|penalty|road usage)\\b`),
      re(`\\b(e-?z ?pass|sun ?pass|fastrak|txtag|toll ?(by|services|authority|road)|fastag|the toll roads)\\b${G(60)}\\b(due|balance|pay|penalt|suspend|kyc|block|unpaid|outstanding|fee)`),
      re(`\\b(traffic|e-?challan|challan|dmv)\\b${G(60)}\\b(pay|unpaid|due|suspend|penalty)\\b`),
    ],
  },
  {
    id: 'kyc', sev: 'high', w: 0.4, arche: ['kyc'],
    title: 'Demands a KYC, PAN or Aadhaar update',
    detail: 'Banks and telecom companies never ask you to update KYC through a link or a call. Fake KYC messages lead to sites that steal your login and OTP.',
    re: [
      re(`\\bkyc\\b${G(50)}\\b(expir|pending|update|incomplete|block|suspend|not (done|completed|updated)|verify|due|reject|fail)`),
      re(`\\b(pan|aadhaa?r)\\b${G(30)}\\b(not linked|link(ed)? (now|immediately|today)|update|expir|deactivat|inactive|block)`),
      re(`\\b(update|complete|verify)\\s+(your\\s+)?(kyc|e-?kyc|pan|aadhaa?r)\\b`),
      re(`\\bkyc\\s+(update|karein|kare|karo|kijiye)\\b`),
      re(`(केवाईसी)`),
    ],
  },
  {
    id: 'verify-account', sev: 'medium', w: 0.28, arche: ['bank', 'subscription'],
    title: 'Asks you to verify or update your account details',
    detail: 'Legitimate companies don’t ask you to “verify” your account through a link in a message. Log in through the official app instead.',
    re: [
      re(`\\b(verify|confirm|update|validate|re-?activate|unlock|restore|reconfirm|re-?verify|secure|reset)\\s+(your\\s+)?(account|identity|details|information|info|card|profile|payment (method|details|information|info)|billing (details|information|info|address)|bank details|wallet|apple id|login|password)\\b`),
      re(`\\b(payment|billing)\\b${G(20)}\\b(failed|declined|unsuccessful|could not be processed|was not processed|issue|problem)\\b`),
    ],
  },
  {
    id: 'unusual-activity', sev: 'medium', w: 0.22, arche: ['bank'],
    title: '“Unusual activity” alarm',
    detail: 'Fake security alerts scare you into “securing” your account on a fake site or with a fake agent. Check by opening your bank’s app yourself.',
    re: [re(`\\b(unusual|suspicious|unauthori[sz]ed|unrecogni[sz]ed|strange|irregular) (activity|sign[\\s-]?in|log[\\s-]?in|transaction|access|charge|purchase|payment|attempt|device)\\b`), re(`\\b(we|we've|we have) (detected|noticed|identified)\\b`)],
  },
  {
    id: 'refund', sev: 'medium', w: 0.3, arche: ['subscription', 'prize'],
    title: 'Unexpected refund, rebate or overpayment',
    detail: 'Fake refunds are used to grab card details, or to trick you into “returning” money that was never sent to you.',
    re: [
      re(`\\b(you are|you're|you have been) (eligible|entitled|approved) (for|to) (a |an )?(refund|rebate|compensation|reimbursement|tax refund|stimulus|grant|payout)\\b`),
      re(`\\b(refund|rebate|reimbursement|compensation|tax return)\\b${G(40)}\\b(click|claim|process|pending|approved|ready|initiated|link|form|unclaimed)\\b`),
      re(`\\b(overcharged|overpaid|charged twice|double charged|duplicate (charge|payment))\\b`),
      re(`\\b(sent|transferred|credited|paid) (you )?(too much|extra|excess|by mistake|wrongly|accidentally)\\b`),
    ],
  },
  {
    id: 'family', sev: 'high', w: 0.4, arche: ['family'],
    title: '“Hi Mum/Dad, this is my new number”',
    detail: 'Scammers pretend to be your child or relative on a new number, then ask for urgent money. Call your family member on their OLD number before doing anything.',
    re: [
      re(`\\b(hi|hey|hello|hii+)\\s+(mum|mom|mummy|mommy|mama|maa|dad|daddy|papa|pa|grandma|granny|grandpa|nana|nani|dadi|dada|son|beta|daughter|bro|sis|uncle|aunty)\\b`),
      re(`\\b(this is|it'?s|its) (my|me on my) new (number|phone|mobile)\\b`),
      re(`\\b(lost|broke|dropped|smashed|damaged) my (phone|mobile)\\b`),
      re(`\\bnew number\\b${G(30)}\\b(save|delete|old)`),
      re(`\\b(grandma|grandpa|grandmother|grandfather|nana|nani|dadi|dada)\\b${G(60)}\\b(jail|bail|accident|hospital|arrested|trouble|urgent)`),
      re(`\\b(bail money|need bail|post bail)\\b`),
      re(`\\b(mera|ye mera|yeh mera) (naya|new) (number|no)\\b`),
    ],
  },
  {
    id: 'money-request', sev: 'medium', w: 0.2, arche: ['family'],
    title: 'Asks you to send money',
    detail: 'Before sending money to anyone who messages you, confirm who they are through a different channel, such as a phone call to a number you already know.',
    re: [
      re(`\\b(send|transfer|lend|loan me|borrow|wire|pay|need)\\b${G(30)}(${MONEY}\\s?\\d[\\d,.]*|\\d[\\d,]{2,}\\s?${MONEY}|\\b(money|cash|funds|bucks)\\b)`),
      re(`\\bpay (a|my|this|the) (bill|invoice|fee|rent)\\b${G(15)}\\bfor me\\b`),
      re(`\\b(paise|paisa|pese) (bhej|transfer|chahiye|de do)`),
    ],
  },
  {
    id: 'wrong-number', sev: 'medium', w: 0.35, arche: ['wrongnumber'],
    title: '“Wrong number” opener',
    detail: 'Many romance and fake-crypto (“pig-butchering”) scams start with a friendly “sorry, wrong number” text. The goal is to start a chat and build trust over weeks.',
    re: [
      re(`^\\s*(hi|hello|hey)[,!. ]*\\s*(is this|are you|this is)\\s+[a-z]+\\s*\\??`),
      re(`\\b(sorry|oops|apologi[sz]e)\\b${G(15)}\\bwrong (number|person|contact)\\b`),
      re(`\\b(you|you've|you have) (got|have) the wrong number\\b`),
      re(`\\b(my|our) (assistant|secretary|friend) (gave|saved|sent) (me )?(the )?(wrong|your) number\\b`),
      re(`\\b(is this|are you) (still )?(mr|mrs|ms|miss|dr)\\.? [a-z]+\\b`),
      re(`\\b(nice|pleasure|glad) to (meet|know) you\\b${G(40)}\\b(where|what) (are you|do you)\\b`),
      re(`\\bfate\\b${G(30)}\\b(friends?|meet|brought)`),
    ],
  },
  {
    id: 'sextortion', sev: 'high', w: 0.6, arche: ['sextortion'],
    title: 'Blackmail: claims to have private videos of you',
    detail: 'These blackmail messages are sent to millions of people. The sender almost never has anything. Don’t pay or reply. If a real image is involved, contact the police.',
    re: [
      re(`\\bi (have|recorded|installed|captured|got)\\b${G(40)}\\b(video|webcam|camera|malware|trojan|spyware|access to your (device|computer|phone|contacts))`),
      re(`\\b(pay|send|transfer)\\b${G(40)}\\b(bitcoin|btc|crypto)\\b${G(80)}\\b(video|contacts|friends|family|delete|leak|publish)`),
      re(`\\b(intimate|adult|porn|explicit|private|nude|naked)\\b${G(40)}\\b(video|recording|photos?|pictures?|content|site)\\b${G(80)}\\b(share|send|leak|publish|contacts|friends|family)`),
      re(`\\b(leak|share|send|publish)\\b${G(40)}\\b(video|photos?|pictures?)\\b${G(40)}\\b(contacts|friends|family|everyone)`),
    ],
  },
  {
    id: 'loan', sev: 'medium', w: 0.35, arche: ['loan'],
    title: 'Instant or “pre-approved” loan offer',
    detail: 'Fake loan apps and offers charge “processing fees” or harvest your contacts and photos to blackmail you later. Borrow only from registered banks/NBFCs.',
    re: [
      re(`\\b(pre[\\s-]?approved|instant|guaranteed|easy|quick)\\b${G(20)}\\bloan\\b`),
      re(`\\bloan\\b${G(40)}\\b(no documents?|without documents?|no (credit|cibil) check|low cibil|bad credit (ok|okay|accepted)|in \\d+ (minutes|mins)|without (income|salary) proof)\\b`),
      re(`\\bloan (approved|sanctioned|disbursed)\\b`),
    ],
  },
  {
    id: 'utility', sev: 'high', w: 0.5, arche: ['utility'],
    title: 'Electricity or gas will be cut “tonight”',
    detail: 'Power companies don’t send personal-number texts threatening same-day disconnection. This scam makes you call a “bill officer” who installs a remote app and drains your account.',
    re: [
      re(`\\b(electricity|power|bijli|light|gas|water|current)\\s+(connection|supply|bill|service|meter)\\b${G(80)}\\b(disconnect\\w*|cut|discontinu\\w*|tonight|today|9[.:]?30|10[.:]?30)\\b`),
      re(`\\b(previous|last) month'?s?\\b${G(10)}\\bbill\\b${G(30)}\\b(not (been )?(updated|paid|received))`),
      re(`\\b(electricity|bijli|power) (officer|department|office|board)\\b`),
      re(`\\b(bijli|light)\\s+(kat|cut)\\s+(jayegi|jaegi|jayega|di jayegi)\\b`),
      re(`(बिजली)${G(40)}(काट|कट)`),
    ],
  },
  {
    id: 'secrecy', sev: 'high', w: 0.4, arche: ['authority', 'family', 'investment'],
    title: 'Tells you to keep it secret',
    detail: 'Scammers isolate you so no one can warn you. Anyone telling you not to talk to your bank, family or police is a scammer.',
    re: [
      re(`\\b(do not|don'?t|never|must not)\\s+(tell|inform|discuss (this|it)? ?with|talk to|speak to|contact|involve|let)\\b${G(20)}\\b(anyone|anybody|family|bank|police|others|parents|relatives|friends|staff|employees)\\b`),
      re(`\\bkeep (this|it|the matter)\\b${G(10)}\\b(confidential|secret|private|between us|to yourself)\\b`),
      re(`\\b(confidential|secret) (case|investigation|matter)\\b`),
    ],
  },
  {
    id: 'army-buyer', sev: 'medium', w: 0.25, arche: ['upi'],
    title: 'Claims to be army / military personnel',
    detail: 'Fake “army officer” buyers and sellers on OLX, Facebook Marketplace and rental sites are a well-known scam. They “pay” via a QR code that actually takes your money.',
    re: [re(`\\b(i am|i'm|im|i work)\\b${G(10)}\\b(in the |an? |in )?(army|military|indian army|crpf|bsf|cisf|navy|air ?force|paramilitary|defence)\\b`)],
  },
  {
    id: 'too-good-deal', sev: 'low', w: 0.2, arche: ['prize'],
    title: 'Price that’s too good to be true',
    detail: 'Huge discounts on phones, gadgets or branded items are used to lure you to fake shops that take payment and never deliver.',
    re: [re(`\\b(8\\d|9\\d)\\s?% off\\b`), re(`\\b(iphone|macbook|ps5|playstation|airpods|galaxy s\\d+|rolex)\\b${G(30)}(${MONEY})\\s?\\d{1,3}(?![\\d,])`)],
  },
  {
    id: 'boss', sev: 'high', w: 0.35, arche: ['boss'],
    title: 'Pretends to be your boss or a senior colleague',
    detail: '“I’m in a meeting, can you quickly buy gift cards / make a transfer for me?” is a classic impersonation scam. Confirm in person or by calling a number you already have.',
    re: [
      re(`\\b(i'?m|i am|am)\\s+(in|stuck in|busy in|about to (start|enter)|going into)\\s+(a\\s+|an\\s+)?(meeting|conference|board meeting|call|seminar)\\b`),
      re(`\\b(it'?s|this is|from)\\s+(your\\s+)?(ceo|md|director|boss|manager|chairman|principal|managing director)\\b`),
      re(`\\b(ceo|md|director|boss|manager|chairman)\\b${G(40)}\\b(urgent|favou?r|quick task|discreet|confidential)\\b`),
      re(`\\b(can you|could you) (do me a|do a) (quick )?favou?r\\b`),
    ],
  },
  {
    id: 'id-suspended', sev: 'high', w: 0.45, arche: ['authority'],
    title: 'Says your ID number is suspended or misused',
    detail: 'Social Security numbers, Aadhaar, PAN or National Insurance numbers are not “suspended” over the phone. Government agencies don’t call or text to threaten arrest.',
    re: [
      re(`\\b(social security|ssn|national insurance|ni number|sin)( number| no)?\\b${G(25)}\\b(suspend|block|frozen|freez|cancel|deactivat|compromised|misused)\\w*`),
    ],
  },
  {
    id: 'press-1', sev: 'low', w: 0.15, arche: ['authority', 'subscription'],
    title: '“Press 1” robocall script',
    detail: 'Robocalls that tell you to press a key to “speak to an officer” or “cancel the order” connect you to scam call centres.',
    re: [re(`\\bpress (1|one|9|0)\\b`)],
  },
  {
    id: 'generic-greeting', sev: 'low', w: 0.08, arche: [],
    title: 'Generic greeting',
    detail: 'Companies you deal with usually know your name. “Dear Customer” or “Dear User” is common in mass scam messages.',
    re: [re(`(^|\\n)\\s*(dear\\s+(customer|user|client|sir|madam|sir\\/madam|member|valued customer|account ?holder|beneficiary|winner|card ?holder|subscriber|applicant)|valued customer|attention)\\b`)],
  },
];

const NEGATION = /\b(do not|don'?t|dont|never|not|no one|nobody|won'?t|will not|without|nor)\b[^.!?\n]{0,25}$/i;

// ── Text preparation with index mapping back to the original text ───────────
const ZERO_WIDTH = /[​-‏‪-‮⁠-⁤﻿­͏᠎]/u;

function prepare(text) {
  let cased = '', lower = '';
  const map = [];
  let hidden = 0;
  const hiddenRanges = [];
  for (let i = 0; i < text.length;) {
    const cp = text.codePointAt(i);
    const ch = String.fromCodePoint(cp);
    const len = ch.length;
    if (ZERO_WIDTH.test(ch)) { hidden++; hiddenRanges.push([i, i + len]); i += len; continue; }
    const norm = ch.normalize('NFKC');
    for (const c of norm) {
      const lc = c.toLowerCase();
      const folded = TEXT_CONFUSABLES[lc];
      const outC = folded ? (c === lc ? folded : folded.toUpperCase()) : c;
      const outL = folded || (lc.length === c.length ? lc : c);
      for (let k = 0; k < outC.length; k++) { cased += outC[k]; lower += outL[k] ?? outC[k]; map.push(i); }
    }
    i += len;
  }
  map.push(text.length);
  return { cased, lower, map, hidden, hiddenRanges };
}

function toOrig(prep, s, e) {
  return [prep.map[s], e >= prep.map.length - 1 ? prep.map[prep.map.length - 1] : prep.map[e]];
}

// mixed-script words (e.g. "Pаypal" with a Cyrillic "а")
function mixedScriptWords(text) {
  const out = [];
  const re = /[\p{L}\p{M}]{2,}/gu;
  let m;
  while ((m = re.exec(text))) {
    const w = m[0];
    if (/[A-Za-z]/.test(w) && /[\p{Script=Cyrillic}\p{Script=Greek}]/u.test(w)) out.push({ start: m.index, end: m.index + w.length, value: w });
  }
  return out;
}

// ── Main entry ───────────────────────────────────────────────────────────────
export function analyzeMessage(text) {
  const src = String(text || '');
  if (!src.trim()) return null;
  const prep = prepare(src);
  const findings = [];
  const fired = new Set();

  const links = extractLinks(src);
  const emails = extractEmails(src);
  const phones = extractPhones(src);
  const linkRanges = [...links, ...emails].map((l) => [l.start, l.end]);
  const inLink = (s, e) => linkRanges.some(([a, b]) => s >= a && e <= b);
  let safetyNote = false;

  for (const rule of RULES) {
    const ranges = [];
    const evidence = [];
    let k = 0;
    for (const rx of rule.re) {
      rx.lastIndex = 0;
      let m, guard = 0, hit = false;
      while ((m = rx.exec(prep.lower)) && guard++ < 20) {
        if (m[0].length === 0) { rx.lastIndex++; continue; }
        if (rule.neg) {
          // "Never share your OTP" is a safety warning, not a request. Also handle Hinglish "share na karein".
          const pre = prep.lower.slice(Math.max(0, m.index - 40), m.index);
          const post = prep.lower.slice(m.index + m[0].length, m.index + m[0].length + 25);
          if (NEGATION.test(pre) || /\b(never|not|don'?t|do not)\b/.test(m[0]) || /^\s*(na|mat|nahi)\b/.test(post) || /\b(na|mat|nahi) (kare|karein|karo|batayein|bataye|bataen|den|dein)\b/.test(post)) {
            safetyNote = true;
            continue;
          }
        }
        const [s, e] = toOrig(prep, m.index, m.index + m[0].length);
        if (!rule.allowInLink && inLink(s, e)) continue;
        if (ranges.some(([a, b]) => s < b && e > a)) continue;
        ranges.push([s, e]);
        evidence.push(src.slice(s, e));
        hit = true;
      }
      if (hit) k++;
    }
    if (ranges.length) {
      fired.add(rule.id);
      // several independent patterns of the same rule = stronger evidence
      const w = Math.min(0.8, rule.w * (1 + 0.3 * (k - 1)));
      findings.push({ id: rule.id, title: rule.title, detail: rule.detail, sev: rule.sev, w, arche: rule.arche, ranges, evidence: [...new Set(evidence)].slice(0, 4) });
    }
  }

  // OTP-style safety language ("never share your OTP") – a small good sign
  if (/\b(never|do not|don'?t|not to)\b[^.!?\n]{0,30}\b(share|disclose|tell)\b[^.!?\n]{0,30}\b(otp|pin|password|code)\b/i.test(prep.lower) || /\b(otp|pin|password|code)\b[^.!?\n]{0,40}\b(do not|don'?t|never)\b[^.!?\n]{0,15}\b(share|disclose)\b/i.test(prep.lower)) safetyNote = true;

  // Hidden / disguised characters
  const mixed = mixedScriptWords(src);
  if (prep.hidden > 0 || mixed.length) {
    const ranges = [...mixed.map((w) => [w.start, w.end])];
    const ev = mixed.map((w) => w.value);
    if (prep.hidden) ev.push(`${prep.hidden} invisible character${prep.hidden > 1 ? 's' : ''}`);
    findings.push({ id: 'hidden-chars', sev: 'high', w: mixed.length ? 0.4 : 0.25, arche: [], title: 'Disguised or invisible characters', detail: 'The message hides invisible characters or swaps in look-alike letters from other alphabets (like a Cyrillic “а” in place of “a”). Legitimate senders don’t do this. It’s done to slip past spam filters.', ranges, evidence: ev.slice(0, 4) });
    fired.add('hidden-chars');
  }

  // SHOUTING / excessive punctuation
  const letters = src.replace(/[^A-Za-z]/g, '');
  const upper = src.replace(/[^A-Z]/g, '');
  if (letters.length > 40 && upper.length / letters.length > 0.45) {
    findings.push({ id: 'shouting', sev: 'low', w: 0.08, arche: [], title: 'LOTS OF CAPITAL LETTERS', detail: 'Shouty formatting is a pressure tactic common in spam and scams.', ranges: [], evidence: [] });
  }
  const bangs = (src.match(/!/g) || []).length;
  if (bangs >= 3 || /!!|‼|⚠️|🚨|❗/.test(src)) {
    findings.push({ id: 'alarm-punct', sev: 'low', w: 0.06, arche: [], title: 'Alarm punctuation and emoji', detail: 'Lots of “!!!”, 🚨 or ⚠️ are used to make you panic.', ranges: [], evidence: [] });
  }

  // ── Brands mentioned (outside of the links themselves) ────────────────────
  const brandsMentioned = [];
  for (const b of BRANDS) {
    for (const rx of b.text) {
      const g = new RegExp(rx.source, rx.flags.includes('g') ? rx.flags : rx.flags + 'g');
      let m, hit = false;
      while ((m = g.exec(prep.cased))) {
        const [s, e] = toOrig(prep, m.index, m.index + m[0].length);
        if (!inLink(s, e)) { hit = true; break; }
      }
      if (hit) { brandsMentioned.push(b); break; }
    }
  }

  // ── Links ─────────────────────────────────────────────────────────────────
  const linkReports = links.map((l) => ({ ...l, report: inspectUrl(l.value) }));
  for (const l of linkReports) {
    const r = l.report;
    if (!r.ok) continue;
    const bad = r.flags.filter((f) => f.sev === 'high' || f.sev === 'medium');
    if (r.risk >= 12 && bad.length) {
      findings.push({
        id: 'link:' + l.value, sev: r.risk >= 45 ? 'high' : 'medium', w: Math.min(0.7, r.risk / 100), arche: [], link: true,
        title: `Suspicious link: ${r.registrableUnicode || r.host}`,
        detail: bad.slice(0, 3).map((f) => f.title).join(' · '),
        reasons: bad.slice(0, 4), ranges: [[l.start, l.end]], evidence: [l.value],
      });
    }
  }
  if (links.length) fired.add('has-link');

  // Claims to be a brand, link goes elsewhere
  const officialLinks = [];
  if (brandsMentioned.length && linkReports.length) {
    for (const l of linkReports) {
      const r = l.report;
      if (!r.ok || !r.host) continue;
      const okFor = brandsMentioned.filter((b) => isOfficialFor(b, r.host));
      if (okFor.length) { officialLinks.push({ link: l, brands: okFor }); continue; }
      const anyOfficial = BRANDS.some((b) => isOfficialFor(b, r.host));
      const isShort = SHORTENERS.has(r.host) || SHORTENERS.has(r.registrable);
      const names = brandsMentioned.slice(0, 2).map((b) => b.name).join(' / ');
      if (isShort) {
        findings.push({ id: 'brand-short', sev: 'medium', w: 0.3, arche: [], title: `Says it’s from ${names}, but hides the link`, detail: `The message mentions ${names}, but uses a short link (${r.host}) so you can’t see where it goes. Big companies send links on their own domain.`, ranges: [[l.start, l.end]], evidence: [l.value] });
      } else if (!anyOfficial) {
        findings.push({ id: 'brand-mismatch', sev: 'high', w: 0.5, arche: [], title: `Says it’s from ${names}, but the link goes to ${r.registrableUnicode}`, detail: `${r.registrableUnicode} is not an official ${names} website. This mismatch is the single most reliable sign of a phishing message.`, ranges: [[l.start, l.end]], evidence: [l.value] });
        fired.add('brand-mismatch');
      }
    }
  }

  // Emails: lookalikes & free webmail for "official" senders
  for (const em of emails) {
    const looks = brandLookalikes(em.domain);
    if (looks.length) {
      findings.push({ id: 'email-spoof:' + em.value, sev: 'high', w: 0.5, arche: [], title: `Email address imitates ${looks[0].brand.name}`, detail: `“${em.domain}” is not ${looks[0].brand.name}’s real email domain.`, ranges: [[em.start, em.end]], evidence: [em.value] });
    } else if (FREEMAIL.has(em.domain) && (brandsMentioned.length || fired.has('authority'))) {
      findings.push({ id: 'freemail', sev: 'medium', w: 0.3, arche: [], title: 'Official-sounding, but uses a free email address', detail: `Banks, companies and government departments use their own email domains, not ${em.domain}.`, ranges: [[em.start, em.end]], evidence: [em.value] });
    }
  }

  // Call-back numbers
  const callVerbs = /\b(call|dial|ring|contact|whatsapp|text|sms|helpline|customer care|toll[\s-]?free|reach us|call us|call back|missed call)\b[^.!?\n]{0,50}$/i;
  const callPhones = phones.filter((p) => callVerbs.test(src.slice(Math.max(0, p.start - 60), p.start)) || /^\s*(to|for)\b/.test(src.slice(p.end, p.end + 8)));
  if (callPhones.length) {
    const strong = ['threat-account', 'threat-legal', 'utility', 'invoice-callback', 'authority', 'tech-virus', 'prize', 'kyc'].some((id) => fired.has(id));
    findings.push({ id: 'callback', sev: strong ? 'medium' : 'low', w: strong ? 0.2 : 0.1, arche: ['subscription', 'utility', 'techsupport'], title: 'Wants you to call or message a number', detail: 'If a message claims to be from a company, call the number on their official website, app or the back of your card. Never the number in the message.', ranges: callPhones.map((p) => [p.start, p.end]), evidence: callPhones.map((p) => p.value).slice(0, 3) });
    fired.add('callback');
  }

  // ── Combination signals ───────────────────────────────────────────────────
  const has = (id) => fired.has(id);
  const combo = (cond, id, w, title, detail) => { if (cond) findings.push({ id, sev: 'high', w, arche: [], combo: true, title, detail, ranges: [], evidence: [] }); };
  combo(has('urgency') && (has('threat-account') || has('threat-legal')) && (links.length || has('callback')), 'combo-pressure', 0.15, 'Pressure + threat + action', 'A deadline, a threat and a link or number to act on: the textbook structure of a scam message.');
  combo(has('ask-secret') && (has('urgency') || has('threat-account') || has('unusual-activity')), 'combo-secret', 0.15, 'Scares you, then asks for secrets', 'Creating panic and then asking for a code or password is how accounts get stolen.');
  combo(has('family') && (has('money-request') || has('odd-payment') || has('gift-card')), 'combo-family', 0.35, 'Unknown number + family claim + money', 'Before sending anything, call your relative on the number you already have saved.');
  combo((has('prize') || has('refund') || has('job') || has('loan')) && has('fee-upfront'), 'combo-fee', 0.3, 'Pay first to get paid', 'You’ll never receive money by paying money first. This is “advance-fee” fraud.');
  combo(has('authority') && (has('gift-card') || has('crypto-pay') || has('odd-payment')), 'combo-authority-pay', 0.4, 'An “official” asking for payment', 'Police, tax departments and courts never collect money through gift cards, crypto, UPI or transfers to personal accounts.');
  combo(has('job') && (has('move-chat') || has('fee-upfront') || has('crypto-pay')), 'combo-job', 0.2, 'Job offer that moves to chat apps or needs money', 'Task-based job scams pay small amounts first, then make you “deposit” to unlock bigger tasks.');
  combo((has('returns') || has('invest-group')) && (has('move-chat') || has('crypto-pay')), 'combo-invest', 0.25, 'Big returns + private chat or crypto', 'Fake investment platforms recruit through Telegram/WhatsApp groups and crypto. Withdrawals are blocked once you deposit more.');
  combo(has('boss') && (has('gift-card') || has('odd-payment') || has('secrecy')), 'combo-boss', 0.3, 'Boss impersonation + unusual payment', 'Senior staff never ask you to secretly buy gift cards or move money. Verify in person.');
  combo(has('kyc') && (links.length || has('apk') || has('callback')), 'combo-kyc', 0.2, 'KYC demand with a link, app or number', 'KYC is completed only at your bank branch or inside the bank’s official app.');

  // ── Score ─────────────────────────────────────────────────────────────────
  let keep = 1;
  for (const f of findings) keep *= 1 - f.w;
  let score = Math.round((1 - keep) * 100);
  if (links.length && score < 6) score += 3; // any link deserves a little caution
  score = Math.max(1, Math.min(99, score));

  const level = score >= 75 ? 'danger' : score >= 45 ? 'warn' : score >= 20 ? 'caution' : 'safe';

  // Archetype
  const archeScore = {};
  for (const f of findings) for (const a of f.arche || []) archeScore[a] = (archeScore[a] || 0) + f.w;
  // brand category hints
  const top = Object.entries(archeScore).sort((a, b) => b[1] - a[1])[0];
  const archetype = top && score >= 20 ? { id: top[0], strength: top[1] } : null;

  // Good signs
  const good = [];
  if (!links.length) good.push('No links to click.');
  if (officialLinks.length && officialLinks.length === linkReports.length) good.push(`Links go to official ${officialLinks[0].brands[0].name} websites (${[...new Set(officialLinks.map((o) => o.link.report.registrable))].join(', ')}).`);
  const asksMoneyOrSecrets = ['ask-secret', 'code-mistake', 'gift-card', 'crypto-pay', 'odd-payment', 'fee-upfront', 'upi-receive', 'money-request'].some(has);
  if (!asksMoneyOrSecrets) good.push('Doesn’t ask for money, codes or passwords.');
  if (safetyNote && !has('ask-secret') && !has('code-mistake')) good.push('Includes a standard “never share your OTP” warning. Real banks add this, but scammers sometimes copy it too.');
  if (!has('urgency') && !has('threat-account') && !has('threat-legal')) good.push('No threats or artificial deadlines.');

  // Highlights for the UI (merged, highest severity wins)
  const sevRank = { high: 3, medium: 2, low: 1 };
  const marks = [];
  for (const f of findings) for (const [s, e] of f.ranges) marks.push({ start: s, end: e, sev: f.sev, title: f.title, id: f.id });
  for (const [s, e] of prep.hiddenRanges) marks.push({ start: s, end: e, sev: 'high', title: 'Invisible character', id: 'hidden', hidden: true });
  marks.sort((a, b) => a.start - b.start || sevRank[b.sev] - sevRank[a.sev]);
  const highlights = [];
  for (const m of marks) {
    const last = highlights[highlights.length - 1];
    if (last && m.start < last.end) {
      if (sevRank[m.sev] > sevRank[last.sev]) { last.sev = m.sev; }
      if (!last.titles.includes(m.title)) last.titles.push(m.title);
      last.end = Math.max(last.end, m.end);
    } else highlights.push({ start: m.start, end: m.end, sev: m.sev, titles: [m.title], hidden: m.hidden });
  }

  const sevOrder = { high: 0, medium: 1, low: 2 };
  findings.sort((a, b) => sevOrder[a.sev] - sevOrder[b.sev] || b.w - a.w);

  return {
    score, level, findings, highlights, archetype, good,
    links: linkReports, emails, phones, brands: brandsMentioned.map((b) => b.name),
    stats: { chars: src.length, words: (src.match(/\S+/g) || []).length },
  };
}

export const LEVELS = {
  safe: { label: 'No obvious red flags', short: 'Low risk' },
  caution: { label: 'Suspicious. Be careful.', short: 'Suspicious' },
  warn: { label: 'Likely a scam', short: 'Likely scam' },
  danger: { label: 'Almost certainly a scam', short: 'Scam' },
};

// exported for tests
export { prepare as _prepare, splitHost as _splitHost };
