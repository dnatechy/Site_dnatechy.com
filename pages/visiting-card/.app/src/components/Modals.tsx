import { useEffect, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Copy,
  Download,
  ExternalLink,
  ShieldCheck,
  UserPlus,
  X,
} from 'lucide-react';
import {
  BRAND_INFO,
  LANGUAGES,
  LocalizedUiStrings,
  getLanguageByCode,
} from '../data/cardData';
import { buildWhatsAppUrls } from '../utils/vcard';

interface BaseModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  hideCloseButton?: boolean;
  maxWidthClass?: string;
  children: React.ReactNode;
}

function ModalShell({
  open,
  onClose,
  title,
  hideCloseButton = false,
  maxWidthClass = 'max-w-[430px]',
  children,
}: BaseModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      data-modal-open="true"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-50 flex items-center justify-center p-3.5 sm:p-4 bg-[#061426]/65 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={`relative w-full ${maxWidthClass} max-h-[92vh] overflow-y-auto bg-white text-[#0B1D39] rounded-[26px] border border-[#0B1D39]/12 shadow-2xl animate-modal-pop`}
      >
        {!hideCloseButton && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="absolute top-3.5 right-3.5 z-10 w-9 h-9 inline-flex items-center justify-center rounded-full text-[#0B1D39]/55 hover:bg-[#0B1D39]/8 hover:text-[#0B1D39] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        )}
        {children}
      </div>
    </div>
  );
}

interface WelcomeLanguageModalProps {
  open: boolean;
  motherLangCode: string;
  contentLangCode: string;
  onConfirm: (motherCode: string, contentCode: string) => void;
}

export function WelcomeLanguageModal({
  open,
  motherLangCode,
  contentLangCode,
  onConfirm,
}: WelcomeLanguageModalProps) {
  const [draftMother, setDraftMother] = useState(motherLangCode);
  const [draftContent, setDraftContent] = useState(contentLangCode);

  useEffect(() => {
    if (open) {
      setDraftMother(motherLangCode);
      setDraftContent(contentLangCode);
    }
  }, [open, motherLangCode, contentLangCode]);

  const previewMother = getLanguageByCode(draftMother, 'ta');

  const handleContinue = () => {
    onConfirm(draftMother, draftContent);
  };

  return (
    <ModalShell
      open={open}
      onClose={handleContinue}
      title="Choose your mother tongue"
      hideCloseButton
    >
      <div className="p-6 sm:p-7 text-center">
        <div className="text-xs sm:text-sm font-semibold text-[#0A7C59] tracking-wide">
          வணக்கம் · नमस्ते · Welcome
        </div>

        <h2 className="mt-2.5 font-display text-2xl sm:text-[26px] font-bold tracking-tight text-[#0B1D39]">
          Choose your mother tongue
        </h2>

        <p className="mt-1.5 text-sm text-[#0B1D39]/65">
          We respect every mother tongue in India.
        </p>

        <div className="mt-5 space-y-3.5 text-left">
          <div>
            <label
              htmlFor="welcome-mother-lang"
              className="block text-xs font-semibold text-[#0B1D39]/70 mb-1.5"
            >
              Mother tongue · Videos
            </label>
            <select
              id="welcome-mother-lang"
              value={draftMother}
              onChange={(e) => setDraftMother(e.target.value)}
              className="w-full h-12 px-3.5 rounded-xl bg-[#F4F7FA] border border-[#0B1D39]/15 text-[15px] font-medium text-[#0B1D39] focus:border-[#F26722] focus:bg-white transition-colors cursor-pointer"
            >
              {LANGUAGES.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.nativeName} · {lang.code}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="welcome-content-lang"
              className="block text-xs font-semibold text-[#0B1D39]/70 mb-1.5"
            >
              Content language
            </label>
            <select
              id="welcome-content-lang"
              value={draftContent}
              onChange={(e) => setDraftContent(e.target.value)}
              className="w-full h-12 px-3.5 rounded-xl bg-[#F4F7FA] border border-[#0B1D39]/15 text-[15px] font-medium text-[#0B1D39] focus:border-[#F26722] focus:bg-white transition-colors cursor-pointer"
            >
              {LANGUAGES.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.nativeName} · {lang.code}
                </option>
              ))}
            </select>
          </div>
        </div>

        <button
          type="button"
          onClick={handleContinue}
          className="mt-6 w-full h-12 inline-flex items-center justify-center gap-2 rounded-full bg-[#0B1D39] hover:bg-[#132B52] text-white text-sm sm:text-base font-semibold transition-colors cursor-pointer"
        >
          <span>{previewMother.greeting} · Continue</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </ModalShell>
  );
}

interface SaveContactModalProps {
  open: boolean;
  onClose: () => void;
  ui: LocalizedUiStrings;
  isPreparingVCard: boolean;
  onDownloadVCard: () => void;
  onDownloadCallingCard: () => void;
}

export function SaveContactModal({
  open,
  onClose,
  ui,
  isPreparingVCard,
  onDownloadVCard,
  onDownloadCallingCard,
}: SaveContactModalProps) {
  return (
    <ModalShell
      open={open}
      onClose={onClose}
      title={ui.saveDialogTitle}
      maxWidthClass="max-w-[490px]"
    >
      <div className="p-5 sm:p-7">
        {/* Compact Brand Header */}
        <div className="flex items-center gap-3.5 pr-8">
          <div className="w-14 h-14 rounded-2xl bg-[#F4F7FA] border border-[#0B1D39]/10 p-2 flex items-center justify-center shrink-0">
            <img
              src={BRAND_INFO.logoUrl}
              alt="DnA Techy Solutions logo"
              className="w-full h-full object-contain"
            />
          </div>
          <div className="min-w-0">
            <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[#0B1D39] leading-tight [text-wrap:balance]">
              {ui.saveDialogTitle}
            </h2>
            <div className="mt-1 font-mono text-sm font-semibold tabular-nums text-[#F26722]">
              {BRAND_INFO.phoneFormatted}
            </div>
          </div>
        </div>

        <p className="mt-3.5 text-sm text-[#0B1D39]/70 leading-relaxed">
          {ui.saveDialogBody}
        </p>

        {/* Clear 5-Step Android & iOS Guide */}
        <ol className="mt-3.5 space-y-2.5 bg-[#F4F7FA] border border-[#0B1D39]/10 rounded-2xl p-4">
          {ui.saveSteps.map((step, index) => (
            <li key={index} className="flex items-start gap-3 text-left">
              <span className="mt-0.5 w-5 h-5 rounded-full bg-[#0B1D39] text-white font-mono text-[11px] font-semibold tabular-nums inline-flex items-center justify-center shrink-0">
                {index + 1}
              </span>
              <span className="text-[13px] sm:text-sm leading-snug text-[#0B1D39]/85">
                {step}
              </span>
            </li>
          ))}
        </ol>

        {/* Reassuring 100% Safe .vcf Note */}
        <div className="mt-3 flex items-start gap-2.5 px-3.5 py-2.5 rounded-xl bg-[#ECFDF5] border border-[#0A7C59]/20 text-left">
          <ShieldCheck
            className="w-4 h-4 text-[#0A7C59] shrink-0 mt-0.5"
            aria-hidden="true"
          />
          <p className="text-xs leading-relaxed text-[#065F46]">
            {ui.saveSafetyNote}
          </p>
        </div>

        {/* Primary & Secondary Actions */}
        <div className="mt-5 space-y-2.5">
          <button
            type="button"
            disabled={isPreparingVCard}
            onClick={onDownloadVCard}
            className="w-full h-12 inline-flex items-center justify-center gap-2 px-5 rounded-full bg-[#F26722] hover:bg-[#D95516] disabled:opacity-60 text-white text-sm sm:text-[15px] font-semibold transition-colors cursor-pointer shadow-sm"
          >
            <UserPlus className="w-4 h-4" aria-hidden="true" />
            <span>
              {isPreparingVCard ? 'Preparing contact...' : `↓ ${ui.saveContact} · VCF`}
            </span>
          </button>

          <button
            type="button"
            onClick={onDownloadCallingCard}
            className="w-full h-11 inline-flex items-center justify-center gap-2 px-5 rounded-full bg-[#F4F7FA] hover:bg-[#E7EEF5] border border-[#0B1D39]/12 text-[#0B1D39] text-sm font-medium transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4 text-[#0B1D39]/75" aria-hidden="true" />
            <span>{ui.downloadCallingCard}</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="w-full py-1.5 text-xs font-semibold text-[#0B1D39]/55 hover:text-[#0B1D39] transition-colors cursor-pointer"
          >
            {ui.later}
          </button>
        </div>
      </div>
    </ModalShell>
  );
}

interface WhatsAppModalProps {
  open: boolean;
  message: string;
  onClose: () => void;
  onCopyPhone: () => void;
}

export function WhatsAppModal({
  open,
  message,
  onClose,
  onCopyPhone,
}: WhatsAppModalProps) {
  const [copied, setCopied] = useState(false);
  const { directUrl, webUrl } = buildWhatsAppUrls(message);

  const handleCopy = () => {
    onCopyPhone();
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <ModalShell open={open} onClose={onClose} title="WhatsApp">
      <div className="p-6 sm:p-7">
        <div className="text-xs font-semibold text-[#0A7C59] tracking-wide">
          WhatsApp
        </div>
        <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-[#0B1D39]">
          {BRAND_INFO.brand}
        </h2>

        <div className="mt-3.5 p-3.5 rounded-xl bg-[#F4F7FA] border border-[#0B1D39]/10 text-sm text-[#0B1D39]/80 leading-relaxed whitespace-pre-line">
          {message}
        </div>

        <div className="mt-5 space-y-2.5">
          <a
            href={directUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={onClose}
            className="w-full h-12 inline-flex items-center justify-center gap-2 rounded-full bg-[#0A7C59] hover:bg-[#076649] text-white text-sm sm:text-[15px] font-semibold transition-colors"
          >
            <span>WhatsApp</span>
            <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
          </a>

          <a
            href={webUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={onClose}
            className="w-full h-11 inline-flex items-center justify-center gap-2 rounded-full bg-[#F4F7FA] hover:bg-[#E7EEF5] border border-[#0B1D39]/12 text-[#0B1D39] text-sm font-medium transition-colors"
          >
            <span>WhatsApp Web</span>
            <ExternalLink className="w-4 h-4" aria-hidden="true" />
          </a>

          <button
            type="button"
            onClick={handleCopy}
            className="w-full py-2.5 inline-flex items-center justify-center gap-2 text-xs font-mono tabular-nums font-medium text-[#0B1D39]/70 hover:text-[#0B1D39] transition-colors cursor-pointer"
          >
            {copied ? (
              <Check className="w-3.5 h-3.5 text-[#0A7C59]" aria-hidden="true" />
            ) : (
              <Copy className="w-3.5 h-3.5" aria-hidden="true" />
            )}
            <span>
              {copied ? '✓ ' : ''}
              {BRAND_INFO.phoneFormatted}
            </span>
          </button>
        </div>
      </div>
    </ModalShell>
  );
}
