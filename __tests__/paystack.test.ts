/**
 * @jest-environment jsdom
 */

import { generatePaymentReference, convertToKobo, convertFromKobo } from '@/lib/paystack';

describe('Paystack Utilities', () => {
  describe('generatePaymentReference', () => {
    it('should generate a unique reference with correct format', () => {
      const ref1 = generatePaymentReference();
      const ref2 = generatePaymentReference();
      
      expect(ref1).toMatch(/^wecard_\d+_[a-z0-9]+$/);
      expect(ref2).toMatch(/^wecard_\d+_[a-z0-9]+$/);
      expect(ref1).not.toBe(ref2);
    });
  });

  describe('convertToKobo', () => {
    it('should convert naira to kobo correctly', () => {
      expect(convertToKobo(1)).toBe(100);
      expect(convertToKobo(5.50)).toBe(550);
      expect(convertToKobo(500)).toBe(50000);
      expect(convertToKobo(0.01)).toBe(1);
    });

    it('should handle decimal precision', () => {
      expect(convertToKobo(1.234)).toBe(123); // Rounded down
      expect(convertToKobo(1.235)).toBe(124); // Rounded up
    });
  });

  describe('convertFromKobo', () => {
    it('should convert kobo to naira correctly', () => {
      expect(convertFromKobo(100)).toBe(1);
      expect(convertFromKobo(550)).toBe(5.5);
      expect(convertFromKobo(50000)).toBe(500);
      expect(convertFromKobo(1)).toBe(0.01);
    });
  });
});