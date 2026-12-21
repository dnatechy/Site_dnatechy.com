import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  Globe,
  Search,
  Share2,
  UserPlus,
} from 'lucide-react';
import {
  BRAND_INFO,
  LANGUAGES,
  LanguageEntry,
  LocalizedUiStrings,
} from '../data/cardData';

interface CardHeaderProps {
  motherLang: LanguageEntry;
  contentLang: LanguageEntry;
  ui: LocalizedUiStrings;
  onChangeLanguages: (motherCode: string, contentCode: string) => void;
  onShare: () => void;
  onOpenSaveModal: () => void;
}

export function CardHeader({
  motherLang,
  contentLang,
  ui,
  onChangeLanguages,
  onShare,
  onOpenSaveModal,
}: CardHeaderProps) {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'mother' | 'content'>('mother');
  const [query, setQuery] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!dropdownOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDropdownOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [dropdownOpen]);

  const filteredLanguages = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return LANGUAGES;
    return LANGUAGES.filter(
      (l) =>
        l.nativeName.toLowerCase().includes(q) ||
        l.code.toLowerCase().includes(q) ||
        l.greeting.toLowerCase().includes(q),
    );
  }, [query]);

  return (
    <header className="sticky top-0 z-40 bg-[#F4F7FA]/92 backdrop-blur-md border-b border-[#0B1D39]/10">
      <div className="max-w-6xl mx-auto px-3.5 sm:px-6 py-3 flex items-center justify-between gap-2.5 sm:gap-4">
        {/* Brand Identity */}
        <a
          href="#top"
          className="flex items-center gap-2.5 sm:gap-3 min-w-0 shrink group"
        >
          <img
            src={BRAND_INFO.logoUrl}
            alt="DnA Techy Solutions logo"
            className="h-9 sm:h-10 w-auto object-contain shrink-0 transition-transform duration-200 group-hover:scale-[1.04]"
          />
          <div className="min-w-0 leading-tight">
            <strong className="block font-display text-sm sm:text-base font-bold tracking-tight text-[#0B1D39] truncate">
              {BRAND_INFO.brand}
            </strong>
            <small className="hidden xs:block sm:block text-[11px] font-medium text-[#0B1D39]/55 tracking-wide">
              {BRAND_INFO.tagline}
            </small>
          </div>
        </a>

        {/* Right Controls: Clean Language Dropdown + Share + Save Contact */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          {/* Fixed & Polished Header Language Dropdown */}
          <div ref={containerRef} className="relative">
            <button
              type="button"
              onClick={() => {
                setDropdownOpen((prev) => !prev);
                setQuery('');
              }}
              aria-expanded={dropdownOpen}
              aria-haspopup="true"
              aria-label="Choose language"
              className={`inline-flex items-center gap-1.5 h-9 sm:h-10 px-2.5 sm:px-3.5 rounded-xl border text-xs sm:text-sm font-medium transition-all duration-150 whitespace-nowrap cursor-pointer ${
                dropdownOpen
                  ? 'bg-[#0B1D39] text-white border-[#0B1D39]'
                  : 'bg-white text-[#0B1D39] border-[#0B1D39]/14 hover:border-[#0B1D39]/35'
              }`}
            >
              <Globe
                className={`w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0 ${
                  dropdownOpen ? 'text-[#F26722]' : 'text-[#F26722]'
                }`}
                aria-hidden="true"
              />
              <span className="max-w-[78px] sm:max-w-[130px] truncate">
                {motherLang.nativeName}
                {motherLang.code !== contentLang.code
                  ? ` · ${contentLang.code.toUpperCase()}`
                  : ''}
              </span>
              <ChevronDown
                className={`w-3.5 h-3.5 shrink-0 transition-transform duration-150 ${
                  dropdownOpen ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>

            {dropdownOpen && (
              <div
                role="menu"
                className="fixed sm:absolute left-3 right-3 sm:left-auto sm:right-0 top-[106px] sm:top-[calc(100%+8px)] sm:w-[340px] bg-white rounded-2xl border border-[#0B1D39]/14 shadow-2xl p-3.5 z-50 animate-dropdown-in"
              >
                {/* Segmented tabs inside dropdown */}
                <div className="grid grid-cols-2 gap-1 p-1 bg-[#F4F7FA] rounded-xl border border-[#0B1D39]/8">
                  <button
                    type="button"
                    onClick={() => setActiveTab('mother')}
                    className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold transition-colors truncate cursor-pointer ${
                      activeTab === 'mother'
                        ? 'bg-white text-[#0B1D39] shadow-xs'
                        : 'text-[#0B1D39]/60 hover:text-[#0B1D39]'
                    }`}
                  >
                    {ui.motherTongueLabel.split('·')[0].trim()}: {motherLang.nativeName}
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('content')}
                    className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold transition-colors truncate cursor-pointer ${
                      activeTab === 'content'
                        ? 'bg-white text-[#0B1D39] shadow-xs'
                        : 'text-[#0B1D39]/60 hover:text-[#0B1D39]'
                    }`}
                  >
                    {ui.contentLanguageLabel}: {contentLang.nativeName}
                  </button>
                </div>

                {/* Search */}
                <div className="mt-2.5 relative">
                  <Search
                    className="w-3.5 h-3.5 text-[#0B1D39]/40 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search 23 languages..."
                    className="w-full pl-8 pr-3 py-2 text-xs bg-[#F4F7FA] border border-[#0B1D39]/12 rounded-lg text-[#0B1D39] placeholder:text-[#0B1D39]/40 focus:border-[#F26722] focus:bg-white transition-colors"
                  />
                </div>

                {/* Options */}
                <div className="mt-2.5 max-h-56 overflow-y-auto grid grid-cols-2 gap-1.5 pr-0.5">
                  {filteredLanguages.map((lang) => {
                    const selected =
                      activeTab === 'mother'
                        ? lang.code === motherLang.code
                        : lang.code === contentLang.code;
                    return (
                      <button
                        key={lang.code}
                        type="button"
                        onClick={() => {
                          if (activeTab === 'mother') {
                            onChangeLanguages(lang.code, contentLang.code);
                          } else {
                            onChangeLanguages(motherLang.code, lang.code);
                          }
                        }}
                        className={`flex items-center justify-between gap-1.5 px-2.5 py-2 rounded-lg text-left border transition-colors cursor-pointer ${
                          selected
                            ? 'bg-[#0B1D39] text-white border-[#0B1D39]'
                            : 'bg-white text-[#0B1D39] border-[#0B1D39]/10 hover:border-[#0B1D39]/30 hover:bg-[#F4F7FA]'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-semibold truncate">
                            {lang.nativeName}
                          </div>
                          <div
                            className={`text-[10px] truncate ${
                              selected ? 'text-white/70' : 'text-[#0B1D39]/50'
                            }`}
                          >
                            {lang.greeting}
                          </div>
                        </div>
                        {selected && (
                          <Check
                            className="w-3.5 h-3.5 text-[#F26722] shrink-0"
                            aria-hidden="true"
                          />
                        )}
                      </button>
                    );
                  })}
                  {filteredLanguages.length === 0 && (
                    <div className="col-span-2 py-6 text-center text-xs text-[#0B1D39]/55">
                      No language found.
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Share Button */}
          <button
            type="button"
            onClick={onShare}
            aria-label={ui.shareCard}
            className="inline-flex items-center justify-center gap-1.5 h-9 sm:h-10 px-2.5 sm:px-3.5 rounded-xl bg-white border border-[#0B1D39]/14 hover:border-[#0B1D39]/35 text-[#0B1D39] text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Share2 className="w-4 h-4 text-[#0B1D39]/75 shrink-0" aria-hidden="true" />
            <span className="hidden md:inline">{ui.shareCard}</span>
          </button>

          {/* Save Contact Primary Button */}
          <button
            type="button"
            onClick={onOpenSaveModal}
            className="inline-flex items-center justify-center gap-1.5 h-9 sm:h-10 px-3 sm:px-4 rounded-xl bg-[#F26722] hover:bg-[#D95516] text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-xs"
          >
            <UserPlus className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{ui.saveContact}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
