import React from 'react';
import { Bike, Home, LayoutGrid, ShoppingBag, User } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export const MobileBottomNav: React.FC = () => {
  const {
    activeTab,
    setActiveTab,
    selectedCategoryId,
    setSelectedCategoryId,
    setSearchQuery,
    openLiveTracker,
    cartTotals,
    setIsCartOpen,
    user,
    setIsProfileOpen,
    setIsLoginOpen,
    orders,
  } = useStore();

  const hasActiveOrder = orders.some(
    (o) => o.status !== 'delivered' && o.status !== 'cancelled'
  );

  const handleGoHome = () => {
    setActiveTab('all');
    setSelectedCategoryId(null);
    setSearchQuery('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGoCategories = () => {
    setSearchQuery('');
    if (activeTab !== 'all') {
      setActiveTab('all');
    }
    setTimeout(() => {
      const el = document.getElementById('zap-categories');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else {
        window.scrollTo({ top: 280, behavior: 'smooth' });
      }
    }, 60);
  };

  return (
    <nav
      aria-label="Mobile navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#EBE8F2] pb-safe shadow-[0_-4px_20px_rgba(15,23,42,0.06)]"
    >
      <div className="grid grid-cols-5 h-15 px-1">
        <button
          type="button"
          onClick={handleGoHome}
          className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-bold transition cursor-pointer ${
            activeTab === 'all' && !selectedCategoryId ? 'text-[#2E0B5E]' : 'text-slate-500'
          }`}
        >
          <Home className="w-5 h-5" />
          <span>Home</span>
        </button>

        <button
          type="button"
          onClick={handleGoCategories}
          className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-bold transition cursor-pointer ${
            selectedCategoryId ? 'text-[#FF3366]' : 'text-slate-500'
          }`}
        >
          <LayoutGrid className="w-5 h-5" />
          <span>Categories</span>
        </button>

        <button
          type="button"
          onClick={openLiveTracker}
          className={`relative flex flex-col items-center justify-center gap-0.5 text-[10px] font-bold transition cursor-pointer ${
            hasActiveOrder ? 'text-emerald-700' : 'text-slate-500'
          }`}
        >
          <span className="relative">
            <Bike className="w-5 h-5" />
            {hasActiveOrder && (
              <span className="absolute -top-0.5 -right-1 w-2 h-2 rounded-full bg-emerald-500 border border-white" />
            )}
          </span>
          <span>Track</span>
        </button>

        <button
          type="button"
          onClick={() => setIsCartOpen(true)}
          className="relative flex flex-col items-center justify-center gap-0.5 text-[10px] font-bold text-slate-600 cursor-pointer"
        >
          <span className="relative">
            <ShoppingBag className="w-5 h-5" />
            {cartTotals.itemCount > 0 && (
              <span className="absolute -top-1.5 -right-2 min-w-[16px] h-4 px-1 rounded-full bg-[#FF3366] text-white text-[9px] font-extrabold flex items-center justify-center">
                {cartTotals.itemCount}
              </span>
            )}
          </span>
          <span>Cart</span>
        </button>

        <button
          type="button"
          onClick={() => (user ? setIsProfileOpen(true) : setIsLoginOpen(true))}
          className="flex flex-col items-center justify-center gap-0.5 text-[10px] font-bold text-slate-500 cursor-pointer"
        >
          <User className="w-5 h-5" />
          <span className="truncate max-w-[60px]">
            {user ? user.name.split(' ')[0] : 'Account'}
          </span>
        </button>
      </div>
    </nav>
  );
};
