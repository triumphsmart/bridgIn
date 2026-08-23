import React, { useState } from 'react';
import { useFintech } from '../../context/FintechContext';
import {
  SupportedCurrency,
  Beneficiary,
  LedgerTransaction,
} from '../../types';
import { formatMoney } from '../../lib/utils';
import {
  X,
  ArrowRight,
  ShieldCheck,
  KeyRound,
  AlertCircle,
  CheckCircle2,
  Users,
  Building2,
  Lock,
  Loader2,
  AlertTriangle,
  Search,
  Plus,
  Trash2,
  Clock,
  UserCheck,
} from 'lucide-react';

interface SendMoneyModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialCurrency?: SupportedCurrency;
  onSuccess: (tx: LedgerTransaction) => void;
}

export const SendMoneyModal: React.FC<SendMoneyModalProps> = ({
  isOpen,
  onClose,
  initialCurrency = 'USD',
  onSuccess,
}) => {
  const {
    wallets,
    beneficiaries,
    addBeneficiary,
    deleteBeneficiary,
    sendMoney,
    user,
  } = useFintech();

  const [step, setStep] = useState<1 | 2 | 3 | 4 | 5>(1);
  const [currency, setCurrency] = useState<SupportedCurrency>(initialCurrency);
  const [recipientType, setRecipientType] = useState<'BENEFICIARY' | 'MANUAL'>('BENEFICIARY');
  const [selectedBeneficiaryId, setSelectedBeneficiaryId] = useState<string>('');
  
  // Beneficiary search & inline add
  const [beneficiarySearch, setBeneficiarySearch] = useState('');
  const [showAddBeneficiaryForm, setShowAddBeneficiaryForm] = useState(false);
  const [saveToBeneficiaries, setSaveToBeneficiaries] = useState(true);

  // Manual recipient fields
  const [manualName, setManualName] = useState('');
  const [manualAccount, setManualAccount] = useState('');
  const [manualBank, setManualBank] = useState('');
  const [isAddingBeneficiary, setIsAddingBeneficiary] = useState(false);

  const [amount, setAmount] = useState<string>('250.00');
  const [note, setNote] = useState('');
  const [pin, setPin] = useState('');
  const [pinError, setPinError] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [completedTx, setCompletedTx] = useState<LedgerTransaction | null>(null);

  if (!isOpen) return null;

  const wallet = wallets[currency];
  const numAmount = parseFloat(amount) || 0;
  const fee = currency === 'NGN' ? 25.0 : currency === 'USD' ? 1.5 : 1.0;
  const totalRequired = numAmount + fee;

  const filteredBeneficiaries = beneficiaries.filter((b) => {
    const matchesCurrency = b.currency === currency;
    const matchesSearch =
      b.name.toLowerCase().includes(beneficiarySearch.toLowerCase()) ||
      (b.bankName && b.bankName.toLowerCase().includes(beneficiarySearch.toLowerCase())) ||
      (b.accountNumber && b.accountNumber.includes(beneficiarySearch)) ||
      (b.email && b.email.toLowerCase().includes(beneficiarySearch.toLowerCase()));
    return matchesCurrency && matchesSearch;
  });

  const selectedBeneficiary = beneficiaries.find((b) => b.id === selectedBeneficiaryId);

  const recipientName =
    recipientType === 'BENEFICIARY' && selectedBeneficiary
      ? selectedBeneficiary.name
      : manualName;

  const destinationAccount =
    recipientType === 'BENEFICIARY' && selectedBeneficiary
      ? `${selectedBeneficiary.bankName || 'Bank'} (${selectedBeneficiary.accountNumber || selectedBeneficiary.email})`
      : `${manualBank || 'Direct'} (${manualAccount})`;

  const handleCreateAndSelectBeneficiary = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualName.trim() || !manualAccount.trim()) return;

    setIsAddingBeneficiary(true);
    try {
      const created = await addBeneficiary({
        name: manualName.trim(),
        currency,
        bankName: manualBank.trim() || (currency === 'NGN' ? 'Nigerian Commercial Bank' : 'Global Bank'),
        accountNumber: manualAccount.trim(),
        email: manualAccount.includes('@') ? manualAccount.trim() : undefined,
      });
      setSelectedBeneficiaryId(created.id);
      setRecipientType('BENEFICIARY');
      setShowAddBeneficiaryForm(false);
      setIsAddingBeneficiary(false);
      setStep(3);
    } catch (err) {
      setIsAddingBeneficiary(false);
    }
  };

  const handleAuthorizeTransfer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pin.length !== 4) {
      setPinError('Please enter your 4-digit PIN');
      return;
    }

    setIsProcessing(true);
    setPinError('');

    try {
      // If manual recipient and user opted to save to beneficiaries
      let usedBeneficiaryId = recipientType === 'BENEFICIARY' ? selectedBeneficiaryId : undefined;
      if (recipientType === 'MANUAL' && saveToBeneficiaries && manualName && manualAccount) {
        try {
          const saved = await addBeneficiary({
            name: manualName.trim(),
            currency,
            bankName: manualBank.trim() || (currency === 'NGN' ? 'Commercial Bank' : 'Wire Service'),
            accountNumber: manualAccount.trim(),
            email: manualAccount.includes('@') ? manualAccount.trim() : undefined,
          });
          usedBeneficiaryId = saved.id;
        } catch {
          // Continue transfer even if beneficiary save fails
        }
      }

      const res = await sendMoney({
        currency,
        amount: numAmount,
        recipientName,
        destinationAccount,
        beneficiaryId: usedBeneficiaryId,
        note,
        pin,
      });

      setCompletedTx(res.transaction);
      setIsProcessing(false);
      setStep(5); // Result screen
      onSuccess(res.transaction);
    } catch (err: any) {
      setIsProcessing(false);
      setPinError(err.message || 'Transfer failed. Check your balance and PIN.');
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in duration-150">
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-7 shadow-2xl border border-slate-200 relative max-h-[90vh] overflow-y-auto">
        <button
          onClick={onClose}
          className="absolute right-5 top-5 p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-full transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center gap-2.5 mb-6">
          <div className="w-8 h-8 rounded-xl bg-slate-900 text-white flex items-center justify-center font-bold text-xs">
            BI
          </div>
          <div>
            <h3 className="font-bold text-slate-950 text-base">Send Money Across Borders</h3>
            <p className="text-xs text-slate-500">Fast, double-entry ledger guaranteed payout</p>
          </div>
        </div>

        {/* Step Indicator */}
        {step < 5 && (
          <div className="flex items-center justify-between text-[11px] font-medium text-slate-400 mb-6 pb-2 border-b border-slate-100">
            <span className={step >= 1 ? 'text-slate-900 font-bold' : ''}>1. Currency</span>
            <span>•</span>
            <span className={step >= 2 ? 'text-slate-900 font-bold' : ''}>2. Beneficiary</span>
            <span>•</span>
            <span className={step >= 3 ? 'text-slate-900 font-bold' : ''}>3. Amount</span>
            <span>•</span>
            <span className={step >= 4 ? 'text-slate-900 font-bold' : ''}>4. PIN Auth</span>
          </div>
        )}

        {/* STEP 1: Choose Currency */}
        {step === 1 && (
          <div className="space-y-4">
            <label className="block text-xs font-bold text-slate-900 mb-1">
              Select Funding Currency Wallet
            </label>
            <div className="grid grid-cols-2 gap-3">
              {(['NGN', 'USD', 'GBP', 'EUR'] as SupportedCurrency[]).map((curr) => {
                const w = wallets[curr];
                return (
                  <button
                    key={curr}
                    type="button"
                    onClick={() => {
                      setCurrency(curr);
                      setStep(2);
                    }}
                    className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                      currency === curr
                        ? 'border-emerald-600 bg-emerald-50/50 shadow-xs'
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-bold text-xs text-slate-900">{curr}</span>
                      <span className="text-[10px] text-slate-400 font-mono">
                        {curr === 'NGN' ? '₦' : curr === 'USD' ? '$' : curr === 'GBP' ? '£' : '€'}
                      </span>
                    </div>
                    <div className="text-xs font-semibold text-slate-700">
                      {formatMoney(w.availableBalance, curr)}
                    </div>
                    <div className="text-[10px] text-slate-400 mt-0.5">Available Balance</div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* STEP 2: Choose Beneficiary / Recipient */}
        {step === 2 && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <label className="block text-xs font-bold text-slate-900">Select Beneficiary ({currency})</label>
                <p className="text-[11px] text-slate-500">Pick a saved contact or enter transfer details</p>
              </div>

              <div className="flex items-center bg-slate-100 p-0.5 rounded-xl border border-slate-200">
                <button
                  type="button"
                  onClick={() => {
                    setRecipientType('BENEFICIARY');
                    setShowAddBeneficiaryForm(false);
                  }}
                  className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all cursor-pointer ${
                    recipientType === 'BENEFICIARY' && !showAddBeneficiaryForm
                      ? 'bg-slate-900 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Users className="w-3 h-3" />
                  <span>Saved</span>
                  <span className="text-[9px] bg-slate-700/40 text-slate-200 px-1 rounded-full ml-0.5">
                    {beneficiaries.filter((b) => b.currency === currency).length}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setRecipientType('MANUAL');
                    setShowAddBeneficiaryForm(false);
                  }}
                  className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all cursor-pointer ${
                    recipientType === 'MANUAL'
                      ? 'bg-slate-900 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Plus className="w-3 h-3" />
                  <span>New Recipient</span>
                </button>
              </div>
            </div>

            {/* View: Saved Beneficiaries Directory */}
            {recipientType === 'BENEFICIARY' && !showAddBeneficiaryForm && (
              <div className="space-y-3">
                {/* Search Bar & Add Button */}
                <div className="flex items-center gap-2">
                  <div className="relative flex-1">
                    <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
                    <input
                      type="text"
                      value={beneficiarySearch}
                      onChange={(e) => setBeneficiarySearch(e.target.value)}
                      placeholder={`Search ${currency} saved beneficiaries...`}
                      className="w-full pl-8 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowAddBeneficiaryForm(true)}
                    className="flex items-center gap-1 px-3 py-2 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-xl text-xs font-semibold hover:bg-emerald-100 transition-colors cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add</span>
                  </button>
                </div>

                <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                  {filteredBeneficiaries.length === 0 ? (
                    <div className="p-6 text-center text-xs text-slate-400 border border-dashed border-slate-200 rounded-2xl space-y-2">
                      <Users className="w-6 h-6 text-slate-300 mx-auto" />
                      <p>No saved {currency} beneficiaries found.</p>
                      <button
                        type="button"
                        onClick={() => setShowAddBeneficiaryForm(true)}
                        className="text-xs font-semibold text-emerald-700 hover:underline inline-flex items-center gap-1"
                      >
                        <Plus className="w-3 h-3" /> Add your first {currency} beneficiary
                      </button>
                    </div>
                  ) : (
                    filteredBeneficiaries.map((b) => (
                      <div
                        key={b.id}
                        onClick={() => {
                          setSelectedBeneficiaryId(b.id);
                          setStep(3);
                        }}
                        className={`p-3 rounded-2xl border transition-all cursor-pointer flex items-center justify-between group ${
                          selectedBeneficiaryId === b.id
                            ? 'border-emerald-600 bg-emerald-50/50 ring-1 ring-emerald-600'
                            : 'border-slate-200 hover:bg-slate-50 hover:border-slate-300'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl bg-slate-900 text-white font-bold text-xs flex items-center justify-center shadow-xs">
                            {b.name.substring(0, 2).toUpperCase()}
                          </div>
                          <div>
                            <div className="font-bold text-xs text-slate-900 flex items-center gap-1.5">
                              <span>{b.name}</span>
                              {b.isCoolingOff && (
                                <span className="inline-flex items-center gap-0.5 text-[9px] bg-amber-50 text-amber-800 border border-amber-200 px-1.5 py-0.2 rounded font-medium">
                                  <Clock className="w-2.5 h-2.5" /> 24h Limit
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] text-slate-500 font-mono">
                              {b.bankName || 'Commercial Bank'} • {b.accountNumber || b.email}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              deleteBeneficiary(b.id);
                            }}
                            className="opacity-0 group-hover:opacity-100 p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all"
                            title="Delete beneficiary"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                          <div className="w-7 h-7 rounded-lg bg-slate-100 group-hover:bg-slate-900 group-hover:text-white flex items-center justify-center transition-colors">
                            <ArrowRight className="w-3.5 h-3.5" />
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {/* View: Inline Add New Beneficiary to Saved Directory */}
            {recipientType === 'BENEFICIARY' && showAddBeneficiaryForm && (
              <form onSubmit={handleCreateAndSelectBeneficiary} className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                  <div className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                    <Plus className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Add New {currency} Beneficiary</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowAddBeneficiaryForm(false)}
                    className="text-[11px] text-slate-500 hover:text-slate-800 cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-slate-700 mb-1">Beneficiary Full Name</label>
                  <input
                    type="text"
                    value={manualName}
                    onChange={(e) => setManualName(e.target.value)}
                    placeholder="e.g. Adebayo Bankole"
                    required
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-slate-700 mb-1">
                    {currency === 'NGN' ? 'Bank Name' : 'Bank / Routing Service'}
                  </label>
                  <input
                    type="text"
                    value={manualBank}
                    onChange={(e) => setManualBank(e.target.value)}
                    placeholder={currency === 'NGN' ? 'GTBank, Access Bank, Zenith' : 'Chase, Barclays, Wise'}
                    required
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-slate-700 mb-1">
                    {currency === 'NGN' ? '10-Digit Account Number' : 'Account / IBAN / Email'}
                  </label>
                  <input
                    type="text"
                    value={manualAccount}
                    onChange={(e) => setManualAccount(e.target.value)}
                    placeholder="Account number"
                    required
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900"
                  />
                </div>

                <div className="pt-2 flex justify-end">
                  <button
                    type="submit"
                    disabled={isAddingBeneficiary || !manualName || !manualAccount}
                    className="px-4 py-2 bg-slate-950 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    {isAddingBeneficiary ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <>
                        <UserCheck className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Save & Transfer</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}

            {/* View: Manual One-Time Transfer Recipient */}
            {recipientType === 'MANUAL' && (
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Recipient Full Name</label>
                  <input
                    type="text"
                    value={manualName}
                    onChange={(e) => setManualName(e.target.value)}
                    placeholder="e.g. Adebayo Bankole"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    {currency === 'NGN' ? 'Bank Name' : 'Bank / Routing Service'}
                  </label>
                  <input
                    type="text"
                    value={manualBank}
                    onChange={(e) => setManualBank(e.target.value)}
                    placeholder={currency === 'NGN' ? 'GTBank, Access Bank, etc.' : 'Chase, Barclays, Wise'}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    {currency === 'NGN' ? '10-Digit Account Number' : 'Account / IBAN / Email'}
                  </label>
                  <input
                    type="text"
                    value={manualAccount}
                    onChange={(e) => setManualAccount(e.target.value)}
                    placeholder="Account details"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900"
                  />
                </div>

                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="save-beneficiary-check"
                    checked={saveToBeneficiaries}
                    onChange={(e) => setSaveToBeneficiaries(e.target.checked)}
                    className="w-4 h-4 rounded text-slate-900 focus:ring-slate-900 border-slate-300 cursor-pointer"
                  />
                  <label htmlFor="save-beneficiary-check" className="text-xs text-slate-700 font-medium cursor-pointer">
                    Save to my Beneficiaries directory for future fast transfers
                  </label>
                </div>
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
              {recipientType === 'MANUAL' && (
                <button
                  type="button"
                  disabled={!manualName || !manualAccount}
                  onClick={() => setStep(3)}
                  className="px-5 py-2 bg-slate-950 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <span>Next: Amount</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        )}

        {/* STEP 3: Enter Amount & Review Fees */}
        {step === 3 && (
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-900 mb-1">Transfer Amount ({currency})</label>
              <div className="relative">
                <span className="absolute left-3.5 top-3 text-slate-400 font-bold">
                  {currency === 'NGN' ? '₦' : currency === 'USD' ? '$' : currency === 'GBP' ? '£' : '€'}
                </span>
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0.00"
                  className="w-full pl-9 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-xl font-bold font-mono text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900"
                  autoFocus
                />
              </div>
              <div className="flex items-center justify-between text-[11px] text-slate-500 mt-1.5">
                <span>Available: {formatMoney(wallet.availableBalance, currency)}</span>
                <span>Daily Cap Remaining: {formatMoney(wallet.dailyLimit - wallet.dailyUsed, currency)}</span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Payment Reference / Note</label>
              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="e.g. Freelance invoice #492"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900"
              />
            </div>

            {/* Quote Breakdown */}
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 text-xs space-y-2">
              <div className="flex justify-between text-slate-600">
                <span>Recipient</span>
                <span className="font-semibold text-slate-900">{recipientName}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Destination</span>
                <span className="font-mono text-[11px] text-slate-700 truncate max-w-[200px]">
                  {destinationAccount}
                </span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Network Processing Fee</span>
                <span className="font-mono text-slate-900">{formatMoney(fee, currency)}</span>
              </div>
              <div className="pt-2 border-t border-slate-200 flex justify-between font-bold text-slate-900 text-sm">
                <span>Total Debit Amount</span>
                <span className="text-emerald-700">{formatMoney(totalRequired, currency)}</span>
              </div>
            </div>

            {totalRequired > wallet.availableBalance && (
              <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>Insufficient balance. You need {formatMoney(totalRequired - wallet.availableBalance, currency)} more.</span>
              </div>
            )}

            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer"
              >
                Back
              </button>
              <button
                type="button"
                disabled={numAmount <= 0 || totalRequired > wallet.availableBalance}
                onClick={() => setStep(4)}
                className="px-6 py-2.5 bg-slate-950 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <span>Authorize with PIN</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 4: Transaction PIN Confirmation & Security */}
        {step === 4 && (
          <form onSubmit={handleAuthorizeTransfer} className="space-y-4">
            <div className="text-center py-2">
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-700 mx-auto flex items-center justify-center mb-2">
                <KeyRound className="w-6 h-6" />
              </div>
              <h4 className="font-bold text-slate-900 text-base">Enter 4-Digit Security PIN</h4>
              <p className="text-xs text-slate-500 mt-0.5">
                Confirm sending <span className="font-bold text-slate-900">{formatMoney(numAmount, currency)}</span> to{' '}
                <span className="font-bold text-slate-900">{recipientName}</span>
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

            {pinError && (
              <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs text-center font-medium">
                {pinError}
              </div>
            )}

            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-[11px] text-slate-500 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600 flex-shrink-0" />
              <span>Double-entry ledger invariant verified. Idempotent transfer execution.</span>
            </div>

            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                onClick={() => setStep(3)}
                className="px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer"
              >
                Back
              </button>
              <button
                type="submit"
                disabled={isProcessing || pin.length !== 4}
                className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer shadow-md disabled:opacity-50"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Executing Ledger Settlement...</span>
                  </>
                ) : (
                  <>
                    <Lock className="w-3.5 h-3.5" />
                    <span>Confirm & Send Now</span>
                  </>
                )}
              </button>
            </div>
          </form>
        )}

        {/* STEP 5: Success Receipt & Double-Entry Summary */}
        {step === 5 && completedTx && (
          <div className="text-center py-4 space-y-4 animate-in fade-in">
            <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-700 mx-auto flex items-center justify-center shadow-xs">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <div>
              <h3 className="text-xl font-bold text-slate-900">
                {completedTx.status === 'REVIEW' ? 'Transfer Under Review' : 'Transfer Sent Successfully'}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                {completedTx.status === 'REVIEW'
                  ? 'Flagged for standard compliance review due to elevated risk.'
                  : 'Funds have been debited and settled via interbank clearing.'}
              </p>
            </div>

            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 text-left text-xs space-y-2 font-mono">
              <div className="flex justify-between text-slate-600">
                <span>Transaction Ref:</span>
                <span className="font-bold text-slate-900">{completedTx.reference}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Amount Sent:</span>
                <span className="font-bold text-emerald-700">{formatMoney(completedTx.amount, completedTx.currency)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Recipient:</span>
                <span className="text-slate-900">{completedTx.destinationAccount}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Ledger Entries:</span>
                <span className="text-slate-900">{completedTx.entries.length} Balanced Entries</span>
              </div>
            </div>

            <button
              onClick={onClose}
              className="w-full py-3 bg-slate-950 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold shadow-sm transition-all cursor-pointer"
            >
              Done & Return to Dashboard
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

