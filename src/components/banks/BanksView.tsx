import React, { useState } from 'react';
import { useFintech } from '../../context/FintechContext';
import {
  Building2,
  Plus,
  Trash2,
  CheckCircle2,
  Star,
} from 'lucide-react';
import { LinkBankModal } from './LinkBankModal';

export const BanksView: React.FC = () => {
  const { linkedBanks, removeLinkedBank, setPrimaryBank } = useFintech();
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  return (
    <div className="space-y-6 pb-16">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-950">
            Linked Nigerian Bank Accounts
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Commercial accounts enabled for instant NIBSS Direct Debit funding and payout settlement.
          </p>
        </div>

        <button
          onClick={() => setIsAddModalOpen(true)}
          className="px-5 py-2.5 bg-slate-950 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer self-start sm:self-center shadow-sm"
        >
          <Plus className="w-4 h-4" />
          <span>Link New Bank Account</span>
        </button>
      </div>

      {/* Linked Banks Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {linkedBanks.map((bank) => (
          <div
            key={bank.id}
            className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-4 hover:border-slate-300 transition-all flex flex-col justify-between"
          >
            <div>
              <div className="flex items-start justify-between mb-3">
                <div
                  className="w-12 h-12 rounded-2xl flex items-center justify-center text-white font-bold text-base shadow-sm"
                  style={{ backgroundColor: bank.logoColor || '#0f172a' }}
                >
                  {bank.bankName.substring(0, 2).toUpperCase()}
                </div>

                {bank.isPrimary ? (
                  <span className="text-[10px] bg-emerald-100 text-emerald-800 px-2.5 py-1 rounded-full font-semibold flex items-center gap-1">
                    <Star className="w-3 h-3 fill-emerald-700" /> Primary Account
                  </span>
                ) : (
                  <button
                    onClick={() => setPrimaryBank(bank.id)}
                    className="text-[11px] text-slate-500 hover:text-slate-900 font-medium cursor-pointer"
                  >
                    Set as Primary
                  </button>
                )}
              </div>

              <div className="space-y-1">
                <h3 className="font-bold text-slate-900 text-base">{bank.bankName}</h3>
                <div className="text-xs font-semibold text-slate-700">{bank.accountName}</div>
                <div className="font-mono text-xs text-slate-500 tracking-wider pt-1">{bank.accountNumber}</div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
              <span className="text-[11px] text-emerald-700 font-semibold flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> NIP Verified
              </span>

              {!bank.isPrimary && (
                <button
                  onClick={() => removeLinkedBank(bank.id)}
                  className="text-slate-400 hover:text-rose-600 p-1.5 rounded-lg hover:bg-rose-50 transition-colors cursor-pointer"
                  title="Remove account"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Add Bank Modal */}
      <LinkBankModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
      />
    </div>
  );
};
