import React, { useState } from 'react';
import { useFintech } from '../../context/FintechContext';
import {
  Wallet,
  ArrowUpRight,
  ArrowDownLeft,
  Building2,
  ShieldCheck,
  Eye,
  EyeOff,
  ChevronRight,
  History,
  Lock,
  ArrowLeftRight,
  Plus,
} from 'lucide-react';
import { SupportedCurrency, LedgerTransaction } from '../../types';
import { formatMoney, formatTimeAgo } from '../../lib/utils';
import { LinkBankModal } from '../banks/LinkBankModal';

interface DashboardViewProps {
  onOpenActionModal: (action: 'send' | 'receive' | 'convert' | 'fund' | 'withdraw', currency?: SupportedCurrency) => void;
  onNavigateTab: (tab: string) => void;
  onSelectTransaction: (tx: LedgerTransaction) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  onOpenActionModal,
  onNavigateTab,
  onSelectTransaction,
}) => {
  const {
    user,
    hideBalances,
    toggleHideBalances,
    getPortfolioValueInNgn,
    getPortfolioValueInUsd,
    linkedBanks,
    transactions,
  } = useFintech();

  const [portfolioDenomination, setPortfolioDenomination] = useState<'NGN' | 'USD'>('NGN');
  const [isLinkBankModalOpen, setIsLinkBankModalOpen] = useState(false);

  const portfolioValueNgn = getPortfolioValueInNgn();
  const portfolioValueUsd = getPortfolioValueInUsd();

  return (
    <div className="space-y-8 pb-16">
      {/* Top Welcome & Verification Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-950">
            Good morning, {user?.firstName || 'Joel'}
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Welcome to your unified multi-currency command center.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 text-emerald-800 rounded-xl text-xs font-semibold border border-emerald-200">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>KYC Tier {user?.kycLevel || 2} Verified</span>
          </div>
        </div>
      </div>

      {/* Hero Portfolio Overview Banner */}
      <div className="bg-slate-950 text-white rounded-3xl p-6 sm:p-8 shadow-xl border border-slate-800 relative overflow-hidden">
        {/* Background ambient lighting */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-700/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="relative z-10">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-800/80">
            <div>
              <div className="flex items-center gap-2 text-xs font-medium text-slate-400 mb-1.5">
                <span>Total Portfolio Equivalent</span>
                <button
                  onClick={toggleHideBalances}
                  className="p-1 hover:text-white transition-colors cursor-pointer"
                  title={hideBalances ? 'Show Balances' : 'Hide Balances'}
                >
                  {hideBalances ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
              </div>

              <div className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white flex items-baseline gap-3">
                {hideBalances ? (
                  <span>••••••••••</span>
                ) : (
                  <span>
                    {portfolioDenomination === 'NGN'
                      ? formatMoney(portfolioValueNgn, 'NGN')
                      : formatMoney(portfolioValueUsd, 'USD')}
                  </span>
                )}
                <span className="text-xs font-semibold px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 border border-emerald-800/60 font-mono">
                  {portfolioDenomination === 'NGN'
                    ? '≈ USD $' + portfolioValueUsd.toLocaleString()
                    : '≈ NGN ₦' + portfolioValueNgn.toLocaleString()}
                </span>
              </div>
            </div>

            {/* Currency toggle for portfolio view */}
            <div className="flex items-center bg-slate-900 p-1 rounded-xl border border-slate-800 self-start sm:self-center">
              <button
                onClick={() => setPortfolioDenomination('NGN')}
                className={`px-3 py-1 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                  portfolioDenomination === 'NGN'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                NGN (₦)
              </button>
              <button
                onClick={() => setPortfolioDenomination('USD')}
                className={`px-3 py-1 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                  portfolioDenomination === 'USD'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                USD ($)
              </button>
            </div>
          </div>

          {/* Quick Wallets Access */}
          <div className="pt-6">
            <button
              id="action-view-wallets"
              onClick={() => onNavigateTab('wallets')}
              className="w-full p-4 bg-emerald-600 hover:bg-emerald-500 text-white rounded-2xl text-xs font-bold transition-all flex items-center justify-between cursor-pointer shadow-lg group"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center">
                  <Wallet className="w-5 h-5 text-white" />
                </div>
                <div className="text-left">
                  <div className="text-sm font-bold text-white">Open Multi-Currency Wallets Hub</div>
                  <div className="text-[11px] text-emerald-100 font-normal">
                    Manage NGN, USD, GBP, EUR accounts, live FX conversion, funding rails, and withdrawals
                  </div>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-white group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        </div>
      </div>

      {/* Linked Nigerian Commercial Bank Accounts */}
      <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
              <Building2 className="w-4.5 h-4.5 text-slate-700" />
              Linked Commercial Bank Accounts ({linkedBanks.length})
            </h3>
            <p className="text-xs text-slate-500">Commercial banks configured for instant NIBSS NIP settlement</p>
          </div>

          <button
            id="btn-link-bank-account"
            type="button"
            onClick={() => setIsLinkBankModalOpen(true)}
            className="px-4 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200/80 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer self-start sm:self-auto shadow-xs"
          >
            <Plus className="w-4 h-4 text-emerald-600" />
            <span>Link Account</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {linkedBanks.map((bank) => (
            <div
              key={bank.id}
              className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 flex items-center justify-between hover:bg-slate-100/70 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div
                  className="w-9 h-9 rounded-xl flex items-center justify-center text-white font-bold text-xs shadow-xs"
                  style={{ backgroundColor: bank.logoColor || '#334155' }}
                >
                  {bank.bankName.substring(0, 2).toUpperCase()}
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                    <span>{bank.bankName}</span>
                    {bank.isPrimary && (
                      <span className="text-[10px] bg-emerald-100 text-emerald-800 px-1.5 py-0.2 rounded font-medium">
                        Primary
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] font-mono text-slate-500">{bank.accountNumber}</div>
                </div>
              </div>

              <span className="text-[10px] text-emerald-700 font-semibold bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200/60">
                Active
              </span>
            </div>
          ))}
        </div>

        <div className="p-3.5 bg-slate-900 text-white rounded-2xl text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Lock className="w-4 h-4 text-emerald-400 flex-shrink-0" />
            <span className="text-slate-300">
              Direct NIP Mandate Security active. Fund your wallet or withdraw anytime inside your Wallets tab.
            </span>
          </div>
          <button
            onClick={() => onNavigateTab('wallets')}
            className="text-xs font-bold text-emerald-400 hover:text-emerald-300 underline self-start sm:self-auto cursor-pointer"
          >
            Open Wallet Hub →
          </button>
        </div>
      </div>

      {/* Link Bank Modal Component */}
      <LinkBankModal
        isOpen={isLinkBankModalOpen}
        onClose={() => setIsLinkBankModalOpen(false)}
      />

      {/* Recent Double-Entry Transactions Log */}
      <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
              <History className="w-4.5 h-4.5 text-slate-700" />
              Recent Ledger Transactions
            </h3>
            <p className="text-xs text-slate-500">Immutable double-entry debits and credits history</p>
          </div>

          <button
            onClick={() => onNavigateTab('transactions')}
            className="text-xs font-semibold text-emerald-700 hover:underline flex items-center gap-1 cursor-pointer"
          >
            All Transactions ({transactions.length}) <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="divide-y divide-slate-100">
          {transactions.slice(0, 5).map((tx) => {
            const isCredit = tx.type === 'DEPOSIT';
            const isSwap = tx.type === 'CONVERSION';

            return (
              <div
                key={tx.id}
                onClick={() => onSelectTransaction(tx)}
                className="py-3.5 px-2 hover:bg-slate-50 rounded-xl transition-colors cursor-pointer flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3.5">
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center ${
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
                    <div className="text-xs font-bold text-slate-900 flex items-center gap-2">
                      <span>
                        {tx.sourceAccount.replace('WALLET-usr_joel_victory_9281-', '')} →{' '}
                        {tx.destinationAccount.replace('WALLET-usr_joel_victory_9281-', '')}
                      </span>
                      <span className="text-[10px] bg-slate-100 text-slate-600 px-1.5 py-0.2 rounded font-mono">
                        {tx.type}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-400 flex items-center gap-2 mt-0.5">
                      <span>{formatTimeAgo(tx.createdAt)}</span>
                      <span>•</span>
                      <span className="font-mono text-slate-500">Ref: {tx.reference}</span>
                    </div>
                  </div>
                </div>

                <div className="text-right">
                  <div
                    className={`text-sm font-bold font-mono ${
                      isCredit ? 'text-emerald-700' : 'text-slate-900'
                    }`}
                  >
                    {isCredit ? '+' : '-'}
                    {formatMoney(tx.amount, tx.currency)}
                  </div>
                  <div className="flex items-center justify-end gap-1 text-[10px]">
                    <span
                      className={`px-1.5 py-0.2 rounded-full font-medium ${
                        tx.status === 'COMPLETED'
                          ? 'bg-emerald-50 text-emerald-700'
                          : tx.status === 'REVIEW'
                          ? 'bg-amber-50 text-amber-700'
                          : 'bg-rose-50 text-rose-700'
                      }`}
                    >
                      {tx.status}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
