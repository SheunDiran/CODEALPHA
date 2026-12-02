import React, { useState, useMemo } from 'react';
import { Check, AlertTriangle, ShoppingBag } from 'lucide-react';
import { LookPiece, Product, ProductVariant, ScreenId } from '../../types/store';
import { SIGNATURE_LOOK, formatNaira } from '../../data/mockData';

interface ShopTheLookScreenProps {
  products: Product[];
  onAddBundleToBag: (items: { product: Product; variant: ProductVariant }[]) => Promise<void> | void;
  onNavigate: (screen: ScreenId) => void;
}

export const ShopTheLookScreen: React.FC<ShopTheLookScreenProps> = ({
  products,
  onAddBundleToBag
}) => {
  const [pieces, setPieces] = useState<LookPiece[]>(() =>
    SIGNATURE_LOOK.pieces.map((piece) => ({
      ...piece,
      product: products.find((p) => p.id === piece.product.id) || piece.product
    }))
  );
  const [unavailablePieceId, setUnavailablePieceId] = useState<string | null>(null);
  const [bundleAddedToast, setBundleAddedToast] = useState(false);
  const [bundleError, setBundleError] = useState('');

  const handleTogglePiece = (pieceId: string) => {
    setPieces((prev) =>
      prev.map((p) => (p.id === pieceId ? { ...p, included: !p.included } : p))
    );
  };

  const handleVariantChange = (pieceId: string, variantId: string) => {
    setPieces((prev) =>
      prev.map((p) => (p.id === pieceId ? { ...p, selectedVariantId: variantId } : p))
    );
  };

  const { totalKobo, includedPiecesCount, hasUnavailablePiece } = useMemo(() => {
    let total = 0;
    let count = 0;
    let unavailable = false;

    pieces.forEach((p) => {
      const isPieceSoldOut = unavailablePieceId === p.id;
      if (p.included) {
        if (isPieceSoldOut) {
          unavailable = true;
        } else {
          const selectedVar =
            p.product.variants.find((v) => v.id === p.selectedVariantId) || p.product.variants[0];
          total += selectedVar.priceKobo;
          count += 1;
        }
      }
    });

    return { totalKobo: total, includedPiecesCount: count, hasUnavailablePiece: unavailable };
  }, [pieces, unavailablePieceId]);

  const handleAddBundle = async () => {
    const validItemsToAdd = pieces
      .filter((p) => p.included && unavailablePieceId !== p.id)
      .map((p) => {
        const variant =
          p.product.variants.find((v) => v.id === p.selectedVariantId) || p.product.variants[0];
        return { product: p.product, variant };
      });

    if (validItemsToAdd.length > 0) {
      setBundleError('');
      try {
        await onAddBundleToBag(validItemsToAdd);
        setBundleAddedToast(true);
        setTimeout(() => setBundleAddedToast(false), 3000);
      } catch (err) {
        setBundleError(err instanceof Error ? err.message : 'Unable to add ensemble to bag.');
      }
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 py-10 sm:py-14 space-y-10">
      {/* Header */}
      <div className="space-y-3 border-b border-[var(--dw-border)] pb-8">
        <span className="text-[11px] uppercase tracking-[0.24em] text-[var(--dw-accent)]">
          Editorial Lookbook · Look 01
        </span>
        <h1 className="font-serif text-4xl sm:text-5xl text-[var(--dw-text)]">
          The Lagos Atelier Ensemble
        </h1>
        <p className="text-xs sm:text-sm text-[var(--dw-text-muted)] max-w-2xl leading-relaxed">
          {SIGNATURE_LOOK.description} Configure sizes for each individual garment below, uncheck any piece you already own, and add the selected ensemble in one step.
        </p>
      </div>

      {/* Main Split View */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
        {/* Left: Editorial Lookbook Photo */}
        <div className="lg:col-span-6 lg:sticky lg:top-24 space-y-4">
          <div className="relative aspect-[3/4] bg-[var(--dw-surface-subtle)] border border-[var(--dw-border)] overflow-hidden">
            <img
              src={SIGNATURE_LOOK.editorialImageUrl}
              alt="The Lagos Atelier Ensemble Full Outfit"
              className="w-full h-full object-cover object-top"
              loading="eager"
            />
            <div className="absolute bottom-4 left-4 right-4 bg-[var(--dw-bg)]/90 backdrop-blur-md p-4 border border-[var(--dw-border)] text-xs space-y-1">
              <span className="font-serif text-base text-[var(--dw-text)] block">
                Atelier Styling Direction
              </span>
              <span className="text-[11px] text-[var(--dw-text-muted)] block leading-relaxed">
                Unlined gabardine trench volume layered over forward-pleated olive wool and mirror-shine calfskin loafers.
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs text-[var(--dw-text-muted)] pt-1">
            <span>Preview partial-stock bundle handling:</span>
            <button
              type="button"
              onClick={() => setUnavailablePieceId((prev) => (prev ? null : 'piece-3'))}
              className="underline underline-offset-4 hover:text-[var(--dw-text)] transition-colors"
            >
              {unavailablePieceId ? 'Restore all pieces' : 'Test sold-out loafer state'}
            </button>
          </div>
        </div>

        {/* Right: Piece Configurator */}
        <div className="lg:col-span-6 space-y-6">
          <div className="flex items-center justify-between pb-3 border-b border-[var(--dw-border)]">
            <h2 className="font-serif text-2xl text-[var(--dw-text)]">
              Garments in This Look ({pieces.length})
            </h2>
            <span className="text-xs text-[var(--dw-text-muted)]">
              Select sizes individually
            </span>
          </div>

          {hasUnavailablePiece && (
            <div className="p-4 bg-amber-50 dark:bg-amber-950/35 border border-amber-300 dark:border-amber-800 text-xs text-amber-900 dark:text-amber-200 space-y-1">
              <div className="flex items-center gap-2 font-semibold">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                <span>One garment is temporarily out of stock</span>
              </div>
              <p className="leading-relaxed pl-6 opacity-90">
                The Polished Calfskin Penny Loafer is currently unavailable. Your selected trench coat and trousers remain preserved and ready to add to your bag.
              </p>
            </div>
          )}

          <div className="space-y-4">
            {pieces.map((piece, index) => {
              const isPieceSoldOut = unavailablePieceId === piece.id;
              const selectedVar =
                piece.product.variants.find((v) => v.id === piece.selectedVariantId) ||
                piece.product.variants[0];

              return (
                <div
                  key={piece.id}
                  className={`p-4 border transition-colors ${
                    !piece.included
                      ? 'opacity-50 border-[var(--dw-border)] bg-[var(--dw-surface-subtle)]/50'
                      : isPieceSoldOut
                      ? 'border-amber-400 dark:border-amber-800 bg-amber-50/30 dark:bg-amber-950/15'
                      : 'border-[var(--dw-border)] bg-[var(--dw-surface)]'
                  }`}
                >
                  <div className="flex items-start gap-4">
                    <div className="pt-1">
                      <input
                        type="checkbox"
                        checked={piece.included}
                        onChange={() => handleTogglePiece(piece.id)}
                        className="w-4 h-4 accent-[var(--dw-accent)] cursor-pointer"
                        aria-label={`Include ${piece.product.name}`}
                      />
                    </div>

                    <div className="w-16 h-20 bg-[var(--dw-surface-subtle)] overflow-hidden shrink-0">
                      <img
                        src={piece.product.images[0]?.url}
                        alt={piece.product.name}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    <div className="flex-1 min-w-0 space-y-2.5">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="text-[10px] uppercase tracking-[0.2em] text-[var(--dw-text-muted)]">
                            0{index + 1} · {piece.product.category}
                          </span>
                          <h3 className="font-serif text-lg text-[var(--dw-text)] leading-snug">
                            {piece.product.name}
                          </h3>
                        </div>
                        <span className="text-xs font-medium tabular-nums text-[var(--dw-text)] shrink-0">
                          {formatNaira(selectedVar.priceKobo)}
                        </span>
                      </div>

                      {piece.included && !isPieceSoldOut && (
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="text-[10px] uppercase tracking-[0.16em] text-[var(--dw-text-muted)] block mb-1">
                              Size
                            </label>
                            <select
                              value={piece.selectedVariantId}
                              onChange={(e) => handleVariantChange(piece.id, e.target.value)}
                              className="w-full bg-[var(--dw-bg)] border border-[var(--dw-border)] px-2.5 py-2 text-xs text-[var(--dw-text)] cursor-pointer focus:outline-none focus:border-[var(--dw-accent)]"
                            >
                              {piece.product.variants.map((v) => (
                                <option key={v.id} value={v.id} disabled={v.stock <= 0}>
                                  {v.size} {v.stock <= 0 ? '(Sold Out)' : `· ${v.colorName}`}
                                </option>
                              ))}
                            </select>
                          </div>

                          <div>
                            <label className="text-[10px] uppercase tracking-[0.16em] text-[var(--dw-text-muted)] block mb-1">
                              Tone
                            </label>
                            <div className="flex items-center gap-2 py-2 px-2.5 bg-[var(--dw-bg)] border border-[var(--dw-border)] text-xs text-[var(--dw-text)]">
                              <span
                                className="w-2.5 h-2.5 rounded-full border border-black/15 shrink-0"
                                style={{ backgroundColor: selectedVar.colorHex }}
                              />
                              <span className="truncate">{selectedVar.colorName}</span>
                            </div>
                          </div>
                        </div>
                      )}

                      {isPieceSoldOut && (
                        <div className="text-[11px] text-amber-700 dark:text-amber-400 flex items-center gap-1.5">
                          <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                          <span>Unavailable in selected size — omitted from bundle total.</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Bundle Summary */}
          <div className="p-6 bg-[var(--dw-surface)] border border-[var(--dw-border)] space-y-5">
            <div className="flex items-center justify-between text-xs text-[var(--dw-text-muted)]">
              <span>Selected Pieces</span>
              <span className="tabular-nums text-[var(--dw-text)] font-medium">
                {includedPiecesCount} of {pieces.length}
              </span>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-[var(--dw-border)]">
              <span className="font-serif text-xl text-[var(--dw-text)]">Ensemble Total</span>
              <span className="text-2xl font-medium text-[var(--dw-accent)] tabular-nums">
                {formatNaira(totalKobo)}
              </span>
            </div>

            <button
              type="button"
              onClick={handleAddBundle}
              disabled={includedPiecesCount === 0}
              className={`w-full py-4 px-6 text-[11px] uppercase tracking-[0.2em] font-semibold transition-opacity flex items-center justify-center gap-2.5 ${
                includedPiecesCount === 0
                  ? 'bg-[var(--dw-surface-subtle)] text-[var(--dw-text-muted)] cursor-not-allowed'
                  : 'bg-[var(--dw-text)] text-[var(--dw-bg)] hover:opacity-90'
              }`}
            >
              <ShoppingBag className="w-4 h-4" />
              <span>
                Add Ensemble to Bag ({includedPiecesCount} · {formatNaira(totalKobo)})
              </span>
            </button>

            {bundleAddedToast && (
              <div className="p-3.5 bg-[var(--dw-surface-subtle)] border-l-2 border-[var(--dw-accent)] text-xs flex items-center gap-2 text-[var(--dw-text)]">
                <Check className="w-4 h-4 text-[var(--dw-accent)] shrink-0" />
                <span>Added {includedPiecesCount} pieces from The Lagos Atelier Ensemble to your bag.</span>
              </div>
            )}

            {bundleError && (
              <div className="p-3.5 bg-rose-50 dark:bg-rose-950/50 border border-rose-300 dark:border-rose-900 text-rose-800 dark:text-rose-200 text-xs flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>{bundleError}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
