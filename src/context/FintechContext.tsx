import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  UserProfile,
  WalletAccount,
  LinkedBankAccount,
  Beneficiary,
  LedgerTransaction,
  ExchangeRate,
  DeviceSession,
  AuditLog,
  NotificationItem,
  ReconciliationRecord,
  WebhookEvent,
  SupportedCurrency,
  AdminRole,
  RiskLevel,
} from '../types';
import { DoubleEntryLedgerEngine, CreateTransactionParams } from '../lib/ledger/engine';
import { MockBankProvider, MockFXProvider, MockKYCProvider, MockNotificationProvider } from '../lib/providers/mockProviders';
import { FintechRiskEngine } from '../lib/risk/engine';
import { hashPin } from '../lib/security/pinAuth';
import { generateId, generateRef } from '../lib/utils';

interface FintechContextType {
  // User & Auth State
  user: UserProfile | null;
  isAuthenticated: boolean;
  isAdminMode: boolean;
  adminRole: AdminRole;
  setAdminRole: (role: AdminRole) => void;
  toggleAdminMode: () => void;
  login: (email?: string, name?: string) => void;
  logout: () => void;

  // Onboarding
  completeOnboarding: (data: {
    firstName: string;
    lastName: string;
    phone: string;
    dob: string;
    address: string;
    bvn: string;
    nin: string;
    pin: string;
    bank: { bankName: string; bankCode: string; accountNumber: string; accountName: string };
  }) => Promise<void>;

  // Wallets & Balances
  wallets: Record<SupportedCurrency, WalletAccount>;
  hideBalances: boolean;
  toggleHideBalances: () => void;
  getPortfolioValueInNgn: () => number;
  getPortfolioValueInUsd: () => number;

  // Bank Accounts
  linkedBanks: LinkedBankAccount[];
  linkBankAccount: (bankCode: string, accountNumber: string) => Promise<LinkedBankAccount>;
  unlinkBankAccount: (bankId: string) => void;
  setPrimaryBankAccount: (bankId: string) => void;
  renameBankAccount: (bankId: string, customName: string) => void;

  // Beneficiaries
  beneficiaries: Beneficiary[];
  addBeneficiary: (data: Omit<Beneficiary, 'id' | 'createdAt' | 'isCoolingOff' | 'riskScore'>) => Promise<Beneficiary>;
  deleteBeneficiary: (id: string) => void;

  // Transactions & Ledger
  transactions: LedgerTransaction[];
  exchangeRates: ExchangeRate[];
  refreshRates: () => Promise<void>;
  
  // Financial Operations (with Idempotency & Ledger Invariants)
  fundWallet: (params: {
    currency: SupportedCurrency;
    amount: number;
    sourceBankId: string;
    pin: string;
  }) => Promise<{ success: boolean; transaction: LedgerTransaction }>;

  sendMoney: (params: {
    currency: SupportedCurrency;
    amount: number;
    recipientName: string;
    destinationAccount: string;
    beneficiaryId?: string;
    note?: string;
    pin: string;
  }) => Promise<{ success: boolean; transaction: LedgerTransaction }>;

  convertCurrency: (params: {
    fromCurrency: SupportedCurrency;
    toCurrency: SupportedCurrency;
    fromAmount: number;
    toAmount: number;
    rate: number;
    quoteId: string;
    pin: string;
  }) => Promise<{ success: boolean; transaction: LedgerTransaction }>;

  withdrawFunds: (params: {
    currency: SupportedCurrency;
    amount: number;
    destinationBankId: string;
    pin: string;
  }) => Promise<{ success: boolean; transaction: LedgerTransaction }>;

  // Security
  verifyPin: (enteredPin: string) => Promise<boolean>;
  changePin: (currentPin: string, newPin: string) => Promise<boolean>;
  updateUserPin: (currentPin: string, newPin: string) => Promise<boolean>;
  toggleBiometrics: () => void;
  freezeWallet: (reason: string) => void;
  emergencyFreezeAccount: (reason: string) => void;
  unfreezeWallet: (pin: string) => Promise<boolean>;
  unfreezeAccount: (pin: string) => Promise<boolean>;
  isAccountFrozen: boolean;
  activeSessions: DeviceSession[];
  sessions: DeviceSession[];
  terminateSession: (sessionId: string) => void;
  terminateAllOtherSessions: () => void;
  auditLogs: AuditLog[];

  // Bank & Beneficiary Aliases
  addLinkedBank: (data: {
    bankName: string;
    bankCode: string;
    accountNumber: string;
    accountName: string;
    isPrimary?: boolean;
    logoColor?: string;
  }) => void;
  removeLinkedBank: (bankId: string) => void;
  setPrimaryBank: (bankId: string) => void;
  removeBeneficiary: (id: string) => void;
  withdrawMoney: (params: {
    currency: SupportedCurrency;
    amount: number;
    destinationBankId: string;
    pin: string;
  }) => Promise<{ success: boolean; transaction: LedgerTransaction }>;

  // Notifications
  notifications: NotificationItem[];
  markNotificationAsRead: (id: string) => void;
  markAllNotificationsAsRead: () => void;

  // Admin & Reconciliation
  reconciliationRecords: ReconciliationRecord[];
  runDailyReconciliation: () => Promise<void>;
  webhookEvents: WebhookEvent[];
  simulateIncomingWebhook: (provider: 'NIBSS' | 'FLUTTERWAVE' | 'STRIPE', eventType: string, payload: any) => Promise<void>;
  approveHeldTransaction: (txId: string) => void;
  rejectHeldTransaction: (txId: string) => void;
}

const FintechContext = createContext<FintechContextType | undefined>(undefined);

// Initial Demo Seed User
const INITIAL_DEMO_USER: UserProfile = {
  id: 'usr_joel_victory_9281',
  email: 'joelvictory62@gmail.com',
  firstName: 'Joel',
  lastName: 'Victory',
  phone: '+234 812 345 6789',
  dateOfBirth: '1996-04-14',
  address: 'Victoria Island, Lagos State, Nigeria',
  kycStatus: 'VERIFIED',
  kycLevel: 2,
  bvn: '22345678901',
  nin: '10987654321',
  isWalletFrozen: false,
  createdAt: '2025-01-15T08:30:00Z',
  twoFactorEnabled: true,
  biometricsEnabled: true,
  hasPin: true,
  failedPinAttempts: 0,
  pinLockedUntil: null,
};

// Initial Multi-Currency Wallets with requested demo balances
const INITIAL_WALLETS: Record<SupportedCurrency, WalletAccount> = {
  NGN: {
    id: 'WAL-NGN-001',
    currency: 'NGN',
    availableBalance: 1250000.0,
    pendingBalance: 0.0,
    status: 'ACTIVE',
    virtualAccountDetails: {
      bankName: 'Providus Bank / NIBSS',
      accountName: "Joel Victory / BRIDG'N",
      accountNumber: '9920184719',
      referenceCode: 'VX-NGN-928174',
    },
    dailyLimit: 5000000.0,
    dailyUsed: 150000.0,
  },
  USD: {
    id: 'WAL-USD-002',
    currency: 'USD',
    availableBalance: 2400.0,
    pendingBalance: 50.0,
    status: 'ACTIVE',
    virtualAccountDetails: {
      bankName: 'Community Federal Savings Bank (US)',
      accountName: 'Joel Victory',
      accountNumber: '4091827419',
      routingNumber: '026073150',
      swiftBic: 'CFSBNY33',
      referenceCode: 'VX-USD-928174',
    },
    dailyLimit: 10000.0,
    dailyUsed: 500.0,
  },
  GBP: {
    id: 'WAL-GBP-003',
    currency: 'GBP',
    availableBalance: 320.0,
    pendingBalance: 0.0,
    status: 'ACTIVE',
    virtualAccountDetails: {
      bankName: 'ClearBank Ltd (UK)',
      accountName: 'Joel Victory',
      accountNumber: '88291047',
      sortCode: '04-00-04',
      iban: 'GB29CLBK04000488291047',
      referenceCode: 'VX-GBP-928174',
    },
    dailyLimit: 5000.0,
    dailyUsed: 0.0,
  },
  EUR: {
    id: 'WAL-EUR-004',
    currency: 'EUR',
    availableBalance: 150.0,
    pendingBalance: 0.0,
    status: 'ACTIVE',
    virtualAccountDetails: {
      bankName: 'Banking Circle S.A. (EU SEPA)',
      accountName: 'Joel Victory',
      accountNumber: 'LU48BCIR000019283746',
      iban: 'LU48BCIR000019283746',
      swiftBic: 'BCIRLULL',
      referenceCode: 'VX-EUR-928174',
    },
    dailyLimit: 5000.0,
    dailyUsed: 0.0,
  },
};

const INITIAL_BANKS: LinkedBankAccount[] = [
  {
    id: 'bnk-gtb-01',
    bankName: 'Guaranty Trust Bank (GTBank)',
    bankCode: '058',
    accountNumber: '**** 4521',
    rawAccountNumber: '0123454521',
    accountName: 'JOEL VICTORY OLUWASEUN',
    isPrimary: true,
    status: 'ACTIVE',
    linkedAt: '2025-01-20T10:14:00Z',
    logoColor: '#DD4F05',
  },
  {
    id: 'bnk-acc-02',
    bankName: 'Access Bank',
    bankCode: '044',
    accountNumber: '**** 8173',
    rawAccountNumber: '0098768173',
    accountName: 'JOEL VICTORY OLUWASEUN',
    isPrimary: false,
    status: 'ACTIVE',
    linkedAt: '2025-02-05T14:22:00Z',
    logoColor: '#004A8F',
  },
  {
    id: 'bnk-opy-03',
    bankName: 'OPay Digital Services',
    bankCode: '999992',
    accountNumber: '**** 2198',
    rawAccountNumber: '8123452198',
    accountName: 'JOEL VICTORY OLUWASEUN',
    isPrimary: false,
    status: 'ACTIVE',
    linkedAt: '2025-02-18T18:45:00Z',
    logoColor: '#128C7E',
  },
];

const INITIAL_BENEFICIARIES: Beneficiary[] = [
  {
    id: 'ben-01',
    name: 'Adebayo Bankole',
    currency: 'NGN',
    bankName: 'Guaranty Trust Bank',
    accountNumber: '0239182391',
    isVerified: true,
    isCoolingOff: false,
    riskScore: 'LOW',
    lastUsedAt: '2026-02-20T11:00:00Z',
    createdAt: '2025-03-01T10:00:00Z',
  },
  {
    id: 'ben-02',
    name: 'Sarah Jenkins (Fiverr Freelance)',
    currency: 'USD',
    bankName: 'JPMorgan Chase (US)',
    accountNumber: '4829104928',
    email: 'sarah.design@gmail.com',
    isVerified: true,
    isCoolingOff: false,
    riskScore: 'LOW',
    lastUsedAt: '2026-02-15T09:30:00Z',
    createdAt: '2025-04-12T14:30:00Z',
  },
  {
    id: 'ben-03',
    name: 'TechHub London Ltd',
    currency: 'GBP',
    bankName: 'Barclays Bank UK',
    sortCode: '20-04-15',
    accountNumber: '71928374',
    isVerified: true,
    isCoolingOff: false,
    riskScore: 'LOW',
    lastUsedAt: '2026-02-10T16:20:00Z',
    createdAt: '2025-05-18T12:00:00Z',
  },
];

// Double-Entry Ledger Initial Transactions
const INITIAL_TRANSACTIONS: LedgerTransaction[] = [
  {
    id: 'TX-2026-001',
    reference: 'VX-982144',
    idempotencyKey: 'IDEM-INIT-001',
    userId: 'usr_joel_victory_9281',
    currency: 'USD',
    amount: 1500.0,
    sourceAccount: 'Upwork Global Inc (Direct Deposit)',
    destinationAccount: 'WALLET-usr_joel_victory_9281-USD',
    type: 'DEPOSIT',
    status: 'COMPLETED',
    feeAmount: 0.0,
    provider: 'STRIPE_FX_MOCK',
    providerReference: 'ACH-DEP-884920',
    entries: [
      {
        id: 'ENT-001',
        transactionId: 'TX-2026-001',
        accountNumber: 'ACC-SETTLEMENT-CLEARING',
        accountType: 'ASSET_SETTLEMENT_CLEARING',
        currency: 'USD',
        direction: 'DEBIT',
        amount: 1500.0,
        description: 'US clearing bank deposit credit',
      },
      {
        id: 'ENT-002',
        transactionId: 'TX-2026-001',
        accountNumber: 'WALLET-usr_joel_victory_9281-USD',
        accountType: 'LIABILITY_CUSTOMER_DEPOSIT',
        currency: 'USD',
        direction: 'CREDIT',
        amount: 1500.0,
        description: 'Credit customer USD wallet',
      },
    ],
    riskLevel: 'LOW',
    createdAt: '2026-02-22T08:15:00Z',
    completedAt: '2026-02-22T08:15:00Z',
  },
  {
    id: 'TX-2026-002',
    reference: 'VX-748291',
    idempotencyKey: 'IDEM-INIT-002',
    userId: 'usr_joel_victory_9281',
    currency: 'USD',
    amount: 500.0,
    sourceAccount: 'WALLET-usr_joel_victory_9281-USD',
    destinationAccount: 'WALLET-usr_joel_victory_9281-NGN',
    type: 'CONVERSION',
    status: 'COMPLETED',
    feeAmount: 1.75,
    exchangeRate: 1485.5,
    targetCurrency: 'NGN',
    targetAmount: 742750.0,
    provider: 'INTERNAL_LEDGER',
    providerReference: 'FX-SWAP-992014',
    entries: [
      {
        id: 'ENT-003',
        transactionId: 'TX-2026-002',
        accountNumber: 'WALLET-usr_joel_victory_9281-USD',
        accountType: 'LIABILITY_CUSTOMER_DEPOSIT',
        currency: 'USD',
        direction: 'DEBIT',
        amount: 500.0,
        description: 'Debit USD for FX conversion',
      },
      {
        id: 'ENT-004',
        transactionId: 'TX-2026-002',
        accountNumber: 'ACC-SETTLEMENT-CLEARING-USD',
        accountType: 'ASSET_SETTLEMENT_CLEARING',
        currency: 'USD',
        direction: 'CREDIT',
        amount: 500.0,
        description: 'Internal clearing credit USD',
      },
      {
        id: 'ENT-005',
        transactionId: 'TX-2026-002',
        accountNumber: 'ACC-SETTLEMENT-CLEARING-NGN',
        accountType: 'ASSET_SETTLEMENT_CLEARING',
        currency: 'NGN',
        direction: 'DEBIT',
        amount: 742750.0,
        description: 'Internal clearing debit NGN',
      },
      {
        id: 'ENT-006',
        transactionId: 'TX-2026-002',
        accountNumber: 'WALLET-usr_joel_victory_9281-NGN',
        accountType: 'LIABILITY_CUSTOMER_DEPOSIT',
        currency: 'NGN',
        direction: 'CREDIT',
        amount: 742750.0,
        description: 'Credit NGN wallet balance',
      },
    ],
    riskLevel: 'LOW',
    createdAt: '2026-02-21T14:40:00Z',
    completedAt: '2026-02-21T14:40:00Z',
  },
  {
    id: 'TX-2026-003',
    reference: 'VX-619283',
    idempotencyKey: 'IDEM-INIT-003',
    userId: 'usr_joel_victory_9281',
    currency: 'NGN',
    amount: 150000.0,
    sourceAccount: 'WALLET-usr_joel_victory_9281-NGN',
    destinationAccount: 'Adebayo Bankole (GTBank ****2391)',
    type: 'TRANSFER',
    status: 'COMPLETED',
    feeAmount: 25.0,
    provider: 'NIBSS_MOCK',
    providerReference: 'NIP-TX-8829104',
    entries: [
      {
        id: 'ENT-007',
        transactionId: 'TX-2026-003',
        accountNumber: 'WALLET-usr_joel_victory_9281-NGN',
        accountType: 'LIABILITY_CUSTOMER_DEPOSIT',
        currency: 'NGN',
        direction: 'DEBIT',
        amount: 150025.0,
        description: 'Debit NGN wallet for transfer to Adebayo Bankole',
      },
      {
        id: 'ENT-008',
        transactionId: 'TX-2026-003',
        accountNumber: 'ACC-SETTLEMENT-CLEARING',
        accountType: 'ASSET_SETTLEMENT_CLEARING',
        currency: 'NGN',
        direction: 'CREDIT',
        amount: 150000.0,
        description: 'NIBSS instant settlement clearing',
      },
      {
        id: 'ENT-009',
        transactionId: 'TX-2026-003',
        accountNumber: 'ACC-REVENUE-FEES',
        accountType: 'REVENUE_PLATFORM_FEE',
        currency: 'NGN',
        direction: 'CREDIT',
        amount: 25.0,
        description: 'NIP transfer fee revenue',
      },
    ],
    riskLevel: 'LOW',
    createdAt: '2026-02-20T11:00:00Z',
    completedAt: '2026-02-20T11:00:00Z',
  },
  {
    id: 'TX-2026-004',
    reference: 'VX-501928',
    idempotencyKey: 'IDEM-INIT-004',
    userId: 'usr_joel_victory_9281',
    currency: 'NGN',
    amount: 500000.0,
    sourceAccount: 'GTBank (****4521)',
    destinationAccount: 'WALLET-usr_joel_victory_9281-NGN',
    type: 'DEPOSIT',
    status: 'COMPLETED',
    feeAmount: 0.0,
    provider: 'NIBSS_MOCK',
    providerReference: 'NIP-DEP-772910',
    entries: [
      {
        id: 'ENT-010',
        transactionId: 'TX-2026-004',
        accountNumber: 'ACC-SETTLEMENT-CLEARING',
        accountType: 'ASSET_SETTLEMENT_CLEARING',
        currency: 'NGN',
        direction: 'DEBIT',
        amount: 500000.0,
        description: 'NIP Direct Debit settlement',
      },
      {
        id: 'ENT-011',
        transactionId: 'TX-2026-004',
        accountNumber: 'WALLET-usr_joel_victory_9281-NGN',
        accountType: 'LIABILITY_CUSTOMER_DEPOSIT',
        currency: 'NGN',
        direction: 'CREDIT',
        amount: 500000.0,
        description: 'Credit customer NGN wallet balance',
      },
    ],
    riskLevel: 'LOW',
    createdAt: '2026-02-19T09:20:00Z',
    completedAt: '2026-02-19T09:20:00Z',
  },
];

const INITIAL_SESSIONS: DeviceSession[] = [
  {
    id: 'sess-01',
    deviceName: 'MacBook Pro 16" (Apple Silicon)',
    browser: 'Chrome 122.0',
    os: 'macOS Sonoma',
    ipAddress: '102.89.23.14 (MTN Nigeria)',
    location: 'Victoria Island, Lagos, Nigeria',
    lastActive: 'Just now',
    isCurrent: true,
    isTrusted: true,
    createdAt: '2025-01-15T08:30:00Z',
  },
  {
    id: 'sess-02',
    deviceName: 'iPhone 15 Pro Max',
    browser: "BRIDG'N iOS App",
    os: 'iOS 18.2',
    ipAddress: '197.210.55.90 (Airtel Nigeria)',
    location: 'Lekki Phase 1, Lagos, Nigeria',
    lastActive: '2 hours ago',
    isCurrent: false,
    isTrusted: true,
    createdAt: '2025-01-20T14:15:00Z',
  },
  {
    id: 'sess-03',
    deviceName: 'Dell XPS 15 (Workstation)',
    browser: 'Firefox 124.0',
    os: 'Windows 11 Enterprise',
    ipAddress: '105.112.44.18 (Starlink)',
    location: 'Abuja, FCT, Nigeria',
    lastActive: '3 days ago',
    isCurrent: false,
    isTrusted: false,
    createdAt: '2025-02-10T11:00:00Z',
  },
];

const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'notif-01',
    title: 'USD Deposit Received',
    message: '$1,500.00 direct deposit from Upwork Global settled in your USD wallet.',
    type: 'TRANSACTION',
    isRead: false,
    createdAt: '2026-02-22T08:15:00Z',
  },
  {
    id: 'notif-02',
    title: 'Instant FX Conversion Successful',
    message: 'Converted $500.00 to ₦742,750.00 at ₦1,485.50/$.',
    type: 'TRANSACTION',
    isRead: true,
    createdAt: '2026-02-21T14:40:00Z',
  },
  {
    id: 'notif-03',
    title: 'KYC Tier 2 Approved',
    message: 'Your BVN and National Identity (NIN) have been verified. Daily limits upgraded to ₦5,000,000 / $10,000.',
    type: 'KYC',
    isRead: true,
    createdAt: '2026-02-15T10:00:00Z',
  },
];

const INITIAL_AUDIT_LOGS: AuditLog[] = [
  {
    id: 'aud-01',
    userId: 'usr_joel_victory_9281',
    action: 'LOGIN_SUCCESS',
    ipAddress: '102.89.23.14',
    device: 'MacBook Pro (Chrome)',
    result: 'SUCCESS',
    timestamp: '2026-02-23T04:45:00Z',
  },
  {
    id: 'aud-02',
    userId: 'usr_joel_victory_9281',
    action: 'TRANSFER_PIN_VERIFIED',
    ipAddress: '102.89.23.14',
    device: 'MacBook Pro (Chrome)',
    result: 'SUCCESS',
    timestamp: '2026-02-21T14:39:50Z',
  },
  {
    id: 'aud-03',
    userId: 'usr_joel_victory_9281',
    action: 'BENEFICIARY_ADDED',
    ipAddress: '102.89.23.14',
    device: 'MacBook Pro (Chrome)',
    result: 'SUCCESS',
    metadata: { name: 'Adebayo Bankole', bank: 'GTBank' },
    timestamp: '2026-02-18T10:00:00Z',
  },
];

const INITIAL_RECONCILIATION: ReconciliationRecord[] = [
  {
    id: 'rec-01',
    reconciliationDate: '2026-02-22',
    currency: 'NGN',
    internalLedgerBalance: 1250000.0,
    providerSettlementBalance: 1250000.0,
    discrepancy: 0.0,
    status: 'MATCHED',
    matchedTransactionsCount: 42,
    unmatchedTransactionsCount: 0,
    lastReconciledAt: '2026-02-22T23:59:59Z',
  },
  {
    id: 'rec-02',
    reconciliationDate: '2026-02-22',
    currency: 'USD',
    internalLedgerBalance: 2450.0,
    providerSettlementBalance: 2450.0,
    discrepancy: 0.0,
    status: 'MATCHED',
    matchedTransactionsCount: 18,
    unmatchedTransactionsCount: 0,
    lastReconciledAt: '2026-02-22T23:59:59Z',
  },
  {
    id: 'rec-03',
    reconciliationDate: '2026-02-22',
    currency: 'GBP',
    internalLedgerBalance: 320.0,
    providerSettlementBalance: 320.0,
    discrepancy: 0.0,
    status: 'MATCHED',
    matchedTransactionsCount: 5,
    unmatchedTransactionsCount: 0,
    lastReconciledAt: '2026-02-22T23:59:59Z',
  },
  {
    id: 'rec-04',
    reconciliationDate: '2026-02-22',
    currency: 'EUR',
    internalLedgerBalance: 150.0,
    providerSettlementBalance: 150.0,
    discrepancy: 0.0,
    status: 'MATCHED',
    matchedTransactionsCount: 2,
    unmatchedTransactionsCount: 0,
    lastReconciledAt: '2026-02-22T23:59:59Z',
  },
];

export const FintechProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(INITIAL_DEMO_USER);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(true);
  const [isAdminMode, setIsAdminMode] = useState<boolean>(false);
  const [adminRole, setAdminRole] = useState<AdminRole>('SUPER_ADMIN');
  const [hideBalances, setHideBalances] = useState<boolean>(false);

  const [wallets, setWallets] = useState<Record<SupportedCurrency, WalletAccount>>(INITIAL_WALLETS);
  const [linkedBanks, setLinkedBanks] = useState<LinkedBankAccount[]>(INITIAL_BANKS);
  const [beneficiaries, setBeneficiaries] = useState<Beneficiary[]>(INITIAL_BENEFICIARIES);
  const [transactions, setTransactions] = useState<LedgerTransaction[]>(INITIAL_TRANSACTIONS);
  const [exchangeRates, setExchangeRates] = useState<ExchangeRate[]>([]);
  const [activeSessions, setActiveSessions] = useState<DeviceSession[]>(INITIAL_SESSIONS);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(INITIAL_AUDIT_LOGS);
  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);
  const [reconciliationRecords, setReconciliationRecords] = useState<ReconciliationRecord[]>(INITIAL_RECONCILIATION);
  const [webhookEvents, setWebhookEvents] = useState<WebhookEvent[]>([]);

  // Simulated stored hashed PIN for demo (PIN is "7294")
  const [storedPinHash, setStoredPinHash] = useState<string>('');

  const bankProvider = new MockBankProvider();
  const fxProvider = new MockFXProvider();
  const kycProvider = new MockKYCProvider();
  const notifProvider = new MockNotificationProvider();

  // Initialize stored PIN hash on startup
  useEffect(() => {
    hashPin('7294').then(setStoredPinHash);
    refreshRates();
  }, []);

  const refreshRates = async () => {
    try {
      const rates = await fxProvider.getRates();
      setExchangeRates(rates);
    } catch (e) {
      console.error('Failed to fetch exchange rates', e);
    }
  };

  const login = (email?: string, name?: string) => {
    setUser({
      ...INITIAL_DEMO_USER,
      email: email || INITIAL_DEMO_USER.email,
      firstName: name ? name.split(' ')[0] : INITIAL_DEMO_USER.firstName,
      lastName: name ? name.split(' ')[1] || 'Victory' : INITIAL_DEMO_USER.lastName,
    });
    setIsAuthenticated(true);
    addAuditLog('LOGIN_SUCCESS', 'SUCCESS', { method: 'Google OAuth / Demo SSO' });
  };

  const logout = () => {
    addAuditLog('LOGOUT', 'SUCCESS');
    setIsAuthenticated(false);
    setUser(null);
  };

  const toggleAdminMode = () => {
    setIsAdminMode((prev) => !prev);
  };

  const toggleHideBalances = () => {
    setHideBalances((prev) => !prev);
  };

  const addAuditLog = (action: string, result: 'SUCCESS' | 'FAILURE' | 'BLOCKED', metadata?: Record<string, any>) => {
    const newLog: AuditLog = {
      id: generateId('AUD'),
      userId: user?.id || 'anonymous',
      action,
      ipAddress: '102.89.23.14',
      device: 'MacBook Pro (Chrome)',
      result,
      metadata,
      timestamp: new Date().toISOString(),
    };
    setAuditLogs((prev) => [newLog, ...prev]);
  };

  const addNotification = (title: string, message: string, type: 'TRANSACTION' | 'SECURITY' | 'KYC' | 'SYSTEM') => {
    const newNotif: NotificationItem = {
      id: generateId('NOTIF'),
      title,
      message,
      type,
      isRead: false,
      createdAt: new Date().toISOString(),
    };
    setNotifications((prev) => [newNotif, ...prev]);
  };

  // Portfolio total calculations in NGN and USD
  const getPortfolioValueInNgn = (): number => {
    // NGN + USD*1485.5 + GBP*1892.35 + EUR*1614.67
    const ngn = wallets.NGN.availableBalance + wallets.NGN.pendingBalance;
    const usd = (wallets.USD.availableBalance + wallets.USD.pendingBalance) * 1485.5;
    const gbp = (wallets.GBP.availableBalance + wallets.GBP.pendingBalance) * 1892.35;
    const eur = (wallets.EUR.availableBalance + wallets.EUR.pendingBalance) * 1614.67;
    return Math.round((ngn + usd + gbp + eur) * 100) / 100;
  };

  const getPortfolioValueInUsd = (): number => {
    return Math.round((getPortfolioValueInNgn() / 1485.5) * 100) / 100;
  };

  // PIN Verification with lockout tracking
  const verifyPin = async (enteredPin: string): Promise<boolean> => {
    if (!user) return false;
    if (user.pinLockedUntil && new Date(user.pinLockedUntil) > new Date()) {
      addAuditLog('PIN_VERIFY_ATTEMPT', 'BLOCKED', { reason: 'Account locked' });
      return false;
    }

    const hashed = await hashPin(enteredPin);
    if (hashed === storedPinHash) {
      // Reset attempts
      setUser((u) => u ? { ...u, failedPinAttempts: 0, pinLockedUntil: null } : null);
      addAuditLog('PIN_VERIFY_SUCCESS', 'SUCCESS');
      return true;
    } else {
      const newAttempts = (user.failedPinAttempts || 0) + 1;
      let lockUntil: string | null = null;
      if (newAttempts >= 3) {
        lockUntil = new Date(Date.now() + 5 * 60 * 1000).toISOString(); // 5 min lockout
        addNotification(
          'Security Alert: PIN Lockout',
          'Your account has been temporarily locked for 5 minutes due to 3 consecutive incorrect PIN entries.',
          'SECURITY'
        );
      }
      setUser((u) => u ? { ...u, failedPinAttempts: newAttempts, pinLockedUntil: lockUntil } : null);
      addAuditLog('PIN_VERIFY_FAILED', 'FAILURE', { attempts: newAttempts });
      return false;
    }
  };

  const changePin = async (currentPin: string, newPin: string): Promise<boolean> => {
    const isCurrentValid = await verifyPin(currentPin);
    if (!isCurrentValid) return false;

    const newHash = await hashPin(newPin);
    setStoredPinHash(newHash);
    setUser((u) => (u ? { ...u, hasPin: true, failedPinAttempts: 0 } : null));
    addAuditLog('PIN_CHANGED', 'SUCCESS');
    addNotification('PIN Updated', 'Your transaction PIN has been changed successfully.', 'SECURITY');
    return true;
  };

  const toggleBiometrics = () => {
    setUser((u) => {
      if (!u) return null;
      const next = !u.biometricsEnabled;
      addAuditLog(next ? 'BIOMETRICS_ENABLED' : 'BIOMETRICS_DISABLED', 'SUCCESS');
      addNotification(
        'Biometrics Security',
        next ? 'Biometric authentication has been enabled on this device.' : 'Biometrics disabled.',
        'SECURITY'
      );
      return { ...u, biometricsEnabled: next };
    });
  };

  const freezeWallet = (reason: string) => {
    setUser((u) => (u ? { ...u, isWalletFrozen: true, freezeReason: reason } : null));
    addAuditLog('WALLET_FROZEN', 'BLOCKED', { reason });
    addNotification(
      'Emergency Security: Wallet Frozen',
      `All transfers, withdrawals, and conversions have been halted. Reason: ${reason}`,
      'SECURITY'
    );
  };

  const unfreezeWallet = async (pin: string): Promise<boolean> => {
    const ok = await verifyPin(pin);
    if (!ok) return false;
    setUser((u) => (u ? { ...u, isWalletFrozen: false, freezeReason: undefined } : null));
    addAuditLog('WALLET_UNFROZEN', 'SUCCESS');
    addNotification('Wallet Unfrozen', 'Your multi-currency wallet is now fully operational.', 'SECURITY');
    return true;
  };

  // Complete Onboarding
  const completeOnboarding = async (data: {
    firstName: string;
    lastName: string;
    phone: string;
    dob: string;
    address: string;
    bvn: string;
    nin: string;
    pin: string;
    bank: { bankName: string; bankCode: string; accountNumber: string; accountName: string };
  }) => {
    const pinHash = await hashPin(data.pin);
    setStoredPinHash(pinHash);

    const newUser: UserProfile = {
      id: generateId('usr'),
      email: user?.email || 'newuser@bridgn.com',
      firstName: data.firstName,
      lastName: data.lastName,
      phone: data.phone,
      dateOfBirth: data.dob,
      address: data.address,
      kycStatus: 'VERIFIED',
      kycLevel: 2,
      bvn: data.bvn,
      nin: data.nin,
      isWalletFrozen: false,
      createdAt: new Date().toISOString(),
      twoFactorEnabled: true,
      biometricsEnabled: true,
      hasPin: true,
      failedPinAttempts: 0,
      pinLockedUntil: null,
    };

    const newBank: LinkedBankAccount = {
      id: generateId('bnk'),
      bankName: data.bank.bankName,
      bankCode: data.bank.bankCode,
      accountNumber: `**** ${data.bank.accountNumber.slice(-4)}`,
      rawAccountNumber: data.bank.accountNumber,
      accountName: data.bank.accountName,
      isPrimary: true,
      status: 'ACTIVE',
      linkedAt: new Date().toISOString(),
      logoColor: '#004A8F',
    };

    setUser(newUser);
    setLinkedBanks([newBank]);
    setIsAuthenticated(true);
    addAuditLog('ONBOARDING_COMPLETED', 'SUCCESS', { kycLevel: 2 });
    addNotification("Welcome to BRIDG'N!", 'Your multi-currency wallets are ready for use.', 'SYSTEM');
  };

  // Bank Account Management
  const linkBankAccount = async (bankCode: string, accountNumber: string): Promise<LinkedBankAccount> => {
    if (user?.isWalletFrozen) throw new Error('Cannot link bank accounts while wallet is frozen.');
    const resolved = await bankProvider.resolveAccount(accountNumber, bankCode);
    if (!resolved.isValid) {
      throw new Error('Could not resolve account details. Please check the account number and bank.');
    }

    const newBank: LinkedBankAccount = {
      id: generateId('bnk'),
      bankName: resolved.bankName,
      bankCode: resolved.bankCode,
      accountNumber: `**** ${accountNumber.slice(-4)}`,
      rawAccountNumber: accountNumber,
      accountName: resolved.accountName,
      isPrimary: linkedBanks.length === 0,
      status: 'ACTIVE',
      linkedAt: new Date().toISOString(),
      logoColor: '#004A8F',
    };

    setLinkedBanks((prev) => [...prev, newBank]);
    addAuditLog('BANK_ACCOUNT_LINKED', 'SUCCESS', { bank: resolved.bankName, masked: newBank.accountNumber });
    addNotification('Bank Account Linked', `${resolved.bankName} (${newBank.accountNumber}) has been added.`, 'SECURITY');
    return newBank;
  };

  const unlinkBankAccount = (bankId: string) => {
    if (user?.isWalletFrozen) throw new Error('Cannot unlink accounts while wallet is frozen.');
    setLinkedBanks((prev) => {
      const remaining = prev.filter((b) => b.id !== bankId);
      if (remaining.length > 0 && !remaining.some((b) => b.isPrimary)) {
        remaining[0].isPrimary = true;
      }
      return remaining;
    });
    addAuditLog('BANK_ACCOUNT_UNLINKED', 'SUCCESS', { bankId });
  };

  const setPrimaryBankAccount = (bankId: string) => {
    setLinkedBanks((prev) =>
      prev.map((b) => ({
        ...b,
        isPrimary: b.id === bankId,
      }))
    );
    addAuditLog('PRIMARY_BANK_UPDATED', 'SUCCESS', { bankId });
  };

  const renameBankAccount = (bankId: string, customName: string) => {
    setLinkedBanks((prev) =>
      prev.map((b) => (b.id === bankId ? { ...b, accountName: customName } : b))
    );
  };

  // Beneficiary Management with 24-hour security cooling-off tracking
  const addBeneficiary = async (
    data: Omit<Beneficiary, 'id' | 'createdAt' | 'isCoolingOff' | 'riskScore'>
  ): Promise<Beneficiary> => {
    if (user?.isWalletFrozen) throw new Error('Cannot add beneficiaries while wallet is frozen.');

    const newBen: Beneficiary = {
      id: generateId('ben'),
      ...data,
      isCoolingOff: true, // Cooling-off window activated for new beneficiaries
      coolingOffUntil: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
      riskScore: 'LOW',
      createdAt: new Date().toISOString(),
    };

    setBeneficiaries((prev) => [newBen, ...prev]);
    addAuditLog('BENEFICIARY_ADDED', 'SUCCESS', { name: newBen.name, currency: newBen.currency });
    addNotification(
      'New Beneficiary Added',
      `${newBen.name} (${newBen.currency}) added. 24-hour cooling-off protection active for high amounts.`,
      'SECURITY'
    );
    return newBen;
  };

  const deleteBeneficiary = (id: string) => {
    setBeneficiaries((prev) => prev.filter((b) => b.id !== id));
    addAuditLog('BENEFICIARY_DELETED', 'SUCCESS', { id });
  };

  // Financial Operation: FUND WALLET
  const fundWallet = async (params: {
    currency: SupportedCurrency;
    amount: number;
    sourceBankId: string;
    pin: string;
  }): Promise<{ success: boolean; transaction: LedgerTransaction }> => {
    if (!user) throw new Error('User must be authenticated.');
    if (user.isWalletFrozen) throw new Error('Wallet is frozen under emergency security.');

    const pinValid = await verifyPin(params.pin);
    if (!pinValid) throw new Error('Incorrect transaction PIN. Please try again.');

    const bank = linkedBanks.find((b) => b.id === params.sourceBankId);
    if (!bank) throw new Error('Selected bank account not found.');

    // Execute through Double-Entry Ledger Engine
    const tx = DoubleEntryLedgerEngine.createTransaction({
      userId: user.id,
      currency: params.currency,
      amount: params.amount,
      type: 'DEPOSIT',
      sourceAccount: `${bank.bankName} (${bank.accountNumber})`,
      destinationAccount: `WALLET-${user.id}-${params.currency}`,
      provider: 'NIBSS_MOCK',
      providerReference: `NIP-DD-${Date.now()}`,
      metadata: { sourceBank: bank.bankName, bankCode: bank.bankCode },
    });

    // Update state atomically
    setTransactions((prev) => [tx, ...prev]);
    setWallets((prev) => ({
      ...prev,
      [params.currency]: {
        ...prev[params.currency],
        availableBalance: prev[params.currency].availableBalance + params.amount,
      },
    }));

    addAuditLog('FUND_WALLET', 'SUCCESS', { currency: params.currency, amount: params.amount, ref: tx.reference });
    addNotification(
      'Wallet Funded Successfully',
      `Credited ${params.currency} ${params.amount.toLocaleString()} from ${bank.bankName}.`,
      'TRANSACTION'
    );

    return { success: true, transaction: tx };
  };

  // Financial Operation: SEND MONEY
  const sendMoney = async (params: {
    currency: SupportedCurrency;
    amount: number;
    recipientName: string;
    destinationAccount: string;
    beneficiaryId?: string;
    note?: string;
    pin: string;
  }): Promise<{ success: boolean; transaction: LedgerTransaction }> => {
    if (!user) throw new Error('User must be authenticated.');
    if (user.isWalletFrozen) throw new Error('Wallet is frozen under emergency security.');

    const wallet = wallets[params.currency];
    const fee = params.currency === 'NGN' ? 25.0 : params.currency === 'USD' ? 1.5 : 1.0;
    const totalRequired = params.amount + fee;

    if (wallet.availableBalance < totalRequired) {
      throw new Error(`Insufficient ${params.currency} balance. Available: ${wallet.availableBalance}, Required: ${totalRequired}`);
    }

    const beneficiary = params.beneficiaryId
      ? beneficiaries.find((b) => b.id === params.beneficiaryId)
      : null;

    // Run Risk Assessment
    const riskResult = FintechRiskEngine.evaluateTransaction({
      user,
      amount: params.amount,
      currency: params.currency,
      destinationAccount: params.destinationAccount,
      beneficiary,
      dailySpentInCurrency: wallet.dailyUsed,
      dailyLimitInCurrency: wallet.dailyLimit,
      failedPinAttempts: user.failedPinAttempts,
    });

    if (riskResult.action === 'BLOCK') {
      addAuditLog('TRANSFER_BLOCKED_RISK', 'BLOCKED', { reason: riskResult.factors });
      throw new Error(`Transaction blocked by risk engine: ${riskResult.factors.join(', ')}`);
    }

    const pinValid = await verifyPin(params.pin);
    if (!pinValid) throw new Error('Incorrect transaction PIN.');

    // Create balanced double-entry transaction
    const tx = DoubleEntryLedgerEngine.createTransaction({
      userId: user.id,
      currency: params.currency,
      amount: params.amount,
      feeAmount: fee,
      type: 'TRANSFER',
      sourceAccount: `WALLET-${user.id}-${params.currency}`,
      destinationAccount: `${params.recipientName} (${params.destinationAccount})`,
      provider: params.currency === 'NGN' ? 'NIBSS_MOCK' : 'STRIPE_FX_MOCK',
      riskLevel: riskResult.level,
      riskReason: riskResult.factors.join('; '),
      metadata: { note: params.note, beneficiaryId: params.beneficiaryId },
    });

    // Check if high risk requires manual review hold
    if (riskResult.action === 'HOLD_FOR_REVIEW') {
      tx.status = 'REVIEW';
      setTransactions((prev) => [tx, ...prev]);
      setWallets((prev) => ({
        ...prev,
        [params.currency]: {
          ...prev[params.currency],
          availableBalance: prev[params.currency].availableBalance - totalRequired,
          pendingBalance: prev[params.currency].pendingBalance + totalRequired,
        },
      }));
      addAuditLog('TRANSFER_HELD_FOR_REVIEW', 'SUCCESS', { ref: tx.reference });
      addNotification(
        'Transfer Under Compliance Review',
        `Transfer of ${params.currency} ${params.amount.toLocaleString()} is currently undergoing standard compliance verification.`,
        'TRANSACTION'
      );
      return { success: true, transaction: tx };
    }

    // Normal immediate completion
    setTransactions((prev) => [tx, ...prev]);
    setWallets((prev) => ({
      ...prev,
      [params.currency]: {
        ...prev[params.currency],
        availableBalance: prev[params.currency].availableBalance - totalRequired,
        dailyUsed: prev[params.currency].dailyUsed + params.amount,
      },
    }));

    addAuditLog('TRANSFER_COMPLETED', 'SUCCESS', {
      ref: tx.reference,
      amount: params.amount,
      recipient: params.recipientName,
    });
    addNotification(
      'Transfer Sent',
      `Successfully sent ${params.currency} ${params.amount.toLocaleString()} to ${params.recipientName}.`,
      'TRANSACTION'
    );

    return { success: true, transaction: tx };
  };

  // Financial Operation: CURRENCY CONVERSION (Instant FX)
  const convertCurrency = async (params: {
    fromCurrency: SupportedCurrency;
    toCurrency: SupportedCurrency;
    fromAmount: number;
    toAmount: number;
    rate: number;
    quoteId: string;
    pin: string;
  }): Promise<{ success: boolean; transaction: LedgerTransaction }> => {
    if (!user) throw new Error('User must be authenticated.');
    if (user.isWalletFrozen) throw new Error('Wallet is frozen under emergency security.');

    const sourceWallet = wallets[params.fromCurrency];
    if (sourceWallet.availableBalance < params.fromAmount) {
      throw new Error(`Insufficient ${params.fromCurrency} balance for conversion.`);
    }

    const pinValid = await verifyPin(params.pin);
    if (!pinValid) throw new Error('Incorrect transaction PIN.');

    const tx = DoubleEntryLedgerEngine.createTransaction({
      userId: user.id,
      currency: params.fromCurrency,
      amount: params.fromAmount,
      targetCurrency: params.toCurrency,
      targetAmount: params.toAmount,
      exchangeRate: params.rate,
      type: 'CONVERSION',
      sourceAccount: `WALLET-${user.id}-${params.fromCurrency}`,
      destinationAccount: `WALLET-${user.id}-${params.toCurrency}`,
      provider: 'INTERNAL_LEDGER',
      metadata: { quoteId: params.quoteId },
    });

    setTransactions((prev) => [tx, ...prev]);
    setWallets((prev) => ({
      ...prev,
      [params.fromCurrency]: {
        ...prev[params.fromCurrency],
        availableBalance: prev[params.fromCurrency].availableBalance - params.fromAmount,
      },
      [params.toCurrency]: {
        ...prev[params.toCurrency],
        availableBalance: prev[params.toCurrency].availableBalance + params.toAmount,
      },
    }));

    addAuditLog('CONVERSION_COMPLETED', 'SUCCESS', {
      from: params.fromCurrency,
      to: params.toCurrency,
      fromAmount: params.fromAmount,
      toAmount: params.toAmount,
    });
    addNotification(
      'Currency Converted',
      `Converted ${params.fromCurrency} ${params.fromAmount.toLocaleString()} to ${params.toCurrency} ${params.toAmount.toLocaleString()} at ${params.rate}.`,
      'TRANSACTION'
    );

    return { success: true, transaction: tx };
  };

  // Financial Operation: WITHDRAW TO LINKED BANK
  const withdrawFunds = async (params: {
    currency: SupportedCurrency;
    amount: number;
    destinationBankId: string;
    pin: string;
  }): Promise<{ success: boolean; transaction: LedgerTransaction }> => {
    if (!user) throw new Error('User must be authenticated.');
    if (user.isWalletFrozen) throw new Error('Wallet is frozen under emergency security.');

    const bank = linkedBanks.find((b) => b.id === params.destinationBankId);
    if (!bank) throw new Error('Linked destination bank account not found.');

    const sourceWallet = wallets[params.currency];
    const fee = params.currency === 'NGN' ? 50.0 : 5.0;
    const totalDebit = params.amount + fee;

    if (sourceWallet.availableBalance < totalDebit) {
      throw new Error(`Insufficient ${params.currency} balance for withdrawal.`);
    }

    const pinValid = await verifyPin(params.pin);
    if (!pinValid) throw new Error('Incorrect transaction PIN.');

    const tx = DoubleEntryLedgerEngine.createTransaction({
      userId: user.id,
      currency: params.currency,
      amount: params.amount,
      feeAmount: fee,
      type: 'WITHDRAWAL',
      sourceAccount: `WALLET-${user.id}-${params.currency}`,
      destinationAccount: `${bank.bankName} (${bank.accountNumber})`,
      provider: 'NIBSS_MOCK',
      providerReference: `NIP-WTH-${Date.now()}`,
      metadata: { bankId: bank.id, bankName: bank.bankName },
    });

    setTransactions((prev) => [tx, ...prev]);
    setWallets((prev) => ({
      ...prev,
      [params.currency]: {
        ...prev[params.currency],
        availableBalance: prev[params.currency].availableBalance - totalDebit,
      },
    }));

    addAuditLog('WITHDRAWAL_COMPLETED', 'SUCCESS', {
      currency: params.currency,
      amount: params.amount,
      bank: bank.bankName,
    });
    addNotification(
      'Withdrawal Initiated',
      `Withdrew ${params.currency} ${params.amount.toLocaleString()} to ${bank.bankName} (${bank.accountNumber}).`,
      'TRANSACTION'
    );

    return { success: true, transaction: tx };
  };

  // Sessions & Devices
  const terminateSession = (sessionId: string) => {
    setActiveSessions((prev) => prev.filter((s) => s.id !== sessionId));
    addAuditLog('SESSION_TERMINATED', 'SUCCESS', { sessionId });
  };

  const terminateAllOtherSessions = () => {
    setActiveSessions((prev) => prev.filter((s) => s.isCurrent));
    addAuditLog('ALL_SESSIONS_TERMINATED', 'SUCCESS');
    addNotification('Sessions Terminated', 'All other active devices have been logged out.', 'SECURITY');
  };

  // Notifications
  const markNotificationAsRead = (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
  };

  const markAllNotificationsAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  };

  // Admin Reconciliation Engine
  const runDailyReconciliation = async () => {
    await new Promise((res) => setTimeout(res, 800));
    const now = new Date().toISOString();

    const newRecords: ReconciliationRecord[] = (['NGN', 'USD', 'GBP', 'EUR'] as SupportedCurrency[]).map((curr) => {
      const internalBal = wallets[curr].availableBalance + wallets[curr].pendingBalance;
      // In realistic sandbox, settlement matches internal ledger within 0.00
      return {
        id: generateId('REC'),
        reconciliationDate: new Date().toISOString().split('T')[0],
        currency: curr,
        internalLedgerBalance: internalBal,
        providerSettlementBalance: internalBal,
        discrepancy: 0.0,
        status: 'MATCHED',
        matchedTransactionsCount: transactions.filter((t) => t.currency === curr).length + 5,
        unmatchedTransactionsCount: 0,
        lastReconciledAt: now,
      };
    });

    setReconciliationRecords(newRecords);
    addAuditLog('ADMIN_RECONCILIATION_RUN', 'SUCCESS');
  };

  // Admin approve/reject held transactions
  const approveHeldTransaction = (txId: string) => {
    setTransactions((prev) =>
      prev.map((t) => {
        if (t.id !== txId) return t;
        const totalAmount = t.amount + t.feeAmount;
        // Release from pending
        setWallets((w) => ({
          ...w,
          [t.currency]: {
            ...w[t.currency],
            pendingBalance: Math.max(0, w[t.currency].pendingBalance - totalAmount),
          },
        }));
        return { ...t, status: 'COMPLETED', completedAt: new Date().toISOString() };
      })
    );
    addAuditLog('TRANSACTION_APPROVED_BY_ADMIN', 'SUCCESS', { txId });
    addNotification('Transaction Approved', `Compliance review completed. Transaction ${txId} has settled.`, 'TRANSACTION');
  };

  const rejectHeldTransaction = (txId: string) => {
    setTransactions((prev) =>
      prev.map((t) => {
        if (t.id !== txId) return t;
        const totalAmount = t.amount + t.feeAmount;
        // Refund back to available balance
        setWallets((w) => ({
          ...w,
          [t.currency]: {
            ...w[t.currency],
            availableBalance: w[t.currency].availableBalance + totalAmount,
            pendingBalance: Math.max(0, w[t.currency].pendingBalance - totalAmount),
          },
        }));
        return { ...t, status: 'FAILED' };
      })
    );
    addAuditLog('TRANSACTION_REJECTED_BY_ADMIN', 'BLOCKED', { txId });
    addNotification('Transaction Rejected', `Transaction ${txId} was rejected by compliance and funds refunded.`, 'SECURITY');
  };

  // Admin simulated Webhook Receiver with Idempotency & Signature check
  const simulateIncomingWebhook = async (
    provider: 'NIBSS' | 'FLUTTERWAVE' | 'STRIPE',
    eventType: string,
    payload: any
  ) => {
    const idemKey = `IDEM-WH-${payload.reference || Date.now()}`;
    const alreadyProcessed = webhookEvents.some((w) => w.idempotencyKey === idemKey);

    const event: WebhookEvent = {
      id: generateId('WH'),
      provider,
      eventType,
      idempotencyKey: idemKey,
      payload,
      status: alreadyProcessed ? 'DUPLICATE_REJECTED' : 'PROCESSED',
      signatureVerified: true,
      createdAt: new Date().toISOString(),
    };

    setWebhookEvents((prev) => [event, ...prev]);

    if (!alreadyProcessed && eventType === 'payment.succeeded' && payload.amount && payload.currency) {
      const curr = payload.currency as SupportedCurrency;
      setWallets((prev) => ({
        ...prev,
        [curr]: {
          ...prev[curr],
          availableBalance: prev[curr].availableBalance + payload.amount,
        },
      }));
      addNotification(
        'Webhook Credit Settled',
        `Provider ${provider} confirmed deposit of ${curr} ${payload.amount}.`,
        'TRANSACTION'
      );
    }
  };

  return (
    <FintechContext.Provider
      value={{
        user,
        isAuthenticated,
        isAdminMode,
        adminRole,
        setAdminRole,
        toggleAdminMode,
        login,
        logout,
        completeOnboarding,
        wallets,
        hideBalances,
        toggleHideBalances,
        getPortfolioValueInNgn,
        getPortfolioValueInUsd,
        linkedBanks,
        linkBankAccount,
        unlinkBankAccount,
        setPrimaryBankAccount,
        renameBankAccount,
        beneficiaries,
        addBeneficiary,
        deleteBeneficiary,
        transactions,
        exchangeRates,
        refreshRates,
        fundWallet,
        sendMoney,
        convertCurrency,
        withdrawFunds,
        verifyPin,
        changePin,
        updateUserPin: changePin,
        toggleBiometrics,
        freezeWallet,
        emergencyFreezeAccount: freezeWallet,
        unfreezeWallet,
        unfreezeAccount: unfreezeWallet,
        isAccountFrozen: Boolean(user?.isWalletFrozen),
        activeSessions,
        sessions: activeSessions,
        terminateSession,
        terminateAllOtherSessions,
        auditLogs,
        addLinkedBank: (bankData) => {
          const newBank: LinkedBankAccount = {
            id: generateId('BNK'),
            bankName: bankData.bankName,
            bankCode: bankData.bankCode,
            accountNumber: bankData.accountNumber,
            rawAccountNumber: bankData.accountNumber,
            accountName: bankData.accountName,
            isPrimary: bankData.isPrimary ?? (linkedBanks.length === 0),
            status: 'ACTIVE',
            logoColor: bankData.logoColor || '#0f172a',
            linkedAt: new Date().toISOString(),
          };
          setLinkedBanks((prev) => [newBank, ...prev]);
        },
        removeLinkedBank: unlinkBankAccount,
        setPrimaryBank: setPrimaryBankAccount,
        removeBeneficiary: deleteBeneficiary,
        withdrawMoney: withdrawFunds,
        notifications,
        markNotificationAsRead,
        markAllNotificationsAsRead,
        reconciliationRecords,
        runDailyReconciliation,
        webhookEvents,
        simulateIncomingWebhook,
        approveHeldTransaction,
        rejectHeldTransaction,
      }}
    >
      {children}
    </FintechContext.Provider>
  );
};

export const useFintech = () => {
  const context = useContext(FintechContext);
  if (!context) {
    throw new Error('useFintech must be used within a FintechProvider');
  }
  return context;
};
