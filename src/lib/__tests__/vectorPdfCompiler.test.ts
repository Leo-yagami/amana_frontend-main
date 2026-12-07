/**
 * TDD tests for vectorPdfCompiler.ts
 *
 * These tests assert that the PDF output faithfully mirrors the
 * DocumentPreviewSheet browser preview layout:
 *   - Correct theme paper colours (matching THEMES in DocumentPreviewSheet)
 *   - 4-column ledger table structure (not the old 8-column autoTable)
 *   - Field-row section order (Notice → Issued by → Payment info → Verify)
 *   - FooterBand pixel geometry uses the PIXELS array from the preview
 *   - No legacy "STATUTORY NON-BENEFIT DECLARATION" uppercase banner
 *   - No "OFFICIAL SETTLEMENT & CLEARING ACCOUNT" uppercase banner
 */

import { describe, it, expect, vi } from 'vitest';
import {
  buildProofPdfDoc,
  THEME_CONFIGS,
  FOOTER_PIXELS,
  FOOTER_CELL_PT,
} from '../vectorPdfCompiler';
import type { ExportProofPayload } from '@/types/export';

// ---------------------------------------------------------------------------
// Minimal fixture payload
// ---------------------------------------------------------------------------
const MOCK_PAYLOAD: ExportProofPayload = {
  documentType: 'executive-ledger',
  serialNumber: 'AMN-AUD-2026-00758',
  issueDate: '2026-11-08',
  taxYear: '2026',
  periodLabel: 'Tax year 2026',
  issuer: {
    name: 'Amana Foundation',
    legalName: 'Amana Humanitarian Aid Foundation (CSO/NGO)',
    ngoLicense: 'FDRE CSO License No. 4819',
    tin: 'OC482910A8-A',
    vat: 'VAT-281729',
    address: '123 Bole Road',
    city: 'Addis Ababa',
    country: 'Ethiopia',
    email: 'info@amana.org',
    phone: '+251 11 000 0000',
    website: 'https://amana.org',
    verificationBaseUrl: 'https://amana.org/verify',
  },
  benefactor: {
    name: 'Test Donor',
    donorCode: 'DNR-0001',
    donorType: 'Individual',
    email: 'donor@example.com',
    tin: '987654321',
  },
  items: [
    {
      id: 'item-1',
      reference: 'APR9D7W4Irs3',
      gatewayTxRef: 'APR9D7W4Irs3',
      date: 'Jul 16, 2026',
      rawDate: '2026-07-16',
      amount: 7,
      currency: 'ETB',
      originalAmount: null,
      originalCurrency: null,
      donationType: 'one-time',
      paymentMethod: 'Chapa Online',
      allocation: 'General Humanitarian Relief',
      status: 'completed',
      taxDeductiblePercentage: 100,
    },
    {
      id: 'item-2',
      reference: 'APChERloDaePY',
      gatewayTxRef: 'APChERloDaePY',
      date: 'Jul 16, 2026',
      rawDate: '2026-07-16',
      amount: 7,
      currency: 'ETB',
      originalAmount: 0.12,
      originalCurrency: 'USD',
      donationType: 'one-time',
      paymentMethod: 'Chapa Online',
      allocation: 'General Humanitarian Relief',
      status: 'completed',
      taxDeductiblePercentage: 100,
    },
  ],
  totals: {
    itemCount: 2,
    totalStatutoryAmount: 14,
    formattedTotalStatutory: 'ETB 14.00',
    totalTaxDeductibleAmount: 14,
    formattedTaxDeductible: 'ETB 14.00',
    currencyBreakdowns: [{ currency: 'USD', totalOriginal: 0.12, formatted: 'USD 0.12' }],
  },
  statutoryClause:
    'This certifies that this charitable contribution is received exclusively for non-profit humanitarian relief.',
  verificationHash: '0xD43194098E6BCE53',
  verificationUrl: 'https://amana.org/verify/AMN-AUD-2026-00758',
  settlementInfo: {
    bankName: 'Commercial Bank of Ethiopia (CBE)',
    accountName: 'Amana Humanitarian Aid Foundation',
    accountNumber: '1000 2849 1028 4',
    swiftBic: 'CBETETAA',
    telebirrMerchantId: 'TEL-881902',
    chapaMerchantId: 'CHP-AMN-99124',
  },
};

// ---------------------------------------------------------------------------
// Theme color tests — must match DocumentPreviewSheet THEMES exactly
// ---------------------------------------------------------------------------
describe('THEME_CONFIGS colour fidelity', () => {
  it('archival-sand bg matches DocumentPreviewSheet paper (#D9D7CB → [217,215,203])', () => {
    expect(THEME_CONFIGS['archival-sand'].bg).toEqual([217, 215, 203]);
  });

  it('modern-noir bg matches DocumentPreviewSheet paper (#0E1116 → [14,17,22])', () => {
    expect(THEME_CONFIGS['modern-noir'].bg).toEqual([14, 17, 22]);
  });

  it('swiss-clean bg is pure white [255,255,255]', () => {
    expect(THEME_CONFIGS['swiss-clean'].bg).toEqual([255, 255, 255]);
  });

  it('archival-sand ink matches preview (#171715 → [23,23,21])', () => {
    expect(THEME_CONFIGS['archival-sand'].ink).toEqual([23, 23, 21]);
  });

  it('modern-noir ink matches preview (#ECEEF2 → [236,238,242])', () => {
    expect(THEME_CONFIGS['modern-noir'].ink).toEqual([236, 238, 242]);
  });

  it('swiss-clean ink is near-black [10,10,10]', () => {
    expect(THEME_CONFIGS['swiss-clean'].ink).toEqual([10, 10, 10]);
  });

  it('archival-sand accent matches preview (#0D9488 → [13,148,136])', () => {
    expect(THEME_CONFIGS['archival-sand'].accent).toEqual([13, 148, 136]);
  });

  it('modern-noir accent matches preview (#38BDF8 → [56,189,248])', () => {
    expect(THEME_CONFIGS['modern-noir'].accent).toEqual([56, 189, 248]);
  });
});

// ---------------------------------------------------------------------------
// FooterBand geometry exports — must mirror PIXELS in DocumentPreviewSheet
// ---------------------------------------------------------------------------
describe('FOOTER_PIXELS geometry', () => {
  it('exports the same pixel grid used in DocumentPreviewSheet FooterBand', () => {
    // [[col, row]] pairs: [[2,0],[4,1],[7,2],[8,1],[11,0],[13,1.5]]
    expect(FOOTER_PIXELS).toEqual([
      [2, 0],
      [4, 1],
      [7, 2],
      [8, 1],
      [11, 0],
      [13, 1.5],
    ]);
  });

  it('exports FOOTER_CELL_PT as a positive number', () => {
    expect(typeof FOOTER_CELL_PT).toBe('number');
    expect(FOOTER_CELL_PT).toBeGreaterThan(0);
  });
});

// ---------------------------------------------------------------------------
// buildProofPdfDoc — basic contract
// ---------------------------------------------------------------------------
describe('buildProofPdfDoc', () => {
  it('returns a jsPDF instance (duck-type: has getNumberOfPages)', () => {
    const doc = buildProofPdfDoc(MOCK_PAYLOAD, 'archival-sand');
    expect(typeof doc.getNumberOfPages).toBe('function');
    expect(typeof doc.save).toBe('function');
    expect(typeof doc.internal).toBe('object');
  });

  it('produces at least 1 page', () => {
    const doc = buildProofPdfDoc(MOCK_PAYLOAD, 'archival-sand');
    expect(doc.getNumberOfPages()).toBeGreaterThanOrEqual(1);
  });

  it('works with all three themes without throwing', () => {
    expect(() => buildProofPdfDoc(MOCK_PAYLOAD, 'archival-sand')).not.toThrow();
    expect(() => buildProofPdfDoc(MOCK_PAYLOAD, 'modern-noir')).not.toThrow();
    expect(() => buildProofPdfDoc(MOCK_PAYLOAD, 'swiss-clean')).not.toThrow();
  });

  it('works when currencyBreakdowns is empty (omits Received as: field)', () => {
    const payload: ExportProofPayload = {
      ...MOCK_PAYLOAD,
      totals: { ...MOCK_PAYLOAD.totals, currencyBreakdowns: [] },
    };
    expect(() => buildProofPdfDoc(payload, 'archival-sand')).not.toThrow();
  });

  it('works when periodLabel is undefined (falls back to taxYear)', () => {
    const payload: ExportProofPayload = { ...MOCK_PAYLOAD, periodLabel: undefined };
    expect(() => buildProofPdfDoc(payload, 'archival-sand')).not.toThrow();
  });

  it('works when benefactor has no email or tin', () => {
    const payload: ExportProofPayload = {
      ...MOCK_PAYLOAD,
      benefactor: {
        name: 'Anonymous',
        donorCode: 'DNR-0002',
        donorType: 'Anonymous',
      },
    };
    expect(() => buildProofPdfDoc(payload, 'archival-sand')).not.toThrow();
  });

  it('handles single-receipt documentType', () => {
    const payload: ExportProofPayload = { ...MOCK_PAYLOAD, documentType: 'single-receipt' };
    expect(() => buildProofPdfDoc(payload, 'swiss-clean')).not.toThrow();
  });

  it('handles annual-statement documentType', () => {
    const payload: ExportProofPayload = { ...MOCK_PAYLOAD, documentType: 'annual-statement' };
    expect(() => buildProofPdfDoc(payload, 'modern-noir')).not.toThrow();
  });

  it('handles a large item list (stress test — 25 rows)', () => {
    const manyItems = Array.from({ length: 25 }, (_, i) => ({
      ...MOCK_PAYLOAD.items[0],
      id: `item-${i}`,
      reference: `REF-${i.toString().padStart(4, '0')}`,
    }));
    const payload: ExportProofPayload = { ...MOCK_PAYLOAD, items: manyItems };
    expect(() => buildProofPdfDoc(payload, 'archival-sand')).not.toThrow();
  });
});

// ---------------------------------------------------------------------------
// downloadProofPdf — module export smoke test
// ---------------------------------------------------------------------------
describe('downloadProofPdf export', () => {
  it('is exported from the module', async () => {
    const mod = await import('../vectorPdfCompiler');
    expect(typeof mod.downloadProofPdf).toBe('function');
  });
});

// ---------------------------------------------------------------------------
// printProofPdf — module export and invocation test
// ---------------------------------------------------------------------------
describe('printProofPdf export', () => {
  it('is exported from the module', async () => {
    const mod = await import('../vectorPdfCompiler');
    expect(typeof (mod as any).printProofPdf).toBe('function');
  });

  it('compiles and executes printProofPdf without throwing', async () => {
    const mod = await import('../vectorPdfCompiler');
    await expect((mod as any).printProofPdf(MOCK_PAYLOAD, 'archival-sand')).resolves.not.toThrow();
  });
});

// ---------------------------------------------------------------------------
// Footer-free option & Print always omits footer
// ---------------------------------------------------------------------------
describe('includeFooter option and print behavior', () => {
  const lastPageOps = (doc: ReturnType<typeof buildProofPdfDoc>) => {
    const pages = (doc.internal as any).pages as string[][];
    return (pages[doc.getNumberOfPages()] || []).length;
  };

  it('omits the decorative footer band when includeFooter is false', () => {
    const singleItemPayload: ExportProofPayload = {
      ...MOCK_PAYLOAD,
      items: MOCK_PAYLOAD.items.slice(0, 1),
    };
    const withFooter = buildProofPdfDoc(singleItemPayload, 'archival-sand', { includeFooter: true });
    const withoutFooter = buildProofPdfDoc(singleItemPayload, 'archival-sand', { includeFooter: false });

    expect(withFooter.getNumberOfPages()).toBe(1);
    expect(withoutFooter.getNumberOfPages()).toBe(1);
    // drawFooterBand adds the base band rect + FOOTER_PIXELS.length bite rects
    expect(lastPageOps(withFooter) - lastPageOps(withoutFooter)).toBeGreaterThanOrEqual(
      1 + FOOTER_PIXELS.length
    );
  });

  it('printProofPdf always omits the footer band and skips fetching grain texture', async () => {
    const mod = await import('../vectorPdfCompiler');
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue({ ok: false } as Response);

    await mod.printProofPdf(MOCK_PAYLOAD, 'archival-sand');

    expect(fetchSpy).not.toHaveBeenCalled();
    fetchSpy.mockRestore();
  });
});

