import { ArrowUpRight, Wrench } from 'lucide-react';
import { FreeToolsService } from '../data/cardData';
import { ResilientImage } from './ResilientImage';

interface FreeToolsSpotlightProps {
  service: FreeToolsService;
}

export function FreeToolsSpotlight({ service }: FreeToolsSpotlightProps) {
  return (
    <section aria-label={service.title} className="mt-6 sm:mt-8">
      <a
        href={service.url}
        target="_blank"
        rel="noopener noreferrer"
        className="group block rounded-[24px] overflow-hidden bg-white border border-[#0B1D39]/12 hover:border-[#F26722] shadow-sm transition-all duration-200 hover:-translate-y-0.5"
      >
        <div className="grid grid-cols-1 md:grid-cols-12 items-stretch">
          {/* Left Crisp Software Service Copy */}
          <div className="md:col-span-7 p-5 sm:p-7 flex flex-col justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#0F766E]">
                <Wrench className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{service.badge}</span>
              </div>

              <h2 className="mt-2 font-display text-xl sm:text-2xl font-bold tracking-tight text-[#0B1D39] leading-snug [text-wrap:balance]">
                {service.headline}
              </h2>

              <p className="mt-2 text-sm text-[#0B1D39]/70 leading-relaxed max-w-[50ch]">
                {service.description}
              </p>

              <div className="mt-3.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-[#0B1D39]/60">
                {service.utilities.map((item, idx) => (
                  <span key={item} className="inline-flex items-center gap-3">
                    {idx > 0 && (
                      <span aria-hidden="true" className="text-[#0B1D39]/25">
                        ·
                      </span>
                    )}
                    <span>{item}</span>
                  </span>
                ))}
              </div>
            </div>

            <div className="pt-1 flex items-center justify-between gap-4">
              <span className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#0B1D39] group-hover:bg-[#F26722] text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap">
                <span>{service.cta}</span>
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </span>

              <span className="font-mono text-xs text-[#0B1D39]/50 hidden sm:inline">
                tools.dnatechy.com
              </span>
            </div>
          </div>

          {/* Right Bright Visual Preview */}
          <div className="md:col-span-5 relative aspect-16/10 md:aspect-auto md:min-h-[220px] overflow-hidden bg-[#F4F7FA]">
            <ResilientImage
              src={service.image}
              alt={service.imageAlt}
              fallbackTitle={service.title}
              className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.04]"
            />
          </div>
        </div>
      </a>
    </section>
  );
}
