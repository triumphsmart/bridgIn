import { SupportedCurrency, ExchangeRate } from '../../types';

export interface BankMetadata {
  code: string;
  name: string;
  slug: string;
  logoColor: string;
  isPopular: boolean;
}

export interface BankAccountResolution {
  accountNumber: string;
  accountName: string;
  bankCode: string;
  bankName: string;
  isValid: boolean;
}

export interface BankProvider {
  getBanks(): Promise<BankMetadata[]>;
  resolveAccount(accountNumber: string, bankCode: string): Promise<BankAccountResolution>;
  initiateDirectDebit(accountNumber: string, amount: number, currency: SupportedCurrency): Promise<{ success: boolean; reference: string }>;
}

export interface FXProvider {
  getRates(): Promise<ExchangeRate[]>;
  getQuote(from: SupportedCurrency, to: SupportedCurrency, amount: number): Promise<{
    from: SupportedCurrency;
    to: SupportedCurrency;
    rate: number;
    providerRate: number;
    platformFee: number;
    fromAmount: number;
    toAmount: number;
    quoteId: string;
    expiresAt: number; // timestamp
  }>;
}

export interface KYCProvider {
  verifyBVN(bvn: string, firstName: string, lastName: string, dob: string): Promise<{
    verified: boolean;
    confidence: number;
    matchDetails: { nameMatch: boolean; dobMatch: boolean; phoneMatch: boolean };
    error?: string;
  }>;
  verifyNIN(nin: string): Promise<{ verified: boolean; matchDetails: { nameMatch: boolean } }>;
  verifyDocument(documentType: string, file: File | string): Promise<{ verified: boolean; extractedName?: string }>;
}

export interface NotificationProvider {
  sendSMS(phone: string, message: string): Promise<{ delivered: boolean }>;
  sendEmail(email: string, subject: string, body: string): Promise<{ delivered: boolean }>;
  sendSecurityAlert(userId: string, title: string, details: string): Promise<{ delivered: boolean }>;
}
