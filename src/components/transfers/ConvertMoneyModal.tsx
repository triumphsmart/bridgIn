import React, { useState, useEffect } from 'react';
import { useFintech } from '../../context/FintechContext';
import { SupportedCurrency, LedgerTransaction } from '../../types';
import { formatMoney } from '../../lib/utils';
import { MockFXProvider } from '../../lib/providers/mockProviders';
import {
  X,
  ArrowLeftRight,
  KeyRound,
  ShieldCheck,
  CheckCircle2,
  ArrowRight,
  Loader2,
  Clock,
  RefreshCw,
  AlertCircle,
} from 'lucide-react';

interface ConvertMoneyModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialFrom?: SupportedCurrency;
  onSuccess: (tx: LedgerTransaction) => void;
}

export const ConvertMoneyModal: React.FC<ConvertMoneyModalProps> = ({
  isOpen,
  onClose,
  initialFrom = 'USD',
  onSuccess,
}) => {
  const { wallets, convertCurrency } = useFintech();
  const [fromCurrency, setFromCurrency] = useState<SupportedCurrency>(initialFrom);
  const [toCurrency, setToCurrency] = useState<SupportedCurrency>(
    initialFrom === 'NGN' ? 'USD' : 'NGN'
  );
  const [fromAmount, setFromAmount] = useState<string>('500');
  const [pin, setPin] = useState('');
  const [step, setStep] = useState<1 | 2 | 3>(1);

  // Live FX Quote State
  const [quote, setQuote] = useState<{
    rate: number;
    providerRate: number;
    platformFee: number;
    toAmount: number;
    quoteId: string;
    expiresAt: number;
  } | null>(null);
  const [isLoadingQuote, setIsLoadingQuote] = useState(false);
  const [secondsRemaining, setSecondsRemaining] = useState<number>(30);
  const [isConverting, setIsConverting] = useState(false);
  const [error, setError] = useState('');
  const [completedTx, setCompletedTx] = useState<LedgerTransaction | null>(null);

  const fxProvider = new MockFXProvider();
  const numFromAmount = parseFloat(fromAmount) || 0;
  const sourceWallet = wallets[fromCurrency];

  // Fetch FX quote when currencies or amount change
  const fetchQuote = async () => {
    if (numFromAmount <= 0) return;
    setIsLoadingQuote(true);
    setError('');
    try {
      const q = await fxProvider.getQuote(fromCurrency, toCurrency, numFromAmount);
      setQuote(q);
      setSecondsRemaining(30);
    } catch (e: any) {
      setError('Could not fetch real-time rate quote.');
    } finally {
      setIsLoadingQuote(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchQuote();
    }
  }, [isOpen, fromCurrency, toCurrency, fromAmount]);

  // 30-Second Countdown timer
  useEffect(() => {
    if (!isOpen || step !== 1 || !quote) return;
    const interval = setInterval(() => {
      setSecondsRemaining((prev) => {
        if (prev <= 1) {
          fetchQuote(); // auto-refresh expired quote
          return 30;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [isOpen, step, quote]);

  if (!isOpen) return null;

  const handleSwapDirections = () => {
    const temp = fromCurrency;
    setFromCurrency(toCurrency);
    setToCurrency(temp);
  };

  const handleAuthorizeConversion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pin.length !== 4) {
      setError('Please enter your 4-digit PIN');
      return;
    }
    if (!quote) return;

    setIsConverting(true);
    setError('');

    try {
      const res = await convertCurrency({
        fromCurrency,
        toCurrency,
        fromAmount: numFromAmount,
        toAmount: quote.toAmount,
        rate: quote.rate,
        quoteId: quote.quoteId,
        pin,
      });

      setCompletedTx(res.transaction);
      setIsConverting(false);
      setStep(3);
      onSuccess(res.transaction);
    } catch (err: any) {
      setIsConverting(false);
      setError(err.message || 'Conversion failed. Please try again.');
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in duration-150">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-7 shadow-2xl border border-slate-200 relative">
        <button
          onClick={onClose}
          className="absolute right-5 top-5 p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-full transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-2.5 mb-5">
          <div className="w-8 h-8 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-bold text-xs">
            <ArrowLeftRight className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-bold text-slate-950 text-base">Instant Currency Exchange</h3>
            <p className="text-xs text-slate-500">Atomic double-entry FX conversion</p>
          </div>
        </div>

        {step === 1 && (
          <div className="space-y-4">
            {/* From Currency Block */}
            <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200">
              <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
                <span>You Convert (Sell)</span>
                <span>Available: {formatMoney(sourceWallet.availableBalance, fromCurrency)}</span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <input
                  type="number"
                  value={fromAmount}
                  onChange={(e) => setFromAmount(e.target.value)}
                  placeholder="0.00"
                  className="w-full bg-transparent text-xl font-bold font-mono text-slate-900 focus:outline-none"
                />
                <select
                  value={fromCurrency}
                  onChange={(e) => {
                    const newFrom = e.target.value as SupportedCurrency;
                    if (newFrom === toCurrency) setToCurrency(fromCurrency);
                    setFromCurrency(newFrom);
                  }}
                  className="bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-bold text-slate-900 focus:outline-none cursor-pointer"
                >
                  <option value="USD">USD ($)</option>
                  <option value="NGN">NGN (₦)</option>
                  <option value="GBP">GBP (£)</option>
                  <option value="EUR">EUR (€)</option>
                </select>
              </div>
            </div>

            {/* Swap Button */}
            <div className="flex justify-center -my-2">
              <button
                type="button"
                onClick={handleSwapDirections}
                className="p-2 bg-white border border-slate-200 rounded-full shadow-xs hover:bg-slate-50 text-slate-700 transition-transform active:rotate-180 cursor-pointer"
                title="Swap currencies"
              >
                <ArrowLeftRight className="w-4 h-4" />
              </button>
            </div>

            {/* To Currency Block */}
            <div className="p-3.5 bg-emerald-50/60 rounded-2xl border border-emerald-200/80">
              <div className="flex items-center justify-between text-xs text-emerald-800 mb-1">
                <span>You Receive (Buy)</span>
                <div className="flex items-center gap-1 text-[11px] font-mono text-emerald-700">
                  <Clock className="w-3 h-3" />
                  <span>Rate locked: {secondsRemaining}s</span>
                </div>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-xl font-bold font-mono text-emerald-950">
                  {isLoadingQuote ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : quote ? (
                    formatMoney(quote.toAmount, toCurrency, false)
                  ) : (
                    '0.00'
                  )}
                </span>
                <select
                  value={toCurrency}
                  onChange={(e) => {
                    const newTo = e.target.value as SupportedCurrency;
                    if (newTo === fromCurrency) setFromCurrency(toCurrency);
                    setToCurrency(newTo);
                  }}
                  className="bg-white border border-emerald-200 rounded-xl px-3 py-1.5 text-xs font-bold text-slate-900 focus:outline-none cursor-pointer"
                >
                  <option value="NGN">NGN (₦)</option>
                  <option value="USD">USD ($)</option>
                  <option value="GBP">GBP (£)</option>
                  <option value="EUR">EUR (€)</option>
                </select>
              </div>
            </div>

            {/* Rate & Spread Transparency Breakdown */}
            {quote && (
              <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 text-xs space-y-1.5">
                <div className="flex justify-between text-slate-600">
                  <span>Guaranteed FX Rate</span>
                  <span className="font-mono font-bold text-slate-900">
                    1 {fromCurrency} = {quote.rate} {toCurrency}
                  </span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Transparent Fee (0.35%)</span>
                  <span className="font-mono text-slate-900">
                    {formatMoney(quote.platformFee, fromCurrency)}
                  </span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Settlement Engine</span>
                  <span className="font-semibold text-emerald-700">Instant Atomic Swap</span>
                </div>
              </div>
            )}

            {numFromAmount > sourceWallet.availableBalance && (
              <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>Insufficient {fromCurrency} available balance.</span>
              </div>
            )}

            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={
                  numFromAmount <= 0 ||
                  numFromAmount > sourceWallet.availableBalance ||
                  !quote ||
                  isLoadingQuote
                }
                onClick={() => setStep(2)}
                className="px-5 py-2.5 bg-slate-950 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <span>Authorize Conversion</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {step === 2 && quote && (
          <form onSubmit={handleAuthorizeConversion} className="space-y-4">
            <div className="text-center py-2">
              <div className="w-11 h-11 rounded-2xl bg-emerald-50 text-emerald-700 mx-auto flex items-center justify-center mb-2">
                <KeyRound className="w-5 h-5" />
              </div>
              <h4 className="font-bold text-slate-900 text-base">Enter 4-Digit Security PIN</h4>
              <p className="text-xs text-slate-500 mt-0.5">
                Convert <span className="font-bold text-slate-900">{formatMoney(numFromAmount, fromCurrency)}</span> to{' '}
                <span className="font-bold text-slate-900">{formatMoney(quote.toAmount, toCurrency)}</span>
              </p>
            </div>

            <div className="max-w-[180px] mx-auto">
              <input
                type="password"
                maxLength={4}
                value={pin}
                onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
                placeholder="••••"
                className="w-full py-3 bg-slate-50 border border-slate-200 rounded-2xl text-center text-2xl font-mono tracking-widest text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
                autoFocus
              />
            </div>

            {error && (
              <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs text-center font-medium">
                {error}
              </div>
            )}

            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer"
              >
                Back
              </button>
              <button
                type="submit"
                disabled={isConverting || pin.length !== 4}
                className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-semibold shadow-md flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                {isConverting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Executing FX Swap...</span>
                  </>
                ) : (
                  <span>Confirm & Convert</span>
                )}
              </button>
            </div>
          </form>
        )}

        {step === 3 && completedTx && (
          <div className="text-center py-4 space-y-4 animate-in fade-in">
            <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-700 mx-auto flex items-center justify-center shadow-xs">
              <CheckCircle2 className="w-7 h-7" />
            </div>

            <div>
              <h3 className="text-xl font-bold text-slate-900">Exchange Complete!</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Balances have been updated across both currency ledgers.
              </p>
            </div>

            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 text-left text-xs font-mono space-y-2">
              <div className="flex justify-between text-slate-600">
                <span>Sold ({fromCurrency}):</span>
                <span className="font-bold text-slate-900">{formatMoney(completedTx.amount, fromCurrency)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Bought ({toCurrency}):</span>
                <span className="font-bold text-emerald-700">
                  {formatMoney(completedTx.targetAmount || 0, toCurrency)}
                </span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Exchange Rate:</span>
                <span className="text-slate-900">{completedTx.exchangeRate}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Ledger Entries:</span>
                <span className="text-slate-900">4 Balanced Entries</span>
              </div>
            </div>

            <button
              onClick={onClose}
              className="w-full py-3 bg-slate-950 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold shadow-sm transition-all cursor-pointer"
            >
              Done
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
