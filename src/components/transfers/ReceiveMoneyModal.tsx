import React, { useState } from 'react';
import { useFintech } from '../../context/FintechContext';
import { SupportedCurrency } from '../../types';
import {
  X,
  Copy,
  Check,
  QrCode,
  Share2,
  ShieldCheck,
  Sparkles,
  ArrowDownLeft,
  Loader2,
} from 'lucide-react';
import { formatMoney } from '../../lib/utils';

interface ReceiveMoneyModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialCurrency?: SupportedCurrency;
}

export const ReceiveMoneyModal: React.FC<ReceiveMoneyModalProps> = ({
  isOpen,
  onClose,
  initialCurrency = 'USD',
}) => {
  const { wallets, simulateIncomingWebhook, user } = useFintech();
  const [currency, setCurrency] = useState<SupportedCurrency>(initialCurrency);
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [isSimulating, setIsSimulating] = useState(false);
  const [simulationSuccess, setSimulationSuccess] = useState(false);

  if (!isOpen) return null;

  const wallet = wallets[currency];
  const details = wallet.virtualAccountDetails;

  const handleCopy = (text: string, fieldName: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(fieldName);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const handleSimulateIncoming = async () => {
    setIsSimulating(true);
    const amount = currency === 'NGN' ? 250000 : currency === 'USD' ? 500 : 250;
    await simulateIncomingWebhook(
      currency === 'NGN' ? 'NIBSS' : currency === 'USD' ? 'STRIPE' : 'FLUTTERWAVE',
      'payment.succeeded',
      {
        amount,
        currency,
        reference: `DEP-${Date.now()}`,
        sender: 'Global Payout Partner Inc.',
      }
    );
    setIsSimulating(false);
    setSimulationSuccess(true);
    setTimeout(() => setSimulationSuccess(false), 4000);
  };

  return (
    <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in duration-150">
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-7 shadow-2xl border border-slate-200 relative">
        <button
          onClick={onClose}
          className="absolute right-5 top-5 p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-full transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-2.5 mb-5">
          <div className="w-8 h-8 rounded-xl bg-blue-600 text-white flex items-center justify-center font-bold text-xs">
            <ArrowDownLeft className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-bold text-slate-950 text-base">Receive Foreign & Local Funds</h3>
            <p className="text-xs text-slate-500">Dedicated virtual banking credentials</p>
          </div>
        </div>

        {/* Currency Switcher */}
        <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-2xl mb-5">
          {(['USD', 'GBP', 'EUR', 'NGN'] as SupportedCurrency[]).map((c) => (
            <button
              key={c}
              onClick={() => setCurrency(c)}
              className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                currency === c
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        {/* Account Details Box */}
        <div className="bg-slate-50 rounded-2xl p-5 border border-slate-200/90 space-y-3.5 mb-5 text-xs">
          <div className="flex items-center justify-between pb-3 border-b border-slate-200">
            <div>
              <div className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Account Holder</div>
              <div className="font-bold text-slate-900 text-sm">{details.accountName}</div>
            </div>
            <span className="text-[10px] bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded font-mono font-semibold">
              ACTIVE
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <div className="text-[10px] text-slate-400">Bank Name</div>
              <div className="font-semibold text-slate-900 text-xs truncate">{details.bankName}</div>
            </div>

            <div>
              <div className="text-[10px] text-slate-400">Account Number / IBAN</div>
              <div className="flex items-center justify-between gap-1 font-mono font-bold text-slate-900 text-xs">
                <span className="truncate">{details.accountNumber}</span>
                <button
                  onClick={() => handleCopy(details.accountNumber, 'acc')}
                  className="text-slate-400 hover:text-slate-800 p-0.5 cursor-pointer"
                  title="Copy"
                >
                  {copiedField === 'acc' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>
          </div>

          {/* Conditional Routing details based on currency */}
          {currency === 'USD' && details.routingNumber && (
            <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-200/60">
              <div>
                <div className="text-[10px] text-slate-400">ABA / ACH Routing Number</div>
                <div className="flex items-center justify-between gap-1 font-mono font-bold text-slate-900 text-xs">
                  <span>{details.routingNumber}</span>
                  <button
                    onClick={() => handleCopy(details.routingNumber!, 'routing')}
                    className="text-slate-400 hover:text-slate-800 p-0.5 cursor-pointer"
                  >
                    {copiedField === 'routing' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              <div>
                <div className="text-[10px] text-slate-400">SWIFT / BIC</div>
                <div className="font-mono font-bold text-slate-900 text-xs">{details.swiftBic || 'CFSBNY33'}</div>
              </div>
            </div>
          )}

          {currency === 'GBP' && details.sortCode && (
            <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-200/60">
              <div>
                <div className="text-[10px] text-slate-400">UK Sort Code</div>
                <div className="font-mono font-bold text-slate-900 text-xs">{details.sortCode}</div>
              </div>

              <div>
                <div className="text-[10px] text-slate-400">UK Faster Payments</div>
                <div className="font-semibold text-emerald-700 text-xs">Enabled (Instant)</div>
              </div>
            </div>
          )}

          {currency === 'EUR' && (
            <div className="pt-2 border-t border-slate-200/60">
              <div className="text-[10px] text-slate-400">European SEPA Zone</div>
              <div className="font-semibold text-emerald-700 text-xs">Supported across 36 SEPA countries</div>
            </div>
          )}

          <div className="pt-2 border-t border-slate-200/60 flex items-center justify-between text-slate-600">
            <div>
              <span className="text-[10px] text-slate-400">Payment Reference: </span>
              <span className="font-mono font-bold text-slate-900">{details.referenceCode}</span>
            </div>
            <button
              onClick={() => handleCopy(details.referenceCode, 'ref')}
              className="text-xs text-emerald-700 font-semibold hover:underline flex items-center gap-1 cursor-pointer"
            >
              {copiedField === 'ref' ? 'Copied' : 'Copy Reference'}
            </button>
          </div>
        </div>

        {/* Sandbox Mock Simulation Trigger */}
        <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-200/80 mb-4 flex items-center justify-between gap-3">
          <div>
            <div className="font-bold text-xs text-emerald-950 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-emerald-600" />
              Sandbox Testing Trigger
            </div>
            <p className="text-[11px] text-emerald-800 mt-0.5">
              Simulate an incoming direct deposit of {formatMoney(currency === 'NGN' ? 250000 : currency === 'USD' ? 500 : 250, currency)}.
            </p>
          </div>

          <button
            onClick={handleSimulateIncoming}
            disabled={isSimulating}
            className="px-3.5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-semibold shadow-xs transition-all flex-shrink-0 cursor-pointer disabled:opacity-50"
          >
            {isSimulating ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Simulate Deposit'}
          </button>
        </div>

        {simulationSuccess && (
          <div className="p-3 bg-emerald-600 text-white rounded-xl text-xs font-medium text-center animate-in fade-in mb-3">
            ✓ Simulated deposit received and settled into your {currency} ledger!
          </div>
        )}

        <div className="flex items-center justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
