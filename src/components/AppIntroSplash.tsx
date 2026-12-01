import React, { useState, useEffect, useRef } from 'react';
import { ArrowRight, Volume2, VolumeX } from 'lucide-react';
import { ScreenId } from '../types/store';
import {
  playAtelierChime,
  isAtelierSoundMuted,
  setAtelierSoundMuted
} from '../utils/atelierAudio';

interface AppIntroSplashProps {
  onEnter: (targetScreen?: ScreenId) => void;
}

export const AppIntroSplash: React.FC<AppIntroSplashProps> = ({ onEnter }) => {
  const [phase, setPhase] = useState<'drawing' | 'reveal' | 'ready' | 'exiting'>('drawing');
  const [soundMuted, setSoundMuted] = useState<boolean>(() => isAtelierSoundMuted());
  const [awaitingGesture, setAwaitingGesture] = useState<boolean>(false);
  const chimePlayedRef = useRef<boolean>(false);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      setPhase('ready');
    } else {
      const t1 = setTimeout(() => setPhase('reveal'), 650);
      const t2 = setTimeout(() => setPhase('ready'), 1350);

      return () => {
        clearTimeout(t1);
        clearTimeout(t2);
      };
    }
  }, []);

  // Attempt autoplay on mount; if browser blocks autoplay, unlock on first user interaction
  useEffect(() => {
    if (soundMuted) {
      setAwaitingGesture(false);
      return;
    }

    let cancelled = false;

    const tryAutoplay = async () => {
      const played = await playAtelierChime();
      if (cancelled) return;
      if (played) {
        chimePlayedRef.current = true;
        setAwaitingGesture(false);
      } else {
        setAwaitingGesture(true);
      }
    };

    tryAutoplay();

    const unlockOnGesture = async () => {
      if (cancelled || chimePlayedRef.current || isAtelierSoundMuted()) return;
      const played = await playAtelierChime();
      if (!cancelled && played) {
        chimePlayedRef.current = true;
        setAwaitingGesture(false);
        window.removeEventListener('pointerdown', unlockOnGesture, true);
        window.removeEventListener('keydown', unlockOnGesture, true);
      }
    };

    window.addEventListener('pointerdown', unlockOnGesture, true);
    window.addEventListener('keydown', unlockOnGesture, true);

    return () => {
      cancelled = true;
      window.removeEventListener('pointerdown', unlockOnGesture, true);
      window.removeEventListener('keydown', unlockOnGesture, true);
    };
  }, [soundMuted]);

  const handleToggleSound = async (e: React.MouseEvent) => {
    e.stopPropagation();

    // If sound is enabled logically but browser blocked initial autoplay, clicking unlocks & plays
    if (!soundMuted && awaitingGesture) {
      const played = await playAtelierChime(true);
      if (played) {
        chimePlayedRef.current = true;
        setAwaitingGesture(false);
      }
      return;
    }

    const nextMuted = !soundMuted;
    setSoundMuted(nextMuted);
    setAtelierSoundMuted(nextMuted);
    if (!nextMuted) {
      const played = await playAtelierChime(true);
      if (played) {
        chimePlayedRef.current = true;
        setAwaitingGesture(false);
      }
    }
  };

  const triggerExit = (target: ScreenId = 'home') => {
    if (!soundMuted && !chimePlayedRef.current) {
      chimePlayedRef.current = true;
      void playAtelierChime(true);
    }
    setPhase('exiting');
    setTimeout(() => {
      onEnter(target);
    }, 360);
  };

  return (
    <div
      role="dialog"
      aria-label="Diran Wears Campaign Opening"
      className={`fixed inset-0 z-50 flex flex-col justify-between bg-[#0E0D0C] text-[#F2EDE4] px-6 py-6 sm:px-10 sm:py-8 select-none overflow-hidden transition-all duration-400 ease-out ${
        phase === 'exiting' ? 'opacity-0 scale-[1.01]' : 'opacity-100 scale-100'
      }`}
    >
      {/* Architectural editorial pass frame */}
      <div className="pointer-events-none absolute inset-4 sm:inset-7 border border-[#2A2723]/80" />

      {/* Top Pass Header */}
      <div className="relative z-10 flex items-center justify-between text-[11px] tracking-[0.2em] uppercase text-[#9D968B]">
        <button
          type="button"
          onClick={handleToggleSound}
          className="inline-flex items-center gap-2 py-1.5 px-3 border border-[#2A2723] hover:border-[#9BAA7C]/60 text-[#F2EDE4] transition-colors"
          aria-label={soundMuted ? 'Enable atelier sound' : 'Mute atelier sound'}
        >
          {soundMuted ? (
            <VolumeX className="w-3.5 h-3.5 text-[#9D968B]" />
          ) : (
            <Volume2 className={`w-3.5 h-3.5 text-[#9BAA7C] ${awaitingGesture ? 'animate-pulse' : ''}`} />
          )}
          <span>
            {soundMuted
              ? 'Muted'
              : awaitingGesture
              ? 'Tap for Sound'
              : 'Sound On'}
          </span>
        </button>

        <span className="hidden sm:inline font-sans text-[10px] tracking-[0.28em]">
          LAGOS · EDITION 01
        </span>

        <button
          type="button"
          onClick={() => triggerExit('home')}
          className="py-1.5 px-2 text-[#9D968B] hover:text-[#F2EDE4] transition-colors tracking-[0.22em]"
        >
          Skip &rarr;
        </button>
      </div>

      {/* Central DW Monogram & Campaign Typography */}
      <div className="relative z-10 flex flex-col items-center justify-center my-auto text-center max-w-md mx-auto space-y-7">
        {/* DW Monogram */}
        <div className="relative w-24 h-24 sm:w-28 sm:h-28 flex items-center justify-center">
          <svg
            viewBox="0 0 100 100"
            className="w-full h-full"
            aria-hidden="true"
          >
            <circle
              cx="50"
              cy="50"
              r="46"
              fill="none"
              stroke="#4E563E"
              strokeWidth="1.2"
              strokeDasharray="289"
              className="transition-all duration-1000 ease-out"
              style={{
                strokeDashoffset: phase === 'drawing' ? '289' : '0',
                opacity: 0.75
              }}
            />
            <path
              d="M 28 27 L 28 73 L 47 73 C 62 73 70 62 70 50 C 70 38 62 27 47 27 Z"
              fill="none"
              stroke="#F2EDE4"
              strokeWidth="3.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray="200"
              className="transition-all duration-900 ease-out"
              style={{
                strokeDashoffset: phase === 'drawing' ? '200' : '0'
              }}
            />
            <path
              d="M 45 43 L 51 67 L 58 48 L 65 67 L 71 43"
              fill="none"
              stroke="#9BAA7C"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray="150"
              className="transition-all duration-900 ease-out delay-150"
              style={{
                strokeDashoffset: phase === 'drawing' ? '150' : '0'
              }}
            />
          </svg>
        </div>

        {/* Brand Wordmark & Subtitle */}
        <div className="space-y-3">
          <div className="overflow-hidden">
            <h1
              className={`font-serif text-4xl sm:text-5xl font-normal tracking-[0.26em] uppercase text-[#F2EDE4] transition-all duration-700 ease-out ${
                phase === 'drawing' ? 'translate-y-6 opacity-0' : 'translate-y-0 opacity-100'
              }`}
            >
              DIRAN WEARS
            </h1>
          </div>

          <div
            className={`text-[11px] uppercase tracking-[0.32em] text-[#9BAA7C] transition-all duration-700 delay-100 ${
              phase === 'drawing' ? 'opacity-0 translate-y-2' : 'opacity-100 translate-y-0'
            }`}
          >
            Contemporary Tailoring &amp; Streetwear
          </div>
        </div>

        {/* Pass Entry Actions */}
        <div
          className={`w-full max-w-xs space-y-3 pt-2 transition-all duration-500 ${
            phase === 'ready' || phase === 'exiting'
              ? 'opacity-100 translate-y-0'
              : 'opacity-0 translate-y-3 pointer-events-none'
          }`}
        >
          <button
            type="button"
            onClick={() => triggerExit('home')}
            className="w-full py-3.5 px-6 bg-[#F2EDE4] text-[#0E0D0C] hover:bg-white text-xs uppercase tracking-[0.22em] font-semibold transition-all flex items-center justify-between group"
          >
            <span>Enter Storefront</span>
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
          </button>

          <div className="flex items-center justify-center gap-6 pt-1 text-[11px] uppercase tracking-[0.18em] text-[#9D968B]">
            <button
              type="button"
              onClick={() => triggerExit('shop')}
              className="hover:text-[#F2EDE4] transition-colors"
            >
              Collections
            </button>
            <span aria-hidden="true" className="text-[#2A2723]">/</span>
            <button
              type="button"
              onClick={() => triggerExit('look')}
              className="hover:text-[#F2EDE4] transition-colors"
            >
              Shop the Look
            </button>
            <span aria-hidden="true" className="text-[#2A2723]">/</span>
            <button
              type="button"
              onClick={() => triggerExit('custom')}
              className="hover:text-[#F2EDE4] transition-colors"
            >
              Custom Tee
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Pass Metadata */}
      <div className="relative z-10 flex items-center justify-between text-[10px] uppercase tracking-[0.22em] text-[#6E685E]">
        <span>Ikoyi, Lagos</span>
        <span>Atelier Pass · 2026</span>
      </div>
    </div>
  );
};
