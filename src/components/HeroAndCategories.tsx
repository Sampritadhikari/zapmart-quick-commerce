import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Coffee,
  Crown,
  ShieldCheck,
  Sparkles,
  Sprout,
  Tag,
  Zap,
} from 'lucide-react';
import { CATEGORY_TILES } from '../data/couponsAndLocations';
import { useStore } from '../context/StoreContext';
import { ProductArtwork } from './ProductArtwork';
import { copyToClipboard } from '../utils/platform';

interface HeroSlide {
  id: string;
  badge: string;
  badgeIcon: React.ReactNode;
  titlePrefix: string;
  titleHighlight: string;
  subtitle: string;
  ctaLabel: string;
  couponHint: string;
  gradient: string;
  primaryImg: string;
  secondaryImg: string;
  onAction: () => void;
}

export const HeroAndCategories: React.FC = () => {
  const {
    products,
    setActiveTab,
    selectedCategoryId,
    setSelectedCategoryId,
    superSaverMode,
    toggleSuperSaver,
    openPaanCorner,
    user,
    activateDailyPass,
    selectedAddress,
    cartTotals,
    showToast,
  } = useStore();

  const [slideIdx, setSlideIdx] = useState(0);
  const [paused, setPaused] = useState(false);

  const slides = useMemo<HeroSlide[]>(
    () => [
      {
        id: 'cafe',
        badge: 'ZAPMART CAFE · NOW BREWING',
        badgeIcon: <Coffee className="w-3.5 h-3.5" />,
        titlePrefix: 'Vietnamese Cold Coffee & Warm Croissants in',
        titleHighlight: `${selectedAddress.etaMins} Mins`,
        subtitle:
          'Freshly brewed Arabica coffee, crispy sandwiches & hot snacks delivered straight from our hyper-local kitchen.',
        ctaLabel: 'Order Cafe Now',
        couponHint: 'CAFE20',
        gradient: 'from-[#230849] via-[#3A1078] to-[#7B1FA2]',
        primaryImg: '/images/products/cafe-vietnamese-coffee.jpg',
        secondaryImg: '/images/products/cafe-choco-croissant.jpg',
        onAction: () => setActiveTab('cafe'),
      },
      {
        id: 'fresh',
        badge: 'FARM FRESH MORNING HARVEST',
        badgeIcon: <Sprout className="w-3.5 h-3.5" />,
        titlePrefix: 'Alphonso Mangoes, Avocados & Berries in',
        titleHighlight: `${selectedAddress.etaMins} Mins`,
        subtitle:
          'Cold-chain packed produce picked fresh every dawn for Koramangala, Indiranagar & your city.',
        ctaLabel: 'Shop Fresh Harvest',
        couponHint: 'ZAPFIRST',
        gradient: 'from-emerald-900 via-emerald-700 to-teal-700',
        primaryImg: '/images/products/fresh-mango.jpg',
        secondaryImg: '/images/products/fresh-avocado.jpg',
        onAction: () => setSelectedCategoryId('fruits-veg'),
      },
      {
        id: 'tech',
        badge: 'URGENT TECH & GADGETS',
        badgeIcon: <Zap className="w-3.5 h-3.5" />,
        titlePrefix: 'ANC Earbuds, Power Banks & Cables in',
        titleHighlight: `${selectedAddress.etaMins} Mins`,
        subtitle:
          'Forgot your charger or earbuds? Express dark-store dispatch gets tech essentials to your door fast.',
        ctaLabel: 'Explore Electronics',
        couponHint: 'FREEDEL',
        gradient: 'from-slate-950 via-[#1E1B4B] to-indigo-800',
        primaryImg: '/images/products/elec-boat-airdopes.jpg',
        secondaryImg: '/images/products/elec-powerbank.jpg',
        onAction: () => setActiveTab('electronics'),
      },
    ],
    [selectedAddress.etaMins, setActiveTab, setSelectedCategoryId]
  );

  useEffect(() => {
    if (paused) return;
    const id = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % slides.length);
    }, 5000);
    return () => clearInterval(id);
  }, [paused, slides.length]);

  const activeSlide = slides[slideIdx];

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const p of products) {
      counts[p.categoryId] = (counts[p.categoryId] || 0) + 1;
    }
    return counts;
  }, [products]);

  const dynamicPassSavings =
    cartTotals.itemCount > 0 ? Math.max(29, cartTotals.handlingFee + cartTotals.deliveryFee) : 29;

  return (
    <section className="max-w-[1320px] mx-auto px-3 sm:px-6 pt-3.5 sm:pt-5 pb-2 space-y-5 sm:space-y-6">
      {/* Main Dynamic Hero Carousel + Right Quick Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 sm:gap-4">
        {/* Primary Dynamic Hero Carousel */}
        <div
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onClick={activeSlide.onAction}
          className={`lg:col-span-8 relative overflow-hidden rounded-2xl sm:rounded-3xl bg-gradient-to-br ${activeSlide.gradient} text-white p-4 sm:p-8 cursor-pointer group shadow-md transition-all duration-500`}
        >
          <div className="absolute -right-12 -top-12 w-56 h-56 rounded-full bg-[#FF3366]/25 blur-2xl pointer-events-none" />
          <div className="absolute right-8 bottom-0 w-44 h-44 rounded-full bg-amber-400/15 blur-xl pointer-events-none" />

          <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4 sm:gap-6">
            <div className="max-w-lg space-y-2.5 sm:space-y-3">
              <div className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded-full bg-white/15 backdrop-blur-xs text-amber-300 text-[11px] sm:text-xs font-bold tracking-wide">
                {activeSlide.badgeIcon}
                <span>{activeSlide.badge}</span>
              </div>
              <h1 className="text-xl sm:text-4xl font-extrabold leading-tight tracking-tight">
                {activeSlide.titlePrefix}{' '}
                <span className="text-amber-300">{activeSlide.titleHighlight}</span>
              </h1>
              <p className="text-xs sm:text-base text-purple-100/90 max-w-md">
                {activeSlide.subtitle}
              </p>
              <div className="pt-1 flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#FF3366] group-hover:bg-[#ff4977] text-white text-sm font-extrabold shadow-sm transition">
                  {activeSlide.ctaLabel}{' '}
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition" />
                </span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    void copyToClipboard(activeSlide.couponHint).then((ok) => {
                      showToast(
                        ok
                          ? `Copied code ${activeSlide.couponHint} to clipboard!`
                          : `Promo code: ${activeSlide.couponHint}`
                      );
                    });
                  }}
                  className="text-xs font-semibold text-purple-200 hover:text-white bg-white/10 px-3 py-1.5 rounded-lg cursor-pointer"
                  title="Click to copy promo code"
                >
                  Code: <strong className="text-white">{activeSlide.couponHint}</strong>
                </button>
              </div>
            </div>

            <div className="hidden sm:flex items-center justify-center shrink-0 relative pr-2">
              <div className="w-28 h-28 rounded-2xl bg-white/15 backdrop-blur-xs p-1 border border-white/20 -rotate-6 translate-x-3 translate-y-2 shadow-lg overflow-hidden group-hover:-rotate-3 transition-transform">
                <ProductArtwork
                  kind="croissant"
                  accentColor="#B45309"
                  secondaryColor="#FDE68A"
                  imageUrl={activeSlide.secondaryImg}
                  alt={activeSlide.titlePrefix}
                />
              </div>
              <div className="w-36 h-36 rounded-2xl bg-white/15 backdrop-blur-xs p-1.5 border border-white/25 rotate-2 shadow-xl overflow-hidden group-hover:scale-105 transition-transform relative z-10">
                <ProductArtwork
                  kind="coffee-iced"
                  accentColor="#78350F"
                  secondaryColor="#FDE68A"
                  imageUrl={activeSlide.primaryImg}
                  alt={activeSlide.titlePrefix}
                />
              </div>
            </div>
          </div>

          {/* Slide Navigation Dots & Arrows */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative z-10 mt-5 flex items-center justify-between"
          >
            <div className="flex items-center gap-1.5">
              {slides.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSlideIdx(idx)}
                  aria-label={`Go to slide ${idx + 1}`}
                  className={`h-1.5 rounded-full transition-all cursor-pointer ${
                    idx === slideIdx ? 'w-6 bg-white' : 'w-2 bg-white/40 hover:bg-white/65'
                  }`}
                />
              ))}
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setSlideIdx((prev) => (prev - 1 + slides.length) % slides.length)}
                className="w-7 h-7 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center cursor-pointer"
                aria-label="Previous slide"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setSlideIdx((prev) => (prev + 1) % slides.length)}
                className="w-7 h-7 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center cursor-pointer"
                aria-label="Next slide"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Right Side Stacked Quick Cards */}
        <div className="lg:col-span-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3 sm:gap-4">
          <div
            onClick={() => {
              if (!superSaverMode) toggleSuperSaver();
              setSelectedCategoryId('atta-rice-oil');
            }}
            className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-700 to-teal-900 text-white p-4 sm:p-5 cursor-pointer group shadow-sm flex items-center justify-between gap-3"
          >
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[10px] font-extrabold uppercase">
                <Tag className="w-3 h-3" /> {superSaverMode ? 'Active Now' : 'Super Saver'}
              </div>
              <h2 className="text-base sm:text-lg font-extrabold leading-snug">
                Up to 40% OFF Staples
              </h2>
              <p className="text-[11px] sm:text-xs text-emerald-100">
                Lowest prices on Atta, Rice, Oil &amp; Dals
              </p>
            </div>
            <div className="w-16 h-16 sm:w-20 sm:h-20 shrink-0 rounded-xl bg-white/15 p-1 border border-white/15 group-hover:scale-105 transition-transform overflow-hidden">
              <ProductArtwork
                kind="atta-bag"
                accentColor="#D97706"
                secondaryColor="#FEF3C7"
                imageUrl="/images/products/staple-atta.jpg"
                alt="Super Saver Staples"
              />
            </div>
          </div>

          <div
            onClick={openPaanCorner}
            className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#0F3D3E] to-[#116A5B] text-white p-4 sm:p-5 cursor-pointer group shadow-sm flex items-center justify-between gap-3"
          >
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/15 text-emerald-200 text-[10px] font-extrabold uppercase">
                <ShieldCheck className="w-3 h-3" /> 18+ Store
              </div>
              <h2 className="text-base sm:text-lg font-extrabold leading-snug">
                Paan Corner &amp; Mints
              </h2>
              <p className="text-[11px] sm:text-xs text-teal-100">
                Meetha paan, mouth fresheners &amp; mints
              </p>
            </div>
            <div className="w-16 h-16 sm:w-20 sm:h-20 shrink-0 rounded-xl bg-white/15 p-1 border border-white/15 group-hover:scale-105 transition-transform overflow-hidden">
              <ProductArtwork
                kind="paan-box"
                accentColor="#047857"
                secondaryColor="#A7F3D0"
                imageUrl="/images/products/paan-meetha.jpg"
                alt="Paan Corner"
              />
            </div>
          </div>
        </div>
      </div>

      {/* ZapMart Daily Pass Strip */}
      <div className="rounded-2xl border border-amber-200 bg-gradient-to-r from-amber-50 via-yellow-50/70 to-purple-50 px-4 sm:px-6 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 text-white flex items-center justify-center shrink-0 shadow-xs">
            <Crown className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-sm sm:text-base font-extrabold text-[#2E0B5E]">
                ZapMart Daily Pass
              </span>
              {user?.hasDailyPass && (
                <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-emerald-600 text-white">
                  ACTIVE
                </span>
              )}
            </div>
            <p className="text-xs text-slate-600">
              Unlock <strong>₹0 Handling Fee</strong> &amp; unlimited <strong>Free Delivery</strong>{' '}
              on orders above ₹99!
            </p>
          </div>
        </div>
        {!user?.hasDailyPass ? (
          <button
            onClick={activateDailyPass}
            className="shrink-0 px-4 py-2 rounded-xl bg-[#2E0B5E] hover:bg-[#3f1180] text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            <span>Activate Free Trial</span>
          </button>
        ) : (
          <span className="text-xs font-bold text-emerald-700 flex items-center gap-1">
            <Zap className="w-4 h-4 fill-emerald-600 text-emerald-600" /> Saving ₹
            {dynamicPassSavings}+ per order!
          </span>
        )}
      </div>

      {/* Shop by Category Tile Grid */}
      <div id="zap-categories" className="scroll-mt-24">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-base sm:text-xl font-extrabold text-[#1A1625]">
            Shop by Category
          </h2>
          {selectedCategoryId && (
            <button
              onClick={() => setSelectedCategoryId(null)}
              className="text-xs font-bold text-[#FF3366] hover:underline cursor-pointer"
            >
              Show All Categories
            </button>
          )}
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-8 lg:grid-cols-8 gap-2 sm:gap-3.5">
          {CATEGORY_TILES.map((cat) => {
            const isSelected = selectedCategoryId === cat.id;
            const count = categoryCounts[cat.id] || 0;
            return (
              <button
                key={cat.id}
                onClick={() => {
                  if (cat.isAgeRestricted) {
                    openPaanCorner();
                    return;
                  }
                  setSelectedCategoryId(isSelected ? null : cat.id);
                }}
                className={`group flex flex-col items-center text-center p-2 rounded-2xl border transition-all cursor-pointer ${
                  isSelected
                    ? 'border-[#FF3366] bg-[#FF3366]/5 ring-2 ring-[#FF3366]/20'
                    : 'border-transparent hover:border-[#E2DCEB] hover:bg-slate-50/80'
                }`}
              >
                <div
                  className={`relative w-full aspect-square rounded-2xl bg-gradient-to-br ${cat.bgClass} flex items-center justify-center mb-1.5 group-hover:scale-[1.03] transition-transform overflow-hidden ${
                    cat.imageUrl ? 'p-0' : 'p-2.5'
                  }`}
                >
                  {cat.tag && (
                    <span className="absolute top-1.5 right-1.5 z-10 text-[9px] font-extrabold px-1.5 py-0.5 rounded-full bg-[#2E0B5E] text-white">
                      {cat.tag}
                    </span>
                  )}
                  <ProductArtwork
                    kind={cat.artwork}
                    accentColor={cat.accentColor}
                    secondaryColor={cat.secondaryColor}
                    imageUrl={cat.imageUrl}
                    alt={cat.name}
                    className={cat.imageUrl ? 'w-full h-full' : 'w-14 h-14 sm:w-16 sm:h-16'}
                  />
                </div>
                <span className="text-[11px] sm:text-xs font-bold text-slate-800 leading-tight line-clamp-2">
                  {cat.name}
                </span>
                <span className="text-[10px] font-semibold text-slate-400 mt-0.5">
                  {count} {count === 1 ? 'item' : 'items'}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};
