import React, { useEffect, useMemo, useState } from 'react';
import QRCode from 'qrcode';
import {
  Banknote,
  Check,
  CheckCircle2,
  Copy,
  CreditCard,
  ExternalLink,
  Loader2,
  MapPin,
  QrCode,
  ShieldCheck,
  Smartphone,
  Wallet,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { copyToClipboard, isAppleTouchDevice, isTouchMobileDevice } from '../utils/platform';

const MERCHANT_VPA = 'zapmart@okicici';
const MERCHANT_NAME = 'ZapMart Quick Commerce';

function buildUpiQueryParams(amount: number, txnRef: string, payerVpa?: string): string {
  const params = new URLSearchParams({
    pa: MERCHANT_VPA,
    pn: MERCHANT_NAME,
    tr: txnRef,
    tn: `ZapMart Order ${txnRef}`,
    am: Math.max(1, amount).toFixed(2),
    cu: 'INR',
  });
  if (payerVpa && payerVpa.includes('@')) {
    params.set('mc', '5411');
  }
  return params.toString();
}

function getUpiAppRedirectUrl(app: string, queryParams: string): string {
  switch (app) {
    case 'Google Pay':
      return `tez://upi/pay?${queryParams}`;
    case 'PhonePe':
      return `phonepe://pay?${queryParams}`;
    case 'Paytm':
      return `paytmmp://pay?${queryParams}`;
    case 'BHIM':
      return `bhim://upi/pay?${queryParams}`;
    default:
      return `upi://pay?${queryParams}`;
  }
}

const PAYMENT_OPTIONS = [
  {
    id: 'UPI',
    title: 'UPI Apps (Instant)',
    subtitle: 'Google Pay, PhonePe, Paytm, BHIM',
    icon: <Smartphone className="w-5 h-5 text-[#2E0B5E]" />,
    badge: 'FASTEST',
  },
  {
    id: 'Card',
    title: 'Credit or Debit Card',
    subtitle: 'Visa, Mastercard, RuPay',
    icon: <CreditCard className="w-5 h-5 text-blue-600" />,
  },
  {
    id: 'NetBanking',
    title: 'ZapMart Pay / NetBanking',
    subtitle: 'All major Indian banks supported',
    icon: <Wallet className="w-5 h-5 text-emerald-600" />,
  },
  {
    id: 'COD',
    title: 'Pay on Delivery (Cash / UPI QR)',
    subtitle: 'Pay rider at your doorstep',
    icon: <Banknote className="w-5 h-5 text-amber-600" />,
  },
] as const;

const BANKS = ['HDFC Bank', 'ICICI Bank', 'SBI', 'Axis Bank', 'Kotak Mahindra'];

export const CheckoutModal: React.FC = () => {
  const {
    isCheckoutOpen,
    setIsCheckoutOpen,
    selectedAddress,
    setIsLocationOpen,
    acceptCurrentLocation,
    cartTotals,
    placeOrder,
    user,
    showToast,
  } = useStore();

  const [detectingGps, setDetectingGps] = useState(false);
  const [gpsError, setGpsError] = useState('');
  const [txnRef] = useState(() => `ZPM${Math.floor(100000 + Math.random() * 900000)}`);
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [copiedVpa, setCopiedVpa] = useState(false);
  const [redirectNotice, setRedirectNotice] = useState('');

  const [selectedMethod, setSelectedMethod] = useState<string>('UPI');
  const [upiApp, setUpiApp] = useState('Google Pay');
  const [upiId, setUpiId] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [selectedBank, setSelectedBank] = useState(BANKS[0]);
  const [codMode, setCodMode] = useState<'Cash' | 'Doorstep UPI QR'>('Doorstep UPI QR');
  const [formError, setFormError] = useState('');
  const [processing, setProcessing] = useState(false);

  const upiQueryParams = useMemo(
    () => buildUpiQueryParams(cartTotals.grandTotal, txnRef, upiId.trim()),
    [cartTotals.grandTotal, txnRef, upiId]
  );
  const standardUpiUrl = `upi://pay?${upiQueryParams}`;
  const appRedirectUrl = getUpiAppRedirectUrl(upiApp, upiQueryParams);

  useEffect(() => {
    if (!isCheckoutOpen) return;
    let cancelled = false;
    QRCode.toDataURL(standardUpiUrl, {
      width: 192,
      margin: 1,
      color: {
        dark: '#2E0B5E',
        light: '#FFFFFF',
      },
    })
      .then((url) => {
        if (!cancelled) setQrDataUrl(url);
      })
      .catch(() => {
        if (!cancelled) setQrDataUrl('');
      });
    return () => {
      cancelled = true;
    };
  }, [isCheckoutOpen, standardUpiUrl]);

  if (!isCheckoutOpen) return null;

  const handleCopyVpa = async () => {
    const ok = await copyToClipboard(MERCHANT_VPA);
    if (ok) {
      setCopiedVpa(true);
      showToast(`Copied UPI ID: ${MERCHANT_VPA}`);
      setTimeout(() => setCopiedVpa(false), 1800);
    } else {
      showToast(`UPI ID: ${MERCHANT_VPA}`);
    }
  };

  const handleUpiAppRedirect = () => {
    setRedirectNotice(
      `Launching ${upiApp} for ₹${cartTotals.grandTotal}... On desktop, scan the QR code with ${upiApp} on your phone.`
    );
    showToast(`Redirecting to ${upiApp} for ₹${cartTotals.grandTotal}...`);
  };

  const handleConfirmOrder = () => {
    setFormError('');

    let paymentLabel = selectedMethod;
    if (selectedMethod === 'UPI') {
      if (upiId.trim() && !upiId.includes('@')) {
        setFormError('Enter a valid UPI ID (e.g. name@okicici) or leave blank for QR / App pay.');
        return;
      }
      paymentLabel = upiId.trim() ? `UPI (${upiId.trim()})` : `UPI (${upiApp})`;
      if (isTouchMobileDevice() && !isAppleTouchDevice()) {
        try {
          window.location.href = appRedirectUrl;
        } catch {
          // Ignore unsupported scheme error on webviews
        }
      }
    } else if (selectedMethod === 'Card') {
      const digits = cardNumber.replace(/\D/g, '');
      if (digits.length < 12 || !cardExpiry.trim() || cardCvv.trim().length < 3) {
        setFormError('Enter valid card number (12-16 digits), expiry (MM/YY), and 3-digit CVV.');
        return;
      }
      paymentLabel = `Card •••• ${digits.slice(-4)}`;
    } else if (selectedMethod === 'NetBanking') {
      paymentLabel = `NetBanking (${selectedBank})`;
    } else if (selectedMethod === 'COD') {
      paymentLabel = `Pay on Delivery (${codMode})`;
    }

    setProcessing(true);
    setTimeout(() => {
      setProcessing(false);
      placeOrder(paymentLabel);
    }, 750);
  };

  const handleUseCurrentLocation = async () => {
    setGpsError('');
    setDetectingGps(true);
    const res = await acceptCurrentLocation(false);
    setDetectingGps(false);
    if (!res.ok && res.error) {
      setGpsError(res.error);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[60] bg-black/55 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={() => !processing && setIsCheckoutOpen(false)}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden animate-fade-up sheet-max-h-92 flex flex-col pb-safe"
      >
        <div className="px-6 py-4 border-b border-[#EBE8F2] flex items-center justify-between">
          <div>
            <h3 className="text-lg font-extrabold text-[#1A1625]">Checkout &amp; Payment</h3>
            <p className="text-xs text-slate-500">
              {cartTotals.itemCount} items · Delivering in {selectedAddress.etaMins} mins
            </p>
          </div>
          <button
            disabled={processing}
            onClick={() => setIsCheckoutOpen(false)}
            className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 sm:p-6 space-y-4 flex-1 overflow-y-auto scroll-sheet">
          {/* Address Review + Direct Current Location Booking */}
          <div className="p-3.5 rounded-2xl bg-[#FAF9FC] border border-[#EBE8F2] space-y-2.5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-2.5 min-w-0">
                <MapPin className="w-4 h-4 text-[#FF3366] mt-0.5 shrink-0" />
                <div className="min-w-0">
                  <div className="text-xs font-extrabold text-[#1A1625] flex flex-wrap items-center gap-1.5">
                    <span>
                      Delivering to {selectedAddress.label} · {selectedAddress.title}
                    </span>
                    {selectedAddress.id === 'addr-current-gps' && (
                      <span className="text-[9px] font-extrabold px-1.5 py-0.5 rounded-full bg-emerald-100 text-emerald-700">
                        CURRENT GPS
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5">
                    {selectedAddress.addressLine}, {selectedAddress.city}
                    {selectedAddress.pincode ? ` - ${selectedAddress.pincode}` : ''}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsLocationOpen(true)}
                className="text-xs font-bold text-[#FF3366] hover:underline shrink-0 cursor-pointer"
              >
                Change
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#EBE8F2]">
              <button
                type="button"
                disabled={detectingGps || processing}
                onClick={() => void handleUseCurrentLocation()}
                className="px-3 py-1.5 rounded-xl bg-[#FF3366]/10 hover:bg-[#FF3366]/15 disabled:opacity-60 text-[#FF3366] text-[11px] font-extrabold flex items-center gap-1.5 transition cursor-pointer"
              >
                {detectingGps ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <MapPin className="w-3.5 h-3.5" />
                )}
                <span>
                  {detectingGps ? 'Detecting Current Location...' : 'Use Current GPS Location'}
                </span>
              </button>

              {selectedAddress.lat !== undefined && selectedAddress.lng !== undefined && (
                <span className="text-[10px] font-mono text-slate-500">
                  Pin: {selectedAddress.lat.toFixed(4)}°, {selectedAddress.lng.toFixed(4)}°
                </span>
              )}
            </div>

            {gpsError && (
              <div className="text-[11px] font-semibold text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-3 py-1.5">
                {gpsError}
              </div>
            )}
          </div>

          {/* Payment Options */}
          <div className="space-y-2.5">
            <div className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
              Select Payment Method
            </div>
            {PAYMENT_OPTIONS.map((opt) => {
              const active = selectedMethod === opt.id;
              return (
                <div
                  key={opt.id}
                  className={`rounded-2xl border transition overflow-hidden ${
                    active
                      ? 'border-[#2E0B5E] bg-[#2E0B5E]/5 ring-2 ring-[#2E0B5E]/15'
                      : 'border-[#EBE8F2] hover:border-slate-300'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedMethod(opt.id);
                      setFormError('');
                    }}
                    className="w-full p-3.5 text-left flex items-center justify-between gap-3 cursor-pointer"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-white border border-[#EBE8F2] flex items-center justify-center shrink-0">
                        {opt.icon}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-extrabold text-[#1A1625]">{opt.title}</span>
                          {'badge' in opt && opt.badge && (
                            <span className="text-[9px] font-extrabold px-1.5 py-0.5 rounded-full bg-emerald-100 text-emerald-700">
                              {opt.badge}
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-slate-500">{opt.subtitle}</div>
                      </div>
                    </div>
                    <div
                      className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                        active ? 'border-[#2E0B5E] bg-[#2E0B5E]' : 'border-slate-300'
                      }`}
                    >
                      {active && <CheckCircle2 className="w-3.5 h-3.5 text-white" />}
                    </div>
                  </button>

                  {active && (
                    <div className="px-3.5 pb-3.5 pt-1 space-y-2.5">
                      {opt.id === 'UPI' && (
                        <>
                          <div className="flex flex-wrap gap-1.5">
                            {['Google Pay', 'PhonePe', 'Paytm', 'BHIM'].map((app) => (
                              <button
                                type="button"
                                key={app}
                                onClick={() => {
                                  setUpiApp(app);
                                  setRedirectNotice('');
                                }}
                                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border cursor-pointer ${
                                  upiApp === app
                                    ? 'bg-[#2E0B5E] text-white border-[#2E0B5E]'
                                    : 'bg-white text-slate-600 border-[#E2DCEB]'
                                }`}
                              >
                                {app}
                              </button>
                            ))}
                          </div>
                          <input
                            type="text"
                            value={upiId}
                            onChange={(e) => setUpiId(e.target.value)}
                            placeholder="Optional UPI ID (e.g. rahul@okicici)"
                            className="w-full px-3 py-2 rounded-xl border border-[#E2DCEB] bg-white text-xs focus:outline-none focus:border-[#2E0B5E]"
                          />

                          {/* Scannable UPI QR Code + Direct Payment App Redirect */}
                          <div className="p-3 rounded-2xl bg-white border border-[#E2DCEB] flex flex-col sm:flex-row items-center gap-3.5">
                            <div className="w-28 h-28 rounded-xl border border-slate-200 bg-white p-1.5 flex items-center justify-center shrink-0 shadow-2xs">
                              {qrDataUrl ? (
                                <img
                                  src={qrDataUrl}
                                  alt={`UPI QR Code for ₹${cartTotals.grandTotal}`}
                                  className="w-full h-full object-contain"
                                />
                              ) : (
                                <QrCode className="w-10 h-10 text-[#2E0B5E]" />
                              )}
                            </div>

                            <div className="flex-1 min-w-0 space-y-2 text-center sm:text-left">
                              <div>
                                <div className="text-xs font-extrabold text-[#1A1625]">
                                  Scan QR or Pay via {upiApp}
                                </div>
                                <div className="text-[11px] text-slate-500 mt-0.5">
                                  Amount: <strong className="text-[#2E0B5E]">₹{cartTotals.grandTotal}</strong>
                                </div>
                              </div>

                              <div className="flex items-center justify-center sm:justify-start gap-1.5">
                                <span className="px-2 py-0.5 rounded-lg bg-[#FAF9FC] border border-[#EBE8F2] text-[10px] font-mono font-bold text-[#2E0B5E]">
                                  {MERCHANT_VPA}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => void handleCopyVpa()}
                                  className="p-1 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-600 cursor-pointer"
                                  title="Copy UPI ID"
                                >
                                  {copiedVpa ? (
                                    <Check className="w-3 h-3 text-emerald-600" />
                                  ) : (
                                    <Copy className="w-3 h-3" />
                                  )}
                                </button>
                              </div>

                              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                                <a
                                  href={appRedirectUrl}
                                  onClick={handleUpiAppRedirect}
                                  className="px-3 py-1.5 rounded-xl bg-[#2E0B5E] hover:bg-[#3f1180] text-white text-[11px] font-extrabold inline-flex items-center gap-1.5 shadow-2xs transition"
                                >
                                  <span>Open {upiApp}</span>
                                  <ExternalLink className="w-3 h-3" />
                                </a>
                                <a
                                  href={standardUpiUrl}
                                  onClick={handleUpiAppRedirect}
                                  className="px-2.5 py-1.5 rounded-xl border border-[#E2DCEB] hover:border-[#2E0B5E] text-[#2E0B5E] text-[11px] font-bold inline-flex items-center gap-1"
                                >
                                  <span>Any UPI App</span>
                                  <ExternalLink className="w-3 h-3" />
                                </a>
                              </div>

                              {redirectNotice && (
                                <p className="text-[10px] font-semibold text-emerald-700 leading-snug">
                                  {redirectNotice}
                                </p>
                              )}
                            </div>
                          </div>
                        </>
                      )}

                      {opt.id === 'Card' && (
                        <div className="space-y-2">
                          <input
                            type="text"
                            maxLength={19}
                            value={cardNumber}
                            onChange={(e) =>
                              setCardNumber(
                                e.target.value
                                  .replace(/\D/g, '')
                                  .slice(0, 16)
                                  .replace(/(.{4})/g, '$1 ')
                                  .trim()
                              )
                            }
                            placeholder="Card Number (16 digits)"
                            className="w-full px-3 py-2 rounded-xl border border-[#E2DCEB] bg-white text-xs focus:outline-none focus:border-[#2E0B5E]"
                          />
                          <div className="grid grid-cols-2 gap-2">
                            <input
                              type="text"
                              maxLength={5}
                              value={cardExpiry}
                              onChange={(e) => setCardExpiry(e.target.value)}
                              placeholder="MM/YY"
                              className="px-3 py-2 rounded-xl border border-[#E2DCEB] bg-white text-xs focus:outline-none focus:border-[#2E0B5E]"
                            />
                            <input
                              type="password"
                              maxLength={4}
                              value={cardCvv}
                              onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, ''))}
                              placeholder="CVV"
                              className="px-3 py-2 rounded-xl border border-[#E2DCEB] bg-white text-xs focus:outline-none focus:border-[#2E0B5E]"
                            />
                          </div>
                        </div>
                      )}

                      {opt.id === 'NetBanking' && (
                        <select
                          value={selectedBank}
                          onChange={(e) => setSelectedBank(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl border border-[#E2DCEB] bg-white text-xs font-semibold focus:outline-none focus:border-[#2E0B5E]"
                        >
                          {BANKS.map((bank) => (
                            <option key={bank} value={bank}>
                              {bank}
                            </option>
                          ))}
                        </select>
                      )}

                      {opt.id === 'COD' && (
                        <div className="space-y-2.5">
                          <div className="flex gap-2">
                            {(['Doorstep UPI QR', 'Cash'] as const).map((m) => (
                              <button
                                type="button"
                                key={m}
                                onClick={() => setCodMode(m)}
                                className={`flex-1 py-1.5 rounded-lg text-[11px] font-bold border cursor-pointer ${
                                  codMode === m
                                    ? 'bg-[#2E0B5E] text-white border-[#2E0B5E]'
                                    : 'bg-white text-slate-600 border-[#E2DCEB]'
                                }`}
                              >
                                {m}
                              </button>
                            ))}
                          </div>
                          {codMode === 'Doorstep UPI QR' && (
                            <div className="p-2.5 rounded-xl bg-white border border-[#E2DCEB] flex items-center gap-3">
                              <div className="w-16 h-16 rounded-lg border border-slate-200 p-1 shrink-0 flex items-center justify-center">
                                {qrDataUrl ? (
                                  <img
                                    src={qrDataUrl}
                                    alt={`Doorstep UPI QR for ₹${cartTotals.grandTotal}`}
                                    className="w-full h-full object-contain"
                                  />
                                ) : (
                                  <QrCode className="w-7 h-7 text-[#2E0B5E]" />
                                )}
                              </div>
                              <div className="text-[11px] text-slate-600">
                                <div className="font-extrabold text-[#1A1625]">
                                  Doorstep UPI QR Preview (₹{cartTotals.grandTotal})
                                </div>
                                <p className="mt-0.5 leading-snug">
                                  Scan this QR code or rider&apos;s UPI QR on arrival using Google Pay, PhonePe, Paytm, or BHIM.
                                </p>
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {formError && (
            <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-xs font-bold text-rose-700">
              {formError}
            </div>
          )}

          <div className="flex items-center justify-between gap-2 text-xs text-slate-600 bg-emerald-50/70 border border-emerald-100 rounded-xl px-3.5 py-2.5">
            <span className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>100% secure checkout · Auto-tracking starts after order</span>
            </span>
            {user && (
              <span className="font-bold text-emerald-700 shrink-0">
                +₹{Math.min(25, Math.round(cartTotals.itemTotal * 0.05))} Cashback
              </span>
            )}
          </div>
        </div>

        <div className="p-4 bg-white border-t border-[#EBE8F2]">
          <button
            disabled={processing}
            onClick={handleConfirmOrder}
            className="w-full py-3.5 rounded-2xl bg-[#FF3366] hover:bg-[#e52857] disabled:opacity-75 text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-md transition cursor-pointer"
          >
            {processing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Confirming your {selectedAddress.etaMins}-min delivery...</span>
              </>
            ) : (
              <span>Pay ₹{cartTotals.grandTotal} &amp; Place Order</span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
