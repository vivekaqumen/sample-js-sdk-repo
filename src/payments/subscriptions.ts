export interface Subscription {
  id: string;
  planId: string;
  customerId: string;
  status: 'active' | 'past_due' | 'cancelled' | 'trialing';
  currentPeriodStart: Date;
  currentPeriodEnd: Date;
  cancelAtPeriodEnd: boolean;
  amount: number;
  currency: string;
  interval: 'month' | 'year';
  createdAt: Date;
}

export class SubscriptionManager {
  calculateProration(
    oldAmount: number,
    newAmount: number,
    daysRemaining: number,
    totalDays: number
  ): number {
    if (totalDays <= 0) throw new Error('Total days must be positive');
    if (daysRemaining < 0) throw new Error('Days remaining cannot be negative');
    if (daysRemaining > totalDays) throw new Error('Days remaining exceeds total days');
    const dailyOld = oldAmount / totalDays;
    const dailyNew = newAmount / totalDays;
    const credit = dailyOld * daysRemaining;
    const charge = dailyNew * daysRemaining;
    return Math.round(charge - credit);
  }

  getNextBillingDate(subscription: Subscription): Date {
    const next = new Date(subscription.currentPeriodEnd);
    if (subscription.interval === 'month') {
      next.setMonth(next.getMonth() + 1);
    } else {
      next.setFullYear(next.getFullYear() + 1);
    }
    return next;
  }

  canCancel(subscription: Subscription): boolean {
    if (subscription.status === 'cancelled') return false;
    if (subscription.cancelAtPeriodEnd) return false;
    return true;
  }

  getDaysRemaining(subscription: Subscription): number {
    const now = new Date();
    const end = new Date(subscription.currentPeriodEnd);
    const diff = end.getTime() - now.getTime();
    return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
  }
}
