import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Pause,
  Play,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  BRAND_INFO,
  LanguageEntry,
  LocalizedUiStrings,
  ProductSlide,
  VIDEO_REELS,
} from '../data/cardData';
import { ResilientImage } from './ResilientImage';

interface CinemaStageProps {
  motherLang: LanguageEntry;
  slides: ProductSlide[];
  ui: LocalizedUiStrings;
  readyToAutoplay: boolean;
  onProductAction: (slide: ProductSlide) => void;
}

interface PlaylistItem {
  id: string;
  kicker: string;
  title: string;
  line: string;
  image: string;
  imageAlt: string;
  videoUrl: string;
  fallbackDurationMs: number;
  slide?: ProductSlide;
}

const AUTOPLAY_STORAGE_KEY = 'dnatechy_card_autoplay_visits';

function extractYouTubeId(url: string): string | null {
  const match = url.match(
    /(?:youtu\.be\/|[?&]v=|\/embed\/|\/shorts\/|\/live\/)([\w-]{11})/,
  );
  return match ? match[1] : null;
}

declare global {
  interface Window {
    YT?: {
      Player: new (
        el: HTMLElement | string,
        opts: {
          videoId: string;
          playerVars?: Record<string, string | number>;
          events?: {
            onReady?: (e: { target: YTPlayerInstance }) => void;
            onStateChange?: (e: { data: number; target: YTPlayerInstance }) => void;
          };
        },
      ) => YTPlayerInstance;
      PlayerState: {
        ENDED: number;
        PLAYING: number;
        PAUSED: number;
      };
    };
    onYouTubeIframeAPIReady?: () => void;
  }
}

interface YTPlayerInstance {
  playVideo: () => void;
  pauseVideo: () => void;
  mute: () => void;
  unMute: () => void;
  getCurrentTime: () => number;
  getDuration: () => number;
  destroy: () => void;
}

let ytApiPromise: Promise<void> | null = null;
function loadYouTubeApi(): Promise<void> {
  if (typeof window === 'undefined') return Promise.resolve();
  if (window.YT && window.YT.Player) return Promise.resolve();
  if (ytApiPromise) return ytApiPromise;

  ytApiPromise = new Promise<void>((resolve) => {
    const prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      prev?.();
      resolve();
    };
    const script = document.createElement('script');
    script.src = 'https://www.youtube.com/iframe_api';
    script.async = true;
    document.head.appendChild(script);
  });

  return ytApiPromise;
}

export function CinemaStage({
  motherLang,
  slides,
  ui,
  readyToAutoplay,
  onProductAction,
}: CinemaStageProps) {
  const [itemIndex, setItemIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [progress, setProgress] = useState(0); // 0..1 exact status progress
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  const autoplayEvaluatedRef = useRef(false);
  const videoElRef = useRef<HTMLVideoElement | null>(null);
  const ytHostRef = useRef<HTMLDivElement | null>(null);
  const ytPlayerRef = useRef<YTPlayerInstance | null>(null);
  const rafRef = useRef<number | null>(null);
  const speechFinishedRef = useRef(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setPrefersReducedMotion(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  const playlist: PlaylistItem[] = useMemo(() => {
    return VIDEO_REELS.map((reel, idx) => {
      const urlByLang =
        (reel as unknown as Record<string, string | undefined>)[motherLang.code] ||
        reel.default ||
        '';

      if (idx === 0) {
        return {
          id: reel.id,
          kicker: `${BRAND_INFO.brand} · ${motherLang.nativeName}`,
          title: motherLang.greeting,
          line: motherLang.mission,
          image: reel.posterImage,
          imageAlt: reel.posterAlt,
          videoUrl: urlByLang,
          fallbackDurationMs: (reel.durationSec || 6) * 1000,
        };
      }

      const matchedSlide =
        reel.slideIndex !== undefined ? slides[reel.slideIndex] : undefined;

      return {
        id: reel.id,
        kicker: matchedSlide
          ? `${matchedSlide.label} · ${matchedSlide.category}`
          : reel.subtitle,
        title:
          (reel.slideIndex !== undefined && motherLang.slideTitles[reel.slideIndex]) ||
          matchedSlide?.category ||
          reel.title,
        line: matchedSlide?.description || reel.subtitle,
        image: matchedSlide?.image || reel.posterImage,
        imageAlt: matchedSlide?.imageAlt || reel.posterAlt,
        videoUrl: urlByLang,
        fallbackDurationMs: (reel.durationSec || 6) * 1000,
        slide: matchedSlide,
      };
    });
  }, [motherLang, slides]);

  const activeItem = playlist[itemIndex] || playlist[0];
  const ytVideoId = activeItem.videoUrl ? extractYouTubeId(activeItem.videoUrl) : null;
  const isMp4 = Boolean(activeItem.videoUrl && activeItem.videoUrl.endsWith('.mp4'));
  const isVisualStory = !ytVideoId && !isMp4;

  const stopSpeech = useCallback(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }, []);

  const cancelRaf = useCallback(() => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const goToNext = useCallback(() => {
    stopSpeech();
    cancelRaf();
    setProgress(0);
    setItemIndex((prev) => {
      const next = prev + 1;
      if (next >= playlist.length) {
        // Completed full reel sequence cleanly
        setIsPlaying(false);
        return 0;
      }
      return next;
    });
  }, [playlist.length, stopSpeech, cancelRaf]);

  const selectItem = useCallback(
    (nextIndex: number) => {
      stopSpeech();
      cancelRaf();
      setProgress(0);
      setItemIndex((nextIndex + playlist.length) % playlist.length);
    },
    [playlist.length, stopSpeech, cancelRaf],
  );

  // 3-visit device autoplay logic:
  // Autoplay when entering the page on visits 1, 2, and 3 on this device.
  // From the 4th visit onward, do NOT autoplay — user clicks Play manually.
  useEffect(() => {
    if (!readyToAutoplay || autoplayEvaluatedRef.current || prefersReducedMotion) return;
    autoplayEvaluatedRef.current = true;

    try {
      const raw = window.localStorage.getItem(AUTOPLAY_STORAGE_KEY);
      const count = Math.max(0, Number.parseInt(raw || '0', 10) || 0);
      if (count < BRAND_INFO.maxAutoplayVisits) {
        window.localStorage.setItem(AUTOPLAY_STORAGE_KEY, String(count + 1));
        setItemIndex(0);
        setProgress(0);
        setIsPlaying(true);
      }
    } catch {
      // Fallback if storage is blocked: autoplay once cleanly
      setIsPlaying(true);
    }
  }, [readyToAutoplay, prefersReducedMotion]);

  // Reset progress cleanly when switching mother tongue
  useEffect(() => {
    stopSpeech();
    cancelRaf();
    setProgress(0);
  }, [motherLang.code, stopSpeech, cancelRaf]);

  // 1) Visual Story playback: plays full speech narration (if unmuted & available) OR full item duration
  useEffect(() => {
    if (!isVisualStory) return;
    cancelRaf();
    stopSpeech();

    if (!isPlaying) return;

    const minDurationMs = activeItem.fallbackDurationMs;
    const startTime = performance.now();
    speechFinishedRef.current = true;

    // Trigger Web Speech narration in mother tongue when unmuted
    if (!isMuted && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        const voices = window.speechSynthesis.getVoices();
        const voice = voices.find(
          (v) => v.lang.toLowerCase().split('-')[0] === motherLang.code.toLowerCase(),
        );
        if (voice || motherLang.code === 'en') {
          const utterance = new SpeechSynthesisUtterance(
            `${activeItem.title}. ${activeItem.line}`,
          );
          if (voice) {
            utterance.voice = voice;
            utterance.lang = voice.lang;
          } else {
            utterance.lang = motherLang.code;
          }
          speechFinishedRef.current = false;
          utterance.onend = () => {
            speechFinishedRef.current = true;
          };
          utterance.onerror = () => {
            speechFinishedRef.current = true;
          };
          window.speechSynthesis.speak(utterance);
        }
      } catch {
        speechFinishedRef.current = true;
      }
    }

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const ratio = Math.min(elapsed / minDurationMs, speechFinishedRef.current ? 1 : 0.94);
      setProgress(ratio);

      // Advance ONLY after full duration AND speech narration have finished (or hard cap 35s safety)
      if ((elapsed >= minDurationMs && speechFinishedRef.current) || elapsed > 35000) {
        goToNext();
        return;
      }
      rafRef.current = window.requestAnimationFrame(tick);
    };

    rafRef.current = window.requestAnimationFrame(tick);
    return () => {
      cancelRaf();
      stopSpeech();
    };
  }, [
    isVisualStory,
    isPlaying,
    isMuted,
    itemIndex,
    activeItem.title,
    activeItem.line,
    activeItem.fallbackDurationMs,
    motherLang.code,
    cancelRaf,
    stopSpeech,
    goToNext,
  ]);

  // 2) MP4 Video playback sync (real duration, advances on onEnded)
  useEffect(() => {
    if (!isMp4) return;
    const vid = videoElRef.current;
    if (!vid) return;
    vid.muted = isMuted;
    if (isPlaying) {
      vid.play().catch(() => {
        // Browsers may require muted autoplay on first load
        vid.muted = true;
        setIsMuted(true);
        vid.play().catch(() => setIsPlaying(false));
      });
    } else {
      vid.pause();
    }
  }, [isMp4, isPlaying, isMuted, itemIndex]);

  // 3) YouTube Video playback via IFrame API (real duration progress + advances on ENDED)
  useEffect(() => {
    if (!ytVideoId) {
      if (ytPlayerRef.current) {
        ytPlayerRef.current.destroy();
        ytPlayerRef.current = null;
      }
      return;
    }

    let cancelled = false;
    let pollId: number | null = null;

    loadYouTubeApi().then(() => {
      if (cancelled || !ytHostRef.current || !window.YT?.Player) return;

      if (ytPlayerRef.current) {
        ytPlayerRef.current.destroy();
        ytPlayerRef.current = null;
      }

      ytHostRef.current.innerHTML = '';
      const mount = document.createElement('div');
      ytHostRef.current.appendChild(mount);

      ytPlayerRef.current = new window.YT.Player(mount, {
        videoId: ytVideoId,
        playerVars: {
          playsinline: 1,
          rel: 0,
          modestbranding: 1,
          hl: motherLang.code,
          cc_lang_pref: motherLang.code,
          cc_load_policy: 1,
          autoplay: isPlaying ? 1 : 0,
          mute: isMuted ? 1 : 0,
        },
        events: {
          onReady: (event) => {
            if (isMuted) event.target.mute();
            else event.target.unMute();
            if (isPlaying) event.target.playVideo();
          },
          onStateChange: (event) => {
            if (!window.YT) return;
            if (event.data === window.YT.PlayerState.ENDED) {
              setProgress(1);
              goToNext();
            } else if (event.data === window.YT.PlayerState.PLAYING) {
              setIsPlaying(true);
            } else if (event.data === window.YT.PlayerState.PAUSED) {
              setIsPlaying(false);
            }
          },
        },
      });

      pollId = window.setInterval(() => {
        const p = ytPlayerRef.current;
        if (!p || typeof p.getDuration !== 'function') return;
        const dur = p.getDuration();
        const cur = p.getCurrentTime();
        if (dur > 0) {
          setProgress(Math.min(1, cur / dur));
        }
      }, 250);
    });

    return () => {
      cancelled = true;
      if (pollId !== null) window.clearInterval(pollId);
      if (ytPlayerRef.current) {
        ytPlayerRef.current.destroy();
        ytPlayerRef.current = null;
      }
    };
  }, [ytVideoId, motherLang.code, goToNext]);

  // Sync play/pause & mute with existing YouTube player without recreating it
  useEffect(() => {
    const p = ytPlayerRef.current;
    if (!ytVideoId || !p) return;
    try {
      if (isMuted) p.mute();
      else p.unMute();
      if (isPlaying) p.playVideo();
      else p.pauseVideo();
    } catch {
      // Ignore YT player readiness race
    }
  }, [ytVideoId, isPlaying, isMuted]);

  useEffect(() => {
    const onPageHide = () => {
      stopSpeech();
      cancelRaf();
    };
    window.addEventListener('pagehide', onPageHide);
    return () => {
      window.removeEventListener('pagehide', onPageHide);
      stopSpeech();
      cancelRaf();
    };
  }, [stopSpeech, cancelRaf]);

  const togglePlay = () => {
    setIsPlaying((prev) => !prev);
  };

  const toggleMute = () => {
    setIsMuted((prev) => {
      const next = !prev;
      if (next) stopSpeech();
      return next;
    });
  };

  return (
    <section id="cinema" aria-label="Visual reels and videos" className="pt-4 sm:pt-5">
      {/* Clean Card Container: Bright Unfiltered Media + Compact Caption Bar Below */}
      <div className="rounded-[24px] overflow-hidden bg-white border border-[#0B1D39]/12 shadow-md">
        {/* Status-Style Segmented Progress Bar on Top */}
        <div
          className="px-3.5 sm:px-5 pt-3 pb-2 bg-white grid gap-1.5"
          style={{ gridTemplateColumns: `repeat(${playlist.length}, minmax(0, 1fr))` }}
          role="tablist"
          aria-label="Video playlist progress"
        >
          {playlist.map((item, idx) => {
            const isActive = idx === itemIndex;
            const isDone = idx < itemIndex;
            const fillRatio = isDone ? 1 : isActive ? progress : 0;

            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-label={`Play ${item.title}`}
                onClick={() => {
                  selectItem(idx);
                  setIsPlaying(true);
                }}
                className="py-1 cursor-pointer group"
              >
                <div className="h-[3.5px] w-full rounded-full bg-[#0B1D39]/14 overflow-hidden">
                  <div
                    className="h-full w-full bg-[#F26722] origin-left transition-transform duration-100 ease-linear"
                    style={{
                      transform: `scaleX(${fillRatio})`,
                    }}
                  />
                </div>
              </button>
            );
          })}
        </div>

        {/* Pure, Bright, Unfiltered 16:9 Media Stage (Zero Dark Filter!) */}
        <div className="relative w-full aspect-16/9 max-h-[540px] bg-[#0B1D39] overflow-hidden">
          {ytVideoId ? (
            <div
              ref={ytHostRef}
              className="w-full h-full [&_iframe]:w-full [&_iframe]:h-full [&_iframe]:border-0"
            />
          ) : isMp4 ? (
            <video
              ref={videoElRef}
              key={activeItem.videoUrl}
              src={activeItem.videoUrl}
              playsInline
              muted={isMuted}
              onTimeUpdate={(e) => {
                const v = e.currentTarget;
                if (v.duration > 0) setProgress(Math.min(1, v.currentTime / v.duration));
              }}
              onEnded={goToNext}
              onPlay={() => setIsPlaying(true)}
              onPause={() => setIsPlaying(false)}
              className="w-full h-full object-cover"
            />
          ) : (
            <div
              key={`${activeItem.id}-${isPlaying ? 'play' : 'still'}`}
              onClick={togglePlay}
              className={`w-full h-full cursor-pointer ${
                isPlaying && !prefersReducedMotion
                  ? 'animate-ken-burns'
                  : 'animate-media-crossfade'
              }`}
            >
              <ResilientImage
                src={activeItem.image}
                alt={activeItem.imageAlt}
                fallbackTitle={activeItem.title}
                priority
                className="w-full h-full object-cover"
              />
            </div>
          )}
        </div>

        {/* Compact Title & Playback Controls cleanly BELOW the video */}
        <div className="px-4 sm:px-6 py-3.5 sm:py-4 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-[#0B1D39]/10">
          <div key={activeItem.id + motherLang.code} className="min-w-0 animate-slide-reveal">
            <div className="flex items-center gap-2 text-[11px] font-medium text-[#0B1D39]/55">
              <span className="font-mono tabular-nums text-[#F26722] font-semibold">
                {String(itemIndex + 1).padStart(2, '0')} /{' '}
                {String(playlist.length).padStart(2, '0')}
              </span>
              <span aria-hidden="true">·</span>
              <span className="truncate">{activeItem.kicker}</span>
            </div>
            <h2 className="mt-0.5 font-display text-base sm:text-xl font-bold tracking-tight text-[#0B1D39] leading-snug truncate">
              {activeItem.title}
            </h2>
            <p className="text-xs sm:text-sm text-[#0B1D39]/65 truncate">
              {activeItem.line}
            </p>
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => selectItem(itemIndex - 1)}
                aria-label="Previous video"
                className="w-9 h-9 rounded-full bg-[#F4F7FA] hover:bg-[#E7EEF5] border border-[#0B1D39]/12 text-[#0B1D39] inline-flex items-center justify-center transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={togglePlay}
                aria-label={isPlaying ? ui.pauseReel : ui.watchReel}
                className="inline-flex items-center gap-1.5 h-9 px-4 rounded-full bg-[#F26722] hover:bg-[#D95516] text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer shadow-xs"
              >
                {isPlaying ? (
                  <>
                    <Pause className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                    <span>{ui.pauseReel}</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                    <span>{ui.watchReel}</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => selectItem(itemIndex + 1)}
                aria-label="Next video"
                className="w-9 h-9 rounded-full bg-[#F4F7FA] hover:bg-[#E7EEF5] border border-[#0B1D39]/12 text-[#0B1D39] inline-flex items-center justify-center transition-colors cursor-pointer"
              >
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={toggleMute}
                aria-label={isMuted ? 'Unmute audio' : 'Mute audio'}
                className="w-9 h-9 rounded-full bg-[#F4F7FA] hover:bg-[#E7EEF5] border border-[#0B1D39]/12 text-[#0B1D39] inline-flex items-center justify-center transition-colors cursor-pointer"
              >
                {isMuted ? (
                  <VolumeX className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <Volume2 className="w-4 h-4 text-[#F26722]" aria-hidden="true" />
                )}
              </button>
            </div>

            {activeItem.slide && (
              <button
                type="button"
                onClick={() => onProductAction(activeItem.slide!)}
                className="inline-flex items-center gap-1 h-9 px-3.5 rounded-full bg-[#0B1D39] hover:bg-[#132B52] text-white text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
              >
                <span className="hidden md:inline">{activeItem.slide.cta}</span>
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
