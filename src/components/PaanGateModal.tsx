import React from 'react';
import { ShieldAlert, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export const PaanGateModal: React.FC = () => {
  const { isPaanGateOpen, setIsPaanGateOpen, verifyPaanAge } = useStore();

  if (!isPaanGateOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[70] bg-black/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={() => setIsPaanGateOpen(false)}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-3xl p-6 shadow-2xl space-y-4 text-center animate-fade-up relative pb-safe"
      >
        <button
          onClick={() => setIsPaanGateOpen(false)}
          className="absolute top-4 right-4 w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center mx-auto">
          <ShieldAlert className="w-7 h-7" />
        </div>

        <h3 className="text-xl font-extrabold text-[#1A1625]">18+ Age Verification</h3>
        <p className="text-sm text-slate-600">
          Please confirm you are 18 years or older to browse the Paan Corner &amp; mouth freshener
          collection.
        </p>

        <div className="flex gap-3 pt-2">
          <button
            onClick={() => setIsPaanGateOpen(false)}
            className="flex-1 py-3 rounded-xl border border-[#E2DCEB] text-sm font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            Go Back
          </button>
          <button
            onClick={verifyPaanAge}
            className="flex-1 py-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-extrabold cursor-pointer"
          >
            Yes, I am 18+
          </button>
        </div>
      </div>
    </div>
  );
};
