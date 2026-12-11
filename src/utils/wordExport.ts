import {
  AlignmentType,
  BorderStyle,
  Document,
  Footer,
  Header,
  ImageRun,
  LeaderType,
  Packer,
  PageBreak,
  Paragraph,
  ShadingType,
  Table,
  TableCell,
  TableLayoutType,
  TableRow,
  TabStopType,
  TextRun,
  UnderlineType,
  VerticalAlign,
  VerticalMergeType,
  WidthType,
} from 'docx';
import {
  ActivityReport,
  CurriculumCategory,
  MAX_PHOTOS_PER_SKILL,
  TrainingSessionItem,
} from '../types/report';
import { getPaperSpec } from './paperSizes';
import { getActiveTrainingReport, sumCurriculumByCategory } from './reportPreset';
import { formatJplNumber, sumAllDaysJpl, sumDayJpl } from './suratTugasPreset';

const FONT_FAMILY = 'Times New Roman';
const INK_BLACK = '000000';

function mmToTwip(mm: number): number {
  return Math.round(mm * 56.692913);
}

function sanitizeFileName(raw: string): string {
  const cleaned = raw
    .trim()
    .replace(/[\\/:*?"<>|]+/g, '')
    .replace(/\s+/g, '_')
    .slice(0, 64);
  return cleaned || 'Laporan_Pelaksanaan_Kegiatan';
}

interface DecodedImage {
  bytes: Uint8Array;
  type: 'jpg' | 'png';
  width: number;
  height: number;
}

function dataUrlToUint8Array(dataUrl: string): Uint8Array {
  const base64 = dataUrl.split(',')[1] ?? '';
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function loadImageDimensions(src: string): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve({ width: img.naturalWidth || 640, height: img.naturalHeight || 480 });
    img.onerror = () => reject(new Error('Gagal membaca dimensi gambar untuk Word.'));
    img.src = src;
  });
}

async function decodeImageForDocx(dataUrl: string): Promise<DecodedImage | null> {
  if (!dataUrl || !dataUrl.startsWith('data:image/')) return null;

  const { width, height } = await loadImageDimensions(dataUrl);

  if (dataUrl.startsWith('data:image/png')) {
    return {
      bytes: dataUrlToUint8Array(dataUrl),
      type: 'png',
      width,
      height,
    };
  }

  if (dataUrl.startsWith('data:image/jpeg') || dataUrl.startsWith('data:image/jpg')) {
    return {
      bytes: dataUrlToUint8Array(dataUrl),
      type: 'jpg',
      width,
      height,
    };
  }

  // Fallback for WEBP or other image mime: re-encode via canvas to JPEG
  const img = new Image();
  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve();
    img.onerror = () => reject(new Error('Format gambar tidak didukung.'));
    img.src = dataUrl;
  });
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(img, 0, 0);
  const jpegUrl = canvas.toDataURL('image/jpeg', 0.88);
  return {
    bytes: dataUrlToUint8Array(jpegUrl),
    type: 'jpg',
    width,
    height,
  };
}

function fitSize(
  srcW: number,
  srcH: number,
  maxW: number,
  maxH: number
): { width: number; height: number } {
  const ratio = Math.min(maxW / srcW, maxH / srcH, 1);
  return {
    width: Math.max(20, Math.round(srcW * ratio)),
    height: Math.max(20, Math.round(srcH * ratio)),
  };
}

function makeRun(
  text: string,
  opts: { bold?: boolean; italic?: boolean; sizePt?: number; underline?: boolean } = {}
): TextRun {
  return new TextRun({
    text,
    font: FONT_FAMILY,
    color: INK_BLACK,
    bold: opts.bold,
    italics: opts.italic,
    size: (opts.sizePt ?? 11) * 2,
    underline: opts.underline ? { type: UnderlineType.SINGLE, color: INK_BLACK } : undefined,
  });
}

function makeMultilineParagraphs(text: string, sizePt = 11): Paragraph[] {
  const lines = text.split(/\r?\n/);
  return lines.map(
    (line, idx) =>
      new Paragraph({
        alignment: AlignmentType.JUSTIFIED,
        spacing: {
          after: idx === lines.length - 1 ? 140 : 60,
          line: 276,
        },
        children: [makeRun(line, { sizePt })],
      })
  );
}

const NO_BORDERS = {
  top: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  bottom: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  left: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  right: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  insideHorizontal: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  insideVertical: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
};

const BLACK_BORDERS = {
  top: { style: BorderStyle.SINGLE, size: 6, color: INK_BLACK },
  bottom: { style: BorderStyle.SINGLE, size: 6, color: INK_BLACK },
  left: { style: BorderStyle.SINGLE, size: 6, color: INK_BLACK },
  right: { style: BorderStyle.SINGLE, size: 6, color: INK_BLACK },
  insideHorizontal: { style: BorderStyle.SINGLE, size: 6, color: INK_BLACK },
  insideVertical: { style: BorderStyle.SINGLE, size: 6, color: INK_BLACK },
};

const CELL_PADDING = { top: 90, bottom: 90, left: 130, right: 130 };

function toTitleCase(raw: string): string {
  return raw
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

function splitParagraphs(text: string): string[] {
  return text
    .split(/\r?\n/)
    .map((p) => p.trim())
    .filter(Boolean);
}

function makeIndentedParagraphs(text: string, sizePt = 11): Paragraph[] {
  return splitParagraphs(text).map(
    (line) =>
      new Paragraph({
        alignment: AlignmentType.JUSTIFIED,
        indent: { firstLine: mmToTwip(9) },
        spacing: { after: 100, line: 276 },
        children: [makeRun(line, { sizePt })],
      })
  );
}

function makeNumberedListParagraphs(
  items: string[],
  listStyle: 'alpha' | 'number',
  sizePt = 11
): Paragraph[] {
  const letters = 'abcdefghijklmnopqrstuvwxyz';
  return items
    .filter((x) => x.trim())
    .map((item, idx) => {
      const prefix =
        listStyle === 'alpha' ? `${letters[idx % letters.length]}.` : `${idx + 1}.`;
      return new Paragraph({
        alignment: AlignmentType.JUSTIFIED,
        indent: { left: mmToTwip(12), hanging: mmToTwip(5) },
        spacing: { after: 60, line: 260 },
        children: [makeRun(`${prefix}\t${item}`, { sizePt })],
      });
    });
}

async function buildSessionTableRow(
  session: TrainingSessionItem,
  docColW: number,
  ketColW: number,
  maxPhotoWpx: number
): Promise<TableRow> {
  const photos = session.photos.slice(0, MAX_PHOTOS_PER_SKILL);
  const photoChildren: Paragraph[] = [];

  for (let i = 0; i < photos.length; i++) {
    const decoded = await decodeImageForDocx(photos[i].dataUrl);
    if (decoded) {
      const fitted = fitSize(decoded.width, decoded.height, maxPhotoWpx, 160);
      photoChildren.push(
        new Paragraph({
          alignment: AlignmentType.CENTER,
          spacing: { after: i < photos.length - 1 ? 80 : 20 },
          children: [
            new ImageRun({
              type: decoded.type,
              data: decoded.bytes,
              transformation: fitted,
            }),
          ],
        })
      );
    }
  }

  const points: Array<{ label: string; value: string }> = [];
  if (session.deskripsi.trim()) points.push({ label: 'Deskripsi', value: session.deskripsi });
  if (session.fasilitator.trim()) points.push({ label: 'Fasilitator', value: session.fasilitator });
  if (session.ketepatanWaktu.trim())
    points.push({ label: 'Ketepatan waktu', value: session.ketepatanWaktu });
  if (session.sistematika.trim())
    points.push({ label: 'Sistematika', value: session.sistematika });
  if (session.metode.trim()) points.push({ label: 'Metode', value: session.metode });
  if (session.alatBantu.trim()) points.push({ label: 'Alat bantu', value: session.alatBantu });
  if (session.kegiatanFasilitator.trim())
    points.push({ label: 'Kegiatan fasilitator', value: session.kegiatanFasilitator });
  if (session.kegiatanPeserta.trim())
    points.push({ label: 'Kegiatan peserta', value: session.kegiatanPeserta });

  const ketChildren: Paragraph[] = [
    new Paragraph({
      spacing: { after: 30 },
      children: [makeRun(session.judulMateri.trim() || 'Materi / Skill Station', { bold: true, sizePt: 10.5 })],
    }),
  ];

  if (session.waktu.trim()) {
    ketChildren.push(
      new Paragraph({
        spacing: { after: 40 },
        children: [makeRun(`Pukul: ${session.waktu}`, { bold: true, sizePt: 10 })],
      })
    );
  }

  points.forEach((pt, idx) => {
    ketChildren.push(
      new Paragraph({
        alignment: AlignmentType.JUSTIFIED,
        indent: { left: mmToTwip(5), hanging: mmToTwip(4) },
        spacing: { after: 30, line: 240 },
        children: [makeRun(`${idx + 1}. ${pt.label}: ${pt.value}`, { sizePt: 10 })],
      })
    );
  });

  return new TableRow({
    cantSplit: true,
    children: [
      new TableCell({
        width: { size: docColW, type: WidthType.DXA },
        verticalAlign: VerticalAlign.CENTER,
        margins: { top: 80, bottom: 80, left: 80, right: 80 },
        children: photoChildren.length > 0 ? photoChildren : [new Paragraph('')],
      }),
      new TableCell({
        width: { size: ketColW, type: WidthType.DXA },
        verticalAlign: VerticalAlign.TOP,
        margins: { top: 80, bottom: 80, left: 100, right: 100 },
        children: ketChildren,
      }),
    ],
  });
}

async function buildSessionTable(
  bannerTitle: string,
  sessions: TrainingSessionItem[],
  printableWidthTwips: number,
  printableWidthPx: number
): Promise<Table> {
  const docColW = Math.round(printableWidthTwips * 0.44);
  const ketColW = printableWidthTwips - docColW;
  const maxPhotoWpx = Math.round(printableWidthPx * 0.4) - 16;

  const headerRows: TableRow[] = [];
  if (bannerTitle.trim()) {
    headerRows.push(
      new TableRow({
        tableHeader: true,
        children: [
          new TableCell({
            columnSpan: 2,
            width: { size: printableWidthTwips, type: WidthType.DXA },
            shading: { type: ShadingType.CLEAR, color: 'auto', fill: 'D9D9D9' },
            margins: { top: 50, bottom: 50, left: 100, right: 100 },
            children: [
              new Paragraph({
                children: [makeRun(bannerTitle, { bold: true, sizePt: 10.5 })],
              }),
            ],
          }),
        ],
      })
    );
  }

  headerRows.push(
    new TableRow({
      tableHeader: true,
      children: [
        new TableCell({
          width: { size: docColW, type: WidthType.DXA },
          margins: { top: 60, bottom: 60, left: 80, right: 80 },
          children: [
            new Paragraph({
              alignment: AlignmentType.CENTER,
              children: [makeRun('DOKUMENTASI', { bold: true, sizePt: 10.5 })],
            }),
          ],
        }),
        new TableCell({
          width: { size: ketColW, type: WidthType.DXA },
          margins: { top: 60, bottom: 60, left: 80, right: 80 },
          children: [
            new Paragraph({
              alignment: AlignmentType.CENTER,
              children: [makeRun('KETERANGAN', { bold: true, sizePt: 10.5 })],
            }),
          ],
        }),
      ],
    })
  );

  const bodyRows: TableRow[] = [];
  for (const ses of sessions) {
    bodyRows.push(await buildSessionTableRow(ses, docColW, ketColW, maxPhotoWpx));
  }

  return new Table({
    width: { size: printableWidthTwips, type: WidthType.DXA },
    layout: TableLayoutType.FIXED,
    borders: BLACK_BORDERS,
    rows: [...headerRows, ...bodyRows],
  });
}

export async function exportReportToWord(
  report: ActivityReport,
  onProgress?: (statusText: string) => void
): Promise<void> {
  if (report.docType === 'surat-tugas-fasil') {
    await exportSuratTugasToWord(report, onProgress);
    return;
  }

  onProgress?.('Menyiapkan dokumen laporan Word...');

  const tr = getActiveTrainingReport(report);
  const paper = getPaperSpec(report.paperSize);
  const marginXmm = 20;
  const marginYmm = 18;
  const printableWidthMm = paper.widthMm - marginXmm * 2;
  const printableWidthTwips = mmToTwip(printableWidthMm);
  const printableWidthPx = Math.round((printableWidthMm / 25.4) * 96);

  const sections: Array<{
    properties: Record<string, unknown>;
    footers?: { default: Footer };
    children: (Paragraph | Table)[];
  }> = [];

  // Running footer for content pages
  const footerTable = new Table({
    width: { size: printableWidthTwips, type: WidthType.DXA },
    layout: TableLayoutType.FIXED,
    borders: {
      ...NO_BORDERS,
      top: { style: BorderStyle.SINGLE, size: 6, color: '9CA3AF' },
    },
    rows: [
      new TableRow({
        children: [
          new TableCell({
            width: { size: Math.round(printableWidthTwips * 0.72), type: WidthType.DXA },
            margins: { top: 60, bottom: 0, left: 0, right: 40 },
            children: [
              new Paragraph({
                children: [
                  makeRun(
                    `Laporan Pelatihan ${toTitleCase(report.namaInstansi || 'Lembaga Pelatihan')}`,
                    { bold: true, sizePt: 9.5 }
                  ),
                ],
              }),
            ],
          }),
          new TableCell({
            width: { size: Math.round(printableWidthTwips * 0.28), type: WidthType.DXA },
            margins: { top: 60, bottom: 0, left: 40, right: 0 },
            children: [
              new Paragraph({
                alignment: AlignmentType.RIGHT,
                children: [
                  makeRun(
                    `| ${tr.footerProgramCode.trim() || (report.docType === 'laporan-kkmn' ? 'K K M N' : 'B T C L S')}`,
                    {
                      sizePt: 9.5,
                    }
                  ),
                ],
              }),
            ],
          }),
        ],
      }),
    ],
  });

  // 1. COVER SECTION (tanpa footer)
  if (tr.tampilkanCover) {
    const coverChildren: (Paragraph | Table)[] = [];
    const coverTopLines = [
      tr.coverLabel,
      tr.coverJudulPelatihan,
      tr.coverMitra,
      tr.coverGelombang,
      tr.coverTanggal,
    ].filter((l) => l.trim());

    coverTopLines.forEach((line, idx) => {
      coverChildren.push(
        new Paragraph({
          alignment: AlignmentType.CENTER,
          spacing: { after: idx === coverTopLines.length - 1 ? 600 : 120 },
          children: [makeRun(line.trim(), { bold: true, sizePt: 13.5 })],
        })
      );
    });

    const logoDecoded = await decodeImageForDocx(report.logoDataUrl);
    if (logoDecoded) {
      const fitted = fitSize(logoDecoded.width, logoDecoded.height, 210, 210);
      coverChildren.push(
        new Paragraph({
          alignment: AlignmentType.CENTER,
          spacing: { before: 400, after: 800 },
          children: [
            new ImageRun({
              type: logoDecoded.type,
              data: logoDecoded.bytes,
              transformation: fitted,
            }),
          ],
        })
      );
    } else {
      coverChildren.push(new Paragraph({ spacing: { after: 1400 }, children: [] }));
    }

    coverChildren.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 80 },
        children: [makeRun(report.namaInstansi.trim(), { bold: true, sizePt: 13 })],
      })
    );

    if (tr.akreditasiLabel.trim()) {
      coverChildren.push(
        new Paragraph({
          alignment: AlignmentType.CENTER,
          spacing: { after: 100 },
          border: {
            bottom: { style: BorderStyle.DOUBLE, size: 12, color: INK_BLACK },
          },
          children: [makeRun(tr.akreditasiLabel.trim(), { bold: true, sizePt: 12 })],
        })
      );
    }

    if (report.alamatInstansi.trim()) {
      coverChildren.push(
        new Paragraph({
          alignment: AlignmentType.CENTER,
          spacing: { before: 80, after: 40 },
          children: [makeRun(report.alamatInstansi.trim(), { bold: true, sizePt: 10 })],
        })
      );
    }
    if (tr.emailInstansi.trim()) {
      coverChildren.push(
        new Paragraph({
          alignment: AlignmentType.CENTER,
          spacing: { after: 30 },
          children: [makeRun(tr.emailInstansi.trim(), { bold: true, italic: true, sizePt: 10 })],
        })
      );
    }
    if (tr.telpInstansi.trim()) {
      coverChildren.push(
        new Paragraph({
          alignment: AlignmentType.CENTER,
          children: [makeRun(tr.telpInstansi.trim(), { bold: true, italic: true, sizePt: 10 })],
        })
      );
    }

    sections.push({
      properties: {
        page: {
          size: { width: mmToTwip(paper.widthMm), height: mmToTwip(paper.heightMm) },
          margin: {
            top: mmToTwip(24),
            right: mmToTwip(marginXmm),
            bottom: mmToTwip(20),
            left: mmToTwip(marginXmm),
          },
        },
      },
      children: coverChildren,
    });
  }

  // 2. KONTEN UTAMA (Kata Pengantar, Daftar Isi, BAB I-VI, Lampiran)
  const elements: (Paragraph | Table)[] = [];

  const pushCenterTitle = (title: string, spaceAfter = 200) => {
    elements.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: spaceAfter },
        children: [makeRun(title, { bold: true, sizePt: 12.5 })],
      })
    );
  };

  const pushBabHeading = (bab: string, titleLines: string[]) => {
    elements.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 40 },
        children: [makeRun(bab, { bold: true, sizePt: 13 })],
      })
    );
    titleLines.forEach((line, idx) => {
      elements.push(
        new Paragraph({
          alignment: AlignmentType.CENTER,
          spacing: { after: idx === titleLines.length - 1 ? 200 : 40 },
          children: [makeRun(line, { bold: true, sizePt: 13 })],
        })
      );
    });
  };

  const pushSubHeading = (text: string) => {
    elements.push(
      new Paragraph({
        spacing: { before: 120, after: 80 },
        children: [makeRun(text, { bold: true, sizePt: 11.5 })],
      })
    );
  };

  // Kata Pengantar
  if (tr.tampilkanKataPengantar) {
    pushCenterTitle('KATA PENGANTAR');
    elements.push(...makeIndentedParagraphs(tr.kataPengantarIsi, 11));

    const kpSignDecoded = await decodeImageForDocx(tr.kataPengantarTtdDataUrl);
    const kpSpacerW = Math.round(printableWidthTwips * 0.56);
    const kpSignW = printableWidthTwips - kpSpacerW;
    const kpChildren: Paragraph[] = [
      new Paragraph({
        spacing: { after: 30 },
        children: [makeRun(tr.kataPengantarKotaTanggal, { sizePt: 11 })],
      }),
      new Paragraph({
        spacing: { after: kpSignDecoded ? 60 : 520 },
        children: [makeRun(tr.kataPengantarInstansi, { bold: true, sizePt: 11 })],
      }),
    ];
    if (kpSignDecoded) {
      kpChildren.push(
        new Paragraph({
          spacing: { after: 60 },
          children: [
            new ImageRun({
              type: kpSignDecoded.type,
              data: kpSignDecoded.bytes,
              transformation: fitSize(kpSignDecoded.width, kpSignDecoded.height, 140, 56),
            }),
          ],
        })
      );
    }
    kpChildren.push(
      new Paragraph({
        spacing: { after: 20 },
        children: [makeRun(tr.kataPengantarNama, { bold: true, underline: true, sizePt: 11 })],
      }),
      new Paragraph({
        children: [makeRun(tr.kataPengantarJabatan, { sizePt: 11 })],
      })
    );

    elements.push(new Paragraph({ spacing: { after: 200 }, children: [] }));
    elements.push(
      new Table({
        width: { size: printableWidthTwips, type: WidthType.DXA },
        layout: TableLayoutType.FIXED,
        borders: NO_BORDERS,
        rows: [
          new TableRow({
            cantSplit: true,
            children: [
              new TableCell({ width: { size: kpSpacerW, type: WidthType.DXA }, children: [new Paragraph('')] }),
              new TableCell({ width: { size: kpSignW, type: WidthType.DXA }, children: kpChildren }),
            ],
          }),
        ],
      })
    );
    elements.push(new Paragraph({ children: [new PageBreak()] }));
  }

  // Daftar Isi & Daftar Tabel / Lampiran
  if (tr.tampilkanDaftarIsi) {
    const pushTocLine = (label: string, rightText: string, bold = false, indent = false) => {
      elements.push(
        new Paragraph({
          indent: indent ? { left: mmToTwip(12) } : undefined,
          tabStops: [
            {
              type: TabStopType.RIGHT,
              position: printableWidthTwips,
              leader: LeaderType.DOT,
            },
          ],
          spacing: { after: 60 },
          children: [
            makeRun(label, { bold, sizePt: 11 }),
            makeRun(`\t${rightText}`, { bold, sizePt: 11 }),
          ],
        })
      );
    };

    pushCenterTitle('DAFTAR ISI');
    if (tr.tampilkanCover) pushTocLine('HALAMAN JUDUL', '', true);
    if (tr.tampilkanKataPengantar) pushTocLine('KATA PENGANTAR', 'i', true);
    pushTocLine('DAFTAR ISI', 'ii', true);
    pushTocLine('DAFTAR TABEL', 'iii', true);
    pushTocLine('DAFTAR LAMPIRAN', 'iii', true);
    elements.push(new Paragraph({ spacing: { after: 80 }, children: [] }));
    pushTocLine('BAB I       PENDAHULUAN', '1', true);
    pushTocLine('A. Latar Belakang', '', false, true);
    pushTocLine('B. Tujuan Pelatihan', '', false, true);
    pushTocLine('C. Tujuan Penulisan Laporan', '', false, true);
    pushTocLine('BAB II     PERSIAPAN PELATIHAN', '', true);
    pushTocLine('A. Persiapan Teknis', '', false, true);
    pushTocLine('B. Persiapan Administrasi', '', false, true);
    pushTocLine('C. Persiapan Sarana', '', false, true);
    pushTocLine('BAB III    PELAKSANAAN PELATIHAN', '', true);
    pushTocLine('A. Peserta', '', false, true);
    pushTocLine('B. Jumlah Peserta', '', false, true);
    pushTocLine('C. Fasilitator', '', false, true);
    pushTocLine('D. Waktu', '', false, true);
    pushTocLine('E. Alat Bantu Pelatihan', '', false, true);
    pushTocLine('F. Biaya', '', false, true);
    pushTocLine('G. Pelaksanaan Proses Pelatihan', '', false, true);
    pushTocLine('BAB IV     EVALUASI PEMBELAJARAN & PENYELENGGARAAN', '', true);
    pushTocLine('BAB V      KESIMPULAN DAN SARAN', '', true);
    pushTocLine('BAB VI     PENUTUP', '', true);
    if (tr.tampilkanLampiran) pushTocLine('LAMPIRAN-LAMPIRAN', '', true);

    elements.push(new Paragraph({ children: [new PageBreak()] }));
    pushCenterTitle('DAFTAR TABEL');
    pushTocLine(`Table 2.1 ${tr.bab2JudulTabelProgram || 'Struktur Program Pelatihan'}`, '');
    elements.push(new Paragraph({ spacing: { after: 200 }, children: [] }));
    pushCenterTitle('DAFTAR LAMPIRAN');
    tr.lampiranDividers
      .filter((d) => d.enabled)
      .forEach((d) => pushTocLine(d.judulDaftar, ''));
    if (tr.tampilkanTabelNilai) pushTocLine('Data Peserta dan Proses Pembelajaran Peserta', '');
    if (tr.tampilkanBeritaAcara) pushTocLine('Berita Acara Serah Terima Laporan Pelatihan', '');
    elements.push(new Paragraph({ children: [new PageBreak()] }));
  }

  // BAB I PENDAHULUAN
  onProgress?.('Menyusun BAB I & BAB II...');
  pushBabHeading('BAB I', ['PENDAHULUAN']);
  pushSubHeading('A. Latar Belakang');
  elements.push(...makeIndentedParagraphs(tr.bab1LatarBelakang, 11));
  pushSubHeading('B. Tujuan Pelatihan');
  elements.push(
    new Paragraph({
      spacing: { after: 60 },
      children: [makeRun('1. Tujuan Umum', { bold: true, sizePt: 11 })],
    })
  );
  elements.push(...makeIndentedParagraphs(tr.bab1TujuanUmum, 11));
  elements.push(
    new Paragraph({
      spacing: { after: 60 },
      children: [makeRun('2. Tujuan Khusus', { bold: true, sizePt: 11 })],
    })
  );
  elements.push(...makeNumberedListParagraphs(tr.bab1TujuanKhusus, 'alpha', 11));
  pushSubHeading('C. Tujuan Penulisan Laporan');
  elements.push(...makeIndentedParagraphs('Laporan pelatihan disusun dengan tujuan sebagai berikut:', 11));
  elements.push(...makeNumberedListParagraphs(tr.bab1TujuanPenulisan, 'alpha', 11));

  // BAB II PERSIAPAN PELATIHAN
  elements.push(new Paragraph({ children: [new PageBreak()] }));
  pushBabHeading('BAB II', ['PERSIAPAN PELATIHAN']);
  pushSubHeading('A. Persiapan Teknis');
  if (tr.bab2PersiapanTeknisIntro.trim()) {
    elements.push(...makeIndentedParagraphs(tr.bab2PersiapanTeknisIntro, 11));
  }
  elements.push(...makeNumberedListParagraphs(tr.bab2PersiapanTeknisList, 'number', 11));

  // Tabel 2.1 Struktur Program
  if (tr.bab2StrukturProgram.length > 0) {
    elements.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 100, after: 40 },
        children: [makeRun('Tabel 2.1', { sizePt: 10.5 })],
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 80 },
        children: [
          makeRun(
            tr.bab2JudulTabelProgram ||
              (report.docType === 'laporan-kkmn'
                ? 'Struktur Program Pelatihan KKMN'
                : 'Struktur Program Pelatihan BTCLS'),
            { sizePt: 10.5 }
          ),
        ],
      })
    );

    const wNo = mmToTwip(11);
    const wT = mmToTwip(12);
    const wP = mmToTwip(12);
    const wPL = mmToTwip(12);
    const wJml = mmToTwip(14);
    const wMat = printableWidthTwips - wNo - wT - wP - wPL - wJml;

    const curRows: TableRow[] = [
      new TableRow({
        tableHeader: true,
        children: [
          new TableCell({
            rowSpan: 2,
            width: { size: wNo, type: WidthType.DXA },
            verticalAlign: VerticalAlign.CENTER,
            children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [makeRun('NO', { bold: true, sizePt: 9.5 })] })],
          }),
          new TableCell({
            rowSpan: 2,
            width: { size: wMat, type: WidthType.DXA },
            verticalAlign: VerticalAlign.CENTER,
            children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [makeRun('MATERI', { bold: true, sizePt: 9.5 })] })],
          }),
          new TableCell({
            columnSpan: 4,
            width: { size: wT + wP + wPL + wJml, type: WidthType.DXA },
            verticalAlign: VerticalAlign.CENTER,
            children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [makeRun('WAKTU', { bold: true, sizePt: 9.5 })] })],
          }),
        ],
      }),
      new TableRow({
        tableHeader: true,
        children: ['T', 'P', 'PL', 'JML'].map((lbl, idx) => {
          const w = [wT, wP, wPL, wJml][idx];
          return new TableCell({
            width: { size: w, type: WidthType.DXA },
            verticalAlign: VerticalAlign.CENTER,
            children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [makeRun(lbl, { bold: true, sizePt: 9.5 })] })],
          });
        }),
      }),
    ];

    const appendCurGroup = (code: string, title: string, cat: CurriculumCategory) => {
      const items = tr.bab2StrukturProgram.filter((c) => c.kategori === cat);
      const sub = sumCurriculumByCategory(tr.bab2StrukturProgram, cat);
      curRows.push(
        new TableRow({
          cantSplit: true,
          children: [
            new TableCell({
              width: { size: wNo, type: WidthType.DXA },
              children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [makeRun(code, { bold: true, sizePt: 9.5 })] })],
            }),
            new TableCell({
              columnSpan: 5,
              width: { size: printableWidthTwips - wNo, type: WidthType.DXA },
              margins: { top: 30, bottom: 30, left: 60, right: 60 },
              children: [new Paragraph({ children: [makeRun(title, { bold: true, sizePt: 9.5 })] })],
            }),
          ],
        })
      );

      items.forEach((it, idx) => {
        const jml =
          (Number(it.waktuT.replace(',', '.')) || 0) +
          (Number(it.waktuP.replace(',', '.')) || 0) +
          (Number(it.waktuPL.replace(',', '.')) || 0);
        curRows.push(
          new TableRow({
            cantSplit: true,
            children: [
              new TableCell({
                width: { size: wNo, type: WidthType.DXA },
                children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [makeRun(String(idx + 1), { sizePt: 9.5 })] })],
              }),
              new TableCell({
                width: { size: wMat, type: WidthType.DXA },
                margins: { top: 30, bottom: 30, left: 60, right: 60 },
                children: [new Paragraph({ children: [makeRun(it.materi, { sizePt: 9.5 })] })],
              }),
              ...[it.waktuT || '0', it.waktuP || '0', it.waktuPL || '0', String(jml)].map((val, cIdx) => {
                const w = [wT, wP, wPL, wJml][cIdx];
                return new TableCell({
                  width: { size: w, type: WidthType.DXA },
                  children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [makeRun(val, { sizePt: 9.5 })] })],
                });
              }),
            ],
          })
        );
      });

      curRows.push(
        new TableRow({
          cantSplit: true,
          children: [
            new TableCell({ width: { size: wNo, type: WidthType.DXA }, children: [new Paragraph('')] }),
            new TableCell({
              width: { size: wMat, type: WidthType.DXA },
              children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [makeRun('Sub Total', { italic: true, sizePt: 9.5 })] })],
            }),
            ...[sub.t, sub.p, sub.pl, sub.jml].map((val, cIdx) => {
              const w = [wT, wP, wPL, wJml][cIdx];
              return new TableCell({
                width: { size: w, type: WidthType.DXA },
                children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [makeRun(String(val), { sizePt: 9.5 })] })],
              });
            }),
          ],
        })
      );
    };

    appendCurGroup('A', 'Mata Pelatihan Dasar', 'dasar');
    appendCurGroup('B', 'Mata Pelatihan Inti', 'inti');
    appendCurGroup('C.', 'Materi Penunjang', 'penunjang');

    const totalCur = sumCurriculumByCategory(tr.bab2StrukturProgram);
    curRows.push(
      new TableRow({
        cantSplit: true,
        children: [
          new TableCell({
            columnSpan: 2,
            width: { size: wNo + wMat, type: WidthType.DXA },
            shading: { type: ShadingType.CLEAR, color: 'auto', fill: 'D9D9D9' },
            children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [makeRun('JUMLAH', { bold: true, sizePt: 9.5 })] })],
          }),
          ...[totalCur.t, totalCur.p, totalCur.pl, totalCur.jml].map((val, cIdx) => {
            const w = [wT, wP, wPL, wJml][cIdx];
            return new TableCell({
              width: { size: w, type: WidthType.DXA },
              shading: { type: ShadingType.CLEAR, color: 'auto', fill: 'D9D9D9' },
              children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [makeRun(String(val), { bold: true, sizePt: 9.5 })] })],
            });
          }),
        ],
      })
    );

    elements.push(
      new Table({
        width: { size: printableWidthTwips, type: WidthType.DXA },
        layout: TableLayoutType.FIXED,
        borders: BLACK_BORDERS,
        rows: curRows,
      })
    );
    elements.push(new Paragraph({ spacing: { after: 120 }, children: [] }));
  }

  pushSubHeading('B. Persiapan Administrasi');
  if (tr.bab2PersiapanAdminIntro.trim()) {
    elements.push(...makeIndentedParagraphs(tr.bab2PersiapanAdminIntro, 11));
  }
  elements.push(...makeNumberedListParagraphs(tr.bab2PersiapanAdminList, 'number', 11));
  pushSubHeading('C. Persiapan Sarana dan Prasarana');
  elements.push(...makeNumberedListParagraphs(tr.bab2PersiapanSaranaList, 'number', 11));

  // BAB III PELAKSANAAN PELATIHAN
  onProgress?.('Menyusun BAB III & dokumentasi skill station...');
  elements.push(new Paragraph({ children: [new PageBreak()] }));
  pushBabHeading('BAB III', ['PELAKSANAAN PELATIHAN']);
  pushSubHeading('A. Peserta');
  elements.push(...makeIndentedParagraphs(tr.bab3Peserta, 11));
  pushSubHeading('B. Jumlah Peserta');
  elements.push(...makeIndentedParagraphs(tr.bab3JumlahPeserta, 11));
  pushSubHeading('C. Fasilitator');
  if (tr.bab3FasilitatorIntro.trim()) {
    elements.push(
      new Paragraph({
        spacing: { after: 60 },
        children: [makeRun(tr.bab3FasilitatorIntro, { sizePt: 11 })],
      })
    );
  }
  elements.push(...makeNumberedListParagraphs(tr.bab3FasilitatorList, 'number', 11));
  pushSubHeading('D. Waktu Penyelenggaraan');
  elements.push(...makeIndentedParagraphs(tr.bab3WaktuPenyelenggaraan, 11));
  pushSubHeading('E. Alat Bantu');
  elements.push(...makeIndentedParagraphs(tr.bab3AlatBantu, 11));
  pushSubHeading('F. Biaya');
  elements.push(...makeIndentedParagraphs(tr.bab3Biaya, 11));

  pushSubHeading('G. Pelaksanaan Proses Pelatihan');
  if (tr.tampilkanPraPelatihan) {
    pushSubHeading(tr.praPelatihanJudul || '1. Simulasi Apersepsi Pra Pelatihan dan Safety Briefing');
    if (tr.praPelatihanIntro.trim()) {
      elements.push(...makeIndentedParagraphs(tr.praPelatihanIntro, 11));
    }
    elements.push(
      await buildSessionTable('', [tr.praPelatihanSession], printableWidthTwips, printableWidthPx)
    );
    elements.push(new Paragraph({ spacing: { after: 120 }, children: [] }));
  }

  if (tr.tampilkanPembukaan) {
    pushSubHeading(tr.pembukaanJudul || '2. Pembukaan Pelatihan');
    if (tr.pembukaanIntro.trim()) {
      elements.push(...makeIndentedParagraphs(tr.pembukaanIntro, 11));
    }
    elements.push(
      await buildSessionTable('', [tr.pembukaanSession], printableWidthTwips, printableWidthPx)
    );
    elements.push(new Paragraph({ spacing: { after: 120 }, children: [] }));
  }

  pushSubHeading(tr.pembelajaranJudul || '3. Pelaksanaan Proses Pembelajaran');
  for (let bIdx = 0; bIdx < tr.batches.length; bIdx++) {
    const batch = tr.batches[bIdx];
    onProgress?.(`Menyusun Angkatan ${bIdx + 1}/${tr.batches.length}...`);
    if (bIdx > 0) elements.push(new Paragraph({ children: [new PageBreak()] }));
    pushSubHeading(batch.namaAngkatan);

    for (const day of batch.days) {
      pushSubHeading(day.judulHari);
      if (day.deskripsiHari.trim()) {
        elements.push(...makeIndentedParagraphs(day.deskripsiHari, 11));
      }

      if (day.fotoSuasana.length > 0) {
        for (const ph of day.fotoSuasana.slice(0, MAX_PHOTOS_PER_SKILL)) {
          const decoded = await decodeImageForDocx(ph.dataUrl);
          if (decoded) {
            elements.push(
              new Paragraph({
                alignment: AlignmentType.CENTER,
                spacing: { after: 60 },
                children: [
                  new ImageRun({
                    type: decoded.type,
                    data: decoded.bytes,
                    transformation: fitSize(decoded.width, decoded.height, printableWidthPx - 40, 240),
                  }),
                ],
              })
            );
          }
        }
        if (day.fotoSuasanaCaption.trim()) {
          elements.push(
            new Paragraph({
              alignment: AlignmentType.CENTER,
              spacing: { after: 100 },
              children: [
                makeRun(`(${day.fotoSuasanaCaption.replace(/^\(|\)$/g, '')})`, {
                  bold: true,
                  sizePt: 10,
                }),
              ],
            })
          );
        }
      }

      for (const tbl of day.tables) {
        if (tbl.sessions.length === 0) continue;
        elements.push(
          await buildSessionTable(
            tbl.bannerTitle,
            tbl.sessions,
            printableWidthTwips,
            printableWidthPx
          )
        );
        elements.push(new Paragraph({ spacing: { after: 120 }, children: [] }));
      }
    }

    if (batch.tampilkanPenutupanFoto && batch.penutupanPhotos.length > 0) {
      pushSubHeading(batch.judulPenutupanFoto || '7) Evaluasi dan Penutupan Pelaksanaan Pembelajaran');
      for (const ph of batch.penutupanPhotos.slice(0, MAX_PHOTOS_PER_SKILL)) {
        const decoded = await decodeImageForDocx(ph.dataUrl);
        if (decoded) {
          elements.push(
            new Paragraph({
              alignment: AlignmentType.CENTER,
              spacing: { after: 100 },
              children: [
                new ImageRun({
                  type: decoded.type,
                  data: decoded.bytes,
                  transformation: fitSize(decoded.width, decoded.height, printableWidthPx - 40, 280),
                }),
              ],
            })
          );
        }
      }
    }
  }

  // BAB IV EVALUASI
  elements.push(new Paragraph({ children: [new PageBreak()] }));
  pushBabHeading('BAB IV', ['EVALUASI HASIL', 'PEMBELAJARAN DAN PENYELENGGARAAN']);
  pushSubHeading('A. Rekapitulasi Evaluasi Peserta');
  elements.push(...makeIndentedParagraphs(tr.bab4EvaluasiPeserta, 11));
  pushSubHeading('B. Rekapitulasi Evaluasi Fasilitator');
  elements.push(...makeIndentedParagraphs(tr.bab4EvaluasiFasilitator, 11));
  pushSubHeading('C. Rekapitulasi Evaluasi Penyelenggara Pelatihan');
  elements.push(...makeIndentedParagraphs(tr.bab4EvaluasiPenyelenggara, 11));

  // BAB V KESIMPULAN DAN SARAN
  elements.push(new Paragraph({ children: [new PageBreak()] }));
  pushBabHeading('BAB V', ['KESIMPULAN DAN SARAN']);
  pushSubHeading('A. Kesimpulan');
  if (tr.bab5KesimpulanIntro.trim()) {
    elements.push(
      new Paragraph({
        spacing: { after: 60 },
        children: [makeRun(tr.bab5KesimpulanIntro, { sizePt: 11 })],
      })
    );
  }
  elements.push(...makeNumberedListParagraphs(tr.bab5KesimpulanList, 'number', 11));
  pushSubHeading('B. Saran');
  elements.push(...makeIndentedParagraphs(tr.bab5Saran, 11));

  // BAB VI PENUTUP
  elements.push(new Paragraph({ children: [new PageBreak()] }));
  pushBabHeading('BAB VI', ['PENUTUP']);
  elements.push(...makeIndentedParagraphs(tr.bab6Penutup, 11));

  const buildBab6SignCell = async (
    topDate: string,
    jabatan: string,
    nama: string,
    nip: string,
    ttdUrl: string,
    widthTwips: number
  ): Promise<TableCell> => {
    const decoded = await decodeImageForDocx(ttdUrl);
    const children: Paragraph[] = [];
    if (topDate) {
      children.push(
        new Paragraph({
          spacing: { after: 20 },
          children: [makeRun(topDate, { sizePt: 11 })],
        })
      );
    }
    children.push(
      new Paragraph({
        spacing: { after: decoded ? 60 : 520 },
        children: [makeRun(jabatan, { bold: true, sizePt: 11 })],
      })
    );
    if (decoded) {
      children.push(
        new Paragraph({
          spacing: { after: 60 },
          children: [
            new ImageRun({
              type: decoded.type,
              data: decoded.bytes,
              transformation: fitSize(decoded.width, decoded.height, 140, 56),
            }),
          ],
        })
      );
    }
    children.push(
      new Paragraph({
        spacing: { after: 20 },
        children: [makeRun(nama, { bold: true, underline: true, sizePt: 11 })],
      })
    );
    if (nip.trim()) {
      children.push(new Paragraph({ children: [makeRun(nip.trim(), { sizePt: 11 })] }));
    }
    return new TableCell({
      width: { size: widthTwips, type: WidthType.DXA },
      children,
    });
  };

  const halfW = Math.floor(printableWidthTwips / 2);
  const signDateStr = [report.kotaPengesahan.trim(), report.tanggalPengesahan.trim()]
    .filter(Boolean)
    .join(', ');

  elements.push(new Paragraph({ spacing: { after: 220 }, children: [] }));
  elements.push(
    new Table({
      width: { size: printableWidthTwips, type: WidthType.DXA },
      layout: TableLayoutType.FIXED,
      borders: NO_BORDERS,
      rows: [
        new TableRow({
          cantSplit: true,
          children: [
            report.tampilkanPihak2
              ? await buildBab6SignCell(
                  '',
                  report.pihak2.jabatan,
                  report.pihak2.nama,
                  report.pihak2.nip,
                  report.pihak2.signatureDataUrl,
                  halfW
                )
              : new TableCell({ width: { size: halfW, type: WidthType.DXA }, children: [new Paragraph('')] }),
            await buildBab6SignCell(
              signDateStr,
              report.pihak1.jabatan,
              report.pihak1.nama,
              report.pihak1.nip,
              report.pihak1.signatureDataUrl,
              printableWidthTwips - halfW
            ),
          ],
        }),
      ],
    })
  );

  // LAMPIRAN-LAMPIRAN
  if (tr.tampilkanLampiran) {
    const pushDividerPage = (lines: string[], extraSub = '') => {
      elements.push(new Paragraph({ children: [new PageBreak()] }));
      lines.forEach((line, idx) => {
        elements.push(
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { before: idx === 0 ? 600 : 0, after: 100 },
            children: [makeRun(line, { bold: true, sizePt: 13.5 })],
          })
        );
      });
      if (extraSub.trim()) {
        elements.push(
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { after: 100 },
            children: [makeRun(extraSub, { sizePt: 11 })],
          })
        );
      }
      elements.push(new Paragraph({ spacing: { after: 4200 }, children: [] }));
      elements.push(
        new Paragraph({
          alignment: AlignmentType.CENTER,
          children: [makeRun(report.namaInstansi, { bold: true, underline: true, sizePt: 11.5 })],
        })
      );
    };

    pushDividerPage(['LAMPIRAN-LAMPIRAN']);

    for (const div of tr.lampiranDividers.filter((d) => d.enabled)) {
      pushDividerPage(splitParagraphs(div.judulHalaman), div.subJudulHalaman);
      if (div.photos.length > 0) {
        elements.push(new Paragraph({ children: [new PageBreak()] }));
        const divPhotoRows: TableRow[] = [];
        for (const ph of div.photos.slice(0, MAX_PHOTOS_PER_SKILL)) {
          const decoded = await decodeImageForDocx(ph.dataUrl);
          if (decoded) {
            divPhotoRows.push(
              new TableRow({
                cantSplit: true,
                children: [
                  new TableCell({
                    width: { size: printableWidthTwips, type: WidthType.DXA },
                    margins: { top: 100, bottom: 100, left: 100, right: 100 },
                    children: [
                      new Paragraph({
                        alignment: AlignmentType.CENTER,
                        children: [
                          new ImageRun({
                            type: decoded.type,
                            data: decoded.bytes,
                            transformation: fitSize(decoded.width, decoded.height, printableWidthPx - 40, 340),
                          }),
                        ],
                      }),
                    ],
                  }),
                ],
              })
            );
          }
        }
        if (div.photoCaption.trim()) {
          divPhotoRows.push(
            new TableRow({
              children: [
                new TableCell({
                  width: { size: printableWidthTwips, type: WidthType.DXA },
                  children: [
                    new Paragraph({
                      alignment: AlignmentType.CENTER,
                      children: [makeRun(div.photoCaption, { bold: true, sizePt: 10 })],
                    }),
                  ],
                }),
              ],
            })
          );
        }
        if (divPhotoRows.length > 0) {
          elements.push(
            new Table({
              width: { size: printableWidthTwips, type: WidthType.DXA },
              layout: TableLayoutType.FIXED,
              borders: BLACK_BORDERS,
              rows: divPhotoRows,
            })
          );
        }
      }
    }

    if (tr.tampilkanTabelNilai) {
      pushDividerPage(splitParagraphs(tr.pesertaNilaiTitle));
      elements.push(new Paragraph({ children: [new PageBreak()] }));
      const scoreCols = [
        { label: 'No', w: mmToTwip(10) },
        { label: 'Nama', w: mmToTwip(42) },
        { label: 'Kemajuan (%)', w: mmToTwip(18) },
        { label: 'Nilai Kuis Pre Test', w: mmToTwip(20) },
        { label: 'Penilaian Praktik', w: mmToTwip(22) },
        { label: 'Nilai Final Quiz', w: mmToTwip(20) },
        { label: 'Nilai Akhir', w: mmToTwip(18) },
      ];
      const lastColW =
        printableWidthTwips - scoreCols.reduce((acc, c) => acc + c.w, 0);
      const allCols = [...scoreCols, { label: 'Status Kelulusan', w: lastColW }];

      const scoreRows: TableRow[] = [
        new TableRow({
          tableHeader: true,
          children: allCols.map(
            (c) =>
              new TableCell({
                width: { size: c.w, type: WidthType.DXA },
                verticalAlign: VerticalAlign.CENTER,
                margins: { top: 40, bottom: 40, left: 40, right: 40 },
                children: [
                  new Paragraph({
                    alignment: AlignmentType.CENTER,
                    children: [makeRun(c.label, { bold: true, sizePt: 9 })],
                  }),
                ],
              })
          ),
        }),
        ...tr.pesertaNilaiList.map(
          (r, idx) =>
            new TableRow({
              cantSplit: true,
              children: [
                String(idx + 1),
                r.nama,
                r.kemajuan,
                r.nilaiPreTest,
                r.penilaianPraktik,
                r.nilaiFinalQuiz,
                r.nilaiAkhir,
                r.statusKelulusan,
              ].map(
                (val, cIdx) =>
                  new TableCell({
                    width: { size: allCols[cIdx].w, type: WidthType.DXA },
                    margins: { top: 30, bottom: 30, left: 40, right: 40 },
                    children: [
                      new Paragraph({
                        alignment: cIdx === 1 ? AlignmentType.LEFT : AlignmentType.CENTER,
                        children: [makeRun(val, { sizePt: 9 })],
                      }),
                    ],
                  })
              ),
            })
        ),
      ];

      elements.push(
        new Table({
          width: { size: printableWidthTwips, type: WidthType.DXA },
          layout: TableLayoutType.FIXED,
          borders: BLACK_BORDERS,
          rows: scoreRows,
        })
      );
    }

    if (tr.tampilkanBeritaAcara) {
      const ba = tr.beritaAcara;
      pushDividerPage(['LAMPIRAN BERITA ACARA', 'SERAH TERIMA LAPORAN PELATIHAN']);
      elements.push(new Paragraph({ children: [new PageBreak()] }));
      elements.push(
        new Paragraph({
          alignment: AlignmentType.CENTER,
          spacing: { after: 20 },
          children: [makeRun(ba.kopInstansi, { bold: true, sizePt: 13 })],
        }),
        new Paragraph({
          alignment: AlignmentType.CENTER,
          spacing: { after: 20 },
          children: [makeRun(ba.kopAlamat, { bold: true, sizePt: 9 })],
        }),
        new Paragraph({
          alignment: AlignmentType.CENTER,
          spacing: { after: 160 },
          border: { bottom: { style: BorderStyle.SINGLE, size: 16, color: INK_BLACK } },
          children: [makeRun(ba.kopKontak, { bold: true, sizePt: 9 })],
        })
      );
      [ba.judulBaris1, ba.judulBaris2, ba.judulBaris3, ba.judulBaris4, ba.judulBaris5]
        .filter((x) => x.trim())
        .forEach((line, idx, arr) => {
          elements.push(
            new Paragraph({
              alignment: AlignmentType.CENTER,
              spacing: { after: idx === arr.length - 1 ? 160 : 30 },
              children: [makeRun(line, { bold: true, sizePt: 11.5 })],
            })
          );
        });
      elements.push(...makeIndentedParagraphs(ba.paragrafPembuka, 11));

      const baMeta: Array<[string, string]> = [
        ['Nama', ba.namaPenyerah],
        ['Jabatan', ba.jabatanPenyerah],
        ['Tempat pelatihan', ba.tempatPelatihan],
        ['Tanggal Pelatihan', ba.tanggalPelatihan],
      ];
      const baCol1 = mmToTwip(42);
      const baCol2 = mmToTwip(5);
      elements.push(
        new Table({
          width: { size: printableWidthTwips, type: WidthType.DXA },
          layout: TableLayoutType.FIXED,
          borders: NO_BORDERS,
          rows: baMeta.map(
            ([l, v]) =>
              new TableRow({
                children: [
                  new TableCell({
                    width: { size: baCol1, type: WidthType.DXA },
                    margins: { top: 20, bottom: 20, left: 260, right: 40 },
                    children: [new Paragraph({ children: [makeRun(l, { sizePt: 11 })] })],
                  }),
                  new TableCell({
                    width: { size: baCol2, type: WidthType.DXA },
                    children: [new Paragraph({ children: [makeRun(':', { sizePt: 11 })] })],
                  }),
                  new TableCell({
                    width: { size: printableWidthTwips - baCol1 - baCol2, type: WidthType.DXA },
                    children: [new Paragraph({ children: [makeRun(v, { sizePt: 11 })] })],
                  }),
                ],
              })
          ),
        })
      );
      elements.push(new Paragraph({ spacing: { after: 80 }, children: [] }));
      elements.push(...makeIndentedParagraphs(ba.paragrafPenerima, 11));
      elements.push(...makeIndentedParagraphs(ba.paragrafPenutup, 11));
      elements.push(
        new Paragraph({
          alignment: AlignmentType.CENTER,
          spacing: { before: 160, after: 20 },
          children: [makeRun(ba.kotaTanggal, { sizePt: 11 })],
        }),
        new Paragraph({
          alignment: AlignmentType.CENTER,
          spacing: { after: 180 },
          children: [makeRun(ba.instansiPenutup, { bold: true, sizePt: 11 })],
        })
      );

      elements.push(
        new Table({
          width: { size: printableWidthTwips, type: WidthType.DXA },
          layout: TableLayoutType.FIXED,
          borders: NO_BORDERS,
          rows: [
            new TableRow({
              cantSplit: true,
              children: [
                new TableCell({
                  width: { size: halfW, type: WidthType.DXA },
                  children: [
                    new Paragraph({
                      alignment: AlignmentType.CENTER,
                      spacing: { after: 520 },
                      children: [makeRun(ba.dibuatOlehLabel, { sizePt: 11 })],
                    }),
                    new Paragraph({
                      alignment: AlignmentType.CENTER,
                      children: [makeRun(ba.dibuatOlehNama, { bold: true, underline: true, sizePt: 11 })],
                    }),
                    new Paragraph({
                      alignment: AlignmentType.CENTER,
                      children: [makeRun(ba.dibuatOlehJabatan, { sizePt: 10.5 })],
                    }),
                  ],
                }),
                new TableCell({
                  width: { size: printableWidthTwips - halfW, type: WidthType.DXA },
                  children: [
                    new Paragraph({
                      alignment: AlignmentType.CENTER,
                      spacing: { after: 520 },
                      children: [makeRun(ba.disetujuiOlehLabel, { sizePt: 11 })],
                    }),
                    new Paragraph({
                      alignment: AlignmentType.CENTER,
                      children: [makeRun(ba.disetujuiOlehNama, { bold: true, underline: true, sizePt: 11 })],
                    }),
                    new Paragraph({
                      alignment: AlignmentType.CENTER,
                      children: [makeRun(ba.disetujuiOlehJabatan, { sizePt: 10.5 })],
                    }),
                  ],
                }),
              ],
            }),
          ],
        })
      );
      elements.push(
        new Paragraph({
          alignment: AlignmentType.CENTER,
          spacing: { before: 220, after: 520 },
          children: [makeRun(ba.diterimaOlehLabel, { sizePt: 11 })],
        }),
        new Paragraph({
          alignment: AlignmentType.CENTER,
          children: [makeRun(ba.diterimaOlehNama, { bold: true, underline: true, sizePt: 11 })],
        }),
        new Paragraph({
          alignment: AlignmentType.CENTER,
          children: [makeRun(ba.diterimaOlehJabatan, { sizePt: 10.5 })],
        })
      );
    }

    if (tr.tampilkanHalamanTerimakasih) {
      pushDividerPage(['-TERIMAKASIH-']);
    }
  }

  sections.push({
    properties: {
      page: {
        size: { width: mmToTwip(paper.widthMm), height: mmToTwip(paper.heightMm) },
        margin: {
          top: mmToTwip(marginYmm),
          right: mmToTwip(marginXmm),
          bottom: mmToTwip(22),
          left: mmToTwip(marginXmm),
          footer: mmToTwip(10),
        },
      },
    },
    footers: {
      default: new Footer({ children: [footerTable] }),
    },
    children: elements,
  });

  onProgress?.('Membuat file .docx...');

  const doc = new Document({ sections });
  const blob = await Packer.toBlob(doc);
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${sanitizeFileName(
    tr.coverJudulPelatihan || report.judulKegiatan || 'Dokumen_Laporan_Pelatihan'
  )}.docx`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

async function exportSuratTugasToWord(
  report: ActivityReport,
  onProgress?: (statusText: string) => void
): Promise<void> {
  onProgress?.('Menyiapkan Surat Tugas Word...');

  const data = report.suratTugas;
  const paper = getPaperSpec(report.paperSize);
  const marginXmm = 16;
  const printableWidthMm = paper.widthMm - marginXmm * 2;
  const printableWidthTwips = mmToTwip(printableWidthMm);

  const logoDecoded = await decodeImageForDocx(data.kopLogoDataUrl);
  const stampDecoded = await decodeImageForDocx(data.stempelDataUrl);
  const ttdDecoded = await decodeImageForDocx(data.ttdDataUrl);

  // Repeated Header (Kop Surat PT. DSM)
  const logoColW = mmToTwip(22);
  const npwpColW = mmToTwip(42);
  const centerColW = printableWidthTwips - logoColW - npwpColW;

  const headerTable = new Table({
    width: { size: printableWidthTwips, type: WidthType.DXA },
    layout: TableLayoutType.FIXED,
    borders: {
      ...NO_BORDERS,
      bottom: { style: BorderStyle.SINGLE, size: 18, color: INK_BLACK },
    },
    rows: [
      new TableRow({
        children: [
          new TableCell({
            width: { size: logoColW, type: WidthType.DXA },
            verticalAlign: VerticalAlign.CENTER,
            margins: { top: 20, bottom: 80, left: 20, right: 40 },
            children: logoDecoded
              ? [
                  new Paragraph({
                    alignment: AlignmentType.CENTER,
                    children: [
                      new ImageRun({
                        type: logoDecoded.type,
                        data: logoDecoded.bytes,
                        transformation: fitSize(logoDecoded.width, logoDecoded.height, 56, 56),
                      }),
                    ],
                  }),
                ]
              : [new Paragraph('')],
          }),
          new TableCell({
            width: { size: centerColW, type: WidthType.DXA },
            verticalAlign: VerticalAlign.CENTER,
            margins: { top: 20, bottom: 80, left: 40, right: 40 },
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                spacing: { after: 20 },
                children: [
                  new TextRun({
                    text: data.kopNamaPerusahaan,
                    font: FONT_FAMILY,
                    bold: true,
                    size: 26,
                    color: '2E7D32',
                  }),
                ],
              }),
              new Paragraph({
                alignment: AlignmentType.CENTER,
                spacing: { after: 20 },
                children: [
                  new TextRun({
                    text: data.kopTagline,
                    font: FONT_FAMILY,
                    bold: true,
                    italics: true,
                    size: 20,
                    color: '2E7D32',
                  }),
                ],
              }),
              new Paragraph({
                alignment: AlignmentType.CENTER,
                spacing: { after: 15 },
                children: [makeRun(data.kopAktaNotaris, { bold: true, sizePt: 9 })],
              }),
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [makeRun(data.kopMenkumham, { bold: true, sizePt: 9 })],
              }),
            ],
          }),
          new TableCell({
            width: { size: npwpColW, type: WidthType.DXA },
            verticalAlign: VerticalAlign.CENTER,
            margins: { top: 20, bottom: 80, left: 40, right: 20 },
            children: [
              new Paragraph({
                spacing: { after: 15 },
                children: [makeRun('NPWP :', { bold: true, sizePt: 9 })],
              }),
              new Paragraph({
                children: [makeRun(data.kopNpwp, { bold: true, sizePt: 9 })],
              }),
            ],
          }),
        ],
      }),
    ],
  });

  // Repeated Footer (Alamat & Kontak)
  const footerTable = new Table({
    width: { size: printableWidthTwips, type: WidthType.DXA },
    layout: TableLayoutType.FIXED,
    borders: {
      ...NO_BORDERS,
      top: { style: BorderStyle.SINGLE, size: 12, color: INK_BLACK },
    },
    rows: [
      new TableRow({
        children: [
          new TableCell({
            width: { size: printableWidthTwips, type: WidthType.DXA },
            margins: { top: 70, bottom: 20, left: 20, right: 20 },
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                spacing: { after: 20 },
                children: [makeRun(data.kopAlamat, { bold: true, sizePt: 9 })],
              }),
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [makeRun(data.kopKontak, { bold: true, sizePt: 9 })],
              }),
            ],
          }),
        ],
      }),
    ],
  });

  const buildSignatureTable = () => {
    const emptyLeftW = Math.round(printableWidthTwips * 0.56);
    const rightW = printableWidthTwips - emptyLeftW;
    const signParagraphs: Paragraph[] = [
      new Paragraph({
        spacing: { after: 20 },
        children: [makeRun(data.kotaTanggalTtd, { sizePt: 11 })],
      }),
      new Paragraph({
        spacing: { after: 15 },
        children: [makeRun(data.instansiTtdBaris1, { bold: true, sizePt: 11 })],
      }),
      new Paragraph({
        spacing: { after: 60 },
        children: [makeRun(data.instansiTtdBaris2, { bold: true, sizePt: 11 })],
      }),
    ];

    const mediaRuns: ImageRun[] = [];
    if (stampDecoded) {
      mediaRuns.push(
        new ImageRun({
          type: stampDecoded.type,
          data: stampDecoded.bytes,
          transformation: fitSize(stampDecoded.width, stampDecoded.height, 64, 58),
        })
      );
    }
    if (ttdDecoded) {
      mediaRuns.push(
        new ImageRun({
          type: ttdDecoded.type,
          data: ttdDecoded.bytes,
          transformation: fitSize(ttdDecoded.width, ttdDecoded.height, 110, 56),
        })
      );
    }

    if (mediaRuns.length > 0) {
      signParagraphs.push(
        new Paragraph({
          spacing: { after: 40 },
          children: mediaRuns,
        })
      );
    } else {
      signParagraphs.push(new Paragraph({ spacing: { after: 480 }, children: [] }));
    }

    signParagraphs.push(
      new Paragraph({
        spacing: { after: 15 },
        children: [makeRun(data.namaDirektur, { bold: true, underline: true, sizePt: 11 })],
      })
    );
    signParagraphs.push(
      new Paragraph({
        children: [makeRun(data.jabatanDirektur, { sizePt: 11 })],
      })
    );

    return new Table({
      width: { size: printableWidthTwips, type: WidthType.DXA },
      layout: TableLayoutType.FIXED,
      borders: NO_BORDERS,
      rows: [
        new TableRow({
          cantSplit: true,
          children: [
            new TableCell({
              width: { size: emptyLeftW, type: WidthType.DXA },
              children: [new Paragraph('')],
            }),
            new TableCell({
              width: { size: rightW, type: WidthType.DXA },
              children: signParagraphs,
            }),
          ],
        }),
      ],
    });
  };

  const elements: (Paragraph | Table)[] = [];

  // PAGE 1: SURAT TUGAS
  elements.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 80, after: 20 },
      children: [makeRun(data.judulSurat, { bold: true, underline: true, sizePt: 12.5 })],
    })
  );
  elements.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 200 },
      children: [makeRun(`Nomor : ${data.nomorSurat}`, { sizePt: 11 })],
    })
  );

  elements.push(...makeMultilineParagraphs(data.paragrafPembuka, 11));

  // Assignees Table
  const cNo = mmToTwip(11);
  const cJab = mmToTwip(34);
  const cTgl = mmToTwip(44);
  const cMet = mmToTwip(30);
  const cNama = printableWidthTwips - cNo - cJab - cTgl - cMet;

  elements.push(
    new Table({
      width: { size: printableWidthTwips, type: WidthType.DXA },
      layout: TableLayoutType.FIXED,
      borders: BLACK_BORDERS,
      rows: [
        new TableRow({
          tableHeader: true,
          children: [
            new TableCell({
              width: { size: cNo, type: WidthType.DXA },
              verticalAlign: VerticalAlign.CENTER,
              margins: CELL_PADDING,
              children: [
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  children: [makeRun('NO', { bold: true, sizePt: 10.5 })],
                }),
              ],
            }),
            new TableCell({
              width: { size: cNama, type: WidthType.DXA },
              verticalAlign: VerticalAlign.CENTER,
              margins: CELL_PADDING,
              children: [
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  children: [makeRun('NAMA', { bold: true, sizePt: 10.5 })],
                }),
              ],
            }),
            new TableCell({
              width: { size: cJab, type: WidthType.DXA },
              verticalAlign: VerticalAlign.CENTER,
              margins: CELL_PADDING,
              children: [
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  children: [makeRun('JABATAN', { bold: true, sizePt: 10.5 })],
                }),
              ],
            }),
            new TableCell({
              width: { size: cTgl, type: WidthType.DXA },
              verticalAlign: VerticalAlign.CENTER,
              margins: CELL_PADDING,
              children: [
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  children: [makeRun('TANGGAL PENUGASAN', { bold: true, sizePt: 10.5 })],
                }),
              ],
            }),
            new TableCell({
              width: { size: cMet, type: WidthType.DXA },
              verticalAlign: VerticalAlign.CENTER,
              margins: CELL_PADDING,
              children: [
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  children: [makeRun('METODE', { bold: true, sizePt: 10.5 })],
                }),
              ],
            }),
          ],
        }),
        ...data.assignees.map(
          (p, i) =>
            new TableRow({
              cantSplit: true,
              children: [
                new TableCell({
                  width: { size: cNo, type: WidthType.DXA },
                  margins: CELL_PADDING,
                  children: [
                    new Paragraph({
                      alignment: AlignmentType.CENTER,
                      children: [makeRun(String(i + 1), { sizePt: 10.5 })],
                    }),
                  ],
                }),
                new TableCell({
                  width: { size: cNama, type: WidthType.DXA },
                  margins: CELL_PADDING,
                  children: [new Paragraph({ children: [makeRun(p.nama, { sizePt: 10.5 })] })],
                }),
                new TableCell({
                  width: { size: cJab, type: WidthType.DXA },
                  margins: CELL_PADDING,
                  children: [
                    new Paragraph({
                      alignment: AlignmentType.CENTER,
                      children: [makeRun(p.jabatan, { sizePt: 10.5 })],
                    }),
                  ],
                }),
                new TableCell({
                  width: { size: cTgl, type: WidthType.DXA },
                  margins: CELL_PADDING,
                  children: [
                    new Paragraph({
                      alignment: AlignmentType.CENTER,
                      children: [makeRun(p.tanggalPenugasan, { sizePt: 10.5 })],
                    }),
                  ],
                }),
                new TableCell({
                  width: { size: cMet, type: WidthType.DXA },
                  margins: CELL_PADDING,
                  children: [
                    new Paragraph({
                      alignment: AlignmentType.CENTER,
                      children: [makeRun(p.metode, { sizePt: 10.5 })],
                    }),
                  ],
                }),
              ],
            })
        ),
      ],
    })
  );

  elements.push(new Paragraph({ spacing: { after: 140 }, children: [] }));
  elements.push(...makeMultilineParagraphs(data.paragrafTugas, 11));

  // Detail Tanggal / Waktu / Tempat
  const dPad = mmToTwip(14);
  const dLbl = mmToTwip(26);
  const dSep = mmToTwip(5);
  const dVal = printableWidthTwips - dPad - dLbl - dSep;

  elements.push(
    new Table({
      width: { size: printableWidthTwips, type: WidthType.DXA },
      layout: TableLayoutType.FIXED,
      borders: NO_BORDERS,
      rows: [
        ['Tanggal', data.detailTanggal],
        ['Waktu', data.detailWaktu],
        ['Tempat', data.detailTempat],
      ].map(
        ([lbl, val]) =>
          new TableRow({
            children: [
              new TableCell({ width: { size: dPad, type: WidthType.DXA }, children: [new Paragraph('')] }),
              new TableCell({
                width: { size: dLbl, type: WidthType.DXA },
                margins: { top: 20, bottom: 20, left: 20, right: 20 },
                children: [new Paragraph({ children: [makeRun(lbl, { sizePt: 11 })] })],
              }),
              new TableCell({
                width: { size: dSep, type: WidthType.DXA },
                margins: { top: 20, bottom: 20, left: 10, right: 10 },
                children: [new Paragraph({ children: [makeRun(':', { sizePt: 11 })] })],
              }),
              new TableCell({
                width: { size: dVal, type: WidthType.DXA },
                margins: { top: 20, bottom: 20, left: 20, right: 20 },
                children: [new Paragraph({ children: [makeRun(val, { sizePt: 11 })] })],
              }),
            ],
          })
      ),
    })
  );

  elements.push(new Paragraph({ spacing: { after: 140 }, children: [] }));
  elements.push(...makeMultilineParagraphs(data.kalimatPenutup, 11));
  elements.push(new Paragraph({ spacing: { after: 120 }, children: [] }));
  elements.push(buildSignatureTable());

  // PAGES 2+: LAMPIRAN JADWAL PELATIHAN
  if (data.tampilkanJadwal && data.jadwalDays.length > 0) {
    onProgress?.('Menyusun Lampiran Jadwal Pelatihan...');
    elements.push(new Paragraph({ children: [new PageBreak()] }));

    elements.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 20 },
        children: [makeRun(data.jadwalJudul1, { bold: true, italic: true, sizePt: 11 })],
      })
    );
    elements.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 20 },
        children: [makeRun(data.jadwalJudul2, { bold: true, italic: true, sizePt: 11 })],
      })
    );
    elements.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 140 },
        children: [makeRun(data.jadwalJudul3, { bold: true, italic: true, sizePt: 11 })],
      })
    );

    const wWaktu = mmToTwip(24);
    const wT = mmToTwip(8);
    const wP = mmToTwip(8);
    const wJlm = mmToTwip(10);
    const wMet = mmToTwip(18);
    const wFas = mmToTwip(32);
    const wMat = printableWidthTwips - wWaktu - wT - wP - wJlm - wMet - wFas;

    const schedRows: TableRow[] = [
      new TableRow({
        tableHeader: true,
        children: [
          new TableCell({
            rowSpan: 2,
            width: { size: wWaktu, type: WidthType.DXA },
            verticalAlign: VerticalAlign.CENTER,
            margins: CELL_PADDING,
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [makeRun('WAKTU', { bold: true, sizePt: 9.5 })],
              }),
            ],
          }),
          new TableCell({
            rowSpan: 2,
            width: { size: wMat, type: WidthType.DXA },
            verticalAlign: VerticalAlign.CENTER,
            margins: CELL_PADDING,
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [makeRun('MATERI', { bold: true, sizePt: 9.5 })],
              }),
            ],
          }),
          new TableCell({
            columnSpan: 3,
            width: { size: wT + wP + wJlm, type: WidthType.DXA },
            verticalAlign: VerticalAlign.CENTER,
            margins: { top: 50, bottom: 50, left: 40, right: 40 },
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [makeRun('JPL', { bold: true, sizePt: 9.5 })],
              }),
            ],
          }),
          new TableCell({
            rowSpan: 2,
            width: { size: wMet, type: WidthType.DXA },
            verticalAlign: VerticalAlign.CENTER,
            margins: CELL_PADDING,
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [makeRun('METODE', { bold: true, sizePt: 9.5 })],
              }),
            ],
          }),
          new TableCell({
            rowSpan: 2,
            width: { size: wFas, type: WidthType.DXA },
            verticalAlign: VerticalAlign.CENTER,
            margins: CELL_PADDING,
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [makeRun('PELATIH/ FASILITATOR', { bold: true, sizePt: 9.5 })],
              }),
            ],
          }),
        ],
      }),
      new TableRow({
        tableHeader: true,
        children: [
          new TableCell({
            width: { size: wT, type: WidthType.DXA },
            margins: { top: 40, bottom: 40, left: 30, right: 30 },
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [makeRun('T', { bold: true, sizePt: 9 })],
              }),
            ],
          }),
          new TableCell({
            width: { size: wP, type: WidthType.DXA },
            margins: { top: 40, bottom: 40, left: 30, right: 30 },
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [makeRun('P', { bold: true, sizePt: 9 })],
              }),
            ],
          }),
          new TableCell({
            width: { size: wJlm, type: WidthType.DXA },
            margins: { top: 40, bottom: 40, left: 30, right: 30 },
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [makeRun('Jlm', { bold: true, sizePt: 9 })],
              }),
            ],
          }),
        ],
      }),
    ];

    for (const day of data.jadwalDays) {
      if (day.inlineSingleRow) {
        const s = day.sessions[0];
        schedRows.push(
          new TableRow({
            cantSplit: true,
            children: [
              new TableCell({
                width: { size: wWaktu, type: WidthType.DXA },
                margins: { top: 50, bottom: 50, left: 70, right: 70 },
                children: [new Paragraph({ children: [makeRun(day.hariLabel, { bold: true, sizePt: 9.5 })] })],
              }),
              new TableCell({
                width: { size: wMat, type: WidthType.DXA },
                margins: { top: 50, bottom: 50, left: 70, right: 70 },
                children: [new Paragraph({ children: [makeRun(s?.materi || '', { bold: true, sizePt: 9.5 })] })],
              }),
              new TableCell({ width: { size: wT, type: WidthType.DXA }, children: [new Paragraph('')] }),
              new TableCell({ width: { size: wP, type: WidthType.DXA }, children: [new Paragraph('')] }),
              new TableCell({ width: { size: wJlm, type: WidthType.DXA }, children: [new Paragraph('')] }),
              new TableCell({
                width: { size: wMet, type: WidthType.DXA },
                margins: { top: 50, bottom: 50, left: 40, right: 40 },
                children: [
                  new Paragraph({
                    alignment: AlignmentType.CENTER,
                    children: [makeRun(day.metodeVertikal, { sizePt: 9.5 })],
                  }),
                ],
              }),
              new TableCell({
                width: { size: wFas, type: WidthType.DXA },
                margins: { top: 50, bottom: 50, left: 70, right: 70 },
                children: [new Paragraph({ children: [makeRun(s?.fasilitator || '', { sizePt: 9.5 })] })],
              }),
            ],
          })
        );
        continue;
      }

      // Day header row
      schedRows.push(
        new TableRow({
          cantSplit: true,
          children: [
            new TableCell({
              width: { size: wWaktu, type: WidthType.DXA },
              margins: { top: 55, bottom: 55, left: 70, right: 70 },
              children: [new Paragraph({ children: [makeRun(day.hariLabel, { bold: true, sizePt: 9.5 })] })],
            }),
            new TableCell({
              columnSpan: 6,
              width: { size: printableWidthTwips - wWaktu, type: WidthType.DXA },
              margins: { top: 55, bottom: 55, left: 70, right: 70 },
              children: [new Paragraph({ children: [makeRun(day.tanggalLabel, { bold: true, sizePt: 9.5 })] })],
            }),
          ],
        })
      );

      // Session rows with vertical merged Metode cell
      const letters = day.metodeVertikal
        .trim()
        .toUpperCase()
        .split('')
        .filter((ch) => ch.trim() !== '');

      day.sessions.forEach((ses, sIdx) => {
        const materiLines = ses.materi.split(/\r?\n/);
        const materiParagraphs = materiLines.map(
          (line) =>
            new Paragraph({
              spacing: { after: 15 },
              children: [
                makeRun(line, {
                  bold: !!ses.isBreak,
                  italic: !!ses.isBreak,
                  sizePt: 9.5,
                }),
              ],
            })
        );

        schedRows.push(
          new TableRow({
            cantSplit: true,
            children: [
              new TableCell({
                width: { size: wWaktu, type: WidthType.DXA },
                margins: { top: 45, bottom: 45, left: 70, right: 70 },
                children: [new Paragraph({ children: [makeRun(ses.waktu, { sizePt: 9.5 })] })],
              }),
              new TableCell({
                width: { size: wMat, type: WidthType.DXA },
                margins: { top: 45, bottom: 45, left: 70, right: 70 },
                children: materiParagraphs,
              }),
              new TableCell({
                width: { size: wT, type: WidthType.DXA },
                margins: { top: 45, bottom: 45, left: 30, right: 30 },
                children: [
                  new Paragraph({
                    alignment: AlignmentType.CENTER,
                    children: [makeRun(ses.jplT, { sizePt: 9.5 })],
                  }),
                ],
              }),
              new TableCell({
                width: { size: wP, type: WidthType.DXA },
                margins: { top: 45, bottom: 45, left: 30, right: 30 },
                children: [
                  new Paragraph({
                    alignment: AlignmentType.CENTER,
                    children: [makeRun(ses.jplP, { sizePt: 9.5 })],
                  }),
                ],
              }),
              new TableCell({
                width: { size: wJlm, type: WidthType.DXA },
                margins: { top: 45, bottom: 45, left: 30, right: 30 },
                children: [
                  new Paragraph({
                    alignment: AlignmentType.CENTER,
                    children: [makeRun(ses.jplJlm, { sizePt: 9.5 })],
                  }),
                ],
              }),
              new TableCell({
                width: { size: wMet, type: WidthType.DXA },
                verticalAlign: VerticalAlign.CENTER,
                verticalMerge:
                  sIdx === 0 ? VerticalMergeType.RESTART : VerticalMergeType.CONTINUE,
                margins: { top: 40, bottom: 40, left: 40, right: 40 },
                children:
                  sIdx === 0
                    ? letters.map(
                        (ch) =>
                          new Paragraph({
                            alignment: AlignmentType.CENTER,
                            children: [makeRun(ch, { sizePt: 9 })],
                          })
                      )
                    : [new Paragraph('')],
              }),
              new TableCell({
                width: { size: wFas, type: WidthType.DXA },
                margins: { top: 45, bottom: 45, left: 70, right: 70 },
                children: [
                  new Paragraph({
                    children: [
                      makeRun(ses.fasilitator, { bold: !!ses.isBreak, sizePt: 9.5 }),
                    ],
                  }),
                ],
              }),
            ],
          })
        );
      });

      if (day.subtotalLabel.trim()) {
        const sub = sumDayJpl(day);
        schedRows.push(
          new TableRow({
            cantSplit: true,
            children: [
              new TableCell({
                columnSpan: 2,
                width: { size: wWaktu + wMat, type: WidthType.DXA },
                margins: { top: 50, bottom: 50, left: 70, right: 70 },
                children: [
                  new Paragraph({
                    alignment: AlignmentType.CENTER,
                    children: [makeRun(day.subtotalLabel, { bold: true, sizePt: 9.5 })],
                  }),
                ],
              }),
              new TableCell({
                width: { size: wT, type: WidthType.DXA },
                margins: { top: 50, bottom: 50, left: 30, right: 30 },
                children: [
                  new Paragraph({
                    alignment: AlignmentType.CENTER,
                    children: [makeRun(formatJplNumber(sub.t), { bold: true, sizePt: 9.5 })],
                  }),
                ],
              }),
              new TableCell({
                width: { size: wP, type: WidthType.DXA },
                margins: { top: 50, bottom: 50, left: 30, right: 30 },
                children: [
                  new Paragraph({
                    alignment: AlignmentType.CENTER,
                    children: [makeRun(formatJplNumber(sub.p), { bold: true, sizePt: 9.5 })],
                  }),
                ],
              }),
              new TableCell({
                width: { size: wJlm, type: WidthType.DXA },
                margins: { top: 50, bottom: 50, left: 30, right: 30 },
                children: [
                  new Paragraph({
                    alignment: AlignmentType.CENTER,
                    children: [makeRun(formatJplNumber(sub.jlm), { bold: true, sizePt: 9.5 })],
                  }),
                ],
              }),
              new TableCell({ width: { size: wMet, type: WidthType.DXA }, children: [new Paragraph('')] }),
              new TableCell({ width: { size: wFas, type: WidthType.DXA }, children: [new Paragraph('')] }),
            ],
          })
        );
      }
    }

    const totalAll = sumAllDaysJpl(data.jadwalDays);
    schedRows.push(
      new TableRow({
        cantSplit: true,
        children: [
          new TableCell({
            columnSpan: 2,
            width: { size: wWaktu + wMat, type: WidthType.DXA },
            margins: { top: 55, bottom: 55, left: 70, right: 70 },
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [makeRun('Total JPL', { bold: true, sizePt: 9.5 })],
              }),
            ],
          }),
          new TableCell({
            width: { size: wT, type: WidthType.DXA },
            margins: { top: 55, bottom: 55, left: 30, right: 30 },
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [makeRun(formatJplNumber(totalAll.t), { bold: true, sizePt: 9.5 })],
              }),
            ],
          }),
          new TableCell({
            width: { size: wP, type: WidthType.DXA },
            margins: { top: 55, bottom: 55, left: 30, right: 30 },
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [makeRun(formatJplNumber(totalAll.p), { bold: true, sizePt: 9.5 })],
              }),
            ],
          }),
          new TableCell({
            width: { size: wJlm, type: WidthType.DXA },
            margins: { top: 55, bottom: 55, left: 30, right: 30 },
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [makeRun(formatJplNumber(totalAll.jlm), { bold: true, sizePt: 9.5 })],
              }),
            ],
          }),
          new TableCell({ width: { size: wMet, type: WidthType.DXA }, children: [new Paragraph('')] }),
          new TableCell({ width: { size: wFas, type: WidthType.DXA }, children: [new Paragraph('')] }),
        ],
      })
    );

    elements.push(
      new Table({
        width: { size: printableWidthTwips, type: WidthType.DXA },
        layout: TableLayoutType.FIXED,
        borders: BLACK_BORDERS,
        rows: schedRows,
      })
    );

    elements.push(new Paragraph({ spacing: { after: 160 }, children: [] }));
    elements.push(buildSignatureTable());
  }

  onProgress?.('Membuat file .docx...');

  const doc = new Document({
    sections: [
      {
        properties: {
          page: {
            size: {
              width: mmToTwip(paper.widthMm),
              height: mmToTwip(paper.heightMm),
            },
            margin: {
              top: mmToTwip(34),
              right: mmToTwip(marginXmm),
              bottom: mmToTwip(26),
              left: mmToTwip(marginXmm),
              header: mmToTwip(10),
              footer: mmToTwip(10),
            },
          },
        },
        headers: {
          default: new Header({ children: [headerTable] }),
        },
        footers: {
          default: new Footer({ children: [footerTable] }),
        },
        children: elements,
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${sanitizeFileName(`Surat_Tugas_${data.nomorSurat || 'Fasil'}`)}.docx`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
