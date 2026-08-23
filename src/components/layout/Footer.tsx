import React from 'react';
import { ShieldCheck, Lock, Globe, Scale } from 'lucide-react';
import { BridgnLogo } from '../common/BridgnLogo';

export const Footer: React.FC<{ onNavigate?: (tab: string) => void }> = ({ onNavigate }) => {
  return (
    <footer className="bg-slate-900 text-slate-400 text-xs border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-10">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <BridgnLogo variant="horizontal" theme="white" size="sm" />
            </div>
            <p className="text-slate-400 text-xs leading-relaxed">
              Modern Capital, Seamlessly Bridged. Unified multi-currency wallet technology for modern Nigerian professionals and global businesses.
            </p>
            <div className="flex items-center gap-2 text-[11px] text-emerald-400 font-mono">
              <ShieldCheck className="w-3.5 h-3.5" />
              Double-Entry Ledger Verified
            </div>
          </div>

          <div>
            <h4 className="font-semibold text-white mb-3 text-xs tracking-wider uppercase">Products</h4>
            <ul className="space-y-2">
              <li><button onClick={() => onNavigate?.('wallets')} className="hover:text-white transition-colors cursor-pointer">Multi-Currency Wallets</button></li>
              <li><button onClick={() => onNavigate?.('pricing')} className="hover:text-white transition-colors cursor-pointer">Instant FX Engine</button></li>
              <li><button onClick={() => onNavigate?.('security_public')} className="hover:text-white transition-colors cursor-pointer">Risk & PIN Controls</button></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-white mb-3 text-xs tracking-wider uppercase">Platform & Trust</h4>
            <ul className="space-y-2">
              <li><button onClick={() => onNavigate?.('about')} className="hover:text-white transition-colors cursor-pointer">About BRIDG'N</button></li>
              <li><button onClick={() => onNavigate?.('security_public')} className="hover:text-white transition-colors cursor-pointer">Security Architecture</button></li>
              <li><button onClick={() => onNavigate?.('pricing')} className="hover:text-white transition-colors cursor-pointer">Fee Transparency</button></li>
              <li><button onClick={() => onNavigate?.('help')} className="hover:text-white transition-colors cursor-pointer">Help & FAQs</button></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-white mb-3 text-xs tracking-wider uppercase">Supported Currencies</h4>
            <div className="flex flex-wrap gap-1.5 mb-3">
              <span className="bg-slate-800 text-slate-200 px-2 py-0.5 rounded text-[10px] font-mono border border-slate-700">🇳🇬 NGN (₦)</span>
              <span className="bg-slate-800 text-slate-200 px-2 py-0.5 rounded text-[10px] font-mono border border-slate-700">🇺🇸 USD ($)</span>
              <span className="bg-slate-800 text-slate-200 px-2 py-0.5 rounded text-[10px] font-mono border border-slate-700">🇬🇧 GBP (£)</span>
              <span className="bg-slate-800 text-slate-200 px-2 py-0.5 rounded text-[10px] font-mono border border-slate-700">🇪🇺 EUR (€)</span>
            </div>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Equipped with mock NIBSS/NIP interbank, US ACH, UK Faster Payments & EU SEPA abstractions.
            </p>
          </div>
        </div>

        <div className="pt-8 border-t border-slate-800/80 flex flex-col md:flex-row items-center justify-between gap-4 text-[11px] text-slate-400">
          <div className="flex items-center gap-4 flex-wrap">
            <span className="flex items-center gap-1">
              <Scale className="w-3.5 h-3.5 text-slate-400" />
              MVP Sandbox Demonstration Prototype
            </span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <Lock className="w-3.5 h-3.5 text-slate-400" />
              End-to-End Double-Entry Bookkeeping
            </span>
          </div>
          <div className="text-center md:text-right">
            © 2026 BRIDG'N Technologies Ltd. All rights reserved. Regulated partner integration ready.
          </div>
        </div>
      </div>
    </footer>
  );
};
