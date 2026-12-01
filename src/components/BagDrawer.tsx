import React from 'react';
import { X, Trash2, Plus, Minus, ArrowRight, ShoppingBag } from 'lucide-react';
import { CartItem, ScreenId } from '../types/store';
import { formatNaira } from '../data/mockData';

interface BagDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  onUpdateQuantity: (cartItemId: string, newQuantity: number) => void;
  onRemoveItem: (cartItemId: string) => void;
  onNavigate: (screen: ScreenId) => void;
}

export const BagDrawer: React.FC<BagDrawerProps> = ({
  isOpen,
  onClose,
  items,
  onUpdateQuantity,
  onRemoveItem,
  onNavigate
}) => {
  if (!isOpen) return null;

  const subtotalKobo = items.reduce((acc, item) => acc + item.unitPriceKobo * item.quantity, 0);
  const totalCount = items.reduce((acc, item) => acc + item.quantity, 0);

  const handleCheckout = () => {
    onClose();
    onNavigate('checkout');
  };

  const handleViewBag = () => {
    onClose();
    onNavigate('bag');
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Bag"
      className="fixed inset-0 z-50 flex justify-end bg-black/55 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-[var(--dw-bg)] text-[var(--dw-text)] h-full shadow-2xl flex flex-col justify-between border-l border-[var(--dw-border)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div className="px-6 h-16 border-b border-[var(--dw-border)] flex items-center justify-between bg-[var(--dw-surface)]">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-4 h-4 text-[var(--dw-accent)] stroke-[1.6]" />
            <h2 className="font-serif text-xl text-[var(--dw-text)]">
              Shopping Bag <span className="tabular-nums text-base text-[var(--dw-text-muted)]">({totalCount})</span>
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-[var(--dw-text-muted)] hover:text-[var(--dw-text)] transition-colors"
            aria-label="Close bag drawer"
          >
            <X className="w-5 h-5 stroke-[1.6]" />
          </button>
        </div>

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {items.length === 0 ? (
            <div className="py-20 text-center space-y-4">
              <p className="font-serif italic text-2xl text-[var(--dw-text-muted)]">
                Your bag is currently empty
              </p>
              <p className="text-xs text-[var(--dw-text-muted)] max-w-xs mx-auto leading-relaxed">
                Explore our Normandy linen tailoring, curated ensembles, or design a personalized heavyweight tee.
              </p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onNavigate('shop');
                }}
                className="px-6 py-3 bg-[var(--dw-text)] text-[var(--dw-bg)] text-[11px] uppercase tracking-[0.2em] font-semibold hover:opacity-90 transition-opacity"
              >
                Explore Collection
              </button>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.id}
                className="p-3.5 bg-[var(--dw-surface)] border border-[var(--dw-border)] flex gap-3.5 text-xs"
              >
                <div className="w-16 h-20 bg-[var(--dw-surface-subtle)] overflow-hidden shrink-0">
                  <img
                    src={item.productImage}
                    alt={item.productName}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="flex-1 min-w-0 flex flex-col justify-between gap-2">
                  <div>
                    <h3 className="font-serif text-base leading-snug text-[var(--dw-text)] truncate">
                      {item.productName}
                    </h3>
                    <div className="text-[11px] text-[var(--dw-text-muted)] mt-0.5">
                      {item.colorName} · Size {item.size}
                    </div>
                    {item.customization && (
                      <div className="mt-1.5 px-2 py-1 bg-[var(--dw-surface-subtle)] border-l-2 border-[var(--dw-accent)] text-[11px] text-[var(--dw-text-muted)] space-y-0.5">
                        <div className="text-[var(--dw-text)] font-medium truncate">
                          Custom: &ldquo;{item.customization.text}&rdquo;
                        </div>
                        <div className="capitalize">
                          {item.customization.placement.replace('-', ' ')} · {item.customization.fontStyle} · {item.customization.inkColorName}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <span className="font-medium tabular-nums text-[var(--dw-text)]">
                      {formatNaira(item.unitPriceKobo * item.quantity)}
                    </span>

                    <div className="flex items-center gap-3">
                      <div className="flex items-center border border-[var(--dw-border)]">
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(item.id, item.quantity - 1)}
                          className="px-2 py-1 text-[var(--dw-text-muted)] hover:text-[var(--dw-text)] transition-colors"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="px-2 tabular-nums text-[11px] font-medium">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
                          disabled={item.quantity >= item.maxStock}
                          className="px-2 py-1 text-[var(--dw-text-muted)] hover:text-[var(--dw-text)] disabled:opacity-30 transition-colors"
                          aria-label="Increase quantity"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.id)}
                        className="p-1 text-[var(--dw-text-muted)] hover:text-rose-600 transition-colors"
                        aria-label={`Remove ${item.productName}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Drawer Footer */}
        {items.length > 0 && (
          <div className="p-6 bg-[var(--dw-surface)] border-t border-[var(--dw-border)] space-y-4">
            <div className="flex items-center justify-between text-xs">
              <span className="uppercase tracking-[0.18em] text-[var(--dw-text-muted)]">Subtotal</span>
              <span className="text-lg font-medium tabular-nums text-[var(--dw-text)]">
                {formatNaira(subtotalKobo)}
              </span>
            </div>

            <div className="space-y-2">
              <button
                type="button"
                onClick={handleCheckout}
                className="w-full py-3.5 px-5 bg-[var(--dw-text)] text-[var(--dw-bg)] text-[11px] uppercase tracking-[0.2em] font-semibold hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={handleViewBag}
                className="w-full py-2 text-xs text-[var(--dw-text-muted)] hover:text-[var(--dw-text)] underline underline-offset-4 transition-colors text-center"
              >
                View Full Bag &amp; Delivery Options
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
