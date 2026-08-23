import React, { useState } from 'react';
import { useFintech } from '../../context/FintechContext';
import { NIGERIAN_BANKS, MockBankProvider } from '../../lib/providers/mockProviders';
import {
  Building2,
  X,
  Loader2,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  Plus,
  Star,
} from 'lucide-react';

interface LinkBankModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const LinkBankModal: React.FC<LinkBankModalProps> = ({ isOpen, onClose }) => {
  const { linkedBanks, addLinkedBank } = useFintech();
  const [selectedBankCode, setSelectedBankCode] = useState('058'); // Default GTBank
  const [accountNumber, setAccountNumber] = useState('');
  const [resolvedAccountName, setResolvedAccountName] = useState('');
  const [isResolving, setIsResolving] = useState(false);
  const [isPrimary, setIsPrimary] = useState(linkedBanks.length === 0);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  if (!isOpen) return null;

  const bankProvider = new MockBankProvider();

  const handleResolveBank = async () => {
    if (accountNumber.length !== 10) {
      setError('Account number must be exactly 10 digits.');
      return;
    }
    setIsResolving(true);
    setError('');
    setSuccessMsg('');
    try {
      const res = await bankProvider.resolveAccount(accountNumber, selectedBankCode);
      if (res.isValid) {
        setResolvedAccountName(res.accountName);
      } else {
        setError('Could not verify account name with NIBSS. Check the details and try again.');
      }
    } catch (e: any) {
      setError(e.message || 'Account verification lookup failed.');
    } finally {
      setIsResolving(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!resolvedAccountName || accountNumber.length !== 10) {
      setError('Please verify the account name before linking.');
      return;
    }

    const bankObj = NIGERIAN_BANKS.find((b) => b.code === selectedBankCode) || NIGERIAN_BANKS[0];
    addLinkedBank({
      bankName: bankObj.name,
      bankCode: bankObj.code,
      accountNumber,
      accountName: resolvedAccountName,
      isPrimary: isPrimary || linkedBanks.length === 0,
      logoColor: bankObj.logoColor,
    });

    setSuccessMsg('Commercial bank linked successfully!');
    setTimeout(() => {
      onClose();
      setAccountNumber('');
      setResolvedAccountName('');
      setError('');
      setSuccessMsg('');
    }, 600);
  };

  return (
    <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in duration-150">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-7 shadow-2xl border border-slate-200 relative max-h-[90vh] overflow-y-auto">
        <button
          onClick={onClose}
          className="absolute right-5 top-5 p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-full transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-2.5 mb-5">
          <div className="w-9 h-9 rounded-xl bg-slate-900 text-white flex items-center justify-center font-bold text-xs shadow-xs">
            <Building2 className="w-4.5 h-4.5 text-emerald-400" />
          </div>
          <div>
            <h3 className="font-bold text-slate-950 text-base">Link Commercial Bank Account</h3>
            <p className="text-xs text-slate-500">Instant NIP verification for funding & payouts</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Select Financial Institution / Bank
            </label>
            <select
              value={selectedBankCode}
              onChange={(e) => {
                setSelectedBankCode(e.target.value);
                setResolvedAccountName('');
                setError('');
              }}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900 cursor-pointer"
            >
              {NIGERIAN_BANKS.map((b) => (
                <option key={b.code} value={b.code}>
                  {b.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              10-Digit NUBAN Account Number
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                maxLength={10}
                value={accountNumber}
                onChange={(e) => {
                  setAccountNumber(e.target.value.replace(/\D/g, ''));
                  setResolvedAccountName('');
                  setError('');
                }}
                placeholder="e.g. 0123456789"
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 font-mono tracking-wider focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900"
                autoFocus
              />
              <button
                type="button"
                onClick={handleResolveBank}
                disabled={isResolving || accountNumber.length !== 10}
                className="px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-xl cursor-pointer disabled:opacity-50 flex items-center gap-1.5 shadow-xs whitespace-nowrap transition-colors"
              >
                {isResolving ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Verifying...</span>
                  </>
                ) : (
                  <span>Verify Account</span>
                )}
              </button>
            </div>
            <p className="text-[11px] text-slate-400 mt-1">
              Direct enquiry to NIBSS central switch to validate account ownership.
            </p>
          </div>

          {resolvedAccountName && (
            <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-2xl text-xs text-emerald-950 space-y-1 animate-in fade-in">
              <div className="font-semibold text-emerald-800 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>NIBSS Name Verification Match</span>
              </div>
              <div className="font-bold text-slate-900 text-sm font-mono tracking-wide pt-0.5">
                {resolvedAccountName}
              </div>
              <div className="text-[11px] text-emerald-700">
                Authorized for instant credit and direct debit mandates.
              </div>
            </div>
          )}

          {error && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {successMsg && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Star className="w-4 h-4 text-amber-500" />
              <label htmlFor="primary-bank-toggle" className="text-xs text-slate-700 font-medium cursor-pointer">
                Set as Primary Settlement Account
              </label>
            </div>
            <input
              type="checkbox"
              id="primary-bank-toggle"
              checked={isPrimary}
              onChange={(e) => setIsPrimary(e.target.checked)}
              className="w-4 h-4 rounded text-slate-900 focus:ring-slate-900 border-slate-300 cursor-pointer"
            />
          </div>

          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-[11px] text-slate-500 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-600 flex-shrink-0" />
            <span>Bank account is bound directly to your KYC Tier profile for AML compliance.</span>
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!resolvedAccountName}
              className="px-5 py-2.5 bg-slate-950 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold shadow-sm transition-all cursor-pointer disabled:opacity-50 flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5 text-emerald-400" />
              <span>Link Account Now</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
