import React, { useState } from 'react';
import { useFintech } from '../../context/FintechContext';
import {
  CheckCircle2,
  ShieldCheck,
  Building2,
  Lock,
  ArrowRight,
  Sparkles,
  KeyRound,
  FileCheck,
  User,
  Phone,
  MapPin,
  Calendar,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import { NIGERIAN_BANKS, MockBankProvider, MockKYCProvider } from '../../lib/providers/mockProviders';
import { validatePinComplexity } from '../../lib/security/pinAuth';

interface OnboardingFlowProps {
  onComplete: () => void;
  onCancel: () => void;
}

export const OnboardingFlow: React.FC<OnboardingFlowProps> = ({ onComplete, onCancel }) => {
  const { completeOnboarding } = useFintech();
  const [currentStep, setCurrentStep] = useState<1 | 2 | 3 | 4 | 5>(1);

  // Step 1: Personal Info
  const [firstName, setFirstName] = useState('Joel');
  const [lastName, setLastName] = useState('Victory');
  const [phone, setPhone] = useState('+234 812 345 6789');
  const [dob, setDob] = useState('1996-04-14');
  const [address, setAddress] = useState('14 Adeola Odeku St, Victoria Island, Lagos');

  // Step 2: KYC Identity
  const [bvn, setBvn] = useState('22345678901');
  const [nin, setNin] = useState('10987654321');
  const [idType, setIdType] = useState('NIN_SLIP');
  const [kycStatus, setKycStatus] = useState<'IDLE' | 'VERIFYING' | 'VERIFIED' | 'FAILED'>('IDLE');
  const [kycError, setKycError] = useState('');

  // Step 3: Bank Linking
  const [selectedBankCode, setSelectedBankCode] = useState('058'); // GTBank
  const [accountNumber, setAccountNumber] = useState('0123454521');
  const [resolvedAccountName, setResolvedAccountName] = useState('');
  const [isResolvingBank, setIsResolvingBank] = useState(false);
  const [bankError, setBankError] = useState('');

  // Step 4: Security PIN
  const [pin, setPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [pinError, setPinError] = useState('');

  // Step 5: Provisioning
  const [isProvisioning, setIsProvisioning] = useState(false);

  const bankProvider = new MockBankProvider();
  const kycProvider = new MockKYCProvider();

  // Step 2 Handler: Verify KYC
  const handleVerifyKyc = async (e: React.FormEvent) => {
    e.preventDefault();
    setKycStatus('VERIFYING');
    setKycError('');
    try {
      const bvnRes = await kycProvider.verifyBVN(bvn, firstName, lastName, dob);
      if (!bvnRes.verified) {
        setKycStatus('FAILED');
        setKycError(bvnRes.error || 'BVN validation failed. Please verify your details.');
        return;
      }
      const ninRes = await kycProvider.verifyNIN(nin);
      if (!ninRes.verified) {
        setKycStatus('FAILED');
        setKycError('Invalid NIN format. NIN must be 11 digits.');
        return;
      }
      setKycStatus('VERIFIED');
      setTimeout(() => setCurrentStep(3), 600);
    } catch (err: any) {
      setKycStatus('FAILED');
      setKycError(err.message || 'KYC verification service temporarily unavailable.');
    }
  };

  // Step 3 Handler: Resolve Bank Account
  const handleResolveBank = async () => {
    if (accountNumber.length !== 10) {
      setBankError('Account number must be exactly 10 digits.');
      return;
    }
    setIsResolvingBank(true);
    setBankError('');
    try {
      const res = await bankProvider.resolveAccount(accountNumber, selectedBankCode);
      if (res.isValid) {
        setResolvedAccountName(res.accountName);
      } else {
        setBankError('Could not verify account name. Check account number and bank.');
      }
    } catch (e: any) {
      setBankError(e.message || 'NIBSS verification failed.');
    } finally {
      setIsResolvingBank(false);
    }
  };

  // Step 4 Handler: Validate PIN
  const handleSetPin = (e: React.FormEvent) => {
    e.preventDefault();
    const val = validatePinComplexity(pin);
    if (!val.valid) {
      setPinError(val.error || 'Invalid PIN');
      return;
    }
    if (pin !== confirmPin) {
      setPinError('PINs do not match. Please re-enter.');
      return;
    }
    setPinError('');
    setCurrentStep(5);
    triggerAutoProvisioning();
  };

  // Step 5: Provision Wallets
  const triggerAutoProvisioning = async () => {
    setIsProvisioning(true);
    const bank = NIGERIAN_BANKS.find((b) => b.code === selectedBankCode) || NIGERIAN_BANKS[0];

    await completeOnboarding({
      firstName,
      lastName,
      phone,
      dob,
      address,
      bvn,
      nin,
      pin,
      bank: {
        bankName: bank.name,
        bankCode: bank.code,
        accountNumber,
        accountName: resolvedAccountName || 'JOEL VICTORY OLUWASEUN',
      },
    });

    setTimeout(() => {
      setIsProvisioning(false);
      onComplete();
    }, 1200);
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-slate-50">
      <div className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-8 shadow-xl border border-slate-200">
        {/* Step Progress Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 mb-2">
            <span>Step {currentStep} of 5</span>
            <span className="font-semibold text-slate-900">
              {currentStep === 1 && 'Personal Information'}
              {currentStep === 2 && 'Identity Verification (KYC)'}
              {currentStep === 3 && 'Link Nigerian Bank'}
              {currentStep === 4 && 'Transaction PIN Security'}
              {currentStep === 5 && 'Provisioning Multi-Currency Wallets'}
            </span>
          </div>
          <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
            <div
              className="bg-emerald-600 h-full transition-all duration-300 rounded-full"
              style={{ width: `${(currentStep / 5) * 100}%` }}
            ></div>
          </div>
        </div>

        {/* STEP 1: Personal Details */}
        {currentStep === 1 && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setCurrentStep(2);
            }}
            className="space-y-4"
          >
            <div>
              <h3 className="text-xl font-bold text-slate-900">Let's get you set up</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Provide your legal personal information matching your bank records.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">First Name</label>
                <input
                  type="text"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  required
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Last Name</label>
                <input
                  type="text"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  required
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Date of Birth</label>
              <div className="relative">
                <Calendar className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="date"
                  value={dob}
                  onChange={(e) => setDob(e.target.value)}
                  required
                  className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Phone Number</label>
              <div className="relative">
                <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required
                  className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Residential Address</label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  required
                  className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900"
                />
              </div>
            </div>

            <div className="flex items-center justify-between pt-4">
              <button
                type="button"
                onClick={onCancel}
                className="px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-xl"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-6 py-2.5 bg-slate-950 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer shadow-sm"
              >
                <span>Continue to KYC</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </form>
        )}

        {/* STEP 2: Identity & KYC Verification */}
        {currentStep === 2 && (
          <form onSubmit={handleVerifyKyc} className="space-y-4">
            <div>
              <h3 className="text-xl font-bold text-slate-900">Identity & KYC Verification</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Required by CBN regulations to unlock multi-currency transfers & limit upgrades.
              </p>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Bank Verification Number (BVN)
              </label>
              <input
                type="text"
                maxLength={11}
                value={bvn}
                onChange={(e) => setBvn(e.target.value.replace(/\D/g, ''))}
                placeholder="22345678901"
                required
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 font-mono focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900"
              />
              <p className="text-[11px] text-slate-400 mt-1">Dial *565*0# on your registered line to check your BVN.</p>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                National Identity Number (NIN)
              </label>
              <input
                type="text"
                maxLength={11}
                value={nin}
                onChange={(e) => setNin(e.target.value.replace(/\D/g, ''))}
                placeholder="10987654321"
                required
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 font-mono focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Government ID Type</label>
              <select
                value={idType}
                onChange={(e) => setIdType(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900"
              >
                <option value="NIN_SLIP">Digital NIN Slip / NIMC Card</option>
                <option value="INTL_PASSPORT">Nigerian International Passport</option>
                <option value="DRIVERS_LICENSE">FRSC Driver's License</option>
                <option value="VOTERS_CARD">INEC Voter's Card</option>
              </select>
            </div>

            {kycError && (
              <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{kycError}</span>
              </div>
            )}

            {kycStatus === 'VERIFIED' && (
              <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 flex-shrink-0 text-emerald-600" />
                <span>BVN & NIN Verified. Upgraded to KYC Tier 2.</span>
              </div>
            )}

            <div className="flex items-center justify-between pt-4">
              <button
                type="button"
                onClick={() => setCurrentStep(1)}
                className="px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-xl"
              >
                Back
              </button>
              <button
                type="submit"
                disabled={kycStatus === 'VERIFYING' || bvn.length !== 11 || nin.length !== 11}
                className="px-6 py-2.5 bg-slate-950 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer shadow-sm disabled:opacity-50"
              >
                {kycStatus === 'VERIFYING' ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Verifying NIBSS Data...</span>
                  </>
                ) : (
                  <>
                    <span>Verify & Continue</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </>
                )}
              </button>
            </div>
          </form>
        )}

        {/* STEP 3: Link Nigerian Bank Account */}
        {currentStep === 3 && (
          <div className="space-y-4">
            <div>
              <h3 className="text-xl font-bold text-slate-900">Link your Nigerian Bank</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Connect your commercial bank account for instant funding and withdrawals.
              </p>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Select Bank</label>
              <select
                value={selectedBankCode}
                onChange={(e) => {
                  setSelectedBankCode(e.target.value);
                  setResolvedAccountName('');
                }}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900"
              >
                {NIGERIAN_BANKS.map((b) => (
                  <option key={b.code} value={b.code}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">10-Digit Account Number</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  maxLength={10}
                  value={accountNumber}
                  onChange={(e) => {
                    setAccountNumber(e.target.value.replace(/\D/g, ''));
                    setResolvedAccountName('');
                  }}
                  placeholder="0123454521"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 font-mono focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900"
                />
                <button
                  type="button"
                  onClick={handleResolveBank}
                  disabled={isResolvingBank || accountNumber.length !== 10}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold rounded-xl transition-colors disabled:opacity-50 cursor-pointer"
                >
                  {isResolvingBank ? 'Checking...' : 'Resolve'}
                </button>
              </div>
            </div>

            {resolvedAccountName && (
              <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-900 space-y-1">
                <div className="font-semibold text-emerald-800 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  Account Resolved via NIBSS NIP
                </div>
                <div className="font-mono text-[13px] font-bold">{resolvedAccountName}</div>
              </div>
            )}

            {bankError && (
              <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{bankError}</span>
              </div>
            )}

            <div className="flex items-center justify-between pt-4">
              <button
                type="button"
                onClick={() => setCurrentStep(2)}
                className="px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-xl"
              >
                Back
              </button>
              <button
                type="button"
                onClick={() => setCurrentStep(4)}
                className="px-6 py-2.5 bg-slate-950 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer shadow-sm"
              >
                <span>Continue to Security PIN</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 4: Transaction PIN Security */}
        {currentStep === 4 && (
          <form onSubmit={handleSetPin} className="space-y-4">
            <div>
              <h3 className="text-xl font-bold text-slate-900">Set Transaction PIN</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                This 4-digit PIN is required to authorize all transfers, conversions, and withdrawals.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Enter 4-Digit PIN</label>
                <input
                  type="password"
                  maxLength={4}
                  value={pin}
                  onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
                  placeholder="••••"
                  className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-center text-lg font-mono tracking-widest text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Confirm 4-Digit PIN</label>
                <input
                  type="password"
                  maxLength={4}
                  value={confirmPin}
                  onChange={(e) => setConfirmPin(e.target.value.replace(/\D/g, ''))}
                  placeholder="••••"
                  className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-center text-lg font-mono tracking-widest text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900"
                />
              </div>
            </div>

            {pinError && (
              <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{pinError}</span>
              </div>
            )}

            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-[11px] text-slate-500 space-y-1">
              <span className="font-semibold text-slate-700">Security Guidelines:</span>
              <p>• Avoid repetitive digits like 0000 or sequential patterns like 1234.</p>
              <p>• Your PIN is hashed securely on the server using cryptographic salts.</p>
            </div>

            <div className="flex items-center justify-between pt-4">
              <button
                type="button"
                onClick={() => setCurrentStep(3)}
                className="px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-xl"
              >
                Back
              </button>
              <button
                type="submit"
                disabled={pin.length !== 4 || confirmPin.length !== 4}
                className="px-6 py-2.5 bg-slate-950 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer shadow-sm disabled:opacity-50"
              >
                <span>Finalize & Create Wallets</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </form>
        )}

        {/* STEP 5: Automated Multi-Currency Wallet Provisioning */}
        {currentStep === 5 && (
          <div className="text-center py-8 space-y-6">
            <div className="w-16 h-16 rounded-3xl bg-emerald-100 text-emerald-800 mx-auto flex items-center justify-center animate-bounce">
              <Sparkles className="w-8 h-8" />
            </div>

            <div>
              <h3 className="text-2xl font-bold text-slate-900">Provisioning Your Global Accounts</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1">
                Setting up NGN, USD, GBP, and EUR ledgers with virtual receiving routing numbers...
              </p>
            </div>

            <div className="space-y-2 max-w-xs mx-auto text-left text-xs font-mono text-slate-600 bg-slate-50 p-4 rounded-2xl border border-slate-200">
              <div className="flex items-center gap-2 text-emerald-700">
                <CheckCircle2 className="w-4 h-4" /> NGN Ledger Created (₦0.00)
              </div>
              <div className="flex items-center gap-2 text-emerald-700">
                <CheckCircle2 className="w-4 h-4" /> USD Virtual Account (ACH Ready)
              </div>
              <div className="flex items-center gap-2 text-emerald-700">
                <CheckCircle2 className="w-4 h-4" /> GBP UK Faster Payments Active
              </div>
              <div className="flex items-center gap-2 text-emerald-700">
                <CheckCircle2 className="w-4 h-4" /> EUR SEPA IBAN Provisioned
              </div>
            </div>

            <div className="pt-2">
              <Loader2 className="w-5 h-5 text-emerald-700 animate-spin mx-auto" />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
