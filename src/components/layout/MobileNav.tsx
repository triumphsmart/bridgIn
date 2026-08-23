import React from 'react';
import { LayoutDashboard, Wallet, ArrowUpRight, History, Shield } from 'lucide-react';
import { useFintech } from '../../context/FintechContext';

interface MobileNavProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  onOpenSend: () => void;
}

export const MobileNav: React.FC<MobileNavProps> = ({ currentTab, setCurrentTab, onOpenSend }) => {
  const { isAuthenticated } = useFintech();

  if (!isAuthenticated) return null;

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 px-3 py-2">
      <div className="flex items-center justify-around">
        <button
          onClick={() => setCurrentTab('dashboard')}
          className={`flex flex-col items-center gap-1 py-1 px-2.5 rounded-lg text-[10px] font-medium transition-colors cursor-pointer ${
            currentTab === 'dashboard' ? 'text-emerald-700' : 'text-slate-500 hover:text-slate-900'
          }`}
        >
          <LayoutDashboard className="w-5 h-5" />
          <span>Home</span>
        </button>

        <button
          onClick={() => setCurrentTab('wallets')}
          className={`flex flex-col items-center gap-1 py-1 px-2.5 rounded-lg text-[10px] font-medium transition-colors cursor-pointer ${
            currentTab === 'wallets' ? 'text-emerald-700' : 'text-slate-500 hover:text-slate-900'
          }`}
        >
          <Wallet className="w-5 h-5" />
          <span>Wallets</span>
        </button>

        {/* Center Primary Action */}
        <button
          onClick={onOpenSend}
          className="flex flex-col items-center justify-center -mt-5 bg-slate-900 text-white w-12 h-12 rounded-full shadow-lg hover:bg-slate-800 transition-transform active:scale-95 cursor-pointer"
        >
          <ArrowUpRight className="w-6 h-6 text-emerald-400" />
        </button>

        <button
          onClick={() => setCurrentTab('transactions')}
          className={`flex flex-col items-center gap-1 py-1 px-2.5 rounded-lg text-[10px] font-medium transition-colors cursor-pointer ${
            currentTab === 'transactions' ? 'text-emerald-700' : 'text-slate-500 hover:text-slate-900'
          }`}
        >
          <History className="w-5 h-5" />
          <span>History</span>
        </button>

        <button
          onClick={() => setCurrentTab('security')}
          className={`flex flex-col items-center gap-1 py-1 px-2.5 rounded-lg text-[10px] font-medium transition-colors cursor-pointer ${
            currentTab === 'security' ? 'text-emerald-700' : 'text-slate-500 hover:text-slate-900'
          }`}
        >
          <Shield className="w-5 h-5" />
          <span>Security</span>
        </button>
      </div>
    </div>
  );
};
