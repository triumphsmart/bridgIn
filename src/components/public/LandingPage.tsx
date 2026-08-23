import React, { useState } from 'react';
import {
  ArrowRight,
  ShieldCheck,
  Building2,
  Lock,
  ArrowLeftRight,
  CheckCircle2,
  Globe2,
  ChevronDown,
  Sparkles,
  Layers,
  Fingerprint,
  RefreshCw,
  Zap,
} from 'lucide-react';
import { SupportedCurrency } from '../../types';
import { formatMoney } from '../../lib/utils';
import { BridgnLogo } from '../common/BridgnLogo';

interface LandingPageProps {
  onGetStarted: () => void;
  onLogin: () => void;
  onExploreDemo: () => void;
  onNavigateTab: (tab: string) => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  onGetStarted,
  onLogin,
  onExploreDemo,
  onNavigateTab,
}) => {
  // Live demo FX calculator state on landing page
  const [calcFrom, setCalcFrom] = useState<SupportedCurrency>('USD');
  const [calcTo, setCalcTo] = useState<SupportedCurrency>('NGN');
  const [calcAmount, setCalcAmount] = useState<number>(500);

  // FAQ accordion state
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const getCalcRate = (from: SupportedCurrency, to: SupportedCurrency): number => {
    if (from === 'USD' && to === 'NGN') return 1485.5;
    if (from === 'GBP' && to === 'NGN') return 1892.35;
    if (from === 'EUR' && to === 'NGN') return 1614.67;
    if (from === 'NGN' && to === 'USD') return 1 / 1485.5;
    if (from === 'NGN' && to === 'GBP') return 1 / 1892.35;
    if (from === 'NGN' && to === 'EUR') return 1 / 1614.67;
    if (from === 'EUR' && to === 'USD') return 1.087;
    if (from === 'GBP' && to === 'USD') return 1.274;
    return 1.0;
  };

  const currentRate = getCalcRate(calcFrom, calcTo);
  const calculatedOutput = calcAmount * currentRate;

  const faqs = [
    {
      q: "How does BRIDG'N protect customer funds?",
      a: "BRIDG'N is architected around an immutable double-entry ledger. Every single financial operation (deposit, transfer, conversion, withdrawal) creates balanced debit and credit entries with strict mathematical invariants. Balances are derived directly from ledger transactions, backed by multi-level risk monitoring and emergency freeze mechanisms.",
    },
    {
      q: 'Can I link multiple Nigerian commercial banks?',
      a: 'Yes. You can link accounts from GTBank, Access Bank, Zenith Bank, OPay, Kuda, First Bank, and UBA. You can select which linked bank account funds any transaction, set a primary account, and manage account names.',
    },
    {
      q: 'What foreign currencies are currently supported?',
      a: "BRIDG'N supports Nigerian Naira (NGN), United States Dollar (USD), British Pound Sterling (GBP), and Euro (EUR). Each currency has virtual receiving credentials including US Routing numbers, UK Sort Codes, and European SEPA IBANs.",
    },
    {
      q: 'Is there a cooling-off period for new beneficiaries?',
      a: 'Yes. For your security, newly created beneficiaries undergo an automated 24-hour cooling-off window with safety limits, protecting your account against unauthorized transfers or account takeovers.',
    },
  ];

  return (
    <div className="bg-slate-50 text-slate-900 overflow-hidden">
      {/* Hero Section */}
      <section className="relative pt-12 pb-20 md:pt-20 md:pb-28 border-b border-slate-200/80 bg-gradient-to-b from-white via-slate-50 to-slate-100/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Copy */}
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200/80 text-emerald-800 text-xs font-semibold">
                <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                <span>Next-Gen Multi-Currency Infrastructure</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-slate-950 leading-[1.12]">
                One wallet.{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-700 via-teal-700 to-slate-900">
                  Multiple currencies.
                </span>{' '}
                Total control.
              </h1>

              <p className="text-base sm:text-lg text-slate-600 max-w-2xl leading-relaxed">
                Manage your money across currencies, connect your Nigerian bank accounts, and move funds
                securely from one place with an immutable double-entry financial ledger.
              </p>

              {/* CTAs */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
                <button
                  id="hero-btn-get-started"
                  onClick={onGetStarted}
                  className="px-7 py-3.5 bg-slate-950 hover:bg-slate-800 text-white font-semibold text-sm rounded-xl shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer group"
                >
                  <span>Get Started</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                </button>

                <button
                  id="hero-btn-demo"
                  onClick={onExploreDemo}
                  className="px-6 py-3.5 bg-white hover:bg-slate-100 text-slate-800 font-semibold text-sm rounded-xl border border-slate-300 transition-all flex items-center justify-center gap-2 shadow-xs cursor-pointer"
                >
                  <Zap className="w-4 h-4 text-emerald-600" />
                  <span>Launch Live Demo</span>
                </button>
              </div>

              {/* Trust Indicators */}
              <div className="pt-6 border-t border-slate-200/60 grid grid-cols-3 gap-4 text-left">
                <div>
                  <div className="text-xl font-bold text-slate-900">4 Currencies</div>
                  <div className="text-xs text-slate-500 font-medium">NGN, USD, GBP, EUR</div>
                </div>
                <div>
                  <div className="text-xl font-bold text-slate-900">Double-Entry</div>
                  <div className="text-xs text-slate-500 font-medium">Mathematical Invariant</div>
                </div>
                <div>
                  <div className="text-xl font-bold text-slate-900">Instant NIP</div>
                  <div className="text-xs text-slate-500 font-medium">Direct Bank Settlement</div>
                </div>
              </div>
            </div>

            {/* Right Interactive Card & FX Preview */}
            <div className="lg:col-span-5">
              <div className="bg-white rounded-3xl p-6 sm:p-7 shadow-xl border border-slate-200/90 relative">
                <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-rose-500"></div>
                    <div className="w-3 h-3 rounded-full bg-amber-500"></div>
                    <div className="w-3 h-3 rounded-full bg-emerald-500"></div>
                  </div>
                  <span className="text-[11px] font-mono text-slate-400 font-medium">Live FX Engine Demo</span>
                </div>

                {/* Portfolio Visual Snapshot */}
                <div className="bg-slate-950 text-white rounded-2xl p-5 mb-5 shadow-inner">
                  <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
                    <span>Unified Total Portfolio</span>
                    <span className="text-[10px] bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded font-mono">
                      LIVE
                    </span>
                  </div>
                  <div className="text-2xl sm:text-3xl font-bold tracking-tight text-white mb-3">
                    ₦5,372,250.00
                  </div>
                  <div className="grid grid-cols-4 gap-2 pt-3 border-t border-slate-800 text-[11px]">
                    <div>
                      <div className="text-slate-400">NGN</div>
                      <div className="font-semibold text-white">₦1.25M</div>
                    </div>
                    <div>
                      <div className="text-slate-400">USD</div>
                      <div className="font-semibold text-emerald-400">$2,450</div>
                    </div>
                    <div>
                      <div className="text-slate-400">GBP</div>
                      <div className="font-semibold text-white">£320</div>
                    </div>
                    <div>
                      <div className="text-slate-400">EUR</div>
                      <div className="font-semibold text-white">€150</div>
                    </div>
                  </div>
                </div>

                {/* Interactive Instant FX Calculator */}
                <div className="space-y-3">
                  <div className="text-xs font-semibold text-slate-800 flex items-center justify-between">
                    <span>Real-Time Currency Calculator</span>
                    <span className="text-[10px] text-emerald-700 font-medium">0.35% Transparent Spread</span>
                  </div>

                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                    <div className="text-[10px] text-slate-500 mb-1 font-medium">You Convert</div>
                    <div className="flex items-center justify-between gap-3">
                      <input
                        type="number"
                        value={calcAmount}
                        onChange={(e) => setCalcAmount(Math.max(1, parseFloat(e.target.value) || 0))}
                        className="w-full bg-transparent font-bold text-lg text-slate-900 focus:outline-none"
                      />
                      <select
                        value={calcFrom}
                        onChange={(e) => setCalcFrom(e.target.value as SupportedCurrency)}
                        className="bg-white border border-slate-200 rounded-lg px-2.5 py-1 text-xs font-semibold text-slate-800 focus:outline-none cursor-pointer"
                      >
                        <option value="USD">USD ($)</option>
                        <option value="NGN">NGN (₦)</option>
                        <option value="GBP">GBP (£)</option>
                        <option value="EUR">EUR (€)</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex justify-center -my-1">
                    <button
                      onClick={() => {
                        const temp = calcFrom;
                        setCalcFrom(calcTo);
                        setCalcTo(temp);
                      }}
                      className="p-1.5 bg-white border border-slate-200 shadow-xs rounded-full hover:bg-slate-50 text-slate-600 transition-transform active:rotate-180 cursor-pointer"
                    >
                      <ArrowLeftRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="p-3 bg-emerald-50/60 rounded-xl border border-emerald-200/80">
                    <div className="text-[10px] text-emerald-800 mb-1 font-medium">You Receive (Estimated)</div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="font-bold text-lg text-emerald-950">
                        {formatMoney(calculatedOutput, calcTo)}
                      </span>
                      <select
                        value={calcTo}
                        onChange={(e) => setCalcTo(e.target.value as SupportedCurrency)}
                        className="bg-white border border-emerald-200 rounded-lg px-2.5 py-1 text-xs font-semibold text-slate-800 focus:outline-none cursor-pointer"
                      >
                        <option value="NGN">NGN (₦)</option>
                        <option value="USD">USD ($)</option>
                        <option value="GBP">GBP (£)</option>
                        <option value="EUR">EUR (€)</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1">
                    <span>Rate: 1 {calcFrom} = {currentRate > 1 ? currentRate.toFixed(2) : currentRate.toFixed(4)} {calcTo}</span>
                    <button
                      onClick={onGetStarted}
                      className="text-emerald-700 font-semibold hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      Lock Rate & Convert <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Supported Currencies & Features Grid */}
      <section className="py-16 md:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-14">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-emerald-700 mb-2">
              Supported Global Currencies
            </h2>
            <h3 className="text-3xl font-bold text-slate-950 tracking-tight">
              One account for local commerce and global earnings
            </h3>
            <p className="text-sm text-slate-600 mt-3">
              Receive client payments from Upwork, Fiverr, Stripe, or UK/US direct debits straight into your dedicated virtual currency accounts.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* NGN */}
            <div className="bg-slate-50 rounded-2xl p-6 border border-slate-200 hover:border-emerald-500/50 hover:shadow-md transition-all">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold text-base mb-4">
                ₦
              </div>
              <h4 className="font-bold text-slate-900 text-base">Nigerian Naira (NGN)</h4>
              <p className="text-xs text-slate-500 mt-1 mb-4 leading-relaxed">
                Direct NIBSS NIP integration. Instant local bank transfers to GTBank, Access, Zenith, OPay & Kuda.
              </p>
              <div className="text-[11px] font-mono text-slate-600 bg-white p-2.5 rounded-lg border border-slate-200">
                • Instant NIP Settlements<br />
                • Multiple Bank Linking<br />
                • Zero Maintenance Fee
              </div>
            </div>

            {/* USD */}
            <div className="bg-slate-50 rounded-2xl p-6 border border-slate-200 hover:border-emerald-500/50 hover:shadow-md transition-all">
              <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-800 flex items-center justify-center font-bold text-base mb-4">
                $
              </div>
              <h4 className="font-bold text-slate-900 text-base">US Dollar (USD)</h4>
              <p className="text-xs text-slate-500 mt-1 mb-4 leading-relaxed">
                Dedicated US checking account with ABA Routing and Account numbers. Receive ACH and Fedwire deposits.
              </p>
              <div className="text-[11px] font-mono text-slate-600 bg-white p-2.5 rounded-lg border border-slate-200">
                • US Routing: 026073150<br />
                • ACH Direct Deposit<br />
                • Global Wire Receiving
              </div>
            </div>

            {/* GBP */}
            <div className="bg-slate-50 rounded-2xl p-6 border border-slate-200 hover:border-emerald-500/50 hover:shadow-md transition-all">
              <div className="w-10 h-10 rounded-xl bg-purple-100 text-purple-800 flex items-center justify-center font-bold text-base mb-4">
                £
              </div>
              <h4 className="font-bold text-slate-900 text-base">British Pound (GBP)</h4>
              <p className="text-xs text-slate-500 mt-1 mb-4 leading-relaxed">
                UK virtual accounts with Sort Code and Account Number. Instant UK Faster Payments settlement.
              </p>
              <div className="text-[11px] font-mono text-slate-600 bg-white p-2.5 rounded-lg border border-slate-200">
                • UK Sort Code: 04-00-04<br />
                • Faster Payments Ready<br />
                • BACS & CHAPS Support
              </div>
            </div>

            {/* EUR */}
            <div className="bg-slate-50 rounded-2xl p-6 border border-slate-200 hover:border-emerald-500/50 hover:shadow-md transition-all">
              <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center font-bold text-base mb-4">
                €
              </div>
              <h4 className="font-bold text-slate-900 text-base">Euro (EUR)</h4>
              <p className="text-xs text-slate-500 mt-1 mb-4 leading-relaxed">
                European SEPA IBAN credentials. Receive low-cost payments across 36 SEPA zone countries.
              </p>
              <div className="text-[11px] font-mono text-slate-600 bg-white p-2.5 rounded-lg border border-slate-200">
                • European SEPA IBAN<br />
                • BIC/SWIFT Enabled<br />
                • Instant Euro Clearing
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-16 md:py-24 bg-slate-50 border-t border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-emerald-700 mb-2">
              Simple & Transparent
            </h2>
            <h3 className="text-3xl font-bold text-slate-950 tracking-tight">
              Up and running in 3 easy steps
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white p-7 rounded-2xl border border-slate-200 shadow-xs relative">
              <div className="w-8 h-8 rounded-full bg-slate-900 text-white font-bold text-xs flex items-center justify-center mb-4">
                1
              </div>
              <h4 className="font-bold text-slate-900 text-base mb-2">Quick Sign Up & BVN/NIN Verification</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Sign in with Google, enter your BVN and National Identity Number (NIN) for instant automated tier verification.
              </p>
            </div>

            <div className="bg-white p-7 rounded-2xl border border-slate-200 shadow-xs relative">
              <div className="w-8 h-8 rounded-full bg-slate-900 text-white font-bold text-xs flex items-center justify-center mb-4">
                2
              </div>
              <h4 className="font-bold text-slate-900 text-base mb-2">Link Your Nigerian Bank Accounts</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Connect GTBank, Access Bank, OPay, Zenith, or Kuda accounts. Choose which linked account funds your wallet transfers.
              </p>
            </div>

            <div className="bg-white p-7 rounded-2xl border border-slate-200 shadow-xs relative">
              <div className="w-8 h-8 rounded-full bg-slate-900 text-white font-bold text-xs flex items-center justify-center mb-4">
                3
              </div>
              <h4 className="font-bold text-slate-900 text-base mb-2">Convert & Move Funds Globally</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Hold foreign balances, convert instantly with competitive rates, and send money safely with PIN and risk controls.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Security & Risk Controls Architecture */}
      <section className="py-16 md:py-24 bg-slate-950 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6 space-y-5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-950 border border-emerald-700/60 text-emerald-400 text-xs font-semibold">
                <ShieldCheck className="w-4 h-4" />
                Fintech Security Architecture
              </div>
              <h3 className="text-3xl sm:text-4xl font-bold tracking-tight text-white leading-tight">
                Engineered for financial correctness & fraud prevention
              </h3>
              <p className="text-sm text-slate-400 leading-relaxed">
                We reject mutable balances and vulnerable single-sided accounting. BRIDG'N is built upon
                rigorous double-entry bookkeeping, hashed credentials, and dynamic transaction risk scoring.
              </p>

              <div className="space-y-3 pt-2">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                  <div>
                    <h5 className="text-xs font-semibold text-white">Strict Double-Entry Ledger</h5>
                    <p className="text-[11px] text-slate-400">All transfers maintain balanced debit/credit invariants with audit traceability.</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                  <div>
                    <h5 className="text-xs font-semibold text-white">Hashed PIN & Lockout Defense</h5>
                    <p className="text-[11px] text-slate-400">Salted SHA-256 PIN hashing with automated 5-minute lockout after 3 failed attempts.</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                  <div>
                    <h5 className="text-xs font-semibold text-white">Beneficiary Cooling-Off Protection</h5>
                    <p className="text-[11px] text-slate-400">New beneficiaries enter a 24-hour monitored security window to protect against unauthorized drain.</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                  <div>
                    <h5 className="text-xs font-semibold text-white">Emergency Wallet Freeze</h5>
                    <p className="text-[11px] text-slate-400">Instantly halt all outgoing transfers and conversions with one click if a device is compromised.</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="bg-slate-900 rounded-2xl p-6 border border-slate-800 space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-800 text-xs">
                  <span className="font-semibold text-emerald-400">Real-Time Risk Scoring Engine</span>
                  <span className="bg-emerald-950 text-emerald-300 text-[10px] px-2 py-0.5 rounded font-mono">STATUS: ACTIVE</span>
                </div>

                <div className="space-y-2.5 text-xs">
                  <div className="p-3 bg-slate-950 rounded-xl border border-slate-800/80 flex items-center justify-between">
                    <div>
                      <div className="font-medium text-white">Device Fingerprint & IP Check</div>
                      <div className="text-[10px] text-slate-400">Current session: Lagos, Nigeria (Trusted)</div>
                    </div>
                    <span className="text-emerald-400 font-mono text-[11px]">LOW RISK</span>
                  </div>

                  <div className="p-3 bg-slate-950 rounded-xl border border-slate-800/80 flex items-center justify-between">
                    <div>
                      <div className="font-medium text-white">Beneficiary Status Check</div>
                      <div className="text-[10px] text-slate-400">Cooling-off validation & counterparty scoring</div>
                    </div>
                    <span className="text-emerald-400 font-mono text-[11px]">PASSED</span>
                  </div>

                  <div className="p-3 bg-slate-950 rounded-xl border border-slate-800/80 flex items-center justify-between">
                    <div>
                      <div className="font-medium text-white">Daily Limit & Velocity Rule</div>
                      <div className="text-[10px] text-slate-400">NGN ₦150,000 / ₦5,000,000 used today</div>
                    </div>
                    <span className="text-emerald-400 font-mono text-[11px]">WITHIN LIMIT</span>
                  </div>
                </div>

                <div className="p-3.5 bg-emerald-950/30 rounded-xl border border-emerald-800/50 text-[11px] text-emerald-300 leading-relaxed">
                  ✓ Transaction approved for instant settlement. Internal ledger debits and credits balanced.
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-16 md:py-24 bg-white border-t border-slate-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-emerald-700 mb-2">
              Frequently Asked Questions
            </h2>
            <h3 className="text-3xl font-bold text-slate-950 tracking-tight">
              Got questions? We have answers.
            </h3>
          </div>

          <div className="space-y-3">
            {faqs.map((faq, idx) => (
              <div
                key={idx}
                className="border border-slate-200 rounded-2xl overflow-hidden transition-all bg-slate-50/50"
              >
                <button
                  onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                  className="w-full px-5 py-4 text-left font-semibold text-slate-900 text-sm flex items-center justify-between gap-4 cursor-pointer hover:bg-slate-100/60 transition-colors"
                >
                  <span>{faq.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-400 transition-transform ${
                      openFaq === idx ? 'rotate-180 text-slate-800' : ''
                    }`}
                  />
                </button>
                {openFaq === idx && (
                  <div className="px-5 pb-4 pt-1 text-xs text-slate-600 leading-relaxed border-t border-slate-100 bg-white">
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final Call to Action */}
      <section className="py-16 bg-slate-900 text-white text-center">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mb-4">
            Ready to experience multi-currency freedom?
          </h2>
          <p className="text-sm text-slate-400 max-w-xl mx-auto mb-8 leading-relaxed">
            Join modern Nigerian freelancers, remote workers, and cross-border businesses moving money with confidence.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              onClick={onGetStarted}
              className="px-8 py-3.5 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm rounded-xl shadow-lg transition-all cursor-pointer"
            >
              Open Your Multi-Currency Account
            </button>
            <button
              onClick={onExploreDemo}
              className="px-6 py-3.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-sm rounded-xl border border-slate-700 transition-all cursor-pointer"
            >
              Try Demo with $2,450 & ₦1.25M
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
