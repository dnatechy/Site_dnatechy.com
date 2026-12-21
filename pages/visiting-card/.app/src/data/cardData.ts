import rawLanguages from './languages.json';

export interface LanguageEntry {
  code: string;
  nativeName: string;
  greeting: string;
  mission: string;
  connect: string;
  share: string;
  save: string;
  slideTitles: [string, string, string, string, string];
}

export type SlideThemeKey = 'mint' | 'peach' | 'blue' | 'lilac';

export interface ProductSlide {
  id: string;
  index: string;
  label: string;
  category: string;
  title: string;
  description: string;
  cta: string;
  image: string;
  imageAlt: string;
  theme: SlideThemeKey;
  url: string;
  isWhatsApp: boolean;
  whatsAppMessage?: string;
}

export interface FreeToolsService {
  badge: string;
  title: string;
  headline: string;
  description: string;
  cta: string;
  url: string;
  image: string;
  imageAlt: string;
  utilities: string[];
}

export interface VideoReelConfig {
  id: string;
  title: string;
  subtitle: string;
  default?: string;
  ta?: string;
  hi?: string;
  en?: string;
  durationSec?: number;
  posterImage: string;
  posterAlt: string;
  slideIndex?: number;
}

export interface SocialChannel {
  id: string;
  name: string;
  handle: string;
  url: string;
  kind: 'website' | 'tools' | 'instagram' | 'facebook' | 'linkedin' | 'youtube';
}

export const SLIDE_THEMES: Record<
  SlideThemeKey,
  { glow: string; accent: string; accentText: string; softBg: string }
> = {
  mint: {
    glow: 'radial-gradient(ellipse 85% 70% at 78% 45%, rgba(20, 184, 166, 0.34), transparent 72%)',
    accent: '#5EEAD4',
    accentText: '#06202A',
    softBg: 'rgba(94, 234, 212, 0.14)',
  },
  peach: {
    glow: 'radial-gradient(ellipse 85% 70% at 78% 45%, rgba(242, 103, 34, 0.34), transparent 72%)',
    accent: '#FFAF85',
    accentText: '#230E05',
    softBg: 'rgba(255, 175, 133, 0.14)',
  },
  blue: {
    glow: 'radial-gradient(ellipse 85% 70% at 78% 45%, rgba(56, 189, 248, 0.32), transparent 72%)',
    accent: '#7DD3FC',
    accentText: '#071B2C',
    softBg: 'rgba(125, 211, 252, 0.14)',
  },
  lilac: {
    glow: 'radial-gradient(ellipse 85% 70% at 78% 45%, rgba(167, 139, 250, 0.32), transparent 72%)',
    accent: '#C4B5FD',
    accentText: '#1A1033',
    softBg: 'rgba(196, 181, 253, 0.14)',
  },
};

export const BRAND_INFO = {
  brand: 'DnA Techy Solutions',
  tagline: 'AI in our DNA',
  phoneRaw: '+918667496074',
  phoneFormatted: '+91 86674 96074',
  whatsappDigits: '918667496074',
  defaultMessage: 'Hi',
  email: 'dnatechy@gmail.com',
  shareBaseUrl: 'https://dnatechy.com/visiting-card',
  websiteUrl: 'https://dnatechy.com/',
  toolsUrl: 'https://tools.dnatechy.com/',
  logoUrl: '/pages/visiting-card/assets/logo.webp',
  callingCardUrl: '/pages/visiting-card/assets/calling-card.webp',
  cinemaHeroImage: '/pages/visiting-card/src/assets/images/dnatechy_cinema_hero_1797871571854.jpg',
  slideIntervalMs: 8500,
  maxAutoplayVisits: 3,
  welcomePopup: {
    enabled: true,
    title: "Let's chat on WhatsApp",
    text: 'Tell us what you need for your business.',
    chat: 'Say hi',
    delayMs: 5200,
  },
} as const;

// Drop any YouTube URL (e.g. "https://youtu.be/...") or MP4 URL into default / ta / hi / en.
// Each video plays for its full actual duration (30s, 1 min, etc.) before advancing automatically.
export const VIDEO_REELS: VideoReelConfig[] = [
  {
    id: 'brand-intro',
    title: 'DnA Techy Solutions',
    subtitle: 'AI in our DNA',
    default: '',
    ta: '',
    hi: '',
    en: '',
    durationSec: 6,
    posterImage: '/pages/visiting-card/src/assets/images/dnatechy_cinema_hero_1797871571854.jpg',
    posterAlt: 'Modern Indian retail store and café powered by DnA Techy billing technology',
  },
  {
    id: 'kallah-bill-video',
    title: 'KALLAH Bill',
    subtitle: 'Pocket printer + billing app',
    default: '',
    ta: '',
    hi: '',
    en: '',
    durationSec: 6,
    posterImage: '/pages/visiting-card/src/assets/images/kallah_bill_printer_1797870678252.jpg',
    posterAlt: 'Bluetooth pocket thermal receipt printer beside an Android billing smartphone',
    slideIndex: 0,
  },
  {
    id: 'kallah-pos-video',
    title: 'KALLAH POS',
    subtitle: 'Retail & cafés',
    default: '',
    ta: '',
    hi: '',
    en: '',
    durationSec: 6,
    posterImage: '/pages/visiting-card/src/assets/images/kallah_pos_counter_1797870677239.jpg',
    posterAlt: 'Modern retail and café checkout counter with a mounted tablet POS terminal',
    slideIndex: 1,
  },
  {
    id: 'bi-video',
    title: 'Business Intelligence',
    subtitle: 'Sales dashboards',
    default: '',
    ta: '',
    hi: '',
    en: '',
    durationSec: 6,
    posterImage: '/pages/visiting-card/src/assets/images/bi_sales_dashboard_1797870678190.jpg',
    posterAlt: 'Widescreen monitor displaying structured sales performance charts',
    slideIndex: 2,
  },
  {
    id: 'automation-video',
    title: 'Workflow Automation',
    subtitle: 'Custom software',
    default: '',
    ta: '',
    hi: '',
    en: '',
    durationSec: 6,
    posterImage: '/pages/visiting-card/src/assets/images/workflow_automation_studio_1797870678555.jpg',
    posterAlt: 'Modular anodized aluminum and illuminated conduit architecture representing automated workflows',
    slideIndex: 3,
  },
];

export const LANGUAGES: LanguageEntry[] = (rawLanguages as string[][]).map((row) => ({
  code: row[0],
  nativeName: row[1],
  greeting: row[2],
  mission: row[3],
  connect: row[4],
  share: row[5],
  save: row[6],
  slideTitles: [row[7], row[8], row[9], row[10], row[11]],
}));

export function getLanguageByCode(code: string | null | undefined, fallback = 'en'): LanguageEntry {
  return (
    LANGUAGES.find((l) => l.code === code) ||
    LANGUAGES.find((l) => l.code === fallback) ||
    LANGUAGES[0]
  );
}

const BASE_SLIDES: Omit<ProductSlide, 'isWhatsApp' | 'whatsAppMessage'>[] = [
  {
    id: 'kallah-bill',
    index: '01',
    label: 'KALLAH BILL',
    category: 'Pocket printer + billing app',
    title: 'Bill anywhere.\nPrint in seconds.',
    description:
      'Create a bill on your Android phone and hand over a printed receipt, even when the internet drops.',
    cta: 'Ask about the combo',
    image: '/pages/visiting-card/src/assets/images/kallah_bill_printer_1797870678252.jpg',
    imageAlt: 'Bluetooth pocket thermal receipt printer beside an Android billing smartphone',
    theme: 'mint',
    url: "whatsapp:Hi, I'd like to know the price and details of the KALLAH printer + billing app combo.",
  },
  {
    id: 'kallah-pos',
    index: '02',
    label: 'KALLAH POS',
    category: 'Retail & cafés',
    title: 'From checkout\nto closing time.',
    description:
      'Ring up orders, follow stock levels and review daily sales in one place.',
    cta: 'Explore KALLAH',
    image: '/pages/visiting-card/src/assets/images/kallah_pos_counter_1797870677239.jpg',
    imageAlt: 'Modern retail and café checkout counter with a mounted tablet POS terminal',
    theme: 'peach',
    url: 'whatsapp:Hi, I would like a KALLAH POS demo for my shop.',
  },
  {
    id: 'business-intelligence',
    index: '03',
    label: 'BUSINESS INTELLIGENCE',
    category: 'Sales dashboards',
    title: 'Your numbers.\nOne clear view.',
    description:
      'Compare sales, track trends and spot your busiest days with a dashboard built around your business.',
    cta: 'Discuss a dashboard',
    image: '/pages/visiting-card/src/assets/images/bi_sales_dashboard_1797870678190.jpg',
    imageAlt: 'Widescreen monitor displaying structured sales performance charts',
    theme: 'blue',
    url: 'whatsapp:Hi, I am interested in a custom sales dashboard.',
  },
  {
    id: 'workflow-automation',
    index: '04',
    label: 'WORKFLOW AUTOMATION',
    category: 'Custom software',
    title: 'Less retyping.\nMore time.',
    description:
      'Turn repeated spreadsheet work into a flow that collects orders, updates records and prepares reports.',
    cta: 'Plan my workflow',
    image: '/pages/visiting-card/src/assets/images/workflow_automation_studio_1797870678555.jpg',
    imageAlt: 'Modular anodized aluminum and illuminated conduit architecture representing automated workflows',
    theme: 'lilac',
    url: 'whatsapp:Hi, I want to automate a business process.',
  },
];

const LOCALIZED_DESCRIPTIONS: Record<string, [string, string, string, string]> = {
  ta: [
    'இணையம் இல்லாமலும் மொபைலில் பில் போட்டு உடனே ரசீது அச்சிடலாம்.',
    'ஆர்டர், சரக்கு, தினசரி விற்பனையை ஒரே இடத்தில் பாருங்கள்.',
    'விற்பனையை ஒப்பிட்டு அதிகம் விற்கும் நாட்களைக் கண்டறியுங்கள்.',
    'ஆர்டரில் இருந்து அறிக்கை வரை மீண்டும் செய்யும் வேலைகளைக் குறையுங்கள்.',
  ],
  hi: [
    'बिना इंटरनेट भी फ़ोन से बिल बनाएं और रसीद छापें।',
    'ऑर्डर, स्टॉक और बिक्री एक जगह देखें।',
    'बिक्री की तुलना करें और रुझान जानें।',
    'बार-बार होने वाले काम आसान बनाएं।',
  ],
};

export function getFreeToolsService(contentLangCode: string): FreeToolsService {
  const entry = getLanguageByCode(contentLangCode, 'en');
  const isTa = entry.code === 'ta';
  const isHi = entry.code === 'hi';
  const isEn = entry.code === 'en';

  return {
    badge: isTa
      ? 'DnA Techy இலவச மென்பொருள் சேவை'
      : isHi
        ? 'DnA Techy की मुफ़्त ऑनलाइन सेवा'
        : 'Free Browser Software by DnA Techy',
    title: isEn ? 'DnA Techy Tools' : entry.slideTitles[4] || 'DnA Techy Tools',
    headline: isTa
      ? 'தினசரி கருவிகள். ஒரே கிளிக்கில் — முற்றிலும் இலவசம்.'
      : isHi
        ? 'रोज़मर्रा के टूल. एक क्लिक में — बिल्कुल मुफ़्त।'
        : 'Everyday tools. One click away — completely free.',
    description: isTa
      ? 'படங்களின் அளவை மாற்றவும், கோப்புகளை மாற்றவும், தினசரி வேலைகளை உலாவியிலேயே உடனே முடிக்கவும். பதிவு தேவையில்லை.'
      : isHi
        ? 'फ़ाइलें बदलें, तस्वीरों का आकार घटाएं और रोज़ के काम सीधे ब्राउज़र में पूरा करें — बिना साइन-अप।'
        : 'Convert files, resize images, and finish everyday tasks straight from your browser — instant access, no enquiry needed.',
    cta: isTa
      ? 'இலவச கருவிகளைத் திறக்கவும்'
      : isHi
        ? 'मुफ़्त टूल खोलें'
        : isEn
          ? 'Launch tools.dnatechy.com'
          : entry.slideTitles[4] || 'Open free tools',
    url: BRAND_INFO.toolsUrl,
    image: '/pages/visiting-card/src/assets/images/dnatechy_web_tools_1797870680572.jpg',
    imageAlt: 'Clean minimalist creative desk representing DnA Techy free browser software tools',
    utilities: isTa
      ? ['படம் அளவு மாற்றம்', 'கோப்பு மாற்றம்', 'உடனடி உலாவி கருவிகள்']
      : isHi
        ? ['इमेज रीसाइज़', 'फ़ाइल कन्वर्टर', 'तुरंत ब्राउज़र टूल']
        : ['Image Resize', 'File Conversion', 'Instant Browser Utilities'],
  };
}

export const CHANNELS: SocialChannel[] = [
  {
    id: 'website',
    name: 'Website',
    handle: 'dnatechy.com',
    url: 'https://dnatechy.com/',
    kind: 'website',
  },
  {
    id: 'tools',
    name: 'Free tools',
    handle: 'tools.dnatechy.com',
    url: 'https://tools.dnatechy.com/',
    kind: 'tools',
  },
  {
    id: 'instagram',
    name: 'Instagram',
    handle: '@dnatechy',
    url: 'https://instagram.com/dnatechy',
    kind: 'instagram',
  },
  {
    id: 'facebook',
    name: 'Facebook',
    handle: '@dnatechy',
    url: 'https://facebook.com/dnatechy',
    kind: 'facebook',
  },
  {
    id: 'linkedin',
    name: 'LinkedIn',
    handle: '@dnatechy',
    url: 'https://www.linkedin.com/company/dnatechy',
    kind: 'linkedin',
  },
  {
    id: 'youtube',
    name: 'YouTube',
    handle: '@dnatechy',
    url: 'https://www.youtube.com/@dnatechy',
    kind: 'youtube',
  },
];

export interface LocalizedUiStrings {
  saveContact: string;
  shareCard: string;
  connectTitle: string;
  exploreTitle: string;
  whatsAppChat: string;
  saveDialogTitle: string;
  saveDialogBody: string;
  saveStepsTitle: string;
  saveSteps: string[];
  saveSafetyNote: string;
  downloadCallingCard: string;
  later: string;
  chooseLanguageTitle: string;
  chooseLanguageSubtitle: string;
  motherTongueLabel: string;
  contentLanguageLabel: string;
  continueBtn: string;
  watchReel: string;
  pauseReel: string;
}

export function getLocalizedUi(contentLangCode: string): LocalizedUiStrings {
  const entry = getLanguageByCode(contentLangCode, 'en');
  const isTa = entry.code === 'ta';
  const isHi = entry.code === 'hi';
  const isEn = entry.code === 'en';

  return {
    saveContact: isEn ? 'Save contact' : entry.save,
    shareCard: isEn ? 'Share' : entry.share,
    connectTitle: isEn ? 'Get in touch' : entry.connect,
    exploreTitle: isTa ? 'எங்கள் சேவைகள்' : isHi ? 'हमारे समाधान' : 'Explore solutions',
    whatsAppChat: isEn ? 'WhatsApp · Say hi' : `WhatsApp · ${entry.greeting}`,
    saveDialogTitle: isTa
      ? 'எங்கள் எண்ணை சேமித்துக் கொள்ளுங்கள்'
      : isHi
        ? 'हमारा नंबर सेव करें'
        : 'Keep DnA Techy in your contacts',
    saveDialogBody: isTa
      ? 'கீழே உள்ள 5 எளிய படிகளைப் பின்பற்றி எங்கள் விவரங்களை உடனே உங்கள் போனில் சேமிக்கலாம்:'
      : isHi
        ? 'इन 5 आसान चरणों में हमारा संपर्क तुरंत अपने फ़ोन में सेव करें:'
        : 'Follow these 5 quick steps to save our details directly to your phone:',
    saveStepsTitle: isTa
      ? 'சேமிப்பது எப்படி?'
      : isHi
        ? 'कैसे सेव करें?'
        : 'How to save in 5 simple steps',
    saveSteps: isTa
      ? [
          'கீழே உள்ள "சேமி · VCF" பட்டனை அழுத்தவும்.',
          'பதிவிறக்கமான DnA-Techy.vcf கோப்பைத் திறக்கவும்.',
          'Android-ல் Google Contacts / Contacts மூலம் Import செய்யவும். iPhone (iOS)-ல் "Create New Contact" அல்லது "Save" என்பதைத் தட்டவும்.',
          'எங்கள் தொலைபேசி எண் (' + BRAND_INFO.phoneFormatted + '), மின்னஞ்சல் மற்றும் இணையதள விவரங்களைச் சரிபார்க்கவும்.',
          'Save அழுத்தி எங்களுடன் எப்போது வேண்டுமானாலும் தொடர்பு கொள்ளுங்கள்.',
        ]
      : isHi
        ? [
            'नीचे दिए गए "सहेजें · VCF" बटन पर क्लिक करें।',
            'डाउनलोड की गई DnA-Techy.vcf फ़ाइल खोलें।',
            'Android पर Google Contacts / Contacts से Import चुनें। iPhone (iOS) पर "Create New Contact" या "Save" टैप करें।',
            'हमारा नंबर (' + BRAND_INFO.phoneFormatted + '), ईमेल और अन्य विवरण जांचें।',
            'Save करें और कभी भी हमसे संपर्क करें।',
          ]
        : [
            'Tap "Save contact · VCF" below to download our contact file.',
            'Open the downloaded DnA-Techy.vcf file from your browser or Downloads.',
            'On Android, choose Google Contacts / Contacts to import. On iPhone (iOS), tap "Create New Contact" (or "Add All Contacts") directly from the card preview.',
            'Review our phone number (' + BRAND_INFO.phoneFormatted + '), email, and official links.',
            'Tap Save / Done and get in touch with us anytime.',
          ],
    saveSafetyNote: isTa
      ? 'குறிப்பு: .vcf (vCard) என்பது தொலைபேசி எண் மற்றும் விவரங்களை எளிதாகப் பகிர்வதற்கான உலகளாவிய கோப்பு வடிவம்.'
      : isHi
        ? 'नोट: .vcf (vCard) संपर्क विवरण साझा करने का एक मानक और आसान तरीका है।'
        : 'Note: A .vcf (vCard) file is the standard, easiest way to share a digital contact card across Android and iPhone.',
    downloadCallingCard: isTa
      ? 'அழைப்புப் படம் பதிவிறக்கவும்'
      : isHi
        ? 'कॉलिंग कार्ड डाउनलोड करें'
        : 'Download calling card',
    later: isTa ? 'பிறகு' : isHi ? 'बाद में' : 'Later',
    chooseLanguageTitle: isTa
      ? 'உங்கள் தாய்மொழியைத் தேர்வுசெய்யுங்கள்'
      : isHi
        ? 'अपनी मातृभाषा चुनें'
        : 'Choose your mother tongue',
    chooseLanguageSubtitle: isTa
      ? 'இந்தியாவின் ஒவ்வொரு தாய்மொழியையும் மதிக்கிறோம்.'
      : isHi
        ? 'हम भारत की हर मातृभाषा का सम्मान करते हैं।'
        : 'We respect every mother tongue in India.',
    motherTongueLabel: isTa
      ? 'தாய்மொழி · வீடியோ'
      : isHi
        ? 'मातृभाषा · वीडियो'
        : 'Mother tongue · Videos',
    contentLanguageLabel: isTa
      ? 'பக்க மொழி'
      : isHi
        ? 'सामग्री भाषा'
        : 'Content language',
    continueBtn: isTa ? 'தொடரவும்' : isHi ? 'आगे बढ़ें' : 'Continue',
    watchReel: isTa ? 'வீடியோ பார்க்க' : isHi ? 'रील चलाएं' : 'Play',
    pauseReel: isTa ? 'நிறுத்து' : isHi ? 'रोकें' : 'Pause',
  };
}

export function getLocalizedSlides(contentLangCode: string): ProductSlide[] {
  const entry = getLanguageByCode(contentLangCode, 'en');
  const isEn = entry.code === 'en';
  const customDescriptions = LOCALIZED_DESCRIPTIONS[entry.code];

  return BASE_SLIDES.map((slide, idx) => {
    const isWhatsApp = slide.url.startsWith('whatsapp:');
    const baseMessage = isWhatsApp ? slide.url.slice('whatsapp:'.length) : undefined;

    if (isEn) {
      return {
        ...slide,
        isWhatsApp,
        whatsAppMessage: baseMessage,
      };
    }

    const localizedTitle = entry.slideTitles[idx] || slide.category;
    const localizedDesc = customDescriptions?.[idx] || entry.mission;
    const localizedCta = entry.connect;
    const localizedWhatsAppMsg = isWhatsApp
      ? `${entry.greeting}! ${localizedTitle}`
      : undefined;

    return {
      ...slide,
      category: localizedTitle,
      title: localizedTitle,
      description: localizedDesc,
      cta: localizedCta,
      isWhatsApp,
      whatsAppMessage: localizedWhatsAppMsg,
    };
  });
}

const root = '/pages/visiting-card/';
export const contact = {phones:[] as string[], emails:[] as string[], sites:[] as string[], photo:'',channel:''};
const asset=(s:string)=> /^https:\/\//.test(s)||s.startsWith('/')?s:root+s;
export async function configure(){
 const read=async (file:string)=>{const res=await fetch(root+file,{cache:'no-store'});if(!res.ok)throw Error(file);return res.json()};
 const [c,rows]=await Promise.all([read('card.json'),read('languages.json')]);
 const tools=c.slides.find((s:any)=>s.theme==='gold');
 const phone=c.phone.replace(/[^+0-9]/g,'');
 Object.assign(BRAND_INFO,{brand:c.brand,tagline:c.tagline,phoneRaw:phone,phoneFormatted:phone.replace(/^(\\+91)(\\d{5})(\\d{5})$/,'$1 $2 $3'),whatsappDigits:c.whatsapp.replace(/\\D/g,''),defaultMessage:c.message,email:c.email,shareBaseUrl:c.shareLink,slideIntervalMs:c.interval,websiteUrl:c.websites[0],toolsUrl:tools?.url||c.links[1].url,logoUrl:asset(c.logo||'assets/logo.webp'),callingCardUrl:asset(c.callingCard||'assets/calling-card.webp')});
 Object.assign(BRAND_INFO.welcomePopup,c.popup,{delayMs:c.popup.delay});
 Object.assign(contact,{phones:c.extraPhones||[],emails:c.extraEmails||[],sites:c.websites||[],photo:asset(c.photo||'assets/logo.webp'),channel:c.channel});
 LANGUAGES.splice(0,LANGUAGES.length,...rows.map(([code,nativeName,greeting,mission,connect,share,save,...slideTitles]:string[])=>({code,nativeName,greeting,mission,connect,share,save,slideTitles})));
 c.videos.forEach((v:any,i:number)=>{
 const reel={...(VIDEO_REELS[i]||VIDEO_REELS[0]),...v,id:'reel-'+i};
 for(const k of Object.keys(reel))if(typeof reel[k]==='string'&&reel[k].startsWith('assets/'))reel[k]=asset(reel[k]);
 VIDEO_REELS[i]=reel;
 });
 const originals=[...BASE_SLIDES];
 const slides=c.slides.filter((s:any)=>s.theme!=='gold').map((s:any,i:number)=>{
 const orig=originals[i]||originals[0];
 return {...orig,...s,id:'product-'+i,index:String(i+1).padStart(2,'0'),image:asset(s.image),poster:s.poster?asset(s.poster):'',theme:s.theme in SLIDE_THEMES?s.theme:'mint'};
 });
 BASE_SLIDES.splice(0,BASE_SLIDES.length,...slides);
 const links=c.links.filter((l:any)=>/^https:\/\//.test(l.url)).map((l:any,i:number)=>({...CHANNELS[i]||CHANNELS[0],id:'link-'+i,name:l.name.split(' @')[0],url:l.url,handle:l.name.includes(' @')?'@'+l.name.split(' @')[1]:new URL(l.url).hostname}));
 CHANNELS.splice(0,CHANNELS.length,...links);
}
