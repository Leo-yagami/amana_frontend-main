export type DocumentTheme = 'archival-sand' | 'modern-noir' | 'swiss-clean';

export type DocumentType = 'single-receipt' | 'annual-statement' | 'executive-ledger';

export interface LegalEntityInfo {
  name: string;
  legalName: string;
  ngoLicense: string;
  tin: string;
  vat: string;
  address: string;
  city: string;
  country: string;
  email: string;
  phone: string;
  website: string;
  verificationBaseUrl: string;
}

export interface BenefactorProfile {
  name: string;
  donorCode: string;
  donorType: string;
  email?: string;
  phone?: string;
  address?: string;
  tin?: string;
}

export interface CertifiedDonationItem {
  id: string;
  reference: string;
  gatewayTxRef?: string;
  date: string;
  rawDate: string;
  amount: number;
  currency: string;
  originalAmount?: number | null;
  originalCurrency?: string | null;
  donationType: string;
  paymentMethod: string;
  allocation: string;
  status: string;
  taxDeductiblePercentage: number;
  notes?: string;
}

export interface CurrencyBreakdown {
  currency: string;
  totalOriginal: number;
  formatted: string;
}

export interface ProofTotals {
  itemCount: number;
  totalStatutoryAmount: number;
  formattedTotalStatutory: string;
  totalTaxDeductibleAmount: number;
  formattedTaxDeductible: string;
  currencyBreakdowns: CurrencyBreakdown[];
}

export interface SettlementDetails {
  bankName: string;
  accountName: string;
  accountNumber: string;
  swiftBic: string;
  telebirrMerchantId: string;
  chapaMerchantId: string;
}

export interface ExportProofPayload {
  documentType: DocumentType;
  serialNumber: string;
  issueDate: string;
  taxYear: string;
  periodLabel?: string;
  issuer: LegalEntityInfo;
  benefactor: BenefactorProfile;
  items: CertifiedDonationItem[];
  totals: ProofTotals;
  statutoryClause: string;
  verificationHash: string;
  verificationUrl: string;
  settlementInfo: SettlementDetails;
}
