import React, { useState } from 'react';
import { useFintech } from '../../context/FintechContext';
import { BridgnLogo } from '../common/BridgnLogo';
import {
  Wallet,
  ArrowLeftRight,
  ArrowUpRight,
  ArrowDownLeft,
  Building2,
  Users,
  ShieldCheck,
  Bell,
  Eye,
  EyeOff,
  LayoutDashboard,
  Lock,
  LogOut,
  ChevronDown,
  ShieldAlert,
  Server,
  UserCheck,
} from 'lucide-react';
import { formatTimeAgo } from '../../lib/utils';

interface NavbarProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  onOpenActionModal: (action: 'send' | 'receive' | 'convert' | 'fund' | 'withdraw') => void;
  onOpenAuth: (mode: 'login' | 'signup') => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentTab,
  setCurrentTab,
  onOpenActionModal,
  onOpenAuth,
}) => {
  const {
    user,
    isAuthenticated,
    isAdminMode,
    adminRole,
    toggleAdminMode,
    hideBalances,
    toggleHideBalances,
    logout,
    notifications,
    markNotificationAsRead,
    markAllNotificationsAsRead,
    freezeWallet,
  } = useFintech();

  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showFreezeConfirm, setShowFreezeConfirm] = useState(false);
  const [freezeReasonInput, setFreezeReasonInput] = useState('');

  const unreadNotifCount = notifications.filter((n) => !n.isRead).length;

  const handleNavClick = (tab: string) => {
    setCurrentTab(tab);
  };

  const handleExecuteFreeze = () => {
    freezeWallet(freezeReasonInput || 'User initiated emergency freeze from security settings');
    setShowFreezeConfirm(false);
    setShowUserMenu(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand Logo & Sandbox Badge */}
          <div className="flex items-center gap-6">
            <button
              id="brand-logo-btn"
              onClick={() => setCurrentTab(isAuthenticated ? 'dashboard' : 'landing')}
              className="flex items-center gap-3 focus:outline-none group text-left cursor-pointer transition-opacity hover:opacity-95"
            >
              <BridgnLogo variant="horizontal" size="md" />
              <div className="hidden sm:flex flex-col border-l border-slate-200 pl-3">
                <span className="bg-emerald-50 text-emerald-700 text-[10px] font-semibold px-1.5 py-0.5 rounded border border-emerald-200/60 leading-none inline-block w-max mb-0.5">
                  Multi-Currency FX
                </span>
                <div className="flex items-center gap-1 text-[10px] text-slate-400 font-medium">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                  Fintech Solutions
                </div>
              </div>
            </button>

            {/* Desktop Navigation Links */}
            {isAuthenticated && !isAdminMode && (
              <nav className="hidden md:flex items-center gap-1.5">
                <button
                  id="nav-dashboard"
                  onClick={() => handleNavClick('dashboard')}
                  className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-medium transition-colors cursor-pointer ${
                    currentTab === 'dashboard'
                      ? 'bg-slate-900 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  }`}
                >
                  <LayoutDashboard className="w-3.5 h-3.5" />
                  Dashboard
                </button>

                <button
                  id="nav-wallets"
                  onClick={() => handleNavClick('wallets')}
                  className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-medium transition-colors cursor-pointer ${
                    currentTab === 'wallets'
                      ? 'bg-slate-900 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  }`}
                >
                  <Wallet className="w-3.5 h-3.5" />
                  Wallets
                </button>

                <button
                  id="nav-transactions"
                  onClick={() => handleNavClick('transactions')}
                  className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-medium transition-colors cursor-pointer ${
                    currentTab === 'transactions'
                      ? 'bg-slate-900 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  }`}
                >
                  <Lock className="w-3.5 h-3.5" />
                  Transactions
                </button>
              </nav>
            )}

            {!isAuthenticated && (
              <nav className="hidden md:flex items-center gap-4 text-xs font-medium text-slate-600">
                <button onClick={() => setCurrentTab('landing')} className="hover:text-slate-900 cursor-pointer">
                  Overview
                </button>
                <button onClick={() => setCurrentTab('about')} className="hover:text-slate-900 cursor-pointer">
                  About
                </button>
                <button onClick={() => setCurrentTab('security_public')} className="hover:text-slate-900 cursor-pointer">
                  Security
                </button>
                <button onClick={() => setCurrentTab('pricing')} className="hover:text-slate-900 cursor-pointer">
                  Pricing & FX
                </button>
                <button onClick={() => setCurrentTab('help')} className="hover:text-slate-900 cursor-pointer">
                  Help & FAQs
                </button>
              </nav>
            )}
          </div>

          {/* Right Utilities */}
          <div className="flex items-center gap-2.5">
            {/* Admin Portal Toggle Switch */}
            {isAuthenticated && (
              <button
                id="btn-toggle-admin-portal"
                onClick={toggleAdminMode}
                className={`hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium transition-all border cursor-pointer ${
                  isAdminMode
                    ? 'bg-purple-900 text-purple-100 border-purple-700 shadow-sm'
                    : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                }`}
                title="Switch between Customer App and Admin/Compliance Portal"
              >
                <Server className="w-3.5 h-3.5 text-purple-400" />
                <span>{isAdminMode ? 'Customer App' : 'Admin & Recon'}</span>
                {isAdminMode && (
                  <span className="text-[10px] bg-purple-800 text-purple-200 px-1 rounded font-mono">
                    {adminRole}
                  </span>
                )}
              </button>
            )}

            {isAuthenticated ? (
              <>
                {/* Balance Visibility Toggle */}
                <button
                  id="btn-toggle-hide-balance"
                  onClick={toggleHideBalances}
                  className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                  title={hideBalances ? 'Show Balances' : 'Hide Balances'}
                >
                  {hideBalances ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>

                {/* Notifications Bell with Dropdown */}
                <div className="relative">
                  <button
                    id="btn-notifications-bell"
                    onClick={() => setShowNotifications(!showNotifications)}
                    className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors relative cursor-pointer"
                  >
                    <Bell className="w-4 h-4" />
                    {unreadNotifCount > 0 && (
                      <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-emerald-600 rounded-full ring-2 ring-white"></span>
                    )}
                  </button>

                  {/* Notification Dropdown Flyout */}
                  {showNotifications && (
                    <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-2xl shadow-2xl border border-slate-200 py-3 z-50 animate-in fade-in zoom-in-95">
                      <div className="flex items-center justify-between px-4 pb-2 border-b border-slate-100">
                        <div className="flex items-center gap-2">
                          <h4 className="text-xs font-semibold text-slate-900">Notifications</h4>
                          {unreadNotifCount > 0 && (
                            <span className="text-[10px] bg-emerald-100 text-emerald-800 px-1.5 py-0.2 rounded-full font-medium">
                              {unreadNotifCount} new
                            </span>
                          )}
                        </div>
                        {unreadNotifCount > 0 && (
                          <button
                            onClick={markAllNotificationsAsRead}
                            className="text-[11px] text-emerald-600 hover:text-emerald-700 font-medium cursor-pointer"
                          >
                            Mark all read
                          </button>
                        )}
                      </div>

                      <div className="max-h-80 overflow-y-auto divide-y divide-slate-50">
                        {notifications.length === 0 ? (
                          <div className="px-4 py-8 text-center text-xs text-slate-400">
                            No notifications yet
                          </div>
                        ) : (
                          notifications.slice(0, 6).map((notif) => (
                            <div
                              key={notif.id}
                              onClick={() => markNotificationAsRead(notif.id)}
                              className={`px-4 py-3 hover:bg-slate-50 transition-colors cursor-pointer ${
                                !notif.isRead ? 'bg-emerald-50/40' : ''
                              }`}
                            >
                              <div className="flex items-start justify-between gap-2">
                                <span className="text-xs font-medium text-slate-800">{notif.title}</span>
                                <span className="text-[10px] text-slate-400 flex-shrink-0">
                                  {formatTimeAgo(notif.createdAt)}
                                </span>
                              </div>
                              <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">
                                {notif.message}
                              </p>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* User Profile / Menu */}
                <div className="relative">
                  <button
                    id="btn-user-avatar-menu"
                    onClick={() => setShowUserMenu(!showUserMenu)}
                    className="flex items-center gap-2 p-1 pl-2 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
                  >
                    <div className="w-8 h-8 rounded-lg bg-slate-900 text-white font-medium text-xs flex items-center justify-center">
                      {user?.firstName?.[0] || 'J'}
                      {user?.lastName?.[0] || 'V'}
                    </div>
                    <div className="hidden lg:block text-left">
                      <div className="text-xs font-semibold text-slate-900 flex items-center gap-1">
                        {user?.firstName} {user?.lastName}
                        {user?.kycStatus === 'VERIFIED' && (
                          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 inline" />
                        )}
                      </div>
                      <div className="text-[10px] text-slate-400 font-mono">Tier {user?.kycLevel} Verified</div>
                    </div>
                    <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                  </button>

                  {showUserMenu && (
                    <div className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-2xl border border-slate-200 py-2 z-50 animate-in fade-in zoom-in-95">
                      <div className="px-4 py-2.5 border-b border-slate-100">
                        <div className="text-xs font-semibold text-slate-900">
                          {user?.firstName} {user?.lastName}
                        </div>
                        <div className="text-[11px] text-slate-500 truncate">{user?.email}</div>
                        <div className="flex items-center gap-1.5 mt-1.5">
                          <span className="inline-flex items-center gap-1 text-[10px] bg-emerald-50 text-emerald-700 font-medium px-2 py-0.5 rounded-full border border-emerald-200">
                            <UserCheck className="w-3 h-3" /> BVN & NIN Verified
                          </span>
                        </div>
                      </div>

                      <div className="py-1 text-xs text-slate-700">
                        <button
                          onClick={() => {
                            setCurrentTab('security');
                            setShowUserMenu(false);
                          }}
                          className="w-full px-4 py-2 text-left hover:bg-slate-50 flex items-center gap-2 cursor-pointer"
                        >
                          <ShieldCheck className="w-4 h-4 text-slate-400" />
                          Security & PIN Settings
                        </button>
                        <button
                          onClick={() => {
                            setCurrentTab('banks');
                            setShowUserMenu(false);
                          }}
                          className="w-full px-4 py-2 text-left hover:bg-slate-50 flex items-center gap-2 cursor-pointer"
                        >
                          <Building2 className="w-4 h-4 text-slate-400" />
                          Linked Nigerian Banks ({user ? '3' : '0'})
                        </button>
                        <button
                          onClick={() => {
                            setCurrentTab('transactions');
                            setShowUserMenu(false);
                          }}
                          className="w-full px-4 py-2 text-left hover:bg-slate-50 flex items-center gap-2 cursor-pointer"
                        >
                          <Lock className="w-4 h-4 text-slate-400" />
                          Double-Entry Ledger Log
                        </button>
                      </div>

                      <div className="pt-1 border-t border-slate-100">
                        <button
                          onClick={() => {
                            setShowFreezeConfirm(true);
                          }}
                          className="w-full px-4 py-2 text-left text-xs font-medium text-amber-700 hover:bg-amber-50 flex items-center gap-2 cursor-pointer"
                        >
                          <ShieldAlert className="w-4 h-4 text-amber-600" />
                          {user?.isWalletFrozen ? 'Wallet Frozen (Locked)' : 'Emergency Wallet Freeze'}
                        </button>
                        <button
                          onClick={() => {
                            logout();
                            setShowUserMenu(false);
                          }}
                          className="w-full px-4 py-2 text-left text-xs font-medium text-rose-600 hover:bg-rose-50 flex items-center gap-2 cursor-pointer"
                        >
                          <LogOut className="w-4 h-4" />
                          Sign Out
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  id="btn-login"
                  onClick={() => onOpenAuth('login')}
                  className="px-3.5 py-1.5 text-xs font-medium text-slate-700 hover:text-slate-900 transition-colors cursor-pointer"
                >
                  Log In
                </button>
                <button
                  id="btn-signup"
                  onClick={() => onOpenAuth('signup')}
                  className="px-4 py-1.5 text-xs font-medium bg-slate-900 hover:bg-slate-800 text-white rounded-xl shadow-xs transition-all cursor-pointer"
                >
                  Get Started
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Emergency Freeze Confirmation Modal */}
      {showFreezeConfirm && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-100 animate-in fade-in zoom-in-95">
            <div className="flex items-center gap-3 mb-4 text-amber-600">
              <div className="p-3 bg-amber-50 rounded-xl">
                <ShieldAlert className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-semibold text-slate-900 text-base">Confirm Emergency Freeze</h3>
                <p className="text-xs text-slate-500">Immediate account protection protocol</p>
              </div>
            </div>

            <p className="text-xs text-slate-600 mb-4 leading-relaxed">
              When activated, this will immediately halt all transfers, currency conversions, withdrawals,
              and bank linkages across all your multi-currency accounts (NGN, USD, GBP, EUR).
            </p>

            <div className="mb-4">
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Reason for Freeze (Optional)
              </label>
              <input
                type="text"
                value={freezeReasonInput}
                onChange={(e) => setFreezeReasonInput(e.target.value)}
                placeholder="e.g., Lost phone, suspicious activity"
                className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>

            <div className="flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setShowFreezeConfirm(false)}
                className="px-3.5 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleExecuteFreeze}
                className="px-4 py-2 text-xs font-medium bg-amber-600 hover:bg-amber-700 text-white rounded-xl shadow-sm transition-colors cursor-pointer"
              >
                Confirm & Freeze Wallet
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
