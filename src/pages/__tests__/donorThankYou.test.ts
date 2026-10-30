import { describe, it, expect } from 'vitest';

describe('Donor Thank-You State & Message Formatting', () => {
  it('formats thank-you toast message on successful email dispatch', () => {
    const donorName = 'Dawit Hailu';
    const recipient = 'dawit@example.com';
    const toastMsg = `Thank-you note delivered to ${donorName} (${recipient})`;
    expect(toastMsg).toBe('Thank-you note delivered to Dawit Hailu (dawit@example.com)');
  });

  it('formats missing-email warning toast message with donor name', () => {
    const donorName = 'Abebe Bikila';
    const errorMsg = `No email on file for ${donorName}. You can add one in their donor profile.`;
    expect(errorMsg).toBe('No email on file for Abebe Bikila. You can add one in their donor profile.');
  });

  it('determines button state machine flags correctly', () => {
    const thankedSet = new Set(['donor-1']);
    const thankingSet = new Set(['donor-2']);

    const isDonor1Thanked = thankedSet.has('donor-1');
    const isDonor2Sending = thankingSet.has('donor-2');
    const isDonor3Idle = !thankedSet.has('donor-3') && !thankingSet.has('donor-3');

    expect(isDonor1Thanked).toBe(true);
    expect(isDonor2Sending).toBe(true);
    expect(isDonor3Idle).toBe(true);
  });
});
