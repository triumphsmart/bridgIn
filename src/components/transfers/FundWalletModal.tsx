import React, { useState } from 'react';
import { useFintech } from '../../context/FintechContext';
import { SupportedCurrency, LedgerTransaction } from '../../types';
import { formatMoney } from '../../lib/utils';
import {
  X,
  Building2,
  KeyRound,
  ShieldCheck,
  CheckCircle2,
  ArrowRight,
  Loader2,
  AlertCircle,
  Plus,
} from 'lucide-react';

interface FundWalletModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialCurrency?: SupportedCurrency;
  onSuccess: (tx: LedgerTransaction) => void;
}

export const FundWalletModal: React.FC<FundWalletModalProps> = ({
  isOpen,
  onClose,
  initialCurrency = 'NGN',
  onSuccess,
}) => {
  const { wallets, linkedBanks, fundWallet } = useFintech();
  const [currency, setCurrency] = useState<SupportedCurrency>(initialCurrency);
  const [selectedBankId, setSelectedBankId] = useState<string>(
    linkedBanks.find((b) => b.isPrimary)?.id || linkedBanks[0]?.id || ''
  );
  const [amount, setAmount] = useState<string>('500000');
  const [pin, setPin] = useState('');
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState('');
  const [completedTx, setCompletedTx] = useState<LedgerTransaction | null>(null);

  if (!isOpen) return null;

  const numAmount = parseFloat(amount) || 0;
  const selectedBank = linkedBanks.find((b) => b.id === selectedBankId);

  const handleFundSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pin.length !== 4) {
      setError('Please enter your 4-digit PIN');
      return;
    }
    if (!selectedBankId) {
      setError('Please select a linked funding bank account');
      return;
    }

    setIsProcessing(true);
    setError('');

    try {
      const res = await fundWallet({
        currency,
        amount: numAmount,
        sourceBankId: selectedBankId,
        pin,
      });

      setCompletedTx(res.transaction);
      setIsProcessing(false);
      setStep(3);
      onSuccess(res.transaction);
    } catch (err: any) {
      setIsProcessing(false);
      setError(err.message || 'Funding failed. Please verify your PIN and bank status.');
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
          <div className="w-8 h-8 rounded-xl bg-slate-900 text-emerald-400 flex items-center justify-center font-bold text-xs">
            <Plus className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-bold text-slate-950 text-base">Fund Wallet</h3>
            <p className="text-xs text-slate-500">Instant Direct Debit via linked Nigerian bank</p>
          </div>
        </div>

        {step === 1 && (
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-900 mb-1">Select Target Wallet</label>
              <div className="grid grid-cols-4 gap-2">
                {(['NGN', 'USD', 'GBP', 'EUR'] as SupportedCurrency[]).map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setCurrency(c)}
                    className={`py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                      currency === c
                        ? 'border-emerald-600 bg-emerald-50 text-emerald-900'
                        : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-900 mb-1">Funding Source (Linked Bank)</label>
              <div className="space-y-2">
                {linkedBanks.map((b) => (
                  <div
                    key={b.id}
                    onClick={() => setSelectedBankId(b.id)}
                    className={`p-3 rounded-2xl border transition-all cursor-pointer flex items-center justify-between ${
                      selectedBankId === b.id
                        ? 'border-emerald-600 bg-emerald-50/50'
                        : 'border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <div
                        className="w-7 h-7 rounded-lg text-white font-bold text-[10px] flex items-center justify-center"
                        style={{ backgroundColor: b.logoColor }}
                      >
                        {b.bankName.substring(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <div className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                          <span>{b.bankName}</span>
                          {b.isPrimary && (
                            <span className="text-[9px] bg-emerald-100 text-emerald-800 px-1 rounded font-medium">
                              Primary
                            </span>
                          )}
                        </div>
                        <div className="text-[10px] font-mono text-slate-500">{b.accountNumber}</div>
                      </div>
                    </div>
                    <div className="w-4 h-4 rounded-full border border-slate-300 flex items-center justify-center">
                      {selectedBankId === b.id && <div className="w-2 h-2 rounded-full bg-emerald-600"></div>}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-900 mb-1">Amount to Fund ({currency})</label>
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-lg font-mono font-bold text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900"
              />
            </div>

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
                disabled={numAmount <= 0 || !selectedBankId}
                onClick={() => setStep(2)}
                className="px-5 py-2.5 bg-slate-950 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <span>Authorize Funding</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {step === 2 && (
          <form onSubmit={handleFundSubmit} className="space-y-4">
            <div className="text-center py-2">
              <div className="w-11 h-11 rounded-2xl bg-emerald-50 text-emerald-700 mx-auto flex items-center justify-center mb-2">
                <KeyRound className="w-5 h-5" />
              </div>
              <h4 className="font-bold text-slate-900 text-base">Authorize Direct Debit</h4>
              <p className="text-xs text-slate-500 mt-0.5">
                Debiting <span className="font-bold text-slate-900">{selectedBank?.bankName}</span> for{' '}
                <span className="font-bold text-slate-900">{formatMoney(numAmount, currency)}</span>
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
                disabled={isProcessing || pin.length !== 4}
                className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-semibold shadow-md flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Processing NIP Debit...</span>
                  </>
                ) : (
                  <span>Authorize & Credit</span>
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
              <h3 className="text-xl font-bold text-slate-900">Wallet Funded Successfully</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Funds have been debited from your linked bank and credited to your ledger.
              </p>
            </div>

            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 text-left text-xs font-mono space-y-2">
              <div className="flex justify-between text-slate-600">
                <span>Reference:</span>
                <span className="font-bold text-slate-900">{completedTx.reference}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Amount Credited:</span>
                <span className="font-bold text-emerald-700">{formatMoney(completedTx.amount, completedTx.currency)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Settlement Source:</span>
                <span className="text-slate-900">{completedTx.sourceAccount}</span>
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
