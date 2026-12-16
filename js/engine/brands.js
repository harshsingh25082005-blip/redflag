// Brands and organisations that scammers commonly impersonate.
//   text    – patterns that detect the brand being *mentioned* in a message
//   tokens  – names used to spot lookalike domains (compared after "skeleton" normalisation)
//   domains – official registrable domains (a host matches if it equals or ends with ".<domain>")
//   gov     – true for government bodies: any government domain (.gov, .gov.in, .gov.uk …) counts as official
//   short   – tokens shorter than 5 chars must match a whole hyphen/digit-separated word in a domain

export const BRANDS = [
  // ── Payments, wallets & crypto ───────────────────────────────────────────
  { id: 'paypal', name: 'PayPal', text: [/\bpay\s?pal\b/i], tokens: ['paypal'], domains: ['paypal.com', 'paypal.me', 'paypalobjects.com'] },
  { id: 'paytm', name: 'Paytm', text: [/\bpaytm\b/i], tokens: ['paytm'], domains: ['paytm.com', 'paytm.in', 'paytmbank.com', 'paytmpayments.bank.in'] },
  { id: 'phonepe', name: 'PhonePe', text: [/\bphone\s?pe\b/i], tokens: ['phonepe'], domains: ['phonepe.com'] },
  { id: 'gpay', name: 'Google Pay', text: [/\b(google\s?pay|gpay)\b/i], tokens: ['gpay', 'googlepay'], domains: ['google.com', 'pay.google.com', 'gpay.app.goo.gl'] },
  { id: 'npci', name: 'UPI / NPCI', text: [/\bnpci\b/i, /\bbhim\b/i], tokens: ['npci', 'bhimupi'], domains: ['npci.org.in', 'bhimupi.org.in'] },
  { id: 'coinbase', name: 'Coinbase', text: [/\bcoinbase\b/i], tokens: ['coinbase'], domains: ['coinbase.com'] },
  { id: 'binance', name: 'Binance', text: [/\bbinance\b/i], tokens: ['binance'], domains: ['binance.com'] },
  { id: 'metamask', name: 'MetaMask', text: [/\bmeta\s?mask\b/i], tokens: ['metamask'], domains: ['metamask.io'] },
  { id: 'trustwallet', name: 'Trust Wallet', text: [/\btrust\s?wallet\b/i], tokens: ['trustwallet'], domains: ['trustwallet.com'] },
  { id: 'zelle', name: 'Zelle', text: [/\bzelle\b/i], tokens: ['zelle', 'zellepay'], domains: ['zellepay.com', 'zelle.com'] },
  { id: 'cashapp', name: 'Cash App', text: [/\bcash\s?app\b/i], tokens: ['cashapp'], domains: ['cash.app', 'cashapp.com', 'squareup.com'] },
  { id: 'venmo', name: 'Venmo', text: [/\bvenmo\b/i], tokens: ['venmo'], domains: ['venmo.com'] },

  // ── Big tech & online services ───────────────────────────────────────────
  { id: 'amazon', name: 'Amazon', text: [/\bamazon\b/i, /\bamzn\b/i], tokens: ['amazon', 'amzn'], domains: ['amazon.com', 'amazon.in', 'amazon.co.uk', 'amazon.de', 'amazon.ca', 'amazon.com.au', 'amazon.fr', 'amazon.it', 'amazon.es', 'amazon.co.jp', 'amazon.ae', 'amazon.sa', 'amazon.sg', 'amazon.nl', 'amazon.com.br', 'amazon.com.mx', 'amazon.pl', 'amazon.se', 'amazon.eg', 'amzn.to', 'amzn.in', 'amzn.eu', 'amzn.com', 'a.co', 'primevideo.com', 'aboutamazon.com', 'amazonpay.in'] },
  { id: 'apple', name: 'Apple', text: [/\bapple\s?(id|pay|support|store|care|icloud)\b/i, /\bicloud\b/i, /\bitunes\b/i], tokens: ['apple', 'icloud', 'itunes', 'appleid'], domains: ['apple.com', 'icloud.com', 'apple.co', 'me.com', 'mzstatic.com'] },
  { id: 'microsoft', name: 'Microsoft', text: [/\bmicrosoft\b/i, /\boffice\s?365\b/i, /\boutlook\b/i, /\bonedrive\b/i, /\bwindows defender\b/i], tokens: ['microsoft', 'office365', 'outlook', 'onedrive', 'msonline', 'hotmail'], domains: ['microsoft.com', 'live.com', 'outlook.com', 'office.com', 'office365.com', 'microsoftonline.com', 'msn.com', 'windows.com', 'xbox.com', 'aka.ms', 'sharepoint.com', 'onedrive.com', 'skype.com', 'bing.com', 'azure.com', 'hotmail.com', 'microsoft365.com', 'cloud.microsoft'] },
  { id: 'google', name: 'Google', text: [/\bgoogle\b/i, /\bgmail\b/i, /\byoutube\b/i], tokens: ['google', 'gmail', 'youtube'], domains: ['google.com', 'gmail.com', 'youtube.com', 'youtu.be', 'goo.gl', 'g.co', 'android.com', 'googleusercontent.com', 'google.co.in', 'google.co.uk', 'google.ca', 'google.com.au', 'google.de', 'google.fr', 'withgoogle.com', 'blog.google', 'forms.gle'] },
  { id: 'facebook', name: 'Facebook / Meta', text: [/\bfacebook\b/i, /\bmeta (support|verified|business)\b/i, /\bmessenger\b/i], tokens: ['facebook', 'fb', 'metabusiness', 'metasupport'], short: true, domains: ['facebook.com', 'fb.com', 'fb.me', 'meta.com', 'messenger.com', 'facebookmail.com', 'metastatus.com'] },
  { id: 'instagram', name: 'Instagram', text: [/\binstagram\b/i, /\binsta\b/i], tokens: ['instagram'], domains: ['instagram.com', 'facebookmail.com', 'mail.instagram.com'] },
  { id: 'whatsapp', name: 'WhatsApp', text: [/\bwhats\s?app\b/i], tokens: ['whatsapp'], domains: ['whatsapp.com', 'wa.me', 'whatsapp.net'] },
  { id: 'telegram', name: 'Telegram', text: [], tokens: ['telegram'], domains: ['telegram.org', 't.me', 'telegram.me'] },
  { id: 'netflix', name: 'Netflix', text: [/\bnetflix\b/i], tokens: ['netflix'], domains: ['netflix.com', 'nflxext.com', 'netflix.net'] },
  { id: 'spotify', name: 'Spotify', text: [/\bspotify\b/i], tokens: ['spotify'], domains: ['spotify.com', 'spotify.link'] },
  { id: 'linkedin', name: 'LinkedIn', text: [/\blinked\s?in\b/i], tokens: ['linkedin'], domains: ['linkedin.com', 'lnkd.in'] },
  { id: 'docusign', name: 'DocuSign', text: [/\bdocu\s?sign\b/i], tokens: ['docusign'], domains: ['docusign.com', 'docusign.net'] },
  { id: 'dropbox', name: 'Dropbox', text: [/\bdropbox\b/i], tokens: ['dropbox'], domains: ['dropbox.com', 'db.tt', 'dropboxusercontent.com'] },
  { id: 'adobe', name: 'Adobe', text: [/\badobe\b/i], tokens: ['adobe'], domains: ['adobe.com', 'adobe.ly', 'acrobat.com'] },
  { id: 'steam', name: 'Steam', text: [/\bsteam (account|community|gift|wallet|support)\b/i], tokens: ['steampowered', 'steamcommunity'], domains: ['steampowered.com', 'steamcommunity.com', 'steam.com'] },
  { id: 'roblox', name: 'Roblox', text: [/\broblox\b/i, /\brobux\b/i], tokens: ['roblox'], domains: ['roblox.com'] },
  { id: 'uber', name: 'Uber', text: [/\buber\b/i], tokens: ['uber'], short: true, domains: ['uber.com'] },
  { id: 'airbnb', name: 'Airbnb', text: [/\bairbnb\b/i], tokens: ['airbnb'], domains: ['airbnb.com', 'airbnb.co.in', 'airbnb.co.uk', 'airbnb.ca', 'airbnb.com.au'] },
  { id: 'booking', name: 'Booking.com', text: [/\bbooking\.com\b/i], tokens: ['bookingcom'], domains: ['booking.com'] },
  { id: 'norton', name: 'Norton', text: [/\bnorton\b/i, /\blifelock\b/i], tokens: ['norton', 'nortonlifelock'], domains: ['norton.com', 'nortonlifelock.com', 'gen.digital'] },
  { id: 'mcafee', name: 'McAfee', text: [/\bmc\s?afee\b/i], tokens: ['mcafee'], domains: ['mcafee.com'] },
  { id: 'geeksquad', name: 'Geek Squad', text: [/\bgeek\s?squad\b/i], tokens: ['geeksquad'], domains: ['geeksquad.com', 'bestbuy.com'] },

  // ── Shopping ─────────────────────────────────────────────────────────────
  { id: 'flipkart', name: 'Flipkart', text: [/\bflipkart\b/i], tokens: ['flipkart'], domains: ['flipkart.com', 'fkrt.it', 'fkrt.co'] },
  { id: 'myntra', name: 'Myntra', text: [/\bmyntra\b/i], tokens: ['myntra'], domains: ['myntra.com'] },
  { id: 'meesho', name: 'Meesho', text: [/\bmeesho\b/i], tokens: ['meesho'], domains: ['meesho.com'] },
  { id: 'swiggy', name: 'Swiggy', text: [/\bswiggy\b/i], tokens: ['swiggy'], domains: ['swiggy.com', 'swiggy.in'] },
  { id: 'zomato', name: 'Zomato', text: [/\bzomato\b/i], tokens: ['zomato'], domains: ['zomato.com'] },
  { id: 'ebay', name: 'eBay', text: [/\bebay\b/i], tokens: ['ebay'], short: true, domains: ['ebay.com', 'ebay.co.uk', 'ebay.de', 'ebay.ca', 'ebay.com.au', 'ebay.in', 'ebay.us'] },
  { id: 'walmart', name: 'Walmart', text: [/\bwalmart\b/i], tokens: ['walmart'], domains: ['walmart.com', 'walmart.ca'] },
  { id: 'costco', name: 'Costco', text: [/\bcostco\b/i], tokens: ['costco'], domains: ['costco.com', 'costco.ca', 'costco.co.uk'] },
  { id: 'bestbuy', name: 'Best Buy', text: [/\bbest\s?buy\b/i], tokens: ['bestbuy'], domains: ['bestbuy.com', 'bestbuy.ca'] },

  // ── Couriers & post ──────────────────────────────────────────────────────
  { id: 'usps', name: 'USPS', text: [/\bUSPS\b/i, /\bunited states postal service\b/i, /\bpostal service\b/i], tokens: ['usps'], short: true, domains: ['usps.com', 'usps.gov', 'uspis.gov'] },
  { id: 'ups', name: 'UPS', text: [/\bUPS\b/], tokens: ['ups'], short: true, domains: ['ups.com'] },
  { id: 'fedex', name: 'FedEx', text: [/\bfed\s?ex\b/i], tokens: ['fedex'], domains: ['fedex.com'] },
  { id: 'dhl', name: 'DHL', text: [/\bDHL\b/i], tokens: ['dhl'], short: true, domains: ['dhl.com', 'dhl.de', 'dhl.co.uk', 'dhl.co.in', 'dhl.ca', 'dhl.com.au', 'dhlparcel.co.uk', 'dhlecommerce.co.uk'] },
  { id: 'royalmail', name: 'Royal Mail', text: [/\broyal\s?mail\b/i], tokens: ['royalmail'], domains: ['royalmail.com', 'royalmail.co.uk', 'royalmailgroup.com'] },
  { id: 'evri', name: 'Evri', text: [/\bevri\b/i, /\bhermes parcel/i], tokens: ['evri'], short: true, domains: ['evri.com'] },
  { id: 'indiapost', name: 'India Post', text: [/\bindia\s?post\b/i, /\bspeed\s?post\b/i], tokens: ['indiapost'], domains: ['indiapost.gov.in', 'dopchecklist.gov.in'] },
  { id: 'bluedart', name: 'Blue Dart', text: [/\bblue\s?dart\b/i], tokens: ['bluedart'], domains: ['bluedart.com'] },
  { id: 'delhivery', name: 'Delhivery', text: [/\bdelhivery\b/i], tokens: ['delhivery'], domains: ['delhivery.com'] },
  { id: 'canadapost', name: 'Canada Post', text: [/\bcanada\s?post\b/i], tokens: ['canadapost'], domains: ['canadapost.ca', 'canadapost-postescanada.ca', 'postescanada.ca'] },
  { id: 'auspost', name: 'Australia Post', text: [/\baustralia\s?post\b/i, /\bauspost\b/i], tokens: ['auspost', 'australiapost'], domains: ['auspost.com.au'] },

  // ── Banks (India) ────────────────────────────────────────────────────────
  { id: 'sbi', name: 'State Bank of India', text: [/\bSBI\b/i, /\bstate bank of india\b/i, /\byono\b/i], tokens: ['sbi', 'onlinesbi', 'sbiyono', 'yonosbi'], short: true, domains: ['sbi.co.in', 'onlinesbi.sbi', 'onlinesbi.com', 'sbicard.com', 'sbi.bank.in', 'yonosbi.sbi', 'sbi'] },
  { id: 'hdfc', name: 'HDFC Bank', text: [/\bhdfc\b/i], tokens: ['hdfc', 'hdfcbank'], domains: ['hdfcbank.com', 'hdfc.com', 'hdfcbank.net', 'hdfc.bank.in', 'hdfcbank.bank.in'] },
  { id: 'icici', name: 'ICICI Bank', text: [/\bicici\b/i], tokens: ['icici', 'icicibank'], domains: ['icicibank.com', 'icici.bank.in', 'icicibank.bank.in', 'icicidirect.com'] },
  { id: 'axis', name: 'Axis Bank', text: [/\baxis\s?bank\b/i], tokens: ['axisbank'], domains: ['axisbank.com', 'axis.bank.in', 'axisbank.bank.in'] },
  { id: 'kotak', name: 'Kotak Mahindra Bank', text: [/\bkotak\b/i], tokens: ['kotak', 'kotakbank'], domains: ['kotak.com', 'kotak.bank.in', 'kotakbank.bank.in'] },
  { id: 'pnb', name: 'Punjab National Bank', text: [/\bPNB\b/i, /\bpunjab national bank\b/i], tokens: ['pnb', 'pnbindia'], short: true, domains: ['pnbindia.in', 'pnb.bank.in', 'pnb.co.in'] },
  { id: 'bob', name: 'Bank of Baroda', text: [/\bbank of baroda\b/i], tokens: ['bankofbaroda'], domains: ['bankofbaroda.in', 'bankofbaroda.com', 'bankofbaroda.bank.in'] },

  // ── Banks (US / UK / global) ─────────────────────────────────────────────
  { id: 'chase', name: 'Chase', text: [/\bchase (bank|account|card|alert|fraud)\b/i, /\bjp\s?morgan\b/i], tokens: ['chase', 'jpmorgan'], domains: ['chase.com', 'jpmorgan.com', 'jpmorganchase.com'] },
  { id: 'bofa', name: 'Bank of America', text: [/\bbank of america\b/i, /\bbofa\b/i], tokens: ['bankofamerica', 'bofa'], short: true, domains: ['bankofamerica.com', 'bofa.com', 'ml.com'] },
  { id: 'wellsfargo', name: 'Wells Fargo', text: [/\bwells\s?fargo\b/i], tokens: ['wellsfargo'], domains: ['wellsfargo.com', 'wf.com'] },
  { id: 'citi', name: 'Citi', text: [/\bciti\s?bank\b/i, /\bciti (card|alert)\b/i], tokens: ['citibank', 'citi'], short: true, domains: ['citi.com', 'citibank.com', 'citibankonline.com'] },
  { id: 'capitalone', name: 'Capital One', text: [/\bcapital\s?one\b/i], tokens: ['capitalone'], domains: ['capitalone.com', 'capitalone.co.uk', 'capitalone.ca'] },
  { id: 'hsbc', name: 'HSBC', text: [/\bhsbc\b/i], tokens: ['hsbc'], short: true, domains: ['hsbc.com', 'hsbc.co.uk', 'hsbc.co.in', 'hsbc.ca', 'hsbc.com.au', 'hsbc.com.hk', 'us.hsbc.com'] },
  { id: 'barclays', name: 'Barclays', text: [/\bbarclays\b/i, /\bbarclaycard\b/i], tokens: ['barclays', 'barclaycard'], domains: ['barclays.co.uk', 'barclays.com', 'barclaycard.co.uk', 'barclaycardus.com'] },
  { id: 'lloyds', name: 'Lloyds Bank', text: [/\blloyds\b/i], tokens: ['lloyds', 'lloydsbank'], domains: ['lloydsbank.com', 'lloydsbank.co.uk', 'lloydsbankinggroup.com'] },
  { id: 'natwest', name: 'NatWest', text: [/\bnat\s?west\b/i], tokens: ['natwest'], domains: ['natwest.com'] },
  { id: 'santander', name: 'Santander', text: [/\bsantander\b/i], tokens: ['santander'], domains: ['santander.co.uk', 'santander.com', 'santanderbank.com'] },
  { id: 'monzo', name: 'Monzo', text: [/\bmonzo\b/i], tokens: ['monzo'], domains: ['monzo.com', 'monzo.me'] },
  { id: 'revolut', name: 'Revolut', text: [/\brevolut\b/i], tokens: ['revolut'], domains: ['revolut.com', 'revolut.me'] },

  // ── Telecom ──────────────────────────────────────────────────────────────
  { id: 'airtel', name: 'Airtel', text: [/\bairtel\b/i], tokens: ['airtel'], domains: ['airtel.in', 'airtel.com'] },
  { id: 'jio', name: 'Jio', text: [/\bjio\b/i], tokens: ['jio', 'reliancejio'], short: true, domains: ['jio.com', 'jio.in', 'ril.com'] },
  { id: 'vi', name: 'Vi (Vodafone Idea)', text: [/\bvodafone\b/i, /\bvodafone idea\b/i], tokens: ['vodafone', 'myvi'], domains: ['myvi.in', 'vodafone.com', 'vodafone.co.uk', 'vodafone.in'] },
  { id: 'bsnl', name: 'BSNL', text: [/\bbsnl\b/i], tokens: ['bsnl'], short: true, domains: ['bsnl.co.in', 'bsnl.in'] },
  { id: 'att', name: 'AT&T', text: [/\bAT&T\b/i], tokens: ['att'], short: true, domains: ['att.com', 'att.net'] },
  { id: 'verizon', name: 'Verizon', text: [/\bverizon\b/i], tokens: ['verizon'], domains: ['verizon.com', 'vzw.com', 'verizonwireless.com'] },
  { id: 'tmobile', name: 'T-Mobile', text: [/\bt-?mobile\b/i], tokens: ['tmobile'], domains: ['t-mobile.com'] },

  // ── Tolls & transport ────────────────────────────────────────────────────
  { id: 'ezpass', name: 'E-ZPass / toll agency', text: [/\be-?z\s?pass\b/i, /\bsun\s?pass\b/i, /\bfastrak\b/i, /\btxtag\b/i, /\bthe toll roads\b/i], tokens: ['ezpass', 'sunpass', 'fastrak', 'txtag', 'tollroads', 'tollservices'], domains: ['e-zpassiag.com', 'e-zpassny.com', 'ezpassnj.com', 'ezpassva.com', 'ezpassmd.com', 'ezpassnh.com', 'ezdrivema.com', 'sunpass.com', 'bayareafastrak.org', 'txtag.org', 'thetollroads.com', 'ntta.org'] },
  { id: 'irctc', name: 'IRCTC', text: [/\birctc\b/i], tokens: ['irctc'], domains: ['irctc.co.in', 'irctc.com'] },

  // ── Government & regulators ──────────────────────────────────────────────
  { id: 'irs', name: 'IRS', text: [/\bIRS\b/, /\binternal revenue service\b/i], tokens: ['irs'], short: true, gov: true, domains: ['irs.gov'] },
  { id: 'ssa', name: 'Social Security Administration', text: [/\bsocial security administration\b/i, /\bSSA\b/], tokens: ['ssa', 'socialsecurity'], short: true, gov: true, domains: ['ssa.gov'] },
  { id: 'dmv', name: 'DMV', text: [/\bDMV\b/i, /\bdepartment of motor vehicles\b/i], tokens: ['dmv'], short: true, gov: true, domains: [] },
  { id: 'medicare', name: 'Medicare', text: [/\bmedicare\b/i], tokens: ['medicare'], gov: true, domains: ['medicare.gov', 'cms.gov'] },
  { id: 'hmrc', name: 'HMRC', text: [/\bHMRC\b/i, /\bhm revenue/i], tokens: ['hmrc'], short: true, gov: true, domains: ['gov.uk', 'hmrc.gov.uk'] },
  { id: 'dvla', name: 'DVLA', text: [/\bDVLA\b/i], tokens: ['dvla'], short: true, gov: true, domains: ['gov.uk'] },
  { id: 'incometax', name: 'Income Tax Department', text: [/\bincome[\s-]?tax\b/i], tokens: ['incometax', 'incometaxindia', 'itrefund', 'itr'], gov: true, domains: ['incometax.gov.in', 'incometaxindia.gov.in'] },
  { id: 'epfo', name: 'EPFO', text: [/\bEPFO?\b/i, /\bprovident fund\b/i], tokens: ['epfo', 'epfindia'], short: true, gov: true, domains: ['epfindia.gov.in', 'epfo.gov.in'] },
  { id: 'uidai', name: 'UIDAI / Aadhaar', text: [/\buidai\b/i], tokens: ['uidai', 'aadhaar', 'aadhar', 'myaadhaar'], gov: true, domains: ['uidai.gov.in'] },
  { id: 'rbi', name: 'Reserve Bank of India', text: [/\bRBI\b/i, /\breserve bank\b/i], tokens: ['rbi'], short: true, gov: true, domains: ['rbi.org.in'] },
  { id: 'trai', name: 'TRAI / DoT', text: [/\bTRAI\b/i, /\bdepartment of telecom/i], tokens: ['trai'], short: true, gov: true, domains: ['trai.gov.in', 'dot.gov.in', 'sancharsaathi.gov.in'] },
  { id: 'cra', name: 'Canada Revenue Agency', text: [/\bCRA\b/, /\bcanada revenue agency\b/i], tokens: ['cra'], short: true, gov: true, domains: ['canada.ca', 'gc.ca'] },
  { id: 'ato', name: 'Australian Taxation Office', text: [/\bATO\b/, /\bcentrelink\b/i], tokens: ['ato', 'centrelink'], short: true, gov: true, domains: ['ato.gov.au', 'my.gov.au', 'servicesaustralia.gov.au'] },
];

// Government-only public suffixes (only real government bodies can register under these)
export const GOV_SUFFIXES = ['gov', 'mil', 'gov.in', 'nic.in', 'gov.uk', 'gov.au', 'gc.ca', 'canada.ca', 'gov.sg', 'gov.nz', 'govt.nz', 'gov.ie', 'gouv.fr', 'gov.za', 'gov.ph', 'gov.my', 'go.jp', 'gob.mx', 'gov.br'];

// Words that phishing domains bolt onto a brand name ("amazon-refund", "paypalsecure"…)
export const PHISHY_WORDS = ['secure', 'security', 'login', 'logon', 'signin', 'sign', 'verify', 'verification', 'account', 'accounts', 'update', 'support', 'help', 'helpdesk', 'service', 'services', 'online', 'pay', 'payment', 'payments', 'refund', 'refunds', 'delivery', 'deliver', 'track', 'tracking', 'parcel', 'post', 'billing', 'bill', 'id', 'auth', 'web', 'mail', 'team', 'care', 'center', 'centre', 'official', 'app', 'apps', 'alert', 'alerts', 'customer', 'customers', 'bank', 'banking', 'wallet', 'reward', 'rewards', 'gift', 'gifts', 'bonus', 'claim', 'prize', 'kyc', 'unlock', 'recover', 'recovery', 'reset', 'confirm', 'notice', 'notification', 'info', 'us', 'usa', 'uk', 'in', 'india', 'hq', 'my', 'net', 'portal', 'desk', 'check', 'safe', 'protect', 'protection', 'shop', 'store', 'deals', 'offer', 'offers', 'sale', 'free', 'win', 'toll', 'tolls', 'fee', 'due', 'invoice', 'order', 'orders', 'status', 'live', 'gov', 'tax', 'cashback', 'redeem', 'points', 'upi', 'card', 'cards', 'loan', 'job', 'jobs', 'careers', 'hr'];
