import React, { useState } from 'react';
import { FintechProvider, useFintech } from './context/FintechContext';
import { Navbar } from './components/layout/Navbar';
import { MobileNav } from './components/layout/MobileNav';
import { Footer } from './components/layout/Footer';
import { FreezeBanner } from './components/layout/FreezeBanner';
import { LandingPage } from './components/public/LandingPage';
import { AboutPage } from './components/public/AboutPage';
import { SecurityPage } from './components/public/SecurityPage';
import { PricingPage } from './components/public/PricingPage';
import { HelpPage } from './components/public/HelpPage';
import { AuthModal } from './components/auth/AuthModal';
import { OnboardingFlow } from './components/onboarding/OnboardingFlow';
import { DashboardView } from './components/dashboard/DashboardView';
import { WalletsView } from './components/wallets/WalletsView';
import { TransactionsView } from './components/transactions/TransactionsView';
import { BeneficiariesView } from './components/beneficiaries/BeneficiariesView';
import { SecurityView } from './components/security/SecurityView';
import { BanksView } from './components/banks/BanksView';
import { SendMoneyModal } from './components/transfers/SendMoneyModal';
import { ReceiveMoneyModal } from './components/transfers/ReceiveMoneyModal';
import { FundWalletModal } from './components/transfers/FundWalletModal';
import { ConvertMoneyModal } from './components/transfers/ConvertMoneyModal';
import { WithdrawMoneyModal } from './components/transfers/WithdrawMoneyModal';
import { LedgerInspectorModal } from './components/transactions/LedgerInspectorModal';
import { SupportedCurrency, LedgerTransaction } from './types';

const MainAppContent: React.FC = () => {
  const { isAuthenticated, login } = useFintech();

  // Navigation State
  const [currentTab, setCurrentTab] = useState<string>('dashboard');
  const [isOnboarding, setIsOnboarding] = useState(false);

  // Auth Modal State
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');

  // Transfer Modals
  const [activeModal, setActiveModal] = useState<
    'send' | 'receive' | 'convert' | 'fund' | 'withdraw' | null
  >(null);
  const [modalCurrency, setModalCurrency] = useState<SupportedCurrency>('USD');

  // Ledger Inspector Modal
  const [inspectedTx, setInspectedTx] = useState<LedgerTransaction | null>(null);
  const [isInspectorOpen, setIsInspectorOpen] = useState(false);

  // Quick Action Opener
  const handleOpenAction = (
    action: 'send' | 'receive' | 'convert' | 'fund' | 'withdraw',
    currency: SupportedCurrency = 'USD'
  ) => {
    setModalCurrency(currency);
    setActiveModal(action);
  };

  const handleOpenAuth = (mode: 'login' | 'signup') => {
    setAuthMode(mode);
    setIsAuthOpen(true);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-900 selection:bg-emerald-500 selection:text-white">
      {/* Emergency Account Freeze Banner */}
      <FreezeBanner />

      {/* Global Navigation Bar */}
      <Navbar
        currentTab={currentTab}
        setCurrentTab={(tab) => {
          setIsOnboarding(false);
          setCurrentTab(tab);
        }}
        onOpenActionModal={handleOpenAction}
        onOpenAuth={handleOpenAuth}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        {isOnboarding ? (
          <OnboardingFlow
            onComplete={() => {
              setIsOnboarding(false);
              setCurrentTab('dashboard');
            }}
            onCancel={() => {
              setIsOnboarding(false);
              setCurrentTab('landing');
            }}
          />
        ) : !isAuthenticated && (currentTab === 'dashboard' || currentTab === 'landing') ? (
          <LandingPage
            onGetStarted={() => handleOpenAuth('signup')}
            onLogin={() => handleOpenAuth('login')}
            onExploreDemo={() => {
              login('joelvictory62@gmail.com', 'Joel Victory');
              setCurrentTab('dashboard');
            }}
            onNavigateTab={(tab) => setCurrentTab(tab)}
          />
        ) : currentTab === 'landing' ? (
          <LandingPage
            onGetStarted={() => handleOpenAuth('signup')}
            onLogin={() => handleOpenAuth('login')}
            onExploreDemo={() => {
              login('joelvictory62@gmail.com', 'Joel Victory');
              setCurrentTab('dashboard');
            }}
            onNavigateTab={(tab) => setCurrentTab(tab)}
          />
        ) : currentTab === 'about' ? (
          <AboutPage onGetStarted={() => handleOpenAuth('signup')} />
        ) : currentTab === 'security_public' || currentTab === 'security_info' ? (
          <SecurityPage />
        ) : currentTab === 'pricing' ? (
          <PricingPage onGetStarted={() => handleOpenAuth('signup')} />
        ) : currentTab === 'help' ? (
          <HelpPage />
        ) : currentTab === 'dashboard' ? (
          <DashboardView
            onOpenActionModal={handleOpenAction}
            onNavigateTab={setCurrentTab}
            onSelectTransaction={(tx) => {
              setInspectedTx(tx);
              setIsInspectorOpen(true);
            }}
          />
        ) : currentTab === 'wallets' ? (
          <WalletsView onOpenActionModal={handleOpenAction} />
        ) : currentTab === 'transactions' ? (
          <TransactionsView />
        ) : currentTab === 'beneficiaries' ? (
          <BeneficiariesView />
        ) : currentTab === 'banks' ? (
          <BanksView />
        ) : currentTab === 'security' ? (
          <SecurityView />
        ) : (
          <DashboardView
            onOpenActionModal={handleOpenAction}
            onNavigateTab={setCurrentTab}
            onSelectTransaction={(tx) => {
              setInspectedTx(tx);
              setIsInspectorOpen(true);
            }}
          />
        )}
      </main>

      {/* Global Footer */}
      <Footer onNavigate={setCurrentTab} />

      {/* Bottom Navigation for Mobile */}
      <MobileNav
        currentTab={currentTab}
        setCurrentTab={setCurrentTab}
        onOpenSend={() => handleOpenAction('send')}
      />

      {/* Auth Modal */}
      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        initialMode={authMode}
        onStartOnboarding={() => {
          setIsOnboarding(true);
        }}
      />

      {/* Financial Operations Modals */}
      <SendMoneyModal
        isOpen={activeModal === 'send'}
        onClose={() => setActiveModal(null)}
        initialCurrency={modalCurrency}
        onSuccess={(tx) => {
          setInspectedTx(tx);
        }}
      />

      <ReceiveMoneyModal
        isOpen={activeModal === 'receive'}
        onClose={() => setActiveModal(null)}
        initialCurrency={modalCurrency}
      />

      <FundWalletModal
        isOpen={activeModal === 'fund'}
        onClose={() => setActiveModal(null)}
        initialCurrency={modalCurrency}
        onSuccess={(tx) => {
          setInspectedTx(tx);
        }}
      />

      <ConvertMoneyModal
        isOpen={activeModal === 'convert'}
        onClose={() => setActiveModal(null)}
        initialFrom={modalCurrency}
        onSuccess={(tx) => {
          setInspectedTx(tx);
        }}
      />

      <WithdrawMoneyModal
        isOpen={activeModal === 'withdraw'}
        onClose={() => setActiveModal(null)}
        initialCurrency={modalCurrency}
        onSuccess={(tx) => {
          setInspectedTx(tx);
        }}
      />

      {/* Ledger Inspection Modal */}
      <LedgerInspectorModal
        transaction={inspectedTx}
        isOpen={isInspectorOpen}
        onClose={() => setIsInspectorOpen(false)}
      />
    </div>
  );
};

export default function App() {
  return (
    <FintechProvider>
      <MainAppContent />
    </FintechProvider>
  );
}
