export interface Payment {
  id: string;
  amount: number;
  currency: string;
  status: 'succeeded' | 'failed';
  refundedAmount: number;
  createdAt: Date;
}

export interface RefundRequest {
  paymentId: string;
  amount?: number;
  reason?: string;
}

export interface RefundResult {
  id: string;
  paymentId: string;
  amount: number;
  fee: number;
  status: 'succeeded' | 'failed';
}

export class RefundEngine {
  getRefundableAmount(payment: Payment): number {
    return payment.amount - payment.refundedAmount;
  }

  validateRefund(payment: Payment, request: RefundRequest): string[] {
    const errors: string[] = [];
    if (payment.status !== 'succeeded') {
      errors.push('Can only refund succeeded payments');
    }
    const refundAmount = request.amount ?? payment.amount;
    const refundable = this.getRefundableAmount(payment);
    if (refundAmount <= 0) {
      errors.push('Refund amount must be positive');
    }
    if (refundAmount > refundable) {
      errors.push(`Refund amount exceeds refundable amount of ${refundable}`);
    }
    return errors;
  }

  calculateRefundFee(originalFee: number, refundAmount: number, originalAmount: number): number {
    if (originalAmount <= 0) return 0;
    const proportion = refundAmount / originalAmount;
    return Math.round(originalFee * proportion);
  }
}
