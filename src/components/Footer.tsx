import React from 'react';
import { ScreenId } from '../types/store';

interface FooterProps {
  onNavigate: (screen: ScreenId) => void;
  onSelectCategory?: (category: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate, onSelectCategory }) => {
  const handleCategory = (cat: string) => {
    if (onSelectCategory) onSelectCategory(cat);
    onNavigate('shop');
  };

  return (
    <footer className="border-t border-[var(--dw-border)] bg-[var(--dw-surface-subtle)] text-[var(--dw-text)] transition-colors mt-24 pb-20 md:pb-0">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-14 sm:py-20">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 md:gap-8">
          {/* Brand Column */}
          <div className="md:col-span-5 space-y-4">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="font-serif text-2xl tracking-[0.22em] uppercase text-[var(--dw-text)] block text-left"
            >
              DIRAN WEARS
            </button>
            <p className="text-xs sm:text-sm text-[var(--dw-text-muted)] max-w-sm leading-relaxed">
              An independent Lagos clothing label designing unstructured linen tailoring, weather-treated outerwear, heavyweight cotton essentials, and handmade leather goods.
            </p>
            <div className="pt-2 text-xs text-[var(--dw-text-muted)] space-y-1">
              <p>Atelier Showroom: 14 Alexander Avenue, Ikoyi, Lagos</p>
              <p>Studio Hours: Tue – Sat, 10:00 – 18:00 WAT</p>
            </div>
          </div>

          {/* Shop Navigation */}
          <div className="md:col-span-2 space-y-3">
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--dw-text-muted)]">
              Shop
            </h2>
            <ul className="space-y-2.5 text-xs">
              <li>
                <button
                  type="button"
                  onClick={() => handleCategory('All')}
                  className="hover:text-[var(--dw-accent)] transition-colors"
                >
                  All Pieces
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleCategory('Tailoring')}
                  className="hover:text-[var(--dw-accent)] transition-colors"
                >
                  Tailoring
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('look')}
                  className="hover:text-[var(--dw-accent)] transition-colors"
                >
                  Shop the Look
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('custom')}
                  className="hover:text-[var(--dw-accent)] transition-colors"
                >
                  Custom Tee Studio
                </button>
              </li>
            </ul>
          </div>

          {/* Delivery & Client Care */}
          <div className="md:col-span-3 space-y-3">
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--dw-text-muted)]">
              Delivery &amp; Care
            </h2>
            <ul className="space-y-2.5 text-xs text-[var(--dw-text-muted)]">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('orders')}
                  className="text-[var(--dw-text)] hover:text-[var(--dw-accent)] transition-colors"
                >
                  Order History &amp; Tracking
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('saved')}
                  className="text-[var(--dw-text)] hover:text-[var(--dw-accent)] transition-colors"
                >
                  Saved Wardrobe
                </button>
              </li>
              <li>Ikoyi Studio Pickup: Complimentary</li>
              <li>Lagos Courier (1–2 days) · Nationwide Air Cargo</li>
              <li>14-day unworn exchange policy (excluding custom tees)</li>
            </ul>
          </div>

          {/* Contact & Social */}
          <div className="md:col-span-2 space-y-3">
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--dw-text-muted)]">
              Contact
            </h2>
            <ul className="space-y-2.5 text-xs text-[var(--dw-text-muted)]">
              <li>
                <a
                  href="mailto:concierge@diranwears.com"
                  className="text-[var(--dw-text)] hover:text-[var(--dw-accent)] transition-colors"
                >
                  concierge@diranwears.com
                </a>
              </li>
              <li>+234 803 456 7890</li>
              <li>Instagram: @diranwears</li>
              <li>X / Journal: @diranwears</li>
            </ul>
          </div>
        </div>

        {/* Bottom Copyright */}
        <div className="mt-14 pt-6 border-t border-[var(--dw-border)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-[11px] text-[var(--dw-text-muted)]">
          <p>&copy; 2026 DIRAN WEARS. Designed in Lagos. Prices in Nigerian Naira (₦).</p>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => onNavigate('login')}
              className="hover:text-[var(--dw-text)] transition-colors"
            >
              Client Account
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => onNavigate('bag')}
              className="hover:text-[var(--dw-text)] transition-colors"
            >
              Shopping Bag
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
