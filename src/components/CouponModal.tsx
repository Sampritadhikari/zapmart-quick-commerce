import React, { useState } from 'react';
import { BadgePercent, Check, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export const CouponModal: React.FC = () => {
  const { coupons, isCouponOpen, setIsCouponOpen, applyCoupon, cartTotals, appliedCoupon } = useStore();
  const [codeInput, setCodeInput] = useState('');
  const [feedback, setFeedback] = useState<{ ok: boolean; message: string } | null>(null);

  if (!isCouponOpen) return null;

  const handleApply = (code: string) => {
    const res = applyCoupon(code);
    setFeedback(res);
    if (res.ok) {
      setTimeout(() => {
        setFeedback(null);
        setIsCouponOpen(false);
      }, 650);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[85] bg-black/55 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={() => setIsCouponOpen(false)}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden animate-fade-up sheet-max-h-90 flex flex-col pb-safe"
      >
        <div className="px-5 py-4 border-b border-[#EBE8F2] flex items-center justify-between">
          <h3 className="text-base font-extrabold text-[#1A1625] flex items-center gap-2">
            <BadgePercent className="w-5 h-5 text-[#FF3366]" />
            Apply Coupon
          </h3>
          <button
            onClick={() => setIsCouponOpen(false)}
            className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4 max-h-[75vh] overflow-y-auto scroll-sheet">
          {/* Manual Coupon Entry */}
          <div className="flex gap-2">
            <input
              type="text"
              value={codeInput}
              onChange={(e) => setCodeInput(e.target.value.toUpperCase())}
              placeholder="Enter coupon code (e.g. ZAPFIRST)"
              className="flex-1 px-3.5 py-2.5 rounded-xl border border-[#E2DCEB] text-sm font-bold uppercase focus:outline-none focus:border-[#2E0B5E]"
            />
            <button
              onClick={() => handleApply(codeInput)}
              className="px-4 py-2.5 rounded-xl bg-[#2E0B5E] hover:bg-[#3f1180] text-white text-xs font-extrabold uppercase cursor-pointer"
            >
              Apply
            </button>
          </div>

          {feedback && (
            <div
              className={`text-xs font-bold px-3 py-2 rounded-xl ${
                feedback.ok ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-600'
              }`}
            >
              {feedback.message}
            </div>
          )}

          <div className="space-y-3">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Available Offers
            </div>
            {coupons.map((c) => {
              const eligible = cartTotals.itemTotal >= c.minOrder;
              const isApplied = appliedCoupon?.code === c.code;
              return (
                <div
                  key={c.code}
                  className={`p-4 rounded-2xl border transition ${
                    isApplied
                      ? 'border-emerald-500 bg-emerald-50/40'
                      : 'border-[#EBE8F2] bg-[#FAF9FC]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="inline-block px-2.5 py-0.5 rounded-md border border-dashed border-[#2E0B5E] bg-white text-[#2E0B5E] text-xs font-extrabold tracking-wide mb-1.5">
                        {c.code}
                      </span>
                      <h4 className="text-sm font-extrabold text-[#1A1625]">{c.title}</h4>
                      <p className="text-xs text-slate-500 mt-0.5">{c.description}</p>
                    </div>
                    <button
                      disabled={!eligible}
                      onClick={() => handleApply(c.code)}
                      className={`shrink-0 px-3.5 py-1.5 rounded-xl text-xs font-extrabold transition ${
                        isApplied
                          ? 'bg-emerald-600 text-white'
                          : eligible
                          ? 'bg-[#FF3366] hover:bg-[#e52857] text-white cursor-pointer'
                          : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                      }`}
                    >
                      {isApplied ? (
                        <span className="flex items-center gap-1">
                          <Check className="w-3.5 h-3.5" /> Applied
                        </span>
                      ) : (
                        'APPLY'
                      )}
                    </button>
                  </div>
                  {!eligible && (
                    <div className="mt-2 text-[11px] font-bold text-amber-700">
                      Add ₹{c.minOrder - cartTotals.itemTotal} more to unlock this offer
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
