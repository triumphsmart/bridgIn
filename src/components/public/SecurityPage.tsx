import React from 'react';
import { ShieldCheck, Lock, KeyRound, Eye, Smartphone, AlertTriangle } from 'lucide-react';

export const SecurityPage: React.FC = () => {
  return (
    <div className="bg-slate-50 py-12 md:py-20 text-slate-900">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="text-center space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 text-xs font-semibold border border-emerald-200">
            Defense-in-Depth
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-950">
            Bank-Grade Security Architecture
          </h1>
          <p className="text-sm text-slate-600 max-w-2xl mx-auto leading-relaxed">
            Every layer of BRIDG'N is designed with zero-trust principles, cryptographic hashing, and automated fraud prevention.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center">
              <Lock className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-slate-900 text-base">Double-Entry Invariants</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              No balance can be arbitrarily modified by API calls. Every balance mutation is strictly derived from balanced debit and credit ledger transactions with mathematical verification.
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-3">
            <div className="w-9 h-9 rounded-xl bg-blue-100 text-blue-800 flex items-center justify-center">
              <KeyRound className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-slate-900 text-base">Salted Hashed PIN & Lockouts</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Transaction PINs are never stored in plaintext. If 3 consecutive incorrect PINs are entered, the account is automatically locked for 5 minutes and an alert is triggered.
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-3">
            <div className="w-9 h-9 rounded-xl bg-purple-100 text-purple-800 flex items-center justify-center">
              <Smartphone className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-slate-900 text-base">Device & Session Tracking</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              We monitor all active login sessions, device fingerprints, and IP origins. Users can terminate specific sessions or sign out of all devices in real-time.
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-3">
            <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-slate-900 text-base">Instant Emergency Freeze</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              In case of a lost phone or suspected compromise, you can freeze your wallet instantly to block all outward transfers and conversions until you authorize an unfreeze with your PIN.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
