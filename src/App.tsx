import React, { useEffect, useMemo } from 'react';
import { Coffee, Shirt, Smartphone, Sparkles, Sprout, Tag, ToyBrick, Zap } from 'lucide-react';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutModal } from './components/CheckoutModal';
import { CouponModal } from './components/CouponModal';
import { FloatingCartBar } from './components/FloatingCartBar';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HeroAndCategories } from './components/HeroAndCategories';
import { LocationModal } from './components/LocationModal';
import { LoginModal } from './components/LoginModal';
import { MobileBottomNav } from './components/MobileBottomNav';
import { OrderTrackingModal } from './components/OrderTrackingModal';
import { PaanGateModal } from './components/PaanGateModal';
import { ProductDetailModal } from './components/ProductDetailModal';
import { ProductCarousel, ProductGrid } from './components/ProductSection';
import { ProfileDrawer } from './components/ProfileDrawer';
import { StoreManagerModal } from './components/StoreManagerModal';
import { SupportModal } from './components/SupportModal';
import { useStore } from './context/StoreContext';
import { CATEGORY_TILES } from './data/couponsAndLocations';
import { Product, StoreTabId } from './types';

const TAB_BANNERS: Record<
  Exclude<StoreTabId, 'all'>,
  { title: string; subtitle: string; gradient: string; icon: React.ReactNode }
> = {
  cafe: {
    title: 'ZapMart Cafe — Freshly Brewed in 10 Mins',
    subtitle: 'Barista cold coffees, flaky croissants, sandwiches & piping hot Maggi.',
    gradient: 'from-[#451A03] via-[#78350F] to-[#B45309]',
    icon: <Coffee className="w-6 h-6" />,
  },
  fresh: {
    title: 'Farm Fresh Fruits, Vegetables & Dairy',
    subtitle: 'Handpicked morning harvest, chilled milk, eggs & artisan breads.',
    gradient: 'from-emerald-800 via-emerald-700 to-teal-700',
    icon: <Sprout className="w-6 h-6" />,
  },
  home: {
    title: 'Home, Kitchen & Cleaning Essentials',
    subtitle: 'Detergents, dishwash gels, spin mops & batteries delivered fast.',
    gradient: 'from-sky-800 via-blue-700 to-indigo-800',
    icon: <Sparkles className="w-6 h-6" />,
  },
  toys: {
    title: 'Toys, Board Games & Gifting Express',
    subtitle: 'Last-minute birthday gifts, UNO decks, building bricks & plushies.',
    gradient: 'from-orange-600 via-amber-600 to-rose-600',
    icon: <ToyBrick className="w-6 h-6" />,
  },
  electronics: {
    title: 'Electronics & Smart Gadgets in 10 Mins',
    subtitle: 'ANC earbuds, fast power banks, adapters & urgent tech lifesavers.',
    gradient: 'from-slate-900 via-[#2E0B5E] to-indigo-900',
    icon: <Zap className="w-6 h-6" />,
  },
  mobiles: {
    title: 'Mobile Accessories & Fast Charging',
    subtitle: 'Braided USB-C cables, 20W PD chargers & MagSafe protective cases.',
    gradient: 'from-indigo-900 via-violet-800 to-purple-800',
    icon: <Smartphone className="w-6 h-6" />,
  },
  beauty: {
    title: 'Skincare, Sunscreens & Everyday Beauty',
    subtitle: '100% authentic serums, SPF 50 sunscreens, cleansers & lip masks.',
    gradient: 'from-rose-700 via-pink-700 to-fuchsia-800',
    icon: <Sparkles className="w-6 h-6" />,
  },
  fashion: {
    title: 'Fashion & Everyday Lifestyle Picks',
    subtitle: 'UV400 sunglasses, washed cotton caps & heavyweight canvas totes.',
    gradient: 'from-zinc-900 via-slate-800 to-stone-900',
    icon: <Shirt className="w-6 h-6" />,
  },
};

export function App() {
  const {
    products,
    recentViewedIds,
    orders,
    activeTab,
    setActiveTab,
    selectedCategoryId,
    setSelectedCategoryId,
    searchQuery,
    setSearchQuery,
    superSaverMode,
    paanVerified,
    isCartOpen,
    setIsCartOpen,
    isLocationOpen,
    setIsLocationOpen,
    isLoginOpen,
    setIsLoginOpen,
    isProfileOpen,
    setIsProfileOpen,
    isCouponOpen,
    setIsCouponOpen,
    isCheckoutOpen,
    setIsCheckoutOpen,
    isPaanGateOpen,
    setIsPaanGateOpen,
    isStoreManagerOpen,
    setIsStoreManagerOpen,
    isSupportOpen,
    setIsSupportOpen,
    isTrackerOpen,
    setIsTrackerOpen,
    activeProduct,
    closeProductDetail,
  } = useStore();

  const anyModalOpen = Boolean(
    isCartOpen ||
      isLocationOpen ||
      isLoginOpen ||
      isProfileOpen ||
      isCouponOpen ||
      isCheckoutOpen ||
      isPaanGateOpen ||
      isStoreManagerOpen ||
      isSupportOpen ||
      isTrackerOpen ||
      activeProduct
  );

  // Unified cross-OS scroll lock (prevents Windows/Linux layout shift + background iOS/Android scroll) & Escape close
  useEffect(() => {
    if (!anyModalOpen) return;
    const prevOverflow = document.body.style.overflow;
    const prevPaddingRight = document.body.style.paddingRight;
    const scrollbarWidth = Math.max(0, window.innerWidth - document.documentElement.clientWidth);

    document.body.style.overflow = 'hidden';
    if (scrollbarWidth > 0) {
      document.body.style.paddingRight = `${scrollbarWidth}px`;
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (isSupportOpen) setIsSupportOpen(false);
      else if (isCouponOpen) setIsCouponOpen(false);
      else if (isTrackerOpen) setIsTrackerOpen(false);
      else if (isStoreManagerOpen) setIsStoreManagerOpen(false);
      else if (isPaanGateOpen) setIsPaanGateOpen(false);
      else if (isLoginOpen) setIsLoginOpen(false);
      else if (isLocationOpen) setIsLocationOpen(false);
      else if (isCheckoutOpen) setIsCheckoutOpen(false);
      else if (activeProduct) closeProductDetail();
      else if (isCartOpen) setIsCartOpen(false);
      else if (isProfileOpen) setIsProfileOpen(false);
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.body.style.paddingRight = prevPaddingRight;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [
    anyModalOpen,
    isSupportOpen,
    setIsSupportOpen,
    isCouponOpen,
    setIsCouponOpen,
    isTrackerOpen,
    setIsTrackerOpen,
    isStoreManagerOpen,
    setIsStoreManagerOpen,
    isPaanGateOpen,
    setIsPaanGateOpen,
    isLoginOpen,
    setIsLoginOpen,
    isLocationOpen,
    setIsLocationOpen,
    isCheckoutOpen,
    setIsCheckoutOpen,
    activeProduct,
    closeProductDetail,
    isCartOpen,
    setIsCartOpen,
    isProfileOpen,
    setIsProfileOpen,
  ]);

  const visibleProducts = useMemo(
    () =>
      products.filter((p) => {
        if (p.isAgeRestricted && !paanVerified && selectedCategoryId !== 'paan-corner') {
          return false;
        }
        return true;
      }),
    [products, paanVerified, selectedCategoryId]
  );

  // Search filtering
  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.categoryName.toLowerCase().includes(q) ||
        p.tags.some((t) => t.toLowerCase().includes(q))
    );
  }, [searchQuery, products]);

  // Category or Tab filtering
  const selectedCategoryObj = CATEGORY_TILES.find((c) => c.id === selectedCategoryId);

  const filteredProducts = useMemo(() => {
    if (selectedCategoryId) {
      return products.filter((p) => p.categoryId === selectedCategoryId);
    }
    if (activeTab !== 'all') {
      return visibleProducts.filter((p) => p.tab === activeTab);
    }
    return visibleProducts;
  }, [activeTab, selectedCategoryId, visibleProducts, products]);

  // Curated & Dynamic Home Sections
  const recentlyViewedProducts = useMemo(
    () =>
      recentViewedIds
        .map((id) => products.find((p) => p.id === id))
        .filter((p): p is Product => Boolean(p)),
    [recentViewedIds, products]
  );

  const orderAgainProducts = useMemo(() => {
    const seen = new Set<string>();
    const list: Product[] = [];
    for (const o of orders) {
      for (const it of o.items) {
        if (seen.has(it.productId)) continue;
        const found = products.find((p) => p.id === it.productId);
        if (found) {
          seen.add(it.productId);
          list.push(found);
        }
      }
    }
    return list.slice(0, 8);
  }, [orders, products]);

  const cafeProducts = useMemo(() => products.filter((p) => p.tab === 'cafe'), [products]);
  const fruitsVegProducts = useMemo(
    () => products.filter((p) => p.categoryId === 'fruits-veg'),
    [products]
  );
  const dairyBreadProducts = useMemo(
    () => products.filter((p) => p.categoryId === 'dairy-bread'),
    [products]
  );
  const munchiesSweetProducts = useMemo(
    () =>
      products.filter(
        (p) =>
          p.categoryId === 'munchies' ||
          p.categoryId === 'sweet-cravings' ||
          p.categoryId === 'ice-creams'
      ),
    [products]
  );
  const drinksProducts = useMemo(
    () => products.filter((p) => p.categoryId === 'cold-drinks'),
    [products]
  );
  const staplesProducts = useMemo(
    () => products.filter((p) => p.categoryId === 'atta-rice-oil'),
    [products]
  );
  const techBeautyHomeProducts = useMemo(
    () =>
      products.filter(
        (p) =>
          p.tab === 'electronics' ||
          p.tab === 'mobiles' ||
          p.tab === 'beauty' ||
          p.tab === 'home' ||
          p.tab === 'toys'
      ),
    [products]
  );

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#1A1625]">
      <Header />

      {/* Super Saver Active Strip */}
      {superSaverMode && (
        <div className="bg-emerald-700 text-white text-xs py-2 px-4 flex items-center justify-center gap-2 font-bold">
          <Tag className="w-3.5 h-3.5 text-amber-300" />
          <span>
            Super Saver Mode Active — Showing discounted wholesale prices across every category!
          </span>
        </div>
      )}

      <main className="flex-1 pb-24 md:pb-16">
        {searchQuery.trim() ? (
          <ProductGrid
            title={`Search results for "${searchQuery}"`}
            subtitle="Instant dark-store inventory match"
            products={searchResults}
            superSaverMode={superSaverMode}
            onReset={() => setSearchQuery('')}
          />
        ) : selectedCategoryId ? (
          <>
            <HeroAndCategories />
            <ProductGrid
              title={selectedCategoryObj?.name || 'Category'}
              subtitle="Delivered to your doorstep in 10 minutes"
              products={filteredProducts}
              superSaverMode={superSaverMode}
              onReset={() => setSelectedCategoryId(null)}
            />
          </>
        ) : activeTab !== 'all' ? (
          <>
            <section className="max-w-[1320px] mx-auto px-3 sm:px-6 pt-5">
              <div
                className={`rounded-3xl bg-gradient-to-r ${TAB_BANNERS[activeTab].gradient} text-white p-6 sm:p-8 flex items-center justify-between gap-4 shadow-md`}
              >
                <div className="space-y-2">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 text-xs font-extrabold">
                    {TAB_BANNERS[activeTab].icon}
                    <span>10-MIN EXPRESS</span>
                  </div>
                  <h1 className="text-2xl sm:text-3xl font-extrabold">
                    {TAB_BANNERS[activeTab].title}
                  </h1>
                  <p className="text-xs sm:text-sm text-white/85 max-w-xl">
                    {TAB_BANNERS[activeTab].subtitle}
                  </p>
                </div>
                <button
                  onClick={() => setActiveTab('all')}
                  className="hidden sm:inline-flex shrink-0 px-4 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-bold cursor-pointer"
                >
                  ← Back to All
                </button>
              </div>
            </section>
            <ProductGrid
              title={TAB_BANNERS[activeTab].title}
              products={filteredProducts}
              superSaverMode={superSaverMode}
              onReset={() => setActiveTab('all')}
            />
          </>
        ) : (
          /* Default Full Zepto-like Home Storefront */
          <>
            <HeroAndCategories />

            {orderAgainProducts.length > 0 && (
              <ProductCarousel
                title="Order Again · Your Favorites"
                subtitle="1-tap restock from your previous orders"
                badgeText="REORDER"
                products={orderAgainProducts}
              />
            )}

            {recentlyViewedProducts.length > 0 && (
              <ProductCarousel
                title="Recently Viewed"
                subtitle="Pick up right where you left off"
                products={recentlyViewedProducts}
              />
            )}

            <ProductCarousel
              title="ZapMart Cafe · Freshly Prepared"
              subtitle="Cold coffees, flaky croissants & hot snacks in 10 mins"
              badgeText="BESTSELLERS"
              products={cafeProducts}
              onSeeAll={() => setActiveTab('cafe')}
            />

            <ProductCarousel
              title="Fresh Fruits & Vegetables"
              subtitle="Handpicked daily from farms to your kitchen"
              products={fruitsVegProducts}
              onSeeAll={() => setSelectedCategoryId('fruits-veg')}
            />

            <ProductCarousel
              title="Dairy, Bread & Eggs"
              subtitle="Morning essentials delivered chilled"
              products={dairyBreadProducts}
              onSeeAll={() => setSelectedCategoryId('dairy-bread')}
            />

            {/* Mid-Page Promo Split Strip */}
            <section className="max-w-[1320px] mx-auto px-3 sm:px-6 py-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div
                  onClick={() => setActiveTab('electronics')}
                  className="rounded-3xl bg-gradient-to-r from-[#1E1B4B] to-[#4338CA] text-white p-6 flex items-center justify-between gap-4 cursor-pointer group hover:shadow-lg transition"
                >
                  <div className="space-y-1.5 min-w-0">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-white/15 text-indigo-200">
                      Urgent Tech Delivery
                    </span>
                    <h3 className="text-xl font-extrabold">Earbuds, Cables &amp; Power Banks</h3>
                    <p className="text-xs text-indigo-100">
                      Need a charger right now? Get it in 10 minutes.
                    </p>
                    <span className="inline-block mt-1 px-4 py-2 rounded-xl bg-white text-[#1E1B4B] text-xs font-extrabold group-hover:scale-105 transition">
                      Shop Tech →
                    </span>
                  </div>
                  <div className="hidden sm:flex items-center -space-x-3 shrink-0">
                    <img
                      src="/images/products/elec-boat-airdopes.jpg"
                      alt="TWS Earbuds"
                      className="w-16 h-16 rounded-2xl object-cover bg-white p-0.5 shadow-md -rotate-6 border border-white/20"
                    />
                    <img
                      src="/images/products/elec-powerbank.jpg"
                      alt="Power Bank"
                      className="w-16 h-16 rounded-2xl object-cover bg-white p-0.5 shadow-lg rotate-6 border border-white/20"
                    />
                  </div>
                </div>

                <div
                  onClick={() => setActiveTab('beauty')}
                  className="rounded-3xl bg-gradient-to-r from-[#831843] to-[#DB2777] text-white p-6 flex items-center justify-between gap-4 cursor-pointer group hover:shadow-lg transition"
                >
                  <div className="space-y-1.5 min-w-0">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-white/15 text-pink-200">
                      100% Authentic
                    </span>
                    <h3 className="text-xl font-extrabold">Skincare, SPF &amp; Serums</h3>
                    <p className="text-xs text-pink-100">
                      Minimalist, Plum, Cetaphil &amp; Laneige delivered fast.
                    </p>
                    <span className="inline-block mt-1 px-4 py-2 rounded-xl bg-white text-[#831843] text-xs font-extrabold group-hover:scale-105 transition">
                      Explore →
                    </span>
                  </div>
                  <div className="hidden sm:flex items-center shrink-0">
                    <img
                      src="/images/products/beauty-cetaphil.jpg"
                      alt="Skincare Cleanser"
                      className="w-20 h-20 rounded-2xl object-cover bg-white shadow-lg rotate-3 border-2 border-white/25"
                    />
                  </div>
                </div>
              </div>
            </section>

            <ProductCarousel
              title="Munchies, Chocolates & Ice Creams"
              subtitle="Late-night cravings & party snacks sorted"
              products={munchiesSweetProducts}
              onSeeAll={() => setSelectedCategoryId('munchies')}
            />

            <ProductCarousel
              title="Cold Drinks, Juices & Hydration"
              subtitle="Served chilled from our cold-chain hubs"
              products={drinksProducts}
              onSeeAll={() => setSelectedCategoryId('cold-drinks')}
            />

            <ProductCarousel
              title="Super Saver Monthly Staples"
              subtitle="Atta, Basmati Rice, Sunflower Oil & Unpolished Dals"
              badgeText="SAVE BIG"
              products={staplesProducts}
              onSeeAll={() => setSelectedCategoryId('atta-rice-oil')}
            />

            <ProductCarousel
              title="Electronics, Beauty, Home & Toys"
              subtitle="Everything beyond groceries in 10 minutes"
              products={techBeautyHomeProducts}
              onSeeAll={() => setActiveTab('electronics')}
            />
          </>
        )}
      </main>

      <Footer />

      {/* Floating Cart Bar, Mobile Bottom Nav & Toasts */}
      <FloatingCartBar />
      <MobileBottomNav />

      {/* Modals & Drawers */}
      <ProductDetailModal />
      <CartDrawer />
      <CouponModal />
      <CheckoutModal />
      <LocationModal />
      <LoginModal />
      <ProfileDrawer />
      <OrderTrackingModal />
      <PaanGateModal />
      <StoreManagerModal />
      <SupportModal />
    </div>
  );
}

export default App;
