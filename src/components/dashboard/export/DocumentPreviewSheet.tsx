// import React, { useEffect, useRef } from 'react';
// import gsap from 'gsap';
// import { DocumentTheme, ExportProofPayload } from '@/types/export';
// import { cn } from '@/lib/utils';
// import { ShieldCheck, CheckCircle2 } from 'lucide-react';
// import { formatStatutoryCurrency } from '@/lib/legalProofEngine';

// interface DocumentPreviewSheetProps {
//   payload: ExportProofPayload;
//   theme: DocumentTheme;
//   isCompiling?: boolean;
// }

// export const DocumentPreviewSheet: React.FC<DocumentPreviewSheetProps> = ({
//   payload,
//   theme,
//   isCompiling = false,
// }) => {
//   const sheetRef = useRef<HTMLDivElement>(null);
//   const scanBeamRef = useRef<HTMLDivElement>(null);
//   const footerRef = useRef<HTMLDivElement>(null);
//   const prevThemeRef = useRef<DocumentTheme>(theme);

//   // 1. Theme Color Interpolation with GSAP
//   useEffect(() => {
//     if (!sheetRef.current) return;

//     const bgMap: Record<DocumentTheme, string> = {
//       'archival-sand': '#F5F3ED',
//       'modern-noir': '#0E1116',
//       'swiss-clean': '#FFFFFF',
//     };

//     const textMap: Record<DocumentTheme, string> = {
//       'archival-sand': '#1A1A18',
//       'modern-noir': '#F8FAFC',
//       'swiss-clean': '#0A0A0A',
//     };

//     const borderMap: Record<DocumentTheme, string> = {
//       'archival-sand': '#E5E1D6',
//       'modern-noir': '#232832',
//       'swiss-clean': '#E5E7EB',
//     };

//     gsap.to(sheetRef.current, {
//       backgroundColor: bgMap[theme],
//       color: textMap[theme],
//       borderColor: borderMap[theme],
//       duration: 0.45,
//       ease: 'power2.out',
//     });

//     prevThemeRef.current = theme;
//   }, [theme]);

//   // 2. Line Item Stagger & Mode Switch Animation
//   useEffect(() => {
//     if (!sheetRef.current) return;
//     const ctx = gsap.context(() => {
//       gsap.fromTo(
//         '.sheet-table-row',
//         { opacity: 0, y: 8 },
//         { opacity: 1, y: 0, stagger: 0.03, duration: 0.35, ease: 'power3.out' }
//       );
//       gsap.fromTo(
//         '.sheet-meta-block',
//         { opacity: 0.4, y: 4 },
//         { opacity: 1, y: 0, duration: 0.3, ease: 'power2.out' }
//       );
//       gsap.fromTo(
//         footerRef.current,
//         { opacity: 0.5, y: 6 },
//         { opacity: 1, y: 0, duration: 0.4, ease: 'power2.out' }
//       );
//     }, sheetRef);

//     return () => ctx.revert();
//   }, [payload.serialNumber, payload.documentType, payload.items.length]);

//   // 3. Compiling / Laser Scan Animation Effect
//   useEffect(() => {
//     if (!isCompiling || !scanBeamRef.current) return;

//     const tl = gsap.timeline({ repeat: -1 });
//     tl.fromTo(
//       scanBeamRef.current,
//       { top: '0%', opacity: 0 },
//       { top: '100%', opacity: 1, duration: 1.2, ease: 'power1.inOut' }
//     ).to(scanBeamRef.current, { opacity: 0, duration: 0.2 });

//     return () => {
//       tl.kill();
//     };
//   }, [isCompiling]);

//   const isDark = theme === 'modern-noir';
//   const isSand = theme === 'archival-sand';

//   const docTitle =
//     payload.documentType === 'single-receipt'
//       ? 'TAX DEDUCTIBLE RECEIPT'
//       : payload.documentType === 'annual-statement'
//       ? 'ANNUAL CONTRIBUTION STATEMENT'
//       : 'EXECUTIVE DONATION LEDGER';

//   const formattedIssueDate = new Date(payload.issueDate).toLocaleDateString('en-US', {
//     year: 'numeric',
//     month: 'short',
//     day: 'numeric',
//   });

//   return (
//     <div className="relative w-full max-w-[620px] mx-auto select-none transition-shadow duration-300">
//       {/* Laser Scanning Beam when compiling */}
//       {isCompiling && (
//         <div
//           ref={scanBeamRef}
//           className="pointer-events-none absolute left-0 right-0 h-1 z-30 bg-gradient-to-r from-transparent via-[#0D9488] to-transparent shadow-[0_0_15px_#0D9488]"
//         />
//       )}

//       {/* Main Document Canvas */}
//       <div
//         ref={sheetRef}
//         className={cn(
//           'relative w-full rounded-2xl border shadow-2xl p-6 sm:p-8 flex flex-col justify-between overflow-hidden text-[12px] leading-relaxed',
//           isDark
//             ? 'bg-[#0E1116] text-[#F8FAFC] border-[#232832] shadow-black/80'
//             : isSand
//             ? 'bg-[#F5F3ED] text-[#1A1A18] border-[#E5E1D6] shadow-stone-300/40'
//             : 'bg-white text-[#0A0A0A] border-gray-200 shadow-xl'
//         )}
//         style={{ minHeight: '800px' }}
//       >
//         {/* Top subtle watermarking badge */}
//         <div className="flex items-center justify-between pb-5 border-b border-current/10">
//           <div className="flex items-center gap-3">
//             {/* Geometric Vector Emblem */}
//             <div className="grid grid-cols-2 gap-0.5 w-6 h-6 shrink-0 p-0.5 rounded border border-current/20">
//               <div className="bg-current rounded-[1px]" />
//               <div className="bg-current rounded-[1px]" />
//               <div className="bg-current rounded-[1px]" />
//               <div className="bg-current rounded-[1px]" />
//             </div>
//             <div>
//               <h2 className="text-sm font-extrabold tracking-tight uppercase leading-none">
//                 {payload.issuer.name}
//               </h2>
//               <p className="text-[10px] opacity-60 mt-1">
//                 {payload.issuer.ngoLicense} · TIN: {payload.issuer.tin}
//               </p>
//             </div>
//           </div>

//           <div className="text-right">
//             <span className="text-[11px] font-bold uppercase tracking-wider block opacity-90">
//               {docTitle}
//             </span>
//             <span className="font-mono text-xs font-semibold text-[#0D9488] dark:text-[#38BDF8] block mt-0.5">
//               {payload.serialNumber}
//             </span>
//             <span className="text-[10px] opacity-50 block mt-0.5">
//               Issued: {formattedIssueDate} · Tax Year: {payload.taxYear}
//             </span>
//           </div>
//         </div>

//         {/* Issuer & Benefactor Dual Column Block */}
//         <div className="sheet-meta-block grid grid-cols-1 sm:grid-cols-2 gap-4 py-4 border-b border-current/10 text-[11px]">
//           <div>
//             <span className="text-[9px] uppercase tracking-wider font-bold opacity-40 block mb-1">
//               From (Charitable Issuer)
//             </span>
//             <p className="font-semibold">{payload.issuer.legalName}</p>
//             <p className="opacity-70 mt-0.5">{payload.issuer.address}, {payload.issuer.city}</p>
//             <p className="opacity-70 font-mono text-[10px] mt-0.5">{payload.issuer.email} · {payload.issuer.phone}</p>
//           </div>

//           <div>
//             <span className="text-[9px] uppercase tracking-wider font-bold opacity-40 block mb-1">
//               Contributor (Billed To)
//             </span>
//             <p className="font-semibold">{payload.benefactor.name}</p>
//             <p className="opacity-70 mt-0.5">
//               ID: <span className="font-mono">{payload.benefactor.donorCode}</span> · Type: {payload.benefactor.donorType}
//             </p>
//             {payload.benefactor.email && (
//               <p className="opacity-70 font-mono text-[10px] mt-0.5">{payload.benefactor.email}</p>
//             )}
//             {payload.benefactor.tin && (
//               <p className="opacity-70 font-mono text-[10px] mt-0.5">Tax ID / TIN: {payload.benefactor.tin}</p>
//             )}
//           </div>
//         </div>

//         {/* Certified Items Table */}
//         <div className="flex-1 py-4">
//           <table className="w-full text-left border-collapse">
//             <thead>
//               <tr className="border-b border-current/15 text-[10px] uppercase font-bold tracking-wider opacity-60">
//                 <th className="py-2 pr-2">#</th>
//                 <th className="py-2 pr-2">Date</th>
//                 <th className="py-2 pr-2">Allocation / Purpose</th>
//                 <th className="py-2 pr-2">Ref</th>
//                 <th className="py-2 pr-2 text-right">Orig. Cur</th>
//                 <th className="py-2 text-right">Amount (ETB)</th>
//               </tr>
//             </thead>
//             <tbody className="divide-y divide-current/5 text-[11px]">
//               {payload.items.map((item, idx) => (
//                 <tr key={item.id} className="sheet-table-row group hover:bg-current/[0.02]">
//                   <td className="py-2.5 pr-2 font-mono text-[10px] opacity-40">
//                     {String(idx + 1).padStart(2, '0')}
//                   </td>
//                   <td className="py-2.5 pr-2 whitespace-nowrap opacity-80">{item.date}</td>
//                   <td className="py-2.5 pr-2 font-medium">
//                     <div>{item.allocation}</div>
//                     <div className="text-[9px] opacity-50 font-normal">{item.paymentMethod}</div>
//                   </td>
//                   <td className="py-2.5 pr-2 font-mono text-[10px] opacity-70">{item.reference}</td>
//                   <td className="py-2.5 pr-2 text-right font-mono text-[10px] opacity-70">
//                     {item.originalCurrency && item.originalAmount && item.originalCurrency !== 'ETB'
//                       ? formatStatutoryCurrency(item.originalAmount, item.originalCurrency)
//                       : '—'}
//                   </td>
//                   <td className="py-2.5 text-right font-mono font-semibold tabular-nums">
//                     {formatStatutoryCurrency(item.amount, 'ETB')}
//                   </td>
//                 </tr>
//               ))}
//             </tbody>
//           </table>
//         </div>

//         {/* Summary Breakdown & Statutory Non-Benefit Clause */}
//         <div className="sheet-meta-block pt-4 border-t border-current/15 flex flex-col sm:flex-row items-start justify-between gap-6">
//           <div className="sm:max-w-[55%]">
//             <span className="text-[9px] uppercase tracking-wider font-bold opacity-50 block mb-1">
//               Statutory Non-Benefit Exemption Clause
//             </span>
//             <p className="text-[10px] leading-relaxed opacity-70 italic">
//               "{payload.statutoryClause}"
//             </p>
//             <div className="flex items-center gap-2 mt-3 text-[10px] opacity-50 font-mono">
//               <ShieldCheck className="w-3.5 h-3.5 text-[#0D9488]" />
//               <span>Hash: {payload.verificationHash}</span>
//             </div>
//           </div>

//           <div className="w-full sm:w-auto sm:min-w-[190px] space-y-1.5 text-right font-mono text-xs">
//             <div className="flex justify-between items-center opacity-60 text-[11px]">
//               <span>Subtotal:</span>
//               <span>{payload.totals.formattedTotalStatutory}</span>
//             </div>
//             <div className="flex justify-between items-center opacity-60 text-[11px]">
//               <span>Tax Deductible:</span>
//               <span className="text-[#0D9488] font-bold">100.00%</span>
//             </div>
//             <div className="h-px bg-current/15 my-2" />
//             <div className="flex justify-between items-center text-sm font-bold">
//               <span className="font-sans text-[11px] uppercase tracking-wider">Certified Total:</span>
//               <span className="text-base text-[#0D9488] dark:text-[#38BDF8]">
//                 {payload.totals.formattedTotalStatutory}
//               </span>
//             </div>
//           </div>
//         </div>

//         {/* Settlement & Banking Row */}
//         <div className="sheet-meta-block pt-6 pb-2 text-[10px] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-t border-current/10 mt-4">
//           <div>
//             <span className="uppercase tracking-wider font-bold opacity-40 block text-[8px]">
//               Clearing & Verification Details
//             </span>
//             <p className="opacity-70 mt-0.5">
//               {payload.settlementInfo.bankName} · Acc: {payload.settlementInfo.accountNumber} · SWIFT: {payload.settlementInfo.swiftBic}
//             </p>
//             <p className="opacity-50 mt-0.5">
//               Telebirr: {payload.settlementInfo.telebirrMerchantId} · Chapa ID: {payload.settlementInfo.chapaMerchantId}
//             </p>
//           </div>

//           <div className="flex items-center gap-2 self-end sm:self-auto shrink-0 bg-current/[0.04] px-3 py-1.5 rounded-full border border-current/10">
//             <CheckCircle2 className="w-3.5 h-3.5 text-[#0D9488]" />
//             <span className="text-[9px] font-bold tracking-wider uppercase opacity-80">
//               Verified Legal Proof
//             </span>
//           </div>
//         </div>

//         {/* Distinctive Graphic Grounding Base Band */}
//         <div ref={footerRef} className="sheet-footer-grounding relative -mx-6 -mb-6 sm:-mx-8 sm:-mb-8 mt-5 overflow-hidden">
//           {isSand ? (
//             /* Archival Sand Stepped Modular Band */
//             <div className="relative h-14 bg-[#20201E] text-white flex items-end justify-between px-6 pb-2">
//               <div className="absolute top-0 left-0 right-0 flex items-start gap-3 -mt-3 pointer-events-none">
//                 <div className="w-8 h-4 bg-[#20201E]" />
//                 <div className="w-12 h-6 bg-[#20201E]" />
//                 <div className="w-6 h-3 bg-[#20201E]" />
//                 <div className="w-16 h-7 bg-[#20201E]" />
//                 <div className="w-10 h-4 bg-[#20201E]" />
//                 <div className="w-14 h-5 bg-[#20201E]" />
//               </div>
//               <span className="text-[9px] tracking-widest font-mono uppercase text-white/50">
//                 AMANA HUMANITARIAN ARCHIVE · ADDIS ABABA
//               </span>
//               <span className="text-[9px] font-mono text-[#0D9488]">
//                 SEC-AUTHENTICATED
//               </span>
//             </div>
//           ) : isDark ? (
//             /* Modern Noir Brutalist Pixel Grid Band */
//             <div className="relative h-14 bg-[#181D26] border-t border-[#232832] flex items-center justify-between px-6">
//               <div className="flex items-center gap-1.5">
//                 {[4, 8, 12, 6, 10, 4, 14, 8].map((h, i) => (
//                   <div key={i} className="w-2 bg-[#38BDF8]/60" style={{ height: `${h}px` }} />
//                 ))}
//               </div>
//               <span className="text-[9px] font-mono tracking-wider uppercase text-white/40">
//                 HASH: {payload.verificationHash.slice(0, 14)}...
//               </span>
//             </div>
//           ) : (
//             /* Swiss Clean Perforated Voucher Band */
//             <div className="relative h-12 bg-gray-50 border-t border-dashed border-gray-300 flex items-center justify-between px-6">
//               <span className="text-[9px] uppercase tracking-widest text-gray-500 font-mono">
//                 [ OFFICIAL TAX AUDIT VOUCHER — ARCHIVAL COPY ]
//               </span>
//               <span className="font-serif italic text-xs text-gray-700">
//                 With sincere gratitude
//               </span>
//             </div>
//           )}
//         </div>
//       </div>
//     </div>
//   );
// };

// import React, { useEffect, useLayoutEffect, useRef } from 'react';
import React, { useState, useLayoutEffect, useEffect, useRef } from 'react';
import gsap from 'gsap';
import { DocumentTheme, ExportProofPayload } from '@/types/export';
import { cn } from '@/lib/utils';
import { formatStatutoryCurrency } from '@/lib/legalProofEngine';
import { THEMES, GRAIN, BAND_BASE, DOC_COPY, CELL, GRID_OFFSET, PIXELS } from '@/lib/exportTokens';

interface DocumentPreviewSheetProps {
  payload: ExportProofPayload;
  theme: DocumentTheme;
  isCompiling?: boolean;
  isSweeping?: boolean;
  showFooter?: boolean;
}

/* ------------------------------------------------------------------ */
/* Tokens                                                              */
/* ------------------------------------------------------------------ */

// Put export-grain.jpg in /public/textures/. Same file can be embedded in the PDF.
// const GRAIN_SRC = '/textures/export-grain.jpg';

// const THEMES: Record<
//   DocumentTheme,
//   { paper: string; ink: string; accent: string; tint: string | null }
// > = {
//   'archival-sand': { paper: '#D9D7CB', ink: '#171715', accent: '#0D9488', tint: null },
//   'modern-noir': { paper: '#0E1116', ink: '#ECEEF2', accent: '#38BDF8', tint: '#0D9488' },
//   'swiss-clean': { paper: '#FFFFFF', ink: '#0A0A0A', accent: '#0A0A0A', tint: null },
// };

// One toned print per theme in /public/textures/ (same composition, different ink).
// The PDF compiler can embed the matching file.
// const GRAIN: Record<DocumentTheme, string> = {
//   'archival-sand': '/textures/export-grain-sand.jpg',
//   'modern-noir': '/textures/export-grain-noir.jpg',
//   'swiss-clean': '/textures/export-grain-swiss.jpg',
// };
// Each texture's black point: shows while the image loads or if it 404s.
// const BAND_BASE: Record<DocumentTheme, string> = {
//   'archival-sand': '#0E0D0A',
//   'modern-noir': '#020709',
//   'swiss-clean': '#080808',
// };
// const THEME_IDS = Object.keys(GRAIN) as DocumentTheme[];

// const THEMES: Record<DocumentTheme, { paper: string; ink: string; accent: string }> = {
//   'archival-sand': { paper: '#D9D7CB', ink: '#171715', accent: '#0D9488' },
//   'modern-noir': { paper: '#0E1116', ink: '#ECEEF2', accent: '#38BDF8' },
//   'swiss-clean': { paper: '#FFFFFF', ink: '#0A0A0A', accent: '#0A0A0A' },
// };

// const DOC_COPY: Record<DocumentType, { title: string; infoLabel: string }> = {
//   'single-receipt': { title: 'Tax deductible receipt', infoLabel: 'Receipt info:' },
//   'annual-statement': { title: 'Annual contribution statement', infoLabel: 'Statement info:' },
//   'executive-ledger': { title: 'Executive donation ledger', infoLabel: 'Ledger info:' },
// };

// Everything derives from currentColor, so the root's single color/background
// transition crossfades the whole sheet. Never put MUTED and RULE on one element
// (RULE would mix against the already-muted color).
const MUTED = 'text-[color:color-mix(in_srgb,currentColor_62%,transparent)]';
const RULE = 'border-[color:color-mix(in_srgb,currentColor_20%,transparent)]';

// Footer pixel bites, in grid cells of CELL em. [col, row], row may be fractional.
// const CELL = 4.4;
// const CELL = 4.4;
// const GRID_OFFSET = 0.2;
// const PIXELS: ReadonlyArray<readonly [col: number, row: number]> = [
//   [2, 0],
//   [4, 1],
//   [7, 2],
//   [8, 1],
//   [11, 0],
//   [13, 1.5],
// ];

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ------------------------------------------------------------------ */
/* Small pieces                                                        */
/* ------------------------------------------------------------------ */

// Authored mark: swap for the real Amana logo when you have the SVG.
// export const ExportEmblem: React.FC<{ className?: string }> = ({ className }) => (
//   <svg viewBox="0 0 32 32" aria-hidden="true" className={className} fill="currentColor">
//     <path
//       fillRule="evenodd"
//       d="M7 0h18a7 7 0 0 1 7 7v18a7 7 0 0 1-7 7H7a7 7 0 0 1-7-7V7a7 7 0 0 1 7-7ZM7 7h7v7H7V7Zm11 0h7v7h-7V7ZM7 18h7v7H7v-7Z"
//     />
//   </svg>
// );

// Minimal Tibeb mark: diamond outline + centre dot. One colour, so it follows the sheet's ink.
export const ExportEmblem: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="1 1 42 42" fill="none" aria-hidden="true" className={className}>
    <path
      d="M24.828 5.828L38.172 19.172A4 4 0 0 1 38.172 24.828L24.828 38.172A4 4 0 0 1 19.172 38.172L5.828 24.828A4 4 0 0 1 5.828 19.172L19.172 5.828A4 4 0 0 1 24.828 5.828Z"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinejoin="round"
    />
    <circle cx="22" cy="22" r="3.75" fill="currentColor" />
  </svg>
);

const Field: React.FC<{ label: string; children: React.ReactNode; className?: string }> = ({
  label,
  children,
  className,
}) => (
  <div data-sheet="block" className={cn('grid grid-cols-[8.6em_1fr] gap-x-[1em]', className)}>
    <span className={MUTED}>{label}</span>
    <div className="leading-[1.45]">{children}</div>
  </div>
);

// const FooterBand: React.FC<{ tint: string | null }> = ({ tint }) => (
// const FooterBand: React.FC<{ theme: DocumentTheme }> = ({ theme }) => (
//   // bg-inherit: the bites are always exactly the paper color, mid-crossfade included.
//   <div aria-hidden className="relative isolate mt-auto h-[13.2em] shrink-0 overflow-hidden bg-inherit">
//     <div className="absolute inset-0 bg-[#1B1B19]" />
//     {/* <img
//       src={GRAIN_SRC}
//       alt=""
//       draggable={false}
//       decoding="async"
//       onError={(e) => {
//         e.currentTarget.style.display = 'none';
//       }}
//       className="absolute inset-0 size-full object-cover"
//     />
//     {tint && (
//       <div
//         className="absolute inset-0"
//         style={{ backgroundColor: tint, mixBlendMode: 'color', opacity: 0.6 }}
//       />
//     )} */}
//     {/* All three stacked: opacity crossfades with the paper instead of the image popping. */}
//   {THEME_IDS.map((id) => (
//     <img
//       key={id}
//       src={GRAIN[id]}
//       alt=""
//       draggable={false}
//       decoding="async"
//       onError={(e) => {
//         e.currentTarget.style.display = 'none';
//       }}
//       className={cn(
//         'absolute inset-0 size-full object-cover transition-opacity duration-300 ease-[cubic-bezier(0.23,1,0.32,1)]',
//         id === theme ? 'opacity-100' : 'opacity-0'
//       )}
//     />
//   ))}
//     {PIXELS.map(([col, row]) => (
//       <span
//         key={`${col}-${row}`}
//         data-sheet="pixel"
//         className="absolute bg-inherit"
//         style={{
//           width: `${CELL}em`,
//           height: `${CELL}em`,
//           left: `${col * CELL + 1}em`,
//           top: `${row * CELL}em`,
//         }}
//       />
//     ))}
//   </div>
// );
const FooterBand: React.FC<{ theme: DocumentTheme }> = ({ theme }) => {
  // Keep the previous texture fully opaque underneath and fade the new one in on top.
  // Stacking three images and fading opacities dips toward the base colour mid-switch.
  const [layers, setLayers] = useState<{ id: DocumentTheme; n: number }[]>([{ id: theme, n: 0 }]);
  const top = layers[layers.length - 1];
  if (top.id !== theme) setLayers([top, { id: theme, n: top.n + 1 }]);

  return (
    <div aria-hidden className="relative isolate mt-auto h-[13.2em] shrink-0 overflow-hidden bg-inherit print:hidden">
      <div
        className="absolute inset-0 transition-colors duration-300"
        style={{ backgroundColor: BAND_BASE[theme] }}
      />
      {layers.map(({ id, n }) => (
        <img
          key={n}
          src={GRAIN[id]}
          alt=""
          draggable={false}
          decoding="async"
          onError={(e) => {
            e.currentTarget.style.display = 'none';
          }}
          className={cn(
            'absolute inset-0 size-full object-cover',
            n > 0 && 'animate-in fade-in-0 duration-300 motion-reduce:animate-none'
          )}
        />
      ))}
      {PIXELS.map(([col, row]) => (
        <span
          key={`${col}-${row}`}
          data-sheet="pixel"
          className="absolute bg-inherit"
          style={{
            width: `${CELL}em`,
            height: `${CELL}em`,
            left: `${col * CELL + GRID_OFFSET}em`,
            top: `${row * CELL}em`,
          }}
        />
      ))}
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Sheet                                                               */
/* ------------------------------------------------------------------ */

export const DocumentPreviewSheet: React.FC<DocumentPreviewSheetProps> = ({
  payload,
  theme,
  isCompiling = false,
  isSweeping = false,
  showFooter = true,
}) => {
  const sheetRef = useRef<HTMLDivElement>(null);
  const beamRef = useRef<HTMLDivElement>(null);
  const t = THEMES[theme];
  const copy = DOC_COPY[payload.documentType];
  const { issuer, benefactor, settlementInfo, totals } = payload;

  // Content reveal: on open and whenever the document is rebuilt (type / year change).
  // Layout effect so the hidden start state lands before first paint (no flash of final content).
  useLayoutEffect(() => {
    const root = sheetRef.current;
    if (!root) return;
    const reduce = prefersReducedMotion();
    const ctx = gsap.context(() => {
      const rows = gsap.utils.toArray<HTMLElement>('[data-sheet="row"]', root);
      gsap
        .timeline({ defaults: { ease: 'power3.out' } })
        .fromTo(
          '[data-sheet="block"]',
          { opacity: 0, y: reduce ? 0 : 10 },
          { opacity: 1, y: 0, duration: 0.5, stagger: 0.06 },
          0
        )
        .fromTo(
          rows,
          { opacity: 0, y: reduce ? 0 : 8 },
          {
            opacity: 1,
            y: 0,
            duration: 0.4,
            // total spread capped so a 60-row statement doesn't take 2s to settle
            stagger: { amount: Math.min(0.36, rows.length * 0.03) },
          },
          0.1
        );
    }, root);
    return () => ctx.revert();
  }, [payload.serialNumber]);

  // Footer bites dissolve in once, on open. Not replayed on type / theme changes.
  useLayoutEffect(() => {
    const root = sheetRef.current;
    if (!root || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '[data-sheet="pixel"]',
        { opacity: 0 },
        { opacity: 1, duration: 0.25, ease: 'power2.out', stagger: 0.07, delay: 0.35 }
      );
    }, root);
    return () => ctx.revert();
  }, []);

  // Certify sweep: plays once on proof issuance (transform + opacity only, smooth ease-in-out).
  useEffect(() => {
    const beam = beamRef.current;
    if (!isSweeping || !beam) return;
    if (prefersReducedMotion()) {
      gsap.set(beam, { yPercent: 0, opacity: 0 });
      return;
    }
    const tl = gsap
      .timeline()
      .fromTo(
        beam,
        { yPercent: -100, opacity: 0.95 },
        { yPercent: 0, duration: 1.05, ease: 'power2.inOut' }
      )
      .to(beam, { opacity: 0, duration: 0.25, ease: 'power3.out' });
    return () => {
      tl.kill();
    };
  }, [isSweeping]);

  const issueDate = new Date(payload.issueDate).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

  const deductiblePct =
    totals.totalStatutoryAmount > 0
      ? (totals.totalTaxDeductibleAmount / totals.totalStatutoryAmount) * 100
      : 100;
  const deductibleLabel = Number.isInteger(deductiblePct)
    ? String(deductiblePct)
    : deductiblePct.toFixed(1);

  const verifyHost = issuer.verificationBaseUrl.replace(/^https?:\/\//, '');

  return (
    // The paper never reflows: it is a fixed 62em-wide page that scales with its container.
    <div className="w-full max-w-[620px] mx-auto [container-type:inline-size]">
      <div
        ref={sheetRef}
        role="group"
        aria-label={`${copy.title} ${payload.serialNumber}, preview`}
        className="relative flex min-h-[141.4cqw] flex-col overflow-hidden rounded-[0.3em] text-[1.613cqw] leading-[1.4] shadow-[0_1px_2px_rgba(0,0,0,0.06),0_24px_48px_-16px_rgba(0,0,0,0.28)] ring-1 ring-black/5 transition-[background-color,color] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)]"
        style={{ backgroundColor: t.paper, color: t.ink }}
      >
        {isSweeping && (
          <div ref={beamRef} aria-hidden className="pointer-events-none absolute inset-0 z-30">
            <div
              className="absolute inset-x-0 bottom-0 h-[14%]"
              style={{ background: `linear-gradient(to bottom, transparent, ${t.accent}26)` }}
            />
            <div
              className="absolute inset-x-0 bottom-0 h-px"
              style={{ backgroundColor: t.accent, boxShadow: `0 0 1.2em ${t.accent}` }}
            />
          </div>
        )}

        <div className="px-[4.8em] pt-[4.6em] pb-[4.6em]">
          {/* Header */}
          <header data-sheet="block" className="flex items-start justify-between gap-[2em]">
            <div className="flex items-center gap-[1.2em]">
              <ExportEmblem className="size-[3.4em] shrink-0" />
              <div>
                <p className="font-medium">{issuer.name}</p>
                <p>
                  {issuer.address}, {issuer.city}
                </p>
              </div>
            </div>
            <div className="text-right">
              <p>{issuer.phone}</p>
              <p>{issuer.email}</p>
            </div>
          </header>

          {/* Info */}
          <section className="mt-[7em] grid grid-cols-2 gap-x-[2em] text-[0.88em]">
            <Field label={copy.infoLabel}>
              <p className="font-medium">{copy.title}</p>
              <p className="font-mono">No. {payload.serialNumber}</p>
              <p>Issued: {issueDate}</p>
              <p>{payload.periodLabel ?? `Tax year ${payload.taxYear}`}</p>
            </Field>
            <Field label="Contributor:">
              <p className="font-medium">{benefactor.name}</p>
              <p>
                {benefactor.donorCode} · {benefactor.donorType}
              </p>
              {benefactor.email && <p className="break-all">{benefactor.email}</p>}
              {benefactor.tin && <p>TIN: {benefactor.tin}</p>}
            </Field>
          </section>

          {/* Ledger */}
          <div data-sheet="block" className="mt-[4.6em]">
            <table className="w-full border-collapse text-left">
              <colgroup>
                <col />
                <col className="w-[10em]" />
                <col className="w-[11em]" />
                <col className="w-[12em]" />
              </colgroup>
              <thead>
                <tr className={cn('border-y', RULE)}>
                  <th className={cn('py-[0.95em] pr-[1em] font-normal', MUTED)}>Description</th>
                  <th className={cn('py-[0.95em] pr-[1em] font-normal', MUTED)}>Date</th>
                  <th className={cn('py-[0.95em] pr-[1em] font-normal', MUTED)}>Original</th>
                  <th className={cn('py-[0.95em] text-right font-normal', MUTED)}>Total (ETB)</th>
                </tr>
              </thead>
              <tbody>
                {payload.items.map((item) => {
                  const hasOriginal =
                    item.originalCurrency &&
                    item.originalAmount &&
                    item.originalCurrency !== 'ETB';
                  return (
                    <tr
                      key={item.id}
                      data-sheet="row"
                      className={cn('border-b align-top text-[1.1em]', RULE)}
                    >
                      <td className="py-[1.15em] pr-[1em]">
                        <div className="leading-[1.3]">{item.allocation}</div>
                        <div className={cn('mt-[0.35em] text-[0.75em]', MUTED)}>
                          {item.reference} · {item.paymentMethod}
                        </div>
                      </td>
                      <td className="whitespace-nowrap py-[1.15em] pr-[1em] tabular-nums">
                        {item.date}
                      </td>
                      <td className="py-[1.15em] pr-[1em] tabular-nums">
                        {hasOriginal ? (
                          formatStatutoryCurrency(item.originalAmount as number, item.originalCurrency as string)
                        ) : (
                          <span className={MUTED}>—</span>
                        )}
                      </td>
                      <td className="py-[1.15em] text-right tabular-nums">
                        {formatStatutoryCurrency(item.amount, 'ETB')}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot>
                <tr data-sheet="row">
                  <td colSpan={2} />
                  <td className={cn('pb-[0.5em] pt-[1.3em]', MUTED)}>Subtotal</td>
                  <td className="pb-[0.5em] pt-[1.3em] text-right tabular-nums">
                    {totals.formattedTotalStatutory}
                  </td>
                </tr>
                <tr data-sheet="row">
                  <td colSpan={2} />
                  <td className={cn('pb-[1.3em]', MUTED)}>Deductible ({deductibleLabel}%)</td>
                  <td className="pb-[1.3em] text-right tabular-nums">{totals.formattedTaxDeductible}</td>
                </tr>
                <tr data-sheet="row" className={cn('border-t', RULE)}>
                  <td colSpan={2} />
                  <td className="pt-[1.1em] font-semibold">Certified total:</td>
                  <td className="pt-[1.1em] text-right font-semibold tabular-nums">
                    {totals.formattedTotalStatutory}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>

          {/* Notice, issuer, payment, verification */}
          <div className="mt-[5em] space-y-[2.2em] text-[0.88em]">
            {totals.currencyBreakdowns.length > 0 && (
              <Field label="Received as:">
                {totals.currencyBreakdowns.map((c) => (
                  <p key={c.currency} className="tabular-nums">
                    {c.formatted}
                  </p>
                ))}
              </Field>
            )}
            <Field label="Notice:">
              <p className="max-w-[36em]">{payload.statutoryClause}</p>
            </Field>
            <Field label="Issued by:">
              <p>{issuer.legalName}</p>
              <p>{issuer.ngoLicense}</p>
              <p>
                TIN: {issuer.tin} · {issuer.vat}
              </p>
            </Field>
            <Field label="Payment info:">
              <p>{settlementInfo.bankName}</p>
              <p>Account Name: {settlementInfo.accountName}</p>
              <p>Account No: {settlementInfo.accountNumber}</p>
              <p>SWIFT/BIC: {settlementInfo.swiftBic}</p>
              <p>
                Telebirr: {settlementInfo.telebirrMerchantId} · Chapa: {settlementInfo.chapaMerchantId}
              </p>
            </Field>
            <Field label="Verify:">
              <p>{verifyHost}</p>
              <p className="break-all font-mono">
                {payload.serialNumber} · {payload.verificationHash}
              </p>
            </Field>
          </div>
        </div>

        {/* <FooterBand tint={t.tint} /> */}
        {showFooter && <FooterBand theme={theme} />}
      </div>
    </div>
  );
};