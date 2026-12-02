import React, { useState, useEffect } from 'react';
import { Sun, Moon, Menu, X, ArrowRight } from 'lucide-react';
import { ScreenId, ThemeMode } from '../types/store';

interface HeaderProps {
  currentScreen: ScreenId;
  onNavigate: (screen: ScreenId) => void;
  onSelectCategory?: (category: string) => void;
  cartCount: number;
  savedCount: number;
  onOpenBag: () => void;
  isLoggedIn: boolean;
  userEmail?: string;
  onLogout?: () => void;
  themeMode: ThemeMode;
  onToggleTheme: () => void;
  onReplayIntro: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentScreen,
  onNavigate,
  onSelectCategory,
  cartCount,
  savedCount,
  onOpenBag,
  isLoggedIn,
  userEmail,
  onLogout,
  themeMode,
  onToggleTheme,
  onReplayIntro
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 12);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Lock body scroll while editorial menu drawer is open
  useEffect(() => {
    if (menuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [menuOpen]);

  const handleNav = (screen: ScreenId) => {
    setMenuOpen(false);
    onNavigate(screen);
  };

  const handleCategoryJump = (category: string) => {
    setMenuOpen(false);
    if (onSelectCategory) {
      onSelectCategory(category);
    }
    onNavigate('shop');
  };

  return (
    <>
      {/* Strictly 3 items ONLY: DIRAN WEARS logo, light/dark theme toggle icon, hamburger menu icon */}
      <header
        className={`sticky top-0 z-40 w-full transition-colors duration-300 ${
          scrolled
            ? 'bg-[var(--dw-bg)]/90 backdrop-blur-md border-b border-[var(--dw-border)]'
            : 'bg-[var(--dw-bg)]/95 border-b border-[var(--dw-border)]/70'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-14 sm:h-16 flex items-center justify-between">
          {/* 1. DIRAN WEARS branding/logo */}
          <button
            type="button"
            onClick={() => handleNav('home')}
            className="font-serif text-xl sm:text-2xl tracking-[0.22em] uppercase text-[var(--dw-text)] hover:opacity-75 transition-opacity whitespace-nowrap text-left"
          >
            DIRAN WEARS
          </button>

          {/* 2 & 3. Theme Toggle Icon + Hamburger Menu Icon */}
          <div className="flex items-center gap-1 sm:gap-2">
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={themeMode === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              title={themeMode === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="p-2.5 text-[var(--dw-text)] hover:text-[var(--dw-accent)] transition-colors"
            >
              {themeMode === 'dark' ? (
                <Sun className="w-[18px] h-[18px] stroke-[1.6]" />
              ) : (
                <Moon className="w-[18px] h-[18px] stroke-[1.6]" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={menuOpen}
              className="p-2.5 text-[var(--dw-text)] hover:text-[var(--dw-accent)] transition-colors"
            >
              <Menu className="w-5 h-5 stroke-[1.6]" />
            </button>
          </div>
        </div>
      </header>

      {/* Editorial Navigation Drawer (Desktop & Mobile) */}
      {menuOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Store Navigation"
          className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-[2px] transition-opacity"
          onClick={() => setMenuOpen(false)}
        >
          <div
            className="w-full max-w-md bg-[var(--dw-bg)] text-[var(--dw-text)] h-full border-l border-[var(--dw-border)] flex flex-col justify-between shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Drawer Header */}
            <div className="px-6 sm:px-8 h-16 border-b border-[var(--dw-border)] flex items-center justify-between">
              <span className="font-serif text-lg tracking-[0.22em] uppercase">
                DIRAN WEARS
              </span>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label="Close navigation menu"
                className="p-2 text-[var(--dw-text-muted)] hover:text-[var(--dw-text)] transition-colors"
              >
                <X className="w-5 h-5 stroke-[1.6]" />
              </button>
            </div>

            {/* Organized Navigation Links */}
            <div className="flex-1 overflow-y-auto px-6 sm:px-8 py-8 space-y-10">
              {/* Primary Destinations */}
              <nav aria-label="Main Menu" className="space-y-4">
                <div className="text-[11px] uppercase tracking-[0.22em] text-[var(--dw-text-muted)]">
                  Explore
                </div>
                <ul className="space-y-3">
                  {[
                    { id: 'home' as ScreenId, label: 'Home' },
                    { id: 'shop' as ScreenId, label: 'Shop All' },
                    { id: 'look' as ScreenId, label: 'Shop the Look' },
                    { id: 'custom' as ScreenId, label: 'Custom Tee Studio' }
                  ].map((item) => (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => handleNav(item.id)}
                        className={`w-full flex items-center justify-between py-1 font-serif text-2xl sm:text-3xl transition-colors text-left ${
                          currentScreen === item.id
                            ? 'text-[var(--dw-accent)] italic'
                            : 'text-[var(--dw-text)] hover:text-[var(--dw-accent)]'
                        }`}
                      >
                        <span>{item.label}</span>
                        <ArrowRight className="w-4 h-4 opacity-40" />
                      </button>
                    </li>
                  ))}
                </ul>
              </nav>

              {/* Collections */}
              <div className="space-y-3 pt-6 border-t border-[var(--dw-border)]">
                <div className="text-[11px] uppercase tracking-[0.22em] text-[var(--dw-text-muted)]">
                  Collections
                </div>
                <div className="grid grid-cols-2 gap-y-2.5 gap-x-4 text-sm">
                  {['Tailoring', 'Outerwear', 'Footwear', 'Essentials', 'Accessories'].map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => handleCategoryJump(cat)}
                      className="text-left text-[var(--dw-text)] hover:text-[var(--dw-accent)] transition-colors"
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              {/* Client Wardrobe & Bag */}
              <div className="space-y-3 pt-6 border-t border-[var(--dw-border)]">
                <div className="text-[11px] uppercase tracking-[0.22em] text-[var(--dw-text-muted)]">
                  Client Wardrobe
                </div>
                <div className="space-y-3 text-sm">
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onOpenBag();
                    }}
                    className="w-full flex items-center justify-between py-1 text-[var(--dw-text)] hover:text-[var(--dw-accent)] transition-colors"
                  >
                    <span>Shopping Bag</span>
                    <span className="tabular-nums text-xs text-[var(--dw-text-muted)]">
                      {cartCount} {cartCount === 1 ? 'item' : 'items'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleNav('saved')}
                    className="w-full flex items-center justify-between py-1 text-[var(--dw-text)] hover:text-[var(--dw-accent)] transition-colors"
                  >
                    <span>Saved Pieces</span>
                    <span className="tabular-nums text-xs text-[var(--dw-text-muted)]">
                      {savedCount}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleNav(isLoggedIn ? 'orders' : 'login')}
                    className="w-full flex items-center justify-between py-1 text-[var(--dw-text)] hover:text-[var(--dw-accent)] transition-colors"
                  >
                    <span>{isLoggedIn ? 'Order History' : 'Sign In / Register'}</span>
                    <ArrowRight className="w-3.5 h-3.5 opacity-40" />
                  </button>

                  {isLoggedIn && onLogout && (
                    <div className="pt-2 flex items-center justify-between text-xs text-[var(--dw-text-muted)]">
                      <span className="truncate max-w-[200px]">{userEmail}</span>
                      <button
                        type="button"
                        onClick={() => {
                          setMenuOpen(false);
                          onLogout();
                        }}
                        className="text-[var(--dw-text)] hover:text-rose-600 underline underline-offset-4 transition-colors"
                      >
                        Sign Out
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Campaign Intro Replay */}
              <div className="pt-6 border-t border-[var(--dw-border)] flex items-center justify-between text-xs text-[var(--dw-text-muted)]">
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onReplayIntro();
                  }}
                  className="hover:text-[var(--dw-text)] underline underline-offset-4 transition-colors"
                >
                  Replay Campaign Intro
                </button>
                <span>Ikoyi, Lagos</span>
              </div>
            </div>

            {/* Drawer Footer */}
            <div className="px-6 sm:px-8 py-4 border-t border-[var(--dw-border)] bg-[var(--dw-surface-subtle)] text-xs text-[var(--dw-text-muted)] flex items-center justify-between">
              <span>Atelier Showroom</span>
              <span>concierge@diranwears.com</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
