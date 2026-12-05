import { describe, it, expect, vi } from 'vitest';
import { authApi } from '@/services/api.service';
import {
  validateFullName,
  isValidEmail,
  getPasswordRequirements,
  isValidOtp,
} from '@/utils/authValidation';

describe('Signup Flow & OTP Integration', () => {
  it('validates entire user signup form data correctly', () => {
    const fullName = 'Fatima Zahra';
    const email = 'fatima@amana.org';
    const password = 'AmanaPassword2026';
    const confirmPassword = 'AmanaPassword2026';

    expect(validateFullName(fullName).valid).toBe(true);
    expect(isValidEmail(email)).toBe(true);
    expect(getPasswordRequirements(password).isValid).toBe(true);
    expect(password === confirmPassword).toBe(true);
  });

  describe('authApi Signup OTP Dev Fallback', () => {
    it('dispatches signup OTP successfully in dev mode', async () => {
      const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
      const response = await authApi.sendSignupOtp({
        email: 'donor@amana.org',
        fullName: 'Abebe Donor',
      });
      expect(response.data.message).toBeDefined();
      warnSpy.mockRestore();
    });

    it('verifies code 123456 and completes registration in dev fallback', async () => {
      const response = await authApi.verifySignupAndRegister({
        email: 'donor@amana.org',
        fullName: 'Abebe Donor',
        password: 'SecurePassword123',
        otp: '123456',
      });
      expect(response.data.user.email).toBe('donor@amana.org');
      expect(response.data.token).toBeDefined();
    });

    it('rejects invalid OTP during signup verification', async () => {
      await expect(
        authApi.verifySignupAndRegister({
          email: 'donor@amana.org',
          fullName: 'Abebe Donor',
          password: 'SecurePassword123',
          otp: '000000',
        })
      ).rejects.toThrow(/invalid verification code/i);
    });
  });
});
