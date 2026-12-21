/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Globe,
  Instagram,
  Linkedin,
  Mail,
  MessageCircle,
  Phone,
  Wrench,
  X,
  Youtube,
} from 'lucide-react';
import {
  BRAND_INFO,
  CHANNELS, contact,
  LANGUAGES,
  ProductSlide,
  SocialChannel,
  getFreeToolsService,
  getLanguageByCode,
  getLocalizedSlides,
  getLocalizedUi,
} from './data/cardData';
import { CardHeader } from './components/CardHeader';
import { CinemaStage } from './components/CinemaStage';
import { PosterRail } from './components/PosterRail';
import { ShowcaseCarousel } from './components/ShowcaseCarousel';
import { FreeToolsSpotlight } from './components/FreeToolsSpotlight';
import {
  SaveContactModal,
  WelcomeLanguageModal,
  WhatsAppModal,
} from './components/Modals';
import { generateVCardBlob } from './utils/vcard';

function readInitialLanguageState(): {
  mother: string;
  content: string;
  hasExplicitLang: boolean;
} {
  if (typeof window === 'undefined') {
    return { mother: 'ta', content: 'en', hasExplicitLang: false };
  }
  const params = new URLSearchParams(window.location.search);
  const rawLang = params.get('lang');
  const rawRead = params.get('read');
  const validLang = LANGUAGES.find((l) => l.code === rawLang);
  const mother = validLang ? validLang.code : 'ta';
  const content = getLanguageByCode(rawRead, 'en').code;

  return {
    mother,
    content,
    hasExplicitLang: Boolean(validLang),
  };
}

function ChannelIcon({ kind }: { kind: SocialChannel['kind'] }) {
  switch (kind) {
    case 'website':
      return <Globe className="w-5 h-5" aria-hidden="true" />;
    case 'tools':
      return <Wrench className="w-5 h-5" aria-hidden="true" />;
    case 'instagram':
      return <Instagram className="w-5 h-5" aria-hidden="true" />;
    case 'linkedin':
      return <Linkedin className="w-5 h-5" aria-hidden="true" />;
    case 'youtube':
      return <Youtube className="w-5 h-5" aria-hidden="true" />;
    case 'facebook':
      return (
        <span
          className="font-display font-bold text-lg leading-none"
          aria-hidden="true"
        >
          f
        </span>
      );
  }
}

function getChannelBadgeStyle(kind: SocialChannel['kind']): string {
  switch (kind) {
    case 'website':
    case 'tools':
      return 'bg-[#0F766E] text-white';
    case 'instagram':
      return 'bg-gradient-to-tr from-[#FF941F] via-[#DC236D] to-[#793EDC] text-white';
    case 'facebook':
      return 'bg-[#1D63D0] text-white';
    case 'linkedin':
      return 'bg-[#0A66C2] text-white';
    case 'youtube':
      return 'bg-[#E32A39] text-white';
  }
}

const reminderKey = 'dnatechy.vcf.remindAfter';
const downloadedKey = 'dnatechy.vcf.downloaded';

function rememberContactAction(downloaded: boolean) {
  for (const area of ['localStorage', 'sessionStorage'] as const) {
    try {
      if (downloaded) window[area].setItem(downloadedKey, '1');
      else window[area].setItem(reminderKey, String(Date.now() + 24 * 60 * 60 * 1000));
      return;
    } catch { /* Fall back to session storage if persistent storage is unavailable. */ }
  }
}

function reminderDue() {
  for (const area of ['localStorage', 'sessionStorage'] as const) {
    try {
      const storage = window[area];
      if (storage.getItem(downloadedKey) || Number(storage.getItem(reminderKey)) > Date.now()) return false;
    } catch { /* Storage may be blocked. */ }
  }
  return true;
}

export default function App() {
  const initial = useMemo(() => readInitialLanguageState(), []);
  const [motherLangCode, setMotherLangCode] = useState(initial.mother);
  const [contentLangCode, setContentLangCode] = useState(initial.content);
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);

  // Exact 2-step arrival flow:
  // 1) If ?lang= is missing -> WelcomeLanguageModal
  // 2) After language choice (or immediately if ?lang= was set) -> SaveContactModal if due
  const [welcomeLangOpen, setWelcomeLangOpen] = useState(!initial.hasExplicitLang);
  const [saveModalOpen, setSaveModalOpen] = useState(() => initial.hasExplicitLang && reminderDue());
  const deferContact = useCallback(() => {
    rememberContactAction(false);
    setSaveModalOpen(false);
  }, []);
  useEffect(() => {
    const sync = () => { if (!reminderDue()) setSaveModalOpen(false); };
    window.addEventListener('storage', sync);
    window.addEventListener('pageshow', sync);
    return () => {
      window.removeEventListener('storage', sync);
      window.removeEventListener('pageshow', sync);
    };
  }, []);
  const [isPreparingVCard, setIsPreparingVCard] = useState(false);
  const [whatsAppMessage, setWhatsAppMessage] = useState<string | null>(null);
  const [welcomeCardVisible, setWelcomeCardVisible] = useState(false);

  const [toastMessage, setToastMessage] = useState('');
  const toastTimerRef = useRef<number | null>(null);

  const motherLang = useMemo(
    () => getLanguageByCode(motherLangCode, 'ta'),
    [motherLangCode],
  );
  const contentLang = useMemo(
    () => getLanguageByCode(contentLangCode, 'en'),
    [contentLangCode],
  );
  const ui = useMemo(() => getLocalizedUi(contentLang.code), [contentLang.code]);
  const slides = useMemo(
    () => getLocalizedSlides(contentLang.code),
    [contentLang.code],
  );
  const freeTools = useMemo(
    () => getFreeToolsService(contentLang.code),
    [contentLang.code],
  );

  const localizedShareUrl = useMemo(() => {
    return `${BRAND_INFO.shareBaseUrl}?lang=${motherLang.code}&read=${contentLang.code}`;
  }, [motherLang.code, contentLang.code]);

  const showToast = useCallback((text: string) => {
    setToastMessage(text);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage('');
    }, 4200);
  }, []);

  const syncUrlParams = useCallback((mother: string, content: string) => {
    try {
      const url = new URL(window.location.href);
      url.searchParams.set('lang', mother);
      url.searchParams.set('read', content);
      window.history.replaceState(null, '', url.toString());
    } catch {
      // Ignore history errors in sandboxed iframes
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = contentLang.code;
    document.title = `${BRAND_INFO.brand} | ${ui.exploreTitle}`;
  }, [contentLang.code, ui.exploreTitle]);

  // Subtle floating WhatsApp welcome card (once per session after arrival modals close)
  useEffect(() => {
    if (
      !BRAND_INFO.welcomePopup.enabled ||
      contentLang.code !== 'en' ||
      welcomeLangOpen ||
      saveModalOpen
    ) {
      return;
    }

    try {
      if (sessionStorage.getItem('dnatechy-card-welcome')) return;
    } catch {
      // Ignore storage errors
    }

    const showTimer = window.setTimeout(() => {
      try {
        sessionStorage.setItem('dnatechy-card-welcome', '1');
      } catch {
        // Ignore storage errors
      }
      setWelcomeCardVisible(true);
    }, BRAND_INFO.welcomePopup.delayMs);

    return () => window.clearTimeout(showTimer);
  }, [contentLang.code, welcomeLangOpen, saveModalOpen]);

  useEffect(() => {
    if (!welcomeCardVisible) return;
    const autoHide = window.setTimeout(() => setWelcomeCardVisible(false), 9500);
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setWelcomeCardVisible(false);
    };
    window.addEventListener('keydown', onEsc);
    return () => {
      window.clearTimeout(autoHide);
      window.removeEventListener('keydown', onEsc);
    };
  }, [welcomeCardVisible]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const handleConfirmWelcomeLanguages = useCallback(
    (nextMother: string, nextContent: string) => {
      setMotherLangCode(nextMother);
      setContentLangCode(nextContent);
      syncUrlParams(nextMother, nextContent);
      setWelcomeLangOpen(false);
      setSaveModalOpen(reminderDue());
    },
    [syncUrlParams],
  );

  const handleHeaderLanguageChange = useCallback(
    (nextMother: string, nextContent: string) => {
      setMotherLangCode(nextMother);
      setContentLangCode(nextContent);
      syncUrlParams(nextMother, nextContent);
    },
    [syncUrlParams],
  );

  const handleCopyText = useCallback(
    async (value: string, label: string) => {
      try {
        await navigator.clipboard.writeText(value);
        showToast(label);
      } catch {
        showToast(value);
      }
    },
    [showToast],
  );

  const handleShareCard = useCallback(async () => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: BRAND_INFO.brand,
          url: localizedShareUrl,
        });
        return;
      }
      await navigator.clipboard.writeText(localizedShareUrl);
      showToast('Link copied');
    } catch (err) {
      if ((err as Error)?.name !== 'AbortError') {
        handleCopyText(localizedShareUrl, 'Link copied');
      }
    }
  }, [localizedShareUrl, showToast, handleCopyText]);

  const handleDownloadVCard = useCallback(async () => {
    setIsPreparingVCard(true);
    try {
      const blob = await generateVCardBlob(localizedShareUrl);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'DnA-Techy.vcf';
      document.body.appendChild(a);
      a.click();
      rememberContactAction(true);
      void fetch("/pages/visiting-card/count.php",{method:"POST",headers:{"Content-Type":"application/x-www-form-urlencoded"},body:"vcard",keepalive:true}).catch(()=>{});
      a.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1500);
      setSaveModalOpen(false);
      showToast('Open the .vcf file and select Add Contact or Import.');
    } catch {
      showToast('Could not prepare the contact file. Please try again.');
    } finally {
      setIsPreparingVCard(false);
    }
  }, [localizedShareUrl, showToast]);

  const handleDownloadCallingCard = useCallback(() => {
    const a = document.createElement('a');
    a.href = BRAND_INFO.callingCardUrl;
    a.download = 'DnA-Calling-Card.webp';
    document.body.appendChild(a);
    a.click();
    a.remove();
    deferContact();
    showToast('Calling card downloaded.');
  }, [showToast, deferContact]);

  const handleProductAction = useCallback((slide: ProductSlide) => {
    if (slide.isWhatsApp) {
      setWhatsAppMessage(slide.whatsAppMessage || BRAND_INFO.defaultMessage);
    } else {
      const a = document.createElement('a');
      a.href = slide.url;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      document.body.appendChild(a);
      a.click();
      a.remove();
    }
  }, []);

  return (
    <div id="top" className="min-h-screen flex flex-col bg-[#F4F7FA] text-[#0B1D39]">
      {/* Compact Header with Animated 23-Language Dropdown */}
      <CardHeader
        motherLang={motherLang}
        contentLang={contentLang}
        ui={ui}
        onChangeLanguages={handleHeaderLanguageChange}
        onShare={handleShareCard}
        onOpenSaveModal={() => setSaveModalOpen(true)}
      />

      {/* Visual-First Visiting Card Showcase */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-3.5 sm:px-6 pb-10">
        {/* 1. Cinema Video & Story Reel (autoplays first 3 visits per device, full-duration progression) */}
        <CinemaStage
          motherLang={motherLang}
          slides={slides}
          ui={ui}
          readyToAutoplay={!welcomeLangOpen && !saveModalOpen}
          onProductAction={handleProductAction}
        />

        {/* 2. Explore Solutions Portrait 2:3 Poster Rail */}
        <PosterRail
          slides={slides}
          ui={ui}
          onProductAction={handleProductAction}
          onSelectForShowcase={setActiveSlideIndex}
        />

        {/* 3. Featured Business Solutions Interactive Showcase */}
        <ShowcaseCarousel
          slides={slides}
          activeIndex={activeSlideIndex}
          onSelectIndex={setActiveSlideIndex}
          onProductAction={handleProductAction}
        />

        {/* 4. Dedicated Free Software Service from DnA Techy (distinct from Get in Touch) */}
        <FreeToolsSpotlight service={freeTools} />

        {/* 5. Compact 1-Row Quick Contact Strip */}
        <section
          aria-label={ui.connectTitle}
          className="mt-5 sm:mt-7 bg-white rounded-[22px] border border-[#0B1D39]/10 shadow-sm px-4 sm:px-6 py-4 flex flex-col md:flex-row md:items-center justify-between gap-3.5"
        >
          <h2 className="hidden md:block font-display text-lg font-bold tracking-tight text-[#0B1D39] whitespace-nowrap">
            {ui.connectTitle}
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 md:flex md:items-center gap-2.5 sm:gap-3 flex-1 md:flex-initial">
            <button
              type="button"
              onClick={() =>
                setWhatsAppMessage(
                  contentLang.code === 'en'
                    ? BRAND_INFO.defaultMessage
                    : contentLang.greeting,
                )
              }
              className="inline-flex items-center justify-center gap-2 h-11 px-5 rounded-full bg-[#0A7C59] hover:bg-[#076649] text-white text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer shadow-xs"
            >
              <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{ui.whatsAppChat}</span>
            </button>

            <a
              href={`tel:${BRAND_INFO.phoneRaw}`}
              className="inline-flex items-center justify-center gap-2 h-11 px-4 rounded-full bg-[#F4F7FA] hover:bg-[#E7EEF5] border border-[#0B1D39]/10 text-[#0B1D39] font-mono text-xs sm:text-sm font-medium tabular-nums transition-colors whitespace-nowrap"
            >
              <Phone className="w-4 h-4 text-[#F26722] shrink-0" aria-hidden="true" />
              <span>{BRAND_INFO.phoneFormatted}</span>
            </a>

            <a
              href={`mailto:${BRAND_INFO.email}`}
              className="inline-flex items-center justify-center gap-2 h-11 px-4 rounded-full bg-[#F4F7FA] hover:bg-[#E7EEF5] border border-[#0B1D39]/10 text-[#0B1D39] text-xs sm:text-sm font-medium transition-colors whitespace-nowrap"
            >
              <Mail className="w-4 h-4 text-[#F26722] shrink-0" aria-hidden="true" />
              <span className="truncate">{BRAND_INFO.email}</span>
            </a>
          </div>
        </section>

        {/* 6. Official Channels Visual Grid */}
        <footer
          aria-label="Official channels"
          className="mt-5 sm:mt-7 bg-[#0B1D39] text-white rounded-[26px] p-4 sm:p-6 border border-[#0B1D39]/20 shadow-lg"
        >
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-3.5">
            {contact.channel.startsWith("https://") && <a className="p-4 font-bold" href={contact.channel}>WhatsApp Channel ↗</a>}
            {CHANNELS.map((channel) => (
              <a
                key={channel.id}
                href={channel.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center gap-3 p-3 sm:p-4 rounded-2xl bg-white/6 hover:bg-white/12 border border-white/10 hover:border-white/25 transition-all duration-150 hover:-translate-y-0.5"
              >
                <span
                  className={`w-10 h-10 rounded-xl inline-flex items-center justify-center shrink-0 shadow-xs ${getChannelBadgeStyle(
                    channel.kind,
                  )}`}
                >
                  <ChannelIcon kind={channel.kind} />
                </span>
                <div className="min-w-0 flex-1">
                  <b className="block text-sm font-semibold text-white truncate">
                    {channel.name}
                  </b>
                  <small className="block text-xs text-white/60 truncate">
                    {channel.handle}
                  </small>
                </div>
                <ArrowUpRight
                  className="hidden sm:block w-4 h-4 text-white/45 group-hover:text-[#FFAF85] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform shrink-0"
                  aria-hidden="true"
                />
              </a>
            ))}
          </div>
        </footer>
      </main>

      {/* Step 1: Arrival Language Picker Modal */}
      <WelcomeLanguageModal
        open={welcomeLangOpen}
        motherLangCode={motherLang.code}
        contentLangCode={contentLang.code}
        onConfirm={handleConfirmWelcomeLanguages}
      />

      {/* Step 2: Save Contact Modal (5-step Android & iOS guide + 100% safe note) */}
      <SaveContactModal
        open={saveModalOpen}
        onClose={deferContact}
        ui={ui}
        isPreparingVCard={isPreparingVCard}
        onDownloadVCard={handleDownloadVCard}
        onDownloadCallingCard={handleDownloadCallingCard}
      />

      {/* Explicit WhatsApp Chooser Modal */}
      <WhatsAppModal
        open={whatsAppMessage !== null}
        message={whatsAppMessage || ''}
        onClose={() => setWhatsAppMessage(null)}
        onCopyPhone={() =>
          handleCopyText(BRAND_INFO.phoneRaw, `Copied ${BRAND_INFO.phoneFormatted}`)
        }
      />

      {/* Subtle Floating WhatsApp Prompt (Once per session) */}
      {welcomeCardVisible && (
        <aside
          aria-label="WhatsApp greeting"
          className="fixed right-4 bottom-4 z-40 w-[min(330px,calc(100vw-2rem))] bg-white rounded-2xl border border-[#0B1D39]/14 shadow-2xl p-5 animate-modal-pop"
        >
          <button
            type="button"
            onClick={() => setWelcomeCardVisible(false)}
            aria-label="Dismiss"
            className="absolute top-3 right-3 w-7 h-7 rounded-full inline-flex items-center justify-center text-[#0B1D39]/50 hover:bg-[#0B1D39]/8 hover:text-[#0B1D39] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
          <b className="block font-display text-base font-bold text-[#0B1D39] pr-6">
            {BRAND_INFO.welcomePopup.title}
          </b>
          <p className="mt-1 text-xs sm:text-sm text-[#0B1D39]/68">
            {BRAND_INFO.welcomePopup.text}
          </p>
          <button
            type="button"
            onClick={() => {
              setWelcomeCardVisible(false);
              setWhatsAppMessage(BRAND_INFO.defaultMessage);
            }}
            className="mt-3.5 inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#0A7C59] hover:bg-[#076649] text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
          >
            <span>{BRAND_INFO.welcomePopup.chat}</span>
            <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </aside>
      )}

      {/* Accessible Non-Blocking Status Toast */}
      <div
        role="status"
        aria-live="polite"
        className={`fixed bottom-4 left-1/2 -translate-x-1/2 z-50 transition-all duration-200 ${
          toastMessage
            ? 'opacity-100 translate-y-0 pointer-events-auto'
            : 'opacity-0 translate-y-2 pointer-events-none'
        }`}
      >
        {toastMessage && (
          <div className="px-4 py-2.5 rounded-full bg-[#0B1D39] text-white text-xs sm:text-sm font-medium shadow-xl border border-white/10 max-w-[90vw] text-center">
            {toastMessage}
          </div>
        )}
      </div>
    </div>
  );
}
