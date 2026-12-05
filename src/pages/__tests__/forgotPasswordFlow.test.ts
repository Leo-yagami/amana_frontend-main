import { describe, it, expect, vi } from 'vitest';
import {
  isValidEmail,
  isValidOtp,
  validateNewPassword,
  formatSeconds,
} from '@/utils/authValidation';
import { authApi } from '@/services/api.service';

describe('Auth Validation Utilities for Forgot Password & OTP', () => {
  describe('isValidEmail', () => {
    it('accepts standard valid email addresses', () => {
      expect(isValidEmail('user@example.com')).toBe(true);
      expect(isValidEmail('admin.amana@charity.org.et')).toBe(true);
      expect(isValidEmail('support+test@amana.et')).toBe(true);
    });

    it('rejects invalid email formats', () => {
      expect(isValidEmail('')).toBe(false);
      expect(isValidEmail('   ')).toBe(false);
      expect(isValidEmail('notanemail')).toBe(false);
      expect(isValidEmail('user@')).toBe(false);
      expect(isValidEmail('@example.com')).toBe(false);
      expect(isValidEmail('user@domain')).toBe(false);
    });
  });

  describe('isValidOtp', () => {
    it('accepts exactly 6 digits', () => {
      expect(isValidOtp('123456')).toBe(true);
      expect(isValidOtp('000000')).toBe(true);
      expect(isValidOtp('987654')).toBe(true);
    });

    it('rejects fewer or more than 6 digits or non-numeric characters', () => {
      expect(isValidOtp('')).toBe(false);
      expect(isValidOtp('12345')).toBe(false);
      expect(isValidOtp('1234567')).toBe(false);
      expect(isValidOtp('12345a')).toBe(false);
      expect(isValidOtp('abcdef')).toBe(false);
      expect(isValidOtp('12 345')).toBe(false);
    });
  });

  describe('validateNewPassword', () => {
    it('accepts valid matching passwords with >= 8 characters', () => {
      const result = validateNewPassword('SecurePass123', 'SecurePass123');
      expect(result.valid).toBe(true);
      expect(result.error).toBeUndefined();
    });

    it('rejects passwords shorter than 8 characters', () => {
      const result = validateNewPassword('short1', 'short1');
      expect(result.valid).toBe(false);
      expect(result.error).toMatch(/at least 8 characters/i);
    });

    it('rejects mismatched passwords', () => {
      const result = validateNewPassword('SecurePass123', 'DifferentPass456');
      expect(result.valid).toBe(false);
      expect(result.error).toMatch(/passwords do not match/i);
    });

    it('rejects empty passwords', () => {
      const result = validateNewPassword('', '');
      expect(result.valid).toBe(false);
      expect(result.error).toBeDefined();
    });
  });

  describe('formatSeconds', () => {
    it('formats countdown seconds into mm:ss format', () => {
      expect(formatSeconds(60)).toBe('1:00');
      expect(formatSeconds(45)).toBe('0:45');
      expect(formatSeconds(9)).toBe('0:09');
      expect(formatSeconds(0)).toBe('0:00');
    });

    it('handles negative or out of bound values gracefully', () => {
      expect(formatSeconds(-5)).toBe('0:00');
    });
  });

  describe('authApi Dev Fallback Service', () => {
    it('successfully requests OTP in dev fallback mode', async () => {
      const spy = vi.spyOn(console, 'warn').mockImplementation(() => {});
      const response = await authApi.forgotPassword({ email: 'test@amana.org' });
      expect(response.data.message).toBeDefined();
      spy.mockRestore();
    });

    it('verifies code 123456 successfully in dev fallback mode', async () => {
      const res = await authApi.verifyResetOtp({ email: 'test@amana.org', otp: '123456' });
      expect(res.data.verified).toBe(true);
    });

    it('rejects wrong code in dev fallback mode', async () => {
      await expect(
        authApi.verifyResetOtp({ email: 'test@amana.org', otp: '999999' })
      ).rejects.toThrow(/invalid verification code/i);
    });

    it('resets password successfully with code 123456', async () => {
      const res = await authApi.resetPassword({
        email: 'test@amana.org',
        otp: '123456',
        newPassword: 'BrandNewSecurePassword123',
      });
      expect(res.data.success).toBe(true);
    });
  });
});
