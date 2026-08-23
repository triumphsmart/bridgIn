import {
  SupportedCurrency,
  TransactionType,
  TransactionStatus,
  LedgerTransaction,
  LedgerEntry,
  RiskLevel,
} from '../../types';
import { generateId, generateRef } from '../utils';

export interface CreateTransactionParams {
  userId: string;
  currency: SupportedCurrency;
  amount: number;
  type: TransactionType;
  sourceAccount: string;
  destinationAccount: string;
  feeAmount?: number;
  exchangeRate?: number;
  targetCurrency?: SupportedCurrency;
  targetAmount?: number;
  provider?: 'NIBSS_MOCK' | 'INTERSWITCH_MOCK' | 'STRIPE_FX_MOCK' | 'INTERNAL_LEDGER';
  providerReference?: string;
  metadata?: Record<string, any>;
  riskLevel?: RiskLevel;
  riskReason?: string;
  idempotencyKey?: string;
}

export class DoubleEntryLedgerEngine {
  /**
   * Generates balanced ledger entries for various transaction types.
   * Ensures Sum(Debits) === Sum(Credits).
   */
  public static createTransaction(params: CreateTransactionParams): LedgerTransaction {
    const txId = generateId('TX');
    const reference = generateRef('VX');
    const fee = params.feeAmount || 0;
    const entries: LedgerEntry[] = [];
    const now = new Date().toISOString();

    const idempotencyKey = params.idempotencyKey || `IDEM-${Date.now()}-${Math.random().toString(36).substring(7)}`;

    switch (params.type) {
      case 'DEPOSIT':
        // User deposits money into wallet from Bank or external source
        // Entry 1: DEBIT Asset: Settlement Clearing Account (funds received into bank reserve)
        entries.push({
          id: generateId('ENT'),
          transactionId: txId,
          accountNumber: 'ACC-SETTLEMENT-CLEARING',
          accountType: 'ASSET_SETTLEMENT_CLEARING',
          currency: params.currency,
          direction: 'DEBIT',
          amount: params.amount,
          description: `Settlement clearing debit for deposit via ${params.sourceAccount}`,
        });

        // Entry 2: CREDIT Liability: User Wallet (platform now owes user)
        entries.push({
          id: generateId('ENT'),
          transactionId: txId,
          accountNumber: `WALLET-${params.userId}-${params.currency}`,
          accountType: 'LIABILITY_CUSTOMER_DEPOSIT',
          currency: params.currency,
          direction: 'CREDIT',
          amount: params.amount - fee,
          description: `Credit customer wallet balance`,
        });

        if (fee > 0) {
          // Entry 3: CREDIT Revenue: Platform deposit fee
          entries.push({
            id: generateId('ENT'),
            transactionId: txId,
            accountNumber: 'ACC-REVENUE-FEES',
            accountType: 'REVENUE_PLATFORM_FEE',
            currency: params.currency,
            direction: 'CREDIT',
            amount: fee,
            description: `Deposit processing fee`,
          });
        }
        break;

      case 'WITHDRAWAL':
      case 'TRANSFER':
        // User sends or withdraws money
        const totalDebitAmount = params.amount + fee;

        // Entry 1: DEBIT Liability: Customer Wallet
        entries.push({
          id: generateId('ENT'),
          transactionId: txId,
          accountNumber: `WALLET-${params.userId}-${params.currency}`,
          accountType: 'LIABILITY_CUSTOMER_DEPOSIT',
          currency: params.currency,
          direction: 'DEBIT',
          amount: totalDebitAmount,
          description: `Debit customer wallet for ${params.type.toLowerCase()} to ${params.destinationAccount}`,
        });

        // Entry 2: CREDIT Asset: Settlement Clearing Account (funds sent out)
        entries.push({
          id: generateId('ENT'),
          transactionId: txId,
          accountNumber: 'ACC-SETTLEMENT-CLEARING',
          accountType: 'ASSET_SETTLEMENT_CLEARING',
          currency: params.currency,
          direction: 'CREDIT',
          amount: params.amount,
          description: `Settlement payout credit for ${params.type.toLowerCase()}`,
        });

        if (fee > 0) {
          // Entry 3: CREDIT Revenue: Platform transfer/withdrawal fee
          entries.push({
            id: generateId('ENT'),
            transactionId: txId,
            accountNumber: 'ACC-REVENUE-FEES',
            accountType: 'REVENUE_PLATFORM_FEE',
            currency: params.currency,
            direction: 'CREDIT',
            amount: fee,
            description: `Transfer transaction fee`,
          });
        }
        break;

      case 'CONVERSION':
        // Currency Exchange: e.g. NGN -> USD
        const targetCurr = params.targetCurrency || 'USD';
        const targetAmt = params.targetAmount || 0;

        // 1. Source currency entries:
        // DEBIT Liability: User Source Wallet
        entries.push({
          id: generateId('ENT'),
          transactionId: txId,
          accountNumber: `WALLET-${params.userId}-${params.currency}`,
          accountType: 'LIABILITY_CUSTOMER_DEPOSIT',
          currency: params.currency,
          direction: 'DEBIT',
          amount: params.amount,
          description: `FX conversion debit: sell ${params.currency}`,
        });

        // CREDIT Asset: Settlement Clearing Source Currency
        entries.push({
          id: generateId('ENT'),
          transactionId: txId,
          accountNumber: `ACC-SETTLEMENT-CLEARING-${params.currency}`,
          accountType: 'ASSET_SETTLEMENT_CLEARING',
          currency: params.currency,
          direction: 'CREDIT',
          amount: params.amount,
          description: `Internal clearing credit for sold ${params.currency}`,
        });

        // 2. Target currency entries:
        // DEBIT Asset: Settlement Clearing Target Currency
        entries.push({
          id: generateId('ENT'),
          transactionId: txId,
          accountNumber: `ACC-SETTLEMENT-CLEARING-${targetCurr}`,
          accountType: 'ASSET_SETTLEMENT_CLEARING',
          currency: targetCurr,
          direction: 'DEBIT',
          amount: targetAmt,
          description: `Internal clearing debit for bought ${targetCurr}`,
        });

        // CREDIT Liability: User Target Wallet
        entries.push({
          id: generateId('ENT'),
          transactionId: txId,
          accountNumber: `WALLET-${params.userId}-${targetCurr}`,
          accountType: 'LIABILITY_CUSTOMER_DEPOSIT',
          currency: targetCurr,
          direction: 'CREDIT',
          amount: targetAmt,
          description: `FX conversion credit: buy ${targetCurr}`,
        });
        break;

      default:
        // Generic fallback balanced entries
        entries.push({
          id: generateId('ENT'),
          transactionId: txId,
          accountNumber: `WALLET-${params.userId}-${params.currency}`,
          accountType: 'LIABILITY_CUSTOMER_DEPOSIT',
          currency: params.currency,
          direction: 'DEBIT',
          amount: params.amount,
          description: `Adjustment entry debit`,
        });
        entries.push({
          id: generateId('ENT'),
          transactionId: txId,
          accountNumber: 'ACC-SETTLEMENT-CLEARING',
          accountType: 'ASSET_SETTLEMENT_CLEARING',
          currency: params.currency,
          direction: 'CREDIT',
          amount: params.amount,
          description: `Adjustment entry credit`,
        });
    }

    // Verify mathematical balance for each currency involved
    const currenciesInvolved = Array.from(new Set(entries.map((e) => e.currency)));
    for (const curr of currenciesInvolved) {
      const currEntries = entries.filter((e) => e.currency === curr);
      const totalDebits = currEntries
        .filter((e) => e.direction === 'DEBIT')
        .reduce((sum, e) => sum + e.amount, 0);
      const totalCredits = currEntries
        .filter((e) => e.direction === 'CREDIT')
        .reduce((sum, e) => sum + e.amount, 0);

      const diff = Math.abs(totalDebits - totalCredits);
      if (diff > 0.001) {
        throw new Error(
          `Double-entry ledger invariant violation! Total debits (${totalDebits}) do not equal total credits (${totalCredits}) for currency ${curr}.`
        );
      }
    }

    return {
      id: txId,
      reference,
      idempotencyKey,
      userId: params.userId,
      currency: params.currency,
      amount: params.amount,
      sourceAccount: params.sourceAccount,
      destinationAccount: params.destinationAccount,
      type: params.type,
      status: 'COMPLETED',
      feeAmount: fee,
      exchangeRate: params.exchangeRate,
      targetCurrency: params.targetCurrency,
      targetAmount: params.targetAmount,
      provider: params.provider || 'INTERNAL_LEDGER',
      providerReference: params.providerReference || `NIP-${Math.floor(10000000 + Math.random() * 90000000)}`,
      entries,
      metadata: params.metadata,
      riskLevel: params.riskLevel || 'LOW',
      riskReason: params.riskReason,
      createdAt: now,
      completedAt: now,
    };
  }

  /**
   * Reconciles calculated wallet balance against raw double-entry ledger entries.
   */
  public static computeBalanceFromLedger(
    userId: string,
    currency: SupportedCurrency,
    transactions: LedgerTransaction[]
  ): number {
    let balance = 0;
    const walletAccountNum = `WALLET-${userId}-${currency}`;

    for (const tx of transactions) {
      if (tx.status !== 'COMPLETED') continue;
      for (const entry of tx.entries) {
        if (entry.accountNumber === walletAccountNum && entry.currency === currency) {
          if (entry.direction === 'CREDIT') {
            // For liability account (User Deposit), Credit increases customer balance
            balance += entry.amount;
          } else if (entry.direction === 'DEBIT') {
            // Debit decreases customer balance
            balance -= entry.amount;
          }
        }
      }
    }

    return Math.max(0, Math.round(balance * 100) / 100);
  }
}
