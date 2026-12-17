import React from 'react';
import { ChevronDown, Heart, Minus, Plus, Star, Zap } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { Product } from '../types';
import { ProductArtwork } from './ProductArtwork';

interface ProductCardProps {
  product: Product;
  compact?: boolean;
}

export const DietaryDot: React.FC<{ type: Product['dietary'] }> = ({ type }) => {
  if (type === 'none') return null;
  const isVeg = type === 'veg';
  return (
    <span
      title={isVeg ? 'Vegetarian' : 'Non-Vegetarian'}
      className={`inline-flex items-center justify-center w-3.5 h-3.5 rounded-[3px] border shrink-0 ${
        isVeg ? 'border-emerald-600' : 'border-red-600'
      }`}
    >
      <span
        className={`w-1.5 h-1.5 rounded-full ${isVeg ? 'bg-emerald-600' : 'bg-red-600'}`}
      />
    </span>
  );
};

export const ProductCard: React.FC<ProductCardProps> = ({ product, compact = false }) => {
  const {
    getSelectedVariant,
    setProductVariant,
    getEffectivePrice,
    superSaverMode,
    getItemQty,
    addToCart,
    incrementItem,
    decrementItem,
    openProductDetail,
    wishlist,
    toggleWishlist,
    selectedAddress,
    getVariantStock,
  } = useStore();

  const variant = getSelectedVariant(product);
  const price = getEffectivePrice(product, variant.id);
  const mrp = variant.mrp;
  const discountPct = mrp > price ? Math.round(((mrp - price) / mrp) * 100) : 0;
  const qty = getItemQty(product.id, variant.id);
  const stock = getVariantStock(product.id, variant.id);
  const outOfStock = stock <= 0;
  const isSaved = wishlist.includes(product.id);
  const eta = Math.max(7, Math.min(18, product.deliveryMins + (selectedAddress.etaMins - 9)));

  return (
    <div
      className={`group relative flex flex-col justify-between bg-white rounded-2xl border border-[#EBE8F2] hover:border-[#D4CBE6] hover:shadow-[0_8px_24px_rgba(46,11,94,0.08)] transition-all p-2.5 sm:p-3 ${
        compact ? 'w-[152px] sm:w-[188px] shrink-0' : 'w-full'
      }`}
    >
      {/* Top Badges */}
      <div className="relative">
        <div
          onClick={() => openProductDetail(product)}
          className={`relative aspect-square w-full rounded-xl bg-[#F7F6FA] flex items-center justify-center overflow-hidden cursor-pointer ${
            product.imageUrl ? 'p-0' : 'p-3'
          }`}
        >
          {discountPct > 0 && (
            <span
              className={`absolute top-1.5 left-1.5 z-10 px-1.5 py-0.5 rounded-md text-[10px] font-extrabold text-white shadow-xs ${
                superSaverMode ? 'bg-[#0B8A3E]' : 'bg-[#2E0B5E]'
              }`}
            >
              {discountPct}% OFF
            </span>
          )}

          <button
            onClick={(e) => {
              e.stopPropagation();
              toggleWishlist(product.id);
            }}
            aria-label="Save item"
            className={`absolute top-1.5 right-1.5 z-10 w-7 h-7 rounded-full flex items-center justify-center transition cursor-pointer ${
              isSaved
                ? 'bg-[#FF3366]/10 text-[#FF3366]'
                : 'bg-white/90 text-slate-400 opacity-90 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:opacity-100 hover:text-[#FF3366]'
            }`}
          >
            <Heart className={`w-3.5 h-3.5 ${isSaved ? 'fill-[#FF3366]' : ''}`} />
          </button>

          <ProductArtwork
            kind={product.artwork}
            accentColor={product.accentColor}
            secondaryColor={product.secondaryColor}
            label={product.brand}
            imageUrl={product.imageUrl}
            alt={product.name}
            className={
              product.imageUrl
                ? 'w-full h-full group-hover:scale-105 transition-transform duration-200'
                : 'w-24 h-24 sm:w-28 sm:h-28 group-hover:scale-105 transition-transform duration-200'
            }
          />

          <span className="absolute bottom-1.5 left-1.5 z-10 inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-white/95 text-[9px] font-extrabold text-[#2E0B5E] shadow-2xs">
            <Zap className="w-2.5 h-2.5 fill-amber-400 text-amber-500" />
            {eta} MINS
          </span>
          {outOfStock ? (
            <span className="absolute bottom-1.5 right-1.5 z-10 px-1.5 py-0.5 rounded-md bg-slate-900/85 text-white text-[9px] font-extrabold">
              OUT OF STOCK
            </span>
          ) : stock <= 4 ? (
            <span className="absolute bottom-1.5 right-1.5 z-10 px-1.5 py-0.5 rounded-md bg-amber-100 text-amber-800 text-[9px] font-extrabold">
              {stock} left
            </span>
          ) : null}
        </div>

        {/* Brand + Veg Indicator + Rating */}
        <div className="mt-2 flex items-center justify-between gap-1">
          <div className="flex items-center gap-1 min-w-0">
            <DietaryDot type={product.dietary} />
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide truncate">
              {product.brand}
            </span>
          </div>
          <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-slate-700 bg-emerald-50 px-1.5 py-0.5 rounded-md shrink-0">
            <Star className="w-2.5 h-2.5 fill-emerald-600 text-emerald-600" />
            {product.rating}
          </span>
        </div>

        {/* Title */}
        <h3
          onClick={() => openProductDetail(product)}
          className="mt-1 text-xs sm:text-[13px] font-bold text-[#1A1625] leading-snug line-clamp-2 min-h-[34px] cursor-pointer hover:text-[#2E0B5E]"
        >
          {product.name}
        </h3>

        {/* Pack Size / Variant Selector */}
        <div className="mt-1.5">
          {product.variants.length > 1 ? (
            <div className="relative inline-block w-full">
              <select
                value={variant.id}
                onChange={(e) => setProductVariant(product.id, e.target.value)}
                className="w-full appearance-none bg-[#F7F6FA] hover:bg-[#EFEBF6] border border-[#E7E2F0] rounded-lg px-2 py-1 pr-6 text-[11px] font-semibold text-slate-700 cursor-pointer focus:outline-none focus:border-[#2E0B5E]"
              >
                {product.variants.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.label}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-3 h-3 text-slate-500 pointer-events-none absolute right-2 top-1/2 -translate-y-1/2" />
            </div>
          ) : (
            <span className="inline-block text-[11px] font-semibold text-slate-500 bg-[#F7F6FA] px-2 py-0.5 rounded-md">
              {variant.label}
            </span>
          )}
        </div>
      </div>

      {/* Price + ADD / Stepper Footer */}
      <div className="mt-3 pt-1.5 flex items-end justify-between gap-2">
        <div>
          {superSaverMode && variant.superSaverPrice < variant.price && (
            <span className="block text-[9px] font-extrabold text-[#0B8A3E] uppercase">
              Super Saver
            </span>
          )}
          <div className="flex items-baseline gap-1.5">
            <span className="text-sm sm:text-base font-extrabold text-[#1A1625]">₹{price}</span>
            {mrp > price && (
              <span className="text-[11px] text-slate-400 line-through">₹{mrp}</span>
            )}
          </div>
        </div>

        {qty === 0 ? (
          <button
            disabled={outOfStock}
            onClick={() => addToCart(product.id, variant.id)}
            className={`min-h-[34px] px-3 sm:px-3.5 py-1.5 rounded-xl border font-extrabold text-xs tracking-wide transition-colors shadow-2xs ${
              outOfStock
                ? 'border-slate-200 bg-slate-100 text-slate-400 cursor-not-allowed'
                : 'border-[#FF3366] text-[#FF3366] hover:bg-[#FF3366] hover:text-white bg-white cursor-pointer'
            }`}
          >
            {outOfStock ? 'SOLD OUT' : 'ADD'}
          </button>
        ) : (
          <div className="flex items-center bg-[#FF3366] text-white rounded-xl shadow-xs overflow-hidden">
            <button
              onClick={() => decrementItem(product.id, variant.id)}
              aria-label="Decrease quantity"
              className="px-2 py-1.5 hover:bg-black/15 transition cursor-pointer"
            >
              <Minus className="w-3.5 h-3.5 stroke-[2.5]" />
            </button>
            <span className="px-1.5 text-xs font-extrabold min-w-[20px] text-center">{qty}</span>
            <button
              disabled={qty >= stock}
              onClick={() => incrementItem(product.id, variant.id)}
              aria-label="Increase quantity"
              className="px-2 py-1.5 hover:bg-black/15 disabled:opacity-45 transition cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
