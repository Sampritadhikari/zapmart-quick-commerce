import React, { useEffect, useState } from 'react';
import { ArrowRight, CheckCircle2, RefreshCw, ShieldCheck, X, Zap } from 'lucide-react';
import { useStore } from '../context/StoreContext';

function generateRandomOtp(): string {
  return String(Math.floor(1000 + Math.random() * 9000));
}

export const LoginModal: React.FC = () => {
  const { isLoginOpen, setIsLoginOpen, loginWithPhone } = useStore();
  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [phone, setPhone] = useState('');
  const [name, setName] = useState('');
  const [otp, setOtp] = useState('');
  const [generatedOtp, setGeneratedOtp] = useState('');
  const [resendTimer, setResendTimer] = useState(0);
  const [error, setError] = useState('');

  useEffect(() => {
    if (resendTimer <= 0) return;
    const t = setTimeout(() => setResendTimer((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [resendTimer]);

  if (!isLoginOpen) return null;

  const handleSendOtp = (e: React.FormEvent) => {
    e.preventDefault();
    const digits = phone.replace(/\D/g, '');
    if (digits.length !== 10) {
      setError('Please enter a valid 10-digit mobile number');
      return;
    }
    setError('');
    setGeneratedOtp(generateRandomOtp());
    setOtp('');
    setResendTimer(30);
    setStep('otp');
  };

  const handleResendOtp = () => {
    if (resendTimer > 0) return;
    setGeneratedOtp(generateRandomOtp());
    setOtp('');
    setError('');
    setResendTimer(30);
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (otp.trim() !== generatedOtp) {
      setError('Incorrect OTP entered. Check the generated SMS code above.');
      return;
    }
    setError('');
    loginWithPhone(phone, name.trim() || 'ZapMart Shopper');
    setStep('phone');
    setOtp('');
    setGeneratedOtp('');
  };

  return (
    <div
      className="fixed inset-0 z-[70] bg-black/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={() => setIsLoginOpen(false)}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-y-auto scroll-sheet sheet-max-h-94 pb-safe grid grid-cols-1 md:grid-cols-12 animate-fade-up"
      >
        {/* Left Brand Showcase Panel */}
        <div className="md:col-span-5 bg-gradient-to-br from-[#2E0B5E] via-[#4A148C] to-[#FF3366] text-white p-6 sm:p-7 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center">
                <Zap className="w-5 h-5 fill-white" />
              </div>
              <span className="text-xl font-extrabold tracking-tight">ZapMart</span>
            </div>
            <h3 className="text-xl font-extrabold leading-snug">
              Groceries delivered in 10 minutes
            </h3>
            <ul className="space-y-2 text-xs text-purple-100">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-amber-300 shrink-0" />
                <span>₹150 Welcome ZapMart Cash unlocked</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-amber-300 shrink-0" />
                <span>Save addresses &amp; 1-tap instant reorder</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-amber-300 shrink-0" />
                <span>Live Google Maps rider tracking</span>
              </li>
            </ul>
          </div>
          <div className="hidden md:flex items-center gap-1.5 text-[11px] text-purple-200 pt-6">
            <ShieldCheck className="w-4 h-4" /> Safe &amp; OTP verified
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="md:col-span-7 p-6 sm:p-8 relative">
          <button
            onClick={() => setIsLoginOpen(false)}
            className="absolute top-4 right-4 w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>

          {step === 'phone' ? (
            <form onSubmit={handleSendOtp} className="space-y-4 pt-2">
              <div>
                <h4 className="text-xl font-extrabold text-[#1A1625]">Login or Sign Up</h4>
                <p className="text-xs text-slate-500 mt-1">
                  Enter your mobile number to receive a dynamic OTP
                </p>
              </div>

              <div className="space-y-2.5">
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your Name (optional)"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2DCEB] text-sm focus:outline-none focus:border-[#2E0B5E]"
                />

                <div className="flex items-center border border-[#E2DCEB] focus-within:border-[#2E0B5E] rounded-xl overflow-hidden">
                  <span className="px-3.5 py-3 bg-slate-50 text-sm font-bold text-slate-600 border-r border-[#E2DCEB]">
                    +91
                  </span>
                  <input
                    type="tel"
                    maxLength={10}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                    placeholder="Enter 10-digit phone number"
                    className="w-full px-3.5 py-3 text-base sm:text-sm font-semibold focus:outline-none"
                  />
                </div>
              </div>

              {error && <p className="text-xs font-bold text-rose-600">{error}</p>}

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-[#FF3366] hover:bg-[#e52857] text-white font-extrabold text-sm flex items-center justify-center gap-2 transition cursor-pointer"
              >
                <span>Generate &amp; Send OTP</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => loginWithPhone('9876543210', name.trim() || 'Guest Shopper')}
                className="w-full py-2.5 rounded-xl border border-[#E2DCEB] hover:border-[#2E0B5E] text-xs font-bold text-[#2E0B5E] transition cursor-pointer"
              >
                ⚡ Quick Demo Login (9876543210)
              </button>

              <p className="text-[11px] text-slate-400 text-center">
                By continuing, you agree to ZapMart&apos;s Terms of Service &amp; Privacy Policy.
              </p>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="space-y-4 pt-2">
              <div>
                <h4 className="text-xl font-extrabold text-[#1A1625]">OTP Verification</h4>
                <p className="text-xs text-slate-500 mt-1">
                  Enter the 4-digit OTP sent to <strong>+91 {phone}</strong>{' '}
                  <button
                    type="button"
                    onClick={() => setStep('phone')}
                    className="text-[#FF3366] font-bold ml-1 cursor-pointer"
                  >
                    Edit
                  </button>
                </p>
              </div>

              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 font-semibold flex items-center justify-between">
                <span>
                  Simulated SMS OTP: <strong className="tracking-widest">{generatedOtp}</strong>
                </span>
                <button
                  type="button"
                  onClick={() => setOtp(generatedOtp)}
                  className="font-extrabold underline cursor-pointer"
                >
                  Auto-fill
                </button>
              </div>

              <input
                type="text"
                maxLength={4}
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                placeholder="Enter 4-digit OTP"
                className="w-full px-4 py-3 rounded-xl border border-[#E2DCEB] text-center text-lg font-extrabold tracking-[0.5em] focus:outline-none focus:border-[#2E0B5E]"
              />

              {error && <p className="text-xs font-bold text-rose-600">{error}</p>}

              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>Didn&apos;t receive SMS?</span>
                <button
                  type="button"
                  disabled={resendTimer > 0}
                  onClick={handleResendOtp}
                  className="inline-flex items-center gap-1 font-bold text-[#2E0B5E] disabled:text-slate-400 cursor-pointer"
                >
                  <RefreshCw className="w-3 h-3" />
                  <span>{resendTimer > 0 ? `Resend in ${resendTimer}s` : 'Resend OTP'}</span>
                </button>
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-[#2E0B5E] hover:bg-[#3f1180] text-white font-extrabold text-sm transition cursor-pointer"
              >
                Verify &amp; Login
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
