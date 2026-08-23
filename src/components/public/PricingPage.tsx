import React from 'react';
import { Check, ArrowRight } from 'lucide-react';

export const PricingPage: React.FC<{ onGetStarted: () => void }> = ({ onGetStarted }) => {
  return (
    <div className="bg-slate-50 py-12 md:py-20 text-slate-900">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="text-center space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 text-xs font-semibold border border-emerald-200">
            Transparent Pricing
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-950">
            No Hidden Fees. Transparent FX Rates.
          </h1>
          <p className="text-sm text-slate-600 max-w-2xl mx-auto leading-relaxed">
            We believe in honest, upfront pricing so you always know exactly what you pay and what your recipient gets.
          </p>
        </div>

        <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm overflow-hidden">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 divide-y md:divide-y-0 md:divide-x divide-slate-100">
            <div className="space-y-4 pt-4 md:pt-0">
              <div className="text-xs font-semibold text-emerald-700 uppercase tracking-wider">Account Maintenance</div>
              <div className="text-3xl font-bold text-slate-900">Free</div>
              <p className="text-xs text-slate-500">Zero monthly or hidden account maintenance fees.</p>
              <ul className="space-y-2 text-xs text-slate-700">
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-600" /> Multi-Currency Virtual Accounts</li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-600" /> Unlimited Inbound ACH & NIP</li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-600" /> 24/7 Security & Fraud Shield</li>
              </ul>
            </div>

            <div className="space-y-4 pt-6 md:pt-0 md:pl-6">
              <div className="text-xs font-semibold text-emerald-700 uppercase tracking-wider">Currency Conversion</div>
              <div className="text-3xl font-bold text-slate-900">0.35%</div>
              <p className="text-xs text-slate-500">Ultra-low spread over mid-market interbank rate.</p>
              <ul className="space-y-2 text-xs text-slate-700">
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-600" /> Real-time 30-sec rate lock</li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-600" /> Instant settlement between wallets</li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-600" /> Zero markups on high volume</li>
              </ul>
            </div>

            <div className="space-y-4 pt-6 md:pt-0 md:pl-6">
              <div className="text-xs font-semibold text-emerald-700 uppercase tracking-wider">Transfers & Withdrawals</div>
              <div className="text-3xl font-bold text-slate-900">₦25 - ₦50</div>
              <p className="text-xs text-slate-500">Standard regulated NIBSS switch fee for NGN payouts.</p>
              <ul className="space-y-2 text-xs text-slate-700">
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-600" /> ₦25 per NGN bank transfer</li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-600" /> $1.50 per USD wire/ACH</li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-600" /> £1.00 per UK Faster Payment</li>
              </ul>
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="text-xs text-slate-500">
              Need custom volume pricing for corporate payroll or treasury?
            </div>
            <button
              onClick={onGetStarted}
              className="px-6 py-2.5 bg-slate-950 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer"
            >
              Get Started Free <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
