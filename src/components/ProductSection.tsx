import React, { useMemo, useRef, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, SlidersHorizontal, Tag } from 'lucide-react';
import { Product } from '../types';
import { ProductCard } from './ProductCard';

interface ProductCarouselProps {
  title: string;
  subtitle?: string;
  products: Product[];
  badgeText?: string;
  onSeeAll?: () => void;
}

export const ProductCarousel: React.FC<ProductCarouselProps> = ({
  title,
  subtitle,
  products,
  badgeText,
  onSeeAll,
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  if (products.length === 0) return null;

  const scrollBy = (offset: number) => {
    scrollRef.current?.scrollBy({ left: offset, behavior: 'smooth' });
  };

  return (
    <section className="max-w-[1320px] mx-auto px-3 sm:px-6 py-4">
      <div className="flex items-end justify-between gap-3 mb-3.5">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-lg sm:text-xl font-extrabold text-[#1A1625]">{title}</h2>
            {badgeText && (
              <span className="px-2 py-0.5 rounded-full bg-[#FF3366]/10 text-[#FF3366] text-[10px] font-extrabold uppercase">
                {badgeText}
              </span>
            )}
          </div>
          {subtitle && <p className="text-xs sm:text-sm text-slate-500 mt-0.5">{subtitle}</p>}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div className="hidden sm:flex items-center gap-1.5">
            <button
              onClick={() => scrollBy(-420)}
              aria-label="Scroll left"
              className="w-8 h-8 rounded-full border border-[#E2DCEB] bg-white hover:border-[#2E0B5E] flex items-center justify-center text-slate-700 transition cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => scrollBy(420)}
              aria-label="Scroll right"
              className="w-8 h-8 rounded-full border border-[#E2DCEB] bg-white hover:border-[#2E0B5E] flex items-center justify-center text-slate-700 transition cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {onSeeAll && (
            <button
              onClick={onSeeAll}
              className="inline-flex items-center gap-1 text-xs sm:text-sm font-extrabold text-[#FF3366] hover:text-[#d92150] transition cursor-pointer"
            >
              <span>See All</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      <div
        ref={scrollRef}
        className="flex gap-3 overflow-x-auto no-scrollbar pb-2 scroll-smooth"
      >
        {products.map((product) => (
          <ProductCard key={product.id} product={product} compact />
        ))}
      </div>
    </section>
  );
};

type SortKey = 'relevance' | 'price_asc' | 'price_desc' | 'discount' | 'rating';

interface ProductGridProps {
  title: string;
  subtitle?: string;
  products: Product[];
  superSaverMode: boolean;
  onReset?: () => void;
}

export const ProductGrid: React.FC<ProductGridProps> = ({
  title,
  subtitle,
  products,
  superSaverMode,
  onReset,
}) => {
  const [sortBy, setSortBy] = useState<SortKey>('relevance');
  const [under99Only, setUnder99Only] = useState(false);
  const [vegOnly, setVegOnly] = useState(false);

  const filteredAndSorted = useMemo(() => {
    const getPrice = (p: Product) => {
      const v = p.variants[0];
      return superSaverMode ? v.superSaverPrice : v.price;
    };
    const getDiscount = (p: Product) => {
      const v = p.variants[0];
      const pr = superSaverMode ? v.superSaverPrice : v.price;
      return v.mrp > pr ? ((v.mrp - pr) / v.mrp) * 100 : 0;
    };

    let list = products.filter((p) => {
      if (under99Only && getPrice(p) > 99) return false;
      if (vegOnly && p.dietary !== 'veg') return false;
      return true;
    });

    if (sortBy === 'price_asc') {
      list = [...list].sort((a, b) => getPrice(a) - getPrice(b));
    } else if (sortBy === 'price_desc') {
      list = [...list].sort((a, b) => getPrice(b) - getPrice(a));
    } else if (sortBy === 'discount') {
      list = [...list].sort((a, b) => getDiscount(b) - getDiscount(a));
    } else if (sortBy === 'rating') {
      list = [...list].sort((a, b) => b.rating - a.rating);
    }
    return list;
  }, [products, sortBy, under99Only, vegOnly, superSaverMode]);

  return (
    <section className="max-w-[1320px] mx-auto px-3 sm:px-6 py-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl sm:text-2xl font-extrabold text-[#1A1625]">{title}</h1>
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600">
              {filteredAndSorted.length} items
            </span>
          </div>
          {subtitle && <p className="text-sm text-slate-500 mt-0.5">{subtitle}</p>}
        </div>

        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 sm:flex-wrap sm:overflow-visible">
          <button
            onClick={() => setUnder99Only((v) => !v)}
            className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-bold border transition cursor-pointer flex items-center gap-1 whitespace-nowrap ${
              under99Only
                ? 'bg-[#2E0B5E] border-[#2E0B5E] text-white'
                : 'bg-white border-[#E2DCEB] text-slate-700 hover:border-[#2E0B5E]'
            }`}
          >
            <Tag className="w-3 h-3" /> Under ₹99
          </button>

          <button
            onClick={() => setVegOnly((v) => !v)}
            className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-bold border transition cursor-pointer whitespace-nowrap ${
              vegOnly
                ? 'bg-emerald-600 border-emerald-600 text-white'
                : 'bg-white border-[#E2DCEB] text-slate-700 hover:border-emerald-600'
            }`}
          >
            Veg Only
          </button>

          <div className="shrink-0 flex items-center gap-1.5 bg-white border border-[#E2DCEB] rounded-full px-3 py-1.5">
            <SlidersHorizontal className="w-3.5 h-3.5 text-slate-500" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortKey)}
              className="text-xs font-bold text-slate-700 bg-transparent focus:outline-none cursor-pointer"
            >
              <option value="relevance">Sort: Relevance</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="discount">Highest Discount</option>
              <option value="rating">Top Rated</option>
            </select>
          </div>

          {onReset && (
            <button
              onClick={onReset}
              className="px-3 py-1.5 rounded-full text-xs font-bold text-[#FF3366] hover:bg-[#FF3366]/8 transition cursor-pointer"
            >
              Clear Filter
            </button>
          )}
        </div>
      </div>

      {filteredAndSorted.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[#D8D0E7] bg-[#FAF9FC] py-14 px-6 text-center space-y-3">
          <p className="text-lg font-extrabold text-[#2E0B5E]">No matching products found</p>
          <p className="text-sm text-slate-500 max-w-md mx-auto">
            Try removing active filters or searching for everyday staples like milk, coffee,
            strawberries, or chips.
          </p>
          {onReset && (
            <button
              onClick={() => {
                setUnder99Only(false);
                setVegOnly(false);
                onReset();
              }}
              className="px-5 py-2.5 rounded-xl bg-[#FF3366] text-white text-sm font-bold hover:bg-[#e52957] transition cursor-pointer"
            >
              Browse All Products
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-2.5 sm:gap-4">
          {filteredAndSorted.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </section>
  );
};
