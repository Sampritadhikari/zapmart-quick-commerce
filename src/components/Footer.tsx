import React from 'react';
import { PackageOpen, ShoppingCart, Smartphone, Zap } from 'lucide-react';
import { CATEGORY_TILES, POPULAR_SEARCH_TAGS } from '../data/couponsAndLocations';
import { useStore } from '../context/StoreContext';

export const Footer: React.FC = () => {
  const {
    products,
    trendingSearches,
    selectedAddress,
    setSearchQuery,
    setSelectedCategoryId,
    openPaanCorner,
    setActiveTab,
    setIsStoreManagerOpen,
    setIsSupportOpen,
    orders,
    openLiveTracker,
  } = useStore();

  const hasActiveOrder = orders.some(
    (o) => o.status !== 'delivered' && o.status !== 'cancelled'
  );

  const jumpToSearch = (term: string) => {
    setSearchQuery(term);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="mt-10 border-t border-[#EBE8F2] bg-white pb-20 md:pb-0">
      {/* "How It Works" 3-Step Section */}
      <section className="max-w-[1320px] mx-auto px-3 sm:px-6 py-10 border-b border-[#EBE8F2]">
        <h2 className="text-center text-xl sm:text-2xl font-extrabold text-[#1A1625] mb-7">
          How <span className="text-[#2E0B5E]">ZapMart</span> Works
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
          <div className="rounded-3xl border border-[#EBE8F2] bg-[#FAF9FC] p-6 text-center space-y-3">
            <div className="w-14 h-14 rounded-2xl bg-[#2E0B5E]/8 text-[#2E0B5E] flex items-center justify-center mx-auto">
              <Smartphone className="w-7 h-7" />
            </div>
            <h3 className="text-base font-extrabold text-[#1A1625]">1. Open ZapMart</h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Choose from {products.length} live items across {CATEGORY_TILES.length} categories
              including ZapMart Cafe, groceries, beauty, and electronics.
            </p>
          </div>

          <div className="rounded-3xl border border-[#EBE8F2] bg-[#FAF9FC] p-6 text-center space-y-3">
            <div className="w-14 h-14 rounded-2xl bg-[#FF3366]/10 text-[#FF3366] flex items-center justify-center mx-auto">
              <ShoppingCart className="w-7 h-7" />
            </div>
            <h3 className="text-base font-extrabold text-[#1A1625]">2. Place an Order</h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Tap ADD to build your basket in seconds, toggle Super Saver deals, and apply
              instant coupon discounts.
            </p>
          </div>

          <div className="rounded-3xl border border-[#EBE8F2] bg-[#FAF9FC] p-6 text-center space-y-3">
            <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center mx-auto">
              <PackageOpen className="w-7 h-7" />
            </div>
            <h3 className="text-base font-extrabold text-[#1A1625]">
              3. Tracked in {selectedAddress.etaMins} Mins
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Packed at your nearest ZapMart dark store and tracked live on Google Maps all the way
              to {selectedAddress.area}.
            </p>
          </div>
        </div>
      </section>

      {/* Dynamic Trending & Directory */}
      <section className="max-w-[1320px] mx-auto px-3 sm:px-6 py-8 space-y-6 border-b border-[#EBE8F2]">
        <div className="space-y-3">
          <h3 className="text-sm font-extrabold text-[#1A1625]">Popular &amp; Live Searches</h3>
          <div className="text-xs text-slate-600 space-y-2 leading-relaxed">
            <p>
              <strong className="text-slate-900 mr-2">Trending Now:</strong>
              {trendingSearches.slice(0, 10).map((p, idx, arr) => (
                <React.Fragment key={p}>
                  <button
                    onClick={() => jumpToSearch(p)}
                    className="hover:text-[#FF3366] cursor-pointer"
                  >
                    {p}
                  </button>
                  {idx < arr.length - 1 && <span className="mx-2 text-slate-300">|</span>}
                </React.Fragment>
              ))}
            </p>
            <p>
              <strong className="text-slate-900 mr-2">Brands:</strong>
              {POPULAR_SEARCH_TAGS.brands.map((b, idx) => (
                <React.Fragment key={b}>
                  <button
                    onClick={() => jumpToSearch(b)}
                    className="hover:text-[#FF3366] cursor-pointer"
                  >
                    {b}
                  </button>
                  {idx < POPULAR_SEARCH_TAGS.brands.length - 1 && (
                    <span className="mx-2 text-slate-300">|</span>
                  )}
                </React.Fragment>
              ))}
            </p>
          </div>
        </div>

        <div>
          <h3 className="text-sm font-extrabold text-[#1A1625] mb-3">Categories</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2 text-xs text-slate-600">
            {CATEGORY_TILES.map((cat) => (
              <button
                key={cat.id}
                onClick={() => {
                  if (cat.isAgeRestricted) {
                    openPaanCorner();
                  } else {
                    setSelectedCategoryId(cat.id);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }
                }}
                className="text-left hover:text-[#FF3366] py-1 cursor-pointer"
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom Brand Footer */}
      <div className="max-w-[1320px] mx-auto px-3 sm:px-6 py-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#2E0B5E] to-[#FF3366] flex items-center justify-center">
              <Zap className="w-4 h-4 text-white fill-white" />
            </div>
            <span className="text-xl font-extrabold text-[#2E0B5E]">
              Zap<span className="text-[#FF3366]">Mart</span>
            </span>
          </div>
          <p className="text-xs text-slate-500">
            © 2026 ZapMart Technologies Pvt. Ltd. · Express {selectedAddress.etaMins}-Minute Quick
            Commerce
          </p>
        </div>

        <div className="flex flex-wrap gap-5 text-xs font-semibold text-slate-600">
          <button
            onClick={() => {
              setActiveTab('all');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="hover:text-[#2E0B5E] cursor-pointer"
          >
            Home
          </button>
          <button
            onClick={() => {
              setActiveTab('cafe');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="hover:text-[#2E0B5E] cursor-pointer"
          >
            ZapMart Cafe
          </button>
          {hasActiveOrder && (
            <button onClick={openLiveTracker} className="hover:text-[#FF3366] cursor-pointer">
              Track Active Order
            </button>
          )}
          <button
            onClick={() => setIsStoreManagerOpen(true)}
            className="hover:text-[#2E0B5E] cursor-pointer"
          >
            Store Manager
          </button>
          <button
            onClick={() => setIsSupportOpen(true)}
            className="text-[#FF3366] font-bold hover:underline cursor-pointer"
          >
            24×7 Support
          </button>
        </div>
      </div>
    </footer>
  );
};
