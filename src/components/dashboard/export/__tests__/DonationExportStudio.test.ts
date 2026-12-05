import { describe, it, expect } from 'vitest';
import { buildLegalProofPayload } from '@/lib/legalProofEngine';

describe('DonationExportStudio Payload Generation', () => {
  const mockDonor = {
    name: 'Sofia Al-Mansoor',
    donorCode: 'DNR-3004',
    donorType: 'Foundation',
    tin: 'TIN-481920',
  };

  const mockDonations = [
    {
      _id: 'd101',
      donationReference: 'CHAPA-001',
      amount: 100000,
      receivedAt: '2026-02-15T09:00:00Z',
      paymentMethod: 'Chapa',
      allocation: 'Orphan Medical Emergency Fund',
    },
    {
      _id: 'd102',
      donationReference: 'CBE-002',
      amount: 50000,
      receivedAt: '2025-11-20T14:30:00Z',
      paymentMethod: 'Bank Transfer',
      allocation: 'Clean Water Initiative',
    },
  ];

  it('generates single-receipt payload restricted to single donation when in single-receipt mode', () => {
    const payload = buildLegalProofPayload('single-receipt', mockDonor, mockDonations.slice(0, 1), {
      taxYear: '2026',
    });

    expect(payload.documentType).toBe('single-receipt');
    expect(payload.items.length).toBe(1);
    expect(payload.totals.totalStatutoryAmount).toBe(100000);
    expect(payload.serialNumber).toContain('AMN-REC-2026-');
  });

  it('generates annual-statement payload with all matching donations for the tax year', () => {
    const year2026Donations = mockDonations.filter(
      (d) => new Date(d.receivedAt).getFullYear() === 2026
    );
    const payload = buildLegalProofPayload('annual-statement', mockDonor, year2026Donations, {
      taxYear: '2026',
    });

    expect(payload.documentType).toBe('annual-statement');
    expect(payload.items.length).toBe(1);
    expect(payload.serialNumber).toContain('AMN-STMT-2026-');
  });

  it('generates executive-ledger payload with multi-item audit totals', () => {
    const payload = buildLegalProofPayload('executive-ledger', mockDonor, mockDonations, {
      taxYear: '2026',
    });

    expect(payload.documentType).toBe('executive-ledger');
    expect(payload.items.length).toBe(2);
    expect(payload.totals.totalStatutoryAmount).toBe(150000);
    expect(payload.serialNumber).toContain('AMN-AUD-2026-');
  });
});
