import React, { useState } from 'react';
import {
  Check,
  Crown,
  Edit3,
  Heart,
  HelpCircle,
  LogOut,
  MapPin,
  Package,
  Plus,
  Receipt,
  RotateCcw,
  SlidersHorizontal,
  Trash2,
  Wallet,
  X,
  XCircle,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductArtwork } from './ProductArtwork';

export const ProfileDrawer: React.FC = () => {
  const {
    products,
    isProfileOpen,
    setIsProfileOpen,
    user,
    updateUserProfile,
    topUpWallet,
    logout,
    orders,
    reorderOrder,
    cancelOrder,
    setTrackingOrderId,
    wishlist,
    toggleWishlist,
    addToCart,
    openProductDetail,
    toggleDailyPass,
    setIsLocationOpen,
    setIsStoreManagerOpen,
    setIsSupportOpen,
    selectedAddress,
  } = useStore();

  const [tab, setTab] = useState<'orders' | 'saved'>('orders');
  const [editingName, setEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState('');
  const [showWalletTopup, setShowWalletTopup] = useState(false);
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);

  if (!isProfileOpen || !user) return null;

  const savedProducts = products.filter((p) => wishlist.includes(p.id));

  const saveName = (e: React.FormEvent) => {
    e.preventDefault();
    if (nameDraft.trim()) {
      updateUserProfile(nameDraft);
    }
    setEditingName(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex justify-end"
      onClick={() => setIsProfileOpen(false)}
    >
      <aside
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[430px] bg-[#F5F4F9] sheet-h-full pb-safe flex flex-col shadow-2xl animate-fade-up"
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-[#2E0B5E] to-[#4A148C] text-white p-5">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-3 min-w-0 flex-1">
              <div className="w-12 h-12 rounded-2xl bg-white/15 flex items-center justify-center text-lg font-extrabold shrink-0">
                {user.name.slice(0, 1).toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                {editingName ? (
                  <form onSubmit={saveName} className="flex items-center gap-1.5">
                    <input
                      type="text"
                      autoFocus
                      value={nameDraft}
                      onChange={(e) => setNameDraft(e.target.value)}
                      className="w-full px-2 py-1 rounded-lg bg-white text-slate-900 text-xs font-bold focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="w-7 h-7 rounded-lg bg-emerald-500 text-white flex items-center justify-center cursor-pointer shrink-0"
                    >
                      <Check className="w-3.5 h-3.5" />
                    </button>
                  </form>
                ) : (
                  <div className="flex items-center gap-1.5">
                    <h3 className="text-base font-extrabold truncate">{user.name}</h3>
                    <button
                      onClick={() => {
                        setNameDraft(user.name);
                        setEditingName(true);
                      }}
                      className="p-1 text-purple-200 hover:text-white cursor-pointer"
                      title="Edit profile name"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
                <p className="text-xs text-purple-200">+91 {user.phone}</p>
              </div>
            </div>
            <button
              onClick={() => setIsProfileOpen(false)}
              className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Wallet + Daily Pass */}
          <div className="grid grid-cols-2 gap-2.5 mt-4">
            <div className="p-3 rounded-2xl bg-white/12 backdrop-blur-xs">
              <div className="flex items-center justify-between text-[11px] text-purple-200">
                <span className="flex items-center gap-1">
                  <Wallet className="w-3.5 h-3.5 text-amber-300" /> ZapMart Cash
                </span>
                <button
                  onClick={() => setShowWalletTopup((s) => !s)}
                  className="text-[10px] font-extrabold text-amber-300 hover:underline cursor-pointer"
                >
                  + Add
                </button>
              </div>
              <div className="text-lg font-extrabold mt-0.5">₹{user.cashBalance}</div>
            </div>
            <button
              onClick={toggleDailyPass}
              className="p-3 rounded-2xl bg-white/12 hover:bg-white/20 text-left transition cursor-pointer"
            >
              <div className="flex items-center gap-1.5 text-[11px] text-amber-300 font-bold">
                <Crown className="w-3.5 h-3.5" /> Daily Pass
              </div>
              <div className="text-sm font-extrabold mt-0.5">
                {user.hasDailyPass ? 'Active ✓ (Pause)' : 'Activate Free'}
              </div>
            </button>
          </div>

          {showWalletTopup && (
            <div className="mt-2.5 p-2.5 rounded-xl bg-white/15 flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold text-purple-100">Quick Top-Up:</span>
              <div className="flex items-center gap-1.5">
                {[100, 250, 500].map((amt) => (
                  <button
                    key={amt}
                    onClick={() => {
                      topUpWallet(amt);
                      setShowWalletTopup(false);
                    }}
                    className="px-2 py-1 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-[11px] font-extrabold cursor-pointer"
                  >
                    +₹{amt}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Saved Address + Quick Actions */}
        <div className="bg-white border-b border-[#EBE8F2] divide-y divide-slate-100">
          <button
            onClick={() => {
              setIsProfileOpen(false);
              setIsLocationOpen(true);
            }}
            className="w-full px-5 py-3 flex items-center justify-between text-xs hover:bg-slate-50 cursor-pointer"
          >
            <span className="flex items-center gap-2 font-bold text-slate-700 truncate">
              <MapPin className="w-4 h-4 text-[#FF3366] shrink-0" />
              <span className="truncate">
                {selectedAddress.label} · {selectedAddress.title}
              </span>
            </span>
            <span className="text-[#FF3366] font-extrabold shrink-0">Manage</span>
          </button>

          <div className="grid grid-cols-2 divide-x divide-slate-100">
            <button
              onClick={() => {
                setIsProfileOpen(false);
                setIsStoreManagerOpen(true);
              }}
              className="py-2.5 px-4 flex items-center justify-center gap-1.5 text-xs font-bold text-[#2E0B5E] hover:bg-slate-50 cursor-pointer"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" /> Store Manager
            </button>
            <button
              onClick={() => {
                setIsProfileOpen(false);
                setIsSupportOpen(true);
              }}
              className="py-2.5 px-4 flex items-center justify-center gap-1.5 text-xs font-bold text-[#2E0B5E] hover:bg-slate-50 cursor-pointer"
            >
              <HelpCircle className="w-3.5 h-3.5" /> 24×7 Support
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white px-5 pt-2 flex gap-4 border-b border-[#EBE8F2]">
          <button
            onClick={() => setTab('orders')}
            className={`pb-2.5 text-xs font-extrabold border-b-2 transition cursor-pointer flex items-center gap-1.5 ${
              tab === 'orders'
                ? 'border-[#FF3366] text-[#2E0B5E]'
                : 'border-transparent text-slate-400'
            }`}
          >
            <Package className="w-3.5 h-3.5" /> Orders ({orders.length})
          </button>
          <button
            onClick={() => setTab('saved')}
            className={`pb-2.5 text-xs font-extrabold border-b-2 transition cursor-pointer flex items-center gap-1.5 ${
              tab === 'saved'
                ? 'border-[#FF3366] text-[#2E0B5E]'
                : 'border-transparent text-slate-400'
            }`}
          >
            <Heart className="w-3.5 h-3.5" /> Saved ({savedProducts.length})
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto scroll-sheet p-4 space-y-3">
          {tab === 'orders' ? (
            orders.length === 0 ? (
              <div className="text-center py-12 space-y-2">
                <Package className="w-10 h-10 text-slate-300 mx-auto" />
                <p className="text-sm font-bold text-slate-700">No orders placed yet</p>
                <p className="text-xs text-slate-500">
                  Your past orders and 1-tap reorders will appear here.
                </p>
              </div>
            ) : (
              orders.map((order) => {
                const isExpanded = expandedOrderId === order.id;
                const canCancel = order.status !== 'delivered' && order.status !== 'cancelled';
                return (
                  <div
                    key={order.id}
                    className="bg-white rounded-2xl p-4 border border-[#EBE8F2] space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-xs font-extrabold text-[#1A1625]">#{order.id}</div>
                        <div className="text-[11px] text-slate-400">
                          {order.createdAt} · {order.items.length} items · {order.paymentMethod}
                        </div>
                      </div>
                      <span
                        className={`text-[10px] font-extrabold px-2.5 py-1 rounded-full uppercase ${
                          order.status === 'delivered'
                            ? 'bg-emerald-50 text-emerald-700'
                            : order.status === 'cancelled'
                            ? 'bg-rose-50 text-rose-600'
                            : 'bg-amber-50 text-amber-700'
                        }`}
                      >
                        {order.status.replace(/_/g, ' ')}
                      </span>
                    </div>

                    {/* Item Thumbnails Strip */}
                    <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
                      {order.items.map((it) => (
                        <div
                          key={`${it.productId}-${it.variantId}`}
                          className="w-10 h-10 rounded-lg bg-[#F7F6FA] border border-[#EBE8F2] shrink-0 overflow-hidden"
                          title={`${it.quantity}x ${it.name}`}
                        >
                          <ProductArtwork
                            kind={it.artwork}
                            accentColor={it.accentColor}
                            secondaryColor={it.secondaryColor}
                            imageUrl={it.imageUrl}
                            alt={it.name}
                          />
                        </div>
                      ))}
                    </div>

                    <div className="text-xs text-slate-600 line-clamp-1">
                      {order.items.map((i) => `${i.quantity}x ${i.name}`).join(', ')}
                    </div>

                    {isExpanded && (
                      <div className="p-2.5 rounded-xl bg-[#FAF9FC] border border-[#EBE8F2] text-[11px] space-y-1 text-slate-600">
                        <div className="flex justify-between">
                          <span>Items Subtotal</span>
                          <span>₹{order.itemTotal}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Handling &amp; Delivery</span>
                          <span>₹{order.handlingFee + order.deliveryFee}</span>
                        </div>
                        {order.couponDiscount > 0 && (
                          <div className="flex justify-between text-emerald-700 font-semibold">
                            <span>Coupon ({order.couponCode})</span>
                            <span>-₹{order.couponDiscount}</span>
                          </div>
                        )}
                        {order.walletUsed > 0 && (
                          <div className="flex justify-between text-emerald-700 font-semibold">
                            <span>ZapMart Cash</span>
                            <span>-₹{order.walletUsed}</span>
                          </div>
                        )}
                      </div>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
                      <button
                        onClick={() => setExpandedOrderId(isExpanded ? null : order.id)}
                        className="text-sm font-extrabold text-[#1A1625] flex items-center gap-1 hover:text-[#2E0B5E] cursor-pointer"
                        title="View bill receipt"
                      >
                        <Receipt className="w-3.5 h-3.5 text-slate-400" />
                        <span>₹{order.grandTotal}</span>
                      </button>

                      <div className="flex items-center gap-1.5">
                        {canCancel && (
                          <button
                            onClick={() => cancelOrder(order.id)}
                            className="px-2.5 py-1.5 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-bold flex items-center gap-1 cursor-pointer"
                            title="Cancel order"
                          >
                            <XCircle className="w-3 h-3" /> Cancel
                          </button>
                        )}
                        {order.status !== 'cancelled' && (
                          <button
                            onClick={() => {
                              setIsProfileOpen(false);
                              setTrackingOrderId(order.id);
                            }}
                            className="px-3 py-1.5 rounded-xl border border-[#2E0B5E] text-[#2E0B5E] text-xs font-bold hover:bg-[#2E0B5E]/5 cursor-pointer"
                          >
                            Track
                          </button>
                        )}
                        <button
                          onClick={() => reorderOrder(order)}
                          className="px-3 py-1.5 rounded-xl bg-[#FF3366] text-white text-xs font-bold flex items-center gap-1 hover:bg-[#e52857] cursor-pointer"
                        >
                          <RotateCcw className="w-3 h-3" /> Reorder
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })
            )
          ) : savedProducts.length === 0 ? (
            <div className="text-center py-12 space-y-2">
              <Heart className="w-10 h-10 text-slate-300 mx-auto" />
              <p className="text-sm font-bold text-slate-700">No saved items yet</p>
              <p className="text-xs text-slate-500">Tap the heart icon on any product to save it.</p>
            </div>
          ) : (
            savedProducts.map((prod) => (
              <div
                key={prod.id}
                className="w-full bg-white rounded-2xl p-3 border border-[#EBE8F2] flex items-center gap-3"
              >
                <button
                  onClick={() => {
                    setIsProfileOpen(false);
                    openProductDetail(prod);
                  }}
                  className="flex items-center gap-3 flex-1 min-w-0 text-left cursor-pointer"
                >
                  <div
                    className={`w-12 h-12 rounded-xl bg-[#F7F6FA] shrink-0 overflow-hidden ${
                      prod.imageUrl ? 'p-0' : 'p-1'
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
                    <div className="text-xs font-bold text-[#1A1625] truncate">{prod.name}</div>
                    <div className="text-[11px] text-slate-500">₹{prod.variants[0].price}</div>
                  </div>
                </button>
                <button
                  onClick={() => addToCart(prod.id, prod.variants[0].id)}
                  className="px-2.5 py-1 rounded-lg bg-[#FF3366] text-white text-[10px] font-extrabold flex items-center gap-0.5 cursor-pointer shrink-0"
                >
                  <Plus className="w-3 h-3" /> ADD
                </button>
                <button
                  onClick={() => toggleWishlist(prod.id)}
                  className="p-1.5 text-slate-400 hover:text-rose-500 cursor-pointer shrink-0"
                  aria-label="Remove saved item"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))
          )}
        </div>

        {/* Footer Logout */}
        <div className="p-4 bg-white border-t border-[#EBE8F2]">
          <button
            onClick={logout}
            className="w-full py-2.5 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-extrabold flex items-center justify-center gap-2 transition cursor-pointer"
          >
            <LogOut className="w-4 h-4" /> Logout
          </button>
        </div>
      </aside>
    </div>
  );
};
