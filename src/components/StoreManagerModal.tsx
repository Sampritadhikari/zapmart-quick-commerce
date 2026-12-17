import React, { useState } from 'react';
import {
  BadgePercent,
  CheckCircle2,
  KeyRound,
  Lock,
  PackagePlus,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import { CATEGORY_TILES, formatRemainingRouteDistance } from '../data/couponsAndLocations';
import { useStore } from '../context/StoreContext';
import { ArtworkKind, Coupon, DietaryType } from '../types';

export const StoreManagerModal: React.FC = () => {
  const {
    isStoreManagerOpen,
    setIsStoreManagerOpen,
    products,
    addProduct,
    updateProductPricing,
    deleteProduct,
    getVariantStock,
    updateVariantStock,
    restockAll,
    coupons,
    createCoupon,
    deleteCoupon,
    resetStoreDefaults,
    orders,
    getOrderProgress,
    advanceOrderStage,
    verifyDeliveryOtp,
    trackerPaused,
    setTrackerPaused,
    trackerFastMode,
    setTrackerFastMode,
  } = useStore();

  const [tab, setTab] = useState<'orders' | 'inventory' | 'add_product' | 'coupons'>('orders');
  const [filterText, setFilterText] = useState('');
  const [otpInputs, setOtpInputs] = useState<Record<string, string>>({});
  const [otpFeedback, setOtpFeedback] = useState<Record<string, { ok: boolean; message: string }>>({});

  // Add Product form
  const [name, setName] = useState('');
  const [brand, setBrand] = useState('');
  const [categoryId, setCategoryId] = useState(CATEGORY_TILES[0].id);
  const [packLabel, setPackLabel] = useState('250 g');
  const [dietary, setDietary] = useState<DietaryType>('veg');
  const [price, setPrice] = useState('99');
  const [mrp, setMrp] = useState('129');
  const [superSaverPrice, setSuperSaverPrice] = useState('85');
  const [initialStock, setInitialStock] = useState('15');
  const [imageUrl, setImageUrl] = useState('');
  const [description, setDescription] = useState('');

  // Add Coupon form
  const [couponCode, setCouponCode] = useState('');
  const [couponTitle, setCouponTitle] = useState('');
  const [couponType, setCouponType] = useState<Coupon['discountType']>('flat');
  const [couponValue, setCouponValue] = useState('40');
  const [couponMinOrder, setCouponMinOrder] = useState('149');
  const [couponMsg, setCouponMsg] = useState('');

  if (!isStoreManagerOpen) return null;

  const filteredProducts = products.filter(
    (p) =>
      p.name.toLowerCase().includes(filterText.toLowerCase()) ||
      p.brand.toLowerCase().includes(filterText.toLowerCase()) ||
      p.categoryName.toLowerCase().includes(filterText.toLowerCase())
  );

  const handleAddProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const cat = CATEGORY_TILES.find((c) => c.id === categoryId) || CATEGORY_TILES[0];
    const pNum = Math.max(1, Number(price) || 99);
    const mNum = Math.max(pNum, Number(mrp) || pNum);
    const sNum = Math.max(1, Math.min(pNum, Number(superSaverPrice) || pNum));
    addProduct({
      name,
      brand: brand || 'ZapMart Fresh',
      tab: cat.tab,
      categoryId: cat.id,
      categoryName: cat.name,
      artwork: cat.artwork as ArtworkKind,
      imageUrl: imageUrl.trim() || undefined,
      packBadgeText: packLabel,
      dietary,
      price: pNum,
      mrp: mNum,
      superSaverPrice: sNum,
      initialStock: Math.max(0, Number(initialStock) || 12),
      description,
    });
    setName('');
    setBrand('');
    setImageUrl('');
    setDescription('');
    setTab('inventory');
  };

  const handleCreateCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    const res = createCoupon({
      code: couponCode.toUpperCase(),
      title: couponTitle.trim() || `Save with ${couponCode.toUpperCase()}`,
      description: `Custom promo valid on orders ₹${Number(couponMinOrder) || 0}+`,
      minOrder: Math.max(0, Number(couponMinOrder) || 0),
      discountType: couponType,
      discountValue: Math.max(1, Number(couponValue) || 25),
      maxDiscount: couponType === 'percent' ? 150 : undefined,
    });
    setCouponMsg(res.message);
    if (res.ok) {
      setCouponCode('');
      setCouponTitle('');
    }
  };

  const handleVerifyOrderOtp = (orderId: string) => {
    const code = otpInputs[orderId] || '';
    const res = verifyDeliveryOtp(orderId, code);
    setOtpFeedback((prev) => ({ ...prev, [orderId]: res }));
    if (res.ok) {
      setOtpInputs((prev) => ({ ...prev, [orderId]: '' }));
    }
  };

  const activeOrderCount = orders.filter(
    (o) => o.status !== 'delivered' && o.status !== 'cancelled'
  ).length;

  return (
    <div
      className="fixed inset-0 z-[72] bg-black/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={() => setIsStoreManagerOpen(false)}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-3xl bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden animate-fade-up flex flex-col sheet-max-h-92 pb-safe"
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-[#2E0B5E] to-[#4A148C] text-white px-6 py-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <SlidersHorizontal className="w-5 h-5 text-amber-300" />
            <div>
              <h3 className="text-base sm:text-lg font-extrabold">
                ZapMart Live Store &amp; Catalog Manager
              </h3>
              <p className="text-[11px] text-purple-200">
                All edits persist immediately to your live storefront ({products.length} products ·{' '}
                {coupons.length} coupons)
              </p>
            </div>
          </div>
          <button
            onClick={() => setIsStoreManagerOpen(false)}
            className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tabs */}
        <div className="px-6 pt-3 border-b border-[#EBE8F2] flex items-center justify-between gap-2 flex-wrap bg-[#FAF9FC]">
          <div className="flex items-center gap-4 flex-wrap">
            <button
              onClick={() => setTab('orders')}
              className={`pb-2.5 text-xs font-extrabold border-b-2 flex items-center gap-1.5 cursor-pointer ${
                tab === 'orders'
                  ? 'border-[#FF3366] text-[#2E0B5E]'
                  : 'border-transparent text-slate-400'
              }`}
            >
              <Truck className="w-3.5 h-3.5" />
              <span>Packaging &amp; Dispatch</span>
              {activeOrderCount > 0 && (
                <span className="px-1.5 py-0.2 rounded-full bg-[#FF3366] text-white text-[10px]">
                  {activeOrderCount}
                </span>
              )}
            </button>
            <button
              onClick={() => setTab('inventory')}
              className={`pb-2.5 text-xs font-extrabold border-b-2 cursor-pointer ${
                tab === 'inventory'
                  ? 'border-[#FF3366] text-[#2E0B5E]'
                  : 'border-transparent text-slate-400'
              }`}
            >
              Live Inventory &amp; Pricing
            </button>
            <button
              onClick={() => setTab('add_product')}
              className={`pb-2.5 text-xs font-extrabold border-b-2 flex items-center gap-1 cursor-pointer ${
                tab === 'add_product'
                  ? 'border-[#FF3366] text-[#2E0B5E]'
                  : 'border-transparent text-slate-400'
              }`}
            >
              <PackagePlus className="w-3.5 h-3.5" /> Add New Product
            </button>
            <button
              onClick={() => setTab('coupons')}
              className={`pb-2.5 text-xs font-extrabold border-b-2 flex items-center gap-1 cursor-pointer ${
                tab === 'coupons'
                  ? 'border-[#FF3366] text-[#2E0B5E]'
                  : 'border-transparent text-slate-400'
              }`}
            >
              <BadgePercent className="w-3.5 h-3.5" /> Coupons ({coupons.length})
            </button>
          </div>
          <button
            onClick={resetStoreDefaults}
            className="mb-2 px-2.5 py-1 rounded-lg border border-slate-200 bg-white hover:border-rose-300 text-[11px] font-bold text-slate-600 hover:text-rose-600 flex items-center gap-1 cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" /> Reset Demo Data
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto scroll-sheet p-5 sm:p-6 space-y-4">
          {tab === 'orders' && (
            <div className="space-y-4">
              {/* Packaging Center Automation Panel */}
              <div className="p-4 rounded-2xl bg-[#FAF9FC] border border-[#EBE8F2] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="text-xs font-extrabold text-[#2E0B5E] flex items-center gap-1.5">
                    <span>Automated Packaging &amp; Dispatch System</span>
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded-full font-extrabold ${
                        !trackerPaused
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-slate-200 text-slate-600'
                      }`}
                    >
                      {!trackerPaused ? 'AUTO: ON' : 'PAUSED'}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500">
                    Automatically advances <strong>Confirmed → Packing → On the Way</strong>.{' '}
                    <strong>Delivered</strong> unlocks only when partner verifies customer OTP.
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setTrackerFastMode((f) => !f)}
                    className={`px-3 py-1.5 rounded-xl text-[11px] font-bold border cursor-pointer ${
                      trackerFastMode
                        ? 'bg-purple-50 border-purple-200 text-[#2E0B5E]'
                        : 'bg-white border-slate-200 text-slate-600'
                    }`}
                  >
                    {trackerFastMode ? 'Fast Auto' : 'Normal Auto'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setTrackerPaused((p) => !p)}
                    className={`px-3 py-1.5 rounded-xl text-[11px] font-extrabold cursor-pointer ${
                      !trackerPaused
                        ? 'bg-[#2E0B5E] text-white'
                        : 'bg-emerald-600 text-white'
                    }`}
                  >
                    {!trackerPaused ? 'Pause Auto' : 'Enable Auto'}
                  </button>
                </div>
              </div>

              {orders.length === 0 ? (
                <div className="p-6 rounded-2xl border border-dashed border-slate-200 text-center text-xs text-slate-500">
                  No orders in Packaging Center yet. Place an order from storefront to manage dispatch &amp; OTP verification.
                </div>
              ) : (
                <div className="space-y-3">
                  {orders.map((order) => {
                    const distText = formatRemainingRouteDistance(
                      order.address,
                      getOrderProgress(order.id),
                      order.status
                    );
                    const fb = otpFeedback[order.id];
                    const stages: { key: string; label: string; done: boolean }[] = [
                      {
                        key: 'confirmed',
                        label: 'Confirmed',
                        done: order.status !== 'cancelled',
                      },
                      {
                        key: 'packing',
                        label: 'Packing',
                        done:
                          order.status === 'packing' ||
                          order.status === 'out_for_delivery' ||
                          order.status === 'delivered',
                      },
                      {
                        key: 'out_for_delivery',
                        label: 'On the Way',
                        done:
                          order.status === 'out_for_delivery' || order.status === 'delivered',
                      },
                      {
                        key: 'delivered',
                        label: 'Delivered',
                        done: order.status === 'delivered',
                      },
                    ];

                    return (
                      <div
                        key={order.id}
                        className="p-4 rounded-2xl border border-[#EBE8F2] bg-white space-y-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <div className="text-sm font-extrabold text-[#1A1625] flex items-center gap-2">
                              <span>Order #{order.id}</span>
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                                {order.createdAt}
                              </span>
                            </div>
                            <div className="text-xs text-slate-500 mt-0.5">
                              {order.address.title}, {order.address.city} · Partner:{' '}
                              <strong>{order.riderName}</strong> ·{' '}
                              {order.status === 'confirmed' || order.status === 'packing'
                                ? `At Hub (${distText})`
                                : `${distText} away`}
                            </div>
                          </div>
                          <div className="text-sm font-extrabold text-[#2E0B5E]">
                            ₹{order.grandTotal}
                          </div>
                        </div>

                        {/* 4-Stage Pipeline Status */}
                        <div className="grid grid-cols-4 gap-1.5">
                          {stages.map((st) => (
                            <div
                              key={st.key}
                              className={`px-2 py-1.5 rounded-xl text-[10px] font-extrabold border flex items-center justify-center gap-1 ${
                                st.done
                                  ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                                  : 'bg-slate-50 border-slate-200 text-slate-400'
                              }`}
                            >
                              {st.done ? (
                                <CheckCircle2 className="w-3 h-3 shrink-0" />
                              ) : st.key === 'delivered' ? (
                                <Lock className="w-3 h-3 shrink-0" />
                              ) : null}
                              <span className="truncate">{st.label}</span>
                            </div>
                          ))}
                        </div>

                        {/* Packaging Center Controls + Delivery Partner OTP Handover */}
                        {order.status === 'delivered' ? (
                          <div className="px-3 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-extrabold text-emerald-700 flex items-center gap-1.5">
                            <CheckCircle2 className="w-4 h-4" />
                            <span>Customer OTP Verified · Order Delivered</span>
                          </div>
                        ) : order.status === 'cancelled' ? (
                          <div className="px-3 py-2 rounded-xl bg-slate-100 text-xs font-bold text-slate-500">
                            Order Cancelled
                          </div>
                        ) : (
                          <div className="pt-2 border-t border-slate-100 space-y-2.5">
                            {(order.status === 'confirmed' || order.status === 'packing') && (
                              <div className="flex items-center justify-between gap-2 bg-purple-50/70 px-3 py-2 rounded-xl">
                                <span className="text-[11px] font-semibold text-[#2E0B5E]">
                                  Packaging Center stage updates automatically, or trigger instant dispatch:
                                </span>
                                <button
                                  type="button"
                                  onClick={() => advanceOrderStage(order.id)}
                                  className="px-3 py-1.5 rounded-lg bg-[#2E0B5E] text-white text-[11px] font-extrabold shrink-0 cursor-pointer"
                                >
                                  {order.status === 'confirmed'
                                    ? 'Start Packing'
                                    : 'Dispatch Rider'}
                                </button>
                              </div>
                            )}

                            {/* Delivery Partner OTP Verification Gate for Delivered */}
                            <div className="p-3 rounded-xl bg-[#FAF9FC] border border-[#EBE8F2] space-y-2">
                              <div className="flex items-center gap-1.5 text-[11px] font-extrabold text-[#1A1625]">
                                <KeyRound className="w-3.5 h-3.5 text-[#FF3366]" />
                                <span>
                                  Delivery Partner Handover — Verify Customer OTP to Check Delivered
                                </span>
                              </div>
                              <div className="flex items-center gap-2">
                                <input
                                  type="text"
                                  inputMode="numeric"
                                  maxLength={4}
                                  value={otpInputs[order.id] || ''}
                                  onChange={(e) => {
                                    const val = e.target.value.replace(/\D/g, '').slice(0, 4);
                                    setOtpInputs((prev) => ({ ...prev, [order.id]: val }));
                                  }}
                                  placeholder="Enter 4-digit Customer OTP"
                                  className="flex-1 px-3 py-2 rounded-xl border border-[#E2DCEB] bg-white text-xs font-mono font-bold tracking-widest focus:outline-none focus:border-[#2E0B5E]"
                                />
                                <button
                                  type="button"
                                  onClick={() => handleVerifyOrderOtp(order.id)}
                                  className="px-3.5 py-2 rounded-xl bg-[#FF3366] hover:bg-[#e11d48] text-white text-xs font-extrabold shrink-0 cursor-pointer"
                                >
                                  Verify OTP &amp; Deliver
                                </button>
                              </div>
                              {fb && (
                                <p
                                  className={`text-[11px] font-bold ${
                                    fb.ok ? 'text-emerald-700' : 'text-rose-600'
                                  }`}
                                >
                                  {fb.message}
                                </p>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {tab === 'inventory' && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 border border-[#E2DCEB] rounded-xl px-3 py-2 flex-1 min-w-[200px]">
                  <Search className="w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    value={filterText}
                    onChange={(e) => setFilterText(e.target.value)}
                    placeholder="Filter catalog by name, brand, or category..."
                    className="w-full text-xs focus:outline-none"
                  />
                </div>
                <button
                  onClick={restockAll}
                  className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" /> Restock All
                </button>
              </div>

              <div className="divide-y divide-slate-100 border border-[#EBE8F2] rounded-2xl overflow-hidden">
                {filteredProducts.slice(0, 30).map((p) => {
                  const v = p.variants[0];
                  const stock = getVariantStock(p.id, v.id);

                  return (
                    <div
                      key={p.id}
                      className="p-3 bg-white flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 text-xs"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="font-extrabold text-[#1A1625] truncate">{p.name}</div>
                        <div className="text-[11px] text-slate-500">
                          {p.brand} · {p.categoryName} · {v.label}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <label className="flex items-center gap-1 text-[11px] text-slate-500">
                          <span>₹</span>
                          <input
                            type="number"
                            min={1}
                            value={v.price}
                            onChange={(e) =>
                              updateProductPricing(
                                p.id,
                                v.id,
                                Number(e.target.value) || 1,
                                Math.min(v.superSaverPrice, Number(e.target.value) || 1)
                              )
                            }
                            className="w-16 px-2 py-1 rounded-lg border border-[#E2DCEB] font-bold text-slate-900"
                          />
                        </label>

                        <div className="flex items-center border border-[#E2DCEB] rounded-lg overflow-hidden">
                          <button
                            onClick={() => updateVariantStock(p.id, v.id, stock - 1)}
                            className="px-2 py-1 bg-slate-50 hover:bg-slate-100 font-bold cursor-pointer"
                          >
                            -
                          </button>
                          <span
                            className={`px-2 py-1 font-extrabold min-w-[44px] text-center ${
                              stock === 0 ? 'text-rose-600' : 'text-emerald-700'
                            }`}
                          >
                            {stock} qty
                          </span>
                          <button
                            onClick={() => updateVariantStock(p.id, v.id, stock + 5)}
                            className="px-2 py-1 bg-slate-50 hover:bg-slate-100 font-bold cursor-pointer"
                          >
                            +5
                          </button>
                        </div>

                        <button
                          onClick={() => deleteProduct(p.id)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 cursor-pointer"
                          title="Delete product"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {tab === 'add_product' && (
            <form onSubmit={handleAddProduct} className="space-y-3 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-600 mb-1">Product Name *</label>
                  <input
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Organic Alphonso Pulp"
                    className="w-full px-3 py-2 rounded-xl border border-[#E2DCEB] focus:outline-none focus:border-[#2E0B5E]"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-600 mb-1">Brand</label>
                  <input
                    value={brand}
                    onChange={(e) => setBrand(e.target.value)}
                    placeholder="e.g. ZapMart Fresh"
                    className="w-full px-3 py-2 rounded-xl border border-[#E2DCEB] focus:outline-none focus:border-[#2E0B5E]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-slate-600 mb-1">Category</label>
                  <select
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#E2DCEB] bg-white focus:outline-none focus:border-[#2E0B5E]"
                  >
                    {CATEGORY_TILES.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-600 mb-1">Pack / Weight</label>
                  <input
                    value={packLabel}
                    onChange={(e) => setPackLabel(e.target.value)}
                    placeholder="e.g. 500 ml"
                    className="w-full px-3 py-2 rounded-xl border border-[#E2DCEB] focus:outline-none focus:border-[#2E0B5E]"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-600 mb-1">Dietary</label>
                  <select
                    value={dietary}
                    onChange={(e) => setDietary(e.target.value as DietaryType)}
                    className="w-full px-3 py-2 rounded-xl border border-[#E2DCEB] bg-white focus:outline-none focus:border-[#2E0B5E]"
                  >
                    <option value="veg">Veg</option>
                    <option value="non-veg">Non-Veg</option>
                    <option value="none">None (Tech/Home)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block font-bold text-slate-600 mb-1">Price (₹)</label>
                  <input
                    type="number"
                    min={1}
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#E2DCEB]"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-600 mb-1">MRP (₹)</label>
                  <input
                    type="number"
                    min={1}
                    value={mrp}
                    onChange={(e) => setMrp(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#E2DCEB]"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-600 mb-1">Super Saver (₹)</label>
                  <input
                    type="number"
                    min={1}
                    value={superSaverPrice}
                    onChange={(e) => setSuperSaverPrice(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#E2DCEB]"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-600 mb-1">Initial Stock</label>
                  <input
                    type="number"
                    min={0}
                    value={initialStock}
                    onChange={(e) => setInitialStock(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#E2DCEB]"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-600 mb-1">
                  Optional Image URL (falls back to category artwork)
                </label>
                <input
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="/images/products/fresh-mango.jpg or https://..."
                  className="w-full px-3 py-2 rounded-xl border border-[#E2DCEB]"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-600 mb-1">Description</label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Short product description..."
                  className="w-full px-3 py-2 rounded-xl border border-[#E2DCEB]"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-[#FF3366] hover:bg-[#e52857] text-white font-extrabold text-sm flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" /> Publish Product to Storefront
              </button>
            </form>
          )}

          {tab === 'coupons' && (
            <div className="space-y-4 text-xs">
              <form
                onSubmit={handleCreateCoupon}
                className="p-4 rounded-2xl bg-[#FAF9FC] border border-[#EBE8F2] space-y-3"
              >
                <div className="font-extrabold text-[#2E0B5E]">Create Live Coupon Code</div>
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
                  <input
                    required
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                    placeholder="CODE (e.g. SAVE40)"
                    className="px-3 py-2 rounded-xl border border-[#E2DCEB] bg-white font-bold uppercase"
                  />
                  <select
                    value={couponType}
                    onChange={(e) => setCouponType(e.target.value as Coupon['discountType'])}
                    className="px-3 py-2 rounded-xl border border-[#E2DCEB] bg-white font-semibold"
                  >
                    <option value="flat">Flat ₹ OFF</option>
                    <option value="percent">% OFF</option>
                    <option value="free_delivery">Free Delivery</option>
                  </select>
                  <input
                    type="number"
                    min={1}
                    value={couponValue}
                    onChange={(e) => setCouponValue(e.target.value)}
                    placeholder="Discount Value"
                    className="px-3 py-2 rounded-xl border border-[#E2DCEB] bg-white"
                  />
                  <input
                    type="number"
                    min={0}
                    value={couponMinOrder}
                    onChange={(e) => setCouponMinOrder(e.target.value)}
                    placeholder="Min Order (₹)"
                    className="px-3 py-2 rounded-xl border border-[#E2DCEB] bg-white"
                  />
                </div>
                <div className="flex gap-2">
                  <input
                    value={couponTitle}
                    onChange={(e) => setCouponTitle(e.target.value)}
                    placeholder="Offer title (e.g. Flat ₹40 OFF on evening snacks)"
                    className="flex-1 px-3 py-2 rounded-xl border border-[#E2DCEB] bg-white"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-[#2E0B5E] text-white font-extrabold cursor-pointer"
                  >
                    Add Coupon
                  </button>
                </div>
                {couponMsg && <p className="font-bold text-emerald-700">{couponMsg}</p>}
              </form>

              <div className="space-y-2">
                {coupons.map((c) => (
                  <div
                    key={c.code}
                    className="p-3 rounded-xl border border-[#EBE8F2] flex items-center justify-between gap-3"
                  >
                    <div>
                      <span className="px-2 py-0.5 rounded bg-[#2E0B5E]/10 text-[#2E0B5E] font-extrabold mr-2">
                        {c.code}
                      </span>
                      <span className="font-bold text-[#1A1625]">{c.title}</span>
                      <div className="text-[11px] text-slate-500 mt-0.5">
                        Min ₹{c.minOrder} · {c.discountType} ({c.discountValue})
                      </div>
                    </div>
                    <button
                      onClick={() => deleteCoupon(c.code)}
                      className="p-1.5 text-slate-400 hover:text-rose-600 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
