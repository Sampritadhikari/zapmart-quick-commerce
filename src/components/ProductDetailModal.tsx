import React, { useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Heart,
  Minus,
  Plus,
  ShieldCheck,
  Star,
  Truck,
  X,
  Zap,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductArtwork } from './ProductArtwork';
import { DietaryDot } from './ProductCard';

export const ProductDetailModal: React.FC = () => {
  const {
    products,
    activeProduct,
    closeProductDetail,
    getSelectedVariant,
    setProductVariant,
    getEffectivePrice,
    superSaverMode,
    getItemQty,
    addToCart,
    incrementItem,
    decrementItem,
    wishlist,
    toggleWishlist,
    openProductDetail,
    selectedAddress,
    getVariantStock,
    addProductReview,
    user,
  } = useStore();

  const [showMoreInfo, setShowMoreInfo] = useState(true);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewText, setReviewText] = useState('');
  const [reviewerName, setReviewerName] = useState('');

  if (!activeProduct) return null;

  const variant = getSelectedVariant(activeProduct);
  const price = getEffectivePrice(activeProduct, variant.id);
  const mrp = variant.mrp;
  const discountPct = mrp > price ? Math.round(((mrp - price) / mrp) * 100) : 0;
  const qty = getItemQty(activeProduct.id, variant.id);
  const stock = getVariantStock(activeProduct.id, variant.id);
  const isSaved = wishlist.includes(activeProduct.id);
  const eta = Math.max(
    7,
    Math.min(18, activeProduct.deliveryMins + (selectedAddress.etaMins - 9))
  );

  const similarProducts = products.filter(
    (p) => p.id !== activeProduct.id && (p.categoryId === activeProduct.categoryId || p.tab === activeProduct.tab)
  ).slice(0, 4);

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewText.trim()) return;
    addProductReview(
      activeProduct.id,
      reviewerName.trim() || user?.name || 'Verified Shopper',
      reviewRating,
      reviewText
    );
    setReviewText('');
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-5"
      onClick={closeProductDetail}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-4xl bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden sheet-max-h-92 pb-safe flex flex-col animate-fade-up"
      >
        {/* Top Modal Header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#EBE8F2] bg-white sticky top-0 z-10">
          <div className="text-xs font-semibold text-slate-500 truncate">
            Home <span className="mx-1">/</span> {activeProduct.categoryName}{' '}
            <span className="mx-1">/</span>{' '}
            <span className="text-slate-900 font-bold">{activeProduct.brand}</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => toggleWishlist(activeProduct.id)}
              className={`w-9 h-9 rounded-full border flex items-center justify-center transition cursor-pointer ${
                isSaved
                  ? 'border-[#FF3366] bg-[#FF3366]/10 text-[#FF3366]'
                  : 'border-[#E2DCEB] text-slate-500 hover:text-[#FF3366]'
              }`}
              aria-label="Save item"
            >
              <Heart className={`w-4 h-4 ${isSaved ? 'fill-[#FF3366]' : ''}`} />
            </button>
            <button
              onClick={closeProductDetail}
              className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-700 transition cursor-pointer"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="overflow-y-auto scroll-sheet p-5 sm:p-7 space-y-7">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 sm:gap-8">
            {/* Left Image Studio Stage */}
            <div className="md:col-span-5 space-y-3">
              <div
                className={`relative aspect-square rounded-3xl bg-[#F7F6FA] border border-[#EBE8F2] flex items-center justify-center overflow-hidden ${
                  activeProduct.imageUrl ? 'p-0' : 'p-8'
                }`}
              >
                {discountPct > 0 && (
                  <span className="absolute top-4 left-4 z-10 px-2.5 py-1 rounded-lg bg-[#2E0B5E] text-white text-xs font-extrabold">
                    {discountPct}% OFF
                  </span>
                )}
                <span className="absolute bottom-4 left-4 z-10 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white shadow-xs text-xs font-extrabold text-[#2E0B5E]">
                  <Zap className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
                  Delivery in {eta} mins
                </span>
                <ProductArtwork
                  kind={activeProduct.artwork}
                  accentColor={activeProduct.accentColor}
                  secondaryColor={activeProduct.secondaryColor}
                  label={activeProduct.brand}
                  imageUrl={activeProduct.imageUrl}
                  alt={activeProduct.name}
                  className={activeProduct.imageUrl ? 'w-full h-full' : 'w-48 h-48 sm:w-56 sm:h-56'}
                />
              </div>

              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                  <Truck className="w-4 h-4 text-[#2E0B5E] mx-auto mb-1" />
                  <span className="block text-[10px] font-bold text-slate-700">10 Min Delivery</span>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 mx-auto mb-1" />
                  <span className="block text-[10px] font-bold text-slate-700">Quality Assured</span>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                  <CheckCircle2 className="w-4 h-4 text-[#FF3366] mx-auto mb-1" />
                  <span className="block text-[10px] font-bold text-slate-700">Easy Return</span>
                </div>
              </div>
            </div>

            {/* Right Info & Actions */}
            <div className="md:col-span-7 space-y-5">
              <div>
                <div className="flex items-center gap-2 mb-1.5">
                  <DietaryDot type={activeProduct.dietary} />
                  <span className="text-xs font-extrabold uppercase tracking-wider text-[#2E0B5E]">
                    {activeProduct.brand}
                  </span>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold ml-auto">
                    <Star className="w-3 h-3 fill-emerald-600 text-emerald-600" />
                    {activeProduct.rating} ({activeProduct.reviewCount} ratings)
                  </span>
                </div>
                <h2 className="text-xl sm:text-2xl font-extrabold text-[#1A1625] leading-snug">
                  {activeProduct.name}
                </h2>
              </div>

              {/* Pack Variants */}
              <div>
                <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                  Select Pack / Variant
                </div>
                <div className="flex flex-wrap gap-2.5">
                  {activeProduct.variants.map((v) => {
                    const isSelected = v.id === variant.id;
                    const vPrice = superSaverMode ? v.superSaverPrice : v.price;
                    return (
                      <button
                        key={v.id}
                        onClick={() => setProductVariant(activeProduct.id, v.id)}
                        className={`px-3.5 py-2 rounded-xl border text-left transition cursor-pointer ${
                          isSelected
                            ? 'border-[#FF3366] bg-[#FF3366]/6 ring-2 ring-[#FF3366]/20'
                            : 'border-[#E2DCEB] bg-white hover:border-[#2E0B5E]'
                        }`}
                      >
                        <div className="text-xs font-bold text-slate-900">{v.label}</div>
                        <div className="flex items-baseline gap-1.5 mt-0.5">
                          <span className="text-xs font-extrabold text-[#2E0B5E]">₹{vPrice}</span>
                          {v.mrp > vPrice && (
                            <span className="text-[10px] text-slate-400 line-through">₹{v.mrp}</span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Price & Primary Add to Cart */}
              <div className="p-4 rounded-2xl bg-[#F8F7FB] border border-[#EBE8F2] flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-2xl font-extrabold text-[#1A1625]">₹{price}</span>
                    {mrp > price && (
                      <span className="text-sm text-slate-400 line-through">MRP ₹{mrp}</span>
                    )}
                    {discountPct > 0 && (
                      <span className="text-xs font-extrabold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-md">
                        Save ₹{mrp - price}
                      </span>
                    )}
                  </div>
                  <span className="text-[11px] text-slate-500 block">
                    (Inclusive of all taxes)
                    {superSaverMode ? ' · Super Saver Price Active' : ''}
                  </span>
                  <span
                    className={`text-[11px] font-bold ${
                      stock <= 0 ? 'text-rose-600' : stock <= 4 ? 'text-amber-600' : 'text-emerald-600'
                    }`}
                  >
                    {stock <= 0
                      ? 'Out of stock at nearby dark store'
                      : `${stock} units in stock at ${selectedAddress.area}`}
                  </span>
                </div>

                {qty === 0 ? (
                  <button
                    disabled={stock <= 0}
                    onClick={() => addToCart(activeProduct.id, variant.id)}
                    className="px-7 py-3 rounded-xl bg-[#FF3366] hover:bg-[#e52857] disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-extrabold text-sm shadow-sm transition cursor-pointer"
                  >
                    {stock <= 0 ? 'Out of Stock' : 'Add to Cart'}
                  </button>
                ) : (
                  <div className="flex items-center bg-[#FF3366] text-white rounded-xl shadow-sm overflow-hidden">
                    <button
                      onClick={() => decrementItem(activeProduct.id, variant.id)}
                      className="px-4 py-3 hover:bg-black/15 transition cursor-pointer"
                    >
                      <Minus className="w-4 h-4 stroke-[2.5]" />
                    </button>
                    <span className="px-4 text-sm font-extrabold">{qty}</span>
                    <button
                      disabled={qty >= stock}
                      onClick={() => incrementItem(activeProduct.id, variant.id)}
                      className="px-4 py-3 hover:bg-black/15 disabled:opacity-45 transition cursor-pointer"
                    >
                      <Plus className="w-4 h-4 stroke-[2.5]" />
                    </button>
                  </div>
                )}
              </div>

              {/* Highlights Table */}
              <div className="rounded-2xl border border-[#EBE8F2] overflow-hidden">
                <button
                  onClick={() => setShowMoreInfo((s) => !s)}
                  className="w-full px-4 py-3 bg-[#FAF9FC] flex items-center justify-between text-xs font-extrabold uppercase tracking-wider text-slate-700 cursor-pointer"
                >
                  <span>Product Highlights &amp; Details</span>
                  {showMoreInfo ? (
                    <ChevronUp className="w-4 h-4" />
                  ) : (
                    <ChevronDown className="w-4 h-4" />
                  )}
                </button>
                {showMoreInfo && (
                  <div className="p-4 space-y-3 text-xs sm:text-sm text-slate-600">
                    <p className="leading-relaxed">{activeProduct.description}</p>
                    <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-100">
                      <div>
                        <span className="block text-[11px] font-bold text-slate-400">Key Feature</span>
                        <span className="font-semibold text-slate-800">
                          {activeProduct.highlights.keyFeature}
                        </span>
                      </div>
                      <div>
                        <span className="block text-[11px] font-bold text-slate-400">Shelf Life</span>
                        <span className="font-semibold text-slate-800">
                          {activeProduct.highlights.shelfLife}
                        </span>
                      </div>
                      <div>
                        <span className="block text-[11px] font-bold text-slate-400">Origin</span>
                        <span className="font-semibold text-slate-800">
                          {activeProduct.highlights.origin}
                        </span>
                      </div>
                      <div>
                        <span className="block text-[11px] font-bold text-slate-400">Storage</span>
                        <span className="font-semibold text-slate-800">
                          {activeProduct.highlights.storageTip}
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Customer Reviews + Interactive Review Form */}
              <div className="space-y-3">
                <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                  Verified Customer Reviews ({activeProduct.reviews.length})
                </h4>

                <form
                  onSubmit={handleReviewSubmit}
                  className="p-3.5 rounded-2xl bg-[#FAF9FC] border border-[#EBE8F2] space-y-2.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#2E0B5E]">Rate &amp; Review</span>
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setReviewRating(star)}
                          className="cursor-pointer p-0.5"
                          aria-label={`Rate ${star} stars`}
                        >
                          <Star
                            className={`w-4 h-4 ${
                              star <= reviewRating
                                ? 'fill-amber-400 text-amber-400'
                                : 'text-slate-300'
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="flex flex-col sm:flex-row gap-2">
                    {!user && (
                      <input
                        type="text"
                        value={reviewerName}
                        onChange={(e) => setReviewerName(e.target.value)}
                        placeholder="Your name"
                        className="sm:w-36 px-3 py-1.5 rounded-xl border border-[#E2DCEB] bg-white text-xs focus:outline-none focus:border-[#2E0B5E]"
                      />
                    )}
                    <input
                      type="text"
                      value={reviewText}
                      onChange={(e) => setReviewText(e.target.value)}
                      placeholder="Share your feedback about freshness, taste, or delivery..."
                      className="flex-1 px-3 py-1.5 rounded-xl border border-[#E2DCEB] bg-white text-xs focus:outline-none focus:border-[#2E0B5E]"
                    />
                    <button
                      type="submit"
                      className="px-3.5 py-1.5 rounded-xl bg-[#2E0B5E] hover:bg-[#3f1180] text-white text-xs font-bold cursor-pointer shrink-0"
                    >
                      Post
                    </button>
                  </div>
                </form>

                <div className="space-y-2">
                  {activeProduct.reviews.map((rev) => (
                    <div
                      key={rev.id}
                      className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs space-y-1"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-800 flex items-center gap-1.5">
                          <span>{rev.userName}</span>
                          <span className="inline-flex items-center gap-0.5 text-[10px] bg-emerald-100 text-emerald-700 px-1.5 py-0.2 rounded">
                            {rev.rating}★
                          </span>
                          <span className="text-emerald-600 font-semibold">✓ Verified</span>
                        </span>
                        <span className="text-slate-400">{rev.date}</span>
                      </div>
                      <p className="text-slate-600">{rev.comment}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Similar / Frequently Bought Together */}
          {similarProducts.length > 0 && (
            <div className="pt-4 border-t border-[#EBE8F2]">
              <h3 className="text-base font-extrabold text-[#1A1625] mb-3">
                Frequently Bought Together
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {similarProducts.map((sim) => {
                  const sv = sim.variants[0];
                  const sPrice = superSaverMode ? sv.superSaverPrice : sv.price;
                  const sQty = getItemQty(sim.id, sv.id);
                  return (
                    <div
                      key={sim.id}
                      className="p-2.5 rounded-2xl border border-[#EBE8F2] bg-white flex flex-col justify-between gap-2"
                    >
                      <div
                        onClick={() => openProductDetail(sim)}
                        className="cursor-pointer flex items-center gap-2.5"
                      >
                        <div
                          className={`w-12 h-12 rounded-xl bg-[#F7F6FA] shrink-0 overflow-hidden ${
                            sim.imageUrl ? 'p-0' : 'p-1'
                          }`}
                        >
                          <ProductArtwork
                            kind={sim.artwork}
                            accentColor={sim.accentColor}
                            secondaryColor={sim.secondaryColor}
                            imageUrl={sim.imageUrl}
                            alt={sim.name}
                          />
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-slate-800 line-clamp-2">
                            {sim.name}
                          </div>
                          <div className="text-[11px] text-slate-400">{sv.label}</div>
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-extrabold text-slate-900">₹{sPrice}</span>
                        {sQty === 0 ? (
                          <button
                            onClick={() => addToCart(sim.id, sv.id)}
                            className="px-3 py-1 rounded-lg border border-[#FF3366] text-[#FF3366] text-[11px] font-extrabold hover:bg-[#FF3366] hover:text-white transition cursor-pointer"
                          >
                            ADD
                          </button>
                        ) : (
                          <span className="text-[11px] font-extrabold text-emerald-700">
                            {sQty} in cart
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
