import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Search, X, Heart, ArrowRight } from 'lucide-react';
import { Product } from '../../types/store';
import { formatNaira } from '../../data/mockData';

interface ShopScreenProps {
  products: Product[];
  isLoading?: boolean;
  onSelectProduct: (product: Product) => void;
  savedProductIds: string[];
  onToggleSave: (productId: string) => void;
  selectedCategory: string;
  onSelectCategory: (category: string) => void;
  focusSearchTrigger?: number;
}

const CATEGORIES = ['All', 'Tailoring', 'Outerwear', 'Footwear', 'Essentials', 'Accessories'];
const SIZES = ['All', 'S', 'M', 'L', 'XL', '30', '32', '34', '36', 'EU 41', 'EU 42', 'EU 43', 'EU 44', 'One Size'];
const COLORS = [
  'All',
  'Warm Ivory',
  'Muted Olive',
  'Ink Black',
  'Deep Charcoal',
  'Chalk White',
  'Matte Onyx'
];

export const ShopScreen: React.FC<ShopScreenProps> = ({
  products,
  isLoading = false,
  onSelectProduct,
  savedProductIds,
  onToggleSave,
  selectedCategory,
  onSelectCategory,
  focusSearchTrigger
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSize, setSelectedSize] = useState('All');
  const [selectedColor, setSelectedColor] = useState('All');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc' | 'newest'>('featured');
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (focusSearchTrigger && focusSearchTrigger > 0) {
      setTimeout(() => {
        searchInputRef.current?.focus();
      }, 80);
    }
  }, [focusSearchTrigger]);

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesName = p.name.toLowerCase().includes(q);
        const matchesSub = p.subtitle.toLowerCase().includes(q);
        const matchesCat = p.category.toLowerCase().includes(q);
        if (!matchesName && !matchesSub && !matchesCat) return false;
      }

      if (selectedCategory !== 'All' && p.category !== selectedCategory) {
        return false;
      }

      if (selectedSize !== 'All') {
        const hasSize = p.variants.some((v) => v.size === selectedSize);
        if (!hasSize) return false;
      }

      if (selectedColor !== 'All') {
        const hasColor = p.variants.some((v) => v.colorName.toLowerCase() === selectedColor.toLowerCase());
        if (!hasColor) return false;
      }

      if (inStockOnly) {
        const hasStock = p.variants.some((v) => v.stock > 0);
        if (!hasStock) return false;
      }

      return true;
    }).sort((a, b) => {
      if (sortBy === 'price-asc') return a.basePriceKobo - b.basePriceKobo;
      if (sortBy === 'price-desc') return b.basePriceKobo - a.basePriceKobo;
      if (sortBy === 'newest') return (b.isNewArrival ? 1 : 0) - (a.isNewArrival ? 1 : 0);
      return 0;
    });
  }, [products, searchQuery, selectedCategory, selectedSize, selectedColor, inStockOnly, sortBy]);

  const hasActiveFilters =
    searchQuery !== '' ||
    selectedCategory !== 'All' ||
    selectedSize !== 'All' ||
    selectedColor !== 'All' ||
    inStockOnly;

  const resetFilters = () => {
    setSearchQuery('');
    onSelectCategory('All');
    setSelectedSize('All');
    setSelectedColor('All');
    setInStockOnly(false);
    setSortBy('featured');
  };

  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 py-10 sm:py-14 space-y-10">
      {/* Header & Search */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <span className="text-[11px] uppercase tracking-[0.24em] text-[var(--dw-accent)]">
            Collection Directory
          </span>
          <h1 className="font-serif text-4xl sm:text-5xl text-[var(--dw-text)] mt-1">
            {selectedCategory === 'All' ? 'All Pieces' : selectedCategory}
          </h1>
        </div>

        <div className="relative w-full md:w-80">
          <input
            ref={searchInputRef}
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search tailoring, trench, tee..."
            aria-label="Search pieces"
            className="w-full bg-[var(--dw-surface)] border border-[var(--dw-border)] px-4 py-3 pl-10 pr-9 text-xs text-[var(--dw-text)] placeholder:text-[var(--dw-text-muted)] focus:outline-none focus:border-[var(--dw-accent)] transition-colors"
          />
          <Search className="w-4 h-4 absolute left-3.5 top-3.5 text-[var(--dw-text-muted)]" />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="absolute right-3 top-3 text-[var(--dw-text-muted)] hover:text-[var(--dw-text)]"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Category & Filter Bar */}
      <div className="space-y-4 border-y border-[var(--dw-border)] py-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Category Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => onSelectCategory(cat)}
                className={`px-3.5 py-2 text-xs whitespace-nowrap transition-colors ${
                  selectedCategory === cat
                    ? 'bg-[var(--dw-text)] text-[var(--dw-bg)] font-medium'
                    : 'text-[var(--dw-text-muted)] hover:text-[var(--dw-text)]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Filter Dropdowns & In-Stock */}
          <div className="flex flex-wrap items-center gap-3">
            <label className="flex items-center gap-2 text-xs text-[var(--dw-text-muted)] cursor-pointer select-none py-1.5 pr-1">
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={(e) => setInStockOnly(e.target.checked)}
                className="accent-[var(--dw-accent)] w-3.5 h-3.5"
              />
              <span>In Stock</span>
            </label>

            <select
              value={selectedSize}
              onChange={(e) => setSelectedSize(e.target.value)}
              aria-label="Filter by size"
              className="bg-[var(--dw-surface)] border border-[var(--dw-border)] px-3 py-2 text-xs text-[var(--dw-text)] cursor-pointer focus:outline-none focus:border-[var(--dw-accent)]"
            >
              <option value="All">Size: All</option>
              {SIZES.filter((s) => s !== 'All').map((s) => (
                <option key={s} value={s}>
                  Size: {s}
                </option>
              ))}
            </select>

            <select
              value={selectedColor}
              onChange={(e) => setSelectedColor(e.target.value)}
              aria-label="Filter by tone"
              className="bg-[var(--dw-surface)] border border-[var(--dw-border)] px-3 py-2 text-xs text-[var(--dw-text)] cursor-pointer focus:outline-none focus:border-[var(--dw-accent)]"
            >
              <option value="All">Tone: All</option>
              {COLORS.filter((c) => c !== 'All').map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              aria-label="Sort products"
              className="bg-[var(--dw-surface)] border border-[var(--dw-border)] px-3 py-2 text-xs text-[var(--dw-text)] cursor-pointer focus:outline-none focus:border-[var(--dw-accent)]"
            >
              <option value="featured">Sort: Featured</option>
              <option value="newest">Sort: Newest</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
        </div>
      </div>

      {/* Result Count */}
      <div className="flex items-center justify-between text-xs text-[var(--dw-text-muted)]">
        <div className="flex items-center gap-3">
          <span className="tabular-nums">
            Showing {filteredProducts.length} {filteredProducts.length === 1 ? 'piece' : 'pieces'}
          </span>
          {hasActiveFilters && (
            <>
              <span>·</span>
              <button
                type="button"
                onClick={resetFilters}
                className="text-[var(--dw-accent)] hover:underline font-medium"
              >
                Reset filters
              </button>
            </>
          )}
        </div>
      </div>

      {/* Loading, Empty State, or Product Grid */}
      {isLoading && products.length === 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-12 animate-pulse">
          {[1, 2, 3].map((n) => (
            <div key={n} className="space-y-3">
              <div className="aspect-[3/4] bg-[var(--dw-surface-subtle)]" />
              <div className="h-4 w-2/3 bg-[var(--dw-surface-subtle)]" />
              <div className="h-3 w-1/2 bg-[var(--dw-surface-subtle)]" />
            </div>
          ))}
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="py-20 text-center space-y-4 border border-[var(--dw-border)] bg-[var(--dw-surface)] p-8">
          <p className="font-serif italic text-3xl text-[var(--dw-text-muted)]">
            No pieces match your current selection
          </p>
          <p className="text-xs text-[var(--dw-text-muted)] max-w-sm mx-auto leading-relaxed">
            Try adjusting your size, tone, or search query to explore the rest of our collection.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="px-6 py-3 bg-[var(--dw-text)] text-[var(--dw-bg)] text-[11px] uppercase tracking-[0.2em] font-semibold"
          >
            View All Pieces
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-12">
          {filteredProducts.map((product) => {
            const isSaved = savedProductIds.includes(product.id);
            const totalStock = product.variants.reduce((acc, v) => acc + v.stock, 0);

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
                    aria-label={isSaved ? 'Remove from saved' : 'Save piece'}
                    className={`absolute top-3 right-3 w-10 h-10 flex items-center justify-center transition-colors ${
                      isSaved
                        ? 'bg-[var(--dw-accent)] text-[var(--dw-accent-ink)]'
                        : 'bg-[var(--dw-bg)]/85 text-[var(--dw-text)] hover:bg-[var(--dw-bg)]'
                    }`}
                  >
                    <Heart className={`w-4 h-4 ${isSaved ? 'fill-current' : 'stroke-[1.6]'}`} />
                  </button>

                  {totalStock === 0 && (
                    <div className="absolute bottom-3 left-3 px-2.5 py-1 bg-[#161513]/85 text-[#F7F4EE] text-[10px] uppercase tracking-[0.2em]">
                      Sold Out
                    </div>
                  )}
                </div>

                <div className="pt-4 flex flex-col gap-1.5">
                  <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.18em] text-[var(--dw-text-muted)]">
                    <span>{product.category}</span>
                    <span>{product.variants.length} Options</span>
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

                  <button
                    type="button"
                    onClick={() => onSelectProduct(product)}
                    className="pt-1 text-left text-[11px] uppercase tracking-[0.18em] text-[var(--dw-accent)] font-medium inline-flex items-center gap-1.5 hover:underline"
                  >
                    <span>Select Size</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
