import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, Pause, Play } from 'lucide-react';
import {
  BRAND_INFO,
  ProductSlide,
  SLIDE_THEMES,
} from '../data/cardData';
import { ResilientImage } from './ResilientImage';

interface ShowcaseCarouselProps {
  slides: ProductSlide[];
  activeIndex: number;
  onSelectIndex: (index: number) => void;
  onProductAction: (slide: ProductSlide) => void;
}

export function ShowcaseCarousel({
  slides,
  activeIndex,
  onSelectIndex,
  onProductAction,
}: ShowcaseCarouselProps) {
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isHovering, setIsHovering] = useState(false);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => {
      setPrefersReducedMotion(mq.matches);
      if (mq.matches) setIsPaused(true);
    };
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  const effectivelyPaused = isPaused || isHovering || prefersReducedMotion;

  useEffect(() => {
    if (effectivelyPaused || slides.length < 2) return;
    const timer = window.setTimeout(() => {
      onSelectIndex((activeIndex + 1) % slides.length);
    }, BRAND_INFO.slideIntervalMs);

    const onVisibility = () => {
      if (document.hidden) window.clearTimeout(timer);
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [activeIndex, effectivelyPaused, slides.length, onSelectIndex]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (document.querySelector('[data-modal-open="true"]')) return;

      if (e.key === 'ArrowRight') {
        onSelectIndex((activeIndex + 1) % slides.length);
      } else if (e.key === 'ArrowLeft') {
        onSelectIndex((activeIndex - 1 + slides.length) % slides.length);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeIndex, slides.length, onSelectIndex]);

  const activeSlide = slides[activeIndex] || slides[0];
  const theme = SLIDE_THEMES[activeSlide.theme];

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartRef.current = {
      x: e.touches[0].clientX,
      y: e.touches[0].clientY,
    };
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!touchStartRef.current) return;
    const dx = e.changedTouches[0].clientX - touchStartRef.current.x;
    const dy = e.changedTouches[0].clientY - touchStartRef.current.y;
    touchStartRef.current = null;
    if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(dy)) {
      onSelectIndex((activeIndex + (dx < 0 ? 1 : -1) + slides.length) % slides.length);
    }
  };

  return (
    <section
      id="show"
      aria-label="Featured products"
      aria-roledescription="carousel"
      className="pt-5 sm:pt-7"
    >
      <div
        className="relative rounded-[26px] overflow-hidden bg-[#08192D] text-white border border-[#0B1D39]/20 shadow-xl transition-colors duration-300"
        style={{ backgroundImage: theme.glow }}
        onMouseEnter={() => setIsHovering(true)}
        onMouseLeave={() => setIsHovering(false)}
        onFocus={() => setIsHovering(true)}
        onBlur={() => setIsHovering(false)}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          {/* Left Copy Column */}
          <div className="lg:col-span-5 p-6 sm:p-9 lg:p-10 pb-5 lg:pb-20 flex flex-col justify-center">
            <div key={activeSlide.id + activeSlide.title} className="animate-slide-reveal">
              <div
                className="inline-flex items-center gap-2.5 text-xs font-semibold tracking-wider uppercase"
                style={{ color: theme.accent }}
              >
                <span
                  aria-hidden="true"
                  className="w-5 h-[2px] rounded-full"
                  style={{ backgroundColor: theme.accent }}
                />
                <span>{activeSlide.label}</span>
              </div>

              <h1
                className="mt-3.5 font-display font-bold tracking-tight text-white leading-[1.06] whitespace-pre-line [text-wrap:balance]"
                style={{ fontSize: 'clamp(1.95rem, 3.6vw, 3.35rem)' }}
              >
                {activeSlide.title}
              </h1>

              <p className="mt-3.5 text-sm sm:text-base leading-relaxed text-white/78 max-w-[40ch]">
                {activeSlide.description}
              </p>

              <div className="mt-6">
                <button
                  type="button"
                  onClick={() => onProductAction(activeSlide)}
                  style={{
                    backgroundColor: theme.accent,
                    color: theme.accentText,
                  }}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-full text-sm font-bold shadow-md transition-transform duration-150 hover:scale-[1.02] active:scale-[0.98] whitespace-nowrap cursor-pointer"
                >
                  <span>{activeSlide.cta}</span>
                  <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>

          {/* Right Full Visual Artwork Frame */}
          <div className="lg:col-span-7 p-4 pt-2 pb-16 sm:p-6 sm:pb-16 lg:p-6 flex items-center">
            <button
              type="button"
              onClick={() => onProductAction(activeSlide)}
              aria-label={`${activeSlide.title.replace('\n', ' ')} — ${activeSlide.cta}`}
              className="group relative block w-full aspect-16/10 rounded-2xl overflow-hidden bg-[#051020] border border-white/12 shadow-2xl cursor-pointer"
            >
              <ResilientImage
                key={activeSlide.image}
                src={activeSlide.image}
                alt={activeSlide.imageAlt}
                fallbackTitle={activeSlide.label}
                className="w-full h-full object-cover animate-media-crossfade transition-transform duration-300 ease-out group-hover:scale-[1.03]"
              />
            </button>
          </div>
        </div>

        {/* Sleek Integrated Carousel Controls */}
        <div className="absolute left-5 right-5 sm:left-9 sm:right-auto bottom-4 z-10 flex items-center justify-between sm:justify-start gap-2.5">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() =>
                onSelectIndex((activeIndex - 1 + slides.length) % slides.length)
              }
              aria-label="Previous slide"
              className="w-9 h-9 rounded-full border border-white/25 text-white/90 hover:bg-white/15 inline-flex items-center justify-center transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            </button>

            <div className="flex items-center gap-1.5 px-1.5" role="tablist" aria-label="Slide selector">
              {slides.map((s, idx) => {
                const isCurrent = idx === activeIndex;
                return (
                  <button
                    key={s.id}
                    type="button"
                    role="tab"
                    aria-selected={isCurrent}
                    aria-label={`Show ${s.category}`}
                    onClick={() => onSelectIndex(idx)}
                    className="py-2 px-0.5 cursor-pointer"
                  >
                    <span
                      className="block h-[6px] rounded-full transition-all duration-300"
                      style={{
                        width: isCurrent ? '24px' : '7px',
                        backgroundColor: isCurrent
                          ? theme.accent
                          : 'rgba(255,255,255,0.34)',
                      }}
                    />
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => onSelectIndex((activeIndex + 1) % slides.length)}
              aria-label="Next slide"
              className="w-9 h-9 rounded-full border border-white/25 text-white/90 hover:bg-white/15 inline-flex items-center justify-center transition-colors cursor-pointer"
            >
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div className="flex items-center gap-2 ml-1">
            <button
              type="button"
              onClick={() => setIsPaused((p) => !p)}
              aria-label={isPaused ? 'Play slides' : 'Pause slides'}
              className="w-8 h-8 rounded-full hover:bg-white/12 text-white/80 hover:text-white inline-flex items-center justify-center transition-colors cursor-pointer"
            >
              {isPaused ? (
                <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
              ) : (
                <Pause className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
              )}
            </button>
            <span className="font-mono text-xs tabular-nums text-white/65">
              {activeSlide.index} / {String(slides.length).padStart(2, '0')}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
