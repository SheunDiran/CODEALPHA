import React, { useState, useMemo } from 'react';
import { Check, ArrowLeft, ShoppingBag, RotateCcw, AlertCircle } from 'lucide-react';
import { Product, ProductVariant, TeeCustomization } from '../../types/store';
import { formatNaira } from '../../data/mockData';

interface CustomTeeScreenProps {
  products: Product[];
  onBack: () => void;
  onAddCustomTee: (
    product: Product,
    variant: ProductVariant,
    customization?: TeeCustomization
  ) => Promise<void> | void;
}

const PERSONALIZATION_FEE_KOBO = 450000; // ₦4,500 when custom text is added

const INK_TONES = [
  { name: 'Muted Olive', hex: '#4E563E' },
  { name: 'Ink Black', hex: '#161513' },
  { name: 'Warm Ivory', hex: '#F5F1E8' },
  { name: 'Terracotta Clay', hex: '#9A4E38' }
];

const PLACEMENTS: { id: TeeCustomization['placement']; label: string; view: 'front' | 'back' }[] = [
  { id: 'left-chest', label: 'Left Chest', view: 'front' },
  { id: 'center-chest', label: 'Center Chest', view: 'front' },
  { id: 'upper-back', label: 'Upper Back', view: 'back' }
];

export const CustomTeeScreen: React.FC<CustomTeeScreenProps> = ({
  products,
  onBack,
  onAddCustomTee
}) => {
  const teeProduct = products.find((p) => p.id === 'prod-005') || products[0];

  const [selectedColorName, setSelectedColorName] = useState<string>('Chalk White');
  const [selectedSize, setSelectedSize] = useState<string>('M');
  const [customText, setCustomText] = useState<string>('LAGOS ATELIER');
  const [placement, setPlacement] = useState<TeeCustomization['placement']>('left-chest');
  const [fontStyle, setFontStyle] = useState<TeeCustomization['fontStyle']>('serif');
  const [inkTone, setInkTone] = useState(INK_TONES[0]);
  const [viewSide, setViewSide] = useState<'front' | 'back'>('front');
  const [addedToast, setAddedToast] = useState(false);
  const [cartError, setCartError] = useState('');

  const uniqueColors = Array.from(new Set(teeProduct.variants.map((v) => v.colorName)));
  const availableVariantsForColor = teeProduct.variants.filter(
    (v) => v.colorName === selectedColorName
  );

  const activeVariant = useMemo(() => {
    return (
      teeProduct.variants.find(
        (v) => v.colorName === selectedColorName && v.size === selectedSize
      ) ||
      availableVariantsForColor[0] ||
      teeProduct.variants[0]
    );
  }, [teeProduct.variants, selectedColorName, selectedSize, availableVariantsForColor]);

  const trimmedText = customText.trim();
  const hasPersonalization = trimmedText.length > 0;
  const totalUnitKobo =
    (activeVariant?.priceKobo ?? teeProduct.basePriceKobo) +
    (hasPersonalization ? PERSONALIZATION_FEE_KOBO : 0);

  const garmentHex = activeVariant?.colorHex || '#F6F4EF';
  const isDarkGarment = selectedColorName === 'Ink Black' || selectedColorName === 'Muted Olive';

  const handlePlacementChange = (p: TeeCustomization['placement']) => {
    setPlacement(p);
    setViewSide(p === 'upper-back' ? 'back' : 'front');
  };

  const handleColorChange = (colorName: string) => {
    setSelectedColorName(colorName);
    // Keep contrast legible by adjusting default ink if identical to fabric
    if (colorName === 'Ink Black' && inkTone.name === 'Ink Black') {
      setInkTone(INK_TONES[2]); // Warm Ivory
    } else if (colorName === 'Chalk White' && inkTone.name === 'Warm Ivory') {
      setInkTone(INK_TONES[1]); // Ink Black
    } else if (colorName === 'Muted Olive' && inkTone.name === 'Muted Olive') {
      setInkTone(INK_TONES[2]); // Warm Ivory
    }
  };

  const handleReset = () => {
    setSelectedColorName('Chalk White');
    setSelectedSize('M');
    setCustomText('');
    setPlacement('left-chest');
    setFontStyle('serif');
    setInkTone(INK_TONES[0]);
    setViewSide('front');
  };

  const handleAdd = async () => {
    if (!activeVariant || activeVariant.stock <= 0) return;
    setCartError('');

    const customization: TeeCustomization | undefined = hasPersonalization
      ? {
          text: trimmedText,
          placement,
          fontStyle,
          inkColorName: inkTone.name,
          inkColorHex: inkTone.hex,
          extraFeeKobo: PERSONALIZATION_FEE_KOBO
        }
      : undefined;

    try {
      await onAddCustomTee(teeProduct, activeVariant, customization);
      setAddedToast(true);
      setTimeout(() => setAddedToast(false), 3000);
    } catch (err) {
      setCartError(err instanceof Error ? err.message : 'Unable to add personalized tee.');
    }
  };

  // Determine preview text positioning inside tee silhouette
  const showPrintOnCurrentView =
    hasPersonalization &&
    ((viewSide === 'front' && (placement === 'left-chest' || placement === 'center-chest')) ||
      (viewSide === 'back' && placement === 'upper-back'));

  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 py-8 sm:py-12 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[var(--dw-border)] pb-6">
        <div className="space-y-2">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 text-xs text-[var(--dw-text-muted)] hover:text-[var(--dw-text)] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Catalog</span>
          </button>
          <div>
            <span className="text-[11px] uppercase tracking-[0.24em] text-[var(--dw-accent)] block">
              Ikoyi Atelier · Bespoke Jersey
            </span>
            <h1 className="font-serif text-3xl sm:text-5xl text-[var(--dw-text)] mt-1">
              Custom Tee Studio
            </h1>
          </div>
        </div>

        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-2 text-xs text-[var(--dw-text-muted)] hover:text-[var(--dw-text)] self-start sm:self-auto"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset Garment</span>
        </button>
      </div>

      {/* Studio Split Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
        {/* Left: Live Garment Canvas */}
        <div className="lg:col-span-7 bg-[var(--dw-surface-subtle)] border border-[var(--dw-border)] p-6 sm:p-10 space-y-6">
          <div className="flex items-center justify-between text-xs">
            <span className="uppercase tracking-[0.2em] text-[var(--dw-text-muted)]">
              260 GSM Mercerized Cotton · {selectedColorName}
            </span>

            <div className="flex border border-[var(--dw-border)] bg-[var(--dw-bg)]">
              <button
                type="button"
                onClick={() => setViewSide('front')}
                className={`px-3.5 py-1.5 text-[11px] uppercase tracking-[0.16em] transition-colors ${
                  viewSide === 'front'
                    ? 'bg-[var(--dw-text)] text-[var(--dw-bg)] font-medium'
                    : 'text-[var(--dw-text-muted)] hover:text-[var(--dw-text)]'
                }`}
              >
                Front
              </button>
              <button
                type="button"
                onClick={() => setViewSide('back')}
                className={`px-3.5 py-1.5 text-[11px] uppercase tracking-[0.16em] transition-colors ${
                  viewSide === 'back'
                    ? 'bg-[var(--dw-text)] text-[var(--dw-bg)] font-medium'
                    : 'text-[var(--dw-text-muted)] hover:text-[var(--dw-text)]'
                }`}
              >
                Back
              </button>
            </div>
          </div>

          {/* Interactive SVG Tee Silhouette */}
          <div className="relative aspect-[4/4] max-w-md mx-auto flex items-center justify-center select-none">
            <svg
              viewBox="0 0 400 430"
              className="w-full h-full drop-shadow-md"
              role="img"
              aria-label={`Live ${viewSide} preview of ${selectedColorName} heavyweight tee`}
            >
              {/* Relaxed Boxy Tee Body */}
              <path
                d="M138 38 L80 62 L24 148 L86 176 L106 138 L106 396 L294 396 L294 138 L314 176 L376 148 L320 62 L262 38 Z"
                fill={garmentHex}
                stroke={isDarkGarment ? '#36332E' : '#DDD6C8'}
                strokeWidth="2"
              />

              {/* Collar / Neckline */}
              {viewSide === 'front' ? (
                <>
                  <path
                    d="M138 38 Q200 92 262 38"
                    fill="none"
                    stroke={isDarkGarment ? '#3D3A35' : '#D2C9B8'}
                    strokeWidth="7"
                    strokeLinecap="round"
                  />
                  <path
                    d="M144 38 Q200 72 256 38"
                    fill={isDarkGarment ? '#1E1C1A' : '#E7E1D5'}
                    opacity="0.7"
                  />
                  {/* Inside collar woven label */}
                  <rect
                    x="184"
                    y="52"
                    width="32"
                    height="9"
                    fill={isDarkGarment ? '#2C2925' : '#FAF7F2'}
                    opacity="0.85"
                  />
                </>
              ) : (
                <path
                  d="M138 38 Q200 56 262 38"
                  fill="none"
                  stroke={isDarkGarment ? '#3D3A35' : '#D2C9B8'}
                  strokeWidth="6"
                  strokeLinecap="round"
                />
              )}

              {/* Subtle Shoulder & Sleeve Seam Lines */}
              <path
                d="M106 138 L86 82 M294 138 L314 82 M106 382 L294 382"
                fill="none"
                stroke={isDarkGarment ? 'rgba(255,255,255,0.08)' : 'rgba(22,21,19,0.08)'}
                strokeWidth="1.2"
                strokeDasharray="3 3"
              />
            </svg>

            {/* Live Custom Text Overlay */}
            {showPrintOnCurrentView && (
              <div
                className={`absolute pointer-events-none transition-all duration-300 ${
                  placement === 'left-chest'
                    ? 'top-[32%] left-[54%] max-w-[92px] text-left'
                    : placement === 'center-chest'
                    ? 'top-[35%] left-1/2 -translate-x-1/2 max-w-[165px] text-center'
                    : 'top-[27%] left-1/2 -translate-x-1/2 max-w-[175px] text-center'
                }`}
              >
                <span
                  style={{ color: inkTone.hex }}
                  className={`block break-words leading-tight ${
                    fontStyle === 'serif'
                      ? placement === 'left-chest'
                        ? 'font-serif text-xs sm:text-sm tracking-[0.06em]'
                        : 'font-serif text-base sm:text-xl tracking-[0.08em]'
                      : placement === 'left-chest'
                      ? 'font-sans text-[10px] sm:text-[11px] uppercase tracking-[0.2em] font-semibold'
                      : 'font-sans text-xs sm:text-sm uppercase tracking-[0.22em] font-semibold'
                  }`}
                >
                  {trimmedText}
                </span>
              </div>
            )}
          </div>

          <div className="flex items-center justify-between text-[11px] text-[var(--dw-text-muted)] border-t border-[var(--dw-border)] pt-4">
            <span>
              Placement:{' '}
              <strong className="text-[var(--dw-text)] capitalize">
                {placement.replace('-', ' ')}
              </strong>
            </span>
            <span>
              {hasPersonalization
                ? 'Tailored to order at Ikoyi Studio (+1–2 days)'
                : 'Unprinted Atelier Blank'}
            </span>
          </div>
        </div>

        {/* Right: Studio Controls */}
        <div className="lg:col-span-5 space-y-6 bg-[var(--dw-surface)] border border-[var(--dw-border)] p-6 sm:p-8">
          <div className="space-y-1">
            <h2 className="font-serif text-2xl text-[var(--dw-text)]">
              {teeProduct.name}
            </h2>
            <p className="text-xs text-[var(--dw-text-muted)]">
              Base garment {formatNaira(teeProduct.basePriceKobo)} · Personalization {hasPersonalization ? `+${formatNaira(PERSONALIZATION_FEE_KOBO)}` : 'Optional'}
            </p>
          </div>

          {/* 1. Fabric Colorway */}
          <div className="space-y-2.5 pt-4 border-t border-[var(--dw-border)]">
            <label className="text-[11px] uppercase tracking-[0.18em] text-[var(--dw-text-muted)] block">
              01 · Garment Colorway
            </label>
            <div className="flex flex-wrap gap-2">
              {uniqueColors.map((colorName) => {
                const variantSample = teeProduct.variants.find((v) => v.colorName === colorName);
                const active = selectedColorName === colorName;
                return (
                  <button
                    key={colorName}
                    type="button"
                    onClick={() => handleColorChange(colorName)}
                    className={`flex items-center gap-2 px-3.5 py-2.5 text-xs border transition-colors ${
                      active
                        ? 'border-[var(--dw-text)] bg-[var(--dw-bg)] font-medium text-[var(--dw-text)]'
                        : 'border-[var(--dw-border)] text-[var(--dw-text-muted)] hover:border-[var(--dw-text)]'
                    }`}
                  >
                    <span
                      className="w-3.5 h-3.5 rounded-full border border-black/15"
                      style={{ backgroundColor: variantSample?.colorHex }}
                    />
                    <span>{colorName}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Size */}
          <div className="space-y-2.5">
            <label className="text-[11px] uppercase tracking-[0.18em] text-[var(--dw-text-muted)] block">
              02 · Size
            </label>
            <div className="grid grid-cols-4 gap-2">
              {['S', 'M', 'L', 'XL'].map((sz) => {
                const v = teeProduct.variants.find(
                  (item) => item.colorName === selectedColorName && item.size === sz
                );
                const disabled = !v || v.stock <= 0;
                const active = activeVariant?.size === sz;
                return (
                  <button
                    key={sz}
                    type="button"
                    disabled={disabled}
                    onClick={() => setSelectedSize(sz)}
                    className={`min-h-[42px] text-xs border transition-colors ${
                      disabled
                        ? 'border-[var(--dw-border)] text-[var(--dw-text-muted)]/40 line-through cursor-not-allowed'
                        : active
                        ? 'border-[var(--dw-text)] bg-[var(--dw-text)] text-[var(--dw-bg)] font-semibold'
                        : 'border-[var(--dw-border)] text-[var(--dw-text)] hover:border-[var(--dw-text)]'
                    }`}
                  >
                    {sz}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. Custom Monogram / Text */}
          <div className="space-y-2 pt-2 border-t border-[var(--dw-border)]">
            <div className="flex items-center justify-between">
              <label
                htmlFor="custom-tee-text"
                className="text-[11px] uppercase tracking-[0.18em] text-[var(--dw-text-muted)]"
              >
                03 · Embroidery / Print Text
              </label>
              <span className="text-[11px] tabular-nums text-[var(--dw-text-muted)]">
                {customText.length}/24
              </span>
            </div>
            <input
              id="custom-tee-text"
              type="text"
              maxLength={24}
              value={customText}
              onChange={(e) => setCustomText(e.target.value)}
              placeholder="Initials, city, or short phrase (optional)"
              className="w-full bg-[var(--dw-bg)] border border-[var(--dw-border)] px-3.5 py-3 text-xs text-[var(--dw-text)] placeholder:text-[var(--dw-text-muted)] focus:outline-none focus:border-[var(--dw-accent)]"
            />
          </div>

          {/* 4. Placement */}
          <div className="space-y-2.5">
            <span className="text-[11px] uppercase tracking-[0.18em] text-[var(--dw-text-muted)] block">
              04 · Placement
            </span>
            <div className="grid grid-cols-3 gap-2">
              {PLACEMENTS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => handlePlacementChange(p.id)}
                  className={`py-2.5 px-2 text-xs border transition-colors ${
                    placement === p.id
                      ? 'border-[var(--dw-text)] bg-[var(--dw-text)] text-[var(--dw-bg)] font-medium'
                      : 'border-[var(--dw-border)] text-[var(--dw-text-muted)] hover:text-[var(--dw-text)]'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          {/* 5. Typography & Thread/Ink Color */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <span className="text-[11px] uppercase tracking-[0.18em] text-[var(--dw-text-muted)] block">
                05 · Typeface
              </span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setFontStyle('serif')}
                  className={`py-2.5 text-sm font-serif border transition-colors ${
                    fontStyle === 'serif'
                      ? 'border-[var(--dw-text)] bg-[var(--dw-bg)] text-[var(--dw-text)] font-medium'
                      : 'border-[var(--dw-border)] text-[var(--dw-text-muted)]'
                  }`}
                >
                  Serif
                </button>
                <button
                  type="button"
                  onClick={() => setFontStyle('sans')}
                  className={`py-2.5 text-[11px] uppercase tracking-[0.16em] border transition-colors ${
                    fontStyle === 'sans'
                      ? 'border-[var(--dw-text)] bg-[var(--dw-bg)] text-[var(--dw-text)] font-semibold'
                      : 'border-[var(--dw-border)] text-[var(--dw-text-muted)]'
                  }`}
                >
                  Sans
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <span className="text-[11px] uppercase tracking-[0.18em] text-[var(--dw-text-muted)] block">
                06 · Thread / Ink
              </span>
              <div className="flex items-center gap-2.5 pt-1">
                {INK_TONES.map((tone) => {
                  const active = inkTone.name === tone.name;
                  return (
                    <button
                      key={tone.name}
                      type="button"
                      onClick={() => setInkTone(tone)}
                      title={tone.name}
                      aria-label={tone.name}
                      className={`w-8 h-8 rounded-full border transition-transform ${
                        active
                          ? 'ring-2 ring-[var(--dw-accent)] ring-offset-2 ring-offset-[var(--dw-surface)] scale-105'
                          : 'border-black/20 hover:scale-105'
                      }`}
                      style={{ backgroundColor: tone.hex }}
                    />
                  );
                })}
              </div>
            </div>
          </div>

          {/* Summary & CTA */}
          <div className="pt-5 border-t border-[var(--dw-border)] space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs uppercase tracking-[0.16em] text-[var(--dw-text-muted)]">
                Studio Total
              </span>
              <span className="text-2xl font-medium tabular-nums text-[var(--dw-text)]">
                {formatNaira(totalUnitKobo)}
              </span>
            </div>

            <button
              type="button"
              onClick={handleAdd}
              className="w-full py-4 px-6 bg-[var(--dw-text)] text-[var(--dw-bg)] hover:opacity-90 text-[11px] uppercase tracking-[0.2em] font-semibold transition-opacity flex items-center justify-center gap-2.5"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>
                {hasPersonalization ? 'Add Personalized Tee to Bag' : 'Add Essential Tee to Bag'}
              </span>
            </button>

            {addedToast && (
              <div className="p-3.5 bg-[var(--dw-surface-subtle)] border-l-2 border-[var(--dw-accent)] text-xs flex items-center gap-2 text-[var(--dw-text)]">
                <Check className="w-4 h-4 text-[var(--dw-accent)] shrink-0" />
                <span>Added your custom {selectedColorName} tee ({activeVariant?.size}) to bag.</span>
              </div>
            )}

            {cartError && (
              <div className="p-3.5 bg-rose-50 dark:bg-rose-950/50 border border-rose-300 dark:border-rose-900 text-rose-800 dark:text-rose-200 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>{cartError}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
