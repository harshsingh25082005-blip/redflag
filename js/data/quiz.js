// "Scam or legit?" training rounds. A mix of real-world scam scripts and genuine messages.
export const QUIZ = [
  {
    from: 'AX-HDFCBK', channel: 'SMS', scam: false,
    text: '482913 is your OTP for login to HDFC Bank NetBanking. Valid for 5 mins. Do not share it with anyone. -HDFC Bank',
    why: 'Legit. It’s an OTP you requested, sent from the bank’s registered sender name. It has no link and asks you to share nothing. (Getting an OTP you did NOT request means someone has your password. Change it.)',
  },
  {
    from: '+1 (213) 555-0187', channel: 'SMS', scam: true,
    text: 'USPS: Your package could not be delivered due to an incomplete address. Please update your details within 24 hours: https://usps.redelivery-track.top/us',
    why: 'Scam. USPS doesn’t text links from personal numbers, and the real site is usps.com. This link really goes to “redelivery-track.top”. The “usps.” at the front is decoration.',
  },
  {
    from: 'Amazon', channel: 'Email', scam: false,
    text: 'Your order #405-8823145-2290 has shipped and will arrive Thursday. Track your package: https://www.amazon.in/progress-tracker/package',
    why: 'Legit. The link goes to amazon.in, Amazon’s real domain. It doesn’t ask for payment or details. Even so, tracking inside the app is the safest habit.',
  },
  {
    from: '+44 7700 900461', channel: 'WhatsApp', scam: true,
    text: 'Hi Mum, this is my new number, my phone fell in the bath 🙈 Can you do me a favour and pay a bill for me? I can’t log into my banking yet x',
    why: 'Scam. The classic “Hi Mum” script: unknown number, a family claim, then an urgent payment. Call your child on their old number first.',
  },
  {
    from: 'JD-SBIINB', channel: 'SMS', scam: false,
    text: 'Rs.1,250.00 debited from A/c XX4521 on 14-12-26 to VPA zomato@icici. Not you? Call 18001234 or SMS BLOCK 4521 to 567676 -SBI',
    why: 'Legit. It’s a transaction alert from the bank’s sender ID. It has no link and asks for no details. Note: genuine alerts tell you how to BLOCK, never to share an OTP.',
  },
  {
    from: '+91 70123 45678', channel: 'SMS', scam: true,
    text: 'Dear Customer, your SBI YONO account will be blocked today. Please update your PAN card immediately by clicking http://sbi-kyc-update.in/yono',
    why: 'Scam. It comes from a 10-digit mobile number, not a bank sender ID. It threatens to block your account and links to a non-bank domain. Indian banks now use “.bank.in” and never ask for KYC via links.',
  },
  {
    from: 'Rohan', channel: 'WhatsApp', scam: false,
    text: 'Dinner was fun! I added it to Splitwise, you owe ₹640. Pay whenever 😄',
    why: 'Legit. A known contact, an expected request, and no link or pressure. Normal life still exists!',
  },
  {
    from: '+62 812-3456-7890', channel: 'WhatsApp', scam: true,
    text: 'Hello! We are hiring part-time staff. Earn ₹3000-₹8000 per day by liking YouTube videos. No experience needed. Contact our HR on Telegram: t.me/hr_priya_jobs',
    why: 'Scam. Being paid to like videos is the opening move of task-based job fraud. After a few small payouts you’ll be asked to “deposit” money for prepaid tasks.',
  },
  {
    from: 'Google', channel: 'SMS', scam: false,
    text: 'G-118204 is your Google verification code.',
    why: 'Legit, IF you just tried to sign in. If you didn’t, someone has your password: change it and don’t share the code with anyone who asks.',
  },
  {
    from: '+91 93123 00981', channel: 'SMS', scam: true,
    text: 'Dear Consumer your electricity power will be disconnected tonight at 9.30pm from electricity office because your previous month bill was not updated. Please immediately contact our electricity officer 9876543210',
    why: 'Scam. Power companies don’t send same-night disconnection threats from personal numbers. The “officer” will ask you to install a remote-access app.',
  },
  {
    from: 'Priya (friend)', channel: 'WhatsApp', scam: true,
    text: 'Hey! I sent a 6 digit code to your number by mistake 😅 can you please send it to me? It’s urgent',
    why: 'Scam, even from a friend’s account. The code is YOUR WhatsApp login code. Your friend’s account is probably already hijacked. Never forward codes.',
  },
  {
    from: 'Netflix', channel: 'Email', scam: false,
    text: 'We couldn’t process your payment for this month. To keep watching, update your payment details at netflix.com/YourAccount.',
    why: 'Probably legit. It points to netflix.com, the real domain, without a deadline or threat. Safest move: open the Netflix app and check Account yourself.',
  },
  {
    from: 'toll-notice@ezpass-billing.com', channel: 'Email', scam: true,
    text: 'E-ZPass Final Notice: You have an unpaid toll of $6.99. To avoid a $50 late fee and suspension of your driving privileges, pay by 12/18: https://ezpass-tollservices.xyz/pay',
    why: 'Scam. A tiny amount with a big threat, and a “.xyz” domain that isn’t a toll agency’s. Toll fraud texts and emails are among the fastest-growing scams.',
  },
  {
    from: 'Paytm', channel: 'App', scam: false,
    text: '₹2,000 received from Rahul Verma in your bank account XX9087. Balance updated.',
    why: 'Legit. Notice that receiving money requires nothing from you: no QR, no PIN, no approval. If someone says otherwise, it’s a scam.',
  },
];
