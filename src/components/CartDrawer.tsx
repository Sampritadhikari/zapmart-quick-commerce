import React, { useState } from 'react';
import {
  ArrowRight,
  BadgePercent,
  CheckCircle2,
  ChevronRight,
  Info,
  Minus,
  Plus,
  ShoppingBag,
  Sparkles,
  Tag,
  Trash2,
  Wallet,
  X,
  Zap,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductArtwork } from './ProductArtwork';

const TIP_OPTIONS = [15, 30, 50];
const INSTRUCTION_OPTIONS = [
  'Leave at door',
  'Avoid ringing bell',
  'Call on arrival',
  'Leave with guard',
];

export const CartDrawer: React.FC = () => {
  const {
    products,
    coupons,
    getVariantStock,
    isCartOpen,
    setIsCartOpen,
    cart,
    cartTotals,
    superSaverMode,
    incrementItem,
    decrementItem,
    removeItem,
    addToCart,
    appliedCoupon,
    removeCoupon,
    setIsCouponOpen,
    tipAmount,
    setTipAmount,
    deliveryInstruction,
    setDeliveryInstruction,
    useWalletCash,
    setUseWalletCash,
    user,
    setIsLoginOpen,
    setIsCheckoutOpen,
    selectedAddress,
    setIsLocationOpen,
  } = useStore();

  const [showHandlingTip, setShowHandlingTip] = useState(false);
  const [customTipInput, setCustomTipInput] = useState('');
  const [customNoteInput, setCustomNoteInput] = useState('');

  if (!isCartOpen) return null;

  const inCartProductIds = new Set(cart.map((c) => c.productId));
  const addons = products
    .filter(
      (p) =>
        (p.isLastMinuteAddon || p.isTrending) &&
        !inCartProductIds.has(p.id) &&
        getVariantStock(p.id, p.variants[0].id) > 0
    )
    .slice(0, 6);

  const unlockedCoupons = coupons.filter((c) => cartTotals.itemTotal >= c.minOrder);
  const bestCouponHint = unlockedCoupons[0] || coupons[0];
  const progressPct = Math.min(100, Math.round((cartTotals.itemTotal / 99) * 100));

  const handleCheckout = () => {
    if (!user) {
      setIsLoginOpen(true);
      return;
    }
    setIsCheckoutOpen(true);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex justify-end"
      onClick={() => setIsCartOpen(false)}
    >
      <aside
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[440px] bg-[#F5F4F9] sheet-h-full pb-safe flex flex-col shadow-2xl animate-fade-up"
      >
        {/* Drawer Header */}
        <div className="bg-white px-5 py-4 border-b border-[#EBE8F2] flex items-center justify-between">
          <div>
            <h2 className="text-lg font-extrabold text-[#1A1625] flex items-center gap-2">
              My Cart
              {cartTotals.itemCount > 0 && (
                <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-[#2E0B5E]/10 text-[#2E0B5E]">
                  {cartTotals.itemCount} {cartTotals.itemCount === 1 ? 'item' : 'items'}
                </span>
              )}
            </h2>
            {cartTotals.totalSavings > 0 && (
              <p className="text-xs font-bold text-emerald-600 mt-0.5">
                🎉 Saving ₹{cartTotals.totalSavings} on this order
              </p>
            )}
          </div>
          <button
            onClick={() => setIsCartOpen(false)}
            className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-700 transition cursor-pointer"
            aria-label="Close cart"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Empty State */}
        {cart.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-4">
            <div className="w-20 h-20 rounded-3xl bg-white shadow-sm flex items-center justify-center text-[#FF3366]">
              <ShoppingBag className="w-10 h-10" />
            </div>
            <div className="space-y-1">
              <h3 className="text-lg font-extrabold text-[#1A1625]">Your cart is empty</h3>
              <p className="text-sm text-slate-500 max-w-xs">
                Add fresh produce, chilled drinks, or freshly brewed coffee to get delivery in{' '}
                {selectedAddress.etaMins} minutes!
              </p>
            </div>
            <button
              onClick={() => setIsCartOpen(false)}
              className="px-6 py-3 rounded-xl bg-[#FF3366] hover:bg-[#e52857] text-white text-sm font-extrabold shadow-sm transition cursor-pointer"
            >
              Browse Products
            </button>
          </div>
        ) : (
          <>
            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto scroll-sheet p-3.5 space-y-3">
              {/* Free Delivery Progress Tracker */}
              <div className="bg-white rounded-2xl p-3.5 border border-[#EBE8F2] space-y-2">
                {cartTotals.deliveryFee === 0 ? (
                  <div className="flex items-center gap-2 text-xs font-extrabold text-emerald-700">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>
                      Yay! You have unlocked <strong>FREE Delivery</strong>
                      {user?.hasDailyPass ? ' with ZapMart Daily Pass!' : '!'}
                    </span>
                  </div>
                ) : (
                  <div className="flex items-center justify-between text-xs font-bold text-slate-700">
                    <span>
                      Add items worth{' '}
                      <strong className="text-[#FF3366]">
                        ₹{cartTotals.freeDeliveryRemaining}
                      </strong>{' '}
                      more for FREE delivery
                    </span>
                    <span className="text-[11px] text-slate-400">₹99 min</span>
                  </div>
                )}
                <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      cartTotals.deliveryFee === 0 ? 'bg-emerald-500' : 'bg-[#FF3366]'
                    }`}
                    style={{ width: `${cartTotals.deliveryFee === 0 ? 100 : progressPct}%` }}
                  />
                </div>
              </div>

              {/* Delivery ETA & Item List */}
              <div className="bg-white rounded-2xl border border-[#EBE8F2] overflow-hidden">
                <div className="px-4 py-3 bg-[#FAF9FC] border-b border-[#EBE8F2] flex items-center justify-between gap-2.5">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-8 h-8 rounded-xl bg-[#2E0B5E] text-white flex items-center justify-center shrink-0">
                      <Zap className="w-4 h-4 fill-amber-300 text-amber-300" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-extrabold text-[#1A1625]">
                        Delivery in {selectedAddress.etaMins} minutes
                      </div>
                      <div className="text-[11px] text-slate-500 truncate">
                        Shipment of {cartTotals.itemCount} items · {selectedAddress.area}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsLocationOpen(true)}
                    className="text-[11px] font-extrabold text-[#FF3366] hover:underline shrink-0 cursor-pointer"
                  >
                    Change / GPS
                  </button>
                </div>

                <div className="divide-y divide-[#F1EEF7]">
                  {cart.map((item) => {
                    const prod = products.find((p) => p.id === item.productId);
                    if (!prod) return null;
                    const variant =
                      prod.variants.find((v) => v.id === item.variantId) || prod.variants[0];
                    const unitPrice = superSaverMode
                      ? variant.superSaverPrice
                      : variant.price;

                    return (
                      <div
                        key={`${item.productId}-${item.variantId}`}
                        className="p-3.5 flex items-center gap-3"
                      >
                        <div
                          className={`w-14 h-14 rounded-xl bg-[#F7F6FA] shrink-0 border border-[#EBE8F2] overflow-hidden ${
                            prod.imageUrl ? 'p-0' : 'p-1.5'
                          }`}
                        >
                          <ProductArtwork
                            kind={prod.artwork}
                            accentColor={prod.accentColor}
                            secondaryColor={prod.secondaryColor}
                            imageUrl={prod.imageUrl}
                            alt={prod.name}
                          />
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="text-xs font-bold text-[#1A1625] line-clamp-1">
                            {prod.name}
                          </div>
                          <div className="text-[11px] text-slate-500">{variant.label}</div>
                          <div className="flex items-baseline gap-1.5 mt-1">
                            <span className="text-xs font-extrabold text-slate-900">
                              ₹{unitPrice * item.quantity}
                            </span>
                            {variant.mrp > unitPrice && (
                              <span className="text-[10px] text-slate-400 line-through">
                                ₹{variant.mrp * item.quantity}
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <div className="flex items-center bg-[#FF3366] text-white rounded-xl overflow-hidden">
                            <button
                              onClick={() => decrementItem(item.productId, item.variantId)}
                              className="px-2 py-1.5 hover:bg-black/15 cursor-pointer"
                            >
                              <Minus className="w-3 h-3 stroke-[2.5]" />
                            </button>
                            <span className="px-1.5 text-xs font-extrabold">{item.quantity}</span>
                            <button
                              onClick={() => incrementItem(item.productId, item.variantId)}
                              className="px-2 py-1.5 hover:bg-black/15 cursor-pointer"
                            >
                              <Plus className="w-3 h-3 stroke-[2.5]" />
                            </button>
                          </div>
                          <button
                            onClick={() => removeItem(item.productId, item.variantId)}
                            className="p-1.5 text-slate-400 hover:text-red-500 cursor-pointer"
                            aria-label="Remove item"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Last-Minute Add-ons */}
              <div className="bg-white rounded-2xl p-3.5 border border-[#EBE8F2]">
                <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#1A1625] mb-2.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#FF3366]" />
                  <span>Before You Checkout</span>
                </div>
                <div className="flex gap-2.5 overflow-x-auto no-scrollbar pb-1">
                  {addons.map((addon) => {
                    const av = addon.variants[0];
                    const aPrice = superSaverMode ? av.superSaverPrice : av.price;
                    return (
                      <div
                        key={addon.id}
                        className="w-[122px] shrink-0 p-2 rounded-xl border border-[#EBE8F2] bg-[#FAF9FC] flex flex-col justify-between gap-2"
                      >
                        <div className="flex flex-col items-center text-center">
                          <div
                            className={`w-12 h-12 rounded-lg bg-white mb-1 overflow-hidden ${
                              addon.imageUrl ? 'p-0' : 'p-1'
                            }`}
                          >
                            <ProductArtwork
                              kind={addon.artwork}
                              accentColor={addon.accentColor}
                              secondaryColor={addon.secondaryColor}
                              imageUrl={addon.imageUrl}
                              alt={addon.name}
                            />
                          </div>
                          <div className="text-[11px] font-bold text-slate-800 line-clamp-2 leading-tight">
                            {addon.name}
                          </div>
                          <div className="text-[10px] text-slate-400 mt-0.5">{av.label}</div>
                        </div>
                        <div className="flex items-center justify-between pt-1">
                          <span className="text-xs font-extrabold text-slate-900">₹{aPrice}</span>
                          <button
                            onClick={() => addToCart(addon.id, av.id)}
                            className="px-2 py-0.5 rounded-md border border-[#FF3366] text-[#FF3366] hover:bg-[#FF3366] hover:text-white text-[10px] font-extrabold transition cursor-pointer"
                          >
                            ADD
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Apply Coupon Section */}
              <div className="bg-white rounded-2xl p-3.5 border border-[#EBE8F2]">
                {appliedCoupon ? (
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                        <BadgePercent className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="text-xs font-extrabold text-emerald-700">
                          {appliedCoupon.code} Applied!
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {appliedCoupon.discountType === 'free_delivery'
                            ? 'Zero delivery fee applied'
                            : `Saving ₹${cartTotals.couponDiscount} on this order`}
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={removeCoupon}
                      className="text-xs font-bold text-red-500 hover:underline cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => setIsCouponOpen(true)}
                    className="w-full flex items-center justify-between gap-2 cursor-pointer group"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-xl bg-[#2E0B5E]/8 text-[#2E0B5E] flex items-center justify-center">
                        <Tag className="w-4 h-4" />
                      </div>
                      <div className="text-left">
                        <div className="text-xs font-extrabold text-[#1A1625] group-hover:text-[#2E0B5E]">
                          Apply Coupon
                        </div>
                        <div className="text-[11px] text-emerald-600 font-semibold">
                          {bestCouponHint
                            ? unlockedCoupons.length > 0
                              ? `${unlockedCoupons.length} offer(s) unlocked · Try ${bestCouponHint.code}`
                              : `Add ₹${bestCouponHint.minOrder - cartTotals.itemTotal} more for ${bestCouponHint.code}`
                            : 'View available coupons'}
                        </div>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-400 group-hover:translate-x-0.5 transition" />
                  </button>
                )}
              </div>

              {/* ZapMart Cash Wallet Toggle */}
              {user && user.cashBalance > 0 && (
                <div className="bg-white rounded-2xl p-3.5 border border-[#EBE8F2] flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                      <Wallet className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs font-extrabold text-[#1A1625]">
                        Use ZapMart Cash (₹{user.cashBalance})
                      </div>
                      <div className="text-[11px] text-slate-500">
                        Apply up to ₹50 instant wallet discount
                      </div>
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={useWalletCash}
                    onChange={(e) => setUseWalletCash(e.target.checked)}
                    className="w-4 h-4 accent-[#2E0B5E] cursor-pointer"
                  />
                </div>
              )}

              {/* Delivery Partner Tip */}
              <div className="bg-white rounded-2xl p-3.5 border border-[#EBE8F2] space-y-2.5">
                <div>
                  <div className="text-xs font-extrabold text-[#1A1625]">
                    Tip your delivery partner
                  </div>
                  <div className="text-[11px] text-slate-500">
                    100% of your tip goes directly to your delivery hero
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {TIP_OPTIONS.map((amt) => {
                    const active = tipAmount === amt;
                    return (
                      <button
                        key={amt}
                        onClick={() => {
                          setTipAmount(active ? 0 : amt);
                          setCustomTipInput('');
                        }}
                        className={`px-3 py-1.5 rounded-xl border text-xs font-bold transition cursor-pointer ${
                          active
                            ? 'bg-[#2E0B5E] border-[#2E0B5E] text-white'
                            : 'bg-white border-[#E2DCEB] text-slate-700 hover:border-[#2E0B5E]'
                        }`}
                      >
                        {amt === 30 ? '⚡ ' : ''}₹{amt}
                      </button>
                    );
                  })}
                  <div className="flex items-center border border-[#E2DCEB] rounded-xl overflow-hidden bg-white">
                    <span className="pl-2.5 text-xs font-bold text-slate-400">₹</span>
                    <input
                      type="number"
                      min={0}
                      max={500}
                      value={customTipInput}
                      onChange={(e) => {
                        const val = e.target.value;
                        setCustomTipInput(val);
                        const num = Math.max(0, Math.min(500, Number(val) || 0));
                        setTipAmount(num);
                      }}
                      placeholder="Custom"
                      className="w-16 px-1.5 py-1.5 text-xs font-bold text-slate-800 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Delivery Instructions */}
              <div className="bg-white rounded-2xl p-3.5 border border-[#EBE8F2] space-y-2">
                <div className="text-xs font-extrabold text-[#1A1625]">Delivery Instructions</div>
                <div className="flex flex-wrap gap-1.5">
                  {INSTRUCTION_OPTIONS.map((ins) => (
                    <button
                      key={ins}
                      onClick={() => {
                        setDeliveryInstruction(ins);
                        setCustomNoteInput('');
                      }}
                      className={`px-2.5 py-1 rounded-lg border text-[11px] font-semibold transition cursor-pointer ${
                        deliveryInstruction === ins
                          ? 'bg-[#FF3366]/10 border-[#FF3366] text-[#FF3366]'
                          : 'bg-slate-50 border-slate-200 text-slate-600 hover:border-slate-300'
                      }`}
                    >
                      {ins}
                    </button>
                  ))}
                </div>
                <input
                  type="text"
                  value={customNoteInput}
                  onChange={(e) => {
                    setCustomNoteInput(e.target.value);
                    if (e.target.value.trim()) {
                      setDeliveryInstruction(e.target.value.trim());
                    }
                  }}
                  placeholder="Or type custom instruction (e.g. Ring intercom 304)..."
                  className="w-full px-3 py-1.5 rounded-xl border border-[#E2DCEB] bg-[#FAF9FC] text-xs focus:outline-none focus:border-[#2E0B5E]"
                />
              </div>

              {/* Bill Details Summary Card */}
              <div className="bg-white rounded-2xl p-4 border border-[#EBE8F2] space-y-2 text-xs">
                <h3 className="text-sm font-extrabold text-[#1A1625] mb-1">Bill Details</h3>

                <div className="flex items-center justify-between text-slate-600">
                  <span>Item Total</span>
                  <div className="flex items-center gap-1.5">
                    {cartTotals.mrpTotal > cartTotals.itemTotal && (
                      <span className="text-slate-400 line-through">₹{cartTotals.mrpTotal}</span>
                    )}
                    <span className="font-bold text-slate-900">₹{cartTotals.itemTotal}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between text-slate-600 relative">
                  <button
                    onClick={() => setShowHandlingTip((v) => !v)}
                    className="inline-flex items-center gap-1 underline decoration-dotted cursor-pointer"
                  >
                    <span>Handling Charge</span>
                    <Info className="w-3 h-3 text-slate-400" />
                  </button>
                  {cartTotals.handlingFee === 0 ? (
                    <span className="font-bold text-emerald-600">
                      <span className="text-slate-400 line-through mr-1">₹4</span>FREE
                    </span>
                  ) : (
                    <span className="font-bold text-slate-900">₹{cartTotals.handlingFee}</span>
                  )}
                </div>
                {showHandlingTip && (
                  <div className="text-[11px] bg-slate-50 p-2 rounded-lg text-slate-500">
                    Covers dark-store cold-chain packing &amp; hygiene handling. Waived with
                    ZapMart Daily Pass.
                  </div>
                )}

                <div className="flex items-center justify-between text-slate-600">
                  <span>Delivery Fee</span>
                  {cartTotals.deliveryFee === 0 ? (
                    <span className="font-bold text-emerald-600">
                      <span className="text-slate-400 line-through mr-1">₹25</span>FREE
                    </span>
                  ) : (
                    <span className="font-bold text-slate-900">₹{cartTotals.deliveryFee}</span>
                  )}
                </div>

                {cartTotals.tipAmount > 0 && (
                  <div className="flex items-center justify-between text-slate-600">
                    <span>Delivery Partner Tip</span>
                    <span className="font-bold text-slate-900">₹{cartTotals.tipAmount}</span>
                  </div>
                )}

                {cartTotals.couponDiscount > 0 && (
                  <div className="flex items-center justify-between text-emerald-700 font-bold">
                    <span>Coupon Discount ({appliedCoupon?.code})</span>
                    <span>-₹{cartTotals.couponDiscount}</span>
                  </div>
                )}

                {cartTotals.walletDiscount > 0 && (
                  <div className="flex items-center justify-between text-emerald-700 font-bold">
                    <span>ZapMart Cash Applied</span>
                    <span>-₹{cartTotals.walletDiscount}</span>
                  </div>
                )}

                <div className="pt-2.5 mt-1 border-t border-[#EBE8F2] flex items-center justify-between text-sm font-extrabold text-[#1A1625]">
                  <span>To Pay</span>
                  <span>₹{cartTotals.grandTotal}</span>
                </div>
              </div>
            </div>

            {/* Sticky Bottom Checkout CTA */}
            <div className="bg-white border-t border-[#EBE8F2] p-4 shadow-[0_-6px_20px_rgba(0,0,0,0.05)]">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <div className="text-lg font-extrabold text-[#1A1625]">
                    ₹{cartTotals.grandTotal}
                  </div>
                  <div className="text-[11px] font-bold text-slate-500">TOTAL TO PAY</div>
                </div>
                <button
                  onClick={handleCheckout}
                  className="flex-1 py-3.5 px-5 rounded-2xl bg-[#FF3366] hover:bg-[#e32756] text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-md transition cursor-pointer"
                >
                  <span>{user ? 'Proceed to Pay' : 'Login to Proceed'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </>
        )}
      </aside>
    </div>
  );
};
