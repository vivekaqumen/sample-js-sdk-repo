import { PaymentProcessor } from '../payments/processor';

describe('PaymentProcessor', () => {
  const processor = new PaymentProcessor();

  describe('validatePayment', () => {
    it('should accept valid payment', () => {
      const errors = processor.validatePayment({
        amount: 1000, currency: 'USD', merchantId: 'm_123', customerId: 'c_456',
      });
      expect(errors).toHaveLength(0);
    });

    it('should reject missing amount', () => {
      const errors = processor.validatePayment({
        amount: undefined as any, currency: 'USD', merchantId: 'm_123', customerId: 'c_456',
      });
      expect(errors).toContain('Amount is required');
    });

    it('should reject zero amount', () => {
      const errors = processor.validatePayment({
        amount: 0, currency: 'USD', merchantId: 'm_123', customerId: 'c_456',
      });
      expect(errors.length).toBeGreaterThan(0);
    });
  });

  describe('calculateFee', () => {
    it('should return integer fee', () => {
      const { fee } = processor.calculateFee(1000);
      expect(Number.isInteger(fee)).toBe(true);
    });
  });
});
