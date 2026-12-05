/**
 * Ethiopian & International Phone Number Utilities
 * Supports +251 (or local 09/07) phone formats with cursor-position preservation.
 */

/**
 * Extracts the 9-digit Ethiopian subscriber core (e.g. "968082964")
 */
export function extractEthiopianSubscriber(phone: string | null | undefined): string | null {
  if (!phone || typeof phone !== 'string') return null;
  const digits = phone.replace(/\D/g, '');

  // 12 digits: 251 + 9 digits (from +251...)
  if (digits.length === 12 && digits.startsWith('251')) {
    const subscriber = digits.slice(3);
    if (/^[79]\d{8}$/.test(subscriber)) return subscriber;
  }

  // 10 digits: 0 + 9 digits (from 09... or 07...)
  if (digits.length === 10 && digits.startsWith('0')) {
    const subscriber = digits.slice(1);
    if (/^[79]\d{8}$/.test(subscriber)) return subscriber;
  }

  // 9 digits: direct subscriber (9... or 7...)
  if (digits.length === 9 && /^[79]\d{8}$/.test(digits)) {
    return digits;
  }

  return null;
}

/**
 * Normalizes an Ethiopian phone number to local ("09XXXXXXXX" / "07XXXXXXXX")
 * or international standard ("+2519XXXXXXXX" / "+2517XXXXXXXX").
 * Returns null if the phone is invalid or empty.
 */
export function normalizeToEthiopianStandard(
  value: string | null | undefined,
  format: 'local' | 'international' = 'local'
): string | null {
  const subscriber = extractEthiopianSubscriber(value);
  if (!subscriber) return null;
  return format === 'international' ? `+251${subscriber}` : `0${subscriber}`;
}

export const normalizeEthiopianPhone = normalizeToEthiopianStandard;

/**
 * Generates an array of all equivalent phone representations
 */
export function getEthiopianPhoneVariants(phone: string): string[] {
  const subscriber = extractEthiopianSubscriber(phone);
  if (!subscriber) return phone ? [phone.trim()] : [];

  return [
    `0${subscriber}`,
    `+251${subscriber}`,
    `+251 ${subscriber}`,
    `251${subscriber}`,
    subscriber,
    `0${subscriber.slice(0, 2)} ${subscriber.slice(2, 5)} ${subscriber.slice(5)}`,
    `+251 ${subscriber.slice(0, 2)} ${subscriber.slice(2, 5)} ${subscriber.slice(5)}`,
  ];
}

export function cleanPhoneNumber(value: string): string {
  return value.replace(/\s+/g, "").trim();
}

export function formatEthiopianPhoneNumber(value: string): string {
  const cleaned = value.replace(/[^\d+]/g, "");

  if (cleaned.startsWith("+")) {
    if (cleaned.startsWith("+251")) {
      const digits = cleaned.replace(/\D/g, "");
      if (digits.length <= 3) return cleaned;
      const after = digits.slice(3);
      if (after.length <= 2) return `+251 ${after}`;
      if (after.length <= 5) return `+251 ${after.slice(0, 2)} ${after.slice(2)}`;
      return `+251 ${after.slice(0, 2)} ${after.slice(2, 5)} ${after.slice(5, 9)}`;
    }
    const digits = cleaned.replace(/\D/g, "");
    if (digits.length <= 4) return cleaned;
    if (digits.length <= 7) return `${digits.slice(0, 4)} ${digits.slice(4)}`;
    return `${digits.slice(0, 4)} ${digits.slice(4, 7)} ${digits.slice(7, 11)}`;
  }

  const digits = cleaned.replace(/\D/g, "");
  if (digits.length <= 3) return digits;
  if (digits.length <= 6) return `${digits.slice(0, 3)} ${digits.slice(3)}`;
  return `${digits.slice(0, 3)} ${digits.slice(3, 6)} ${digits.slice(6, 10)}`;
}

export function isValidEthiopianPhone(phone: string | null | undefined): boolean {
  return extractEthiopianSubscriber(phone) !== null;
}

/**
 * Updates phone input while preserving cursor position cleanly.
 */
export function handlePhoneChangeWithCursor(
  input: HTMLInputElement,
  onChange: (formatted: string) => void
): void {
  const cursorPos = input.selectionStart ?? 0;
  const rawBefore = (input.value.slice(0, cursorPos).match(/[\d+]/g) || []).length;
  const formatted = formatEthiopianPhoneNumber(input.value);

  onChange(formatted);

  if (formatted !== input.value) {
    queueMicrotask(() => {
      let newPos = 0;
      let digitCount = 0;
      for (let i = 0; i < formatted.length; i++) {
        if (/[\d+]/.test(formatted[i])) digitCount++;
        if (digitCount >= rawBefore) {
          newPos = i + 1;
          break;
        }
      }
      if (rawBefore === 0) newPos = 0;
      if (digitCount < rawBefore) newPos = formatted.length;
      input.setSelectionRange(newPos, newPos);
    });
  }
}
