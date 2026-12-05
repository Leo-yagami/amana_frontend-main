import { describe, it, expect } from 'vitest';
import {
  formatStatutoryCurrency,
  generateProofSerialNumber,
  computeProofTotals,
  generateVerificationHash,
  buildLegalProofPayload,
  DEFAULT_LEGAL_ENTITY,
  DEFAULT_SETTLEMENT_INFO,
  STATUTORY_NON_BENEFIT_CLAUSE,
} from '../legalProofEngine';

describe('legalProofEngine', () => {
  it('formats currency consistently with statutory decimals', () => {
    expect(formatStatutoryCurrency(25000, 'ETB')).toContain('25,000.00');
    expect(formatStatutoryCurrency(450.5, 'USD')).toContain('450.50');
  });

  it('generates compliant serial numbers with document type prefix and year', () => {
    const singleReceiptNum = generateProofSerialNumber('single-receipt', '2026', 42);
    expect(singleReceiptNum).toBe('AMN-REC-2026-00042');

    const statementNum = generateProofSerialNumber('annual-statement', '2026', 105);
    expect(statementNum).toBe('AMN-STMT-2026-00105');

    const ledgerNum = generateProofSerialNumber('executive-ledger', '2026', 9);
    expect(ledgerNum).toBe('AMN-AUD-2026-00009');
  });

  it('computes correct totals and multi-currency aggregates', () => {
    const rawItems = [
      {
        id: '1',
        reference: 'DON-001',
        amount: 27000,
        currency: 'ETB',
        originalAmount: 200,
        originalCurrency: 'USD',
        taxDeductiblePercentage: 100,
      },
      {
        id: '2',
        reference: 'DON-002',
        amount: 13500,
        currency: 'ETB',
        originalAmount: 100,
        originalCurrency: 'USD',
        taxDeductiblePercentage: 100,
      },
      {
        id: '3',
        reference: 'DON-003',
        amount: 5000,
        currency: 'ETB',
        originalAmount: 5000,
        originalCurrency: 'ETB',
        taxDeductiblePercentage: 100,
      },
    ];

    const totals = computeProofTotals(rawItems as any);
    expect(totals.itemCount).toBe(3);
    expect(totals.totalStatutoryAmount).toBe(45500);
    expect(totals.totalTaxDeductibleAmount).toBe(45500);
    expect(totals.formattedTotalStatutory).toContain('45,500.00');

    const usdBreakdown = totals.currencyBreakdowns.find((c) => c.currency === 'USD');
    expect(usdBreakdown).toBeDefined();
    expect(usdBreakdown?.totalOriginal).toBe(300);
  });

  it('generates a deterministic 16-character verification hash', () => {
    const hash1 = generateVerificationHash('AMN-REC-2026-00042', 27000, '2026-11-02');
    const hash2 = generateVerificationHash('AMN-REC-2026-00042', 27000, '2026-11-02');
    const hash3 = generateVerificationHash('AMN-REC-2026-00043', 27000, '2026-11-02');

    expect(hash1).toBe(hash2);
    expect(hash1).not.toBe(hash3);
    expect(hash1.startsWith('0x')).toBe(true);
    expect(hash1.length).toBeGreaterThanOrEqual(10);
  });

  it('builds a complete legal proof payload with statutory non-benefit clause and NGO metadata', () => {
    const donor = {
      name: 'Dr. Kristopher Hale',
      donorCode: 'DNR-88210',
      donorType: 'Individual',
      email: 'kristopher@echo.org',
    };

    const donations = [
      {
        _id: 'don1234567',
        donationReference: 'CHAPA-98412',
        receivedAt: '2026-05-12T10:00:00.000Z',
        amount: 27000,
        originalAmount: 200,
        originalCurrency: 'USD',
        donationType: 'monetary',
        paymentMethod: 'Chapa',
        family: { familyName: 'Abebe Family' },
        status: 'received',
      },
    ];

    const payload = buildLegalProofPayload('single-receipt', donor, donations, {
      taxYear: '2026',
      sequenceNumber: 1,
    });

    expect(payload.documentType).toBe('single-receipt');
    expect(payload.serialNumber).toBe('AMN-REC-2026-00001');
    expect(payload.issuer.ngoLicense).toBe(DEFAULT_LEGAL_ENTITY.ngoLicense);
    expect(payload.issuer.tin).toBe(DEFAULT_LEGAL_ENTITY.tin);
    expect(payload.benefactor.name).toBe('Dr. Kristopher Hale');
    expect(payload.statutoryClause).toBe(STATUTORY_NON_BENEFIT_CLAUSE);
    expect(payload.items.length).toBe(1);
    expect(payload.items[0].allocation).toBe('Abebe Family');
    expect(payload.verificationUrl).toContain(payload.serialNumber);
  });
});
