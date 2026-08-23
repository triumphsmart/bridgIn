export type SupportedCurrency = 'NGN' | 'USD' | 'GBP' | 'EUR';

export type KYCStatus = 'UNVERIFIED' | 'PENDING' | 'VERIFIED' | 'FAILED' | 'REVIEW_REQUIRED';

export type WalletStatus = 'ACTIVE' | 'LOCKED' | 'SUSPENDED' | 'CLOSED';

export type TransactionType =
  | 'DEPOSIT'
  | 'WITHDRAWAL'
  | 'TRANSFER'
  | 'CONVERSION'
  | 'FEE'
  | 'REFUND'
  | 'REVERSAL';

export type TransactionStatus =
  | 'PENDING'
  | 'PROCESSING'
  | 'COMPLETED'
  | 'FAILED'
  | 'REVERSED'
  | 'CANCELLED'
  | 'REVIEW';

export type RiskLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export type AdminRole = 'SUPER_ADMIN' | 'COMPLIANCE' | 'OPERATIONS' | 'SUPPORT' | 'RISK_ANALYST';

export interface UserProfile {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone: string;
  dateOfBirth?: string;
  address?: string;
  avatarUrl?: string;
  kycStatus: KYCStatus;
  kycLevel: 1 | 2 | 3;
  bvn?: string;
  nin?: string;
  documentType?: string;
  documentNumber?: string;
  isWalletFrozen: boolean;
  freezeReason?: string;
  createdAt: string;
  twoFactorEnabled: boolean;
  biometricsEnabled: boolean;
  hasPin: boolean;
  failedPinAttempts: number;
  pinLockedUntil?: string | null;
}

export interface WalletAccount {
  id: string;
  currency: SupportedCurrency;
  availableBalance: number; // in standard decimal representation
  pendingBalance: number;
  status: WalletStatus;
  virtualAccountDetails: {
    bankName: string;
    accountName: string;
    accountNumber: string;
    routingNumber?: string;
    sortCode?: string;
    iban?: string;
    swiftBic?: string;
    referenceCode: string;
  };
  dailyLimit: number;
  dailyUsed: number;
}

export interface LinkedBankAccount {
  id: string;
  bankName: string;
  bankCode: string;
  accountNumber: string; // Masked e.g. ****4521
  rawAccountNumber: string;
  accountName: string;
  isPrimary: boolean;
  status: 'ACTIVE' | 'UNVERIFIED' | 'SUSPENDED';
  linkedAt: string;
  logoColor: string;
}

export interface Beneficiary {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  currency: SupportedCurrency;
  bankName?: string;
  accountNumber?: string;
  sortCode?: string;
  iban?: string;
  isVerified: boolean;
  coolingOffUntil?: string; // Time until high-limit transfers are unlocked
  isCoolingOff: boolean;
  riskScore: 'LOW' | 'MEDIUM' | 'HIGH';
  lastUsedAt?: string;
  createdAt: string;
}

// Immutable Double-Entry Ledger Definition
export type LedgerAccountType =
  | 'ASSET_USER_WALLET'
  | 'LIABILITY_CUSTOMER_DEPOSIT'
  | 'ASSET_SETTLEMENT_CLEARING'
  | 'REVENUE_FX_SPREAD'
  | 'REVENUE_PLATFORM_FEE'
  | 'EQUITY_RESERVES';

export interface LedgerEntry {
  id: string;
  transactionId: string;
  accountNumber: string;
  accountType: LedgerAccountType;
  currency: SupportedCurrency;
  direction: 'DEBIT' | 'CREDIT';
  amount: number;
  description: string;
}

export interface LedgerTransaction {
  id: string;
  reference: string;
  idempotencyKey: string;
  userId: string;
  currency: SupportedCurrency;
  amount: number;
  sourceAccount: string;
  destinationAccount: string;
  type: TransactionType;
  status: TransactionStatus;
  feeAmount: number;
  exchangeRate?: number;
  targetCurrency?: SupportedCurrency;
  targetAmount?: number;
  provider: 'NIBSS_MOCK' | 'INTERSWITCH_MOCK' | 'STRIPE_FX_MOCK' | 'INTERNAL_LEDGER';
  providerReference?: string;
  entries: LedgerEntry[];
  metadata?: Record<string, any>;
  riskLevel: RiskLevel;
  riskReason?: string;
  createdAt: string;
  completedAt?: string;
}

export interface ExchangeRate {
  pair: string; // e.g. 'USD/NGN'
  base: SupportedCurrency;
  target: SupportedCurrency;
  rate: number;
  bid: number;
  ask: number;
  providerRate: number;
  spreadPercent: number;
  lastUpdated: string;
  change24h: number;
}

export interface DeviceSession {
  id: string;
  deviceName: string;
  browser: string;
  os: string;
  ipAddress: string;
  location: string;
  lastActive: string;
  isCurrent: boolean;
  isTrusted: boolean;
  createdAt: string;
}

export interface AuditLog {
  id: string;
  userId: string;
  action: string;
  ipAddress: string;
  device: string;
  result: 'SUCCESS' | 'FAILURE' | 'BLOCKED';
  metadata?: Record<string, any>;
  timestamp: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: 'TRANSACTION' | 'SECURITY' | 'KYC' | 'SYSTEM';
  isRead: boolean;
  createdAt: string;
  link?: string;
}

export interface ReconciliationRecord {
  id: string;
  reconciliationDate: string;
  currency: SupportedCurrency;
  internalLedgerBalance: number;
  providerSettlementBalance: number;
  discrepancy: number;
  status: 'MATCHED' | 'MISMATCH' | 'MISSING' | 'DUPLICATE' | 'PENDING_RECONCILIATION';
  matchedTransactionsCount: number;
  unmatchedTransactionsCount: number;
  lastReconciledAt: string;
}

export interface WebhookEvent {
  id: string;
  provider: 'NIBSS' | 'FLUTTERWAVE' | 'PAYSTACK' | 'STRIPE';
  eventType: string;
  idempotencyKey: string;
  payload: Record<string, any>;
  status: 'PROCESSED' | 'FAILED' | 'DUPLICATE_REJECTED';
  signatureVerified: boolean;
  createdAt: string;
}
