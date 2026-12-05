import { ExportProofPayload } from '@/types/export';

const escapeCsvField = (value: any): string => {
  if (value === null || value === undefined) return '';
  const str = String(value);
  if (str.includes(',') || str.includes('"') || str.includes('\n') || str.includes('\r')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
};

export const generateAuditedCsvString = (payload: ExportProofPayload): string => {
  const lines: string[] = [];

  // Metadata headers
  lines.push(`# OFFICIAL CHARITABLE CONTRIBUTION & AUDIT RECORD`);
  lines.push(`# Issuer: ${escapeCsvField(payload.issuer.name)} | License: ${escapeCsvField(payload.issuer.ngoLicense)} | TIN: ${escapeCsvField(payload.issuer.tin)}`);
  lines.push(`# Benefactor: ${escapeCsvField(payload.benefactor.name)} | Code: ${escapeCsvField(payload.benefactor.donorCode)} | Tax ID: ${escapeCsvField(payload.benefactor.tin || 'N/A')}`);
  lines.push(`# Serial Number: ${escapeCsvField(payload.serialNumber)} | Issue Date: ${escapeCsvField(payload.issueDate)} | Tax Year: ${escapeCsvField(payload.taxYear)}`);
  lines.push(`# Verification URL: ${escapeCsvField(payload.verificationUrl)} | Hash: ${escapeCsvField(payload.verificationHash)}`);
  lines.push(`# Statutory Non-Benefit Statement: ${escapeCsvField(payload.statutoryClause)}`);
  lines.push('');

  // Table Column Headers
  const columns = [
    'Item No',
    'Reference',
    'Gateway TxRef',
    'Date',
    'Benefactor Name',
    'Donor Code',
    'Donation Type',
    'Statutory Amount (ETB)',
    'Original Amount',
    'Original Currency',
    'Payment Method',
    'Allocation Purpose',
    'Status',
    'Deductible %',
    'Tax Deductible Amount (ETB)',
    'Audit Notes',
  ];
  lines.push(columns.map(escapeCsvField).join(','));

  // Data rows
  payload.items.forEach((item, index) => {
    const deductibleAmt = ((item.amount * (item.taxDeductiblePercentage ?? 100)) / 100).toFixed(2);
    const row = [
      index + 1,
      item.reference,
      item.gatewayTxRef || 'N/A',
      item.date,
      payload.benefactor.name,
      payload.benefactor.donorCode,
      item.donationType,
      item.amount.toFixed(2),
      item.originalAmount !== null && item.originalAmount !== undefined ? item.originalAmount.toFixed(2) : '',
      item.originalCurrency || '',
      item.paymentMethod,
      item.allocation,
      item.status,
      `${item.taxDeductiblePercentage}%`,
      deductibleAmt,
      item.notes || '',
    ];
    lines.push(row.map(escapeCsvField).join(','));
  });

  // Summary Row
  lines.push('');
  lines.push(
    [
      'TOTALS',
      '',
      '',
      '',
      '',
      '',
      `Count: ${payload.totals.itemCount}`,
      payload.totals.totalStatutoryAmount.toFixed(2),
      '',
      '',
      '',
      '',
      '',
      '100%',
      payload.totals.totalTaxDeductibleAmount.toFixed(2),
      'Official Certified Total',
    ]
      .map(escapeCsvField)
      .join(',')
  );

  return lines.join('\r\n');
};

export const downloadAuditedCsv = (payload: ExportProofPayload, filename?: string): void => {
  const csvContent = generateAuditedCsvString(payload);
  const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  const defaultFilename = `${payload.serialNumber.toLowerCase()}-${new Date().toISOString().split('T')[0]}.csv`;
  link.setAttribute('download', filename || defaultFilename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};
