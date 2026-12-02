import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  Heart,
  Check,
  Ruler,
  ChevronDown,
  ChevronUp,
  Sparkles,
  AlertCircle,
  Plus,
  Minus,
  Scissors
} from 'lucide-react';
import { Product, ProductVariant } from '../../types/store';
import { formatNaira } from '../../data/mockData';

interface ProductDetailScreenProps {
  product: Product;
  onBack: () => void;
  onAddToCart: (variant: ProductVariant, product: Product, quantity?: number) => Promise<void> | void;
  isSaved: boolean;
  onToggleSave: (productId: string) => void;
  onNavigateToLook: () => void;
  onNavigateToCustomStudio: () => void;
}

export const ProductDetailScreen: React.FC<ProductDetailScreenProps> = ({
  product,
  onBack,
  onAddToCart,
  isSaved,
  onToggleSave,
  onNavigateToLook,
  onNavigateToCustomStudio
}) => {
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [selectedVariantId, setSelectedVariantId] = useState(product.variants[0]?.id);
  const [quantity, setQuantity] = useState(1);
  const [fitGuideOpen, setFitGuideOpen] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(true);
  const [deliveryOpen, setDeliveryOpen] = useState(false);
  const [addedToast, setAddedToast] = useState(false);
  const [cartError, setCartError] = useState('');

  // Reset selections when navigating to a different product
  useEffect(() => {
    setSelectedImageIndex(0);
    const firstInStock = product.variants.find((v) => v.stock > 0) || product.variants[0];
    setSelectedVariantId(firstInStock?.id);
    setQuantity(1);
    setAddedToast(false);
    setCartError('');
  }, [product.id]);

  const selectedVariant =
    product.variants.find((v) => v.id === selectedVariantId) || product.variants[0];
  const effectiveStock = selectedVariant?.stock ?? 0;
  const isOutOfStock = effectiveStock <= 0;

  useEffect(() => {
    if (effectiveStock > 0 && quantity > effectiveStock) {
      setQuantity(effectiveStock);
    } else if (effectiveStock > 0 && quantity < 1) {
      setQuantity(1);
    }
  }, [effectiveStock, quantity]);

  const uniqueColors = Array.from(new Set(product.variants.map((v) => v.colorName)));
  const uniqueSizes = Array.from(new Set(product.variants.map((v) => v.size)));

  const handleColorSelect = (colorName: string) => {
    const matchingVariant =
      product.variants.find((v) => v.colorName === colorName && v.size === selectedVariant?.size) ||
      product.variants.find((v) => v.colorName === colorName);
    if (matchingVariant) setSelectedVariantId(matchingVariant.id);
  };

  const handleSizeSelect = (size: string) => {
    const matchingVariant =
      product.variants.find((v) => v.size === size && v.colorName === selectedVariant?.colorName) ||
      product.variants.find((v) => v.size === size);
    if (matchingVariant) setSelectedVariantId(matchingVariant.id);
  };

  const handleAdd = async () => {
    if (isOutOfStock || !selectedVariant) return;
    setCartError('');
    try {
      await onAddToCart(selectedVariant, product, quantity);
      setAddedToast(true);
      setTimeout(() => setAddedToast(false), 2800);
    } catch (err) {
      setCartError(err instanceof Error ? err.message : 'Unable to add item to bag.');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 py-8 sm:py-12 space-y-8">
      {/* Breadcrumb & Back */}
      <div className="flex items-center justify-between text-xs text-[var(--dw-text-muted)]">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 hover:text-[var(--dw-text)] transition-colors py-1"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Collection</span>
        </button>
        <div className="hidden sm:flex items-center gap-2 text-[11px] uppercase tracking-[0.16em]">
          <span>{product.category}</span>
          <span>/</span>
          <span className="text-[var(--dw-text)]">{product.name}</span>
        </div>
      </div>

      {/* Main Split Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
        {/* Left: Editorial Gallery */}
        <div className="lg:col-span-7 space-y-4">
          <div className="relative aspect-[3/4] bg-[var(--dw-surface-subtle)] border border-[var(--dw-border)] overflow-hidden">
            <img
              src={product.images[selectedImageIndex]?.url || product.images[0]?.url}
              alt={product.images[selectedImageIndex]?.alt || product.name}
              className="w-full h-full object-cover object-center"
              loading="eager"
            />
            <button
              type="button"
              onClick={() => onToggleSave(product.id)}
              aria-label={isSaved ? 'Remove from saved' : 'Save piece'}
              className={`absolute top-4 right-4 w-11 h-11 flex items-center justify-center transition-colors ${
                isSaved
                  ? 'bg-[var(--dw-accent)] text-[var(--dw-accent-ink)]'
                  : 'bg-[var(--dw-bg)]/85 text-[var(--dw-text)] hover:bg-[var(--dw-bg)]'
              }`}
            >
              <Heart className={`w-4 h-4 ${isSaved ? 'fill-current' : 'stroke-[1.6]'}`} />
            </button>
          </div>

          {product.images.length > 1 && (
            <div className="flex items-center gap-3 overflow-x-auto pb-1">
              {product.images.map((img, idx) => (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => setSelectedImageIndex(idx)}
                  className={`relative w-20 aspect-[3/4] border shrink-0 overflow-hidden transition-opacity ${
                    selectedImageIndex === idx
                      ? 'border-[var(--dw-text)] opacity-100'
                      : 'border-[var(--dw-border)] opacity-60 hover:opacity-100'
                  }`}
                >
                  <img src={img.url} alt={img.alt} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Purchase & Specification Module */}
        <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-7">
          {/* Header & Price */}
          <div className="space-y-2">
            <span className="text-[11px] uppercase tracking-[0.22em] text-[var(--dw-accent)]">
              {product.category}
            </span>
            <h1 className="font-serif text-3xl sm:text-4xl text-[var(--dw-text)] leading-[1.08]">
              {product.name}
            </h1>
            <p className="text-xs sm:text-sm text-[var(--dw-text-muted)] leading-relaxed">
              {product.subtitle}
            </p>
            <div className="pt-2 text-2xl font-medium tabular-nums text-[var(--dw-text)]">
              {formatNaira(selectedVariant?.priceKobo ?? product.basePriceKobo)}
            </div>
          </div>

          {/* Colorway Selector */}
          <div className="space-y-3 pt-5 border-t border-[var(--dw-border)]">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[var(--dw-text-muted)]">
                Tone: <strong className="text-[var(--dw-text)] font-medium">{selectedVariant?.colorName}</strong>
              </span>
              <span className="text-[11px] text-[var(--dw-text-muted)]">
                {uniqueColors.length} {uniqueColors.length === 1 ? 'Option' : 'Options'}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              {uniqueColors.map((color) => {
                const sampleVariant = product.variants.find((v) => v.colorName === color);
                const isSelected = selectedVariant?.colorName === color;
                return (
                  <button
                    key={color}
                    type="button"
                    onClick={() => handleColorSelect(color)}
                    className={`flex items-center gap-2 px-3.5 py-2 text-xs border transition-colors ${
                      isSelected
                        ? 'border-[var(--dw-text)] bg-[var(--dw-surface)] font-medium text-[var(--dw-text)]'
                        : 'border-[var(--dw-border)] text-[var(--dw-text-muted)] hover:border-[var(--dw-text)]'
                    }`}
                  >
                    <span
                      className="w-3 h-3 rounded-full border border-black/15 shrink-0"
                      style={{ backgroundColor: sampleVariant?.colorHex || '#ccc' }}
                    />
                    <span>{color}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Size Selector */}
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[var(--dw-text-muted)]">Select Size</span>
              <button
                type="button"
                onClick={() => setFitGuideOpen(!fitGuideOpen)}
                className="inline-flex items-center gap-1.5 text-[var(--dw-accent)] hover:underline"
              >
                <Ruler className="w-3.5 h-3.5" />
                <span>Size &amp; Fit Guide</span>
              </button>
            </div>

            <div className="grid grid-cols-4 gap-2">
              {uniqueSizes.map((size) => {
                const variant = product.variants.find(
                  (v) => v.size === size && v.colorName === selectedVariant?.colorName
                );
                const stock = variant?.stock ?? 0;
                const isSelected = selectedVariant?.size === size;
                const isUnavailable = !variant || stock <= 0;

                return (
                  <button
                    key={size}
                    type="button"
                    onClick={() => handleSizeSelect(size)}
                    className={`min-h-[44px] py-2.5 px-2 text-xs border transition-colors flex flex-col items-center justify-center ${
                      isSelected
                        ? isUnavailable
                          ? 'border-rose-700 bg-rose-50 dark:bg-rose-950/30 text-rose-800 dark:text-rose-200 line-through'
                          : 'border-[var(--dw-text)] bg-[var(--dw-text)] text-[var(--dw-bg)] font-semibold'
                        : isUnavailable
                        ? 'border-[var(--dw-border)] text-[var(--dw-text-muted)]/60 line-through bg-[var(--dw-surface-subtle)]/50'
                        : 'border-[var(--dw-border)] text-[var(--dw-text)] hover:border-[var(--dw-text)]'
                    }`}
                  >
                    <span className="tabular-nums">{size}</span>
                    {variant && stock > 0 && stock <= 2 && (
                      <span className="text-[9px] opacity-80 mt-0.5 tabular-nums">
                        {stock} left
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="text-xs pt-1">
              {isOutOfStock ? (
                <div className="flex items-center gap-2 text-rose-700 dark:text-rose-400">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>Currently out of stock in {selectedVariant?.colorName} ({selectedVariant?.size}). Select another size or tone.</span>
                </div>
              ) : effectiveStock <= 2 ? (
                <span className="text-amber-700 dark:text-amber-400">
                  Low atelier stock: {effectiveStock} {effectiveStock === 1 ? 'unit' : 'units'} remaining.
                </span>
              ) : (
                <span className="text-[var(--dw-accent)]">
                  In stock · Dispatches within 24 hours from Ikoyi
                </span>
              )}
            </div>
          </div>

          {/* Fit Guide */}
          {fitGuideOpen && (
            <div className="p-4 bg-[var(--dw-surface)] border border-[var(--dw-border)] text-xs space-y-2.5">
              <div className="font-semibold text-[var(--dw-text)]">
                Lagos Atelier Fit Notes
              </div>
              <p className="text-[var(--dw-text-muted)] leading-relaxed">
                Cut with an effortless architectural drape suited to humid coastal climates. Take your true size for a relaxed tailored line, or size down one size for a closer silhouette.
              </p>
              <div className="grid grid-cols-3 gap-2 pt-1 text-[11px] text-[var(--dw-text-muted)] tabular-nums">
                <div>Model: 186 cm</div>
                <div>Chest: 96 cm</div>
                <div>Wearing: M</div>
              </div>
            </div>
          )}

          {/* Quantity + Add to Bag */}
          <div className="space-y-3 pt-2">
            <div className="flex items-stretch gap-3">
              {!isOutOfStock && (
                <div className="flex items-center border border-[var(--dw-border)] bg-[var(--dw-surface)]">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="px-3.5 h-full text-[var(--dw-text-muted)] hover:text-[var(--dw-text)] transition-colors"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="px-3 text-xs font-medium tabular-nums">{quantity}</span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(effectiveStock, q + 1))}
                    disabled={quantity >= effectiveStock}
                    className="px-3.5 h-full text-[var(--dw-text-muted)] hover:text-[var(--dw-text)] disabled:opacity-30 transition-colors"
                    aria-label="Increase quantity"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              <button
                type="button"
                onClick={handleAdd}
                disabled={isOutOfStock}
                className={`flex-1 py-4 px-6 text-[11px] uppercase tracking-[0.2em] font-semibold transition-opacity flex items-center justify-center gap-2.5 ${
                  isOutOfStock
                    ? 'bg-[var(--dw-surface-subtle)] text-[var(--dw-text-muted)] cursor-not-allowed border border-[var(--dw-border)]'
                    : 'bg-[var(--dw-text)] text-[var(--dw-bg)] hover:opacity-90'
                }`}
              >
                <span>{isOutOfStock ? 'Variant Sold Out' : 'Add to Bag'}</span>
                {!isOutOfStock && (
                  <>
                    <span>·</span>
                    <span className="tabular-nums">
                      {formatNaira((selectedVariant?.priceKobo ?? product.basePriceKobo) * quantity)}
                    </span>
                  </>
                )}
              </button>
            </div>

            {addedToast && (
              <div className="p-3.5 bg-[var(--dw-surface)] border-l-2 border-[var(--dw-accent)] text-xs flex items-center gap-2 text-[var(--dw-text)]">
                <Check className="w-4 h-4 text-[var(--dw-accent)] shrink-0" />
                <span>
                  Added {quantity} &times; {product.name} ({selectedVariant?.size}) to your bag.
                </span>
              </div>
            )}

            {cartError && (
              <div className="p-3.5 bg-rose-50 dark:bg-rose-950/50 border border-rose-300 dark:border-rose-900 text-rose-800 dark:text-rose-200 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>{cartError}</span>
              </div>
            )}

            {/* Custom Tee Studio Link if customizable */}
            {product.isCustomizable && (
              <button
                type="button"
                onClick={onNavigateToCustomStudio}
                className="w-full py-3.5 px-4 border border-[var(--dw-accent)] text-[var(--dw-accent)] hover:bg-[var(--dw-accent)] hover:text-[var(--dw-accent-ink)] text-[11px] uppercase tracking-[0.18em] font-semibold flex items-center justify-center gap-2 transition-colors"
              >
                <Scissors className="w-3.5 h-3.5" />
                <span>Personalize This Tee in Custom Studio</span>
              </button>
            )}

            {/* Shop the Look Link */}
            <button
              type="button"
              onClick={onNavigateToLook}
              className="w-full py-3 px-4 border border-[var(--dw-border)] text-xs text-[var(--dw-text-muted)] hover:text-[var(--dw-text)] hover:border-[var(--dw-text)] flex items-center justify-center gap-2 transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5 text-[var(--dw-accent)]" />
              <span>View Styled in The Lagos Atelier Ensemble</span>
            </button>
          </div>

          {/* Fabric & Care + Delivery Accordions */}
          <div className="border-t border-[var(--dw-border)] divide-y divide-[var(--dw-border)]">
            <div className="py-4">
              <button
                type="button"
                onClick={() => setDetailsOpen(!detailsOpen)}
                className="w-full flex items-center justify-between text-xs uppercase tracking-[0.18em] font-semibold text-[var(--dw-text)]"
              >
                <span>Fabric &amp; Craftsmanship</span>
                {detailsOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>
              {detailsOpen && (
                <div className="mt-3 text-xs text-[var(--dw-text-muted)] space-y-3 leading-relaxed">
                  <p>{product.description}</p>
                  <ul className="space-y-1.5 list-disc pl-4">
                    {product.fabricDetails.map((f, i) => (
                      <li key={i}>{f}</li>
                    ))}
                  </ul>
                  {product.careInstructions.length > 0 && (
                    <div className="pt-2 border-t border-[var(--dw-border)]/60">
                      <span className="block text-[11px] uppercase tracking-[0.15em] text-[var(--dw-text)] mb-1">
                        Garment Care
                      </span>
                      <ul className="space-y-1 list-disc pl-4">
                        {product.careInstructions.map((c, i) => (
                          <li key={i}>{c}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="py-4">
              <button
                type="button"
                onClick={() => setDeliveryOpen(!deliveryOpen)}
                className="w-full flex items-center justify-between text-xs uppercase tracking-[0.18em] font-semibold text-[var(--dw-text)]"
              >
                <span>Ikoyi Studio Pickup &amp; Delivery</span>
                {deliveryOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>
              {deliveryOpen && (
                <div className="mt-3 text-xs text-[var(--dw-text-muted)] space-y-2 leading-relaxed">
                  <p>
                    <strong className="text-[var(--dw-text)] font-medium">Ikoyi Studio Pickup (Free):</strong> Collect and try on your order at 14 Alexander Avenue, Ikoyi (Tue–Sat, 10:00–18:00 WAT).
                  </p>
                  <p>
                    <strong className="text-[var(--dw-text)] font-medium">Lagos &amp; Nationwide Delivery:</strong> Complimentary express courier on orders above ₦100,000. 1–2 business days within Lagos, 2–4 business days nationwide.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
