import { describe, it, expect } from 'vitest';
import {
  validateFullName,
  getPasswordRequirements,
} from '@/utils/authValidation';

describe('Signup Validation Utilities', () => {
  describe('validateFullName', () => {
    it('accepts standard valid names', () => {
      expect(validateFullName('Abebe Bikila').valid).toBe(true);
      expect(validateFullName('Sarah O\'Connor').valid).toBe(true);
      expect(validateFullName('Jean-Luc Picard').valid).toBe(true);
      expect(validateFullName('Dr. Fatima Al-Mansoor').valid).toBe(true);
    });

    it('rejects empty or whitespace-only names', () => {
      expect(validateFullName('').valid).toBe(false);
      expect(validateFullName('   ').valid).toBe(false);
    });

    it('rejects names that are too short (< 2 characters)', () => {
      const res = validateFullName('A');
      expect(res.valid).toBe(false);
      expect(res.error).toMatch(/at least 2 characters/i);
    });

    it('rejects names with numbers or illegal symbols', () => {
      expect(validateFullName('John123').valid).toBe(false);
      expect(validateFullName('User@Amana').valid).toBe(false);
      expect(validateFullName('<script>').valid).toBe(false);
    });
  });

  describe('getPasswordRequirements', () => {
    it('accurately evaluates all criteria for a fully compliant password', () => {
      const reqs = getPasswordRequirements('AmanaSecure2026!');
      expect(reqs.hasMinLength).toBe(true);
      expect(reqs.hasUpper).toBe(true);
      expect(reqs.hasLower).toBe(true);
      expect(reqs.hasNumber).toBe(true);
      expect(reqs.isValid).toBe(true);
    });

    it('flags missing uppercase letter', () => {
      const reqs = getPasswordRequirements('amanasecure2026');
      expect(reqs.hasUpper).toBe(false);
      expect(reqs.hasLower).toBe(true);
      expect(reqs.hasNumber).toBe(true);
      expect(reqs.hasMinLength).toBe(true);
      expect(reqs.isValid).toBe(false);
    });

    it('flags missing lowercase letter', () => {
      const reqs = getPasswordRequirements('AMANASECURE2026');
      expect(reqs.hasLower).toBe(false);
      expect(reqs.hasUpper).toBe(true);
      expect(reqs.hasNumber).toBe(true);
      expect(reqs.isValid).toBe(false);
    });

    it('flags missing number', () => {
      const reqs = getPasswordRequirements('AmanaSecurePass');
      expect(reqs.hasNumber).toBe(false);
      expect(reqs.hasUpper).toBe(true);
      expect(reqs.hasLower).toBe(true);
      expect(reqs.isValid).toBe(false);
    });

    it('flags passwords shorter than 8 characters', () => {
      const reqs = getPasswordRequirements('Abc1');
      expect(reqs.hasMinLength).toBe(false);
      expect(reqs.hasUpper).toBe(true);
      expect(reqs.hasLower).toBe(true);
      expect(reqs.hasNumber).toBe(true);
      expect(reqs.isValid).toBe(false);
    });
  });
});
