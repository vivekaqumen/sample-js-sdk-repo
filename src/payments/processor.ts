export interface PaymentRequest {
  amount: number;
  currency: string;
  merchantId: string;
  customerId: string;
  description?: string;
  metadata?: Record<string, string>;
}

export interface PaymentResult {
  id: string;
  status: 'succeeded' | 'failed' | 'pending';
  amount: number;
  fee: number;
  net: number;
  currency: string;
  createdAt: Date;
}

export interface FeeSchedule {
  percentageFee: number;
  fixedFee: number;
  currency: string;
}

const DEFAULT_FEE_SCHEDULE: FeeSchedule = {
  percentageFee: 0.029,
  fixedFee: 30,
  currency: 'USD',
};

export class PaymentProcessor {
  private feeSchedule: FeeSchedule;

  constructor(feeSchedule: FeeSchedule = DEFAULT_FEE_SCHEDULE) {
    this.feeSchedule = feeSchedule;
  }

  validatePayment(request: PaymentRequest): string[] {
    const errors: string[] = [];

    if (request.amount === null || request.amount === undefined) {
      errors.push('Amount is required');
    } else if (typeof request.amount !== 'number' || isNaN(request.amount)) {
      errors.push('Amount must be a valid number');
    } else if (!Number.isInteger(request.amount)) {
      errors.push('Amount must be in smallest currency unit (integer)');
    } else if (request.amount <= 0) {
      errors.push('Amount must be positive');
    }

    if (!request.currency || request.currency.length !== 3) {
      errors.push('Valid 3-letter currency code required');
    }

    if (!request.merchantId) {
      errors.push('Merchant ID is required');
    }

    if (!request.customerId) {
      errors.push('Customer ID is required');
    }

    return errors;
  }

  calculateFee(amount: number): { fee: number; net: number } {
    const percentFee = amount * this.feeSchedule.percentageFee;
    const totalFee = Math.round(percentFee + this.feeSchedule.fixedFee);
    return {
      fee: totalFee,
      net: amount - totalFee,
    };
  }

  async processPayment(request: PaymentRequest): Promise<PaymentResult> {
    const errors = this.validatePayment(request);
    if (errors.length > 0) {
      throw new Error(`Invalid payment: ${errors.join(', ')}`);
    }
    const { fee, net } = this.calculateFee(request.amount);
    return {
      id: `pay_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      status: 'succeeded',
      amount: request.amount,
      fee,
      net,
      currency: request.currency,
      createdAt: new Date(),
    };
  }
}
