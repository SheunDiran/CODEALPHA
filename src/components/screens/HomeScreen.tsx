import React from 'react';
import { ArrowRight, Heart } from 'lucide-react';
import { Product, ScreenId } from '../../types/store';
import {
  SIGNATURE_LOOK,
  formatNaira,
  HERO_CAMPAIGN_IMG,
  LOOK_EDITORIAL_IMG,
  EDITORIAL_TAILORING_IMG,
  PRODUCT_TEE_IMG,
  PRODUCT_LOAFERS_IMG,
  PRODUCT_TOTE_IMG
} from '../../data/mockData';

interface HomeScreenProps {
  products: Product[];
  onNavigate: (screen: ScreenId) => void;
  onSelectCategory: (category: string) => void;
  onSelectProduct: (product: Product) => void;
  savedProductIds: string[];
  onToggleSave: (productId: string) => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  products,
  onNavigate,
  onSelectCategory,
  onSelectProduct,
  savedProductIds,
  onToggleSave
}) => {
  const handleCategoryClick = (category: string) => {
    onSelectCategory(category);
    onNavigate('shop');
  };

  return (
    <div className="bg-[var(--dw-bg)] text-[var(--dw-text)]">
      {/* 1. Full-Bleed Campaign Hero */}
      <section className="relative min-h-[78vh] sm:min-h-[84vh] flex items-end bg-[#141312] text-[#F7F4EE] overflow-hidden">
        <img
          src={HERO_CAMPAIGN_IMG}
          alt="Diran Wears Edition 01 Editorial Campaign"
          className="absolute inset-0 w-full h-full object-cover object-center"
          loading="eager"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/15" />

        <div className="relative z-10 w-full max-w-7xl mx-auto px-5 sm:px-8 pb-12 sm:pb-16 lg:pb-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-8 space-y-4 dw-fade-up">
              <p className="text-[11px] uppercase tracking-[0.28em] text-[#D8E0C8]">
                Edition 01 · Lagos Atelier
              </p>
              <h1 className="font-serif text-4xl sm:text-6xl lg:text-7xl font-normal leading-[0.98] tracking-tight">
                The Architecture of Linen &amp; Wool
              </h1>
              <p className="text-xs sm:text-sm text-[#E4DFD5] max-w-lg leading-relaxed">
                Unstructured tailoring cut for warm climates, weather-treated cotton outerwear, and hand-lasted leather goods.
              </p>
            </div>

            <div className="lg:col-span-4 flex lg:justify-end">
              <button
                type="button"
                onClick={() => handleCategoryClick('All')}
                className="px-7 py-4 bg-[#F7F4EE] text-[#161513] hover:bg-white text-[11px] uppercase tracking-[0.22em] font-semibold transition-colors inline-flex items-center gap-3 group"
              >
                <span>Explore Collection</span>
                <ArrowRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Asymmetric Curated Collections */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 py-16 sm:py-24 space-y-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-[var(--dw-border)]">
          <div>
            <span className="text-[11px] uppercase tracking-[0.24em] text-[var(--dw-accent)]">
              Departments
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl mt-1">
              Curated Wardrobe Lines
            </h2>
          </div>
          <p className="text-xs text-[var(--dw-text-muted)] max-w-sm">
            Structured around climate-conscious silhouettes, tactile European flax, and everyday utility.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6">
          {/* Primary Asymmetric Anchor Card */}
          <button
            type="button"
            onClick={() => handleCategoryClick('Tailoring')}
            className="lg:col-span-6 group relative aspect-[4/5] lg:aspect-auto lg:min-h-[540px] overflow-hidden bg-[var(--dw-surface-subtle)] text-left"
          >
            <img
              src={EDITORIAL_TAILORING_IMG}
              alt="Diran Wears Unstructured Tailoring"
              className="w-full h-full object-cover object-top group-hover:scale-[1.03] transition-transform duration-700"
              loading="lazy"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
            <div className="absolute bottom-6 left-6 right-6 text-[#F7F4EE] flex items-end justify-between">
              <div>
                <span className="text-[10px] uppercase tracking-[0.24em] text-[#D8E0C8]">
                  01 · Tailoring
                </span>
                <h3 className="font-serif text-2xl sm:text-3xl mt-1">
                  Linen Blazers &amp; Pleated Trousers
                </h3>
              </div>
              <ArrowRight className="w-5 h-5 shrink-0 transform group-hover:translate-x-1 transition-transform" />
            </div>
          </button>

          {/* Secondary Asymmetric Mosaic */}
          <div className="lg:col-span-6 grid grid-cols-2 gap-5 sm:gap-6">
            {[
              {
                category: 'Outerwear',
                num: '02',
                title: 'Heritage Trenches',
                img: LOOK_EDITORIAL_IMG
              },
              {
                category: 'Essentials',
                num: '03',
                title: 'Mercerized Tees',
                img: PRODUCT_TEE_IMG
              },
              {
                category: 'Footwear',
                num: '04',
                title: 'Calfskin Loafers',
                img: PRODUCT_LOAFERS_IMG
              },
              {
                category: 'Accessories',
                num: '05',
                title: 'Leather Totes',
                img: PRODUCT_TOTE_IMG
              }
            ].map((col) => (
              <button
                key={col.category}
                type="button"
                onClick={() => handleCategoryClick(col.category)}
                className="group relative aspect-[3/4] overflow-hidden bg-[var(--dw-surface-subtle)] text-left"
              >
                <img
                  src={col.img}
                  alt={col.title}
                  className="w-full h-full object-cover object-center group-hover:scale-[1.04] transition-transform duration-700"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
                <div className="absolute bottom-4 left-4 right-4 text-[#F7F4EE]">
                  <span className="text-[10px] uppercase tracking-[0.2em] text-[#D8E0C8]">
                    {col.num} · {col.category}
                  </span>
                  <h3 className="font-serif text-lg sm:text-xl mt-0.5 leading-snug">
                    {col.title}
                  </h3>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Featured Pieces */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 pb-16 sm:pb-24 space-y-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-[var(--dw-border)]">
          <div>
            <span className="text-[11px] uppercase tracking-[0.24em] text-[var(--dw-accent)]">
              Season Release
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl mt-1">
              Featured Wardrobe Pieces
            </h2>
          </div>
          <button
            type="button"
            onClick={() => handleCategoryClick('All')}
            className="text-[11px] uppercase tracking-[0.2em] font-semibold text-[var(--dw-text)] hover:text-[var(--dw-accent)] transition-colors inline-flex items-center gap-2 self-start sm:self-auto"
          >
            <span>View Full Catalog ({products.length})</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-12">
          {products.map((product) => {
            const isSaved = savedProductIds.includes(product.id);
            return (
              <article key={product.id} className="group flex flex-col">
                <div
                  onClick={() => onSelectProduct(product)}
                  className="relative aspect-[3/4] bg-[var(--dw-surface-subtle)] overflow-hidden cursor-pointer"
                >
                  <img
                    src={product.images[0]?.url}
                    alt={product.images[0]?.alt || product.name}
                    className="w-full h-full object-cover object-center group-hover:scale-[1.03] transition-transform duration-700"
                    loading="lazy"
                  />

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleSave(product.id);
                    }}
                    aria-label={isSaved ? 'Remove from saved pieces' : 'Save piece'}
                    className={`absolute top-3 right-3 w-10 h-10 flex items-center justify-center transition-colors ${
                      isSaved
                        ? 'bg-[var(--dw-accent)] text-[var(--dw-accent-ink)]'
                        : 'bg-[var(--dw-bg)]/85 text-[var(--dw-text)] hover:bg-[var(--dw-bg)]'
                    }`}
                  >
                    <Heart className={`w-4 h-4 ${isSaved ? 'fill-current' : 'stroke-[1.6]'}`} />
                  </button>
                </div>

                <div className="pt-4 flex flex-col gap-1.5">
                  <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.18em] text-[var(--dw-text-muted)]">
                    <span>{product.category}</span>
                    {product.isCustomizable && (
                      <span className="text-[var(--dw-accent)]">Personalizable</span>
                    )}
                  </div>

                  <div className="flex items-baseline justify-between gap-4">
                    <button
                      type="button"
                      onClick={() => onSelectProduct(product)}
                      className="text-left font-serif text-xl text-[var(--dw-text)] hover:text-[var(--dw-accent)] transition-colors leading-snug"
                    >
                      {product.name}
                    </button>
                    <span className="text-sm font-medium tabular-nums shrink-0 text-[var(--dw-text)]">
                      {formatNaira(product.basePriceKobo)}
                    </span>
                  </div>

                  <p className="text-xs text-[var(--dw-text-muted)] line-clamp-1">
                    {product.subtitle}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* 4. Signature Editorial: Shop the Look */}
      <section className="border-y border-[var(--dw-border)] bg-[var(--dw-surface)]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-16 sm:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <div className="lg:col-span-6 aspect-[3/4] bg-[var(--dw-surface-subtle)] overflow-hidden">
              <img
                src={LOOK_EDITORIAL_IMG}
                alt="The Lagos Atelier Ensemble editorial look"
                className="w-full h-full object-cover object-top"
                loading="lazy"
              />
            </div>

            <div className="lg:col-span-6 space-y-7">
              <div className="space-y-3">
                <span className="text-[11px] uppercase tracking-[0.26em] text-[var(--dw-accent)]">
                  Editorial Ensemble · Look 01
                </span>
                <h2 className="font-serif text-3xl sm:text-5xl leading-[1.06]">
                  The Lagos Atelier Ensemble
                </h2>
                <p className="text-sm text-[var(--dw-text-muted)] leading-relaxed max-w-lg">
                  {SIGNATURE_LOOK.description} Select sizes for each garment individually or bundle the complete three-piece silhouette in one step.
                </p>
              </div>

              <div className="divide-y divide-[var(--dw-border)] border-y border-[var(--dw-border)]">
                {SIGNATURE_LOOK.pieces.map((piece, idx) => (
                  <div key={piece.id} className="py-3.5 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-4">
                      <span className="text-[10px] uppercase tracking-[0.2em] text-[var(--dw-text-muted)] tabular-nums">
                        0{idx + 1}
                      </span>
                      <span className="font-serif text-base text-[var(--dw-text)]">
                        {piece.product.name}
                      </span>
                    </div>
                    <span className="tabular-nums font-medium text-[var(--dw-text-muted)]">
                      {formatNaira(piece.product.basePriceKobo)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-6 pt-1">
                <button
                  type="button"
                  onClick={() => onNavigate('look')}
                  className="px-7 py-4 bg-[var(--dw-accent)] text-[var(--dw-accent-ink)] hover:bg-[var(--dw-accent-hover)] text-[11px] uppercase tracking-[0.22em] font-semibold transition-colors inline-flex items-center gap-3"
                >
                  <span>Shop the Look</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <span className="text-xs text-[var(--dw-text-muted)] tabular-nums">
                  Complete Ensemble · ₦285,000
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Atelier Custom Tee Studio Spotlight */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 py-16 sm:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <div className="lg:col-span-6 order-2 lg:order-1 space-y-6">
            <span className="text-[11px] uppercase tracking-[0.26em] text-[var(--dw-accent)]">
              Bespoke Personalization
            </span>
            <h2 className="font-serif text-3xl sm:text-5xl leading-[1.06]">
              Atelier Custom Tee Studio
            </h2>
            <p className="text-sm text-[var(--dw-text-muted)] leading-relaxed max-w-lg">
              Cut from 260 GSM double-mercerized cotton with an architectural boxy drape. Choose your colorway, place subtle tonal monogramming or bold back typography, and preview your piece live before adding it to your bag.
            </p>
            <div className="grid grid-cols-3 gap-4 py-4 border-y border-[var(--dw-border)] text-xs">
              <div>
                <span className="block text-[10px] uppercase tracking-[0.18em] text-[var(--dw-text-muted)]">
                  Fabric Weight
                </span>
                <span className="mt-1 block font-medium">260 GSM Cotton</span>
              </div>
              <div>
                <span className="block text-[10px] uppercase tracking-[0.18em] text-[var(--dw-text-muted)]">
                  Colorways
                </span>
                <span className="mt-1 block font-medium">Chalk, Olive, Ink</span>
              </div>
              <div>
                <span className="block text-[10px] uppercase tracking-[0.18em] text-[var(--dw-text-muted)]">
                  Base Piece
                </span>
                <span className="mt-1 block font-medium tabular-nums">₦26,000</span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('custom')}
              className="px-7 py-4 bg-[var(--dw-text)] text-[var(--dw-bg)] hover:opacity-90 text-[11px] uppercase tracking-[0.22em] font-semibold transition-opacity inline-flex items-center gap-3"
            >
              <span>Open Custom Tee Studio</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="lg:col-span-6 order-1 lg:order-2 aspect-[3/4] bg-[var(--dw-surface-subtle)] overflow-hidden">
            <img
              src={PRODUCT_TEE_IMG}
              alt="Mercerized Heavyweight Essential Tee from Atelier Custom Studio"
              className="w-full h-full object-cover object-center"
              loading="lazy"
            />
          </div>
        </div>
      </section>

      {/* 6. Brand Craft & Ikoyi Atelier Standards */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 pt-4 pb-8">
        <div className="border-t border-[var(--dw-border)] pt-12 grid grid-cols-1 md:grid-cols-3 gap-10 text-xs text-[var(--dw-text-muted)]">
          <div className="space-y-2">
            <span className="text-[10px] uppercase tracking-[0.22em] text-[var(--dw-accent)] font-semibold">
              01 · Climate-First Textiles
            </span>
            <h3 className="font-serif text-xl text-[var(--dw-text)]">
              Normandy Flax &amp; Tropical Wool
            </h3>
            <p className="leading-relaxed">
              Natural long-staple yarns selected for coastal humidity—breathable weave structure with crisp architectural recovery.
            </p>
          </div>
          <div className="space-y-2">
            <span className="text-[10px] uppercase tracking-[0.22em] text-[var(--dw-accent)] font-semibold">
              02 · Ikoyi Showroom Pickup
            </span>
            <h3 className="font-serif text-xl text-[var(--dw-text)]">
              Complimentary Fittings in Lagos
            </h3>
            <p className="leading-relaxed">
              Collect orders directly from our Alexander Avenue atelier or request priority same-week courier dispatch across Lagos and Abuja.
            </p>
          </div>
          <div className="space-y-2">
            <span className="text-[10px] uppercase tracking-[0.22em] text-[var(--dw-accent)] font-semibold">
              03 · Small-Batch Production
            </span>
            <h3 className="font-serif text-xl text-[var(--dw-text)]">
              Transparent Nigerian Pricing
            </h3>
            <p className="leading-relaxed">
              Numbered runs crafted without artificial markdown cycles, with clear Naira pricing and complimentary express courier above ₦100,000.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};
