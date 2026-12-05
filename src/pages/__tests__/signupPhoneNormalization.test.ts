import { describe, it, expect } from 'vitest';
import {
  normalizeToEthiopianStandard,
  isValidEthiopianPhone,
  extractEthiopianSubscriber,
} from '@/lib/phone-utils';

describe('Frontend Phone Normalization & Validation', () => {
  describe('normalizeToEthiopianStandard', () => {
    it('converts formatted Ethiopian numbers to local standard format (0XXXXXXXXX)', () => {
      expect(normalizeToEthiopianStandard('+251 968082964')).toBe('0968082964');
      expect(normalizeToEthiopianStandard('+251 91 123 4567')).toBe('0911234567');
      expect(normalizeToEthiopianStandard('0968082964')).toBe('0968082964');
      expect(normalizeToEthiopianStandard('+251 71 234 5678')).toBe('0712345678');
    });

    it('converts to international standard (+251XXXXXXXXX) when requested', () => {
      expect(normalizeToEthiopianStandard('+251 968082964', 'international')).toBe('+251968082964');
      expect(normalizeToEthiopianStandard('0968082964', 'international')).toBe('+251968082964');
      expect(normalizeToEthiopianStandard('+251 71 234 5678', 'international')).toBe('+251712345678');
    });

    it('returns null for invalid numbers or empty strings', () => {
      expect(normalizeToEthiopianStandard('')).toBeNull();
      expect(normalizeToEthiopianStandard('   ')).toBeNull();
      expect(normalizeToEthiopianStandard('12345')).toBeNull();
      expect(normalizeToEthiopianStandard('0812345678')).toBeNull();
      expect(normalizeToEthiopianStandard('invalid-text')).toBeNull();
    });
  });

  describe('isValidEthiopianPhone', () => {
    it('returns true for valid formatted and unformatted Ethiopian mobile numbers', () => {
      expect(isValidEthiopianPhone('+251 968082964')).toBe(true);
      expect(isValidEthiopianPhone('+251 91 123 4567')).toBe(true);
      expect(isValidEthiopianPhone('0968082964')).toBe(true);
      expect(isValidEthiopianPhone('0712345678')).toBe(true);
      expect(isValidEthiopianPhone('+251712345678')).toBe(true);
    });

    it('returns false for incomplete, malformed, or non-Ethiopian numbers', () => {
      expect(isValidEthiopianPhone('096808')).toBe(false);
      expect(isValidEthiopianPhone('12345')).toBe(false);
      expect(isValidEthiopianPhone('0812345678')).toBe(false);
      expect(isValidEthiopianPhone('')).toBe(false);
      expect(isValidEthiopianPhone('096808296444')).toBe(false);
    });
  });

  describe('extractEthiopianSubscriber', () => {
    it('extracts subscriber core 9-digit string', () => {
      expect(extractEthiopianSubscriber('+251 968 082 964')).toBe('968082964');
      expect(extractEthiopianSubscriber('0712345678')).toBe('712345678');
      expect(extractEthiopianSubscriber('invalid')).toBeNull();
    });
  });

  describe('Signup form normalization logic', () => {
    it('normalizes formatted input before dispatching to API', () => {
      const input = '+251 968 082 964';
      const normalizedPhone = input.trim()
        ? (normalizeToEthiopianStandard(input, 'local') || input.trim())
        : undefined;
      expect(normalizedPhone).toBe('0968082964');
    });

    it('handles empty or whitespace-only phone inputs cleanly as undefined', () => {
      const input = '   ';
      const normalizedPhone = input.trim()
        ? (normalizeToEthiopianStandard(input, 'local') || input.trim())
        : undefined;
      expect(normalizedPhone).toBeUndefined();
    });
  });
});
