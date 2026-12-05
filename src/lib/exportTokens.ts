import type { DocumentTheme, DocumentType } from '@/types/export';

/**
 * Single source of truth for the export document.
 * DocumentPreviewSheet (CSS, em-based) and vectorPdfCompiler (jsPDF, pt) both read from here,
 * so a colour, texture or footer-grid change can never drift between preview and PDF again.
 *
 * Units: the preview paper is SHEET_EM wide and everything is sized in em.
 * The PDF maps that 1:1 onto the page width (1em = pageWidth / SHEET_EM ≈ 9.6pt on A4).
 */

export const SHEET_EM = 62;

export const THEMES: Record<DocumentTheme, { paper: string; ink: string; accent: string }> = {
  'archival-sand': { paper: '#D9D7CB', ink: '#171715', accent: '#0D9488' },
  'modern-noir': { paper: '#0E1116', ink: '#ECEEF2', accent: '#38BDF8' },
  'swiss-clean': { paper: '#FFFFFF', ink: '#0A0A0A', accent: '#0A0A0A' },
};

// Mirrors MUTED / RULE in DocumentPreviewSheet (currentColor 62% / 20% over the paper).
export const MUTED_MIX = 0.62;
export const RULE_MIX = 0.2;

export const DOC_COPY: Record<DocumentType, { title: string; infoLabel: string }> = {
  'single-receipt': { title: 'Tax deductible receipt', infoLabel: 'Receipt info:' },
  'annual-statement': { title: 'Annual contribution statement', infoLabel: 'Statement info:' },
  'executive-ledger': { title: 'Executive donation ledger', infoLabel: 'Ledger info:' },
};

/* ---- Footer band ---------------------------------------------------- */

export const GRAIN: Record<DocumentTheme, string> = {
  'archival-sand': '/textures/export-grain-sand.jpg',
  'modern-noir': '/textures/export-grain-noir.jpg',
  'swiss-clean': '/textures/export-grain-swiss.jpg',
};

// Each texture's black point: shown while the image loads / if it 404s.
export const BAND_BASE: Record<DocumentTheme, string> = {
  'archival-sand': '#0E0D0A',
  'modern-noir': '#020709',
  'swiss-clean': '#080808',
};

export const BAND_EM = 13.2;

// Pixel bites, in grid cells of CELL em. [col, row], row may be fractional.
// The textures are baked against this exact grid (4 flutes per cell).
export const CELL = 4.4;
export const GRID_OFFSET = 0.2;
export const PIXELS: ReadonlyArray<readonly [col: number, row: number]> = [
  [2, 0],
  [4, 1],
  [7, 2],
  [8, 1],
  [11, 0],
  [13, 1.5],
];