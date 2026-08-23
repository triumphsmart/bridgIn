import React, { useState } from 'react';
import { useFintech } from '../../context/FintechContext';
import { ShieldAlert, Unlock, AlertTriangle, KeyRound } from 'lucide-react';

export const FreezeBanner: React.FC = () => {
  const { user, unfreezeWallet } = useFintech();
  const [showUnfreezeModal, setShowUnfreezeModal] = useState(false);
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!user?.isWalletFrozen) return null;

  const handleUnfreeze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pin.length !== 4) {
      setError('Please enter your 4-digit PIN');
      return;
    }
    setIsSubmitting(true);
    setError('');
    try {
      const ok = await unfreezeWallet(pin);
      if (ok) {
        setShowUnfreezeModal(false);
        setPin('');
      } else {
        setError('Incorrect PIN. Please try again.');
      }
    } catch (err: any) {
      setError(err.message || 'Failed to unfreeze wallet');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <div id="freeze-warning-banner" className="bg-amber-600 text-white px-4 py-3 shadow-md">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-sm">
          <div className="flex items-center gap-2.5">
            <ShieldAlert className="w-5 h-5 flex-shrink-0 animate-pulse text-amber-200" />
            <div>
              <span className="font-semibold">Emergency Lock Active:</span> Wallet is currently frozen.{' '}
              {user.freezeReason && <span className="opacity-90">({user.freezeReason})</span>}{' '}
              All outbound transfers, conversions, and bank linking are blocked.
            </div>
          </div>
          <button
            id="btn-open-unfreeze-modal"
            onClick={() => setShowUnfreezeModal(true)}
            className="flex-shrink-0 bg-white text-amber-900 font-medium px-4 py-1.5 rounded-lg hover:bg-amber-50 transition-colors flex items-center gap-1.5 text-xs shadow-sm cursor-pointer"
          >
            <Unlock className="w-3.5 h-3.5" />
            Unfreeze Wallet
          </button>
        </div>
      </div>

      {showUnfreezeModal && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-100 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center gap-3 mb-4 text-amber-600">
              <div className="p-3 bg-amber-50 rounded-xl">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-semibold text-slate-900 text-lg">Unfreeze Account</h3>
                <p className="text-xs text-slate-500">Authorize with your secure transaction PIN</p>
              </div>
            </div>

            <p className="text-sm text-slate-600 mb-5 leading-relaxed">
              Unfreezing will restore immediate access to send money, convert currencies, and initiate bank transfers.
            </p>

            <form onSubmit={handleUnfreeze} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  Enter 4-Digit Transaction PIN
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
                  <input
                    id="input-unfreeze-pin"
                    type="password"
                    maxLength={4}
                    value={pin}
                    onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
                    placeholder="••••"
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-center text-lg tracking-widest font-mono text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent transition-all"
                    autoFocus
                  />
                </div>
                {error && <p className="text-xs text-rose-600 mt-1.5 font-medium">{error}</p>}
                <p className="text-[11px] text-slate-400 mt-1">Default demo PIN is <span className="font-mono font-medium text-slate-600">7294</span></p>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setShowUnfreezeModal(false)}
                  className="px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting || pin.length !== 4}
                  className="px-5 py-2 text-xs font-medium bg-amber-600 hover:bg-amber-700 text-white rounded-xl shadow-sm transition-all disabled:opacity-50 flex items-center gap-1.5 cursor-pointer"
                >
                  {isSubmitting ? 'Verifying...' : 'Authorize & Unfreeze'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};
