/**
 * Authentication and OTP Validation Utilities
 * Used across login, forgot password, signup, and reset password flows.
 */

/**
 * Validates an email address format.
 * Checks for non-empty string, valid user and domain parts with top-level domain.
 */
export function isValidEmail(email: string): boolean {
  if (!email || typeof email !== 'string') return false;
  const trimmed = email.trim();
  if (!trimmed) return false;
  // Standard email regex requiring @ and at least one dot in domain part
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(trimmed);
}

/**
 * Validates that an OTP string is exactly 6 digits.
 */
export function isValidOtp(otp: string): boolean {
  if (!otp || typeof otp !== 'string') return false;
  return /^\d{6}$/.test(otp);
}

/**
 * Validates a user's full name.
 * Allows letters, spaces, hyphens, periods, and apostrophes (2 to 50 chars).
 */
export function validateFullName(name: string): { valid: boolean; error?: string } {
  if (!name || typeof name !== 'string') {
    return { valid: false, error: 'Full name is required.' };
  }
  const trimmed = name.trim();
  if (trimmed.length < 2) {
    return { valid: false, error: 'Full name must be at least 2 characters.' };
  }
  if (trimmed.length > 50) {
    return { valid: false, error: 'Full name cannot exceed 50 characters.' };
  }
  // Allow letters, spaces, hyphens, periods, apostrophes
  const nameRegex = /^[a-zA-Z\u00C0-\u024F\u1E00-\u1EFF\s.'-]+$/;
  if (!nameRegex.test(trimmed)) {
    return { valid: false, error: 'Full name can only contain letters, spaces, hyphens, and apostrophes.' };
  }
  return { valid: true };
}

export interface PasswordRequirements {
  hasMinLength: boolean;
  hasUpper: boolean;
  hasLower: boolean;
  hasNumber: boolean;
  isValid: boolean;
}

/**
 * Evaluates password strength against standard complexity criteria.
 */
export function getPasswordRequirements(password: string): PasswordRequirements {
  const safePass = password || '';
  const hasMinLength = safePass.length >= 8;
  const hasUpper = /[A-Z]/.test(safePass);
  const hasLower = /[a-z]/.test(safePass);
  const hasNumber = /\d/.test(safePass);
  const isValid = hasMinLength && hasUpper && hasLower && hasNumber;

  return {
    hasMinLength,
    hasUpper,
    hasLower,
    hasNumber,
    isValid,
  };
}

/**
 * Validates new password and its confirmation match.
 * Enforces a minimum length of 8 characters.
 */
export function validateNewPassword(
  password: string,
  confirmPassword: string
): { valid: boolean; error?: string } {
  if (!password || !confirmPassword) {
    return { valid: false, error: 'Password cannot be empty.' };
  }
  if (password.length < 8) {
    return { valid: false, error: 'Password must be at least 8 characters long.' };
  }
  if (password !== confirmPassword) {
    return { valid: false, error: 'Passwords do not match.' };
  }
  return { valid: true };
}

/**
 * Formats seconds into a human-readable mm:ss countdown display.
 * Clamps negative values to 0:00.
 */
export function formatSeconds(seconds: number): string {
  const safeSeconds = Math.max(0, Math.floor(seconds || 0));
  const mins = Math.floor(safeSeconds / 60);
  const secs = safeSeconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}
