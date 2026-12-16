import React from 'react';
import { ArrowRight, ShoppingBag } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductArtwork } from './ProductArtwork';

export const FloatingCartBar: React.FC = () => {
  const { products, cart, cartTotals, setIsCartOpen, isCartOpen, toastMessage } = useStore();

  const previewItems = cart.slice(0, 3).map((c) => products.find((p) => p.id === c.productId));

  return (
    <>
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-[138px] md:bottom-24 left-1/2 -translate-x-1/2 z-[80] max-w-[calc(100vw-24px)] bg-[#1A1625] text-white text-xs sm:text-sm font-bold px-4 py-2.5 rounded-2xl sm:rounded-full shadow-xl border border-white/10 animate-fade-up text-center leading-snug">
          {toastMessage}
        </div>
      )}

      {/* Sticky Bottom Cart Bar (Zepto signature floating preview) */}
      {cartTotals.itemCount > 0 && !isCartOpen && (
        <div className="fixed bottom-[70px] md:bottom-4 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-20px)] max-w-md animate-fade-up">
          <button
            onClick={() => setIsCartOpen(true)}
            className="w-full rounded-2xl bg-gradient-to-r from-[#2E0B5E] to-[#FF3366] text-white px-4 py-3 shadow-[0_10px_30px_rgba(46,11,94,0.35)] flex items-center justify-between gap-3 hover:brightness-105 transition cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <div className="flex -space-x-2">
                {previewItems.map(
                  (p, idx) =>
                    p && (
                      <div
                        key={`${p.id}-${idx}`}
                        className={`w-9 h-9 rounded-xl bg-white border-2 border-[#2E0B5E] shadow-xs overflow-hidden ${
                          p.imageUrl ? 'p-0' : 'p-1'
                        }`}
                      >
                        <ProductArtwork
                          kind={p.artwork}
                          accentColor={p.accentColor}
                          secondaryColor={p.secondaryColor}
                          imageUrl={p.imageUrl}
                          alt={p.name}
                        />
                      </div>
                    )
                )}
              </div>
              <div className="text-left leading-tight">
                <div className="text-xs font-extrabold">
                  {cartTotals.itemCount} {cartTotals.itemCount === 1 ? 'Item' : 'Items'} · ₹
                  {cartTotals.grandTotal}
                </div>
                <div className="text-[10px] text-purple-100 font-semibold">
                  {cartTotals.deliveryFee === 0
                    ? 'FREE delivery unlocked!'
                    : `Add ₹${cartTotals.freeDeliveryRemaining} for free delivery`}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1.5 bg-white/18 px-3 py-1.5 rounded-xl text-xs font-extrabold">
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>View Cart</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </button>
        </div>
      )}
    </>
  );
};
