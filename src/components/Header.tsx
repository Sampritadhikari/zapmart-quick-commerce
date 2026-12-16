import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bike,
  ChevronDown,
  Clock,
  Coffee,
  Home,
  LayoutGrid,
  MapPin,
  Minus,
  Plus,
  Search,
  Shirt,
  ShoppingBag,
  SlidersHorizontal,
  Smartphone,
  Sparkles,
  Sprout,
  Tag,
  ToyBrick,
  User,
  Wallet,
  X,
  Zap,
} from 'lucide-react';
import { STORE_TABS, formatRemainingRouteDistance } from '../data/couponsAndLocations';
import { useStore } from '../context/StoreContext';
import { StoreTabId } from '../types';
import { ProductArtwork } from './ProductArtwork';

const TAB_ICONS: Record<StoreTabId, React.ReactNode> = {
  all: <LayoutGrid className="w-4 h-4" />,
  cafe: <Coffee className="w-4 h-4" />,
  home: <Home className="w-4 h-4" />,
  toys: <ToyBrick className="w-4 h-4" />,
  fresh: <Sprout className="w-4 h-4" />,
  electronics: <Zap className="w-4 h-4" />,
  mobiles: <Smartphone className="w-4 h-4" />,
  beauty: <Sparkles className="w-4 h-4" />,
  fashion: <Shirt className="w-4 h-4" />,
};

export const Header: React.FC = () => {
  const {
    products,
    activeTab,
    setActiveTab,
    setSelectedCategoryId,
    searchQuery,
    setSearchQuery,
    recentSearches,
    addRecentSearch,
    removeRecentSearch,
    clearRecentSearches,
    trendingSearches,
    superSaverMode,
    toggleSuperSaver,
    selectedAddress,
    setIsLocationOpen,
    user,
    setIsLoginOpen,
    setIsProfileOpen,
    cartTotals,
    setIsCartOpen,
    orders,
    openLiveTracker,
    getOrderProgress,
    getOrderCheckpoint,
    setIsStoreManagerOpen,
    getSelectedVariant,
    getEffectivePrice,
    getItemQty,
    addToCart,
    incrementItem,
    decrementItem,
    openProductDetail,
    paanVerified,
  } = useStore();

  const [placeholderIndex, setPlaceholderIndex] = useState(0);
  const [searchFocused, setSearchFocused] = useState(false);
  const searchBoxRef = useRef<HTMLDivElement>(null);

  const suggestionsPool = trendingSearches.length > 0 ? trendingSearches : ['Amul Milk', 'Cold Coffee'];

  useEffect(() => {
    const id = setInterval(() => {
      setPlaceholderIndex((prev) => (prev + 1) % suggestionsPool.length);
    }, 2400);
    return () => clearInterval(id);
  }, [suggestionsPool.length]);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target as Node)) {
        setSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const instantMatches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return products
      .filter((p) => {
        if (p.isAgeRestricted && !paanVerified) return false;
        return (
          p.name.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.categoryName.toLowerCase().includes(q) ||
          p.tags.some((t) => t.toLowerCase().includes(q))
        );
      })
      .slice(0, 5);
  }, [searchQuery, products, paanVerified]);

  const activeTrackingOrder = orders.find(
    (o) => o.status !== 'delivered' && o.status !== 'cancelled'
  );

  const handleSelectSuggestion = (term: string) => {
    setSearchQuery(term);
    addRecentSearch(term);
    setSearchFocused(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-[#EBE8F2] shadow-[0_2px_12px_rgba(46,11,94,0.04)]">
      {/* Live order banner if an order is currently in transit */}
      {activeTrackingOrder && (
        <button
          onClick={openLiveTracker}
          className="w-full bg-gradient-to-r from-[#2E0B5E] via-[#4A148C] to-[#FF3366] text-white text-xs sm:text-sm py-2 px-4 flex items-center justify-center gap-2 font-medium hover:brightness-110 transition cursor-pointer"
        >
          <span className="inline-block w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
          <span className="truncate max-w-[82%]">
            Order <strong>#{activeTrackingOrder.id}</strong> ·{' '}
            {getOrderCheckpoint(activeTrackingOrder)} (
            {formatRemainingRouteDistance(
              activeTrackingOrder.address,
              getOrderProgress(activeTrackingOrder.id),
              activeTrackingOrder.status
            )}
            ) · Arriving in {activeTrackingOrder.etaMins} mins
          </span>
          <span className="underline font-bold ml-1 shrink-0">Track Rider →</span>
        </button>
      )}

      {/* Main Header Row */}
      <div
        className={`transition-colors duration-300 ${
          superSaverMode
            ? 'bg-gradient-to-b from-emerald-50/90 to-white'
            : 'bg-gradient-to-b from-[#F5F1FC] to-white'
        }`}
      >
        <div className="max-w-[1320px] mx-auto px-3 sm:px-6 py-2.5 sm:py-3 flex flex-wrap lg:flex-nowrap items-center justify-between lg:justify-start gap-2 sm:gap-3 lg:gap-4">
          {/* Brand Logo */}
          <button
            onClick={() => {
              setActiveTab('all');
              setSelectedCategoryId(null);
              setSearchQuery('');
            }}
            className="flex items-center gap-1.5 sm:gap-2 shrink-0 group cursor-pointer"
            title="ZapMart Home"
          >
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-br from-[#2E0B5E] to-[#FF3366] flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
              <Zap className="w-4 h-4 sm:w-5 sm:h-5 text-white fill-white" />
            </div>
            <div className="text-left leading-none">
              <span className="text-lg sm:text-[22px] font-extrabold tracking-tight text-[#2E0B5E]">
                Zap<span className="text-[#FF3366]">Mart</span>
              </span>
              <span className="hidden sm:block text-[9px] font-bold uppercase tracking-widest text-slate-500 mt-0.5">
                {selectedAddress.etaMins}-Min Delivery
              </span>
            </div>
          </button>

          {/* Delivery ETA & Location Picker */}
          <button
            onClick={() => setIsLocationOpen(true)}
            className="flex items-center gap-1.5 sm:gap-2 text-left px-1.5 sm:px-2.5 py-1 sm:py-1.5 rounded-xl hover:bg-black/5 transition min-w-0 flex-1 sm:flex-initial max-w-none md:max-w-[230px] cursor-pointer"
          >
            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-[#2E0B5E]/8 flex items-center justify-center shrink-0">
              <MapPin className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#2E0B5E]" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1">
                <span className="text-xs sm:text-sm font-extrabold text-[#1A1625] whitespace-nowrap">
                  <span className="hidden sm:inline">Delivery in </span>
                  <span className="text-[#2E0B5E]">{selectedAddress.etaMins} mins</span>
                </span>
              </div>
              <div className="flex items-center gap-1 text-[11px] sm:text-xs text-slate-600 truncate">
                <span className="font-semibold text-slate-800 shrink-0">{selectedAddress.label}</span>
                <span>·</span>
                <span className="truncate">{selectedAddress.title}</span>
                <ChevronDown className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0 text-slate-500" />
              </div>
            </div>
          </button>

          {/* Super Saver Mode Toggle Pill */}
          <button
            onClick={toggleSuperSaver}
            className={`shrink-0 flex items-center gap-1.5 sm:gap-2 px-2 sm:px-3 py-1.5 rounded-full border transition-all cursor-pointer ${
              superSaverMode
                ? 'bg-[#0B8A3E] border-[#0B8A3E] text-white shadow-sm'
                : 'bg-white border-emerald-200 text-emerald-800 hover:border-emerald-400'
            }`}
            title="Toggle Super Saver prices"
          >
            <Tag className="w-3.5 h-3.5 shrink-0" />
            <div className="text-left leading-none">
              <span className="text-[10px] sm:text-[11px] font-extrabold tracking-wide uppercase block">
                <span className="sm:hidden">Saver</span>
                <span className="hidden sm:inline">Super Saver</span>
              </span>
              <span
                className={`hidden sm:block text-[9px] font-medium ${
                  superSaverMode ? 'text-emerald-100' : 'text-emerald-600'
                }`}
              >
                {superSaverMode ? 'ON · Extra Off' : 'Save Extra'}
              </span>
            </div>
            <div
              className={`hidden sm:flex w-8 h-4.5 rounded-full p-0.5 transition-colors items-center ${
                superSaverMode ? 'bg-white/25 justify-end' : 'bg-slate-200 justify-start'
              }`}
            >
              <span
                className={`w-3.5 h-3.5 rounded-full shadow-sm transition-transform ${
                  superSaverMode ? 'bg-amber-300' : 'bg-white'
                }`}
              />
            </div>
          </button>

          {/* Global Live Search Input */}
          <div
            ref={searchBoxRef}
            className="relative flex-1 min-w-[200px] order-last lg:order-none w-full lg:w-auto"
          >
            <div className="flex items-center bg-white border border-[#E2DCEB] focus-within:border-[#2E0B5E] focus-within:ring-2 focus-within:ring-[#2E0B5E]/10 rounded-xl px-3 sm:px-3.5 py-2 sm:py-2.5 shadow-xs transition">
              <Search className="w-4 h-4 text-slate-400 shrink-0 mr-2" />
              <input
                type="text"
                value={searchQuery}
                onFocus={() => setSearchFocused(true)}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setSearchFocused(true);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && searchQuery.trim()) {
                    addRecentSearch(searchQuery);
                    setSearchFocused(false);
                  }
                }}
                placeholder={`Search for "${suggestionsPool[placeholderIndex]}"`}
                className="w-full bg-transparent text-base sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="p-0.5 text-slate-400 hover:text-slate-700 cursor-pointer"
                  aria-label="Clear search"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Dynamic Live Search Popover */}
            {searchFocused && (
              <div className="absolute left-0 right-0 top-full mt-2 bg-white rounded-2xl border border-[#EBE8F2] shadow-xl p-4 z-50 animate-fade-up max-h-[70vh] overflow-y-auto">
                {searchQuery.trim() ? (
                  instantMatches.length > 0 ? (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-slate-400">
                        <span>Instant Catalog Match</span>
                        <button
                          onClick={() => {
                            addRecentSearch(searchQuery);
                            setSearchFocused(false);
                          }}
                          className="text-[#FF3366] hover:underline cursor-pointer"
                        >
                          Show Full Grid →
                        </button>
                      </div>
                      <div className="divide-y divide-slate-100">
                        {instantMatches.map((prod) => {
                          const v = getSelectedVariant(prod);
                          const price = getEffectivePrice(prod, v.id);
                          const qty = getItemQty(prod.id, v.id);
                          return (
                            <div
                              key={prod.id}
                              className="py-2 flex items-center justify-between gap-3"
                            >
                              <button
                                onClick={() => {
                                  addRecentSearch(prod.name);
                                  openProductDetail(prod);
                                  setSearchFocused(false);
                                }}
                                className="flex items-center gap-2.5 min-w-0 flex-1 text-left cursor-pointer group"
                              >
                                <div className="w-10 h-10 rounded-lg bg-[#F7F6FA] shrink-0 overflow-hidden">
                                  <ProductArtwork
                                    kind={prod.artwork}
                                    accentColor={prod.accentColor}
                                    secondaryColor={prod.secondaryColor}
                                    imageUrl={prod.imageUrl}
                                    alt={prod.name}
                                  />
                                </div>
                                <div className="min-w-0">
                                  <div className="text-xs font-bold text-[#1A1625] group-hover:text-[#2E0B5E] truncate">
                                    {prod.name}
                                  </div>
                                  <div className="text-[11px] text-slate-500">
                                    {v.label} · <strong className="text-slate-900">₹{price}</strong>
                                  </div>
                                </div>
                              </button>
                              {qty === 0 ? (
                                <button
                                  onClick={() => addToCart(prod.id, v.id)}
                                  className="px-3 py-1 rounded-lg border border-[#FF3366] text-[#FF3366] hover:bg-[#FF3366] hover:text-white text-[11px] font-extrabold cursor-pointer shrink-0"
                                >
                                  ADD
                                </button>
                              ) : (
                                <div className="flex items-center bg-[#FF3366] text-white rounded-lg overflow-hidden shrink-0">
                                  <button
                                    onClick={() => decrementItem(prod.id, v.id)}
                                    className="px-2 py-1 hover:bg-black/15 cursor-pointer"
                                  >
                                    <Minus className="w-3 h-3" />
                                  </button>
                                  <span className="px-1.5 text-xs font-extrabold">{qty}</span>
                                  <button
                                    onClick={() => incrementItem(prod.id, v.id)}
                                    className="px-2 py-1 hover:bg-black/15 cursor-pointer"
                                  >
                                    <Plus className="w-3 h-3" />
                                  </button>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-4 text-xs text-slate-500">
                      No instant matches for &quot;{searchQuery}&quot;
                    </div>
                  )
                ) : (
                  <>
                    {recentSearches.length > 0 && (
                      <div className="mb-3">
                        <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                          <span className="flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5" />
                            Recent Searches
                          </span>
                          <button
                            onClick={clearRecentSearches}
                            className="text-[10px] text-slate-400 hover:text-rose-500 cursor-pointer"
                          >
                            Clear all
                          </button>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {recentSearches.map((term) => (
                            <span
                              key={term}
                              className="inline-flex items-center gap-1 pl-3 pr-1.5 py-1 rounded-full bg-slate-100 hover:bg-[#2E0B5E]/10 text-xs font-medium text-slate-700"
                            >
                              <button
                                onClick={() => handleSelectSuggestion(term)}
                                className="hover:text-[#2E0B5E] cursor-pointer"
                              >
                                {term}
                              </button>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  removeRecentSearch(term);
                                }}
                                className="p-0.5 text-slate-400 hover:text-rose-500 cursor-pointer"
                                aria-label={`Remove ${term}`}
                              >
                                <X className="w-3 h-3" />
                              </button>
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                    <div>
                      <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                        Trending in {selectedAddress.city}
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {suggestionsPool.slice(0, 8).map((term) => (
                          <button
                            key={term}
                            onClick={() => handleSelectSuggestion(term)}
                            className="px-3 py-1 rounded-full border border-[#EBE8F2] hover:border-[#FF3366] text-xs font-semibold text-slate-700 hover:text-[#FF3366] transition cursor-pointer"
                          >
                            🔥 {term}
                          </button>
                        ))}
                      </div>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>

          {/* Right Actions: Packaging & Store always handy; Track/Account/Cart shown md+ (also in MobileBottomNav) */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              onClick={() => setIsStoreManagerOpen(true)}
              className="flex items-center gap-1.5 px-2 sm:px-2.5 py-1.5 sm:py-2 rounded-xl border border-[#E2DCEB] bg-white hover:border-[#2E0B5E] text-xs font-bold text-slate-700 transition cursor-pointer"
              title="Open Store & Packaging Dispatch Center"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#2E0B5E]" />
              <span className="hidden lg:inline">Packaging &amp; Store</span>
            </button>

            <button
              onClick={openLiveTracker}
              className={`hidden md:flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs sm:text-sm font-bold transition cursor-pointer ${
                activeTrackingOrder
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                  : 'border-[#E2DCEB] bg-white text-[#2E0B5E] hover:border-[#2E0B5E]'
              }`}
              title="Live Delivery Tracking on Google Maps"
            >
              <span className="relative flex items-center justify-center">
                <Bike className="w-4 h-4 text-[#FF3366]" />
                {activeTrackingOrder && (
                  <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                )}
              </span>
              <span className="hidden md:inline">
                {activeTrackingOrder ? 'Track Live' : 'Live Track'}
              </span>
            </button>

            {user ? (
              <button
                onClick={() => setIsProfileOpen(true)}
                className="hidden md:flex items-center gap-2 px-3 py-2 rounded-xl border border-[#E2DCEB] bg-white hover:bg-slate-50 transition cursor-pointer"
              >
                <div className="w-7 h-7 rounded-full bg-[#2E0B5E] text-white flex items-center justify-center text-xs font-bold">
                  {user.name.slice(0, 1).toUpperCase()}
                </div>
                <div className="hidden sm:block text-left leading-tight">
                  <div className="text-xs font-bold text-slate-900 max-w-[80px] truncate">
                    {user.name.split(' ')[0]}
                  </div>
                  <div className="text-[10px] font-semibold text-emerald-600 flex items-center gap-0.5">
                    <Wallet className="w-3 h-3" /> ₹{user.cashBalance}
                  </div>
                </div>
              </button>
            ) : (
              <button
                onClick={() => setIsLoginOpen(true)}
                className="hidden md:flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#E2DCEB] bg-white hover:border-[#2E0B5E] text-sm font-bold text-slate-800 transition cursor-pointer"
              >
                <User className="w-4 h-4 text-[#2E0B5E]" />
                <span>Login</span>
              </button>
            )}

            <button
              onClick={() => setIsCartOpen(true)}
              className={`hidden md:flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-xl font-bold text-sm transition shadow-sm cursor-pointer ${
                cartTotals.itemCount > 0
                  ? 'bg-[#2E0B5E] hover:bg-[#3d107a] text-white'
                  : 'bg-[#FF3366] hover:bg-[#e62958] text-white'
              }`}
            >
              <ShoppingBag className="w-4 h-4" />
              {cartTotals.itemCount > 0 ? (
                <div className="text-left leading-tight">
                  <span className="block text-[11px] font-semibold opacity-90">
                    {cartTotals.itemCount} {cartTotals.itemCount === 1 ? 'item' : 'items'}
                  </span>
                  <span className="block text-xs font-extrabold">₹{cartTotals.grandTotal}</span>
                </div>
              ) : (
                <span>Cart</span>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Storefront Category Navigation Tabs */}
      <nav className="max-w-[1320px] mx-auto px-3 sm:px-6 overflow-x-auto no-scrollbar">
        <div className="flex items-center gap-1 sm:gap-2 min-w-max">
          {STORE_TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`relative flex items-center gap-1.5 px-3 py-2.5 text-xs sm:text-sm font-bold transition whitespace-nowrap cursor-pointer ${
                  isActive ? 'text-[#2E0B5E]' : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                <span className={isActive ? 'text-[#FF3366]' : 'text-slate-400'}>
                  {TAB_ICONS[tab.id]}
                </span>
                <span>{tab.label}</span>
                {tab.badge && (
                  <span className="text-[9px] font-extrabold px-1.5 py-0.5 rounded-full bg-amber-100 text-amber-800">
                    {tab.badge}
                  </span>
                )}
                {isActive && (
                  <span className="absolute bottom-0 left-2 right-2 h-[3px] rounded-t-full bg-[#FF3366]" />
                )}
              </button>
            );
          })}
        </div>
      </nav>
    </header>
  );
};
