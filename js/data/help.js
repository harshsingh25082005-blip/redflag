// Where to report scams and get help, per country. Checked December 2026.
export const COUNTRIES = [
  {
    id: 'in', flag: '🇮🇳', name: 'India',
    urgent: { label: 'Lost money? Call 1930 now', tel: '1930', note: 'National Cyber Crime Helpline. Report within the first hours: banks can freeze money that hasn’t been withdrawn yet.' },
    report: [
      { label: 'National Cyber Crime Reporting Portal', href: 'https://cybercrime.gov.in/', note: 'File a complaint for financial fraud, sextortion and other cyber crime.' },
      { label: 'Chakshu on Sanchar Saathi', href: 'https://sancharsaathi.gov.in/', note: 'Report suspected fraud calls, SMS and WhatsApp messages, even if you didn’t lose money.' },
      { label: 'RBI Sachet', href: 'https://sachet.rbi.org.in/', note: 'Report unregulated deposit schemes and check whether an entity is RBI-regulated.' },
      { label: 'Your bank’s helpline', note: 'Use the number on the back of your card or in the official app to block cards and UPI.' },
    ],
  },
  {
    id: 'us', flag: '🇺🇸', name: 'United States',
    urgent: { label: 'Lost money? Call your bank first', note: 'Use the number on your card. Ask them to stop or reverse the payment, then report below.' },
    report: [
      { label: 'Forward scam texts to 7726 (SPAM)', note: 'Free on all major carriers. Helps block the sender.' },
      { label: 'ReportFraud.ftc.gov', href: 'https://reportfraud.ftc.gov/', note: 'Federal Trade Commission: report any scam or fraud.' },
      { label: 'FBI IC3', href: 'https://www.ic3.gov/', note: 'Internet crime, crypto and investment fraud, business email compromise.' },
      { label: 'IdentityTheft.gov', href: 'https://www.identitytheft.gov/', note: 'Recovery plan if your SSN or identity was stolen.' },
      { label: 'Phishing emails', note: 'Forward to reportphishing@apwg.org and to the company being impersonated.' },
    ],
  },
  {
    id: 'uk', flag: '🇬🇧', name: 'United Kingdom',
    urgent: { label: 'Lost money? Call 159', tel: '159', note: 'Stop Scams UK’s 159 connects you safely to your bank’s fraud team.' },
    report: [
      { label: 'Report Fraud (replaced Action Fraud)', href: 'https://www.reportfraud.police.uk/', note: 'Online or 0300 123 2040. England, Wales and Northern Ireland. In Scotland call Police Scotland on 101.' },
      { label: 'Forward scam texts to 7726', note: 'Free. Reports the message to your mobile network.' },
      { label: 'Forward scam emails to report@phishing.gov.uk', note: 'The National Cyber Security Centre takes down phishing sites.' },
    ],
  },
  {
    id: 'ca', flag: '🇨🇦', name: 'Canada',
    urgent: { label: 'Lost money? Call your bank, then the CAFC', tel: '18884958501', note: 'Canadian Anti-Fraud Centre: 1-888-495-8501.' },
    report: [
      { label: 'Canadian Anti-Fraud Centre', href: 'https://antifraudcentre-centreantifraude.ca/', note: 'Report fraud online or by phone.' },
      { label: 'Forward scam texts to 7726', note: 'Supported by Canadian carriers.' },
      { label: 'Local police', note: 'File a report if you lost money. Banks often ask for the report number.' },
    ],
  },
  {
    id: 'au', flag: '🇦🇺', name: 'Australia',
    urgent: { label: 'Lost money? Call your bank immediately', note: 'Then contact IDCARE (1800 595 160) for free identity-theft support.' },
    report: [
      { label: 'Scamwatch', href: 'https://www.scamwatch.gov.au/', note: 'Report scams to the National Anti-Scam Centre.' },
      { label: 'ReportCyber', href: 'https://www.cyber.gov.au/report-and-recover/report', note: 'Report cybercrime to police via the Australian Signals Directorate.' },
      { label: 'Telstra customers: forward scam texts to 7226', note: 'Free. Other carriers: report via Scamwatch.' },
    ],
  },
  {
    id: 'other', flag: '🌍', name: 'Anywhere else',
    urgent: { label: 'Lost money? Call your bank or payment app now', note: 'The faster you act, the better the chance of freezing the transfer.' },
    report: [
      { label: 'Local police / cyber crime unit', note: 'Ask for a report number. Banks and insurers need it.' },
      { label: 'Report inside the app', note: 'WhatsApp, Telegram, Instagram and Facebook all have “Report” options that take down scam accounts.' },
      { label: 'StopNCII.org', href: 'https://stopncii.org/', note: 'Being blackmailed with intimate images? This free tool helps stop them being shared on major platforms.' },
    ],
  },
];

export const RECOVERY = [
  {
    id: 'paid', icon: '💳', title: 'I paid money or shared card details',
    steps: [
      'Call your bank or card issuer NOW using the number on your card or in their app. Ask them to block the card and dispute or recall the payment.',
      'India: call 1930 immediately. Money can often be frozen if reported within hours.',
      'Screenshot everything: messages, numbers, UPI IDs, transaction IDs, websites.',
      'File an official report (see your country above) and keep the reference number.',
      'Expect “recovery scams”: anyone promising to get your money back for a fee is another scammer.',
    ],
  },
  {
    id: 'otp', icon: '🔑', title: 'I shared an OTP, PIN or password',
    steps: [
      'Change the password from a device you trust, and log out of all other sessions.',
      'If it was a banking OTP or PIN: call your bank to block cards, UPI and net banking.',
      'Turn on two-step verification everywhere (WhatsApp: Settings → Account → Two-step verification).',
      'If you reuse that password anywhere else, change it there too, and consider a password manager.',
    ],
  },
  {
    id: 'app', icon: '📱', title: 'I installed an app or gave remote access',
    steps: [
      'Turn on airplane mode / disconnect the internet immediately.',
      'Uninstall the app (AnyDesk, TeamViewer, or the unknown .apk). On Android, also check Settings → Security → Device admin apps and Accessibility, and remove anything unknown.',
      'From ANOTHER device, call your bank to freeze accounts and change banking passwords.',
      'If you’re unsure, back up photos and factory-reset the phone.',
    ],
  },
  {
    id: 'id', icon: '🪪', title: 'I shared ID documents (Aadhaar, PAN, SSN, passport)',
    steps: [
      'India: lock your Aadhaar biometrics in the mAadhaar app or at uidai.gov.in, and check your credit report for loans you didn’t take.',
      'US: freeze your credit at Equifax, Experian and TransUnion, and follow IdentityTheft.gov.',
      'UK: consider Cifas Protective Registration and check your credit file.',
      'Watch for new accounts, SIM cards or loans opened in your name.',
    ],
  },
  {
    id: 'blackmail', icon: '🛑', title: 'Someone is threatening or blackmailing me',
    steps: [
      'Stop replying and don’t pay. Paying almost always leads to more demands.',
      'Save the evidence (screenshots, usernames, payment addresses), then block the person.',
      'Report to police / your national cyber crime portal and to the platform.',
      'For intimate images use StopNCII.org (adults) or Take It Down by NCMEC (under-18s).',
      'Talk to someone you trust. You’re not alone and it’s not your fault.',
    ],
  },
];

export const GOLDEN_RULES = [
  { icon: '⏸️', title: 'Pause', text: 'Urgency is the scammer’s best weapon. Nothing real expires in 30 minutes.' },
  { icon: '🔗', title: 'Don’t use their link', text: 'Open the official app or type the address yourself.' },
  { icon: '📞', title: 'Call back on a known number', text: 'From the back of your card or the official website, never the one in the message.' },
  { icon: '🤐', title: 'Codes are keys', text: 'Never share OTPs, PINs or passwords. No real company will ever ask.' },
  { icon: '📥', title: 'Receiving needs nothing', text: 'You never scan, pay or enter a PIN to receive money or a prize.' },
  { icon: '🗣️', title: 'Tell someone', text: 'Scammers want you isolated. A 2-minute chat with a friend breaks the spell.' },
];
