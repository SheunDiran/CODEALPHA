import React, { useState } from 'react';
import { Heart, Trash2, ShoppingBag, ArrowRight, AlertCircle } from 'lucide-react';
import { Product, ScreenId } from '../../types/store';
import { formatNaira } from '../../data/mockData';

interface SavedItemsScreenProps {
  products: Product[];
  savedProductIds: string[];
  onRemoveSave: (productId: string) => Promise<void> | void;
  onMoveToBag: (product: Product) => Promise<void> | void;
  onNavigate: (screen: ScreenId) => void;
  onSelectProduct: (product: Product) => void;
}

export const SavedItemsScreen: React.FC<SavedItemsScreenProps> = ({
  products,
  savedProductIds,
  onRemoveSave,
  onMoveToBag,
  onNavigate,
  onSelectProduct
}) => {
  const [actionError, setActionError] = useState('');
  const savedProducts = products.filter((p) => savedProductIds.includes(p.id));

  const handleMove = async (product: Product) => {
    setActionError('');
    try {
      await onMoveToBag(product);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to move item to bag.');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 py-10 sm:py-14 space-y-10">
      <div className="space-y-2 border-b border-[var(--dw-border)] pb-6">
        <span className="text-[11px] uppercase tracking-[0.24em] text-[var(--dw-accent)]">
          Personal Wardrobe
        </span>
        <h1 className="font-serif text-4xl sm:text-5xl text-[var(--dw-text)]">
          Saved Pieces <span className="tabular-nums text-2xl text-[var(--dw-text-muted)]">({savedProducts.length})</span>
        </h1>
        <p className="text-xs text-[var(--dw-text-muted)]">
          Pieces saved to your wardrobe and synced with your store session.
        </p>
      </div>

      {actionError && (
        <div className="p-3.5 bg-rose-50 dark:bg-rose-950/50 border border-rose-300 dark:border-rose-900 text-rose-800 dark:text-rose-200 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          <span>{actionError}</span>
        </div>
      )}

      {savedProducts.length === 0 ? (
        <div className="py-20 text-center space-y-5 border border-[var(--dw-border)] bg-[var(--dw-surface)] p-8 max-w-xl mx-auto">
          <Heart className="w-9 h-9 mx-auto text-[var(--dw-text-muted)] stroke-[1.3]" />
          <p className="font-serif italic text-3xl text-[var(--dw-text)]">
            Your saved wardrobe is empty
          </p>
          <p className="text-xs text-[var(--dw-text-muted)] leading-relaxed max-w-sm mx-auto">
            Tap the heart icon on any piece while browsing to keep tailoring, footwear, or essentials within easy reach.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('shop')}
            className="px-6 py-3.5 bg-[var(--dw-text)] text-[var(--dw-bg)] text-[11px] uppercase tracking-[0.2em] font-semibold inline-flex items-center gap-2 hover:opacity-90"
          >
            <span>Explore Collection</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-10">
          {savedProducts.map((product) => (
            <div
              key={product.id}
              className="flex flex-col bg-[var(--dw-surface)] border border-[var(--dw-border)]"
            >
              <div
                onClick={() => onSelectProduct(product)}
                className="relative aspect-[3/4] bg-[var(--dw-surface-subtle)] overflow-hidden cursor-pointer"
              >
                <img
                  src={product.images[0]?.url}
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onRemoveSave(product.id);
                  }}
                  className="absolute top-3 right-3 w-10 h-10 flex items-center justify-center bg-[var(--dw-bg)]/85 text-[var(--dw-text)] hover:text-rose-600 transition-colors"
                  aria-label="Remove from saved"
                >
                  <Trash2 className="w-4 h-4 stroke-[1.6]" />
                </button>
              </div>

              <div className="p-5 flex flex-col justify-between flex-1 space-y-4">
                <div>
                  <span className="text-[10px] uppercase tracking-[0.2em] text-[var(--dw-text-muted)]">
                    {product.category}
                  </span>
                  <h2
                    onClick={() => onSelectProduct(product)}
                    className="font-serif text-xl text-[var(--dw-text)] cursor-pointer hover:text-[var(--dw-accent)] transition-colors mt-1 truncate"
                  >
                    {product.name}
                  </h2>
                  <div className="text-sm font-medium text-[var(--dw-text)] tabular-nums mt-1">
                    {formatNaira(product.basePriceKobo)}
                  </div>
                </div>

                <div className="pt-3 border-t border-[var(--dw-border)] flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => void handleMove(product)}
                    className="flex-1 py-3 px-4 bg-[var(--dw-text)] text-[var(--dw-bg)] text-[11px] uppercase tracking-[0.18em] font-semibold hover:opacity-90 flex items-center justify-center gap-2 transition-opacity"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" />
                    <span>Move to Bag</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
