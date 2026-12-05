import React, { useState, useMemo } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { DocumentTheme, DocumentType } from '@/types/export';
import { buildLegalProofPayload } from '@/lib/legalProofEngine';
import { downloadProofPdf, printProofPdf } from '@/lib/vectorPdfCompiler';
import { downloadAuditedCsv } from '@/lib/exportCsvEngine';
// import { DocumentPreviewSheet } from './DocumentPreviewSheet';
import { DocumentPreviewSheet, ExportEmblem } from './DocumentPreviewSheet';
import {
  Download,
  FileSpreadsheet,
  Printer,
  // Sparkles,
  // ShieldCheck,
  Calendar,
  Layers,
  Palette,
  Check,
  Loader2,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

export interface DonationExportStudioProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  donor?: any;
  donations: any[];
  initialDocumentType?: DocumentType;
  contextTitle?: string;
}

export const DonationExportStudio: React.FC<DonationExportStudioProps> = ({
  open,
  onOpenChange,
  donor,
  donations,
  // initialDocumentType = 'annual-statement',
  initialDocumentType,
  contextTitle,
}) => {
  const { toast } = useToast();

  const [documentType, setDocumentType] = useState<DocumentType>(() => {
    if (initialDocumentType) return initialDocumentType;
    return donations.length === 1 ? 'single-receipt' : 'annual-statement';
  });

  const [theme, setTheme] = useState<DocumentTheme>('archival-sand');
  const [taxYear, setTaxYear] = useState<string>(() => String(new Date().getFullYear()));
  const [isCompiling, setIsCompiling] = useState(false);
  const [isPrinting, setIsPrinting] = useState(false);
  const [downloadSuccess, setDownloadSuccess] = useState(false);

  // Compute available tax years from donations
  const availableYears = useMemo(() => {
    const years = new Set<string>();
    years.add(String(new Date().getFullYear()));
    years.add(String(new Date().getFullYear() - 1));
    donations.forEach((d) => {
      const dateStr = d.receivedAt || d.createdAt;
      if (dateStr) {
        const y = new Date(dateStr).getFullYear();
        if (!isNaN(y)) years.add(String(y));
      }
    });
    return Array.from(years).sort().reverse();
  }, [donations]);

  // Filter donations by tax year when in statement/ledger mode
  const filteredDonations = useMemo(() => {
    if (documentType === 'single-receipt') {
      return donations.slice(0, 1);
    }
    return donations.filter((d) => {
      const dateStr = d.receivedAt || d.createdAt;
      if (!dateStr) return true;
      const y = String(new Date(dateStr).getFullYear());
      return y === taxYear;
    });
  }, [donations, documentType, taxYear]);

  // Active donations list for proof compilation
  const effectiveDonations = filteredDonations.length > 0 ? filteredDonations : donations;

  // Build the complete legal proof payload
  const proofPayload = useMemo(() => {
    return buildLegalProofPayload(documentType, donor, effectiveDonations, {
      taxYear,
      periodLabel: `Tax Year ${taxYear}`,
    });
  }, [documentType, donor, effectiveDonations, taxYear]);

  // Handle PDF Download with animated compilation state
  const handleDownloadPdf = async () => {
    setIsCompiling(true);
    setDownloadSuccess(false);

    try {
      // Allow visual compilation beam to glide across sheet
      await new Promise((res) => setTimeout(res, 600));
      await downloadProofPdf(proofPayload, theme);
      setDownloadSuccess(true);
      toast({
        title: 'Certified Proof Downloaded',
        description: `Exported ${proofPayload.serialNumber} as ${theme} PDF document.`,
      });
      setTimeout(() => setDownloadSuccess(false), 2500);
    } catch (err: any) {
      toast({
        title: 'Download Failed',
        description: err?.message || 'Could not compile PDF document.',
        variant: 'destructive',
      });
    } finally {
      setIsCompiling(false);
    }
  };

  // Handle Audited CSV Download
  const handleDownloadCsv = () => {
    try {
      downloadAuditedCsv(proofPayload);
      toast({
        title: 'Audited CSV Exported',
        description: `Saved ${proofPayload.items.length} records with full statutory audit columns.`,
      });
    } catch (err: any) {
      toast({
        title: 'Export Failed',
        description: err?.message || 'Could not generate CSV file.',
        variant: 'destructive',
      });
    }
  };

  // Handle Vector PDF Print
  const handlePrint = async () => {
    setIsPrinting(true);
    try {
      await printProofPdf(proofPayload, theme);
      toast({
        title: 'Print Preview Ready',
        description: `Triggered print dialog for ${proofPayload.serialNumber}.`,
      });
    } catch (err: any) {
      toast({
        title: 'Print Failed',
        description: err?.message || 'Could not prepare vector document for printing.',
        variant: 'destructive',
      });
    } finally {
      setIsPrinting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {/* <DialogContent className="max-w-6xl w-[95vw] h-[92vh] max-h-[950px] p-0 overflow-hidden flex flex-col rounded-3xl border border-border/40 bg-background/95 backdrop-blur-2xl shadow-2xl"> */}
      <DialogContent
        data-lenis-prevent
        className="max-w-6xl w-[95vw] h-[92vh] max-h-[950px] p-0 overflow-hidden flex flex-col rounded-2xl border border-border/40 bg-background shadow-2xl print:border-none print:shadow-none print:w-full print:h-auto print:max-h-none print:overflow-visible print:bg-transparent"
      >
        {/* Top Studio Bar */}
        <div className="print:hidden px-5 sm:px-6 py-4 pr-12 sm:pr-14 border-b border-border/30 flex items-center gap-3 shrink-0">
          <ExportEmblem className="size-9 shrink-0 text-foreground" />
          <div className="min-w-0">
            <DialogTitle className="text-sm font-medium tracking-tight">
              Legal Donation Proof & Export Studio
            </DialogTitle>
            <DialogDescription className="mt-0.5 truncate text-xs text-muted-foreground">
              {contextTitle || 'Certified tax deduction certificates, donor statements, and executive ledgers.'}
            </DialogDescription>
          </div>
        </div>

        {/* Studio Body: Split View (Controls Left, Live Preview Right) */}
        <div
          data-lenis-prevent
          className="flex-1 min-h-0 flex flex-col lg:flex-row overflow-y-auto lg:overflow-hidden print:overflow-visible print:block"
        >
          {/* Controls Dock (Left) */}
          <div className="print:hidden w-full lg:w-[380px] shrink-0 flex flex-col border-b lg:border-b-0 lg:border-r border-border/30">
            <div
              data-lenis-prevent
              className="flex-1 lg:min-h-0 lg:overflow-y-auto p-5 sm:p-6 space-y-6"
            >
              {/* 1. Document Mode Selector */}
            <div className="space-y-2.5">
              {/* <label className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5"> */}
              <label className="text-xs text-muted-foreground flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5" /> Document Type
              </label>
              <div className="grid grid-cols-1 gap-1.5">
                {[
                  {
                    type: 'single-receipt' as DocumentType,
                    title: 'Official Tax Receipt',
                    desc: 'Single verified contribution proof with tax non-benefit clause',
                  },
                  {
                    type: 'annual-statement' as DocumentType,
                    title: 'Annual Contribution Statement',
                    desc: 'Full tax year ledger for individual or corporate benefactor',
                  },
                  {
                    type: 'executive-ledger' as DocumentType,
                    title: 'Executive Donation Ledger',
                    desc: 'Itemized audit manifest with bank settlement & allocations',
                  },
                ].map((item) => {
                  const active = documentType === item.type;
                  return (
                    // <button
                    //   key={item.type}
                    //   type="button"
                    //   onClick={() => setDocumentType(item.type)}
                    //   className={cn(
                    //     'w-full text-left p-3 rounded-2xl border transition-all duration-200 text-xs',
                    //     active
                    //       ? 'border-[#0D9488] bg-[#0D9488]/10 text-foreground shadow-sm'
                    //       : 'border-border/30 bg-background/40 hover:bg-background/80 text-muted-foreground hover:text-foreground'
                    //   )}
                    // >
                    //   <div className="font-semibold text-sm flex items-center justify-between">
                    //     {item.title}
                    //     {active && <Check className="w-4 h-4 text-[#0D9488]" />}
                    //   </div>
                    //   <p className="text-[11px] opacity-70 mt-1 leading-normal">{item.desc}</p>
                    // </button>
                    <button
                      key={item.type}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setDocumentType(item.type)}
                      className={cn(
                        'group w-full text-left px-3.5 py-3 rounded-xl border text-xs transition-[background-color,border-color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.98]',
                        active ? 'border-foreground/80 bg-background' : 'border-border/40 hover:border-foreground/30'
                      )}
                    >
                      <div className="flex items-center gap-2.5">
                        <span
                          aria-hidden
                          className={cn(
                            'size-2 shrink-0 transition-colors duration-150',
                            active ? 'bg-[#0D9488]' : 'bg-foreground/15 group-hover:bg-foreground/30'
                          )}
                        />
                        <span className="text-sm font-medium">{item.title}</span>
                      </div>
                      <p className="mt-1 pl-[18px] text-[11px] leading-normal text-muted-foreground">{item.desc}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 2. Aesthetic Theme Selector */}
            <div className="space-y-2.5">
              {/* <label className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5"> */}
              <label className="text-xs text-muted-foreground flex items-center gap-1.5">
                <Palette className="w-3.5 h-3.5" /> Editorial Aesthetic Theme
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  {
                    id: 'archival-sand' as DocumentTheme,
                    label: 'Archival Sand',
                    // previewBg: 'bg-[#F5F3ED]',
                    // textColor: 'text-[#1A1A18]',
                    previewBg: 'bg-[#D9D7CB]',
                    textColor: 'text-[#171715]',
                    bandBg: 'bg-[#1A1A16]',
                    sub: 'Warm Editorial',
                  },
                  {
                    id: 'modern-noir' as DocumentTheme,
                    label: 'Modern Noir',
                    previewBg: 'bg-[#0E1116]',
                    // textColor: 'text-white',
                    textColor: 'text-[#ECEEF2]',
                    bandBg: 'bg-[#0B2F33]',
                    sub: 'Executive Dark',
                  },
                  {
                    id: 'swiss-clean' as DocumentTheme,
                    label: 'Swiss Clean',
                    previewBg: 'bg-white',
                    // textColor: 'text-black',
                    textColor: 'text-[#0A0A0A]',
                    bandBg: 'bg-[#1A1A1A]',
                    sub: 'Monochrome Print',
                  },
                ].map((t) => {
                  const active = theme === t.id;
                  return (
                    // <button
                    //   key={t.id}
                    //   type="button"
                    //   onClick={() => setTheme(t.id)}
                    //   className={cn(
                    //     'flex flex-col items-center justify-center p-2.5 rounded-2xl border text-center transition-all duration-200',
                    //     active
                    //       ? 'border-[#0D9488] ring-1 ring-[#0D9488] bg-background shadow-md'
                    //       : 'border-border/30 bg-background/30 hover:bg-background/60 text-muted-foreground'
                    //   )}
                    // >
                    //   <div
                    //     className={cn(
                    //       'w-6 h-6 rounded-full border border-black/10 shadow-inner mb-1.5',
                    //       t.previewBg
                    //     )}
                    //   />
                    //   <span className="text-xs font-semibold leading-tight">{t.label}</span>
                    //   <span className="text-[9px] opacity-60 mt-0.5">{t.sub}</span>
                    // </button>
                    <button
                      key={t.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setTheme(t.id)}
                      className={cn(
                        'flex flex-col items-stretch p-1.5 rounded-xl border text-left transition-[border-color,box-shadow,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.97]',
                        active ? 'border-[#0D9488] ring-1 ring-[#0D9488]' : 'border-border/40 hover:border-foreground/30'
                      )}
                    >
                      <div className={cn('relative h-14 w-full overflow-hidden rounded-[5px] border border-black/10', t.previewBg, t.textColor)}>
                        <span className="absolute left-1.5 top-1.5 h-1 w-4 bg-current" />
                        <span className="absolute left-1.5 top-4 h-px w-8 bg-current opacity-30" />
                        <span className="absolute left-1.5 top-[22px] h-px w-6 bg-current opacity-30" />
                        {/* <span className={cn('absolute inset-x-0 bottom-0 h-3.5', t.id === 'modern-noir' ? 'bg-[#2A3140]' : 'bg-[#20201E]')} /> */}
                        {/* <span className={cn('absolute inset-x-0 bottom-0 h-3.5', t.id === 'modern-noir' ? 'bg-[#0B2F33]' : 'bg-[#1A1A16]')} /> */}
                        <span className={cn('absolute inset-x-0 bottom-0 h-3.5', t.bandBg)} />
                        <span className={cn('absolute bottom-0 right-3 size-1.5', t.previewBg)} />
                      </div>
                      <span className="mt-1.5 px-0.5 text-xs font-medium leading-tight">{t.label}</span>
                      <span className="px-0.5 text-[10px] text-muted-foreground">{t.sub}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 3. Tax Year Filter (when applicable) */}
            {documentType !== 'single-receipt' && (
              <div className="space-y-2">
                {/* <label className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5"> */}
                <label className="text-xs text-muted-foreground flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5" /> Tax Filing Period
                </label>
                <div className="flex flex-wrap gap-2">
                  {availableYears.map((y) => (
                    <button
                      key={y}
                      type="button"
                      aria-pressed={taxYear === y}
                      onClick={() => setTaxYear(y)}
                      className={cn(
                        // 'px-3.5 py-1.5 rounded-xl border text-xs font-medium transition-all',
                        'px-3.5 py-1.5 rounded-lg border text-xs font-medium tabular-nums transition-[background-color,border-color,color,transform] duration-150 active:scale-[0.97]',
                        taxYear === y
                          // ? 'border-[#0D9488] bg-[#0D9488] text-white shadow-sm'
                          ? 'border-[#0D9488] bg-[#0D9488] text-white'
                          : 'border-border/30 bg-background/40 hover:bg-background/80 text-muted-foreground'
                      )}
                    >
                      {y}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* 4. Certified Summary Box */}
            {/* <div className="p-4 rounded-2xl border border-border/25 bg-background/40 space-y-2">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>Included Donations:</span>
                <span className="font-semibold text-foreground">{proofPayload.items.length} records</span>
              </div>
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>Tax Deductible Ratio:</span>
                <span className="font-semibold text-[#0D9488]">100% Eligible</span>
              </div>
              <div className="h-px bg-border/20 my-1" />
              <div className="flex items-center justify-between text-sm font-bold">
                <span>Certified Total:</span>
                <span className="font-mono text-[#0D9488] dark:text-[#38BDF8]">
                  {proofPayload.totals.formattedTotalStatutory}
                </span>
              </div>
            </div> */}
            <dl className="space-y-2 border-t border-border/30 pt-4 text-xs">
              <div className="flex items-center justify-between">
                <dt className="text-muted-foreground">Included donations</dt>
                <dd className="tabular-nums">{proofPayload.items.length} records</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-muted-foreground">Tax deductible</dt>
                <dd className="font-mono tabular-nums">{proofPayload.totals.formattedTaxDeductible}</dd>
              </div>
              <div className="mt-1 flex items-baseline justify-between border-t border-border/30 pt-3">
                <dt className="text-sm font-medium">Certified total</dt>
                <dd className="font-mono text-sm font-semibold tabular-nums">{proofPayload.totals.formattedTotalStatutory}</dd>
              </div>
            </dl>
          </div>

          {/* 5. Primary Action Buttons */}
          <div className="shrink-0 border-t border-border/30 p-5 sm:p-6 space-y-2.5">
              {/* <Button
                onClick={handleDownloadPdf}
                disabled={isCompiling}
                className="w-full h-11 rounded-2xl text-xs font-semibold bg-[#0D9488] hover:bg-[#0F766E] text-white shadow-lg shadow-[#0D9488]/20 transition-all active:scale-[0.98]"
              >
                {isCompiling ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Compiling Vector Document...
                  </>
                ) : downloadSuccess ? (
                  <>
                    <Check className="w-4 h-4 mr-2" />
                    Downloaded Successfully!
                  </>
                ) : (
                  <>
                    <Download className="w-4 h-4 mr-2" />
                    Download Certified PDF
                  </>
                )}
              </Button> */}
              <Button
                onClick={handleDownloadPdf}
                disabled={isCompiling}
                className="w-full h-11 rounded-xl text-sm font-medium bg-[#0D9488] hover:bg-[#0F766E] text-white transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.97]"
              >
                <span
                  key={isCompiling ? 'compiling' : downloadSuccess ? 'done' : 'idle'}
                  className="inline-flex items-center animate-in fade-in-0 duration-200"
                >
                  {isCompiling ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Compiling Vector Document...
                    </>
                  ) : downloadSuccess ? (
                    <>
                      <Check className="w-4 h-4 mr-2" />
                      Downloaded Successfully!
                    </>
                  ) : (
                    <>
                      <Download className="w-4 h-4 mr-2" />
                      Download Certified PDF
                    </>
                  )}
                </span>
              </Button>

              <div className="grid grid-cols-2 gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleDownloadCsv}
                  className="h-9 rounded-xl border-border/30 hover:bg-muted/50 text-xs font-medium"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5 mr-1.5 text-muted-foreground" />
                  Audited CSV
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handlePrint}
                  disabled={isPrinting || isCompiling}
                  className="h-9 rounded-xl border-border/30 hover:bg-muted/50 text-xs font-medium transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.97]"
                >
                  {isPrinting ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin text-muted-foreground" />
                      Preparing...
                    </>
                  ) : (
                    <>
                      <Printer className="w-3.5 h-3.5 mr-1.5 text-muted-foreground" />
                      Print
                    </>
                  )}
                </Button>
              </div>
            </div>
          </div>

          {/* Live Document Preview Viewport (Right) */}
          <div
            data-lenis-prevent
            className="flex-1 min-h-0 bg-muted/50 p-4 sm:p-6 lg:p-8 xl:p-10 lg:overflow-y-auto flex items-start justify-center print:bg-transparent print:p-0 print:overflow-visible"
          >
            <DocumentPreviewSheet
              payload={proofPayload}
              theme={theme}
              isCompiling={isCompiling}
            />
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
