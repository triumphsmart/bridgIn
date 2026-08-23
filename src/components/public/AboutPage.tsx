import React from 'react';
import { ShieldCheck, Target, Award, Users, Globe, Building2 } from 'lucide-react';
import { BridgnLogo } from '../common/BridgnLogo';

export const AboutPage: React.FC<{ onGetStarted: () => void }> = ({ onGetStarted }) => {
  return (
    <div className="bg-slate-50 py-12 md:py-20 text-slate-900">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="text-center space-y-4 flex flex-col items-center">
          <BridgnLogo variant="full" size="lg" />
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-950">
            Pioneering African Multi-Currency Infrastructure
          </h1>
          <p className="text-sm text-slate-600 max-w-2xl mx-auto leading-relaxed">
            BRIDG'N was founded to eliminate barriers for Nigerian professionals, creators, and companies
            operating in the global digital economy. Modern Capital, Seamlessly Bridged.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-2">
            <Target className="w-6 h-6 text-emerald-600" />
            <h3 className="font-bold text-slate-900 text-sm">Our Mission</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              To deliver resilient, transparent, and multi-currency banking tools that bridge Nigerian financial rails with the rest of the world.
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-2">
            <ShieldCheck className="w-6 h-6 text-emerald-600" />
            <h3 className="font-bold text-slate-900 text-sm">Double-Entry Foundation</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              We uphold the highest accounting standards: immutable double-entry bookkeeping where no money moves without balanced entries.
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-2">
            <Globe className="w-6 h-6 text-emerald-600" />
            <h3 className="font-bold text-slate-900 text-sm">Global Rails</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Integrated with US ACH routing, UK Faster Payments, European SEPA IBANs, and Nigeria NIBSS instant settlement.
            </p>
          </div>
        </div>

        <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <h3 className="font-bold text-slate-900 text-base">Regulatory & Architecture Disclosures</h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            BRIDG'N operates as a financial technology platform. Financial accounts and currency settlement
            mechanisms are powered by licensed, regulated banking and payment partners across Nigeria, the United States,
            the United Kingdom, and the European Union.
          </p>
          <div className="flex items-center justify-between pt-4 border-t border-slate-100">
            <span className="text-xs font-semibold text-slate-800">Ready to get started?</span>
            <button
              onClick={onGetStarted}
              className="px-5 py-2 bg-slate-900 text-white rounded-xl text-xs font-semibold hover:bg-slate-800 transition-all cursor-pointer"
            >
              Open Free Account
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
