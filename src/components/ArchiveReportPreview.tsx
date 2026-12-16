import React, { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { ArchiveReportData, ArchiveScoreRow, ReportPhoto } from '../types/report';
import { PaperSpec } from '../utils/paperSizes';

interface ArchiveReportPreviewProps {
  data: ArchiveReportData;
  paper: PaperSpec;
  onPageCountChange?: (totalPages: number) => void;
}

const ITALIC_TERMS = [
  'KEWASPADAAN KEGAWATDARURATAN MATERNAL DAN NEONATAL (KKMN)',
  'Kewaspadaan Kegawatdaruratan Maternal dan Neonatal',
  'Basic Trauma Cardiac Life Support',
  'BASIC TRAUMA CARDIAC LIFE SUPPORT (BTCLS)',
  '(Minta di PSI LPKBN)',
];

function renderWithItalicTerms(text: string): React.ReactNode {
  for (const term of ITALIC_TERMS) {
    const idx = text.indexOf(term);
    if (idx !== -1) {
      return (
        <>
          {renderWithItalicTerms(text.slice(0, idx))}
          <em>{term}</em>
          {renderWithItalicTerms(text.slice(idx + term.length))}
        </>
      );
    }
  }
  return text;
}

type ArchiveBlock =
  | { id: string; pageBreakBefore?: boolean; keepWithNext?: boolean; kind: 'kata-pengantar' }
  | {
      id: string;
      pageBreakBefore?: boolean;
      keepWithNext?: boolean;
      kind: 'bab-head';
      bab: string;
      title: string;
    }
  | {
      id: string;
      pageBreakBefore?: boolean;
      keepWithNext?: boolean;
      kind: 'sub-head';
      text: string;
    }
  | {
      id: string;
      pageBreakBefore?: boolean;
      keepWithNext?: boolean;
      kind: 'para';
      text: string;
      indent?: boolean;
      marginLeft?: number;
    }
  | {
      id: string;
      pageBreakBefore?: boolean;
      keepWithNext?: boolean;
      kind: 'ol-item';
      num: number;
      text: string;
      marginLeft?: number;
    }
  | { id: string; pageBreakBefore?: boolean; keepWithNext?: boolean; kind: 'bab2-waktu' }
  | {
      id: string;
      pageBreakBefore?: boolean;
      keepWithNext?: boolean;
      kind: 'lampiran-item-head';
      prefix: string;
      title: string;
      indent?: number;
    }
  | {
      id: string;
      pageBreakBefore?: boolean;
      keepWithNext?: boolean;
      kind: 'link-line';
      prefixText?: string;
      url: string;
      indent?: number;
    }
  | {
      id: string;
      pageBreakBefore?: boolean;
      keepWithNext?: boolean;
      kind: 'meta-lines';
      lines: string[];
    }
  | {
      id: string;
      pageBreakBefore?: boolean;
      keepWithNext?: boolean;
      kind: 'image-single';
      photo: ReportPhoto;
      maxHeightPx: number;
    }
  | {
      id: string;
      pageBreakBefore?: boolean;
      keepWithNext?: boolean;
      kind: 'image-pair';
      photos: ReportPhoto[];
    }
  | {
      id: string;
      pageBreakBefore?: boolean;
      keepWithNext?: boolean;
      kind: 'empty-slot';
      hint: string;
    }
  | {
      id: string;
      pageBreakBefore?: boolean;
      keepWithNext?: boolean;
      kind: 'notulen-simple';
      tanggal: string;
      items: string[];
    }
  | { id: string; pageBreakBefore?: boolean; keepWithNext?: boolean; kind: 'notulen-3' }
  | { id: string; pageBreakBefore?: boolean; keepWithNext?: boolean; kind: 'panitia-section' }
  | {
      id: string;
      pageBreakBefore?: boolean;
      keepWithNext?: boolean;
      kind: 'score-row';
      no: number;
      row: ArchiveScoreRow;
    };

export const ArchiveReportPreview: React.FC<ArchiveReportPreviewProps> = ({
  data,
  paper,
  onPageCountChange,
}) => {
  const measureRef = useRef<HTMLDivElement | null>(null);

  const flowBlocks = useMemo<ArchiveBlock[]>(() => {
    const blocks: ArchiveBlock[] = [];
    const pushAttachmentImages = (
      baseId: string,
      photos: ReportPhoto[],
      slotHint: string,
      maxHeightPx = 620
    ) => {
      if (photos.length > 0) {
        photos.forEach((ph, idx) => {
          blocks.push({
            id: `${baseId}-img-${ph.id}-${idx}`,
            kind: 'image-single',
            photo: ph,
            maxHeightPx,
          });
        });
      } else if (data.tampilkanSlotKosong) {
        blocks.push({
          id: `${baseId}-empty`,
          kind: 'empty-slot',
          hint: slotHint,
        });
      }
    };

    // Page 2: Kata Pengantar
    blocks.push({ id: 'kp', pageBreakBefore: true, kind: 'kata-pengantar' });

    // Page 3: BAB I
    blocks.push({
      id: 'b1-head',
      pageBreakBefore: true,
      keepWithNext: true,
      kind: 'bab-head',
      bab: 'BAB I',
      title: 'PERSIAPAN PELATIHAN',
    });
    blocks.push({
      id: 'b1-a-sub',
      keepWithNext: true,
      kind: 'sub-head',
      text: 'A. PERSIAPAN ADMINISTRASI',
    });
    if (data.bab1AdminIntro.trim()) {
      blocks.push({
        id: 'b1-a-intro',
        kind: 'para',
        text: data.bab1AdminIntro,
        marginLeft: 26,
      });
    }
    data.bab1AdminList.forEach((txt, idx) => {
      if (txt.trim()) {
        blocks.push({
          id: `b1-a-li-${idx}`,
          kind: 'ol-item',
          num: idx + 1,
          text: txt,
          marginLeft: 26,
        });
      }
    });
    blocks.push({
      id: 'b1-b-sub',
      keepWithNext: true,
      kind: 'sub-head',
      text: 'B. PERSIAPAN TEKNIS',
    });
    if (data.bab1TeknisIntro.trim()) {
      blocks.push({
        id: 'b1-b-intro',
        kind: 'para',
        text: data.bab1TeknisIntro,
        marginLeft: 26,
      });
    }
    data.bab1TeknisList.forEach((txt, idx) => {
      if (txt.trim()) {
        blocks.push({
          id: `b1-b-li-${idx}`,
          kind: 'ol-item',
          num: idx + 1,
          text: txt,
          marginLeft: 26,
        });
      }
    });

    // Page 4: BAB II
    blocks.push({
      id: 'b2-head',
      pageBreakBefore: true,
      keepWithNext: true,
      kind: 'bab-head',
      bab: 'BAB II',
      title: 'PELAKSANAAN PELATIHAN',
    });
    blocks.push({ id: 'b2-a-sub', keepWithNext: true, kind: 'sub-head', text: 'A. PESERTA' });
    if (data.bab2PesertaText.trim()) {
      blocks.push({ id: 'b2-a-p', kind: 'para', text: data.bab2PesertaText, marginLeft: 26 });
    }
    blocks.push({
      id: 'b2-b-sub',
      keepWithNext: true,
      kind: 'sub-head',
      text: 'B. PENGAJAR/ FASILITATOR',
    });
    if (data.bab2FasilitatorIntro.trim()) {
      blocks.push({
        id: 'b2-b-intro',
        kind: 'para',
        text: data.bab2FasilitatorIntro,
        marginLeft: 26,
      });
    }
    data.bab2FasilitatorList.forEach((txt, idx) => {
      if (txt.trim()) {
        blocks.push({
          id: `b2-b-li-${idx}`,
          kind: 'ol-item',
          num: idx + 1,
          text: txt,
          marginLeft: 26,
        });
      }
    });
    blocks.push({
      id: 'b2-c-sub',
      keepWithNext: true,
      kind: 'sub-head',
      text: 'C. WAKTU DAN TEMPAT KEGIATAN',
    });
    blocks.push({ id: 'b2-c-grid', kind: 'bab2-waktu' });
    blocks.push({
      id: 'b2-d-sub',
      keepWithNext: true,
      kind: 'sub-head',
      text: 'D. METODE PELATIHAN',
    });
    if (data.bab2MetodeText.trim()) {
      blocks.push({ id: 'b2-d-p', kind: 'para', text: data.bab2MetodeText, marginLeft: 26 });
    }
    blocks.push({ id: 'b2-e-sub', keepWithNext: true, kind: 'sub-head', text: 'E. PEMBIAYAAN' });
    if (data.bab2PembiayaanText.trim()) {
      blocks.push({ id: 'b2-e-p', kind: 'para', text: data.bab2PembiayaanText, marginLeft: 26 });
    }

    // Page 5: BAB III
    blocks.push({
      id: 'b3-head',
      pageBreakBefore: true,
      keepWithNext: true,
      kind: 'bab-head',
      bab: 'BAB III',
      title: 'EVALUASI PELATIHAN',
    });
    blocks.push({
      id: 'b3-a-sub',
      keepWithNext: true,
      kind: 'sub-head',
      text: 'A. EVALUASI PESERTA',
    });
    if (data.bab3EvaluasiParagraf1.trim()) {
      blocks.push({
        id: 'b3-p1',
        kind: 'para',
        text: data.bab3EvaluasiParagraf1,
        marginLeft: 26,
      });
    }
    if (data.bab3EvaluasiParagraf2.trim()) {
      blocks.push({
        id: 'b3-p2',
        kind: 'para',
        text: data.bab3EvaluasiParagraf2,
        marginLeft: 26,
      });
    }

    // Page 6+: BAB IV LAMPIRAN - LAMPIRAN
    blocks.push({
      id: 'b4-head',
      pageBreakBefore: true,
      keepWithNext: true,
      kind: 'bab-head',
      bab: 'BAB IV',
      title: 'LAMPIRAN - LAMPIRAN',
    });
    blocks.push({
      id: 'b4-a-sub',
      keepWithNext: true,
      kind: 'sub-head',
      text: data.lampiranAHeading,
    });

    // a. MoU
    blocks.push({
      id: 'l-mou-h',
      keepWithNext: true,
      kind: 'lampiran-item-head',
      prefix: 'a.',
      title: 'Dokumen Perjanjian Kerjasama/ MoU :',
      indent: 24,
    });
    if (data.mouLink.trim()) {
      blocks.push({ id: 'l-mou-url', kind: 'link-line', url: data.mouLink });
    }
    pushAttachmentImages('l-mou', data.mouImages, 'Lampirkan gambar / scan Dokumen MoU', 560);

    // b. Surat Permohonan
    blocks.push({
      id: 'l-perm-h',
      keepWithNext: true,
      kind: 'lampiran-item-head',
      prefix: 'b.',
      title: 'Surat Permohonan pelaksanaan kegiatan',
      indent: 24,
    });
    pushAttachmentImages(
      'l-perm',
      data.suratPermohonanImages,
      'Lampirkan scan Surat Permohonan pelaksanaan kegiatan',
      680
    );

    // c. Surat Tugas LPKBN
    blocks.push({
      id: 'l-st-h',
      keepWithNext: true,
      kind: 'lampiran-item-head',
      prefix: 'c.',
      title: 'Surat Tugas LPKBN',
      indent: 24,
    });
    pushAttachmentImages('l-st', data.suratTugasLpkbnImages, 'Lampirkan scan Surat Tugas LPKBN', 680);

    // Rapat Persiapan 1
    blocks.push({
      id: 'r1-und-h',
      keepWithNext: true,
      kind: 'lampiran-item-head',
      prefix: '-',
      title: 'Undangan Rapat',
      indent: 52,
    });
    if (data.rapat1UndanganZoomUrl.trim()) {
      blocks.push({
        id: 'r1-zoom',
        kind: 'link-line',
        prefixText: 'Bergabung ke Rapat Zoom',
        url: data.rapat1UndanganZoomUrl,
      });
    }
    const r1Meta: string[] = [];
    if (data.rapat1MeetingId.trim()) r1Meta.push(`ID Rapat: ${data.rapat1MeetingId}`);
    if (data.rapat1Passcode.trim()) r1Meta.push(`Kode Sandi: ${data.rapat1Passcode}`);
    if (r1Meta.length > 0) {
      blocks.push({ id: 'r1-meta', kind: 'meta-lines', lines: r1Meta });
    }
    pushAttachmentImages(
      'r1-und',
      data.rapat1UndanganImages,
      'Lampirkan capture undangan Rapat Persiapan 1',
      520
    );

    blocks.push({
      id: 'r1-abs-h',
      keepWithNext: true,
      kind: 'lampiran-item-head',
      prefix: '-',
      title: 'Absensi',
      indent: 52,
    });
    pushAttachmentImages(
      'r1-abs',
      data.rapat1AbsensiImages,
      'Lampirkan screenshot absensi Zoom Rapat 1',
      380
    );
    blocks.push({
      id: 'r1-notulen',
      kind: 'notulen-simple',
      tanggal: data.notulen1Tanggal,
      items: data.notulen1Items,
    });

    // d. Surat narasumber
    blocks.push({
      id: 'l-narsum-h',
      keepWithNext: true,
      kind: 'lampiran-item-head',
      prefix: 'd.',
      title: 'Surat permohonan menjadi narasumber',
      indent: 24,
    });
    pushAttachmentImages(
      'l-narsum',
      data.suratNarasumberImages,
      'Lampirkan scan surat permohonan menjadi narasumber',
      600
    );

    // e. Kerangka Acuan Kegiatan
    blocks.push({
      id: 'l-kak-h',
      keepWithNext: true,
      kind: 'lampiran-item-head',
      prefix: 'e.',
      title: 'Kerangka Acuan Kegiatan:',
      indent: 24,
    });
    blocks.push({
      id: 'l-kak-link',
      kind: 'link-line',
      prefixText: 'link gdrive :',
      url: data.kakLink.trim(),
      indent: 50,
    });
    if (data.kakImages.length > 0) {
      pushAttachmentImages('l-kak', data.kakImages, '', 620);
    }

    // f. WA bahan ajar
    blocks.push({
      id: 'l-wa-h',
      keepWithNext: true,
      kind: 'lampiran-item-head',
      prefix: 'f.',
      title:
        'Bukti Screenshoot/ Capture WA di grup utk meminta bahan ajar materi, soal pre dan post test ke narasumber',
      indent: 24,
    });
    pushAttachmentImages(
      'l-wa',
      data.captureWaBahanAjarImages,
      'Lampirkan screenshot WA grup permintaan bahan ajar & soal pre/post test',
      600
    );

    // g. Surat Keterangan Registrasi
    blocks.push({
      id: 'l-reg-h',
      keepWithNext: true,
      kind: 'lampiran-item-head',
      prefix: 'g.',
      title: 'SURAT KETERANGAN REGISTRASI PELATIHAN',
      indent: 24,
    });
    pushAttachmentImages(
      'l-reg',
      data.suratRegistrasiImages,
      'Lampirkan scan Surat Keterangan Registrasi Pelatihan (Kemenkes)',
      640
    );

    // h. Capture Plataran Sehat
    blocks.push({
      id: 'l-lms-h',
      keepWithNext: true,
      kind: 'lampiran-item-head',
      prefix: 'h.',
      title:
        'Screenshoot/ Capture tampilan pelatihan yang telah terbit di Plataran sehat/ LMS (Minta di PSI LPKBN)',
      indent: 24,
    });
    pushAttachmentImages(
      'l-lms',
      data.capturePlataranTerbitImages,
      'Lampirkan screenshot tampilan pelatihan KKMN di Plataran Sehat / LMS',
      580
    );

    // Rapat Persiapan 2
    blocks.push({
      id: 'r2-dok-h',
      keepWithNext: true,
      kind: 'lampiran-item-head',
      prefix: '-',
      title: 'Dokumentasi Rapat Persiapan 2',
      indent: 52,
    });
    blocks.push({
      id: 'r2-und-h',
      keepWithNext: true,
      kind: 'lampiran-item-head',
      prefix: '-',
      title: 'Undangan Rapat',
      indent: 52,
    });
    pushAttachmentImages(
      'r2-und',
      data.rapat2UndanganImages,
      'Lampirkan screenshot undangan Rapat Persiapan 2',
      520
    );
    blocks.push({
      id: 'r2-abs-h',
      keepWithNext: true,
      kind: 'lampiran-item-head',
      prefix: '-',
      title: 'Absensi',
      indent: 52,
    });
    pushAttachmentImages(
      'r2-abs',
      data.rapat2AbsensiImages,
      'Lampirkan screenshot absensi Rapat Persiapan 2',
      380
    );
    blocks.push({
      id: 'r2-notulen',
      kind: 'notulen-simple',
      tanggal: data.notulen2Tanggal,
      items: data.notulen2Items,
    });

    // Rapat Persiapan 3
    blocks.push({
      id: 'r3-und-h',
      keepWithNext: true,
      kind: 'lampiran-item-head',
      prefix: '-',
      title: 'Surat Rapat Persiapan 3 berupa : Undangan Rapat',
      indent: 52,
    });
    pushAttachmentImages(
      'r3-und',
      data.rapat3UndanganImages,
      'Lampirkan screenshot undangan Rapat Persiapan 3',
      600
    );
    blocks.push({
      id: 'r3-wa-h',
      keepWithNext: true,
      kind: 'lampiran-item-head',
      prefix: '-',
      title:
        'Bukti screenshoot/ capture WA di grup atau foto PMP yang sementara mengingatkan narasumber utk penyampaian materi sesuai dengan jadwal',
      indent: 52,
    });
    pushAttachmentImages(
      'r3-wa',
      data.rapat3WaPmpImages,
      'Lampirkan screenshot WA PMP mengingatkan narasumber',
      580
    );
    blocks.push({
      id: 'r3-zm-h',
      keepWithNext: true,
      kind: 'lampiran-item-head',
      prefix: '-',
      title: '(bisa berupa Screenshoot, jika online)',
      indent: 52,
    });
    pushAttachmentImages(
      'r3-zm',
      data.rapat3ZoomAbsensiImages,
      'Lampirkan screenshot Rapat Persiapan 3 (online)',
      420
    );
    blocks.push({ id: 'r3-notulen', kind: 'notulen-3' });

    // Dokumentasi & Evaluasi a - g
    blocks.push({
      id: 'doc-a-h',
      keepWithNext: true,
      kind: 'lampiran-item-head',
      prefix: 'a.',
      title: 'Foto ruangan/ kelas pelatihan yang sesuai standar',
      indent: 0,
    });
    pushAttachmentImages(
      'doc-a',
      data.fotoRuangKelasImages,
      'Lampirkan foto ruangan / kelas pelatihan standar',
      460
    );

    blocks.push({
      id: 'doc-b-h',
      keepWithNext: true,
      kind: 'lampiran-item-head',
      prefix: 'b.',
      title: 'Foto/ Dokumentasi peserta sedang mengerjakan pre test',
      indent: 0,
    });
    pushAttachmentImages(
      'doc-b',
      data.fotoPreTestImages,
      'Lampirkan foto/screenshot peserta mengerjakan pre test',
      460
    );

    // c. Foto materi & skill station (grid 2 kolom)
    blocks.push({
      id: 'doc-c-h',
      pageBreakBefore: true,
      keepWithNext: true,
      kind: 'lampiran-item-head',
      prefix: 'c.',
      title:
        'Foto/ Screenshoot saat semua narasumber sedang membawakan materi dan melakukan sesi skill station',
      indent: 24,
    });
    if (data.fotoMateriSkillImages.length > 0) {
      for (let i = 0; i < data.fotoMateriSkillImages.length; i += 2) {
        blocks.push({
          id: `doc-c-pair-${i}`,
          kind: 'image-pair',
          photos: data.fotoMateriSkillImages.slice(i, i + 2),
        });
      }
    } else if (data.tampilkanSlotKosong) {
      blocks.push({
        id: 'doc-c-empty',
        kind: 'empty-slot',
        hint: 'Lampirkan foto/screenshot materi & sesi skill station (tampil grid 2 kolom per baris)',
      });
    }

    // d. Absen selama pelatihan
    blocks.push({
      id: 'doc-d-h',
      pageBreakBefore: true,
      keepWithNext: true,
      kind: 'lampiran-item-head',
      prefix: 'd.',
      title: 'Absen selama pelatihan :',
      indent: 24,
    });
    blocks.push({
      id: 'doc-d1-h',
      keepWithNext: true,
      kind: 'lampiran-item-head',
      prefix: '-',
      title: 'Absen peserta',
      indent: 52,
    });
    pushAttachmentImages(
      'doc-d1',
      data.absenPesertaImages,
      'Lampirkan scan daftar hadir peserta',
      680
    );
    blocks.push({
      id: 'doc-d2-h',
      keepWithNext: true,
      kind: 'lampiran-item-head',
      prefix: '-',
      title: 'Absen Penyelenggara pelatihan (Panitia, PMP, PSI dan Narasumber)',
      indent: 52,
    });
    pushAttachmentImages(
      'doc-d2',
      data.absenPenyelenggaraImages,
      'Lampirkan scan absensi penyelenggara pelatihan',
      680
    );

    // Tabel Daftar Hadir Panitia (halaman tersendiri seperti hal 31)
    blocks.push({
      id: 'panitia-sec',
      pageBreakBefore: true,
      kind: 'panitia-section',
    });

    // e. Foto post test (halaman tersendiri seperti hal 32)
    blocks.push({
      id: 'doc-e-h',
      pageBreakBefore: true,
      keepWithNext: true,
      kind: 'lampiran-item-head',
      prefix: 'e.',
      title: 'Foto/ Dokumentasi post test',
      indent: 24,
    });
    pushAttachmentImages(
      'doc-e',
      data.fotoPostTestImages,
      'Lampirkan foto/dokumentasi post test peserta',
      620
    );

    // f. Nilai pre & post test (halaman tersendiri seperti hal 33)
    blocks.push({
      id: 'doc-f-h',
      pageBreakBefore: true,
      keepWithNext: true,
      kind: 'lampiran-item-head',
      prefix: 'f.',
      title: 'Nilai pre dan post test peserta (Minta di PSI LPKBN)',
      indent: 24,
    });
    data.nilaiPesertaRows.forEach((row, idx) => {
      blocks.push({
        id: `score-${row.id}`,
        kind: 'score-row',
        no: idx + 1,
        row,
      });
    });

    // g. Survei evaluasi (halaman akhir seperti hal 34)
    blocks.push({
      id: 'doc-g-h',
      pageBreakBefore: true,
      keepWithNext: true,
      kind: 'lampiran-item-head',
      prefix: 'g.',
      title: `Data isian survei evaluasi peserta di Plataran Sehat (export dari ${
        data.surveyLink || 'https://evaluasilms.kemkes.go.id/'
      }) - (Minta di PSI LPKBN)`,
      indent: 24,
    });
    if (data.surveyImages.length > 0) {
      pushAttachmentImages('doc-g', data.surveyImages, '', 640);
    }

    return blocks;
  }, [data]);

  const [pages, setPages] = useState<ArchiveBlock[][]>(() => [flowBlocks]);
  const [measureTick, setMeasureTick] = useState(0);

  useLayoutEffect(() => {
    const host = measureRef.current;
    if (!host) return;

    const nodes = Array.from(host.children) as HTMLElement[];
    const heights: number[] = [];
    nodes.forEach((el) => {
      const style = window.getComputedStyle(el);
      const mt = parseFloat(style.marginTop) || 0;
      const mb = parseFloat(style.marginBottom) || 0;
      heights.push(el.getBoundingClientRect().height + mt + mb);
    });

    // Padding vertical pada .ar-sheet adalah 56px atas + 56px bawah = 112px
    const maxBodyHeight = Math.max(400, paper.heightPx - 114);
    const result: ArchiveBlock[][] = [];
    let current: ArchiveBlock[] = [];
    let usedHeight = 0;

    const pushCurrentPage = () => {
      if (current.length > 0) {
        result.push(current);
        current = [];
        usedHeight = 0;
      }
    };

    for (let i = 0; i < flowBlocks.length; i++) {
      const blk = flowBlocks[i];
      const h = heights[i] ?? 24;

      if (blk.pageBreakBefore && current.length > 0) {
        pushCurrentPage();
      }

      const prevIsScore = current.length > 0 && current[current.length - 1].kind === 'score-row';
      const needsScoreHeader = blk.kind === 'score-row' && !prevIsScore;
      const extraHead = needsScoreHeader ? 42 : 0;

      // Jaga agar heading tidak yatim di bawah halaman jika blok berikutnya ikut muat
      const nextH = blk.keepWithNext && i + 1 < flowBlocks.length ? heights[i + 1] ?? 0 : 0;
      const neededWithNext = h + extraHead + (blk.keepWithNext ? Math.min(nextH, 160) : 0);

      if (current.length > 0 && usedHeight + neededWithNext > maxBodyHeight) {
        pushCurrentPage();
      }

      const startsScoreAfterBreak =
        blk.kind === 'score-row' &&
        (current.length === 0 || current[current.length - 1].kind !== 'score-row');
      current.push(blk);
      usedHeight += h + (startsScoreAfterBreak ? 42 : 0);
    }
    pushCurrentPage();

    setPages(result);
  }, [flowBlocks, paper.heightPx, paper.widthPx, measureTick]);

  const totalPages = 1 + pages.length;

  useLayoutEffect(() => {
    onPageCountChange?.(totalPages);
  }, [totalPages, onPageCountChange]);

  const renderBlockContent = (blk: ArchiveBlock) => {
    switch (blk.kind) {
      case 'kata-pengantar':
        return (
          <div key={blk.id} className="ar-kp-wrap">
            <h2 className="ar-center-title">KATA PENGANTAR</h2>
            {[
              data.kataPengantarParagraf1,
              data.kataPengantarParagraf2,
              data.kataPengantarParagraf3,
            ]
              .filter((p) => p.trim())
              .map((p, idx) => (
                <p key={idx} className="ar-p ar-p--indent">
                  {renderWithItalicTerms(p)}
                </p>
              ))}
            <div className="ar-kp-sign">
              <div className="ar-kp-sign-box">
                <p>{data.pengesahanTanggal}</p>
                <div className="ar-kp-sign-gap" />
                <p>{data.pengesahanNama}</p>
                <p>{data.pengesahanJabatan}</p>
              </div>
            </div>
          </div>
        );

      case 'bab-head':
        return (
          <div key={blk.id} className="ar-bab-head">
            <p className="ar-bab-num">{blk.bab}</p>
            <p className="ar-bab-title">{blk.title}</p>
          </div>
        );

      case 'sub-head':
        return (
          <p key={blk.id} className="ar-sub-head">
            {blk.text}
          </p>
        );

      case 'para':
        return (
          <p
            key={blk.id}
            className={`ar-p${blk.indent ? ' ar-p--indent' : ''}`}
            style={blk.marginLeft ? { marginLeft: blk.marginLeft } : undefined}
          >
            {renderWithItalicTerms(blk.text)}
          </p>
        );

      case 'ol-item':
        return (
          <div
            key={blk.id}
            className="ar-ol-row"
            style={blk.marginLeft ? { marginLeft: blk.marginLeft } : undefined}
          >
            <span className="ar-ol-num">{blk.num}.</span>
            <span className="ar-ol-text">{renderWithItalicTerms(blk.text)}</span>
          </div>
        );

      case 'bab2-waktu':
        return (
          <div key={blk.id} className="ar-waktu-list">
            <div className="ar-waktu-row">
              <span className="ar-waktu-num">1.</span>
              <span className="ar-waktu-lbl">Hari Kegiatan</span>
              <span className="ar-waktu-colon">:</span>
              <span className="ar-waktu-val">{data.bab2HariKegiatan}</span>
            </div>
            <div className="ar-waktu-row">
              <span className="ar-waktu-num">2.</span>
              <span className="ar-waktu-lbl">Tanggal Kegiatan</span>
              <span className="ar-waktu-colon">:</span>
              <div className="ar-waktu-val">
                <div>{data.bab2TanggalDaring}</div>
                <div>{data.bab2TanggalLuring}</div>
              </div>
            </div>
            <div className="ar-waktu-row">
              <span className="ar-waktu-num">3.</span>
              <span className="ar-waktu-lbl">Tempat Pelaksanaan</span>
              <span className="ar-waktu-colon">:</span>
              <span className="ar-waktu-val">{data.bab2TempatPelaksanaan}</span>
            </div>
          </div>
        );

      case 'lampiran-item-head':
        return (
          <div
            key={blk.id}
            className="ar-ol-row ar-lampiran-head"
            style={blk.indent ? { marginLeft: blk.indent } : undefined}
          >
            <span className="ar-ol-num">{blk.prefix}</span>
            <span className="ar-ol-text">{renderWithItalicTerms(blk.title)}</span>
          </div>
        );

      case 'link-line':
        return (
          <div
            key={blk.id}
            className="ar-link-wrap"
            style={blk.indent ? { marginLeft: blk.indent } : undefined}
          >
            {blk.prefixText && <div className="ar-link-prefix">{blk.prefixText}</div>}
            {blk.url && (
              <div className="ar-link-url">
                <a href={blk.url} target="_blank" rel="noreferrer">
                  {blk.url}
                </a>
              </div>
            )}
          </div>
        );

      case 'meta-lines':
        return (
          <div key={blk.id} className="ar-meta-lines">
            {blk.lines.map((line, idx) => (
              <div key={idx}>{line}</div>
            ))}
          </div>
        );

      case 'image-single':
        return (
          <div key={blk.id} className="ar-img-box">
            <img
              src={blk.photo.dataUrl}
              alt={blk.photo.caption || 'Lampiran dokumen'}
              style={{ maxHeight: blk.maxHeightPx }}
            />
          </div>
        );

      case 'image-pair':
        return (
          <div key={blk.id} className="ar-img-pair">
            {blk.photos.map((ph, idx) => (
              <div key={ph.id} className="ar-img-pair-cell">
                <img src={ph.dataUrl} alt={ph.caption || `Dokumentasi ${idx + 1}`} />
              </div>
            ))}
          </div>
        );

      case 'empty-slot':
        return (
          <div key={blk.id} className="ar-empty-slot">
            {blk.hint}
          </div>
        );

      case 'notulen-simple':
        return (
          <div key={blk.id} className="ar-notulen-wrap">
            <div className="ar-notulen-title">Notulen</div>
            <div className="ar-notulen-date">{blk.tanggal}</div>
            <div className="ar-notulen-list">
              {blk.items.map((item, idx) => (
                <div key={idx} className="ar-ol-row ar-ol-row--tight">
                  <span className="ar-ol-num">{idx + 1}.</span>
                  <span className="ar-ol-text">{item}</span>
                </div>
              ))}
            </div>
          </div>
        );

      case 'notulen-3':
        return (
          <div key={blk.id} className="ar-notulen-wrap">
            <div className="ar-notulen-title">Notulen</div>
            <div className="ar-notulen-date">{data.notulen3Tanggal}</div>

            <div className="ar-ol-row ar-notulen3-sec">
              <span className="ar-ol-num">1.</span>
              <div className="ar-ol-text">
                <div>Agenda Rapat</div>
                <ul className="ar-ul">
                  {data.notulen3Agenda.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="ar-ol-row ar-notulen3-sec">
              <span className="ar-ol-num">2.</span>
              <div className="ar-ol-text">
                <div>Pembahasan Utama</div>
                <ul className="ar-ul">
                  {data.notulen3PembahasanIntro.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                  <li>
                    Pengelola Plataran Sehat:
                    <ul className="ar-ul ar-ul--nested">
                      {data.notulen3PembahasanPlataran.map((sub, si) => (
                        <li key={si}>{sub}</li>
                      ))}
                    </ul>
                  </li>
                  {data.notulen3PembahasanAkhir.trim() && (
                    <li>{data.notulen3PembahasanAkhir}</li>
                  )}
                </ul>
              </div>
            </div>

            <div className="ar-ol-row ar-notulen3-sec">
              <span className="ar-ol-num">3.</span>
              <div className="ar-ol-text">
                <div>Keputusan Rapat</div>
                <ul className="ar-ul">
                  {data.notulen3Keputusan.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="ar-ol-row ar-notulen3-sec">
              <span className="ar-ol-num">4.</span>
              <div className="ar-ol-text">
                <div>Tindak Lanjut</div>
                <ul className="ar-ul">
                  {data.notulen3TindakLanjut.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="ar-ol-row ar-notulen3-sec">
              <span className="ar-ol-num">5.</span>
              <div className="ar-ol-text">
                <div>Penutup</div>
                <p className="ar-p" style={{ marginTop: 2 }}>
                  {data.notulen3Penutup}
                </p>
              </div>
            </div>
          </div>
        );

      case 'panitia-section':
        return (
          <div key={blk.id} className="ar-panitia-wrap">
            <div className="ar-panitia-head">
              <div>{data.panitiaJudul}</div>
              <div>{data.panitiaNamaPelatihan}</div>
              <div>{data.panitiaKerjasama}</div>
              <div>{data.panitiaTempatWaktu}</div>
            </div>

            <table className="ar-table ar-table--panitia">
              <thead>
                <tr>
                  <th rowSpan={2} style={{ width: '5%' }}>
                    No
                  </th>
                  <th rowSpan={2} style={{ width: '25%' }}>
                    Nama
                  </th>
                  <th rowSpan={2} style={{ width: '25%' }}>
                    Jabatan
                  </th>
                  <th colSpan={data.panitiaTanggalCols.length || 1}>Tanggal</th>
                </tr>
                <tr>
                  {data.panitiaTanggalCols.map((tgl, ci) => (
                    <th key={ci}>{tgl}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {data.panitiaRows.map((r, idx) => (
                  <tr key={r.id}>
                    <td className="ar-td-center">{idx + 1}</td>
                    <td>{r.nama}</td>
                    <td className="ar-td-center">{r.jabatan}</td>
                    {data.panitiaTanggalCols.map((_, ci) => (
                      <td key={ci} className="ar-td-center">
                        {r.kehadiran[ci] ?? 'Hadir'}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="ar-panitia-sign">
              <div className="ar-panitia-sign-label">{data.panitiaManagerLabel}</div>
              <div className="ar-panitia-sign-gap" />
              <div>{data.panitiaManagerNama}</div>
              <div>{data.panitiaManagerNirp}</div>
            </div>
          </div>
        );

      case 'score-row':
        return null;
    }
  };

  const renderScoreTable = (rows: Array<{ no: number; row: ArchiveScoreRow }>, key: string) => (
    <table key={key} className="ar-table ar-table--scores">
      <thead>
        <tr>
          <th style={{ width: '6%' }}>No</th>
          <th style={{ width: '38%' }}>Nama</th>
          <th style={{ width: '14%' }}>Nilai Pre Test</th>
          <th style={{ width: '14%' }}>Nilai Post Test</th>
          <th style={{ width: '12%' }}>Nilai Akhir</th>
          <th style={{ width: '16%' }}>Status Kelulusan</th>
        </tr>
      </thead>
      <tbody>
        {rows.map(({ no, row }) => (
          <tr key={row.id}>
            <td className="ar-td-center">{no}</td>
            <td className="ar-td-center">{row.nama}</td>
            <td className="ar-td-center">{row.nilaiPreTest}</td>
            <td className="ar-td-center">{row.nilaiPostTest}</td>
            <td className="ar-td-center">{row.nilaiAkhir}</td>
            <td className="ar-td-center">{row.statusKelulusan}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );

  const renderPageNodes = (blks: ArchiveBlock[]) => {
    const out: React.ReactNode[] = [];
    let i = 0;
    while (i < blks.length) {
      if (blks[i].kind === 'score-row') {
        const grouped: Array<{ no: number; row: ArchiveScoreRow }> = [];
        const startId = blks[i].id;
        while (i < blks.length && blks[i].kind === 'score-row') {
          const sb = blks[i] as Extract<ArchiveBlock, { kind: 'score-row' }>;
          grouped.push({ no: sb.no, row: sb.row });
          i++;
        }
        out.push(renderScoreTable(grouped, `scores-${startId}`));
        continue;
      }
      out.push(renderBlockContent(blks[i]));
      i++;
    }
    return out;
  };

  return (
    <>
      {/* Hidden off-screen measure container matching exact .ar-sheet body width */}
      <div
        ref={measureRef}
        className="ar-measure-host"
        aria-hidden="true"
        onLoadCapture={() => setMeasureTick((t) => t + 1)}
        style={{ width: paper.widthPx - 120 }}
      >
        {flowBlocks.map((blk) =>
          blk.kind === 'score-row' ? (
            <table key={blk.id} className="ar-table ar-table--scores ar-table--measure">
              <tbody>
                <tr>
                  <td style={{ width: '6%' }}>{blk.no}</td>
                  <td style={{ width: '38%' }}>{blk.row.nama}</td>
                  <td style={{ width: '14%' }}>{blk.row.nilaiPreTest}</td>
                  <td style={{ width: '14%' }}>{blk.row.nilaiPostTest}</td>
                  <td style={{ width: '12%' }}>{blk.row.nilaiAkhir}</td>
                  <td style={{ width: '16%' }}>{blk.row.statusKelulusan}</td>
                </tr>
              </tbody>
            </table>
          ) : (
            renderBlockContent(blk)
          )
        )}
      </div>

      {/* Page 1: Cover */}
      <article
        className="a4-sheet a4-sheet--fixed ar-sheet ar-cover-sheet"
        style={{ width: paper.widthPx, minHeight: paper.heightPx, height: paper.heightPx }}
      >
        <div className="ar-cover-header">
          {(data.coverBaris1.trim() || data.coverBaris2.trim() || data.coverAngkatan.trim()) && (
            <div className="ar-cover-top">
              {data.coverBaris1.trim() && <p className="ar-cover-kicker">{data.coverBaris1}</p>}
              {data.coverBaris2.trim() && <p className="ar-cover-title">{data.coverBaris2}</p>}
              {data.coverAngkatan.trim() && <p className="ar-cover-batch">{data.coverAngkatan}</p>}
            </div>
          )}

          {(data.coverBaris1.trim() || data.coverBaris2.trim() || data.coverAngkatan.trim()) &&
            (data.coverKerjasama1.trim() ||
              data.coverKerjasama2.trim() ||
              data.coverKerjasama3.trim()) && <div className="ar-cover-rule" />}

          {(data.coverKerjasama1.trim() ||
            data.coverKerjasama2.trim() ||
            data.coverKerjasama3.trim()) && (
            <div className="ar-cover-mid">
              {data.coverKerjasama1.trim() && <p>{data.coverKerjasama1}</p>}
              {data.coverKerjasama2.trim() && <p>{data.coverKerjasama2}</p>}
              {data.coverKerjasama3.trim() && <p>{data.coverKerjasama3}</p>}
            </div>
          )}
        </div>

        <div className="ar-cover-logos">
          <div className="ar-cover-logo-slot">
            {data.logoLeftDataUrl ? (
              <img src={data.logoLeftDataUrl} alt="Logo Mitra LPKBN" />
            ) : (
              <div className="ar-cover-logo-placeholder">
                <span>LPK BESTARI</span>
                <span>NUSANTARA</span>
              </div>
            )}
          </div>
          <div className="ar-cover-logo-slot">
            {data.logoRightDataUrl ? (
              <img src={data.logoRightDataUrl} alt="Logo PT. Darussalam Sepakat Mandiri" />
            ) : (
              <div className="ar-cover-logo-placeholder">
                <span>PT. DARUSSALAM</span>
                <span>SEPAKAT MANDIRI</span>
              </div>
            )}
          </div>
        </div>

        <div className="ar-cover-year">
          {data.coverTahun.trim() && <p>{data.coverTahun}</p>}
        </div>
      </article>

      {/* Pages 2+: Flow Content */}
      {pages.map((pageBlocks, pageIdx) => (
        <article
          key={`ar-page-${pageIdx}`}
          className="a4-sheet a4-sheet--fixed ar-sheet"
          style={{ width: paper.widthPx, minHeight: paper.heightPx, height: paper.heightPx }}
        >
          <div className="ar-sheet-body">{renderPageNodes(pageBlocks)}</div>
        </article>
      ))}
    </>
  );
};
