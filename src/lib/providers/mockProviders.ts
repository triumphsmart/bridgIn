import { SupportedCurrency, ExchangeRate } from '../../types';
import {
  BankProvider,
  BankMetadata,
  BankAccountResolution,
  FXProvider,
  KYCProvider,
  NotificationProvider,
} from './interfaces';

export const NIGERIAN_BANKS: BankMetadata[] = [
  { code: '058', name: 'Guaranty Trust Bank (GTBank)', slug: 'gtbank', logoColor: '#DD4F05', isPopular: true },
  { code: '044', name: 'Access Bank', slug: 'access', logoColor: '#004A8F', isPopular: true },
  { code: '999992', name: 'OPay Digital Services', slug: 'opay', logoColor: '#128C7E', isPopular: true },
  { code: '057', name: 'Zenith Bank', slug: 'zenith', logoColor: '#8B0000', isPopular: true },
  { code: '50211', name: 'Kuda Microfinance Bank', slug: 'kuda', logoColor: '#40196D', isPopular: true },
  { code: '011', name: 'First Bank of Nigeria', slug: 'firstbank', logoColor: '#002B49', isPopular: true },
  { code: '033', name: 'United Bank for Africa (UBA)', slug: 'uba', logoColor: '#BA0C2F', isPopular: true },
  { code: '035', name: 'Wema Bank (ALAT)', slug: 'wema', logoColor: '#7A1C6A', isPopular: false },
  { code: '214', name: 'First City Monument Bank (FCMB)', slug: 'fcmb', logoColor: '#5C1D74', isPopular: false },
  { code: '070', name: 'Fidelity Bank', slug: 'fidelity', logoColor: '#004A26', isPopular: false },
  { code: '100004', name: 'PalmPay', slug: 'palmpay', logoColor: '#6B11FF', isPopular: false },
  { code: '082', name: 'Sterling Bank', slug: 'sterling', logoColor: '#E30613', isPopular: false },
];

export class MockBankProvider implements BankProvider {
  async getBanks(): Promise<BankMetadata[]> {
    return NIGERIAN_BANKS;
  }

  async resolveAccount(accountNumber: string, bankCode: string): Promise<BankAccountResolution> {
    // Simulated network latency
    await new Promise((res) => setTimeout(res, 450));

    const bank = NIGERIAN_BANKS.find((b) => b.code === bankCode) || {
      name: 'Commercial Bank Nigeria',
      code: bankCode,
      slug: 'bank',
      logoColor: '#334155',
      isPopular: false,
    };

    if (accountNumber.length !== 10 || !/^\d+$/.test(accountNumber)) {
      return {
        accountNumber,
        accountName: '',
        bankCode,
        bankName: bank.name,
        isValid: false,
      };
    }

    // Realistic Nigerian names for realistic sandbox experience
    const names = [
      'JOEL VICTORY OLUWASEUN',
      'ADEBAYO CHIDIEBERE OKONKWO',
      'IBRAHIM AMINU DANJUMA',
      'CHIOMA BLESSING NWANKWO',
      'FOLAKE ESTHER ADEYEMI',
    ];
    const index = (parseInt(accountNumber.slice(-2), 10) || 0) % names.length;

    return {
      accountNumber,
      accountName: names[index],
      bankCode,
      bankName: bank.name,
      isValid: true,
    };
  }

  async initiateDirectDebit(
    accountNumber: string,
    amount: number,
    currency: SupportedCurrency
  ): Promise<{ success: boolean; reference: string }> {
    await new Promise((res) => setTimeout(res, 600));
    return {
      success: true,
      reference: `NIP-DD-${Date.now()}-${accountNumber.slice(-4)}`,
    };
  }
}

// Current mid-market rates against USD base
const BASE_FX_RATES: Record<SupportedCurrency, number> = {
  USD: 1.0,
  NGN: 1485.5, // 1 USD = ~1,485.50 NGN
  GBP: 0.785, // 1 USD = 0.785 GBP (1 GBP ~ 1.274 USD)
  EUR: 0.92, // 1 USD = 0.920 EUR (1 EUR ~ 1.087 USD)
};

export class MockFXProvider implements FXProvider {
  async getRates(): Promise<ExchangeRate[]> {
    const now = new Date().toISOString();
    return [
      {
        pair: 'USD/NGN',
        base: 'USD',
        target: 'NGN',
        rate: 1485.5,
        bid: 1480.0,
        ask: 1491.0,
        providerRate: 1485.5,
        spreadPercent: 0.4,
        lastUpdated: now,
        change24h: 0.35,
      },
      {
        pair: 'GBP/NGN',
        base: 'GBP',
        target: 'NGN',
        rate: 1892.35,
        bid: 1885.0,
        ask: 1899.7,
        providerRate: 1892.35,
        spreadPercent: 0.45,
        lastUpdated: now,
        change24h: -0.22,
      },
      {
        pair: 'EUR/NGN',
        base: 'EUR',
        target: 'NGN',
        rate: 1614.67,
        bid: 1608.0,
        ask: 1621.34,
        providerRate: 1614.67,
        spreadPercent: 0.45,
        lastUpdated: now,
        change24h: 0.12,
      },
      {
        pair: 'EUR/USD',
        base: 'EUR',
        target: 'USD',
        rate: 1.087,
        bid: 1.085,
        ask: 1.089,
        providerRate: 1.087,
        spreadPercent: 0.15,
        lastUpdated: now,
        change24h: 0.05,
      },
      {
        pair: 'GBP/USD',
        base: 'GBP',
        target: 'USD',
        rate: 1.274,
        bid: 1.272,
        ask: 1.276,
        providerRate: 1.274,
        spreadPercent: 0.15,
        lastUpdated: now,
        change24h: -0.1,
      },
      {
        pair: 'USD/EUR',
        base: 'USD',
        target: 'EUR',
        rate: 0.92,
        bid: 0.918,
        ask: 0.922,
        providerRate: 0.92,
        spreadPercent: 0.15,
        lastUpdated: now,
        change24h: -0.05,
      },
      {
        pair: 'USD/GBP',
        base: 'USD',
        target: 'GBP',
        rate: 0.785,
        bid: 0.783,
        ask: 0.787,
        providerRate: 0.785,
        spreadPercent: 0.15,
        lastUpdated: now,
        change24h: 0.1,
      },
    ];
  }

  async getQuote(
    from: SupportedCurrency,
    to: SupportedCurrency,
    amount: number
  ): Promise<{
    from: SupportedCurrency;
    to: SupportedCurrency;
    rate: number;
    providerRate: number;
    platformFee: number;
    fromAmount: number;
    toAmount: number;
    quoteId: string;
    expiresAt: number;
  }> {
    await new Promise((res) => setTimeout(res, 200));

    // Convert from -> USD -> to
    const fromInUsd = 1 / BASE_FX_RATES[from];
    const toInUsd = 1 / BASE_FX_RATES[to];
    const rawRate = toInUsd / fromInUsd; // 1 unit of `from` = X units of `to`

    // Apply tiny 0.35% platform transparent spread
    const platformFeeRate = 0.0035;
    const effectiveRate = rawRate * (1 - platformFeeRate);
    const calculatedToAmount = amount * effectiveRate;
    const platformFee = amount * platformFeeRate;

    return {
      from,
      to,
      rate: Math.round(effectiveRate * 10000) / 10000,
      providerRate: Math.round(rawRate * 10000) / 10000,
      platformFee: Math.round(platformFee * 100) / 100,
      fromAmount: amount,
      toAmount: Math.round(calculatedToAmount * 100) / 100,
      quoteId: `QT-${Date.now()}-${Math.random().toString(36).substring(7).toUpperCase()}`,
      expiresAt: Date.now() + 30000, // 30-second rate guarantee
    };
  }
}

export class MockKYCProvider implements KYCProvider {
  async verifyBVN(
    bvn: string,
    firstName: string,
    lastName: string,
    dob: string
  ): Promise<{
    verified: boolean;
    confidence: number;
    matchDetails: { nameMatch: boolean; dobMatch: boolean; phoneMatch: boolean };
    error?: string;
  }> {
    await new Promise((res) => setTimeout(res, 800));

    if (bvn.length !== 11 || !/^\d+$/.test(bvn)) {
      return {
        verified: false,
        confidence: 0,
        matchDetails: { nameMatch: false, dobMatch: false, phoneMatch: false },
        error: 'Invalid BVN format. Bank Verification Number must be 11 digits.',
      };
    }

    // Mock validation success
    return {
      verified: true,
      confidence: 0.98,
      matchDetails: {
        nameMatch: true,
        dobMatch: true,
        phoneMatch: true,
      },
    };
  }

  async verifyNIN(nin: string): Promise<{ verified: boolean; matchDetails: { nameMatch: boolean } }> {
    await new Promise((res) => setTimeout(res, 700));
    return {
      verified: nin.length === 11 && /^\d+$/.test(nin),
      matchDetails: { nameMatch: true },
    };
  }

  async verifyDocument(
    documentType: string,
    _file: File | string
  ): Promise<{ verified: boolean; extractedName?: string }> {
    await new Promise((res) => setTimeout(res, 1200));
    return {
      verified: true,
      extractedName: 'JOEL VICTORY',
    };
  }
}

export class MockNotificationProvider implements NotificationProvider {
  async sendSMS(phone: string, message: string): Promise<{ delivered: boolean }> {
    console.log(`[SMS to ${phone}]: ${message}`);
    return { delivered: true };
  }

  async sendEmail(email: string, subject: string, body: string): Promise<{ delivered: boolean }> {
    console.log(`[Email to ${email} | Subject: ${subject}]: ${body}`);
    return { delivered: true };
  }

  async sendSecurityAlert(userId: string, title: string, details: string): Promise<{ delivered: boolean }> {
    console.warn(`[SECURITY ALERT - User: ${userId}]: ${title} - ${details}`);
    return { delivered: true };
  }
}
