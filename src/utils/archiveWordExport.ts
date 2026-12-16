import {
  AlignmentType,
  Document,
  ImageRun,
  Packer,
  PageBreak,
  Paragraph,
  Table,
  TableCell,
  TableLayoutType,
  TableRow,
  TextRun,
  VerticalAlign,
  WidthType,
} from 'docx';
import { ActivityReport, ReportPhoto } from '../types/report';
import { getPaperSpec } from './paperSizes';
import {
  BLACK_BORDERS,
  decodeImageForDocx,
  fitSize,
  makeRun,
  mmToTwip,
  NO_BORDERS,
  sanitizeFileName,
} from './wordExport';

const ITALIC_TERMS = [
  'KEWASPADAAN KEGAWATDARURATAN MATERNAL DAN NEONATAL (KKMN)',
  'Kewaspadaan Kegawatdaruratan Maternal dan Neonatal',
  'Basic Trauma Cardiac Life Support',
  'BASIC TRAUMA CARDIAC LIFE SUPPORT (BTCLS)',
  '(Minta di PSI LPKBN)',
];

function makeStyledRuns(text: string, sizePt = 12, bold = false): TextRun[] {
  for (const term of ITALIC_TERMS) {
    const idx = text.indexOf(term);
    if (idx !== -1) {
      return [
        ...makeStyledRuns(text.slice(0, idx), sizePt, bold),
        makeRun(term, { sizePt, bold, italic: true }),
        ...makeStyledRuns(text.slice(idx + term.length), sizePt, bold),
      ];
    }
  }
  return text ? [makeRun(text, { sizePt, bold })] : [];
}

function para(
  text: string,
  opts: {
    sizePt?: number;
    bold?: boolean;
    align?: (typeof AlignmentType)[keyof typeof AlignmentType];
    indentFirst?: number;
    indentLeft?: number;
    hanging?: number;
    after?: number;
    before?: number;
    pageBreakBefore?: boolean;
    keepNext?: boolean;
  } = {}
): Paragraph {
  return new Paragraph({
    alignment: opts.align ?? AlignmentType.JUSTIFIED,
    pageBreakBefore: opts.pageBreakBefore,
    keepNext: opts.keepNext,
    indent:
      opts.indentFirst || opts.indentLeft || opts.hanging
        ? {
            firstLine: opts.indentFirst,
            left: opts.indentLeft,
            hanging: opts.hanging,
          }
        : undefined,
    spacing: {
      before: opts.before ?? 0,
      after: opts.after ?? 90,
      line: 300,
    },
    children: makeStyledRuns(text, opts.sizePt ?? 12, opts.bold ?? false),
  });
}

function numberedPara(
  prefix: string,
  text: string,
  opts: { indentLeft?: number; bold?: boolean; after?: number; keepNext?: boolean } = {}
): Paragraph {
  const left = opts.indentLeft ?? 720;
  return new Paragraph({
    alignment: AlignmentType.JUSTIFIED,
    keepNext: opts.keepNext,
    indent: { left, hanging: 340 },
    spacing: { after: opts.after ?? 70, line: 288 },
    children: [
      makeRun(`${prefix}\t`, { sizePt: 12, bold: opts.bold }),
      ...makeStyledRuns(text, 12, opts.bold ?? false),
    ],
  });
}

function bulletPara(text: string, level = 0): Paragraph {
  const bulletChar = level === 0 ? '•' : 'o';
  const left = 960 + level * 360;
  return new Paragraph({
    alignment: AlignmentType.JUSTIFIED,
    indent: { left, hanging: 240 },
    spacing: { after: 55, line: 276 },
    children: [makeRun(`${bulletChar}\t`, { sizePt: 12 }), ...makeStyledRuns(text, 12)],
  });
}

export async function exportArchiveReportToWord(
  report: ActivityReport,
  onProgress?: (statusText: string) => void
): Promise<void> {
  onProgress?.('Menyiapkan dokumen Arsip KKMN Word...');
  const ar = report.archiveReport;
  const paper = getPaperSpec(report.paperSize);
  const marginXmm = 22;
  const marginYmm = 20;
  const printableWidthMm = paper.widthMm - marginXmm * 2;
  const printableTwips = mmToTwip(printableWidthMm);
  const printablePx = Math.round((printableWidthMm / 25.4) * 96);

  const children: (Paragraph | Table)[] = [];

  // ==================== COVER ====================
  const coverTop = [
    { text: ar.coverBaris1, sizePt: 13, after: 100 },
    { text: ar.coverBaris2, sizePt: 15, after: 120 },
    { text: ar.coverAngkatan, sizePt: 12.5, after: 480 },
  ].filter((item) => item.text.trim());
  coverTop.forEach((item, idx) => {
    children.push(
      para(item.text, {
        sizePt: item.sizePt,
        bold: true,
        align: AlignmentType.CENTER,
        after: idx === coverTop.length - 1 ? 480 : item.after,
      })
    );
  });

  [ar.coverKerjasama1, ar.coverKerjasama2, ar.coverKerjasama3]
    .filter((t) => t.trim())
    .forEach((line, idx, arr) => {
      children.push(
        para(line, {
          sizePt: 11.5,
          align: AlignmentType.CENTER,
          after: idx === arr.length - 1 ? 1300 : 80,
        })
      );
    });

  const leftLogo = ar.logoLeftDataUrl ? await decodeImageForDocx(ar.logoLeftDataUrl) : null;
  const rightLogo = ar.logoRightDataUrl ? await decodeImageForDocx(ar.logoRightDataUrl) : null;

  const halfTwips = Math.floor(printableTwips / 2);
  children.push(
    new Table({
      width: { size: printableTwips, type: WidthType.DXA },
      layout: TableLayoutType.FIXED,
      borders: NO_BORDERS,
      rows: [
        new TableRow({
          children: [
            new TableCell({
              width: { size: halfTwips, type: WidthType.DXA },
              verticalAlign: VerticalAlign.CENTER,
              children: [
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  children: leftLogo
                    ? [
                        new ImageRun({
                          data: leftLogo.bytes,
                          type: leftLogo.type,
                          transformation: fitSize(leftLogo.width, leftLogo.height, 215, 82),
                        }),
                      ]
                    : [makeRun('LPK BESTARI NUSANTARA', { bold: true, sizePt: 11 })],
                }),
              ],
            }),
            new TableCell({
              width: { size: halfTwips, type: WidthType.DXA },
              verticalAlign: VerticalAlign.CENTER,
              children: [
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  children: rightLogo
                    ? [
                        new ImageRun({
                          data: rightLogo.bytes,
                          type: rightLogo.type,
                          transformation: fitSize(rightLogo.width, rightLogo.height, 215, 82),
                        }),
                      ]
                    : [makeRun('PT. DARUSSALAM SEPAKAT MANDIRI', { bold: true, sizePt: 11 })],
                }),
              ],
            }),
          ],
        }),
      ],
    })
  );

  children.push(new Paragraph({ spacing: { after: 2800 }, children: [] }));
  if (ar.coverTahun.trim()) {
    children.push(
      para(ar.coverTahun, { sizePt: 12, bold: true, align: AlignmentType.CENTER, after: 0 })
    );
  }

  // ==================== KATA PENGANTAR ====================
  children.push(new Paragraph({ children: [new PageBreak()] }));
  children.push(
    para('KATA PENGANTAR', { sizePt: 12, bold: true, align: AlignmentType.CENTER, after: 260 })
  );
  [ar.kataPengantarParagraf1, ar.kataPengantarParagraf2, ar.kataPengantarParagraf3]
    .filter((t) => t.trim())
    .forEach((p) => {
      children.push(para(p, { sizePt: 12, indentFirst: 520, after: 140 }));
    });

  children.push(new Paragraph({ spacing: { after: 280 }, children: [] }));
  children.push(
    new Table({
      width: { size: printableTwips, type: WidthType.DXA },
      layout: TableLayoutType.FIXED,
      borders: NO_BORDERS,
      rows: [
        new TableRow({
          children: [
            new TableCell({
              width: { size: Math.round(printableTwips * 0.58), type: WidthType.DXA },
              children: [new Paragraph('')],
            }),
            new TableCell({
              width: { size: Math.round(printableTwips * 0.42), type: WidthType.DXA },
              children: [
                para(ar.pengesahanTanggal, { align: AlignmentType.LEFT, after: 720 }),
                para(ar.pengesahanNama, { align: AlignmentType.LEFT, after: 20 }),
                para(ar.pengesahanJabatan, { align: AlignmentType.LEFT, after: 0 }),
              ],
            }),
          ],
        }),
      ],
    })
  );

  // ==================== BAB I ====================
  children.push(new Paragraph({ children: [new PageBreak()] }));
  children.push(para('BAB I', { sizePt: 12, bold: true, align: AlignmentType.CENTER, after: 40 }));
  children.push(
    para('PERSIAPAN PELATIHAN', {
      sizePt: 12,
      bold: true,
      align: AlignmentType.CENTER,
      after: 240,
    })
  );

  children.push(para('A. PERSIAPAN ADMINISTRASI', { bold: true, after: 100, keepNext: true }));
  if (ar.bab1AdminIntro.trim()) {
    children.push(para(ar.bab1AdminIntro, { indentLeft: 380, after: 90 }));
  }
  ar.bab1AdminList.forEach((item, idx) => {
    if (item.trim()) children.push(numberedPara(`${idx + 1}.`, item));
  });

  children.push(
    para('B. PERSIAPAN TEKNIS', { bold: true, before: 180, after: 100, keepNext: true })
  );
  if (ar.bab1TeknisIntro.trim()) {
    children.push(para(ar.bab1TeknisIntro, { indentLeft: 380, after: 90 }));
  }
  ar.bab1TeknisList.forEach((item, idx) => {
    if (item.trim()) children.push(numberedPara(`${idx + 1}.`, item));
  });

  // ==================== BAB II ====================
  children.push(new Paragraph({ children: [new PageBreak()] }));
  children.push(para('BAB II', { sizePt: 12, bold: true, align: AlignmentType.CENTER, after: 40 }));
  children.push(
    para('PELAKSANAAN PELATIHAN', {
      sizePt: 12,
      bold: true,
      align: AlignmentType.CENTER,
      after: 240,
    })
  );

  children.push(para('A. PESERTA', { bold: true, after: 80, keepNext: true }));
  if (ar.bab2PesertaText.trim()) {
    children.push(para(ar.bab2PesertaText, { indentLeft: 380, after: 140 }));
  }

  children.push(para('B. PENGAJAR/ FASILITATOR', { bold: true, after: 80, keepNext: true }));
  if (ar.bab2FasilitatorIntro.trim()) {
    children.push(para(ar.bab2FasilitatorIntro, { indentLeft: 380, after: 60 }));
  }
  ar.bab2FasilitatorList.forEach((item, idx) => {
    if (item.trim()) children.push(numberedPara(`${idx + 1}.`, item, { after: 40 }));
  });

  children.push(
    para('C. WAKTU DAN TEMPAT KEGIATAN', { bold: true, before: 140, after: 80, keepNext: true })
  );
  const wNum = 380;
  const wLbl = 2200;
  const wCol = 240;
  const wVal = printableTwips - 380 - wNum - wLbl - wCol;
  children.push(
    new Table({
      width: { size: printableTwips - 380, type: WidthType.DXA },
      layout: TableLayoutType.FIXED,
      borders: NO_BORDERS,
      indent: { size: 380, type: WidthType.DXA },
      rows: [
        ['1.', 'Hari Kegiatan', ':', [ar.bab2HariKegiatan]],
        ['2.', 'Tanggal Kegiatan', ':', [ar.bab2TanggalDaring, ar.bab2TanggalLuring]],
        ['3.', 'Tempat Pelaksanaan', ':', [ar.bab2TempatPelaksanaan]],
      ].map(([no, lbl, colon, vals]) => {
        const valArr = vals as string[];
        return new TableRow({
          children: [
            new TableCell({
              width: { size: wNum, type: WidthType.DXA },
              children: [para(String(no), { align: AlignmentType.LEFT, after: 40 })],
            }),
            new TableCell({
              width: { size: wLbl, type: WidthType.DXA },
              children: [para(String(lbl), { align: AlignmentType.LEFT, after: 40 })],
            }),
            new TableCell({
              width: { size: wCol, type: WidthType.DXA },
              children: [para(String(colon), { align: AlignmentType.LEFT, after: 40 })],
            }),
            new TableCell({
              width: { size: wVal, type: WidthType.DXA },
              children: valArr.map((v) => para(v, { align: AlignmentType.LEFT, after: 40 })),
            }),
          ],
        });
      }),
    })
  );

  children.push(
    para('D. METODE PELATIHAN', { bold: true, before: 140, after: 80, keepNext: true })
  );
  if (ar.bab2MetodeText.trim()) {
    children.push(para(ar.bab2MetodeText, { indentLeft: 380, after: 140 }));
  }

  children.push(para('E. PEMBIAYAAN', { bold: true, after: 80, keepNext: true }));
  if (ar.bab2PembiayaanText.trim()) {
    children.push(para(ar.bab2PembiayaanText, { indentLeft: 380, after: 0 }));
  }

  // ==================== BAB III ====================
  children.push(new Paragraph({ children: [new PageBreak()] }));
  children.push(
    para('BAB III', { sizePt: 12, bold: true, align: AlignmentType.CENTER, after: 40 })
  );
  children.push(
    para('EVALUASI PELATIHAN', {
      sizePt: 12,
      bold: true,
      align: AlignmentType.CENTER,
      after: 240,
    })
  );
  children.push(para('A. EVALUASI PESERTA', { bold: true, after: 100, keepNext: true }));
  if (ar.bab3EvaluasiParagraf1.trim()) {
    children.push(para(ar.bab3EvaluasiParagraf1, { indentLeft: 380, after: 140 }));
  }
  if (ar.bab3EvaluasiParagraf2.trim()) {
    children.push(para(ar.bab3EvaluasiParagraf2, { indentLeft: 380, after: 0 }));
  }

  // ==================== BAB IV ====================
  children.push(new Paragraph({ children: [new PageBreak()] }));
  children.push(
    para('BAB IV', { sizePt: 12, bold: true, align: AlignmentType.CENTER, after: 40 })
  );
  children.push(
    para('LAMPIRAN - LAMPIRAN', {
      sizePt: 12,
      bold: true,
      align: AlignmentType.CENTER,
      after: 200,
    })
  );
  children.push(para(ar.lampiranAHeading, { bold: true, after: 90, keepNext: true }));

  const appendPhotos = async (photos: ReportPhoto[], emptyHint: string, maxH = 540) => {
    if (photos.length === 0) {
      if (ar.tampilkanSlotKosong && emptyHint) {
        children.push(
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { before: 80, after: 140 },
            children: [makeRun(`[ ${emptyHint} ]`, { italic: true, sizePt: 10.5 })],
          })
        );
      }
      return;
    }
    for (const ph of photos) {
      const dec = await decodeImageForDocx(ph.dataUrl);
      if (!dec) continue;
      children.push(
        new Paragraph({
          alignment: AlignmentType.CENTER,
          spacing: { before: 60, after: 140 },
          children: [
            new ImageRun({
              data: dec.bytes,
              type: dec.type,
              transformation: fitSize(dec.width, dec.height, Math.min(printablePx, 580), maxH),
            }),
          ],
        })
      );
    }
  };

  children.push(numberedPara('a.', 'Dokumen Perjanjian Kerjasama/ MoU :', { keepNext: true }));
  if (ar.mouLink.trim()) {
    children.push(para(ar.mouLink, { align: AlignmentType.LEFT, after: 90 }));
  }
  await appendPhotos(ar.mouImages, 'Lampiran MoU belum diunggah', 500);

  children.push(
    numberedPara('b.', 'Surat Permohonan pelaksanaan kegiatan', { keepNext: true })
  );
  await appendPhotos(ar.suratPermohonanImages, 'Lampiran Surat Permohonan belum diunggah', 580);

  children.push(numberedPara('c.', 'Surat Tugas LPKBN', { keepNext: true }));
  await appendPhotos(ar.suratTugasLpkbnImages, 'Lampiran Surat Tugas LPKBN belum diunggah', 580);

  // Rapat 1
  children.push(numberedPara('-', 'Undangan Rapat', { indentLeft: 1060, keepNext: true }));
  if (ar.rapat1UndanganZoomUrl.trim()) {
    children.push(para('Bergabung ke Rapat Zoom', { align: AlignmentType.LEFT, after: 40 }));
    children.push(para(ar.rapat1UndanganZoomUrl, { align: AlignmentType.LEFT, after: 80 }));
  }
  if (ar.rapat1MeetingId.trim()) {
    children.push(
      para(`ID Rapat: ${ar.rapat1MeetingId}`, { align: AlignmentType.LEFT, after: 30 })
    );
  }
  if (ar.rapat1Passcode.trim()) {
    children.push(
      para(`Kode Sandi: ${ar.rapat1Passcode}`, { align: AlignmentType.LEFT, after: 80 })
    );
  }
  await appendPhotos(ar.rapat1UndanganImages, 'Capture undangan Rapat 1 belum diunggah', 460);

  children.push(numberedPara('-', 'Absensi', { indentLeft: 1060, keepNext: true }));
  await appendPhotos(ar.rapat1AbsensiImages, 'Screenshot absensi Rapat 1 belum diunggah', 360);

  children.push(para('Notulen', { align: AlignmentType.CENTER, after: 80, keepNext: true }));
  children.push(para(ar.notulen1Tanggal, { indentLeft: 380, after: 70, keepNext: true }));
  ar.notulen1Items.forEach((item, idx) => {
    if (item.trim()) children.push(numberedPara(`${idx + 1}.`, item, { after: 40 }));
  });

  children.push(
    numberedPara('d.', 'Surat permohonan menjadi narasumber', { keepNext: true })
  );
  await appendPhotos(
    ar.suratNarasumberImages,
    'Scan surat permohonan narasumber belum diunggah',
    540
  );

  children.push(numberedPara('e.', 'Kerangka Acuan Kegiatan:', { keepNext: true }));
  children.push(
    para(`link gdrive : ${ar.kakLink}`.trim(), {
      indentLeft: 720,
      align: AlignmentType.LEFT,
      after: 80,
    })
  );
  if (ar.kakImages.length > 0) {
    await appendPhotos(ar.kakImages, '', 540);
  }

  children.push(
    numberedPara(
      'f.',
      'Bukti Screenshoot/ Capture WA di grup utk meminta bahan ajar materi, soal pre dan post test ke narasumber',
      { keepNext: true }
    )
  );
  await appendPhotos(
    ar.captureWaBahanAjarImages,
    'Capture WA permintaan bahan ajar belum diunggah',
    520
  );

  children.push(
    numberedPara('g.', 'SURAT KETERANGAN REGISTRASI PELATIHAN', { keepNext: true })
  );
  await appendPhotos(ar.suratRegistrasiImages, 'Surat Keterangan Registrasi belum diunggah', 560);

  children.push(
    numberedPara(
      'h.',
      'Screenshoot/ Capture tampilan pelatihan yang telah terbit di Plataran sehat/ LMS (Minta di PSI LPKBN)',
      { keepNext: true }
    )
  );
  await appendPhotos(
    ar.capturePlataranTerbitImages,
    'Screenshot Plataran Sehat/LMS belum diunggah',
    500
  );

  // Rapat 2
  children.push(
    numberedPara('-', 'Dokumentasi Rapat Persiapan 2', { indentLeft: 1060, keepNext: true })
  );
  children.push(numberedPara('-', 'Undangan Rapat', { indentLeft: 1060, keepNext: true }));
  await appendPhotos(ar.rapat2UndanganImages, 'Undangan Rapat 2 belum diunggah', 480);
  children.push(numberedPara('-', 'Absensi', { indentLeft: 1060, keepNext: true }));
  await appendPhotos(ar.rapat2AbsensiImages, 'Absensi Rapat 2 belum diunggah', 360);
  children.push(para('Notulen', { align: AlignmentType.CENTER, after: 80, keepNext: true }));
  children.push(para(ar.notulen2Tanggal, { indentLeft: 380, after: 70, keepNext: true }));
  ar.notulen2Items.forEach((item, idx) => {
    if (item.trim()) children.push(numberedPara(`${idx + 1}.`, item, { after: 40 }));
  });

  // Rapat 3
  children.push(
    numberedPara('-', 'Surat Rapat Persiapan 3 berupa : Undangan Rapat', {
      indentLeft: 1060,
      keepNext: true,
    })
  );
  await appendPhotos(ar.rapat3UndanganImages, 'Undangan Rapat 3 belum diunggah', 500);
  children.push(
    numberedPara(
      '-',
      'Bukti screenshoot/ capture WA di grup atau foto PMP yang sementara mengingatkan narasumber utk penyampaian materi sesuai dengan jadwal',
      { indentLeft: 1060, keepNext: true }
    )
  );
  await appendPhotos(ar.rapat3WaPmpImages, 'Capture WA PMP belum diunggah', 500);
  children.push(
    numberedPara('-', '(bisa berupa Screenshoot, jika online)', {
      indentLeft: 1060,
      keepNext: true,
    })
  );
  await appendPhotos(ar.rapat3ZoomAbsensiImages, 'Screenshot Rapat 3 online belum diunggah', 380);

  children.push(para('Notulen', { align: AlignmentType.CENTER, after: 80, keepNext: true }));
  children.push(para(ar.notulen3Tanggal, { indentLeft: 380, after: 70, keepNext: true }));
  children.push(numberedPara('1.', 'Agenda Rapat', { after: 40, keepNext: true }));
  ar.notulen3Agenda.forEach((item) => item.trim() && children.push(bulletPara(item, 0)));

  children.push(numberedPara('2.', 'Pembahasan Utama', { after: 40, keepNext: true }));
  ar.notulen3PembahasanIntro.forEach((item) => item.trim() && children.push(bulletPara(item, 0)));
  children.push(bulletPara('Pengelola Plataran Sehat:', 0));
  ar.notulen3PembahasanPlataran.forEach((item) => item.trim() && children.push(bulletPara(item, 1)));
  if (ar.notulen3PembahasanAkhir.trim()) {
    children.push(bulletPara(ar.notulen3PembahasanAkhir, 0));
  }

  children.push(numberedPara('3.', 'Keputusan Rapat', { after: 40, keepNext: true }));
  ar.notulen3Keputusan.forEach((item) => item.trim() && children.push(bulletPara(item, 0)));

  children.push(numberedPara('4.', 'Tindak Lanjut', { after: 40, keepNext: true }));
  ar.notulen3TindakLanjut.forEach((item) => item.trim() && children.push(bulletPara(item, 0)));

  children.push(numberedPara('5.', 'Penutup', { after: 40, keepNext: true }));
  if (ar.notulen3Penutup.trim()) {
    children.push(para(ar.notulen3Penutup, { indentLeft: 720, after: 120 }));
  }

  // Dokumentasi a - e
  children.push(
    numberedPara('a.', 'Foto ruangan/ kelas pelatihan yang sesuai standar', {
      indentLeft: 360,
      keepNext: true,
    })
  );
  await appendPhotos(ar.fotoRuangKelasImages, 'Foto ruangan kelas belum diunggah', 420);

  children.push(
    numberedPara('b.', 'Foto/ Dokumentasi peserta sedang mengerjakan pre test', {
      indentLeft: 360,
      keepNext: true,
    })
  );
  await appendPhotos(ar.fotoPreTestImages, 'Foto pre test belum diunggah', 420);

  // c. Grid 2 kolom
  children.push(new Paragraph({ children: [new PageBreak()] }));
  children.push(
    numberedPara(
      'c.',
      'Foto/ Screenshoot saat semua narasumber sedang membawakan materi dan melakukan sesi skill station',
      { keepNext: true }
    )
  );
  if (ar.fotoMateriSkillImages.length > 0) {
    const pairRows: TableRow[] = [];
    const colW = Math.floor(printableTwips / 2);
    for (let i = 0; i < ar.fotoMateriSkillImages.length; i += 2) {
      const p1 = ar.fotoMateriSkillImages[i];
      const p2 = ar.fotoMateriSkillImages[i + 1];
      const d1 = p1 ? await decodeImageForDocx(p1.dataUrl) : null;
      const d2 = p2 ? await decodeImageForDocx(p2.dataUrl) : null;
      pairRows.push(
        new TableRow({
          children: [d1, d2].map(
            (dec) =>
              new TableCell({
                width: { size: colW, type: WidthType.DXA },
                margins: { top: 40, bottom: 40, left: 40, right: 40 },
                children: [
                  new Paragraph({
                    alignment: AlignmentType.CENTER,
                    children: dec
                      ? [
                          new ImageRun({
                            data: dec.bytes,
                            type: dec.type,
                            transformation: fitSize(dec.width, dec.height, 265, 195),
                          }),
                        ]
                      : [],
                  }),
                ],
              })
          ),
        })
      );
    }
    children.push(
      new Table({
        width: { size: printableTwips, type: WidthType.DXA },
        layout: TableLayoutType.FIXED,
        borders: NO_BORDERS,
        rows: pairRows,
      })
    );
  } else {
    await appendPhotos([], 'Foto materi & skill station belum diunggah', 240);
  }

  // d. Absen
  children.push(new Paragraph({ children: [new PageBreak()] }));
  children.push(numberedPara('d.', 'Absen selama pelatihan :', { keepNext: true }));
  children.push(numberedPara('-', 'Absen peserta', { indentLeft: 1060, keepNext: true }));
  await appendPhotos(ar.absenPesertaImages, 'Scan absen peserta belum diunggah', 580);
  children.push(
    numberedPara('-', 'Absen Penyelenggara pelatihan (Panitia, PMP, PSI dan Narasumber)', {
      indentLeft: 1060,
      keepNext: true,
    })
  );
  await appendPhotos(ar.absenPenyelenggaraImages, 'Scan absen penyelenggara belum diunggah', 580);

  // Daftar Hadir Panitia
  children.push(new Paragraph({ children: [new PageBreak()] }));
  children.push(para(ar.panitiaJudul, { align: AlignmentType.CENTER, after: 40 }));
  children.push(para(ar.panitiaNamaPelatihan, { align: AlignmentType.CENTER, after: 40 }));
  children.push(para(ar.panitiaKerjasama, { align: AlignmentType.CENTER, after: 40 }));
  children.push(para(ar.panitiaTempatWaktu, { align: AlignmentType.CENTER, after: 200 }));

  const dateCount = Math.max(1, ar.panitiaTanggalCols.length);
  const wPNo = 500;
  const wPNama = 2400;
  const wPJab = 2300;
  const wPDate = Math.floor((printableTwips - wPNo - wPNama - wPJab) / dateCount);

  const panitiaHeader1 = new TableRow({
    tableHeader: true,
    children: [
      new TableCell({
        rowSpan: 2,
        width: { size: wPNo, type: WidthType.DXA },
        verticalAlign: VerticalAlign.CENTER,
        children: [para('No', { sizePt: 10.5, align: AlignmentType.CENTER, after: 0 })],
      }),
      new TableCell({
        rowSpan: 2,
        width: { size: wPNama, type: WidthType.DXA },
        verticalAlign: VerticalAlign.CENTER,
        children: [para('Nama', { sizePt: 10.5, align: AlignmentType.CENTER, after: 0 })],
      }),
      new TableCell({
        rowSpan: 2,
        width: { size: wPJab, type: WidthType.DXA },
        verticalAlign: VerticalAlign.CENTER,
        children: [para('Jabatan', { sizePt: 10.5, align: AlignmentType.CENTER, after: 0 })],
      }),
      new TableCell({
        columnSpan: dateCount,
        width: { size: wPDate * dateCount, type: WidthType.DXA },
        verticalAlign: VerticalAlign.CENTER,
        children: [para('Tanggal', { sizePt: 10.5, align: AlignmentType.CENTER, after: 0 })],
      }),
    ],
  });

  const panitiaHeader2 = new TableRow({
    tableHeader: true,
    children: ar.panitiaTanggalCols.map(
      (tgl) =>
        new TableCell({
          width: { size: wPDate, type: WidthType.DXA },
          verticalAlign: VerticalAlign.CENTER,
          children: [para(tgl, { sizePt: 10, align: AlignmentType.CENTER, after: 0 })],
        })
    ),
  });

  const panitiaBodyRows = ar.panitiaRows.map(
    (r, idx) =>
      new TableRow({
        children: [
          new TableCell({
            width: { size: wPNo, type: WidthType.DXA },
            verticalAlign: VerticalAlign.CENTER,
            children: [para(String(idx + 1), { sizePt: 10.5, align: AlignmentType.CENTER, after: 0 })],
          }),
          new TableCell({
            width: { size: wPNama, type: WidthType.DXA },
            verticalAlign: VerticalAlign.CENTER,
            children: [para(r.nama, { sizePt: 10.5, align: AlignmentType.LEFT, after: 0 })],
          }),
          new TableCell({
            width: { size: wPJab, type: WidthType.DXA },
            verticalAlign: VerticalAlign.CENTER,
            children: [para(r.jabatan, { sizePt: 10.5, align: AlignmentType.CENTER, after: 0 })],
          }),
          ...ar.panitiaTanggalCols.map(
            (_, ci) =>
              new TableCell({
                width: { size: wPDate, type: WidthType.DXA },
                verticalAlign: VerticalAlign.CENTER,
                children: [
                  para(r.kehadiran[ci] ?? 'Hadir', {
                    sizePt: 10,
                    align: AlignmentType.CENTER,
                    after: 0,
                  }),
                ],
              })
          ),
        ],
      })
  );

  children.push(
    new Table({
      width: { size: printableTwips, type: WidthType.DXA },
      layout: TableLayoutType.FIXED,
      borders: BLACK_BORDERS,
      rows: [panitiaHeader1, panitiaHeader2, ...panitiaBodyRows],
    })
  );

  children.push(
    para(ar.panitiaManagerLabel, { align: AlignmentType.CENTER, before: 320, after: 680 })
  );
  children.push(para(ar.panitiaManagerNama, { align: AlignmentType.CENTER, after: 20 }));
  children.push(para(ar.panitiaManagerNirp, { align: AlignmentType.CENTER, after: 0 }));

  // e. Foto post test
  children.push(new Paragraph({ children: [new PageBreak()] }));
  children.push(numberedPara('e.', 'Foto/ Dokumentasi post test', { keepNext: true }));
  await appendPhotos(ar.fotoPostTestImages, 'Foto/dokumentasi post test belum diunggah', 540);

  // f. Nilai pre dan post test
  children.push(new Paragraph({ children: [new PageBreak()] }));
  children.push(
    numberedPara('f.', 'Nilai pre dan post test peserta (Minta di PSI LPKBN)', {
      after: 120,
      keepNext: true,
    })
  );

  const wSNo = 560;
  const wSNama = 3400;
  const wSPre = 1350;
  const wSPost = 1350;
  const wSAkhir = 1200;
  const wSStat = printableTwips - wSNo - wSNama - wSPre - wSPost - wSAkhir;

  const scoreHeader = new TableRow({
    tableHeader: true,
    children: [
      ['No', wSNo],
      ['Nama', wSNama],
      ['Nilai Pre Test', wSPre],
      ['Nilai Post Test', wSPost],
      ['Nilai Akhir', wSAkhir],
      ['Status Kelulusan', wSStat],
    ].map(
      ([lbl, w]) =>
        new TableCell({
          width: { size: Number(w), type: WidthType.DXA },
          verticalAlign: VerticalAlign.CENTER,
          children: [para(String(lbl), { sizePt: 10.5, align: AlignmentType.CENTER, after: 0 })],
        })
    ),
  });

  const scoreBodyRows = ar.nilaiPesertaRows.map(
    (r, idx) =>
      new TableRow({
        children: [
          [String(idx + 1), wSNo],
          [r.nama, wSNama],
          [r.nilaiPreTest, wSPre],
          [r.nilaiPostTest, wSPost],
          [r.nilaiAkhir, wSAkhir],
          [r.statusKelulusan, wSStat],
        ].map(
          ([val, w]) =>
            new TableCell({
              width: { size: Number(w), type: WidthType.DXA },
              verticalAlign: VerticalAlign.CENTER,
              margins: { top: 45, bottom: 45, left: 60, right: 60 },
              children: [para(String(val), { sizePt: 10.5, align: AlignmentType.CENTER, after: 0 })],
            })
        ),
      })
  );

  children.push(
    new Table({
      width: { size: printableTwips, type: WidthType.DXA },
      layout: TableLayoutType.FIXED,
      borders: BLACK_BORDERS,
      rows: [scoreHeader, ...scoreBodyRows],
    })
  );

  // g. Survei evaluasi
  children.push(new Paragraph({ children: [new PageBreak()] }));
  children.push(
    numberedPara(
      'g.',
      `Data isian survei evaluasi peserta di Plataran Sehat (export dari ${
        ar.surveyLink || 'https://evaluasilms.kemkes.go.id/'
      }) - (Minta di PSI LPKBN)`,
      { keepNext: true }
    )
  );
  if (ar.surveyImages.length > 0) {
    await appendPhotos(ar.surveyImages, '', 540);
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
              top: mmToTwip(marginYmm),
              right: mmToTwip(marginXmm),
              bottom: mmToTwip(marginYmm),
              left: mmToTwip(marginXmm),
            },
          },
        },
        children,
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  const exportTitle =
    [ar.coverBaris2, ar.coverAngkatan].filter(Boolean).join('_') || 'Laporan_Arsip_KKMN';
  a.download = `${sanitizeFileName(exportTitle)}.docx`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
