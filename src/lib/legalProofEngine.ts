// import {
//   DocumentType,
//   LegalEntityInfo,
//   SettlementDetails,
//   BenefactorProfile,
//   CertifiedDonationItem,
//   ProofTotals,
//   CurrencyBreakdown,
//   ExportProofPayload,
// } from '@/types/export';

// export const DEFAULT_LEGAL_ENTITY: LegalEntityInfo = {
//   name: 'Amana Humanitarian Aid Foundation',
//   legalName: 'Amana Humanitarian Aid Foundation (CSO/NGO)',
//   ngoLicense: 'FDRE CSO License No. 4819',
//   tin: '0048291048-A',
//   vat: 'VAT-9281729',
//   address: 'Bole Sub-City, Woreda 03, House No. 892',
//   city: 'Addis Ababa',
//   country: 'Ethiopia',
//   email: 'relief@amana.org',
//   phone: '+251 911 234 567',
//   website: 'https://amana.org',
//   verificationBaseUrl: 'https://amana.org/verify/receipt',
// };

// export const DEFAULT_SETTLEMENT_INFO: SettlementDetails = {
//   bankName: 'Commercial Bank of Ethiopia (CBE)',
//   accountName: 'Amana Humanitarian Aid Foundation',
//   accountNumber: '1000 2849 1028 4',
//   swiftBic: 'CBETETAA',
//   telebirrMerchantId: 'TEL-881902',
//   chapaMerchantId: 'CHP-AMN-99124',
// };

// export const STATUTORY_NON_BENEFIT_CLAUSE =
//   'This certifies that this charitable contribution is received exclusively for non-profit humanitarian relief. In accordance with applicable civil society and tax regulations, no goods, services, or personal benefits were provided to the donor in whole or in partial consideration for this contribution.';

// export const formatStatutoryCurrency = (amount: number, currency = 'ETB'): string => {
//   const n = Number(amount || 0);
//   try {
//     return new Intl.NumberFormat('en-US', {
//       style: 'currency',
//       currency,
//       minimumFractionDigits: 2,
//       maximumFractionDigits: 2,
//     }).format(n);
//   } catch {
//     return `${currency} ${n.toFixed(2)}`;
//   }
// };

// export const generateProofSerialNumber = (
//   type: DocumentType,
//   year: string,
//   seq: number
// ): string => {
//   const prefix =
//     type === 'single-receipt'
//       ? 'AMN-REC'
//       : type === 'annual-statement'
//       ? 'AMN-STMT'
//       : 'AMN-AUD';
//   const padded = String(seq).padStart(5, '0');
//   return `${prefix}-${year}-${padded}`;
// };

// export const generateVerificationHash = (
//   serial: string,
//   totalAmount: number,
//   dateStr: string
// ): string => {
//   const input = `${serial}:${totalAmount.toFixed(2)}:${dateStr}:amana-salt-4819`;
//   let hash = 0x811c9dc5;
//   for (let i = 0; i < input.length; i++) {
//     hash ^= input.charCodeAt(i);
//     hash += (hash << 1) + (hash << 4) + (hash << 7) + (hash << 8) + (hash << 24);
//   }
//   const hex = (hash >>> 0).toString(16).toUpperCase().padStart(8, '0');
//   const sec = Math.abs((hash ^ 0x5a5a5a5a) >>> 0).toString(16).toUpperCase().padStart(8, '0');
//   return `0x${hex}${sec}`;
// };

// export const computeProofTotals = (items: CertifiedDonationItem[]): ProofTotals => {
//   let totalStatutory = 0;
//   let totalDeductible = 0;
//   const currencyMap = new Map<string, number>();

//   for (const item of items) {
//     const amt = Number(item.amount || 0);
//     totalStatutory += amt;
//     const dedPercent = (item.taxDeductiblePercentage ?? 100) / 100;
//     totalDeductible += amt * dedPercent;

//     if (item.originalCurrency && item.originalAmount) {
//       const orig = Number(item.originalAmount || 0);
//       const curr = item.originalCurrency.toUpperCase();
//       currencyMap.set(curr, (currencyMap.get(curr) || 0) + orig);
//     }
//   }

//   const currencyBreakdowns: CurrencyBreakdown[] = Array.from(currencyMap.entries()).map(
//     ([currency, totalOriginal]) => ({
//       currency,
//       totalOriginal,
//       formatted: formatStatutoryCurrency(totalOriginal, currency),
//     })
//   );

//   return {
//     itemCount: items.length,
//     totalStatutoryAmount: totalStatutory,
//     formattedTotalStatutory: formatStatutoryCurrency(totalStatutory, 'ETB'),
//     totalTaxDeductibleAmount: totalDeductible,
//     formattedTaxDeductible: formatStatutoryCurrency(totalDeductible, 'ETB'),
//     currencyBreakdowns,
//   };
// };

// export const toCertifiedDonationItem = (d: any, index: number): CertifiedDonationItem => {
//   const ref =
//     (d.donationReference && String(d.donationReference).trim()) ||
//     (d._id ? `DON-${String(d._id).slice(4, 11)}` : `DON-${String(index + 1).padStart(4, '0')}`);

//   const rawDate = d.receivedAt || d.createdAt || new Date().toISOString();
//   const dateFormatted = new Date(rawDate).toLocaleDateString('en-US', {
//     year: 'numeric',
//     month: 'short',
//     day: 'numeric',
//   });

//   const allocation =
//     [
//       d.family?.familyName || d.familyName,
//       d.event?.title || d.eventTitle,
//       d.beneficiary?.fullName || d.beneficiaryName,
//     ]
//       .filter(Boolean)
//       .join(', ') || 'General Humanitarian Relief';

//   const method = d.paymentMethod || (d.source === 'chapa' ? 'Chapa Online' : 'Bank Transfer');

//   return {
//     id: String(d._id || d.id || `item-${index}`),
//     reference: ref,
//     gatewayTxRef: d.txRef || d.transactionId || d.reference || undefined,
//     date: dateFormatted,
//     rawDate,
//     amount: Number(d.amount || 0),
//     currency: 'ETB',
//     originalAmount: d.originalAmount !== undefined && d.originalAmount !== null ? Number(d.originalAmount) : null,
//     originalCurrency: d.originalCurrency ?? d.currency ?? null,
//     donationType: d.donationType === 'in_kind' ? 'In-Kind' : 'Monetary',
//     paymentMethod: method,
//     allocation,
//     status: d.status || 'received',
//     taxDeductiblePercentage: 100,
//     notes: d.notes || d.description || d.usageNote || undefined,
//   };
// };

// export interface BuildProofOptions {
//   taxYear?: string;
//   sequenceNumber?: number;
//   periodLabel?: string;
//   issuerOverrides?: Partial<LegalEntityInfo>;
//   settlementOverrides?: Partial<SettlementDetails>;
// }

// export const buildLegalProofPayload = (
//   type: DocumentType,
//   donor: any,
//   donations: any[],
//   options: BuildProofOptions = {}
// ): ExportProofPayload => {
//   const taxYear = options.taxYear || String(new Date().getFullYear());
//   const seq = options.sequenceNumber || Math.floor(1000 + Math.random() * 9000);
//   const serial = generateProofSerialNumber(type, taxYear, seq);

//   const issuer: LegalEntityInfo = {
//     ...DEFAULT_LEGAL_ENTITY,
//     ...(options.issuerOverrides || {}),
//   };

//   const settlementInfo: SettlementDetails = {
//     ...DEFAULT_SETTLEMENT_INFO,
//     ...(options.settlementOverrides || {}),
//   };

//   const donorName = donor?.name || donor?.fullName || donations[0]?.donorName || 'Anonymous Benefactor';
//   const benefactor: BenefactorProfile = {
//     name: donorName,
//     donorCode: donor?.donorCode || 'DNR-GEN',
//     donorType: donor?.donorType || 'Individual',
//     email: donor?.email || donations[0]?.donorEmail,
//     phone: donor?.phone || donor?.phoneNumber,
//     address: donor?.address,
//     tin: donor?.tin || donor?.taxId,
//   };

//   const items = donations.map((d, i) => toCertifiedDonationItem(d, i));
//   const totals = computeProofTotals(items);

//   const issueDate = new Date().toISOString();
//   const verificationHash = generateVerificationHash(serial, totals.totalStatutoryAmount, issueDate);
//   const verificationUrl = `${issuer.verificationBaseUrl}?ref=${encodeURIComponent(serial)}&hash=${verificationHash}`;

//   return {
//     documentType: type,
//     serialNumber: serial,
//     issueDate,
//     taxYear,
//     periodLabel: options.periodLabel,
//     issuer,
//     benefactor,
//     items,
//     totals,
//     statutoryClause: STATUTORY_NON_BENEFIT_CLAUSE,
//     verificationHash,
//     verificationUrl,
//     settlementInfo,
//   };
// };

import {
  DocumentType,
  LegalEntityInfo,
  SettlementDetails,
  BenefactorProfile,
  CertifiedDonationItem,
  ProofTotals,
  CurrencyBreakdown,
  ExportProofPayload,
} from '@/types/export';

/*
  This file no longer issues anything. Serial numbers, the verification hash and the verify URL
  come from the server (POST /api/proofs/issue). What's left builds the DRAFT preview, so the
  studio can show a document instantly before it is issued.

  DEFAULT_LEGAL_ENTITY, DEFAULT_SETTLEMENT_INFO and STATUTORY_NON_BENEFIT_CLAUSE are display copies
  for drafts only. Keep them identical to the server's config/legalEntity.js. An issued document
  always renders the server's copy, so a drift here can only affect the draft.
*/

export const DRAFT_SERIAL = 'DRAFT';

export const DEFAULT_LEGAL_ENTITY: LegalEntityInfo = {
  name: 'Amana Humanitarian Aid Foundation',
  legalName: 'Amana Humanitarian Aid Foundation (CSO/NGO)',
  ngoLicense: 'FDRE CSO License No. 4819',
  tin: '0048291048-A',
  vat: 'VAT-9281729',
  address: 'Bole Sub-City, Woreda 03, House No. 892',
  city: 'Addis Ababa',
  country: 'Ethiopia',
  email: 'relief@amana.org',
  phone: '+251 911 234 567',
  website: 'https://amana.org',
  verificationBaseUrl: 'https://amana.org/verify/receipt',
};

export const DEFAULT_SETTLEMENT_INFO: SettlementDetails = {
  bankName: 'Commercial Bank of Ethiopia (CBE)',
  accountName: 'Amana Humanitarian Aid Foundation',
  accountNumber: '1000 2849 1028 4',
  swiftBic: 'CBETETAA',
  telebirrMerchantId: 'TEL-881902',
  chapaMerchantId: 'CHP-AMN-99124',
};

export const STATUTORY_NON_BENEFIT_CLAUSE =
  'This certifies that this charitable contribution is received exclusively for non-profit humanitarian relief. In accordance with applicable civil society and tax regulations, no goods, services, or personal benefits were provided to the donor in whole or in partial consideration for this contribution.';

export const formatStatutoryCurrency = (amount: number, currency = 'ETB'): string => {
  const n = Number(amount || 0);
  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(n);
  } catch {
    return `${currency} ${n.toFixed(2)}`;
  }
};

// Cents, like the server, so a draft and the issued document always show the same totals.
export const computeProofTotals = (items: CertifiedDonationItem[]): ProofTotals => {
  let totalCents = 0;
  let deductibleCents = 0;
  const currencyMap = new Map<string, number>();

  for (const item of items) {
    const cents = Math.round(Number(item.amount || 0) * 100);
    totalCents += cents;
    deductibleCents += Math.round(cents * ((item.taxDeductiblePercentage ?? 100) / 100));

    if (item.originalCurrency && item.originalAmount) {
      const orig = Number(item.originalAmount || 0);
      const curr = item.originalCurrency.toUpperCase();
      currencyMap.set(curr, (currencyMap.get(curr) || 0) + orig);
    }
  }

  const totalStatutory = totalCents / 100;
  const totalDeductible = deductibleCents / 100;

  const currencyBreakdowns: CurrencyBreakdown[] = Array.from(currencyMap.entries()).map(
    ([currency, totalOriginal]) => ({
      currency,
      totalOriginal,
      formatted: formatStatutoryCurrency(totalOriginal, currency),
    })
  );

  return {
    itemCount: items.length,
    totalStatutoryAmount: totalStatutory,
    formattedTotalStatutory: formatStatutoryCurrency(totalStatutory, 'ETB'),
    totalTaxDeductibleAmount: totalDeductible,
    formattedTaxDeductible: formatStatutoryCurrency(totalDeductible, 'ETB'),
    currencyBreakdowns,
  };
};

const FX_RATES: Record<string, number> = {
  ETB: 1,
  USD: 137,
  EUR: 148,
  GBP: 173,
};

export const toCertifiedDonationItem = (d: any, index: number): CertifiedDonationItem => {
  const ref =
    (d.donationReference && String(d.donationReference).trim()) ||
    (d._id ? `DON-${String(d._id).slice(4, 11)}` : `DON-${String(index + 1).padStart(4, '0')}`);

  const rawDate = d.receivedAt || d.createdAt || new Date().toISOString();
  const dateFormatted = new Date(rawDate).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'Africa/Addis_Ababa', // same zone the server formats in
  });

  const allocation =
    [
      d.family?.familyName || d.familyName,
      d.event?.title || d.eventTitle,
      d.beneficiary?.fullName || d.beneficiaryName,
    ]
      .filter(Boolean)
      .join(', ') || 'General Humanitarian Relief';

  const method = d.paymentMethod || (d.source === 'chapa' ? 'Chapa Online' : 'Bank Transfer');

  const rawCurrency = String(d.originalCurrency ?? d.currency ?? 'ETB').toUpperCase();
  const rawAmount = Number(d.amount || 0);
  const rate = d.originalAmount != null ? 1 : (FX_RATES[rawCurrency] || 1);
  const etbAmount = Math.round(rawAmount * rate * 100) / 100;
  const originalAmount =
    d.originalAmount !== undefined && d.originalAmount !== null
      ? Number(d.originalAmount)
      : rawCurrency !== 'ETB'
      ? rawAmount
      : null;

  return {
    id: String(d._id || d.id || `item-${index}`),
    reference: ref,
    gatewayTxRef: d.txRef || d.transactionId || d.reference || undefined,
    date: dateFormatted,
    rawDate,
    amount: etbAmount,
    currency: 'ETB',
    originalAmount,
    originalCurrency: d.originalCurrency ?? d.currency ?? null,
    donationType: d.donationType === 'in_kind' ? 'In-Kind' : 'Monetary',
    paymentMethod: method,
    allocation,
    status: d.status || 'received',
    taxDeductiblePercentage: 100,
    notes: d.notes || d.description || d.usageNote || undefined,
  };
};

export interface BuildProofOptions {
  taxYear?: string;
  periodLabel?: string;
  issuerOverrides?: Partial<LegalEntityInfo>;
  settlementOverrides?: Partial<SettlementDetails>;
}

/** Preview only. No serial, no hash: the sheet shows DRAFT until the server issues the real one. */
export const buildDraftProofPayload = (
  type: DocumentType,
  donor: any,
  donations: any[],
  options: BuildProofOptions = {}
): ExportProofPayload => {
  const taxYear = options.taxYear || String(new Date().getFullYear());

  const issuer: LegalEntityInfo = { ...DEFAULT_LEGAL_ENTITY, ...(options.issuerOverrides || {}) };
  const settlementInfo: SettlementDetails = {
    ...DEFAULT_SETTLEMENT_INFO,
    ...(options.settlementOverrides || {}),
  };

  const donorName = donor?.name || donor?.fullName || donations[0]?.donorName || 'Anonymous Benefactor';
  const benefactor: BenefactorProfile = {
    name: donorName,
    donorCode: donor?.donorCode || 'DNR-GEN',
    donorType: donor?.donorType || 'Individual',
    email: donor?.email || donations[0]?.donorEmail,
    phone: donor?.phone || donor?.phoneNumber,
    address: donor?.address,
    tin: donor?.tin || donor?.taxId,
  };

  const items = donations.map((d, i) => toCertifiedDonationItem(d, i));
  const totals = computeProofTotals(items);

  return {
    documentType: type,
    serialNumber: DRAFT_SERIAL,
    issueDate: new Date().toISOString(),
    taxYear,
    periodLabel: options.periodLabel,
    issuer,
    benefactor,
    items,
    totals,
    statutoryClause: STATUTORY_NON_BENEFIT_CLAUSE,
    verificationHash: '—',
    verificationUrl: issuer.verificationBaseUrl,
    settlementInfo,
  };
};

/**
 * @deprecated Kept so any other caller still compiles, but it now returns a DRAFT:
 * it can no longer mint a serial number or a verification hash.
 */
export const buildLegalProofPayload = buildDraftProofPayload;