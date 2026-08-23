import React, { useState } from 'react';
import { useFintech } from '../../context/FintechContext';
import { SupportedCurrency } from '../../types';
import { formatMoney } from '../../lib/utils';
import {
  Wallet,
  ArrowUpRight,
  ArrowDownLeft,
  ArrowLeftRight,
  Copy,
  Check,
  ShieldCheck,
  Building2,
  Lock,
  Sparkles,
  Plus,
  TrendingUp,
  CreditCard,
  QrCode,
  Share2,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

interface WalletsViewProps {
  onOpenActionModal: (action: 'send' | 'receive' | 'convert' | 'fund' | 'withdraw', currency?: SupportedCurrency) => void;
}

// 7-day simulated rate history for FX trend visualizer inside wallet
const FX_CHART_DATA = [
  { day: 'Mon', USD_NGN: 1475, GBP_NGN: 1880, EUR_NGN: 1605 },
  { day: 'Tue', USD_NGN: 1478, GBP_NGN: 1884, EUR_NGN: 1608 },
  { day: 'Wed', USD_NGN: 1482, GBP_NGN: 1888, EUR_NGN: 1610 },
  { day: 'Thu', USD_NGN: 1480, GBP_NGN: 1885, EUR_NGN: 1609 },
  { day: 'Fri', USD_NGN: 1484, GBP_NGN: 1890, EUR_NGN: 1612 },
  { day: 'Sat', USD_NGN: 1485, GBP_NGN: 1891, EUR_NGN: 1613 },
  { day: 'Sun', USD_NGN: 1485.5, GBP_NGN: 1892.35, EUR_NGN: 1614.67 },
];

export const WalletsView: React.FC<WalletsViewProps> = ({ onOpenActionModal }) => {
  const { wallets } = useFintech();
  const [selectedCurrency, setSelectedCurrency] = useState<SupportedCurrency>('NGN');
  const [selectedFxPair, setSelectedFxPair] = useState<'USD_NGN' | 'GBP_NGN' | 'EUR_NGN'>('USD_NGN');
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const activeWallet = wallets[selectedCurrency];
  const details = activeWallet.virtualAccountDetails;
  const currencies: SupportedCurrency[] = ['NGN', 'USD', 'GBP', 'EUR'];

  const currencyConfig: Record<
    SupportedCurrency,
    { name: string; symbol: string; badgeColor: string; railName: string }
  > = {
    NGN: {
      name: 'Nigerian Naira',
      symbol: '₦',
      badgeColor: 'bg-emerald-100 text-emerald-800 border-emerald-200',
      railName: 'NIBSS Instant Payment (NIP)',
    },
    USD: {
      name: 'US Dollar',
      symbol: '$',
      badgeColor: 'bg-blue-100 text-blue-800 border-blue-200',
      railName: 'ACH & Fedwire Routing',
    },
    GBP: {
      name: 'British Pound',
      symbol: '£',
      badgeColor: 'bg-purple-100 text-purple-800 border-purple-200',
      railName: 'UK Faster Payments & BACS',
    },
    EUR: {
      name: 'Euro',
      symbol: '€',
      badgeColor: 'bg-amber-100 text-amber-800 border-amber-200',
      railName: 'SEPA Instant Credit Transfer',
    },
  };

  const handleCopy = (text: string, field: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const limitPercent = Math.min(
    100,
    Math.round((activeWallet.dailyUsed / activeWallet.dailyLimit) * 100)
  );

  return (
    <div className="space-y-8 pb-16">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-950">
            Multi-Currency Wallets & Accounts
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Dedicated receiving accounts, funding rails, bank withdrawals, and live interbank FX rates.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            id="wallet-top-fund-btn"
            onClick={() => onOpenActionModal('fund', selectedCurrency)}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer shadow-sm"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Fund {selectedCurrency} Wallet</span>
          </button>

          <button
            id="wallet-top-withdraw-btn"
            onClick={() => onOpenActionModal('withdraw', selectedCurrency)}
            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer shadow-sm"
          >
            <Building2 className="w-3.5 h-3.5 text-amber-400" />
            <span>Withdraw Funds</span>
          </button>
        </div>
      </div>

      {/* Currency Accounts Switcher Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {currencies.map((curr) => {
          const w = wallets[curr];
          const cfg = currencyConfig[curr];
          const isSelected = selectedCurrency === curr;
          const total = w.availableBalance + w.pendingBalance;

          return (
            <button
              key={curr}
              onClick={() => setSelectedCurrency(curr)}
              className={`p-5 rounded-3xl border text-left transition-all cursor-pointer relative overflow-hidden flex flex-col justify-between ${
                isSelected
                  ? 'border-slate-950 bg-slate-950 text-white shadow-xl ring-2 ring-emerald-500/30'
                  : 'border-slate-200 bg-white hover:border-slate-300 text-slate-900 shadow-xs'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2.5">
                    <div
                      className={`w-9 h-9 rounded-2xl flex items-center justify-center font-bold text-sm ${
                        isSelected
                          ? 'bg-white text-slate-950'
                          : 'bg-slate-100 text-slate-900'
                      }`}
                    >
                      {cfg.symbol}
                    </div>
                    <div>
                      <div className="font-bold text-sm flex items-center gap-1.5">
                        <span>{curr}</span>
                        {isSelected && (
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                        )}
                      </div>
                      <div className={`text-[10px] ${isSelected ? 'text-slate-400' : 'text-slate-500'}`}>
                        {cfg.name}
                      </div>
                    </div>
                  </div>

                  <span
                    className={`text-[10px] px-2 py-0.5 rounded font-mono font-medium ${
                      isSelected
                        ? 'bg-emerald-950 text-emerald-400 border border-emerald-800/80'
                        : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {w.status}
                  </span>
                </div>

                <div className="space-y-1 my-2">
                  <div className="text-2xl font-bold tracking-tight">
                    {formatMoney(total, curr)}
                  </div>
                  <div
                    className={`flex items-center justify-between text-[11px] ${
                      isSelected ? 'text-slate-400' : 'text-slate-500'
                    }`}
                  >
                    <span>Available: {formatMoney(w.availableBalance, curr)}</span>
                    {w.pendingBalance > 0 && (
                      <span className="text-amber-400 font-medium">
                        Pending: {formatMoney(w.pendingBalance, curr)}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div
                className={`pt-3 border-t text-[10px] font-mono flex items-center justify-between mt-2 ${
                  isSelected ? 'border-slate-800 text-slate-400' : 'border-slate-100 text-slate-400'
                }`}
              >
                <span>{cfg.railName}</span>
                <span className="font-semibold text-emerald-500">
                  {isSelected ? 'Active View' : 'Select'}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Main Wallet Grid: Left Virtual Account Rails, Right Action Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left 7 cols: Virtual Account Credentials */}
        <div className="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-7 border border-slate-200 shadow-xs space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] uppercase font-bold tracking-wider text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200/60">
                  {selectedCurrency} Receiving Rails
                </span>
                <span className="text-xs text-slate-400">• Dedicated Virtual Account</span>
              </div>
              <h2 className="text-xl font-bold text-slate-900 mt-2">
                {details.bankName}
              </h2>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => onOpenActionModal('receive', selectedCurrency)}
                className="px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-semibold transition-colors cursor-pointer flex items-center gap-1.5"
              >
                <QrCode className="w-3.5 h-3.5" />
                <span>QR & Share</span>
              </button>
            </div>
          </div>

          <div className="space-y-3.5 text-xs">
            <div className="p-3.5 bg-slate-50 rounded-2xl flex items-center justify-between border border-slate-200/60">
              <div>
                <span className="text-[10px] text-slate-400 block font-medium">Beneficiary Legal Name</span>
                <span className="font-bold text-slate-900 text-sm">{details.accountName}</span>
              </div>
              <button
                onClick={() => handleCopy(details.accountName, 'name')}
                className="text-slate-400 hover:text-slate-800 p-1.5 rounded-lg hover:bg-slate-200 transition-colors cursor-pointer"
                title="Copy Name"
              >
                {copiedField === 'name' ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>

            <div className="p-3.5 bg-slate-50 rounded-2xl flex items-center justify-between border border-slate-200/60">
              <div>
                <span className="text-[10px] text-slate-400 block font-medium">
                  {selectedCurrency === 'EUR' ? 'IBAN (International Bank Account Number)' : 'Virtual NUBAN / Account Number'}
                </span>
                <span className="font-mono font-bold text-slate-900 text-sm tracking-wide">{details.accountNumber}</span>
              </div>
              <button
                onClick={() => handleCopy(details.accountNumber, 'acc')}
                className="text-slate-400 hover:text-slate-800 p-1.5 rounded-lg hover:bg-slate-200 transition-colors cursor-pointer"
                title="Copy Account Number"
              >
                {copiedField === 'acc' ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>

            {selectedCurrency === 'USD' && details.routingNumber && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3.5 bg-slate-50 rounded-2xl flex items-center justify-between border border-slate-200/60">
                  <div>
                    <span className="text-[10px] text-slate-400 block font-medium">ACH / Fedwire Routing Number</span>
                    <span className="font-mono font-bold text-slate-900">{details.routingNumber}</span>
                  </div>
                  <button
                    onClick={() => handleCopy(details.routingNumber!, 'routing')}
                    className="text-slate-400 hover:text-slate-800 p-1.5 rounded-lg hover:bg-slate-200 transition-colors cursor-pointer"
                    title="Copy Routing"
                  >
                    {copiedField === 'routing' ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                  </button>
                </div>

                <div className="p-3.5 bg-slate-50 rounded-2xl flex items-center justify-between border border-slate-200/60">
                  <div>
                    <span className="text-[10px] text-slate-400 block font-medium">SWIFT / BIC Code</span>
                    <span className="font-mono font-bold text-slate-900">{details.swiftBic || 'CFSBNY33'}</span>
                  </div>
                  <button
                    onClick={() => handleCopy(details.swiftBic || 'CFSBNY33', 'swift')}
                    className="text-slate-400 hover:text-slate-800 p-1.5 rounded-lg hover:bg-slate-200 transition-colors cursor-pointer"
                  >
                    {copiedField === 'swift' ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            )}

            {selectedCurrency === 'GBP' && details.sortCode && (
              <div className="p-3.5 bg-slate-50 rounded-2xl flex items-center justify-between border border-slate-200/60">
                <div>
                  <span className="text-[10px] text-slate-400 block font-medium">Sort Code</span>
                  <span className="font-mono font-bold text-slate-900 text-sm">{details.sortCode}</span>
                </div>
                <button
                  onClick={() => handleCopy(details.sortCode!, 'sort')}
                  className="text-slate-400 hover:text-slate-800 p-1.5 rounded-lg hover:bg-slate-200 transition-colors cursor-pointer"
                  title="Copy Sort Code"
                >
                  {copiedField === 'sort' ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
            )}

            <div className="p-3.5 bg-slate-50 rounded-2xl flex items-center justify-between border border-slate-200/60">
              <div>
                <span className="text-[10px] text-slate-400 block font-medium">Cryptographic Ledger Reference</span>
                <span className="font-mono font-bold text-slate-900">{details.referenceCode}</span>
              </div>
              <button
                onClick={() => handleCopy(details.referenceCode, 'ref')}
                className="text-slate-400 hover:text-slate-800 p-1.5 rounded-lg hover:bg-slate-200 transition-colors cursor-pointer"
                title="Copy Reference"
              >
                {copiedField === 'ref' ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="p-3.5 bg-emerald-50 rounded-2xl border border-emerald-200/60 flex items-start gap-2.5 text-xs text-emerald-900">
            <ShieldCheck className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-emerald-950">Inbound Transfer Policy:</span> Inflow to this account is automatically matched, verified, and credited into your {selectedCurrency} available balance within seconds.
            </div>
          </div>
        </div>

        {/* Right 5 cols: Wallet Action Console & Compliance Limits */}
        <div className="lg:col-span-5 space-y-6">
          {/* Operations Hub: Fund, Withdraw, Convert, Send */}
          <div className="bg-slate-950 text-white rounded-3xl p-6 sm:p-7 shadow-xl border border-slate-800 space-y-5">
            <div>
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-base text-white">Wallet Management Hub</h3>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 border border-emerald-800 font-mono">
                  {selectedCurrency} WALLET
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-1">
                Direct funding from linked bank, instant payouts, and cross-currency execution.
              </p>
            </div>

            {/* Action buttons */}
            <div className="space-y-2.5">
              {/* Fund Wallet Button */}
              <button
                id="wallet-action-fund"
                onClick={() => onOpenActionModal('fund', selectedCurrency)}
                className="w-full p-3.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-2xl text-xs font-bold transition-all flex items-center justify-between cursor-pointer shadow-lg group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center">
                    <Plus className="w-4 h-4" />
                  </div>
                  <div className="text-left">
                    <div className="font-bold text-sm">Fund {selectedCurrency} Wallet</div>
                    <div className="text-[11px] text-emerald-100 font-normal">
                      Deposit via NIBSS NIP, Card, or Wire transfer
                    </div>
                  </div>
                </div>
                <ArrowUpRight className="w-4 h-4 text-white group-hover:translate-x-0.5 transition-transform" />
              </button>

              {/* Withdraw Button */}
              <button
                id="wallet-action-withdraw"
                onClick={() => onOpenActionModal('withdraw', selectedCurrency)}
                className="w-full p-3.5 bg-white/10 hover:bg-white/15 text-white rounded-2xl text-xs font-semibold transition-all flex items-center justify-between cursor-pointer border border-white/10 group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center">
                    <Building2 className="w-4 h-4" />
                  </div>
                  <div className="text-left">
                    <div className="font-bold text-sm">Withdraw to Bank Account</div>
                    <div className="text-[11px] text-slate-400 font-normal">
                      Payout from wallet to linked commercial bank
                    </div>
                  </div>
                </div>
                <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:translate-x-0.5 transition-transform" />
              </button>

              {/* Convert FX Button */}
              <button
                id="wallet-action-convert"
                onClick={() => onOpenActionModal('convert', selectedCurrency)}
                className="w-full p-3.5 bg-white/10 hover:bg-white/15 text-white rounded-2xl text-xs font-semibold transition-all flex items-center justify-between cursor-pointer border border-white/10 group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center">
                    <ArrowLeftRight className="w-4 h-4" />
                  </div>
                  <div className="text-left">
                    <div className="font-bold text-sm">Convert FX (Exchange)</div>
                    <div className="text-[11px] text-slate-400 font-normal">
                      Swap {selectedCurrency} with 30s locked interbank rate
                    </div>
                  </div>
                </div>
                <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:translate-x-0.5 transition-transform" />
              </button>

              {/* Send Money Button */}
              <button
                id="wallet-action-send"
                onClick={() => onOpenActionModal('send', selectedCurrency)}
                className="w-full p-3.5 bg-white/10 hover:bg-white/15 text-white rounded-2xl text-xs font-semibold transition-all flex items-center justify-between cursor-pointer border border-white/10 group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-blue-500/20 text-blue-400 flex items-center justify-center">
                    <ArrowUpRight className="w-4 h-4" />
                  </div>
                  <div className="text-left">
                    <div className="font-bold text-sm">Send {selectedCurrency} Outward</div>
                    <div className="text-[11px] text-slate-400 font-normal">
                      Transfer to any beneficiary or account
                    </div>
                  </div>
                </div>
                <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:translate-x-0.5 transition-transform" />
              </button>
            </div>
          </div>

          {/* Daily Limit Tracker */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                {selectedCurrency} Daily Transfer Limits
              </h3>
              <span className="text-[10px] bg-slate-100 px-2 py-0.5 rounded font-mono font-semibold text-slate-700">
                Tier 2
              </span>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-slate-500">Daily Used</span>
                <span className="font-mono font-bold text-slate-900">
                  {formatMoney(activeWallet.dailyUsed, selectedCurrency)}
                </span>
              </div>
              <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                <div
                  className="bg-emerald-600 h-full rounded-full transition-all duration-300"
                  style={{ width: `${limitPercent}%` }}
                ></div>
              </div>
              <div className="flex justify-between text-[11px] text-slate-400 font-mono">
                <span>Remaining: {formatMoney(activeWallet.dailyLimit - activeWallet.dailyUsed, selectedCurrency)}</span>
                <span>Max: {formatMoney(activeWallet.dailyLimit, selectedCurrency)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Live FX Rates & 7-Day Trend Chart Inside the Wallet */}
      <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200 shadow-xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-emerald-600" />
                Live FX Interbank Rates & 7-Day Trend
              </h3>
              <span className="text-[10px] font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200 px-2 py-0.5 rounded-full flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                Live Feed
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Institutional Mid-Market Rate with guaranteed 0.35% Spread and 30s locked rate execution.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl text-xs font-semibold">
              <button
                onClick={() => setSelectedFxPair('USD_NGN')}
                className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                  selectedFxPair === 'USD_NGN' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                USD/NGN
              </button>
              <button
                onClick={() => setSelectedFxPair('GBP_NGN')}
                className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                  selectedFxPair === 'GBP_NGN' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                GBP/NGN
              </button>
              <button
                onClick={() => setSelectedFxPair('EUR_NGN')}
                className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                  selectedFxPair === 'EUR_NGN' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                EUR/NGN
              </button>
            </div>

            <button
              onClick={() => onOpenActionModal('convert', selectedFxPair.split('_')[0] as SupportedCurrency)}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
            >
              <ArrowLeftRight className="w-3.5 h-3.5" />
              <span>Convert Now</span>
            </button>
          </div>
        </div>

        {/* Chart Visualization */}
        <div className="h-64 w-full pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={FX_CHART_DATA} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
              <defs>
                <linearGradient id="walletColorRate" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#059669" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#059669" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="day" stroke="#94a3b8" fontSize={11} tickLine={false} />
              <YAxis
                stroke="#94a3b8"
                fontSize={11}
                tickLine={false}
                domain={['auto', 'auto']}
                tickFormatter={(val) => `₦${val}`}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0f172a',
                  borderRadius: '12px',
                  color: '#fff',
                  fontSize: '12px',
                  border: 'none',
                }}
                formatter={(val: any) => [`₦${Number(val).toLocaleString()}`, 'Mid-Market Rate']}
              />
              <Area
                type="monotone"
                dataKey={selectedFxPair}
                stroke="#059669"
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#walletColorRate)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3 border-t border-slate-100 text-xs">
          <div className="p-3 bg-slate-50 rounded-2xl">
            <span className="text-[10px] text-slate-400 block font-medium">USD / NGN Mid Rate</span>
            <span className="font-mono font-bold text-slate-900 text-sm">₦1,485.50</span>
          </div>
          <div className="p-3 bg-slate-50 rounded-2xl">
            <span className="text-[10px] text-slate-400 block font-medium">GBP / NGN Mid Rate</span>
            <span className="font-mono font-bold text-slate-900 text-sm">₦1,892.35</span>
          </div>
          <div className="p-3 bg-slate-50 rounded-2xl">
            <span className="text-[10px] text-slate-400 block font-medium">EUR / NGN Mid Rate</span>
            <span className="font-mono font-bold text-slate-900 text-sm">₦1,614.67</span>
          </div>
        </div>
      </div>
    </div>
  );
};
