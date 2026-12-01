import React from 'react';
import { ArrowRight } from 'lucide-react';
import { HERO_CAMPAIGN_IMG } from '../../data/mockData';

interface WelcomeScreenProps {
  onExplore: () => void;
  onDirectShop: () => void;
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ onExplore, onDirectShop }) => {
  return (
    <div className="min-h-[85vh] grid grid-cols-1 lg:grid-cols-12 bg-[var(--dw-bg)] text-[var(--dw-text)]">
      {/* Left Column: Campaign Photography */}
      <div className="lg:col-span-7 relative min-h-[420px] lg:min-h-[85vh] bg-[#141312] overflow-hidden">
        <img
          src={HERO_CAMPAIGN_IMG}
          alt="Diran Wears editorial tailoring campaign in Lagos"
          className="w-full h-full object-cover object-center"
          loading="eager"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/15 to-transparent lg:hidden" />
        <div className="absolute bottom-6 left-6 text-white lg:hidden">
          <p className="text-[10px] uppercase tracking-[0.24em] text-[#D8E0C8]">
            Lagos Atelier · 2026
          </p>
        </div>
      </div>

      {/* Right Column: Editorial Welcome */}
      <div className="lg:col-span-5 flex flex-col justify-center px-6 sm:px-12 lg:px-16 py-14 lg:py-20">
        <div className="max-w-md space-y-7">
          <div className="text-[11px] uppercase tracking-[0.26em] text-[var(--dw-accent)]">
            Edition 01 · Lagos, Nigeria
          </div>

          <div className="space-y-4">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-serif font-normal tracking-tight leading-[1.04]">
              DIRAN WEARS
            </h1>
            <p className="text-sm text-[var(--dw-text-muted)] leading-relaxed">
              Independent Nigerian menswear and tailored essentials. Unstructured Normandy linen, breathable tropical wools, and hand-lasted leather footwear crafted with quiet precision.
            </p>
          </div>

          <div className="py-4 border-y border-[var(--dw-border)] grid grid-cols-2 gap-4 text-xs">
            <div>
              <span className="block text-[10px] uppercase tracking-[0.2em] text-[var(--dw-text-muted)]">
                Showroom
              </span>
              <span className="mt-1 block font-medium">Ikoyi, Lagos</span>
            </div>
            <div>
              <span className="block text-[10px] uppercase tracking-[0.2em] text-[var(--dw-text-muted)]">
                Currency
              </span>
              <span className="mt-1 block font-medium">Nigerian Naira (₦)</span>
            </div>
          </div>

          <div className="space-y-3 pt-1">
            <button
              type="button"
              onClick={onExplore}
              className="w-full flex items-center justify-between px-6 py-4 bg-[var(--dw-text)] text-[var(--dw-bg)] hover:opacity-90 text-[11px] uppercase tracking-[0.22em] font-semibold transition-opacity group"
            >
              <span>Enter the Storefront</span>
              <ArrowRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
            </button>

            <button
              type="button"
              onClick={onDirectShop}
              className="w-full text-center py-2 text-xs text-[var(--dw-text-muted)] hover:text-[var(--dw-text)] underline underline-offset-4 transition-colors"
            >
              Browse Full Catalog
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
