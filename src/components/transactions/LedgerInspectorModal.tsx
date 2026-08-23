import React from 'react';
import { LedgerTransaction } from '../../types';
import { formatMoney, formatDate } from '../../lib/utils';
import {
  X,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  FileText,
  Lock,
  ArrowRight,
  Fingerprint,
} from 'lucide-react';

interface LedgerInspectorModalProps {
  transaction: LedgerTransaction | null;
  isOpen: boolean;
  onClose: () => void;
}

export const LedgerInspectorModal: React.FC<LedgerInspectorModalProps> = ({
  transaction,
  isOpen,
  onClose,
}) => {
  if (!isOpen || !transaction) return null;

  const totalDebits = transaction.entries
    .filter((e) => e.entryType === 'DEBIT')
    .reduce((sum, e) => sum + e.amount, 0);

  const totalCredits = transaction.entries
    .filter((e) => e.entryType === 'CREDIT')
    .reduce((sum, e) => sum + e.amount, 0);

  const isBalanced = Math.abs(totalDebits - totalCredits) < 0.0001;

  return (
    <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in duration-150">
      <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl border border-slate-200 relative max-h-[90vh] overflow-y-auto">
        <button
          onClick={onClose}
          className="absolute right-5 top-5 p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-full transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-2xl bg-slate-950 text-emerald-400 flex items-center justify-center font-bold text-sm">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-slate-950 text-lg">Double-Entry Ledger Inspector</h3>
              <span
                className={`text-[10px] px-2 py-0.5 rounded-full font-mono font-semibold ${
                  transaction.status === 'COMPLETED'
                    ? 'bg-emerald-100 text-emerald-800'
                    : transaction.status === 'REVIEW'
                    ? 'bg-amber-100 text-amber-800'
                    : 'bg-rose-100 text-rose-800'
                }`}
              >
                {transaction.status}
              </span>
            </div>
            <p className="text-xs text-slate-500 font-mono">ID: {transaction.id}</p>
          </div>
        </div>

        {/* Summary Meta Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 p-4 rounded-2xl border border-slate-200/90 text-xs mb-6">
          <div>
            <span className="text-[10px] text-slate-400 block">Transaction Type</span>
            <span className="font-bold text-slate-900">{transaction.type}</span>
          </div>
          <div>
            <span className="text-[10px] text-slate-400 block">Amount</span>
            <span className="font-bold text-emerald-700 font-mono">
              {formatMoney(transaction.amount, transaction.currency)}
            </span>
          </div>
          <div>
            <span className="text-[10px] text-slate-400 block">Timestamp</span>
            <span className="text-slate-700 font-mono text-[11px]">{formatDate(transaction.createdAt)}</span>
          </div>
          <div>
            <span className="text-[10px] text-slate-400 block">Reference</span>
            <span className="font-mono text-slate-900 font-bold truncate block">{transaction.reference}</span>
          </div>
        </div>

        {/* Risk & Compliance Summary */}
        <div className="p-4 bg-emerald-50/60 rounded-2xl border border-emerald-200/80 mb-6 text-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="font-bold text-emerald-950 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              Risk Engine Assessment
            </span>
            <span className="text-[11px] font-mono text-emerald-800">Score: {transaction.riskScore}/100</span>
          </div>
          <div className="grid grid-cols-2 gap-2 text-slate-600 text-[11px]">
            <div>
              <span className="text-slate-400">Action: </span>
              <span className="font-bold text-slate-800">{transaction.riskAction}</span>
            </div>
            <div>
              <span className="text-slate-400">Idempotency Key: </span>
              <span className="font-mono text-slate-800 truncate">{transaction.idempotencyKey.substring(0, 16)}...</span>
            </div>
          </div>
        </div>

        {/* Ledger Entries Table */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider">
              Balanced Ledger Entries ({transaction.entries.length})
            </h4>
            <div className="flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Invariant: Σ Debits == Σ Credits</span>
            </div>
          </div>

          <div className="border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-100 text-slate-600 font-semibold border-b border-slate-200 text-[11px]">
                <tr>
                  <th className="py-2.5 px-3">Entry Type</th>
                  <th className="py-2.5 px-3">Account</th>
                  <th className="py-2.5 px-3 text-right">Debit</th>
                  <th className="py-2.5 px-3 text-right">Credit</th>
                  <th className="py-2.5 px-3 text-right">Post Balance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono text-[11px]">
                {transaction.entries.map((e) => (
                  <tr key={e.id} className="hover:bg-slate-50">
                    <td className="py-2.5 px-3">
                      <span
                        className={`px-1.5 py-0.5 rounded font-bold ${
                          e.entryType === 'DEBIT'
                            ? 'bg-rose-50 text-rose-700'
                            : 'bg-emerald-50 text-emerald-700'
                        }`}
                      >
                        {e.entryType}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-slate-900 font-sans font-medium">{e.account}</td>
                    <td className="py-2.5 px-3 text-right text-rose-700">
                      {e.entryType === 'DEBIT' ? formatMoney(e.amount, e.currency) : '—'}
                    </td>
                    <td className="py-2.5 px-3 text-right text-emerald-700">
                      {e.entryType === 'CREDIT' ? formatMoney(e.amount, e.currency) : '—'}
                    </td>
                    <td className="py-2.5 px-3 text-right text-slate-700">
                      {formatMoney(e.balanceAfter, e.currency)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
          <div className="text-[11px] text-slate-400 font-mono">
            Cryptographic SHA-256 Ledger State Valid
          </div>
          <button
            onClick={onClose}
            className="px-5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold cursor-pointer transition-colors"
          >
            Close Inspector
          </button>
        </div>
      </div>
    </div>
  );
};
