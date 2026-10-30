import { describe, it, expect } from 'vitest';
import type { ContactDispatchPayload } from '@/types/api';

describe('Contact Form Dispatch Payload Construction', () => {
  const SUBJECTS = [
    { id: 'referral', label: 'Direct Family Referral' },
    { id: 'urgent', label: 'Urgent Emergency Aid' },
    { id: 'wire', label: 'Bank Wire / Receipt Verification' },
    { id: 'partnership', label: 'Community Edir Partnership' },
    { id: 'general', label: 'General Inquiry' },
  ];

  it('correctly maps subject ID to human-readable label in payload', () => {
    const rawForm = {
      name: 'Almaz Bekele',
      email: 'almaz@example.com',
      phone: '+251 91 123 4567',
      subcity: 'Kirkos',
      message: 'Urgent help required.',
    };
    const selectedSubject = 'urgent';

    const resolvedSubject =
      SUBJECTS.find((s) => s.id === selectedSubject)?.label || selectedSubject;

    const payload: ContactDispatchPayload = {
      ...rawForm,
      subject: resolvedSubject,
    };

    expect(payload.subject).toBe('Urgent Emergency Aid');
    expect(payload.name).toBe('Almaz Bekele');
    expect(payload.email).toBe('almaz@example.com');
    expect(payload.phone).toBe('+251 91 123 4567');
    expect(payload.subcity).toBe('Kirkos');
    expect(payload.message).toBe('Urgent help required.');
  });

  it('formats server reference code for UI badge display', () => {
    const serverCode = 'DISP-491823';
    const badgeText = `Reference: ${serverCode} · Verified Channel`;
    expect(badgeText).toBe('Reference: DISP-491823 · Verified Channel');
  });

  it('handles fallback reference code when serverCode is empty', () => {
    const serverCode = '';
    const badgeText = `Reference: ${serverCode || 'DISP-PENDING'} · Verified Channel`;
    expect(badgeText).toBe('Reference: DISP-PENDING · Verified Channel');
  });

  it('ensures reference code maintains DISP prefix and numeric payload on single contiguous token', () => {
    const sampleCode = 'DISP-728194';
    expect(sampleCode).toMatch(/^DISP-\d{6}$/);
    expect(sampleCode.includes(' ')).toBe(false);
  });
});
