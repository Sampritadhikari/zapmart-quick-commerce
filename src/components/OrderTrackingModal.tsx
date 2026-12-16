import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  CloudRain,
  MapPin,
  MessageSquareMore,
  PackageCheck,
  Phone,
  Play,
  ShoppingBag,
  Sun,
  Zap,
} from 'lucide-react';
import { getOrderOtp, useStore } from '../context/StoreContext';
import { formatRemainingRouteDistance, getRiderCheckpointLabel } from '../data/couponsAndLocations';
import { OrderStatus } from '../types';
import { GoogleDeliveryMap } from './GoogleDeliveryMap';

const STAGES: { key: OrderStatus; title: string }[] = [
  { key: 'confirmed', title: 'Confirmed' },
  { key: 'packing', title: 'Packing' },
  { key: 'out_for_delivery', title: 'On the Way' },
  { key: 'delivered', title: 'Delivered' },
];

const PROMO_SLIDES = [
  { cta: 'APPLY NOW', headline: '5% Cashback & Zero Fee on ZapCard' },
  { cta: 'GET PASS', headline: 'Unlimited Free Fast Delivery with Pass' },
  { cta: 'CLAIM NOW', headline: 'Flat ₹50 OFF on orders above ₹499' },
  { cta: 'UNLOCK NOW', headline: 'Priority Dispatch during Rain Hours' },
  { cta: 'VIEW DEALS', headline: 'Up to 35% OFF on Fresh Produce & Dairy' },
  { cta: 'REDEEM NOW', headline: 'Zero Handling Fee on Daily Essentials' },
  { cta: 'APPLY CODE', headline: 'Extra Instant Cashback on UPI Payments' },
  { cta: 'TRACK LIVE', headline: 'Static Route with Live Partner GPS Pin' },
];

/** Cute purple hooded delivery partner avatar matching the Order Status footer row */
const RiderAvatarIllustration: React.FC = () => (
  <svg viewBox="0 0 64 64" className="w-full h-full">
    <circle cx="32" cy="32" r="32" fill="#EFE8FF" />
    <path d="M12 64 C14 48, 50 48, 52 64 Z" fill="#6D28D9" />
    <path d="M26 51 L32 58 L38 51 Z" fill="#FFFFFF" opacity="0.9" />
    <circle cx="32" cy="29" r="16" fill="#5B21B6" />
    <circle cx="32" cy="31" r="10.5" fill="#F6C8A4" />
    <circle cx="28" cy="30" r="1.4" fill="#1F2937" />
    <circle cx="36" cy="30" r="1.4" fill="#1F2937" />
    <path d="M27.5 34.5 Q32 32.5 36.5 34.5" stroke="#374151" strokeWidth="1.6" fill="none" strokeLinecap="round" />
    <path d="M29 36.5 Q32 38.5 35 36.5" stroke="#9A3412" strokeWidth="1.2" fill="none" strokeLinecap="round" />
    <rect x="29" y="16" width="6" height="4" rx="1.5" fill="#FF3366" />
  </svg>
);

/** Co-branded curved ZapCard promo graphic matching the right half of the status card */
const ZapCardPromoGraphic: React.FC = () => (
  <div className="w-full h-full bg-gradient-to-br from-[#F4EEFF] via-[#EAE0FF] to-[#DEC9FF] rounded-l-[42px] px-3 py-3.5 flex flex-col justify-between items-center text-center relative overflow-hidden select-none">
    <div className="w-full flex items-center justify-center gap-1 text-[9px] font-extrabold text-[#1E1B4B]">
      <span className="px-1.5 py-0.5 rounded bg-white/85 text-[#B91C1C] tracking-tight shadow-2xs">
        HDFC BANK
      </span>
      <span className="text-slate-400">|</span>
      <span className="text-[#4C1D95] tracking-tight">ZAP NEUCARD</span>
    </div>

    <div className="relative flex items-center justify-center my-2 w-full h-24">
      <div className="absolute left-2 top-1 w-6 h-6 rounded-full bg-white/85 shadow-xs flex items-center justify-center text-[10px] font-black text-[#6D28D9]">
        5%
      </div>
      <div className="absolute left-3 bottom-2 w-6 h-6 rounded-full bg-white/85 shadow-xs flex items-center justify-center text-[10px]">
        ⚡
      </div>

      <div className="relative z-10 w-[86px] h-[54px] -rotate-12 rounded-xl bg-gradient-to-br from-[#4C1D95] via-[#6D28D9] to-[#2E0B5E] p-2 text-left text-white shadow-lg border border-white/25 flex flex-col justify-between">
        <div className="flex items-center justify-between">
          <div className="w-4 h-3 rounded-xs bg-amber-300/90" />
          <span className="text-[7px] font-black tracking-wider text-purple-200">NEUCARD</span>
        </div>
        <div className="text-[16px] font-black leading-none text-white/90 tracking-tighter">
          Z
        </div>
      </div>

      <div className="absolute right-0 bottom-0 w-12 h-8 rounded-tl-2xl bg-[#F3C5A2] border-t border-l border-[#E6AC84] rotate-[-10deg] opacity-95 shadow-xs" />
    </div>

    <div className="text-[11px] font-semibold text-slate-700 leading-tight">
      Switch to <strong className="text-[#2E0B5E] font-extrabold">NeuCard</strong>
    </div>
  </div>
);

/** Previous stage peeking purple character on the left edge */
const LeftPeekingStageCard: React.FC<{ onClick: () => void }> = ({ onClick }) => (
  <button
    type="button"
    onClick={onClick}
    title="View earlier packing update"
    className="w-7 sm:w-10 shrink-0 -ml-2.5 sm:-ml-3 rounded-r-[24px] bg-white border border-l-0 border-slate-200/90 shadow-md overflow-hidden flex items-center justify-end pr-0.5 hover:w-9 sm:hover:w-12 transition-all cursor-pointer"
  >
    <svg viewBox="0 0 36 80" className="w-7 h-16 shrink-0">
      <circle cx="8" cy="40" r="20" fill="#9333EA" />
      <circle cx="14" cy="36" r="2.2" fill="#FFFFFF" />
      <circle cx="14.5" cy="36" r="1.1" fill="#111827" />
      <path d="M8 44 Q14 48 18 44" stroke="#111827" strokeWidth="2" fill="none" strokeLinecap="round" />
      <line x1="20" y1="38" x2="32" y2="34" stroke="#111827" strokeWidth="2.5" strokeLinecap="round" />
      <line x1="20" y1="45" x2="32" y2="48" stroke="#111827" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  </button>
);

export const OrderTrackingModal: React.FC = () => {
  const {
    orders,
    trackingOrderId,
    setTrackingOrderId,
    isTrackerOpen,
    setIsTrackerOpen,
    getOrderProgress,
    startDemoDeliveryOrder,
    selectedAddress,
    googleMapsApiKey,
    showToast,
    setIsSupportOpen,
    setIsCouponOpen,
  } = useStore();

  const isOpen = isTrackerOpen || Boolean(trackingOrderId);
  const order =
    orders.find((o) => o.id === trackingOrderId) ||
    orders.find((o) => o.status !== 'delivered' && o.status !== 'cancelled') ||
    orders[0] ||
    null;

  const demoPreviewProgress = 0.58;
  const [promoIndex, setPromoIndex] = useState<number>(0);
  const [rainDelay, setRainDelay] = useState<boolean>(true);

  const closeModal = () => {
    setIsTrackerOpen(false);
    setTrackingOrderId(null);
  };

  // Subtle auto-rotation on dark top promo strip
  useEffect(() => {
    if (!isOpen) return;
    const timer = window.setInterval(() => {
      setPromoIndex((i) => (i + 1) % PROMO_SLIDES.length);
    }, 5500);
    return () => window.clearInterval(timer);
  }, [isOpen]);

  if (!isOpen) return null;

  const currentSlide = PROMO_SLIDES[promoIndex];
  const progress = order ? getOrderProgress(order.id) : demoPreviewProgress;
  const activeAddress = order ? order.address : selectedAddress;
  const activeEtaBase = order ? order.etaMins : selectedAddress.etaMins;
  const activeStatus: OrderStatus = order ? order.status : 'out_for_delivery';
  const activeRider = order ? order.riderName : 'Ronita Reang';
  const orderOtp = order ? getOrderOtp(order) : '1279';
  const isAtDoorstep = activeStatus === 'out_for_delivery' && progress >= 0.96;

  const totalSecs = activeEtaBase * 60;
  const remainingSecs =
    activeStatus === 'delivered' ? 0 : Math.max(45, Math.round(totalSecs * (1 - progress)));
  const etaMinsRemaining = Math.max(1, Math.ceil(remainingSecs / 60)) + (rainDelay && activeStatus === 'out_for_delivery' ? 1 : 0);
  const checkpointLabel = getRiderCheckpointLabel(activeAddress, progress);
  const distanceAwayText = formatRemainingRouteDistance(activeAddress, progress, activeStatus);

  const currentIdx = STAGES.findIndex((s) => s.key === activeStatus);

  const heroHeadline =
    activeStatus === 'confirmed'
      ? 'Order confirmed by hub'
      : activeStatus === 'packing'
      ? 'Packing your fresh bag'
      : isAtDoorstep
      ? `Share OTP with ${activeRider.split(' ')[0]}`
      : activeStatus === 'out_for_delivery'
      ? 'Your order is on the way'
      : 'Order has been delivered!';

  const heroSubNote =
    activeStatus === 'delivered'
      ? `OTP verified at ${activeAddress.label}`
      : activeStatus === 'confirmed'
      ? 'Packaging center queue assigned'
      : activeStatus === 'packing'
      ? 'Cold-chain & seal check underway'
      : isAtDoorstep
      ? 'Waiting for delivery OTP check'
      : rainDelay
      ? 'Expecting delay due to rain'
      : checkpointLabel;

  const driverBannerNote =
    activeStatus === 'delivered'
      ? 'Handed over after OTP verification. Enjoy your ZapMart order!'
      : activeStatus === 'confirmed'
      ? 'Packaging center is automatically assigning a packer for your items'
      : activeStatus === 'packing'
      ? 'Verifying ice-pack & fragile items before rider dispatch'
      : isAtDoorstep
      ? `Partner is at your door — share OTP ${orderOtp} to mark Delivered`
      : rainDelay
      ? 'I might drive slower than usual due to rain'
      : `Live location: ${checkpointLabel}`;

  const handlePromoAction = () => {
    setIsCouponOpen(true);
    showToast(`${currentSlide.headline} — Check available offers`);
  };

  const handleCallRider = () => {
    showToast(`Connecting masked call to ${activeRider}...`);
  };

  return (
    <div
      className="fixed inset-0 z-[75] bg-black/60 backdrop-blur-xs flex items-center justify-center p-0 sm:p-4"
      onClick={closeModal}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:max-w-[500px] h-[100dvh] sm:h-auto sm:max-h-[94dvh] bg-[#F2F3F7] rounded-none sm:rounded-[30px] shadow-2xl overflow-hidden animate-fade-up flex flex-col pb-safe"
      >
        {/* Top White Navigation Bar */}
        <div className="bg-white px-4 py-3 border-b border-slate-100 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={closeModal}
              aria-label="Close Order Status"
              className="w-9 h-9 rounded-full border border-slate-200/90 bg-white hover:bg-slate-50 flex items-center justify-center text-[#14141A] shadow-2xs transition cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <h2 className="text-[17px] font-extrabold text-[#14141A] tracking-tight">
              Order Status
            </h2>
          </div>

          <button
            type="button"
            onClick={() => setIsSupportOpen(true)}
            className="px-3.5 py-1.5 rounded-full border border-slate-200 bg-white hover:bg-rose-50/70 flex items-center gap-1.5 text-xs font-extrabold text-[#E11D48] shadow-2xs transition cursor-pointer"
          >
            <MessageSquareMore className="w-4 h-4" />
            <span>Get Help</span>
          </button>
        </div>

        {/* Scrollable Sheet Content */}
        <div className="overflow-y-auto flex-1 bg-[#F2F3F7]">
          {/* Dark Hero Promo Strip (matching exact black APPLY NOW > banner + dots) */}
          <div className="bg-[#08080B] text-white px-4 pt-3 pb-5">
            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={handlePromoAction}
                className="bg-white hover:bg-rose-50 text-[#D81B60] text-[12px] font-black tracking-wide px-4 py-2 rounded-xl shadow-sm inline-flex items-center gap-1 transition cursor-pointer shrink-0"
              >
                <span>{currentSlide.cta}</span>
                <ChevronRight className="w-3.5 h-3.5 stroke-[3]" />
              </button>
              <span className="text-[11px] text-slate-300 font-medium text-right truncate">
                {currentSlide.headline}
              </span>
            </div>

            {/* Carousel Pagination Dots */}
            <div className="mt-4 flex items-center gap-1.5">
              {PROMO_SLIDES.map((s, idx) => (
                <button
                  key={s.headline}
                  type="button"
                  onClick={() => setPromoIndex(idx)}
                  aria-label={`Promo slide ${idx + 1}`}
                  className={`h-1.5 rounded-full transition-all cursor-pointer ${
                    idx === promoIndex
                      ? 'w-5 bg-white'
                      : 'w-1.5 bg-white/30 hover:bg-white/60'
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Card Stack Area (#F2F3F7) */}
          <div className="px-2.5 sm:px-3.5 pt-4 pb-5 space-y-3.5">
            {/* Horizontal Peeking Card Carousel + Main Zepto Order Status Card */}
            <div className="flex items-stretch gap-2.5">
              <LeftPeekingStageCard
                onClick={() =>
                  order
                    ? showToast(`Order #${order.id} · ${checkpointLabel}`)
                    : showToast('Start a live demo order below to watch every stage!')
                }
              />

              <div className="flex-1 min-w-0 bg-white rounded-[26px] border border-slate-200/80 shadow-[0_8px_24px_rgba(15,23,42,0.07)] p-3 space-y-2.5">
                {/* Split ETA + Card Visual Box */}
                <div className="rounded-[18px] border border-slate-200/75 bg-white overflow-hidden grid grid-cols-12 min-h-[192px]">
                  {/* Left: Arriving in X mins */}
                  <div className="col-span-6 p-3.5 flex flex-col justify-between bg-white">
                    <div>
                      <div className="text-[13.5px] font-medium text-slate-600 leading-tight">
                        {activeStatus === 'delivered'
                          ? 'Delivered'
                          : isAtDoorstep
                          ? 'Partner at door'
                          : activeStatus === 'packing'
                          ? 'Packing in'
                          : 'Arriving in'}
                      </div>
                      <div className="text-[28px] sm:text-[32px] leading-[1.06] font-black text-[#7C1FE6] tracking-tight mt-0.5">
                        {activeStatus === 'delivered'
                          ? 'Done'
                          : isAtDoorstep
                          ? 'Arrived'
                          : `${etaMinsRemaining} ${etaMinsRemaining === 1 ? 'min' : 'mins'}`}
                      </div>
                      <div className="text-[15.5px] sm:text-[17px] leading-[1.2] font-extrabold text-[#14141A] mt-3">
                        {heroHeadline}
                      </div>
                    </div>

                    <p className="text-[11.5px] sm:text-[12px] text-slate-500 leading-snug mt-2">
                      {heroSubNote}
                    </p>
                  </div>

                  {/* Right: Curved Lavender Promo Visual */}
                  <button
                    type="button"
                    onClick={handlePromoAction}
                    className="col-span-6 p-0 text-left cursor-pointer focus:outline-none"
                    title="Explore ZapCard & Coupons"
                  >
                    <ZapCardPromoGraphic />
                  </button>
                </div>

                {/* Amber Driver / Weather Note Strip */}
                <div className="rounded-xl bg-[#FDF2DA] border border-[#F7E3B5] px-3 py-2 flex items-center justify-between gap-2">
                  <span className="text-[11.5px] sm:text-[12px] font-medium text-[#664A1A] leading-snug">
                    {driverBannerNote}
                  </span>
                  {activeStatus === 'out_for_delivery' && (
                    <button
                      type="button"
                      onClick={() => setRainDelay((r) => !r)}
                      title="Toggle rain delay vs live checkpoint note"
                      className="shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/80 hover:bg-white text-[10px] font-bold text-[#664A1A] border border-amber-200 cursor-pointer"
                    >
                      {rainDelay ? (
                        <>
                          <CloudRain className="w-3 h-3 text-sky-600" />
                          <span>Rain</span>
                        </>
                      ) : (
                        <>
                          <Sun className="w-3 h-3 text-amber-500" />
                          <span>Clear</span>
                        </>
                      )}
                    </button>
                  )}
                </div>

                {/* Delivery Partner + OTP Box + Pink Call Circle Row */}
                <div className="flex items-center justify-between gap-2 pt-0.5 px-0.5">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-11 h-11 rounded-full bg-[#EFE8FF] border border-[#DDD0FF] shrink-0 overflow-hidden">
                      <RiderAvatarIllustration />
                    </div>
                    <div className="min-w-0">
                      <div className="text-[13.5px] font-extrabold text-[#14141A] leading-tight truncate">
                        {activeRider}
                      </div>
                      <div className="text-[11.5px] font-medium text-slate-500 leading-tight mt-0.5">
                        Delivery Partner
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <div className="rounded-xl border border-slate-200 bg-white px-2.5 py-1 text-center shadow-2xs">
                      <div className="text-[9px] font-bold tracking-wider text-slate-500 uppercase leading-none">
                        OTP
                      </div>
                      <div className="text-[13px] font-black tracking-[0.22em] pl-[0.22em] text-[#0E9F8E] leading-tight mt-0.5">
                        {orderOtp}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={handleCallRider}
                      title={`Call ${activeRider}`}
                      className="w-10 h-10 rounded-full bg-[#FFE9EE] hover:bg-[#FFD6DF] text-[#E11D48] flex items-center justify-center transition cursor-pointer"
                    >
                      <Phone className="w-4 h-4 fill-[#E11D48]" />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Live Static Route Map & Partner GPS Tracking Card */}
            <div className="bg-white rounded-[24px] border border-slate-200/80 shadow-xs p-3.5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#14141A]">
                  <MapPin className="w-3.5 h-3.5 text-[#7C1FE6]" />
                  <span>Partner Route Progress</span>
                  {order && (
                    <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
                      #{order.id}
                    </span>
                  )}
                </div>

                {order && (
                  <span className="text-[10px] font-bold text-[#7C1FE6] bg-purple-50 px-2.5 py-0.5 rounded-full">
                    {activeStatus === 'delivered'
                      ? 'Delivered'
                      : activeStatus === 'confirmed' || activeStatus === 'packing'
                      ? `At ZapMart Hub · ${distanceAwayText}`
                      : distanceAwayText === 'At Door'
                      ? 'At Doorstep'
                      : `${distanceAwayText} away`}
                  </span>
                )}
              </div>

              <GoogleDeliveryMap
                address={activeAddress}
                progress={progress}
                status={activeStatus}
                riderName={activeRider}
                etaMins={etaMinsRemaining}
                apiKey={googleMapsApiKey}
              />

              {/* Compact Stage Chips or Empty-Order Action */}
              {order ? (
                <div className="space-y-2.5 pt-1">
                  <div className="grid grid-cols-4 gap-1.5">
                    {STAGES.map((stage, idx) => {
                      const done = idx <= currentIdx;
                      const current = idx === currentIdx;
                      return (
                        <div
                          key={stage.key}
                          className={`rounded-xl px-2 py-1.5 text-center border text-[10px] font-extrabold flex items-center justify-center gap-1 ${
                            current
                              ? 'border-[#7C1FE6]/40 bg-purple-50 text-[#7C1FE6]'
                              : done
                              ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                              : 'border-slate-100 bg-slate-50 text-slate-400'
                          }`}
                        >
                          {done && <CheckCircle2 className="w-3 h-3 shrink-0" />}
                          <span className="truncate">{stage.title}</span>
                        </div>
                      );
                    })}
                  </div>

                  {order.status !== 'delivered' && order.status !== 'cancelled' && (
                    <div className="px-3 py-2 rounded-xl bg-purple-50/70 border border-purple-100 text-[11px] text-[#4C1D95] font-medium">
                      Packaging Center automates <strong>Confirmed → Packing → On the Way</strong>.{' '}
                      <strong>Delivered</strong> gets checked only after you share OTP{' '}
                      <strong className="font-mono">{orderOtp}</strong> with {activeRider}.
                    </div>
                  )}

                  {/* Order Items & Quick Controls */}
                  <div className="p-3 rounded-2xl bg-[#FAF9FC] border border-[#EBE8F2] text-xs space-y-1.5">
                    <div className="flex items-center justify-between font-extrabold text-[#1A1625]">
                      <span className="flex items-center gap-1.5">
                        <PackageCheck className="w-4 h-4 text-[#E11D48]" />
                        {order.items.length} Items · {order.address.label}
                      </span>
                      <span>
                        ₹{order.grandTotal} ({order.paymentMethod})
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 truncate">
                      {order.items.map((i) => `${i.quantity}x ${i.name}`).join(' · ')}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="p-3.5 rounded-2xl bg-[#FAF9FC] border border-[#EBE8F2] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="text-xs font-extrabold text-[#1A1625] flex items-center gap-1">
                      <Zap className="w-3.5 h-3.5 text-[#7C1FE6] fill-[#7C1FE6]" />
                      No active order placed yet
                    </div>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Place an order or start a live demo delivery right away.
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={closeModal}
                      className="px-3 py-2 rounded-xl border border-[#E2DCEB] text-slate-700 hover:border-[#2E0B5E] text-xs font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <ShoppingBag className="w-3.5 h-3.5" />
                      <span>Shop</span>
                    </button>
                    <button
                      type="button"
                      onClick={startDemoDeliveryOrder}
                      className="px-3.5 py-2 rounded-xl bg-[#E11D48] hover:bg-[#be123c] text-white text-xs font-extrabold flex items-center gap-1.5 shadow-sm cursor-pointer"
                    >
                      <Play className="w-3.5 h-3.5 fill-white" />
                      <span>Start Live Order</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
