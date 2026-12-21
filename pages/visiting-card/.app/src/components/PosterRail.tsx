import { useRef } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import { LocalizedUiStrings, ProductSlide } from '../data/cardData';
import { ResilientImage } from './ResilientImage';

interface PosterRailProps {
  slides: ProductSlide[];
  ui: LocalizedUiStrings;
  onProductAction: (slide: ProductSlide) => void;
  onSelectForShowcase: (index: number) => void;
}

export function PosterRail({
  slides,
  ui,
  onProductAction,
  onSelectForShowcase,
}: PosterRailProps) {
  const railRef = useRef<HTMLDivElement>(null);

  const scrollRail = (direction: -1 | 1) => {
    const el = railRef.current;
    if (!el) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const maxScroll = el.scrollWidth - el.clientWidth;
    const cardWidth = (el.firstElementChild as HTMLElement | null)?.offsetWidth || 240;
    const step = cardWidth + 16;

    let nextLeft = el.scrollLeft + direction * step;
    if (direction > 0 && el.scrollLeft >= maxScroll - 4) nextLeft = 0;
    if (direction < 0 && el.scrollLeft <= 4) nextLeft = maxScroll;

    el.scrollTo({
      left: nextLeft,
      behavior: reduced ? 'auto' : 'smooth',
    });
  };

  return (
    <section aria-label={ui.exploreTitle} className="pt-7 sm:pt-9">
      <div className="flex items-center justify-between gap-4 mb-3.5">
        <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[#0B1D39]">
          {ui.exploreTitle}
        </h2>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => scrollRail(-1)}
            aria-label="Scroll solutions left"
            className="w-9 h-9 rounded-full bg-white border border-[#0B1D39]/14 hover:border-[#0B1D39]/40 text-[#0B1D39] inline-flex items-center justify-center transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => scrollRail(1)}
            aria-label="Scroll solutions right"
            className="w-9 h-9 rounded-full bg-white border border-[#0B1D39]/14 hover:border-[#0B1D39]/40 text-[#0B1D39] inline-flex items-center justify-center transition-colors cursor-pointer"
          >
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Portrait 2:3 Visual Poster Rail */}
      <div
        ref={railRef}
        className="flex gap-3.5 sm:gap-4 overflow-x-auto snap-x snap-mandatory no-scrollbar pb-2"
      >
        {slides.map((slide, idx) => (
          <div
            key={slide.id}
            className="group relative flex-none w-[62%] sm:w-[38%] md:w-[29%] lg:w-[calc((100%-48px)/4)] aspect-[2/3] rounded-[22px] overflow-hidden bg-white border border-[#0B1D39]/12 snap-start shadow-sm flex flex-col"
          >
            <button
              type="button"
              onClick={() => {
                onSelectForShowcase(idx);
                onProductAction(slide);
              }}
              aria-label={`${slide.category} — ${slide.cta}`}
              className="flex flex-col w-full h-full text-left cursor-pointer"
            >
              {/* Clean Vibrant Portrait Image */}
              <div className="relative flex-1 w-full overflow-hidden bg-[#0B1D39]">
                <ResilientImage
                  src={(slide as any).poster || slide.image}
                  alt={slide.imageAlt}
                  fallbackTitle={slide.label}
                  className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.05]"
                />
              </div>

              {/* Clean Crisp Footer Label Bar below the image */}
              <div className="px-3.5 py-3 bg-white border-t border-[#0B1D39]/8 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="font-mono text-[10px] tabular-nums text-[#F26722] font-semibold">
                    {slide.index} · {slide.label}
                  </div>
                  <strong className="mt-0.5 block font-display text-sm sm:text-[15px] font-bold text-[#0B1D39] leading-snug truncate">
                    {slide.category}
                  </strong>
                </div>
                <span className="w-8 h-8 rounded-full bg-[#F4F7FA] group-hover:bg-[#F26722] text-[#0B1D39] group-hover:text-white inline-flex items-center justify-center shrink-0 transition-colors">
                  <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                </span>
              </div>
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}
