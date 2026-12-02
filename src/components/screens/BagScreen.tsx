import React from 'react';
import { Trash2, Plus, Minus, ArrowRight, ShoppingBag, ShieldCheck, Truck } from 'lucide-react';
import { CartItem, ScreenId } from '../../types/store';
import { formatNaira } from '../../data/mockData';

interface BagScreenProps {
  items: CartItem[];
  onUpdateQuantity: (cartItemId: string, newQuantity: number) => void;
  onRemoveItem: (cartItemId: string) => void;
  onNavigate: (screen: ScreenId) => void;
}

export const BagScreen: React.FC<BagScreenProps> = ({
  items,
  onUpdateQuantity,
  onRemoveItem,
  onNavigate
}) => {
  const subtotalKobo = items.reduce((acc, item) => acc + item.unitPriceKobo * item.quantity, 0);
  const totalCount = items.reduce((acc, item) => acc + item.quantity, 0);
  const FREE_SHIPPING_THRESHOLD_KOBO = 10000000; // ₦100,000
  const remainingForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD_KOBO - subtotalKobo);
  const shippingProgressPct = Math.min(100, Math.round((subtotalKobo / FREE_SHIPPING_THRESHOLD_KOBO) * 100));

  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 py-10 sm:py-14 space-y-10">
      <div className="space-y-2 border-b border-[var(--dw-border)] pb-6">
        <span className="text-[11px] uppercase tracking-[0.24em] text-[var(--dw-accent)]">
          Shopping Bag
        </span>
        <h1 className="font-serif text-4xl sm:text-5xl text-[var(--dw-text)]">
          Your Selections <span className="tabular-nums text-2xl text-[var(--dw-text-muted)]">({totalCount})</span>
        </h1>
      </div>

      {items.length === 0 ? (
        <div className="py-20 text-center space-y-5 border border-[var(--dw-border)] bg-[var(--dw-surface)] p-8 max-w-xl mx-auto">
          <ShoppingBag className="w-9 h-9 mx-auto text-[var(--dw-text-muted)] stroke-[1.3]" />
          <p className="font-serif italic text-3xl text-[var(--dw-text)]">
            Your shopping bag is empty
          </p>
          <p className="text-xs text-[var(--dw-text-muted)] leading-relaxed max-w-sm mx-auto">
            Explore our unstructured linen tailoring, weather-treated trenches, or personalize a heavyweight jersey tee.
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
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left: Line Items */}
          <div className="lg:col-span-7 space-y-6">
            {/* Free Courier Threshold */}
            <div className="p-4 bg-[var(--dw-surface)] border border-[var(--dw-border)] space-y-2.5">
              <div className="flex items-center justify-between text-xs gap-3">
                <div className="flex items-center gap-2.5 text-[var(--dw-text)]">
                  <Truck className="w-4 h-4 text-[var(--dw-accent)] shrink-0" />
                  <span>
                    {remainingForFreeShipping === 0
                      ? 'Your order qualifies for complimentary express courier across Nigeria.'
                      : `Add ${formatNaira(remainingForFreeShipping)} more for complimentary express courier.`}
                  </span>
                </div>
                <span className="tabular-nums text-[11px] text-[var(--dw-text-muted)] shrink-0">
                  {shippingProgressPct}%
                </span>
              </div>
              <div className="w-full h-1 bg-[var(--dw-surface-subtle)] overflow-hidden">
                <div
                  className="h-full bg-[var(--dw-accent)] transition-all duration-300"
                  style={{ width: `${shippingProgressPct}%` }}
                />
              </div>
            </div>

            <div className="space-y-4">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="p-4 sm:p-5 bg-[var(--dw-surface)] border border-[var(--dw-border)] flex gap-4 sm:gap-5"
                >
                  <div className="w-20 h-26 bg-[var(--dw-surface-subtle)] overflow-hidden shrink-0">
                    <img
                      src={item.productImage}
                      alt={item.productName}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div className="flex-1 min-w-0 flex flex-col justify-between gap-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h2 className="font-serif text-lg sm:text-xl text-[var(--dw-text)] leading-snug">
                          {item.productName}
                        </h2>
                        <div className="text-xs text-[var(--dw-text-muted)] mt-0.5">
                          {item.colorName} · Size {item.size}
                        </div>
                        {item.customization && (
                          <div className="mt-2 px-2.5 py-1.5 bg-[var(--dw-surface-subtle)] border-l-2 border-[var(--dw-accent)] text-[11px] text-[var(--dw-text-muted)] space-y-0.5">
                            <div className="text-[var(--dw-text)] font-medium">
                              Personalized: &ldquo;{item.customization.text}&rdquo;
                            </div>
                            <div className="capitalize">
                              {item.customization.placement.replace('-', ' ')} · {item.customization.fontStyle} · {item.customization.inkColorName}
                            </div>
                          </div>
                        )}
                      </div>
                      <span className="text-sm font-medium tabular-nums text-[var(--dw-text)] shrink-0">
                        {formatNaira(item.unitPriceKobo * item.quantity)}
                      </span>
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-[var(--dw-border)]">
                      <div className="flex items-center border border-[var(--dw-border)]">
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(item.id, item.quantity - 1)}
                          className="p-2 text-[var(--dw-text-muted)] hover:text-[var(--dw-text)] transition-colors"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-3.5 text-xs tabular-nums font-medium text-[var(--dw-text)]">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
                          disabled={item.quantity >= item.maxStock}
                          className="p-2 text-[var(--dw-text-muted)] hover:text-[var(--dw-text)] disabled:opacity-30 transition-colors"
                          aria-label="Increase quantity"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.id)}
                        className="text-xs text-[var(--dw-text-muted)] hover:text-rose-600 transition-colors inline-flex items-center gap-1.5"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Remove</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="p-4 bg-[var(--dw-surface-subtle)] border border-[var(--dw-border)] text-xs text-[var(--dw-text-muted)] leading-relaxed">
              <strong className="text-[var(--dw-text)] font-medium block mb-1">
                Ikoyi Atelier Pickup &amp; Continuity
              </strong>
              Your bag is synced with our store database across visits. Complimentary Ikoyi showroom pickup can be selected during checkout regardless of order total.
            </div>
          </div>

          {/* Right: Summary */}
          <div className="lg:col-span-5 p-6 sm:p-8 bg-[var(--dw-surface)] border border-[var(--dw-border)] space-y-6 lg:sticky lg:top-24">
            <h2 className="font-serif text-2xl text-[var(--dw-text)] pb-4 border-b border-[var(--dw-border)]">
              Order Summary
            </h2>

            <div className="space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-[var(--dw-text-muted)]">Subtotal ({totalCount} {totalCount === 1 ? 'piece' : 'pieces'})</span>
                <span className="tabular-nums font-medium text-[var(--dw-text)]">
                  {formatNaira(subtotalKobo)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[var(--dw-text-muted)]">Ikoyi Atelier Pickup</span>
                <span className="tabular-nums font-medium text-[var(--dw-accent)]">FREE</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[var(--dw-text-muted)]">Lagos Courier</span>
                <span className="tabular-nums text-[var(--dw-text)]">
                  {subtotalKobo >= FREE_SHIPPING_THRESHOLD_KOBO ? 'FREE' : '₦5,000'}
                </span>
              </div>

              <div className="pt-4 border-t border-[var(--dw-border)] flex items-center justify-between">
                <span className="font-serif text-xl text-[var(--dw-text)]">Estimated Total</span>
                <span className="text-2xl font-medium text-[var(--dw-accent)] tabular-nums">
                  {formatNaira(subtotalKobo + (subtotalKobo >= FREE_SHIPPING_THRESHOLD_KOBO ? 0 : 500000))}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('checkout')}
              className="w-full py-4 px-6 bg-[var(--dw-text)] text-[var(--dw-bg)] text-[11px] uppercase tracking-[0.2em] font-semibold hover:opacity-90 transition-opacity flex items-center justify-center gap-2.5"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>

            <div className="flex items-center justify-center gap-2 text-[11px] text-[var(--dw-text-muted)]">
              <ShieldCheck className="w-3.5 h-3.5 text-[var(--dw-accent)]" />
              <span>Demo order workflow — no real card charges</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
