import React from 'react';
import { Home, Search, LayoutGrid, Heart, ShoppingBag } from 'lucide-react';
import { ScreenId } from '../types/store';

interface MobileBottomNavProps {
  currentScreen: ScreenId;
  onNavigate: (screen: ScreenId) => void;
  onOpenSearch: () => void;
  onOpenBag: () => void;
  cartCount: number;
  savedCount: number;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  currentScreen,
  onNavigate,
  onOpenSearch,
  onOpenBag,
  cartCount,
  savedCount
}) => {
  const isHome = currentScreen === 'home' || currentScreen === 'welcome';
  const isShop = currentScreen === 'shop' || currentScreen === 'pdp' || currentScreen === 'look' || currentScreen === 'custom';
  const isSaved = currentScreen === 'saved';
  const isBag = currentScreen === 'bag' || currentScreen === 'checkout';

  return (
    <nav
      aria-label="Mobile Navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[var(--dw-bg)]/95 backdrop-blur-md border-t border-[var(--dw-border)] pb-[env(safe-area-inset-bottom)]"
    >
      <div className="grid grid-cols-5 h-14 items-center">
        {/* Home */}
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className={`flex flex-col items-center justify-center gap-1 h-full transition-colors ${
            isHome ? 'text-[var(--dw-text)]' : 'text-[var(--dw-text-muted)]'
          }`}
          aria-label="Home"
        >
          <Home className={`w-[18px] h-[18px] ${isHome ? 'stroke-[2]' : 'stroke-[1.5]'}`} />
          <span className="text-[10px] tracking-wider uppercase font-medium">Home</span>
        </button>

        {/* Shop / Collections */}
        <button
          type="button"
          onClick={() => onNavigate('shop')}
          className={`flex flex-col items-center justify-center gap-1 h-full transition-colors ${
            isShop ? 'text-[var(--dw-text)]' : 'text-[var(--dw-text-muted)]'
          }`}
          aria-label="Shop Collections"
        >
          <LayoutGrid className={`w-[18px] h-[18px] ${isShop ? 'stroke-[2]' : 'stroke-[1.5]'}`} />
          <span className="text-[10px] tracking-wider uppercase font-medium">Shop</span>
        </button>

        {/* Search */}
        <button
          type="button"
          onClick={onOpenSearch}
          className="flex flex-col items-center justify-center gap-1 h-full text-[var(--dw-text-muted)] hover:text-[var(--dw-text)] transition-colors"
          aria-label="Search Catalog"
        >
          <Search className="w-[18px] h-[18px] stroke-[1.5]" />
          <span className="text-[10px] tracking-wider uppercase font-medium">Search</span>
        </button>

        {/* Saved */}
        <button
          type="button"
          onClick={() => onNavigate('saved')}
          className={`relative flex flex-col items-center justify-center gap-1 h-full transition-colors ${
            isSaved ? 'text-[var(--dw-text)]' : 'text-[var(--dw-text-muted)]'
          }`}
          aria-label={`Saved pieces (${savedCount})`}
        >
          <div className="relative">
            <Heart className={`w-[18px] h-[18px] ${isSaved ? 'stroke-[2] fill-current' : 'stroke-[1.5]'}`} />
            {savedCount > 0 && (
              <span className="absolute -top-1 -right-1.5 w-1.5 h-1.5 rounded-full bg-[var(--dw-accent)]" />
            )}
          </div>
          <span className="text-[10px] tracking-wider uppercase font-medium">Saved</span>
        </button>

        {/* Shopping Bag */}
        <button
          type="button"
          onClick={onOpenBag}
          className={`relative flex flex-col items-center justify-center gap-1 h-full transition-colors ${
            isBag ? 'text-[var(--dw-text)]' : 'text-[var(--dw-text-muted)]'
          }`}
          aria-label={`Shopping bag (${cartCount} items)`}
        >
          <div className="relative">
            <ShoppingBag className={`w-[18px] h-[18px] ${isBag ? 'stroke-[2]' : 'stroke-[1.5]'}`} />
            {cartCount > 0 && (
              <span className="absolute -top-1.5 -right-2 min-w-[16px] h-[16px] px-1 rounded-full bg-[var(--dw-accent)] text-[var(--dw-accent-ink)] text-[9px] font-semibold tabular-nums flex items-center justify-center">
                {cartCount}
              </span>
            )}
          </div>
          <span className="text-[10px] tracking-wider uppercase font-medium">Bag</span>
        </button>
      </div>
    </nav>
  );
};
