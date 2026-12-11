import { PaperSize } from '../types/report';

export interface PaperSpec {
  id: PaperSize;
  shortLabel: string;
  label: string;
  widthMm: number;
  heightMm: number;
  widthPx: number;
  heightPx: number;
  maxBodyHeightPx: number;
}

export const PAPER_SPECS: Record<PaperSize, PaperSpec> = {
  a4: {
    id: 'a4',
    shortLabel: 'A4',
    label: 'Kertas: A4 (210 × 297 mm)',
    widthMm: 210,
    heightMm: 297,
    widthPx: 794,
    heightPx: 1123,
    maxBodyHeightPx: 975,
  },
  f4: {
    id: 'f4',
    shortLabel: 'F4 / Folio',
    label: 'Kertas: F4 / Folio (215 × 330 mm)',
    widthMm: 215,
    heightMm: 330,
    widthPx: 813,
    heightPx: 1247,
    maxBodyHeightPx: 1099,
  },
  letter: {
    id: 'letter',
    shortLabel: 'Letter',
    label: 'Kertas: Letter (216 × 279 mm)',
    widthMm: 215.9,
    heightMm: 279.4,
    widthPx: 816,
    heightPx: 1056,
    maxBodyHeightPx: 908,
  },
  legal: {
    id: 'legal',
    shortLabel: 'Legal',
    label: 'Kertas: Legal (216 × 356 mm)',
    widthMm: 215.9,
    heightMm: 355.6,
    widthPx: 816,
    heightPx: 1344,
    maxBodyHeightPx: 1196,
  },
};

export const PAPER_OPTIONS: PaperSpec[] = [
  PAPER_SPECS.a4,
  PAPER_SPECS.f4,
  PAPER_SPECS.letter,
  PAPER_SPECS.legal,
];

export function getPaperSpec(size: PaperSize | undefined): PaperSpec {
  return PAPER_SPECS[size ?? 'a4'] ?? PAPER_SPECS.a4;
}
