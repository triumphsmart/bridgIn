import React, { useState } from 'react';
import { useFintech } from '../../context/FintechContext';
import { LedgerTransaction, SupportedCurrency } from '../../types';
import { formatMoney, formatDate, formatTimeAgo } from '../../lib/utils';
import {
  Search,
  Download,
  Filter,
  ArrowUpRight,
  ArrowDownLeft,
  ArrowLeftRight,
  ChevronRight,
  ShieldCheck,
  Building2,
  FileSpreadsheet,
} from 'lucide-react';
import { LedgerInspectorModal } from './LedgerInspectorModal';

export const TransactionsView: React.FC = () => {
  const { transactions } = useFintech();
  const [searchTerm, setSearchTerm] = useState('');
  const [currencyFilter, setCurrencyFilter] = useState<string>('ALL');
  const [typeFilter, setTypeFilter] = useState<string>('ALL');
  const [selectedTx, setSelectedTx] = useState<LedgerTransaction | null>(null);
  const [isInspectorOpen, setIsInspectorOpen] = useState(false);

  // Filter transactions
  const filteredTransactions = transactions.filter((tx) => {
    const matchesSearch =
      tx.reference.toLowerCase().includes(searchTerm.toLowerCase()) ||
      tx.sourceAccount.toLowerCase().includes(searchTerm.toLowerCase()) ||
      tx.destinationAccount.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (tx.note && tx.note.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesCurrency = currencyFilter === 'ALL' || tx.currency === currencyFilter;
    const matchesType = typeFilter === 'ALL' || tx.type === typeFilter;

    return matchesSearch && matchesCurrency && matchesType;
  });

  const handleExportCsv = () => {
    const headers = ['ID', 'Reference', 'Type', 'Currency', 'Amount', 'Source', 'Destination', 'Status', 'Timestamp'];
    const rows = filteredTransactions.map((tx) => [
      tx.id,
      tx.reference,
      tx.type,
      tx.currency,
      tx.amount,
      tx.sourceAccount,
      tx.destinationAccount,
      tx.status,
      tx.createdAt,
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `bridgn_ledger_export_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6 pb-16">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-950">
            Double-Entry Ledger
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Complete cryptographic audit trail of all balanced multi-currency entries.
          </p>
        </div>

        <button
          onClick={handleExportCsv}
          className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer self-start sm:self-center"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Export Ledger CSV</span>
        </button>
      </div>

      {/* Filter Toolbar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          {/* Search bar */}
          <div className="sm:col-span-6 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              placeholder="Search reference, recipient, note, or account..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900"
            />
          </div>

          {/* Currency Filter */}
          <div className="sm:col-span-3">
            <select
              value={currencyFilter}
              onChange={(e) => setCurrencyFilter(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none cursor-pointer"
            >
              <option value="ALL">All Currencies</option>
              <option value="NGN">NGN (₦)</option>
              <option value="USD">USD ($)</option>
              <option value="GBP">GBP (£)</option>
              <option value="EUR">EUR (€)</option>
            </select>
          </div>

          {/* Type Filter */}
          <div className="sm:col-span-3">
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none cursor-pointer"
            >
              <option value="ALL">All Types</option>
              <option value="DEPOSIT">Deposits / Inflow</option>
              <option value="TRANSFER">Outward Transfers</option>
              <option value="CONVERSION">FX Conversions</option>
              <option value="WITHDRAWAL">Bank Withdrawals</option>
            </select>
          </div>
        </div>
      </div>

      {/* Transactions Table */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
        {filteredTransactions.length === 0 ? (
          <div className="p-12 text-center text-slate-400 space-y-2">
            <FileSpreadsheet className="w-8 h-8 mx-auto text-slate-300" />
            <p className="text-sm font-medium">No ledger transactions found matching filters.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200 text-[11px]">
                <tr>
                  <th className="py-3 px-4">Transaction</th>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4">Accounts</th>
                  <th className="py-3 px-4 text-right">Amount</th>
                  <th className="py-3 px-4 text-center">Status</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredTransactions.map((tx) => {
                  const isCredit = tx.type === 'DEPOSIT';
                  const isSwap = tx.type === 'CONVERSION';

                  return (
                    <tr
                      key={tx.id}
                      onClick={() => {
                        setSelectedTx(tx);
                        setIsInspectorOpen(true);
                      }}
                      className="hover:bg-slate-50/80 cursor-pointer transition-colors"
                    >
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <div
                            className={`w-8 h-8 rounded-xl flex items-center justify-center ${
                              isSwap
                                ? 'bg-indigo-100 text-indigo-800'
                                : isCredit
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-slate-100 text-slate-800'
                            }`}
                          >
                            {isSwap ? (
                              <ArrowLeftRight className="w-4 h-4" />
                            ) : isCredit ? (
                              <ArrowDownLeft className="w-4 h-4" />
                            ) : (
                              <ArrowUpRight className="w-4 h-4" />
                            )}
                          </div>
                          <div>
                            <div className="font-bold text-slate-900 font-mono text-xs">{tx.reference}</div>
                            <div className="text-[11px] text-slate-400">{formatTimeAgo(tx.createdAt)}</div>
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <span className="text-[10px] bg-slate-100 text-slate-700 px-2 py-0.5 rounded font-mono font-medium">
                          {tx.type}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 font-mono text-[11px] text-slate-600">
                        <div className="truncate max-w-[220px]">
                          {tx.sourceAccount.replace('WALLET-usr_joel_victory_9281-', '')} →{' '}
                          {tx.destinationAccount.replace('WALLET-usr_joel_victory_9281-', '')}
                        </div>
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        <div
                          className={`font-mono font-bold text-sm ${
                            isCredit ? 'text-emerald-700' : 'text-slate-900'
                          }`}
                        >
                          {isCredit ? '+' : '-'}
                          {formatMoney(tx.amount, tx.currency)}
                        </div>
                      </td>

                      <td className="py-3.5 px-4 text-center">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                            tx.status === 'COMPLETED'
                              ? 'bg-emerald-50 text-emerald-700'
                              : tx.status === 'REVIEW'
                              ? 'bg-amber-50 text-amber-700'
                              : 'bg-rose-50 text-rose-700'
                          }`}
                        >
                          {tx.status}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        <span className="text-emerald-700 font-semibold text-xs hover:underline inline-flex items-center gap-0.5">
                          Inspect <ChevronRight className="w-3 h-3" />
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Ledger Inspector Modal */}
      <LedgerInspectorModal
        transaction={selectedTx}
        isOpen={isInspectorOpen}
        onClose={() => setIsInspectorOpen(false)}
      />
    </div>
  );
};
