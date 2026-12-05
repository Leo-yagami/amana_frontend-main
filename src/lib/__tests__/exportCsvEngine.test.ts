import { describe, it, expect } from 'vitest';
import { generateAuditedCsvString } from '../exportCsvEngine';
import { buildLegalProofPayload } from '../legalProofEngine';

describe('exportCsvEngine', () => {
  it('generates compliant RFC-4180 CSV with legal proof headers and escaped quotes/commas', () => {
    const donor = {
      name: 'Hale, "Kris" & Associates',
      donorCode: 'DNR-900',
      donorType: 'Corporate',
      tin: 'TIN-98124',
    };

    const donations = [
      {
        _id: 'd1',
        donationReference: 'REF-001',
        amount: 50000,
        originalAmount: 400,
        originalCurrency: 'USD',
        donationType: 'monetary',
        paymentMethod: 'Bank Transfer',
        family: { familyName: 'Mekonen, Abebe' },
        status: 'received',
        notes: 'Annual endowment, "restricted" for education',
      },
    ];

    const payload = buildLegalProofPayload('executive-ledger', donor, donations);
    const csv = generateAuditedCsvString(payload);

    expect(csv).toContain('Serial Number');
    expect(csv).toContain('Deductible %');
    expect(csv).toContain('Statutory Non-Benefit Statement');
    // Check RFC-4180 escaping
    expect(csv).toContain('"Hale, ""Kris"" & Associates"');
    expect(csv).toContain('"Mekonen, Abebe"');
    expect(csv).toContain('"Annual endowment, ""restricted"" for education"');
    expect(csv).toContain('50000.00');
    expect(csv).toContain('USD');
  });
});
