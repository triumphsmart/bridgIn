import React, { useState } from 'react';
import { useFintech } from '../../context/FintechContext';
import {
  ShieldCheck,
  Lock,
  Smartphone,
  AlertTriangle,
  KeyRound,
  FileCheck,
  CheckCircle2,
  Trash2,
  LogOut,
  History,
  Eye,
  EyeOff,
} from 'lucide-react';
import { formatDate } from '../../lib/utils';
import { validatePinComplexity } from '../../lib/security/pinAuth';

export const SecurityView: React.FC = () => {
  const {
    user,
    isAccountFrozen,
    emergencyFreezeAccount,
    unfreezeAccount,
    sessions,
    terminateSession,
    auditLogs,
    updateUserPin,
  } = useFintech();

  // Change PIN State
  const [isChangingPin, setIsChangingPin] = useState(false);
  const [currentPin, setCurrentPin] = useState('');
  const [newPin, setNewPin] = useState('');
  const [confirmNewPin, setConfirmNewPin] = useState('');
  const [pinChangeError, setPinChangeError] = useState('');
  const [pinChangeSuccess, setPinChangeSuccess] = useState(false);

  // Unfreeze State
  const [isUnfreezing, setIsUnfreezing] = useState(false);
  const [unfreezePin, setUnfreezePin] = useState('');
  const [unfreezeError, setUnfreezeError] = useState('');

  const handleChangePinSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPinChangeError('');

    const val = validatePinComplexity(newPin);
    if (!val.valid) {
      setPinChangeError(val.error || 'Invalid PIN format');
      return;
    }
    if (newPin !== confirmNewPin) {
      setPinChangeError('New PINs do not match');
      return;
    }

    try {
      await updateUserPin(currentPin, newPin);
      setPinChangeSuccess(true);
      setCurrentPin('');
      setNewPin('');
      setConfirmNewPin('');
      setTimeout(() => {
        setIsChangingPin(false);
        setPinChangeSuccess(false);
      }, 2000);
    } catch (err: any) {
      setPinChangeError(err.message || 'Could not update PIN');
    }
  };

  const handleConfirmUnfreeze = async (e: React.FormEvent) => {
    e.preventDefault();
    setUnfreezeError('');
    try {
      await unfreezeAccount(unfreezePin);
      setIsUnfreezing(false);
      setUnfreezePin('');
    } catch (e: any) {
      setUnfreezeError(e.message || 'Incorrect PIN entered.');
    }
  };

  return (
    <div className="space-y-8 pb-16">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-950">
          Security & Compliance Hub
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Zero-trust device sessions, cryptographic PIN auth, and KYC verification status.
        </p>
      </div>

      {/* Grid of Security Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left 6 cols: KYC & PIN Management */}
        <div className="lg:col-span-6 space-y-6">
          {/* KYC Tier Status Card */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-base">KYC Tier 2 Verification</h3>
                  <p className="text-xs text-slate-500">NIBSS BVN & NIMC NIN Verified</p>
                </div>
              </div>

              <span className="text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 px-2.5 py-1 rounded-full">
                Verified
              </span>
            </div>

            <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200/80 text-xs space-y-2 font-mono">
              <div className="flex justify-between text-slate-600">
                <span>Account Holder:</span>
                <span className="font-bold text-slate-900 font-sans">{user?.firstName} {user?.lastName}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>BVN:</span>
                <span className="text-slate-900">2234 •••• 901</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>NIN:</span>
                <span className="text-slate-900">1098 •••• 321</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Address:</span>
                <span className="font-sans text-slate-700">{user?.address || 'Victoria Island, Lagos'}</span>
              </div>
            </div>
          </div>

          {/* Transaction PIN Management */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-slate-100 text-slate-800 flex items-center justify-center font-bold">
                  <KeyRound className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-base">Transaction PIN</h3>
                  <p className="text-xs text-slate-500">Salted SHA-256 with 3-attempt lockout defense</p>
                </div>
              </div>

              <button
                onClick={() => setIsChangingPin(!isChangingPin)}
                className="px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-semibold transition-colors cursor-pointer"
              >
                {isChangingPin ? 'Cancel' : 'Change PIN'}
              </button>
            </div>

            {isChangingPin && (
              <form onSubmit={handleChangePinSubmit} className="pt-2 border-t border-slate-100 space-y-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Current 4-Digit PIN</label>
                  <input
                    type="password"
                    maxLength={4}
                    value={currentPin}
                    onChange={(e) => setCurrentPin(e.target.value.replace(/\D/g, ''))}
                    placeholder="••••"
                    required
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-center font-mono tracking-widest text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">New 4-Digit PIN</label>
                    <input
                      type="password"
                      maxLength={4}
                      value={newPin}
                      onChange={(e) => setNewPin(e.target.value.replace(/\D/g, ''))}
                      placeholder="••••"
                      required
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-center font-mono tracking-widest text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Confirm New PIN</label>
                    <input
                      type="password"
                      maxLength={4}
                      value={confirmNewPin}
                      onChange={(e) => setConfirmNewPin(e.target.value.replace(/\D/g, ''))}
                      placeholder="••••"
                      required
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-center font-mono tracking-widest text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900"
                    />
                  </div>
                </div>

                {pinChangeError && (
                  <div className="p-2.5 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs">
                    {pinChangeError}
                  </div>
                )}

                {pinChangeSuccess && (
                  <div className="p-2.5 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-medium">
                    ✓ Transaction PIN updated securely.
                  </div>
                )}

                <button
                  type="submit"
                  disabled={newPin.length !== 4 || confirmNewPin.length !== 4}
                  className="w-full py-2.5 bg-slate-950 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold shadow-xs transition-all cursor-pointer disabled:opacity-50"
                >
                  Save New Security PIN
                </button>
              </form>
            )}
          </div>

          {/* Emergency Killswitch */}
          <div className="bg-rose-50/70 rounded-3xl p-6 border border-rose-200/80 shadow-xs space-y-4">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-rose-100 text-rose-700 flex items-center justify-center font-bold flex-shrink-0">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-rose-950 text-base">Emergency Account Freeze</h3>
                  <p className="text-xs text-rose-700 mt-0.5">
                    Instantly block all outward transfers and card authorizations in case of suspected compromise.
                  </p>
                </div>
              </div>

              {isAccountFrozen ? (
                <button
                  onClick={() => setIsUnfreezing(true)}
                  className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-bold shadow-xs transition-all cursor-pointer flex-shrink-0"
                >
                  Unfreeze
                </button>
              ) : (
                <button
                  onClick={() => emergencyFreezeAccount('User initiated manual emergency freeze via security console')}
                  className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold shadow-xs transition-all cursor-pointer flex-shrink-0"
                >
                  Freeze Now
                </button>
              )}
            </div>

            {isUnfreezing && (
              <form onSubmit={handleConfirmUnfreeze} className="p-4 bg-white rounded-2xl border border-rose-200 space-y-3">
                <h4 className="font-bold text-xs text-slate-900">Authorize Unfreeze with PIN</h4>
                <input
                  type="password"
                  maxLength={4}
                  value={unfreezePin}
                  onChange={(e) => setUnfreezePin(e.target.value.replace(/\D/g, ''))}
                  placeholder="Enter 4-digit PIN"
                  required
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono text-center tracking-widest text-slate-900 focus:outline-none"
                />
                {unfreezeError && (
                  <div className="text-xs text-rose-600 font-medium">{unfreezeError}</div>
                )}
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setIsUnfreezing(false)}
                    className="px-3 py-1.5 text-xs text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-lg cursor-pointer shadow-xs"
                  >
                    Confirm Unfreeze
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>

        {/* Right 6 cols: Active Device Sessions & Audit Log */}
        <div className="lg:col-span-6 space-y-6">
          {/* Active Sessions */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                <Smartphone className="w-4.5 h-4.5 text-slate-700" />
                Active Device Sessions ({sessions.length})
              </h3>
            </div>

            <div className="space-y-3">
              {sessions.map((s) => (
                <div
                  key={s.id}
                  className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200/80 flex items-center justify-between"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-xl bg-slate-200 text-slate-800 flex items-center justify-center">
                      <Smartphone className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                        <span>{s.deviceName}</span>
                        {s.isCurrent && (
                          <span className="text-[9px] bg-emerald-100 text-emerald-800 px-1.5 py-0.2 rounded font-medium">
                            Current Device
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-slate-500 font-mono">
                        {s.ipAddress} • {s.location}
                      </div>
                    </div>
                  </div>

                  {!s.isCurrent && (
                    <button
                      onClick={() => terminateSession(s.id)}
                      className="text-slate-400 hover:text-rose-600 p-1.5 rounded-lg hover:bg-rose-50 transition-colors cursor-pointer"
                      title="Terminate session"
                    >
                      <LogOut className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Security Audit Log */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-4">
            <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
              <History className="w-4.5 h-4.5 text-slate-700" />
              Security Audit Event Log
            </h3>

            <div className="divide-y divide-slate-100 max-h-64 overflow-y-auto pr-1 text-xs">
              {auditLogs.slice(0, 8).map((log) => (
                <div key={log.id} className="py-2.5 flex items-start justify-between gap-3">
                  <div>
                    <div className="font-bold text-slate-900 text-xs">{log.action}</div>
                    <div className="text-[11px] text-slate-500">{log.details}</div>
                  </div>
                  <span className="text-[10px] text-slate-400 font-mono flex-shrink-0">
                    {formatDate(log.timestamp).split(',')[1]}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
