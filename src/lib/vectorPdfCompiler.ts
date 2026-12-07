// import { jsPDF } from 'jspdf';
// import { DocumentTheme, ExportProofPayload } from '@/types/export';
// import { formatStatutoryCurrency } from './legalProofEngine';

// // ---------------------------------------------------------------------------
// // Theme colours — exact RGB values from DocumentPreviewSheet THEMES
// // ---------------------------------------------------------------------------

// export interface ThemeColors {
//   /** Paper / background colour */
//   bg: [number, number, number];
//   /** Primary ink / text colour */
//   ink: [number, number, number];
//   /** Muted text (~62 % ink opacity on paper) */
//   muted: [number, number, number];
//   /** Border / rule colour (~20 % ink opacity on paper) */
//   border: [number, number, number];
//   /** Accent colour for serial numbers */
//   accent: [number, number, number];
// }

// export const THEME_CONFIGS: Record<DocumentTheme, ThemeColors> = {
//   /** #D9D7CB paper · #171715 ink · #0D9488 accent */
//   'archival-sand': {
//     bg: [217, 215, 203],
//     ink: [23, 23, 21],
//     muted: [109, 108, 104],
//     border: [189, 187, 178],
//     accent: [13, 148, 136],
//   },
//   /** #0E1116 paper · #ECEEF2 ink · #38BDF8 accent */
//   'modern-noir': {
//     bg: [14, 17, 22],
//     ink: [236, 238, 242],
//     muted: [138, 140, 144],
//     border: [61, 63, 67],
//     accent: [56, 189, 248],
//   },
//   /** #FFFFFF paper · #0A0A0A ink */
//   'swiss-clean': {
//     bg: [255, 255, 255],
//     ink: [10, 10, 10],
//     muted: [106, 106, 106],
//     border: [210, 210, 210],
//     accent: [10, 10, 10],
//   },
// };

// // ---------------------------------------------------------------------------
// // Footer geometry — mirrors PIXELS and CELL in DocumentPreviewSheet
// // ---------------------------------------------------------------------------

// /**
//  * [col, row] grid positions for the paper-coloured "bite" squares in the
//  * footer band. Identical to the PIXELS constant in DocumentPreviewSheet.tsx.
//  */
// export const FOOTER_PIXELS: ReadonlyArray<readonly [number, number]> = [
//   [2, 0],
//   [4, 1],
//   [7, 2],
//   [8, 1],
//   [11, 0],
//   [13, 1.5],
// ] as const;

// /**
//  * Cell size in PDF pt units.
//  * 4.4 em × 6 pt/em = 26.4 pt  (1 em ≈ 1.613 cqw on a 620 px container ≈ 6 pt)
//  */
// export const FOOTER_CELL_PT = 26.4;

// /** Left offset in pt — mirrors GRID_OFFSET = 0.2 em → 1.2 pt */
// const FOOTER_GRID_OFFSET_PT = 1.2;

// /** Total height of the footer band in pt. 13.2 em × 6 pt/em = 79.2 pt */
// const FOOTER_BAND_HEIGHT_PT = 79.2;

// /** Dark background of the footer band per theme (matches BAND_BASE in DocumentPreviewSheet) */
// const BAND_BASE_COLOR: Record<DocumentTheme, [number, number, number]> = {
//   'archival-sand': [14, 13, 10],
//   'modern-noir': [2, 7, 9],
//   'swiss-clean': [8, 8, 8],
// };

// /** Public path of the grain texture per theme (fetched at download time) */
// const GRAIN_PATHS: Record<DocumentTheme, string> = {
//   'archival-sand': '/textures/export-grain-sand.jpg',
//   'modern-noir': '/textures/export-grain-noir.jpg',
//   'swiss-clean': '/textures/export-grain-swiss.jpg',
// };

// // ---------------------------------------------------------------------------
// // Document copy (mirrors DOC_COPY in DocumentPreviewSheet)
// // ---------------------------------------------------------------------------

// const DOC_COPY: Record<ExportProofPayload['documentType'], { title: string; infoLabel: string }> = {
//   'single-receipt': { title: 'Tax deductible receipt', infoLabel: 'Receipt info:' },
//   'annual-statement': { title: 'Annual contribution statement', infoLabel: 'Statement info:' },
//   'executive-ledger': { title: 'Executive donation ledger', infoLabel: 'Ledger info:' },
// };

// // ---------------------------------------------------------------------------
// // Spacing constants — derived from DocumentPreviewSheet em values
// // em base: 1 em ≈ 6 pt at 1.613cqw on 620px container
// // ---------------------------------------------------------------------------
// const EM = 6; // pt per em
// const MARGIN_X = 36; // ≈ px-[4.8em] × EM (slightly more for print breathing room)
// const MARGIN_Y = Math.round(4.6 * EM); // pt-[4.6em]
// const GAP_HEADER_TO_INFO = Math.round(7 * EM); // mt-[7em]
// const GAP_INFO_TO_TABLE = Math.round(4.6 * EM); // mt-[4.6em]
// const GAP_TABLE_TO_FIELDS = Math.round(5 * EM); // mt-[5em]
// const GAP_FIELD_TO_FIELD = Math.round(2.2 * EM); // space-y-[2.2em]
// const FIELD_LINE_H = Math.round(1.45 * EM); // leading-[1.45] at 0.88em
// const FIELD_LABEL_W = Math.round(8.6 * EM * 0.88); // 8.6em at 0.88em text size
// const TABLE_FONT_SIZE = 7.5;
// const TABLE_ROW_MAIN_H = 13; // allocation text line height
// const TABLE_ROW_SUB_H = 10; // sub-line (reference · method) height
// const TABLE_ROW_GAP = 5; // vertical breathing room below sub-line before separator

// // ---------------------------------------------------------------------------
// // Drawing helpers
// // ---------------------------------------------------------------------------

// /** Paints the full page with the theme paper colour. Always call after addPage(). */
// const paintBg = (doc: jsPDF, pw: number, ph: number, c: ThemeColors) => {
//   doc.setFillColor(c.bg[0], c.bg[1], c.bg[2]);
//   doc.rect(0, 0, pw, ph, 'F');
// };

// /**
//  * Draws the Tibeb-inspired diamond + dot emblem (matches ExportEmblem SVG).
//  * Uses round line-joins so the corners match the SVG strokeLinejoin="round".
//  */
// const drawEmblem = (doc: jsPDF, x: number, y: number, size: number, c: ThemeColors) => {
//   const scale = size / 44;
//   const cx = x + size / 2;
//   const cy = y + size / 2;
//   const r = size * 0.44; // matches the SVG diamond radius

//   doc.setDrawColor(c.ink[0], c.ink[1], c.ink[2]);
//   doc.setLineWidth(1.75 * scale);

//   // Round joins — mirrors strokeLinejoin="round" on the SVG
//   doc.setLineJoin(1);

//   // Diamond: 4 vertices, starting from the top point
//   // Using doc.lines() with relative offsets from the top vertex
//   //   top     → (cx,   cy-r)
//   //   right   → (cx+r, cy  )   delta: (+r, +r)
//   //   bottom  → (cx,   cy+r)   delta: (-r, +r)
//   //   left    → (cx-r, cy  )   delta: (-r, -r)
//   //   close   → back to top    (closed=true handles this)
//   doc.lines(
//     [
//       [r, r],   // top  → right
//       [-r, r],  // right → bottom
//       [-r, -r], // bottom → left
//     ],
//     cx,     // start x (top vertex)
//     cy - r, // start y (top vertex)
//     [1, 1],
//     'S',
//     true // closed: auto-draws left → top
//   );

//   // Reset to miter for all other drawing
//   doc.setLineJoin(0);

//   // Centre dot
//   doc.setFillColor(c.ink[0], c.ink[1], c.ink[2]);
//   doc.circle(cx, cy, 3.75 * scale, 'F');
// };

// /**
//  * Draws a Field row (label column + value lines), mirroring the <Field> component.
//  * Returns the new cursorY after all lines are rendered.
//  */
// const drawField = (
//   doc: jsPDF,
//   label: string,
//   valueLines: string[],
//   x: number,
//   y: number,
//   c: ThemeColors,
//   options?: { monoValue?: boolean }
// ): number => {
//   // Label (muted)
//   doc.setFont('helvetica', 'normal');
//   doc.setFontSize(TABLE_FONT_SIZE);
//   doc.setTextColor(c.muted[0], c.muted[1], c.muted[2]);
//   doc.text(label, x, y);

//   const valueX = x + FIELD_LABEL_W;

//   if (options?.monoValue) {
//     doc.setFont('courier', 'normal');
//   } else {
//     doc.setFont('helvetica', 'normal');
//   }
//   doc.setFontSize(TABLE_FONT_SIZE);

//   valueLines.forEach((line, i) => {
//     doc.setTextColor(c.ink[0], c.ink[1], c.ink[2]);
//     doc.text(line, valueX, y + i * FIELD_LINE_H);
//   });

//   return y + Math.max(1, valueLines.length) * FIELD_LINE_H;
// };

// /**
//  * Draws the geometric footer band with grain texture + pixel bite squares.
//  * Mirrors the <FooterBand> component in DocumentPreviewSheet.
//  */
// const drawFooterBand = (
//   doc: jsPDF,
//   theme: DocumentTheme,
//   pw: number,
//   ph: number,
//   c: ThemeColors,
//   grainDataUrl?: string | null
// ) => {
//   const startY = ph - FOOTER_BAND_HEIGHT_PT;
//   const base = BAND_BASE_COLOR[theme];

//   // 1. Dark base (fallback / underlay)
//   doc.setFillColor(base[0], base[1], base[2]);
//   doc.rect(0, startY, pw, FOOTER_BAND_HEIGHT_PT, 'F');

//   // 2. Grain texture overlay (if loaded)
//   if (grainDataUrl) {
//     // Stretch the grain JPEG to fill the band; pixel bites will cover it
//     doc.addImage(grainDataUrl, 'JPEG', 0, startY, pw, FOOTER_BAND_HEIGHT_PT, '', 'FAST');
//   }

//   // 3. Paper-coloured "bite" squares cutting into the dark band
//   FOOTER_PIXELS.forEach(([col, row]) => {
//     const biteX = col * FOOTER_CELL_PT + FOOTER_GRID_OFFSET_PT;
//     const biteY = startY + row * FOOTER_CELL_PT;
//     doc.setFillColor(c.bg[0], c.bg[1], c.bg[2]);
//     doc.rect(biteX, biteY, FOOTER_CELL_PT, FOOTER_CELL_PT, 'F');
//   });
// };

// // ---------------------------------------------------------------------------
// // Main document builder (synchronous — accepts pre-loaded grain dataUrl)
// // ---------------------------------------------------------------------------

// export const buildProofPdfDoc = (
//   payload: ExportProofPayload,
//   theme: DocumentTheme = 'archival-sand',
//   options?: { grainDataUrl?: string | null }
// ): jsPDF => {
//   const c = THEME_CONFIGS[theme];
//   const doc = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'a4' });
//   const pw = doc.internal.pageSize.getWidth();
//   const ph = doc.internal.pageSize.getHeight();

//   // Safe bottom limit — content must not enter the footer band zone
//   const safeBottom = ph - FOOTER_BAND_HEIGHT_PT - 24;

//   paintBg(doc, pw, ph, c);

//   // ── HEADER ────────────────────────────────────────────────────────────────
//   const emblemSize = 19;
//   let cursorY = MARGIN_Y;

//   drawEmblem(doc, MARGIN_X, cursorY, emblemSize, c);

//   const issuerTextX = MARGIN_X + emblemSize + 7;

//   // Issuer name — font-medium
//   doc.setFont('helvetica', 'bold');
//   doc.setFontSize(11);
//   doc.setTextColor(c.ink[0], c.ink[1], c.ink[2]);
//   doc.text(payload.issuer.name, issuerTextX, cursorY + 7);

//   // Issuer address
//   doc.setFont('helvetica', 'normal');
//   doc.setFontSize(TABLE_FONT_SIZE);
//   doc.setTextColor(c.muted[0], c.muted[1], c.muted[2]);
//   doc.text(`${payload.issuer.address}, ${payload.issuer.city}`, issuerTextX, cursorY + 17);

//   // Right: phone + email
//   doc.setFont('helvetica', 'normal');
//   doc.setFontSize(TABLE_FONT_SIZE);
//   doc.setTextColor(c.muted[0], c.muted[1], c.muted[2]);
//   doc.text(payload.issuer.phone, pw - MARGIN_X, cursorY + 7, { align: 'right' });
//   doc.text(payload.issuer.email, pw - MARGIN_X, cursorY + 17, { align: 'right' });

//   // ── INFO SECTION (mt-[7em]) ────────────────────────────────────────────────
//   cursorY += emblemSize + GAP_HEADER_TO_INFO;

//   const copy = DOC_COPY[payload.documentType];
//   const colMid = pw / 2;
//   const infoY = cursorY;
//   const infoLineH = FIELD_LINE_H;

//   // Left field — doc type
//   doc.setFont('helvetica', 'normal');
//   doc.setFontSize(TABLE_FONT_SIZE);
//   doc.setTextColor(c.muted[0], c.muted[1], c.muted[2]);
//   doc.text(copy.infoLabel, MARGIN_X, infoY);

//   const lValueX = MARGIN_X + FIELD_LABEL_W;

//   // title: font-medium
//   doc.setFont('helvetica', 'bold');
//   doc.setFontSize(9);
//   doc.setTextColor(c.ink[0], c.ink[1], c.ink[2]);
//   doc.text(copy.title, lValueX, infoY);

//   // serial number: font-mono
//   doc.setFont('courier', 'normal');
//   doc.setFontSize(8);
//   doc.setTextColor(c.ink[0], c.ink[1], c.ink[2]);
//   doc.text(`No. ${payload.serialNumber}`, lValueX, infoY + infoLineH);

//   const issueDate = new Date(payload.issueDate).toLocaleDateString('en-US', {
//     year: 'numeric',
//     month: 'short',
//     day: 'numeric',
//   });

//   doc.setFont('helvetica', 'normal');
//   doc.setFontSize(TABLE_FONT_SIZE);
//   doc.setTextColor(c.muted[0], c.muted[1], c.muted[2]);
//   doc.text(`Issued: ${issueDate}`, lValueX, infoY + infoLineH * 2);
//   doc.text(payload.periodLabel ?? `Tax year ${payload.taxYear}`, lValueX, infoY + infoLineH * 3);

//   // Right field — contributor
//   const rLabelX = colMid;
//   const rValueX = colMid + FIELD_LABEL_W;

//   doc.setFont('helvetica', 'normal');
//   doc.setFontSize(TABLE_FONT_SIZE);
//   doc.setTextColor(c.muted[0], c.muted[1], c.muted[2]);
//   doc.text('Contributor:', rLabelX, infoY);

//   doc.setFont('helvetica', 'bold');
//   doc.setFontSize(9);
//   doc.setTextColor(c.ink[0], c.ink[1], c.ink[2]);
//   doc.text(payload.benefactor.name, rValueX, infoY);

//   doc.setFont('helvetica', 'normal');
//   doc.setFontSize(TABLE_FONT_SIZE);
//   doc.setTextColor(c.muted[0], c.muted[1], c.muted[2]);
//   doc.text(`${payload.benefactor.donorCode} · ${payload.benefactor.donorType}`, rValueX, infoY + infoLineH);

//   let rOffset = 2;
//   if (payload.benefactor.email) {
//     doc.text(payload.benefactor.email, rValueX, infoY + infoLineH * rOffset);
//     rOffset++;
//   }
//   if (payload.benefactor.tin) {
//     doc.text(`TIN: ${payload.benefactor.tin}`, rValueX, infoY + infoLineH * rOffset);
//   }

//   // ── LEDGER TABLE (mt-[4.6em]) ──────────────────────────────────────────────
//   cursorY = infoY + infoLineH * 5 + GAP_INFO_TO_TABLE;

//   const tW = pw - MARGIN_X * 2; // total table width
//   // Col widths matching preview colgroup  (flex | 10em | 11em | 12em)
//   const c3W = Math.round(12 * EM); // Total (ETB)
//   const c2W = Math.round(11 * EM); // Original
//   const c1W = Math.round(10 * EM); // Date
//   const c0W = tW - c1W - c2W - c3W; // Description (remaining)

//   const colX = [
//     MARGIN_X,
//     MARGIN_X + c0W,
//     MARGIN_X + c0W + c1W,
//     MARGIN_X + c0W + c1W + c2W,
//   ];

//   // Header — border-y rule (matches `border-y` class)
//   const thLineH = Math.round(0.95 * EM * 2); // py-[0.95em] top + bottom
//   const thTextY = cursorY + thLineH * 0.6;

//   doc.setDrawColor(c.border[0], c.border[1], c.border[2]);
//   doc.setLineWidth(0.5);
//   doc.line(MARGIN_X, cursorY, MARGIN_X + tW, cursorY); // top rule
//   doc.line(MARGIN_X, cursorY + thLineH, MARGIN_X + tW, cursorY + thLineH); // bottom rule

//   doc.setFont('helvetica', 'normal');
//   doc.setFontSize(TABLE_FONT_SIZE);
//   doc.setTextColor(c.muted[0], c.muted[1], c.muted[2]);
//   doc.text('Description', colX[0], thTextY);
//   doc.text('Date', colX[1], thTextY);
//   doc.text('Original', colX[2], thTextY);
//   doc.text('Total (ETB)', MARGIN_X + tW, thTextY, { align: 'right' });

//   let rowY = cursorY + thLineH + 8;

//   // addPage helper — resets row cursor, paints background, does NOT draw footer
//   const nextPage = () => {
//     doc.addPage();
//     paintBg(doc, pw, ph, c);
//     rowY = MARGIN_Y;
//   };

//   const ensureRowSpace = (needed: number) => {
//     if (rowY + needed > safeBottom) nextPage();
//   };

//   // Table body rows
//   for (const item of payload.items) {
//     const hasOriginal =
//       item.originalCurrency &&
//       item.originalAmount != null &&
//       item.originalCurrency !== 'ETB';
//     const origStr = hasOriginal
//       ? formatStatutoryCurrency(item.originalAmount as number, item.originalCurrency as string)
//       : '—';
//     const totalStr = formatStatutoryCurrency(item.amount, 'ETB');

//     // Measure allocation wrap (py-[1.15em] ≈ table row padding)
//     doc.setFont('helvetica', 'normal');
//     doc.setFontSize(TABLE_FONT_SIZE);
//     const allocLines: string[] = doc.splitTextToSize(item.allocation, c0W - 4);
//     const rowTotalH = allocLines.length * TABLE_ROW_MAIN_H + TABLE_ROW_SUB_H + TABLE_ROW_GAP;

//     ensureRowSpace(rowTotalH);

//     // Description column
//     doc.setFont('helvetica', 'normal');
//     doc.setFontSize(TABLE_FONT_SIZE);
//     doc.setTextColor(c.ink[0], c.ink[1], c.ink[2]);
//     allocLines.forEach((line, li) => doc.text(line, colX[0], rowY + li * TABLE_ROW_MAIN_H));

//     const subLineY = rowY + allocLines.length * TABLE_ROW_MAIN_H;
//     doc.setFont('helvetica', 'normal');
//     doc.setFontSize(6.5);
//     doc.setTextColor(c.muted[0], c.muted[1], c.muted[2]);
//     doc.text(`${item.reference} · ${item.paymentMethod}`, colX[0], subLineY);

//     // Date column
//     doc.setFont('helvetica', 'normal');
//     doc.setFontSize(TABLE_FONT_SIZE);
//     doc.setTextColor(c.ink[0], c.ink[1], c.ink[2]);
//     doc.text(item.date, colX[1], rowY);

//     // Original column
//     if (hasOriginal) {
//       doc.setTextColor(c.ink[0], c.ink[1], c.ink[2]);
//     } else {
//       doc.setTextColor(c.muted[0], c.muted[1], c.muted[2]);
//     }
//     doc.text(origStr, colX[2], rowY);

//     // Total (ETB) — right-aligned
//     doc.setTextColor(c.ink[0], c.ink[1], c.ink[2]);
//     doc.text(totalStr, MARGIN_X + tW, rowY, { align: 'right' });

//     rowY += rowTotalH;

//     // Row separator (border-b)
//     doc.setDrawColor(c.border[0], c.border[1], c.border[2]);
//     doc.setLineWidth(0.3);
//     doc.line(MARGIN_X, rowY - TABLE_ROW_GAP + 1, MARGIN_X + tW, rowY - TABLE_ROW_GAP + 1);
//   }

//   // ── tfoot: Subtotal / Deductible / Certified total ────────────────────────
//   ensureRowSpace(50);

//   const deductiblePct =
//     payload.totals.totalStatutoryAmount > 0
//       ? (payload.totals.totalTaxDeductibleAmount / payload.totals.totalStatutoryAmount) * 100
//       : 100;
//   const deductibleLabel = Number.isInteger(deductiblePct)
//     ? String(deductiblePct)
//     : deductiblePct.toFixed(1);

//   const tfootLineH = 12;
//   const tfootLabelX = colX[2]; // "Original" column x — matches colspan=2 empty + label in col3

//   // Subtotal row
//   doc.setFont('helvetica', 'normal');
//   doc.setFontSize(TABLE_FONT_SIZE);
//   doc.setTextColor(c.muted[0], c.muted[1], c.muted[2]);
//   doc.text('Subtotal', tfootLabelX, rowY + 4);
//   doc.setTextColor(c.ink[0], c.ink[1], c.ink[2]);
//   doc.text(payload.totals.formattedTotalStatutory, MARGIN_X + tW, rowY + 4, { align: 'right' });
//   rowY += tfootLineH;

//   // Deductible row
//   doc.setTextColor(c.muted[0], c.muted[1], c.muted[2]);
//   doc.text(`Deductible (${deductibleLabel}%)`, tfootLabelX, rowY + 4);
//   doc.setTextColor(c.ink[0], c.ink[1], c.ink[2]);
//   doc.text(payload.totals.formattedTaxDeductible, MARGIN_X + tW, rowY + 4, { align: 'right' });
//   rowY += tfootLineH;

//   // Border-top above certified total (matches border-t RULE)
//   doc.setDrawColor(c.border[0], c.border[1], c.border[2]);
//   doc.setLineWidth(0.5);
//   doc.line(tfootLabelX, rowY + 2, MARGIN_X + tW, rowY + 2);
//   rowY += 8;

//   // Certified total — font-semibold
//   doc.setFont('helvetica', 'bold');
//   doc.setFontSize(8);
//   doc.setTextColor(c.ink[0], c.ink[1], c.ink[2]);
//   doc.text('Certified total:', tfootLabelX, rowY + 4);
//   doc.setTextColor(c.ink[0], c.ink[1], c.ink[2]);
//   doc.text(payload.totals.formattedTotalStatutory, MARGIN_X + tW, rowY + 4, { align: 'right' });
//   rowY += tfootLineH;

//   // ── FIELD ROWS (mt-[5em], space-y-[2.2em]) ────────────────────────────────
//   cursorY = rowY + GAP_TABLE_TO_FIELDS;

//   /**
//    * Render a field block and advance cursorY.
//    * Explicit ink colour is set for every value line to prevent state bleed.
//    */
//   const renderField = (label: string, valueLines: string[], opts?: { monoValue?: boolean }) => {
//     const needed = FIELD_LINE_H * Math.max(1, valueLines.length) + GAP_FIELD_TO_FIELD + 8;
//     if (cursorY + needed > safeBottom) {
//       doc.addPage();
//       paintBg(doc, pw, ph, c);
//       cursorY = MARGIN_Y;
//     }
//     // Reset font to helvetica before every field
//     doc.setFont('helvetica', 'normal');
//     doc.setFontSize(TABLE_FONT_SIZE);
//     cursorY = drawField(doc, label, valueLines, MARGIN_X, cursorY, c, opts);
//     cursorY += GAP_FIELD_TO_FIELD;
//   };

//   // "Received as:" — only when currency breakdowns exist
//   if (payload.totals.currencyBreakdowns.length > 0) {
//     renderField(
//       'Received as:',
//       payload.totals.currencyBreakdowns.map((b) => b.formatted)
//     );
//   }

//   // "Notice:" — wrap to ~60% of content width
//   const clauseLines: string[] = doc.splitTextToSize(payload.statutoryClause, tW * 0.6);
//   renderField('Notice:', clauseLines);

//   // "Issued by:"
//   renderField('Issued by:', [
//     payload.issuer.legalName,
//     payload.issuer.ngoLicense,
//     `TIN: ${payload.issuer.tin} · ${payload.issuer.vat}`,
//   ]);

//   // "Payment info:"
//   renderField('Payment info:', [
//     payload.settlementInfo.bankName,
//     `Account Name: ${payload.settlementInfo.accountName}`,
//     `Account No: ${payload.settlementInfo.accountNumber}`,
//     `SWIFT/BIC: ${payload.settlementInfo.swiftBic}`,
//     `Telebirr: ${payload.settlementInfo.telebirrMerchantId} · Chapa: ${payload.settlementInfo.chapaMerchantId}`,
//   ]);

//   // "Verify:" — host line in normal, hash line in mono
//   const verifyHost = payload.issuer.verificationBaseUrl.replace(/^https?:\/\//, '');
//   const hashLine = `${payload.serialNumber} · ${payload.verificationHash}`;
//   const hashLines: string[] = doc.splitTextToSize(hashLine, tW - FIELD_LABEL_W);

//   const verifyLines = [verifyHost, ...hashLines];
//   const verifyNeeded = FIELD_LINE_H * Math.max(1, verifyLines.length) + GAP_FIELD_TO_FIELD + 8;
//   if (cursorY + verifyNeeded > safeBottom) {
//     doc.addPage();
//     paintBg(doc, pw, ph, c);
//     cursorY = MARGIN_Y;
//   }

//   // Label
//   doc.setFont('helvetica', 'normal');
//   doc.setFontSize(TABLE_FONT_SIZE);
//   doc.setTextColor(c.muted[0], c.muted[1], c.muted[2]);
//   doc.text('Verify:', MARGIN_X, cursorY);

//   // Host (normal)
//   doc.setFont('helvetica', 'normal');
//   doc.setTextColor(c.ink[0], c.ink[1], c.ink[2]);
//   doc.text(verifyHost, MARGIN_X + FIELD_LABEL_W, cursorY);

//   // Hash (mono, muted) — mirrors className="break-all font-mono" in preview
//   doc.setFont('courier', 'normal');
//   doc.setFontSize(7);
//   doc.setTextColor(c.muted[0], c.muted[1], c.muted[2]);
//   hashLines.forEach((line, li) => {
//     doc.text(line, MARGIN_X + FIELD_LABEL_W, cursorY + FIELD_LINE_H * (li + 1));
//   });

//   // ── FOOTER BAND ────────────────────────────────────────────────────────────
//   // Always on the current last page
//   drawFooterBand(doc, theme, pw, ph, c, options?.grainDataUrl);

//   return doc;
// };

// // ---------------------------------------------------------------------------
// // Public download function — async so it can fetch the grain texture first
// // ---------------------------------------------------------------------------

// export const downloadProofPdf = async (
//   payload: ExportProofPayload,
//   theme: DocumentTheme = 'archival-sand',
//   filename?: string
// ): Promise<void> => {
//   // Attempt to load the grain texture from the app's public folder
//   let grainDataUrl: string | null = null;
//   try {
//     const res = await fetch(GRAIN_PATHS[theme]);
//     if (res.ok) {
//       const blob = await res.blob();
//       grainDataUrl = await new Promise<string>((resolve, reject) => {
//         const reader = new FileReader();
//         reader.onload = () => resolve(reader.result as string);
//         reader.onerror = reject;
//         reader.readAsDataURL(blob);
//       });
//     }
//   } catch {
//     // Grain texture not reachable — render with flat dark band (graceful fallback)
//   }

//   const doc = buildProofPdfDoc(payload, theme, { grainDataUrl });
//   const defaultFilename = `${payload.serialNumber.toLowerCase()}-${theme}.pdf`;
//   doc.save(filename || defaultFilename);
// };

import { jsPDF } from 'jspdf';
import type { DocumentTheme, ExportProofPayload } from '@/types/export';
import { formatStatutoryCurrency } from './legalProofEngine';
import {
  THEMES,
  MUTED_MIX,
  RULE_MIX,
  DOC_COPY,
  SHEET_EM,
  GRAIN,
  BAND_BASE,
  BAND_EM,
  CELL,
  GRID_OFFSET,
  PIXELS,
} from './exportTokens';

/**
 * Vector PDF for the export studio.
 *
 * The preview is laid out in em on a SHEET_EM-wide paper. This compiler maps that paper onto the
 * page width (1em = pageWidth / SHEET_EM) and replays the same box model: same paddings, same
 * column widths, same line-heights, same colours (derived from the same tokens). The only
 * addition is pagination, which the on-screen sheet doesn't need.
 *
 * Things the preview does that look like one value but are not (CSS em is relative to the element):
 *   - mt-[7em] / gap-x-[2em] on a text-[0.88em] element are 6.16em / 1.76em
 *   - mt-[5em] / space-y-[2.2em] on a text-[0.88em] element are 4.4em / 1.936em
 *   - table rows are text-[1.1em], so py-[1.15em] is 1.265em and the sub-line is 0.825em
 */

type RGB = [number, number, number];

const hexToRgb = (h: string): RGB => {
  const n = parseInt(h.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
// What `color-mix(currentColor a%, transparent)` looks like over the paper.
const blend = (fg: RGB, bg: RGB, a: number): RGB =>
  [0, 1, 2].map((i) => Math.round(fg[i] * a + bg[i] * (1 - a))) as RGB;

export interface ThemeColors {
  bg: RGB;
  ink: RGB;
  /** ink at MUTED_MIX over the paper */
  muted: RGB;
  /** ink at RULE_MIX over the paper */
  border: RGB;
  accent: RGB;
}

const buildColors = (id: DocumentTheme): ThemeColors => {
  const t = THEMES[id];
  const bg = hexToRgb(t.paper);
  const ink = hexToRgb(t.ink);
  return { bg, ink, accent: hexToRgb(t.accent), muted: blend(ink, bg, MUTED_MIX), border: blend(ink, bg, RULE_MIX) };
};

export const THEME_CONFIGS: Record<DocumentTheme, ThemeColors> = {
  'archival-sand': buildColors('archival-sand'),
  'modern-noir': buildColors('modern-noir'),
  'swiss-clean': buildColors('swiss-clean'),
};

// Kept for existing imports. A4 width in pt / SHEET_EM * CELL.
export const FOOTER_PIXELS = PIXELS;
export const FOOTER_CELL_PT = (595.28 / SHEET_EM) * CELL;

/* ------------------------------------------------------------------ */
/* Low-level helpers                                                   */
/* ------------------------------------------------------------------ */

type Weight = 'regular' | 'medium' | 'bold' | 'mono';
interface TextOpts {
  fs: number;
  color: RGB;
  weight?: Weight;
  align?: 'left' | 'right';
}

/** Baseline that centres a text run in a CSS line box (Helvetica-like metrics). */
const baseline = (top: number, lineH: number, fs: number) => top + lineH / 2 + 0.3465 * fs;

const setFace = (doc: jsPDF, fs: number, weight: Weight = 'regular') => {
  if (weight === 'mono') doc.setFont('courier', 'normal');
  else if (weight === 'bold') doc.setFont('helvetica', 'bold');
  else doc.setFont('helvetica', 'normal');
  doc.setFontSize(fs);
};

const put = (doc: jsPDF, str: string, x: number, y: number, o: TextOpts) => {
  const weight = o.weight ?? 'regular';
  setFace(doc, o.fs, weight);
  doc.setTextColor(o.color[0], o.color[1], o.color[2]);
  if (weight === 'medium') {
    // Helvetica has no 500 weight: a hairline stroke on the glyphs lands between regular and bold.
    doc.setDrawColor(o.color[0], o.color[1], o.color[2]);
    doc.setLineWidth(o.fs * 0.022);
    doc.text(str, x, y, { align: o.align, renderingMode: 'fillThenStroke' });
  } else {
    doc.text(str, x, y, { align: o.align });
  }
};

/** CSS `break-all`: wrap on any character. */
const wrapAny = (doc: jsPDF, str: string, maxW: number): string[] => {
  const out: string[] = [];
  let cur = '';
  for (const ch of str) {
    if (cur && doc.getTextWidth(cur + ch) > maxW) {
      out.push(cur);
      cur = ch;
    } else cur += ch;
  }
  if (cur || !out.length) out.push(cur);
  return out;
};

const rule = (doc: jsPDF, c: ThemeColors, x1: number, x2: number, y: number) => {
  doc.setDrawColor(c.border[0], c.border[1], c.border[2]);
  doc.setLineWidth(0.75); // 1 CSS px
  doc.line(x1, y, x2, y);
};

const paintBg = (doc: jsPDF, pw: number, ph: number, c: ThemeColors) => {
  doc.setFillColor(c.bg[0], c.bg[1], c.bg[2]);
  doc.rect(0, 0, pw, ph, 'F');
};

/**
 * The Tibeb mark, same geometry as ExportEmblem (viewBox 1 1 42 42): rounded diamond outline + dot.
 * Corners are the SVG's r=4 arcs, built from cubic béziers.
 */
const drawEmblem = (doc: jsPDF, x: number, y: number, size: number, c: ThemeColors) => {
  const s = size / 42;
  const P = (u: number, v: number): [number, number] => [x + (u - 1) * s, y + (v - 1) * s];
  const V: Array<[number, number]> = [
    [22, 3],
    [41, 22],
    [22, 41],
    [3, 22],
  ];
  const R = 4;
  const K = 0.5523;
  const unit = (dx: number, dy: number): [number, number] => {
    const l = Math.hypot(dx, dy);
    return [dx / l, dy / l];
  };
  const corners = V.map((v, i) => {
    const prev = V[(i + 3) % 4];
    const next = V[(i + 1) % 4];
    const din = unit(v[0] - prev[0], v[1] - prev[1]);
    const dout = unit(next[0] - v[0], next[1] - v[1]);
    const A: [number, number] = [v[0] - din[0] * R, v[1] - din[1] * R];
    const B: [number, number] = [v[0] + dout[0] * R, v[1] + dout[1] * R];
    return { v, A, B };
  });

  doc.setDrawColor(c.ink[0], c.ink[1], c.ink[2]);
  doc.setLineWidth(1.75 * s);
  doc.setLineJoin('round');
  doc.moveTo(...P(corners[0].B[0], corners[0].B[1]));
  for (const i of [1, 2, 3, 0]) {
    const { v, A, B } = corners[i];
    doc.lineTo(...P(A[0], A[1]));
    const c1 = P(A[0] + K * (v[0] - A[0]), A[1] + K * (v[1] - A[1]));
    const c2 = P(B[0] + K * (v[0] - B[0]), B[1] + K * (v[1] - B[1]));
    const e = P(B[0], B[1]);
    doc.curveTo(c1[0], c1[1], c2[0], c2[1], e[0], e[1]);
  }
  doc.close();
  doc.stroke();
  doc.setLineJoin('miter');

  doc.setFillColor(c.ink[0], c.ink[1], c.ink[2]);
  const [cx, cy] = P(22, 22);
  doc.circle(cx, cy, 3.75 * s, 'F');
};

/** Footer band: texture + the paper-coloured bites. Same grid as FooterBand in the preview. */
const drawFooterBand = (
  doc: jsPDF,
  theme: DocumentTheme,
  pw: number,
  ph: number,
  em: number,
  c: ThemeColors,
  grainDataUrl?: string | null
) => {
  const bandH = BAND_EM * em;
  const top = ph - bandH;
  const base = hexToRgb(BAND_BASE[theme]);

  doc.setFillColor(base[0], base[1], base[2]);
  doc.rect(0, top, pw, bandH, 'F');

  // The texture is cut to the band's exact aspect ratio (SHEET_EM : BAND_EM), so no cropping here.
  if (grainDataUrl) doc.addImage(grainDataUrl, 'JPEG', 0, top, pw, bandH, '', 'FAST');

  doc.setFillColor(c.bg[0], c.bg[1], c.bg[2]);
  PIXELS.forEach(([col, row]) => {
    doc.rect((col * CELL + GRID_OFFSET) * em, top + row * CELL * em, CELL * em, CELL * em, 'F');
  });
};

/* ------------------------------------------------------------------ */
/* Document                                                            */
/* ------------------------------------------------------------------ */

interface Line {
  t: string;
  w?: Weight;
}

export const buildProofPdfDoc = (
  payload: ExportProofPayload,
  theme: DocumentTheme = 'archival-sand',
  options?: { grainDataUrl?: string | null; includeFooter?: boolean }
): jsPDF => {
  const includeFooter = options?.includeFooter ?? true;
  const c = THEME_CONFIGS[theme];
  const doc = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'a4' });
  const pw = doc.internal.pageSize.getWidth();
  const ph = doc.internal.pageSize.getHeight();

  const em = pw / SHEET_EM;
  const E = (n: number) => n * em;

  const X0 = E(4.8); // px-[4.8em]
  const X1 = pw - E(4.8);
  const CW = X1 - X0;
  const TOP = E(4.6); // pt-[4.6em]
  // Content must clear pb-[4.6em] and the footer band (only the last page gets the band).
  const safeBottom = includeFooter ? ph - E(BAND_EM) - E(4.6) : ph - E(4.6);
  // Ledger rows may use the whole page; only the closing blocks (totals, fields) must clear the band.
  const rowBottom = ph - E(4.6);

  let y = TOP;
  paintBg(doc, pw, ph, c);

  const newPage = () => {
    doc.addPage();
    paintBg(doc, pw, ph, c);
    y = TOP;
  };

  /* ---- Header: flex, items-center, gap-[1.2em], emblem size-[3.4em] ---- */
  const emblem = E(3.4);
  drawEmblem(doc, X0, y, emblem, c);
  const hLH = E(1.4);
  const hTop = y + (emblem - 2 * hLH) / 2;
  const hx = X0 + emblem + E(1.2);
  put(doc, payload.issuer.name, hx, baseline(hTop, hLH, E(1)), { fs: E(1), color: c.ink, weight: 'medium' });
  put(doc, `${payload.issuer.address}, ${payload.issuer.city}`, hx, baseline(hTop + hLH, hLH, E(1)), {
    fs: E(1),
    color: c.ink,
  });
  put(doc, payload.issuer.phone, X1, baseline(y, hLH, E(1)), { fs: E(1), color: c.ink, align: 'right' });
  put(doc, payload.issuer.email, X1, baseline(y + hLH, hLH, E(1)), { fs: E(1), color: c.ink, align: 'right' });
  y += emblem;

  /* ---- Info: grid-cols-2, text-[0.88em], mt-[7em] (=6.16em), gap-x-[2em] (=1.76em) ---- */
  const f88 = E(0.88);
  const lhVal = E(1.45 * 0.88); // leading-[1.45]
  const lhLabel = E(1.4 * 0.88);
  const labelW = E(8.6 * 0.88);
  const labelGap = E(0.88);
  const valOff = labelW + labelGap;

  y += E(7 * 0.88);
  const gapX = E(2 * 0.88);
  const colW = (CW - gapX) / 2;
  const leftX = X0;
  const rightX = X0 + colW + gapX;

  const issueDate = new Date(payload.issueDate).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
  const copy = DOC_COPY[payload.documentType];

  const wrapLines = (lines: Line[], maxW: number): Line[] =>
    lines.flatMap((l) => {
      setFace(doc, f88, l.w ?? 'regular');
      const parts = l.w === 'mono' ? wrapAny(doc, l.t, maxW) : (doc.splitTextToSize(l.t, maxW) as string[]);
      return parts.map((t) => ({ t, w: l.w }));
    });

  const drawFieldAt = (x: number, top: number, label: string, lines: Line[]) => {
    put(doc, label, x, baseline(top, lhLabel, f88), { fs: f88, color: c.muted });
    lines.forEach((l, i) =>
      put(doc, l.t, x + valOff, baseline(top + i * lhVal, lhVal, f88), {
        fs: f88,
        color: c.ink,
        weight: l.w,
      })
    );
    return lines.length * lhVal;
  };

  const infoL = wrapLines(
    [
      { t: copy.title, w: 'medium' },
      { t: `No. ${payload.serialNumber}`, w: 'mono' },
      { t: `Issued: ${issueDate}` },
      { t: payload.periodLabel ?? `Tax year ${payload.taxYear}` },
    ],
    colW - valOff
  );
  const infoRraw: Line[] = [
    { t: payload.benefactor.name, w: 'medium' },
    { t: `${payload.benefactor.donorCode} · ${payload.benefactor.donorType}` },
  ];
  if (payload.benefactor.email) infoRraw.push({ t: payload.benefactor.email, w: undefined });
  if (payload.benefactor.tin) infoRraw.push({ t: `TIN: ${payload.benefactor.tin}` });
  // The email is `break-all` in the preview; the rest wraps on spaces.
  const infoR = infoRraw.flatMap((l) => {
    if (l.t === payload.benefactor.email) {
      setFace(doc, f88);
      return wrapAny(doc, l.t, colW - valOff).map((t) => ({ t }));
    }
    return wrapLines([l], colW - valOff);
  });

  const hL = drawFieldAt(leftX, y, copy.infoLabel, infoL);
  const hR = drawFieldAt(rightX, y, 'Contributor:', infoR);
  y += Math.max(hL, hR);

  /* ---- Ledger: mt-[4.6em], colgroup flex | 10em | 11em | 12em ---- */
  y += E(4.6);
  const colX1 = X0 + (52.4 - 33) * em;
  const colX2 = colX1 + E(10);
  const w0 = colX1 - X0;
  const rowFs = E(1.1);
  const th = () => {
    // thead tr: border-y, th py-[0.95em], 1.4 line-height
    rule(doc, c, X0, X1, y);
    const top = y + E(0.95);
    const b = baseline(top, E(1.4), E(1));
    const o = { fs: E(1), color: c.muted };
    put(doc, 'Description', X0, b, o);
    put(doc, 'Date', colX1, b, o);
    put(doc, 'Original', colX2, b, o);
    put(doc, 'Total (ETB)', X1, b, { ...o, align: 'right' });
    y += E(0.95 * 2 + 1.4);
    rule(doc, c, X0, X1, y);
  };
  th();

  // Row metrics. The <tr> is text-[1.1em] so every em inside a row is 1.1 base em.
  const padY = E(1.15 * 1.1);
  const descLH = E(1.3 * 1.1); // leading-[1.3]
  const cellLH = E(1.4 * 1.1);
  const subFs = E(0.75 * 1.1);
  const subMt = E(0.35 * 0.75 * 1.1);
  const subLH = E(1.4 * 0.75 * 1.1);
  const cellPadR = E(1.1);

  for (const item of payload.items) {
    setFace(doc, rowFs);
    const allocLines = doc.splitTextToSize(item.allocation, w0 - cellPadR) as string[];
    const rowH = padY * 2 + allocLines.length * descLH + subMt + subLH;

    if (y + rowH > rowBottom) {
      newPage();
      th();
    }

    const hasOriginal = item.originalCurrency && item.originalAmount && item.originalCurrency !== 'ETB';
    const top = y + padY;

    allocLines.forEach((line, i) =>
      put(doc, line, X0, baseline(top + i * descLH, descLH, rowFs), { fs: rowFs, color: c.ink })
    );
    put(doc, `${item.reference} · ${item.paymentMethod}`, X0, baseline(top + allocLines.length * descLH + subMt, subLH, subFs), {
      fs: subFs,
      color: c.muted,
    });
    const b = baseline(top, cellLH, rowFs);
    put(doc, item.date, colX1, b, { fs: rowFs, color: c.ink });
    put(
      doc,
      hasOriginal
        ? formatStatutoryCurrency(item.originalAmount as number, item.originalCurrency as string)
        : '—',
      colX2,
      b,
      { fs: rowFs, color: hasOriginal ? c.ink : c.muted }
    );
    put(doc, formatStatutoryCurrency(item.amount, 'ETB'), X1, b, { fs: rowFs, color: c.ink, align: 'right' });

    y += rowH;
    rule(doc, c, X0, X1, y);
  }

  /* ---- tfoot (kept together) ---- */
  const totals = payload.totals;
  const fs1 = E(1);
  const lh1 = E(1.4);
  if (y + E(3.2 + 2.7 + 2.5) > safeBottom) newPage();

  const deductiblePct =
    totals.totalStatutoryAmount > 0 ? (totals.totalTaxDeductibleAmount / totals.totalStatutoryAmount) * 100 : 100;
  const deductibleLabel = Number.isInteger(deductiblePct) ? String(deductiblePct) : deductiblePct.toFixed(1);

  // Subtotal: pt-[1.3em] pb-[0.5em]
  let b = baseline(y + E(1.3), lh1, fs1);
  put(doc, 'Subtotal', colX2, b, { fs: fs1, color: c.muted });
  put(doc, totals.formattedTotalStatutory, X1, b, { fs: fs1, color: c.ink, align: 'right' });
  y += E(1.3 + 1.4 + 0.5);
  // Deductible: pb-[1.3em]
  b = baseline(y, lh1, fs1);
  put(doc, `Deductible (${deductibleLabel}%)`, colX2, b, { fs: fs1, color: c.muted });
  put(doc, totals.formattedTaxDeductible, X1, b, { fs: fs1, color: c.ink, align: 'right' });
  y += E(1.4 + 1.3);
  // Certified total: border-t, pt-[1.1em], font-semibold
  rule(doc, c, X0, X1, y);
  b = baseline(y + E(1.1), lh1, fs1);
  put(doc, 'Certified total:', colX2, b, { fs: fs1, color: c.ink, weight: 'bold' });
  put(doc, totals.formattedTotalStatutory, X1, b, { fs: fs1, color: c.ink, weight: 'bold', align: 'right' });
  y += E(1.1 + 1.4);

  /* ---- Fields: mt-[5em] (=4.4em), space-y-[2.2em] (=1.936em), text-[0.88em] ---- */
  y += E(5 * 0.88);
  const fieldGap = E(2.2 * 0.88);
  const valW = CW - valOff;

  const field = (label: string, raw: Line[], maxW = valW) => {
    const lines = wrapLines(raw, maxW);
    if (y + lines.length * lhVal > safeBottom) newPage();
    y += drawFieldAt(X0, y, label, lines) + fieldGap;
  };

  if (totals.currencyBreakdowns.length > 0) {
    field('Received as:', totals.currencyBreakdowns.map((x) => ({ t: x.formatted })));
  }
  field('Notice:', [{ t: payload.statutoryClause }], Math.min(E(36 * 0.88), valW)); // max-w-[36em]
  field('Issued by:', [
    { t: payload.issuer.legalName },
    { t: payload.issuer.ngoLicense },
    { t: `TIN: ${payload.issuer.tin} · ${payload.issuer.vat}` },
  ]);
  field('Payment info:', [
    { t: payload.settlementInfo.bankName },
    { t: `Account Name: ${payload.settlementInfo.accountName}` },
    { t: `Account No: ${payload.settlementInfo.accountNumber}` },
    { t: `SWIFT/BIC: ${payload.settlementInfo.swiftBic}` },
    { t: `Telebirr: ${payload.settlementInfo.telebirrMerchantId} · Chapa: ${payload.settlementInfo.chapaMerchantId}` },
  ]);
  field('Verify:', [
    { t: payload.issuer.verificationBaseUrl.replace(/^https?:\/\//, '') },
    { t: `${payload.serialNumber} · ${payload.verificationHash}`, w: 'mono' },
  ]);

  /* ---- Footer band: last page only ---- */
  if (includeFooter) {
    drawFooterBand(doc, theme, pw, ph, em, c, options?.grainDataUrl);
  }

  return doc;
};

/* ------------------------------------------------------------------ */
/* Download                                                            */
/* ------------------------------------------------------------------ */

export const downloadProofPdf = async (
  payload: ExportProofPayload,
  theme: DocumentTheme = 'archival-sand',
  filename?: string,
  options?: { includeFooter?: boolean }
): Promise<void> => {
  const includeFooter = options?.includeFooter ?? true;
  let grainDataUrl: string | null = null;
  if (includeFooter) {
    try {
      const res = await fetch(GRAIN[theme]);
      if (res.ok) {
        const blob = await res.blob();
        grainDataUrl = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result as string);
          reader.onerror = reject;
          reader.readAsDataURL(blob);
        });
      }
    } catch {
      // Texture unreachable: the band falls back to its flat black point.
    }
  }

  const doc = buildProofPdfDoc(payload, theme, { grainDataUrl, includeFooter });
  doc.save(filename || `${payload.serialNumber.toLowerCase()}-${theme}.pdf`);
};

/* ------------------------------------------------------------------ */
/* Print                                                               */
/* ------------------------------------------------------------------ */

export const printProofPdf = async (
  payload: ExportProofPayload,
  theme: DocumentTheme = 'archival-sand'
): Promise<void> => {
  // Printing always omits the decorative footer band so ink isn't wasted on paper.
  const doc = buildProofPdfDoc(payload, theme, { grainDataUrl: null, includeFooter: false });

  // In non-browser / test environments, building the document is sufficient
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return;
  }

  // Trigger standard PDF auto-print action
  doc.autoPrint();

  const blob = doc.output('blob');
  const blobUrl = URL.createObjectURL(blob);

  // Offscreen 1x1 transparent iframe (0x0 iframes can prevent Chrome/Edge from initializing the PDF plugin)
  const iframe = document.createElement('iframe');
  iframe.setAttribute('data-sheet-print-frame', 'true');
  iframe.style.position = 'fixed';
  iframe.style.left = '-9999px';
  iframe.style.top = '0';
  iframe.style.width = '1px';
  iframe.style.height = '1px';
  iframe.style.opacity = '0';
  iframe.style.pointerEvents = 'none';
  iframe.style.border = '0';
  iframe.src = blobUrl;

  document.body.appendChild(iframe);

  return new Promise<void>((resolve) => {
    let triggered = false;
    const triggerPrint = () => {
      if (triggered) return;
      triggered = true;
      try {
        iframe.contentWindow?.focus();
        iframe.contentWindow?.print();
      } catch {
        // Fallback if browser sandbox blocks iframe printing
        const w = window.open(blobUrl, '_blank');
        w?.focus();
      }
      resolve();

      // Clean up DOM iframe and blob URL after print dialog is invoked
      setTimeout(() => {
        if (iframe.parentNode) {
          iframe.parentNode.removeChild(iframe);
        }
        URL.revokeObjectURL(blobUrl);
      }, 60000);
    };

    iframe.onload = () => {
      setTimeout(triggerPrint, 200);
    };

    // Safety timeout in case browser does not fire onload on application/pdf iframe
    setTimeout(triggerPrint, 1000);
  });
};
