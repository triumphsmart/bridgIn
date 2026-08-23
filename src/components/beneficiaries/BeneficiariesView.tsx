import React, { useState } from 'react';
import { useFintech } from '../../context/FintechContext';
import { Beneficiary, SupportedCurrency } from '../../types';
import { NIGERIAN_BANKS, MockBankProvider } from '../../lib/providers/mockProviders';
import {
  Users,
  Plus,
  Trash2,
  Clock,
  ShieldCheck,
  Building2,
  Search,
  CheckCircle2,
  X,
  AlertCircle,
  Loader2,
} from 'lucide-react';

export const BeneficiariesView: React.FC = () => {
  const { beneficiaries, addBeneficiary, removeBeneficiary } = useFintech();
  const [selectedCurrency, setSelectedCurrency] = useState<string>('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // Add Beneficiary Form state
  const [formCurrency, setFormCurrency] = useState<SupportedCurrency>('USD');
  const [name, setName] = useState('');
  const [bankName, setBankName] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [routingNumber, setRoutingNumber] = useState('');
  const [email, setEmail] = useState('');
  const [selectedBankCode, setSelectedBankCode] = useState('058');
  const [isResolving, setIsResolving] = useState(false);
  const [resolveError, setResolveError] = useState('');

  const bankProvider = new MockBankProvider();

  const filtered = beneficiaries.filter((b) => {
    const matchesCurrency = selectedCurrency === 'ALL' || b.currency === selectedCurrency;
    const matchesSearch =
      b.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (b.bankName && b.bankName.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (b.accountNumber && b.accountNumber.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (b.email && b.email.toLowerCase().includes(searchTerm.toLowerCase()));
    return matchesCurrency && matchesSearch;
  });

  const handleResolveNip = async () => {
    if (accountNumber.length !== 10) {
      setResolveError('Account number must be 10 digits.');
      return;
    }
    setIsResolving(true);
    setResolveError('');
    try {
      const res = await bankProvider.resolveAccount(accountNumber, selectedBankCode);
      if (res.isValid) {
        setName(res.accountName);
        const bankObj = NIGERIAN_BANKS.find((b) => b.code === selectedBankCode);
        setBankName(bankObj?.name || 'Commercial Bank');
      } else {
        setResolveError('Could not verify account.');
      }
    } catch (e: any) {
      setResolveError(e.message || 'NIBSS resolution failed.');
    } finally {
      setIsResolving(false);
    }
  };

  const handleSaveBeneficiary = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name) return;

    addBeneficiary({
      name,
      currency: formCurrency,
      bankName: formCurrency === 'NGN' ? bankName || 'Guaranty Trust Bank' : bankName,
      accountNumber,
      routingNumber: formCurrency === 'USD' ? routingNumber : undefined,
      email,
      isCoolingOff: true,
      coolingOffUntil: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
    });

    setIsAddModalOpen(false);
    // Reset
    setName('');
    setAccountNumber('');
    setBankName('');
    setRoutingNumber('');
    setEmail('');
  };

  return (
    <div className="space-y-6 pb-16">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-950">
            Beneficiaries Directory
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Saved multi-currency recipients with 24-hour security cooling-off protection.
          </p>
        </div>

        <button
          onClick={() => setIsAddModalOpen(true)}
          className="px-5 py-2.5 bg-slate-950 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer self-start sm:self-center shadow-sm"
        >
          <Plus className="w-4 h-4" />
          <span>Add Beneficiary</span>
        </button>
      </div>

      {/* 24-Hour Cooling Off Explainer Banner */}
      <div className="p-4 bg-amber-50 rounded-2xl border border-amber-200 text-xs text-amber-900 flex items-center gap-3">
        <Clock className="w-5 h-5 text-amber-700 flex-shrink-0" />
        <div>
          <span className="font-bold text-amber-950">24-Hour Anti-Takeover Cooling-Off Rule:</span>{' '}
          Newly added recipients operate under safe lower limits for the first 24 hours to safeguard your funds against unauthorized sweeps.
        </div>
      </div>

      {/* Toolbar & Filters */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl w-full sm:w-auto text-xs font-semibold">
          {['ALL', 'NGN', 'USD', 'GBP', 'EUR'].map((c) => (
            <button
              key={c}
              onClick={() => setSelectedCurrency(c)}
              className={`flex-1 sm:flex-none px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                selectedCurrency === c
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-2.5" />
          <input
            type="text"
            placeholder="Search by name, bank, account..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900"
          />
        </div>
      </div>

      {/* Beneficiaries Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((b) => (
          <div
            key={b.id}
            className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-4 hover:border-slate-300 transition-all flex flex-col justify-between"
          >
            <div className="space-y-2.5">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-slate-900 text-white font-bold text-xs flex items-center justify-center">
                    {b.name.substring(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <div className="font-bold text-slate-900 text-sm">{b.name}</div>
                    <div className="text-[11px] text-slate-500">{b.bankName || 'Direct'}</div>
                  </div>
                </div>

                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-800 font-mono">
                  {b.currency}
                </span>
              </div>

              <div className="p-2.5 bg-slate-50 rounded-xl text-[11px] font-mono text-slate-700 space-y-0.5">
                {b.accountNumber && <div>Acc: {b.accountNumber}</div>}
                {b.routingNumber && <div>Routing: {b.routingNumber}</div>}
                {b.email && <div>Email: {b.email}</div>}
              </div>

              {b.isCoolingOff && (
                <div className="flex items-center gap-1.5 text-[10px] text-amber-700 bg-amber-50 px-2.5 py-1 rounded-lg font-medium border border-amber-200/60">
                  <Clock className="w-3 h-3" />
                  <span>24h Cooling-Off active</span>
                </div>
              )}
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
              <span className="text-[10px] text-slate-400">Verified</span>
              <button
                onClick={() => removeBeneficiary(b.id)}
                className="text-rose-600 hover:text-rose-700 p-1 rounded-lg hover:bg-rose-50 transition-colors cursor-pointer"
                title="Delete beneficiary"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Add Beneficiary Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in duration-150">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-7 shadow-2xl border border-slate-200 relative">
            <button
              onClick={() => setIsAddModalOpen(false)}
              className="absolute right-5 top-5 p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-full transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-2.5 mb-5">
              <div className="w-8 h-8 rounded-xl bg-slate-900 text-white flex items-center justify-center font-bold text-xs">
                <Plus className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-bold text-slate-950 text-base">Add New Beneficiary</h3>
                <p className="text-xs text-slate-500">Subject to 24-hour security cooling-off</p>
              </div>
            </div>

            <form onSubmit={handleSaveBeneficiary} className="space-y-3.5">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Currency</label>
                <select
                  value={formCurrency}
                  onChange={(e) => setFormCurrency(e.target.value as SupportedCurrency)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none cursor-pointer"
                >
                  <option value="USD">USD ($) - US & International</option>
                  <option value="NGN">NGN (₦) - Nigerian NIBSS Bank</option>
                  <option value="GBP">GBP (£) - UK Faster Payments</option>
                  <option value="EUR">EUR (€) - European SEPA</option>
                </select>
              </div>

              {formCurrency === 'NGN' ? (
                <>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Nigerian Bank</label>
                    <select
                      value={selectedBankCode}
                      onChange={(e) => setSelectedBankCode(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none cursor-pointer"
                    >
                      {NIGERIAN_BANKS.map((b) => (
                        <option key={b.code} value={b.code}>
                          {b.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      10-Digit NUBAN Account
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        maxLength={10}
                        value={accountNumber}
                        onChange={(e) => setAccountNumber(e.target.value.replace(/\D/g, ''))}
                        placeholder="0123456789"
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 font-mono focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={handleResolveNip}
                        disabled={isResolving || accountNumber.length !== 10}
                        className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold rounded-xl cursor-pointer"
                      >
                        {isResolving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : 'Resolve'}
                      </button>
                    </div>
                  </div>

                  {name && (
                    <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-900 font-semibold flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      <span>{name}</span>
                    </div>
                  )}

                  {resolveError && (
                    <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700">
                      {resolveError}
                    </div>
                  )}
                </>
              ) : (
                <>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Recipient Full Legal Name
                    </label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Johnathan Smith"
                      required
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Bank Name
                    </label>
                    <input
                      type="text"
                      value={bankName}
                      onChange={(e) => setBankName(e.target.value)}
                      placeholder={formCurrency === 'USD' ? 'JPMorgan Chase' : formCurrency === 'GBP' ? 'Barclays UK' : 'BNP Paribas'}
                      required
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      {formCurrency === 'EUR' ? 'IBAN' : 'Account Number'}
                    </label>
                    <input
                      type="text"
                      value={accountNumber}
                      onChange={(e) => setAccountNumber(e.target.value)}
                      placeholder="Account Number or IBAN"
                      required
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 font-mono focus:outline-none"
                    />
                  </div>

                  {formCurrency === 'USD' && (
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        ABA / ACH Routing Number
                      </label>
                      <input
                        type="text"
                        value={routingNumber}
                        onChange={(e) => setRoutingNumber(e.target.value)}
                        placeholder="021000021"
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 font-mono focus:outline-none"
                      />
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Recipient Email (for receipts)
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="john@example.com"
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none"
                    />
                  </div>
                </>
              )}

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!name}
                  className="px-5 py-2 bg-slate-950 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold shadow-sm transition-all cursor-pointer disabled:opacity-50"
                >
                  Save Beneficiary
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
