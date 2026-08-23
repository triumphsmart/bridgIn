import { RiskLevel, SupportedCurrency, Beneficiary, UserProfile } from '../../types';

export interface RiskEvaluationRequest {
  user: UserProfile;
  amount: number;
  currency: SupportedCurrency;
  destinationAccount: string;
  beneficiary?: Beneficiary | null;
  dailySpentInCurrency: number;
  dailyLimitInCurrency: number;
  isNewDevice?: boolean;
  failedPinAttempts: number;
}

export interface RiskEvaluationResult {
  level: RiskLevel;
  action: 'ALLOW' | 'STEP_UP_AUTH' | 'HOLD_FOR_REVIEW' | 'BLOCK';
  factors: string[];
  score: number; // 0 to 100 (0=safe, 100=critical)
}

export class FintechRiskEngine {
  public static evaluateTransaction(req: RiskEvaluationRequest): RiskEvaluationResult {
    const factors: string[] = [];
    let score = 0;

    // 1. Critical Check: Wallet Frozen
    if (req.user.isWalletFrozen) {
      return {
        level: 'CRITICAL',
        action: 'BLOCK',
        factors: ['Wallet is currently locked/frozen under emergency risk controls.'],
        score: 100,
      };
    }

    // 2. Critical Check: PIN Lockout
    if (req.user.pinLockedUntil && new Date(req.user.pinLockedUntil) > new Date()) {
      return {
        level: 'CRITICAL',
        action: 'BLOCK',
        factors: ['Account locked due to multiple consecutive failed PIN attempts.'],
        score: 95,
      };
    }

    // 3. Limit Check: Daily Limit
    const newDailyTotal = req.dailySpentInCurrency + req.amount;
    if (newDailyTotal > req.dailyLimitInCurrency) {
      factors.push(
        `Transaction exceeds daily limit (${req.currency} ${req.dailyLimitInCurrency.toLocaleString()}).`
      );
      score += 45;
    }

    // 4. Beneficiary Risk & Cooling-Off Check
    if (req.beneficiary) {
      if (req.beneficiary.isCoolingOff) {
        factors.push(
          'Beneficiary was recently added and is still in the 24-hour security cooling-off window.'
        );
        score += 35;
      }
      if (req.beneficiary.riskScore === 'HIGH') {
        factors.push('Beneficiary flagged with elevated counterparty risk score.');
        score += 30;
      }
    }

    // 5. Volume Anomaly (e.g. Single transaction > 60% of daily limit)
    if (req.amount > req.dailyLimitInCurrency * 0.6) {
      factors.push('Unusually large single transaction volume detected.');
      score += 25;
    }

    // 6. Security Context (New device / PIN attempts)
    if (req.isNewDevice) {
      factors.push('Transaction originated from an unverified or new device.');
      score += 20;
    }
    if (req.failedPinAttempts > 0) {
      factors.push(`Recent failed authentication attempts detected (${req.failedPinAttempts}).`);
      score += req.failedPinAttempts * 15;
    }

    // Determine Level and Action
    let level: RiskLevel = 'LOW';
    let action: 'ALLOW' | 'STEP_UP_AUTH' | 'HOLD_FOR_REVIEW' | 'BLOCK' = 'ALLOW';

    if (score >= 70) {
      level = 'HIGH';
      action = 'HOLD_FOR_REVIEW';
    } else if (score >= 35) {
      level = 'MEDIUM';
      action = 'STEP_UP_AUTH';
    } else {
      level = 'LOW';
      action = 'ALLOW';
    }

    return {
      level,
      action,
      factors: factors.length > 0 ? factors : ['Standard risk profile. All security parameters normal.'],
      score: Math.min(100, score),
    };
  }
}
