import React, { useState } from 'react';
import { CheckCircle2, HelpCircle, Send, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';

const QUICK_FAQS = [
  {
    q: 'How fast does ZapMart deliver?',
    a: 'All orders are dispatched from the closest neighborhood dark store within 7–14 minutes depending on live route distance.',
  },
  {
    q: 'How does Super Saver work?',
    a: 'Toggle Super Saver in the header to switch the entire catalog to discounted wholesale/bulk rates immediately.',
  },
  {
    q: 'What if an item is missing or damaged?',
    a: 'Submit a quick ticket below with your Order ID — refunds are credited instantly to your ZapMart Cash wallet.',
  },
];

export const SupportModal: React.FC = () => {
  const { isSupportOpen, setIsSupportOpen, orders, supportTickets, submitSupportTicket } =
    useStore();

  const [subject, setSubject] = useState('Delivery / Order Help');
  const [orderId, setOrderId] = useState('');
  const [message, setMessage] = useState('');

  if (!isSupportOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;
    submitSupportTicket(subject, message, orderId);
    setMessage('');
  };

  return (
    <div
      className="fixed inset-0 z-[85] bg-black/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={() => setIsSupportOpen(false)}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden animate-fade-up flex flex-col sheet-max-h-90 pb-safe"
      >
        <div className="bg-gradient-to-r from-[#2E0B5E] to-[#FF3366] text-white px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <HelpCircle className="w-5 h-5" />
            <div>
              <h3 className="text-base font-extrabold">ZapMart 24×7 Support</h3>
              <p className="text-[11px] text-purple-100">Instant help &amp; live ticket desk</p>
            </div>
          </div>
          <button
            onClick={() => setIsSupportOpen(false)}
            className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 sm:p-6 space-y-4 overflow-y-auto scroll-sheet text-xs">
          <div className="space-y-2">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Quick Answers
            </div>
            {QUICK_FAQS.map((item) => (
              <div key={item.q} className="p-3 rounded-2xl bg-[#FAF9FC] border border-[#EBE8F2]">
                <div className="font-extrabold text-[#1A1625]">{item.q}</div>
                <p className="text-slate-600 mt-1">{item.a}</p>
              </div>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="space-y-2.5 pt-2 border-t border-[#EBE8F2]">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Raise a Live Support Ticket
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <select
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="px-3 py-2 rounded-xl border border-[#E2DCEB] bg-white font-semibold"
              >
                <option>Delivery / Order Help</option>
                <option>Missing / Damaged Item</option>
                <option>Payment &amp; Wallet Cash</option>
                <option>Google Maps Tracking Feedback</option>
              </select>
              <select
                value={orderId}
                onChange={(e) => setOrderId(e.target.value)}
                className="px-3 py-2 rounded-xl border border-[#E2DCEB] bg-white"
              >
                <option value="">General (No specific order)</option>
                {orders.map((o) => (
                  <option key={o.id} value={o.id}>
                    Order #{o.id} (₹{o.grandTotal})
                  </option>
                ))}
              </select>
            </div>
            <textarea
              required
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Describe how we can help..."
              className="w-full px-3 py-2 rounded-xl border border-[#E2DCEB] focus:outline-none focus:border-[#2E0B5E]"
            />
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-[#2E0B5E] hover:bg-[#3f1180] text-white font-extrabold flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" /> Submit Ticket
            </button>
          </form>

          {supportTickets.length > 0 && (
            <div className="space-y-2 pt-2 border-t border-[#EBE8F2]">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Your Support Tickets ({supportTickets.length})
              </div>
              {supportTickets.map((t) => (
                <div
                  key={t.id}
                  className="p-3 rounded-xl border border-emerald-200 bg-emerald-50/40 space-y-1"
                >
                  <div className="flex items-center justify-between font-bold text-[#1A1625]">
                    <span className="flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> #{t.id} · {t.subject}
                    </span>
                    <span className="text-[10px] text-slate-500">{t.createdAt}</span>
                  </div>
                  <p className="text-slate-600">{t.message}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
