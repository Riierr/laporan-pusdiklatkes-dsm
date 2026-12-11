import React, { useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityReport,
  AppendixDividerItem,
  MAX_PHOTOS_PER_SKILL,
  ParticipantScoreRow,
  ReportPhoto,
  TrainingSessionItem,
} from '../types/report';
import { PaperSpec } from '../utils/paperSizes';
import { getActiveTrainingReport, sumCurriculumByCategory } from '../utils/reportPreset';

interface TrainingReportPreviewProps {
  report: ActivityReport;
  paper: PaperSpec;
  onPageCountChange?: (totalPages: number) => void;
}

type FlowKind = 'front' | 'body';

type FlowBlock =
  | {
      id: string;
      flow: FlowKind;
      pageBreakBefore?: boolean;
      sectionTag?: string;
      keepWithNext?: boolean;
      kind: 'kata-pengantar';
    }
  | {
      id: string;
      flow: FlowKind;
      pageBreakBefore?: boolean;
      sectionTag?: string;
      keepWithNext?: boolean;
      kind: 'bab-heading';
      babLabel: string;
      babTitle: string;
    }
  | {
      id: string;
      flow: FlowKind;
      pageBreakBefore?: boolean;
      sectionTag?: string;
      keepWithNext?: boolean;
      kind: 'sub-heading';
      text: string;
    }
  | {
      id: string;
      flow: FlowKind;
      pageBreakBefore?: boolean;
      sectionTag?: string;
      keepWithNext?: boolean;
      kind: 'paragraph';
      text: string;
      indented?: boolean;
      boldPrefix?: string;
    }
  | {
      id: string;
      flow: FlowKind;
      pageBreakBefore?: boolean;
      sectionTag?: string;
      keepWithNext?: boolean;
      kind: 'ordered-list';
      items: string[];
      listStyle: 'alpha' | 'number';
    }
  | {
      id: string;
      flow: FlowKind;
      pageBreakBefore?: boolean;
      sectionTag?: string;
      keepWithNext?: boolean;
      kind: 'curriculum-table';
    }
  | {
      id: string;
      flow: FlowKind;
      pageBreakBefore?: boolean;
      sectionTag?: string;
      keepWithNext?: boolean;
      kind: 'suasana-photos';
      photos: ReportPhoto[];
      caption: string;
    }
  | {
      id: string;
      flow: FlowKind;
      pageBreakBefore?: boolean;
      sectionTag?: string;
      keepWithNext?: boolean;
      kind: 'session-table-head';
      tableGroupId: string;
      bannerTitle: string;
    }
  | {
      id: string;
      flow: FlowKind;
      pageBreakBefore?: boolean;
      sectionTag?: string;
      keepWithNext?: boolean;
      kind: 'session-row';
      tableGroupId: string;
      bannerTitle: string;
      session: TrainingSessionItem;
    }
  | {
      id: string;
      flow: FlowKind;
      pageBreakBefore?: boolean;
      sectionTag?: string;
      keepWithNext?: boolean;
      kind: 'penutupan-photo';
      title: string;
      photos: ReportPhoto[];
    }
  | {
      id: string;
      flow: FlowKind;
      pageBreakBefore?: boolean;
      sectionTag?: string;
      keepWithNext?: boolean;
      kind: 'bab6-signature';
    };

type FixedPageSpec =
  | { id: string; kind: 'cover' }
  | { id: string; kind: 'daftar-isi'; romanLabel: string }
  | { id: string; kind: 'daftar-tabel-lampiran'; romanLabel: string }
  | { id: string; kind: 'lampiran-cover'; sectionTag: string }
  | { id: string; kind: 'divider'; divider: AppendixDividerItem; sectionTag: string }
  | { id: string; kind: 'divider-photos'; divider: AppendixDividerItem }
  | { id: string; kind: 'nilai-divider'; sectionTag: string }
  | { id: string; kind: 'nilai-table'; rows: ParticipantScoreRow[]; startNo: number }
  | { id: string; kind: 'berita-divider'; sectionTag: string }
  | { id: string; kind: 'berita-acara' }
  | { id: string; kind: 'terimakasih' };

function toTitleCase(raw: string): string {
  return raw
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

function toRoman(num: number): string {
  const map: Array<[number, string]> = [
    [10, 'x'],
    [9, 'ix'],
    [5, 'v'],
    [4, 'iv'],
    [1, 'i'],
  ];
  let n = num;
  let out = '';
  for (const [val, sym] of map) {
    while (n >= val) {
      out += sym;
      n -= val;
    }
  }
  return out || 'i';
}

function splitParagraphs(text: string): string[] {
  return text
    .split(/\r?\n/)
    .map((p) => p.trim())
    .filter(Boolean);
}

const SessionRowContent: React.FC<{ session: TrainingSessionItem }> = ({ session }) => {
  const photos = session.photos.slice(0, MAX_PHOTOS_PER_SKILL);

  // Susun poin keterangan standar (1..7, opsional fasilitator seperti halaman 70 PDF)
  const points: Array<{ label: string; value: string }> = [];
  if (session.deskripsi.trim()) {
    points.push({ label: 'Deskripsi', value: session.deskripsi });
  }
  if (session.fasilitator.trim()) {
    points.push({ label: 'Fasilitator', value: session.fasilitator });
  }
  if (session.ketepatanWaktu.trim()) {
    points.push({ label: 'Ketepatan waktu', value: session.ketepatanWaktu });
  }
  if (session.sistematika.trim()) {
    points.push({ label: 'Sistematika', value: session.sistematika });
  }
  if (session.metode.trim()) {
    points.push({ label: 'Metode', value: session.metode });
  }
  if (session.alatBantu.trim()) {
    points.push({ label: 'Alat bantu', value: session.alatBantu });
  }
  if (session.kegiatanFasilitator.trim()) {
    points.push({ label: 'Kegiatan fasilitator', value: session.kegiatanFasilitator });
  }
  if (session.kegiatanPeserta.trim()) {
    points.push({ label: 'Kegiatan peserta', value: session.kegiatanPeserta });
  }

  return (
    <tr className="btcls-ses-tr">
      <td className="btcls-ses-photo-td">
        {photos.length > 0 && (
          <div className="btcls-ses-photo-stack">
            {photos.map((ph, idx) => (
              <div key={ph.id} className="btcls-ses-photo-box">
                <img
                  src={ph.dataUrl}
                  alt={ph.caption || `${session.judulMateri} foto ${idx + 1}`}
                />
              </div>
            ))}
          </div>
        )}
      </td>
      <td className="btcls-ses-desc-td">
        <p className="btcls-ses-title">{session.judulMateri.trim() || 'Materi / Skill Station'}</p>
        {session.waktu.trim() && (
          <p className="btcls-ses-time">Pukul: {session.waktu}</p>
        )}
        <ol className="btcls-ses-ol">
          {points.map((pt, idx) => (
            <li key={idx}>
              <span>{pt.label}: </span>
              <span>{pt.value}</span>
            </li>
          ))}
        </ol>
      </td>
    </tr>
  );
};

export const TrainingReportPreview: React.FC<TrainingReportPreviewProps> = ({
  report,
  paper,
  onPageCountChange,
}) => {
  const tr = getActiveTrainingReport(report);
  const measureRef = useRef<HTMLDivElement | null>(null);

  const flowBlocks = useMemo<FlowBlock[]>(() => {
    const list: FlowBlock[] = [];

    // 1. Kata Pengantar (Front matter)
    if (tr.tampilkanKataPengantar) {
      list.push({
        id: 'front-kp',
        flow: 'front',
        pageBreakBefore: true,
        sectionTag: 'kata-pengantar',
        kind: 'kata-pengantar',
      });
    }

    // 2. BAB I PENDAHULUAN
    list.push({
      id: 'b1-head',
      flow: 'body',
      pageBreakBefore: true,
      sectionTag: 'bab-1',
      keepWithNext: true,
      kind: 'bab-heading',
      babLabel: 'BAB I',
      babTitle: 'PENDAHULUAN',
    });

    list.push({
      id: 'b1-a-title',
      flow: 'body',
      sectionTag: 'bab-1-a',
      keepWithNext: true,
      kind: 'sub-heading',
      text: 'A. Latar Belakang',
    });
    splitParagraphs(tr.bab1LatarBelakang).forEach((p, idx) => {
      list.push({
        id: `b1-a-p-${idx}`,
        flow: 'body',
        kind: 'paragraph',
        text: p,
        indented: true,
      });
    });

    list.push({
      id: 'b1-b-title',
      flow: 'body',
      sectionTag: 'bab-1-b',
      keepWithNext: true,
      kind: 'sub-heading',
      text: 'B. Tujuan Pelatihan',
    });
    list.push({
      id: 'b1-b1-title',
      flow: 'body',
      keepWithNext: true,
      kind: 'paragraph',
      text: '1. Tujuan Umum',
      boldPrefix: '',
    });
    if (tr.bab1TujuanUmum.trim()) {
      list.push({
        id: 'b1-b1-text',
        flow: 'body',
        kind: 'paragraph',
        text: tr.bab1TujuanUmum,
        indented: true,
      });
    }
    list.push({
      id: 'b1-b2-title',
      flow: 'body',
      keepWithNext: true,
      kind: 'paragraph',
      text: '2. Tujuan Khusus',
    });
    if (tr.bab1TujuanKhusus.length > 0) {
      list.push({
        id: 'b1-b2-list',
        flow: 'body',
        kind: 'ordered-list',
        items: tr.bab1TujuanKhusus.filter((x) => x.trim()),
        listStyle: 'alpha',
      });
    }

    list.push({
      id: 'b1-c-title',
      flow: 'body',
      sectionTag: 'bab-1-c',
      keepWithNext: true,
      kind: 'sub-heading',
      text: 'C. Tujuan Penulisan Laporan',
    });
    list.push({
      id: 'b1-c-intro',
      flow: 'body',
      keepWithNext: true,
      kind: 'paragraph',
      text: 'Laporan pelatihan disusun dengan tujuan sebagai berikut:',
      indented: true,
    });
    if (tr.bab1TujuanPenulisan.length > 0) {
      list.push({
        id: 'b1-c-list',
        flow: 'body',
        kind: 'ordered-list',
        items: tr.bab1TujuanPenulisan.filter((x) => x.trim()),
        listStyle: 'alpha',
      });
    }

    // 3. BAB II PERSIAPAN PELATIHAN
    list.push({
      id: 'b2-head',
      flow: 'body',
      pageBreakBefore: true,
      sectionTag: 'bab-2',
      keepWithNext: true,
      kind: 'bab-heading',
      babLabel: 'BAB II',
      babTitle: 'PERSIAPAN PELATIHAN',
    });
    list.push({
      id: 'b2-a-title',
      flow: 'body',
      sectionTag: 'bab-2-a',
      keepWithNext: true,
      kind: 'sub-heading',
      text: 'A. Persiapan Teknis',
    });
    if (tr.bab2PersiapanTeknisIntro.trim()) {
      list.push({
        id: 'b2-a-intro',
        flow: 'body',
        kind: 'paragraph',
        text: tr.bab2PersiapanTeknisIntro,
        indented: true,
      });
    }
    if (tr.bab2PersiapanTeknisList.length > 0) {
      list.push({
        id: 'b2-a-list',
        flow: 'body',
        kind: 'ordered-list',
        items: tr.bab2PersiapanTeknisList.filter((x) => x.trim()),
        listStyle: 'number',
      });
    }
    if (tr.bab2StrukturProgram.length > 0) {
      list.push({
        id: 'b2-tabel-2-1',
        flow: 'body',
        sectionTag: 'tabel-2-1',
        kind: 'curriculum-table',
      });
    }

    list.push({
      id: 'b2-b-title',
      flow: 'body',
      sectionTag: 'bab-2-b',
      keepWithNext: true,
      kind: 'sub-heading',
      text: 'B. Persiapan Administrasi',
    });
    if (tr.bab2PersiapanAdminIntro.trim()) {
      list.push({
        id: 'b2-b-intro',
        flow: 'body',
        kind: 'paragraph',
        text: tr.bab2PersiapanAdminIntro,
        indented: true,
      });
    }
    if (tr.bab2PersiapanAdminList.length > 0) {
      list.push({
        id: 'b2-b-list',
        flow: 'body',
        kind: 'ordered-list',
        items: tr.bab2PersiapanAdminList.filter((x) => x.trim()),
        listStyle: 'number',
      });
    }

    list.push({
      id: 'b2-c-title',
      flow: 'body',
      sectionTag: 'bab-2-c',
      keepWithNext: true,
      kind: 'sub-heading',
      text: 'C. Persiapan Sarana dan Prasarana',
    });
    if (tr.bab2PersiapanSaranaList.length > 0) {
      list.push({
        id: 'b2-c-list',
        flow: 'body',
        kind: 'ordered-list',
        items: tr.bab2PersiapanSaranaList.filter((x) => x.trim()),
        listStyle: 'number',
      });
    }

    // 4. BAB III PELAKSANAAN PELATIHAN
    list.push({
      id: 'b3-head',
      flow: 'body',
      pageBreakBefore: true,
      sectionTag: 'bab-3',
      keepWithNext: true,
      kind: 'bab-heading',
      babLabel: 'BAB III',
      babTitle: 'PELAKSANAAN PELATIHAN',
    });

    const addBab3Sub = (id: string, tag: string, title: string, body: string) => {
      list.push({ id: `${id}-t`, flow: 'body', sectionTag: tag, keepWithNext: true, kind: 'sub-heading', text: title });
      if (body.trim()) {
        splitParagraphs(body).forEach((p, idx) =>
          list.push({ id: `${id}-p-${idx}`, flow: 'body', kind: 'paragraph', text: p, indented: true })
        );
      }
    };

    addBab3Sub('b3-a', 'bab-3-a', 'A. Peserta', tr.bab3Peserta);
    addBab3Sub('b3-b', 'bab-3-b', 'B. Jumlah Peserta', tr.bab3JumlahPeserta);

    list.push({
      id: 'b3-c-t',
      flow: 'body',
      sectionTag: 'bab-3-c',
      keepWithNext: true,
      kind: 'sub-heading',
      text: 'C. Fasilitator',
    });
    if (tr.bab3FasilitatorIntro.trim()) {
      list.push({
        id: 'b3-c-intro',
        flow: 'body',
        kind: 'paragraph',
        text: tr.bab3FasilitatorIntro,
        indented: false,
      });
    }
    if (tr.bab3FasilitatorList.length > 0) {
      list.push({
        id: 'b3-c-list',
        flow: 'body',
        kind: 'ordered-list',
        items: tr.bab3FasilitatorList.filter((x) => x.trim()),
        listStyle: 'number',
      });
    }

    addBab3Sub('b3-d', 'bab-3-d', 'D. Waktu Penyelenggaraan', tr.bab3WaktuPenyelenggaraan);
    addBab3Sub('b3-e', 'bab-3-e', 'E. Alat Bantu', tr.bab3AlatBantu);
    addBab3Sub('b3-f', 'bab-3-f', 'F. Biaya', tr.bab3Biaya);

    list.push({
      id: 'b3-g-t',
      flow: 'body',
      sectionTag: 'bab-3-g',
      keepWithNext: true,
      kind: 'sub-heading',
      text: 'G. Pelaksanaan Proses Pelatihan',
    });

    if (tr.tampilkanPraPelatihan) {
      list.push({
        id: 'b3-g1-t',
        flow: 'body',
        keepWithNext: true,
        kind: 'sub-heading',
        text: tr.praPelatihanJudul || '1. Simulasi Apersepsi Pra Pelatihan dan Safety Briefing',
      });
      if (tr.praPelatihanIntro.trim()) {
        list.push({
          id: 'b3-g1-intro',
          flow: 'body',
          keepWithNext: true,
          kind: 'paragraph',
          text: tr.praPelatihanIntro,
          indented: true,
        });
      }
      list.push({
        id: 'b3-g1-head',
        flow: 'body',
        keepWithNext: true,
        kind: 'session-table-head',
        tableGroupId: 'tbl-pra',
        bannerTitle: '',
      });
      list.push({
        id: 'b3-g1-row',
        flow: 'body',
        kind: 'session-row',
        tableGroupId: 'tbl-pra',
        bannerTitle: '',
        session: tr.praPelatihanSession,
      });
    }

    if (tr.tampilkanPembukaan) {
      list.push({
        id: 'b3-g2-t',
        flow: 'body',
        pageBreakBefore: tr.tampilkanPraPelatihan,
        keepWithNext: true,
        kind: 'sub-heading',
        text: tr.pembukaanJudul || '2. Pembukaan Pelatihan',
      });
      if (tr.pembukaanIntro.trim()) {
        list.push({
          id: 'b3-g2-intro',
          flow: 'body',
          keepWithNext: true,
          kind: 'paragraph',
          text: tr.pembukaanIntro,
          indented: true,
        });
      }
      list.push({
        id: 'b3-g2-head',
        flow: 'body',
        keepWithNext: true,
        kind: 'session-table-head',
        tableGroupId: 'tbl-open',
        bannerTitle: '',
      });
      list.push({
        id: 'b3-g2-row',
        flow: 'body',
        kind: 'session-row',
        tableGroupId: 'tbl-open',
        bannerTitle: '',
        session: tr.pembukaanSession,
      });
    }

    list.push({
      id: 'b3-g3-t',
      flow: 'body',
      pageBreakBefore: tr.tampilkanPraPelatihan || tr.tampilkanPembukaan,
      keepWithNext: true,
      kind: 'sub-heading',
      text: tr.pembelajaranJudul || '3. Pelaksanaan Proses Pembelajaran',
    });

    tr.batches.forEach((batch, bIdx) => {
      list.push({
        id: `bat-${batch.id}-t`,
        flow: 'body',
        pageBreakBefore: bIdx > 0,
        keepWithNext: true,
        kind: 'sub-heading',
        text: batch.namaAngkatan,
      });

      batch.days.forEach((day) => {
        list.push({
          id: `day-${day.id}-t`,
          flow: 'body',
          keepWithNext: true,
          kind: 'sub-heading',
          text: day.judulHari,
        });

        if (day.deskripsiHari.trim()) {
          splitParagraphs(day.deskripsiHari).forEach((p, idx, arr) => {
            list.push({
              id: `day-${day.id}-p-${idx}`,
              flow: 'body',
              keepWithNext: idx === arr.length - 1,
              kind: 'paragraph',
              text: p,
              indented: true,
            });
          });
        }

        if (day.fotoSuasana.length > 0) {
          list.push({
            id: `day-${day.id}-suasana`,
            flow: 'body',
            kind: 'suasana-photos',
            photos: day.fotoSuasana.slice(0, MAX_PHOTOS_PER_SKILL),
            caption: day.fotoSuasanaCaption,
          });
        }

        day.tables.forEach((tbl) => {
          if (tbl.sessions.length === 0) return;
          const groupId = `tbl-${tbl.id}`;
          list.push({
            id: `${groupId}-head`,
            flow: 'body',
            keepWithNext: true,
            kind: 'session-table-head',
            tableGroupId: groupId,
            bannerTitle: tbl.bannerTitle,
          });
          tbl.sessions.forEach((ses) => {
            list.push({
              id: `ses-${ses.id}`,
              flow: 'body',
              kind: 'session-row',
              tableGroupId: groupId,
              bannerTitle: tbl.bannerTitle,
              session: ses,
            });
          });
        });
      });

      if (batch.tampilkanPenutupanFoto && batch.penutupanPhotos.length > 0) {
        list.push({
          id: `bat-${batch.id}-close-photo`,
          flow: 'body',
          kind: 'penutupan-photo',
          title: batch.judulPenutupanFoto || '7) Evaluasi dan Penutupan Pelaksanaan Pembelajaran',
          photos: batch.penutupanPhotos.slice(0, MAX_PHOTOS_PER_SKILL),
        });
      }
    });

    // 5. BAB IV EVALUASI
    list.push({
      id: 'b4-head',
      flow: 'body',
      pageBreakBefore: true,
      sectionTag: 'bab-4',
      keepWithNext: true,
      kind: 'bab-heading',
      babLabel: 'BAB IV',
      babTitle: 'EVALUASI HASIL\nPEMBELAJARAN DAN PENYELENGGARAAN',
    });
    addBab3Sub('b4-a', 'bab-4-a', 'A. Rekapitulasi Evaluasi Peserta', tr.bab4EvaluasiPeserta);
    addBab3Sub(
      'b4-b',
      'bab-4-b',
      'B. Rekapitulasi Evaluasi Fasilitator',
      tr.bab4EvaluasiFasilitator
    );
    addBab3Sub(
      'b4-c',
      'bab-4-c',
      'C. Rekapitulasi Evaluasi Penyelenggara Pelatihan',
      tr.bab4EvaluasiPenyelenggara
    );

    // 6. BAB V KESIMPULAN DAN SARAN
    list.push({
      id: 'b5-head',
      flow: 'body',
      pageBreakBefore: true,
      sectionTag: 'bab-5',
      keepWithNext: true,
      kind: 'bab-heading',
      babLabel: 'BAB V',
      babTitle: 'KESIMPULAN DAN SARAN',
    });
    list.push({
      id: 'b5-a-t',
      flow: 'body',
      sectionTag: 'bab-5-a',
      keepWithNext: true,
      kind: 'sub-heading',
      text: 'A. Kesimpulan',
    });
    if (tr.bab5KesimpulanIntro.trim()) {
      list.push({
        id: 'b5-a-intro',
        flow: 'body',
        keepWithNext: true,
        kind: 'paragraph',
        text: tr.bab5KesimpulanIntro,
      });
    }
    if (tr.bab5KesimpulanList.length > 0) {
      list.push({
        id: 'b5-a-list',
        flow: 'body',
        kind: 'ordered-list',
        items: tr.bab5KesimpulanList.filter((x) => x.trim()),
        listStyle: 'number',
      });
    }
    addBab3Sub('b5-b', 'bab-5-b', 'B. Saran', tr.bab5Saran);

    // 7. BAB VI PENUTUP
    list.push({
      id: 'b6-head',
      flow: 'body',
      pageBreakBefore: true,
      sectionTag: 'bab-6',
      keepWithNext: true,
      kind: 'bab-heading',
      babLabel: 'BAB VI',
      babTitle: 'PENUTUP',
    });
    splitParagraphs(tr.bab6Penutup).forEach((p, idx) =>
      list.push({
        id: `b6-p-${idx}`,
        flow: 'body',
        kind: 'paragraph',
        text: p,
        indented: true,
      })
    );
    list.push({
      id: 'b6-sign',
      flow: 'body',
      kind: 'bab6-signature',
    });

    return list;
  }, [tr]);

  const [packedResult, setPackedResult] = useState<{
    frontPages: FlowBlock[][];
    bodyPages: FlowBlock[][];
    sectionPages: Record<string, number | string>;
  }>({ frontPages: [], bodyPages: [flowBlocks], sectionPages: {} });

  // Printable content height (paper height minus top padding, bottom footer area, and safety margin for repeated table headers)
  const bodyMaxHeight = paper.heightPx - 160;
  const printableWidthPx = paper.widthPx - 120;

  useLayoutEffect(() => {
    const host = measureRef.current;
    if (!host) return;

    const nodes = Array.from(host.children) as HTMLElement[];
    if (nodes.length !== flowBlocks.length) return;

    const packStream = (streamBlocks: FlowBlock[], startIndex: number) => {
      const pages: FlowBlock[][] = [];
      let current: FlowBlock[] = [];
      let used = 0;

      for (let i = 0; i < streamBlocks.length; i++) {
        const blk = streamBlocks[i];
        const el = nodes[startIndex + i];
        const st = window.getComputedStyle(el);
        const mb = parseFloat(st.marginBottom) || 0;
        const h = el.offsetHeight + mb;

        let lookaheadH = 0;
        if (blk.keepWithNext && i + 1 < streamBlocks.length) {
          const nextEl = nodes[startIndex + i + 1];
          const nextSt = window.getComputedStyle(nextEl);
          const rawNextH = nextEl.offsetHeight + (parseFloat(nextSt.marginBottom) || 0);
          // Header tabel DOKUMENTASI | KETERANGAN tidak boleh terpisah dari baris sesi pertamanya
          lookaheadH =
            blk.kind === 'session-table-head' ? rawNextH : Math.min(rawNextH, 160);
        }

        const mustBreak = blk.pageBreakBefore && current.length > 0;
        const overflow = current.length > 0 && used + h + lookaheadH > bodyMaxHeight;

        if (mustBreak || overflow) {
          pages.push(current);
          current = [blk];
          used = h;
        } else {
          current.push(blk);
          used += h;
        }
      }
      if (current.length > 0) pages.push(current);
      return pages;
    };

    const frontBlocks: FlowBlock[] = [];
    const bodyBlocks: FlowBlock[] = [];
    let bodyOffset = 0;

    flowBlocks.forEach((b, idx) => {
      if (b.flow === 'front') {
        frontBlocks.push(b);
        bodyOffset = idx + 1;
      } else {
        bodyBlocks.push(b);
      }
    });

    const frontPages = packStream(frontBlocks, 0);
    const bodyPages = packStream(bodyBlocks, bodyOffset);

    const sectionPages: Record<string, number | string> = {};
    frontPages.forEach((pg, pgIdx) => {
      const roman = toRoman(pgIdx + 1);
      pg.forEach((b) => {
        if (b.sectionTag && !sectionPages[b.sectionTag]) {
          sectionPages[b.sectionTag] = roman;
        }
      });
    });

    bodyPages.forEach((pg, pgIdx) => {
      const pageNum = pgIdx + 1;
      pg.forEach((b) => {
        if (b.sectionTag && !sectionPages[b.sectionTag]) {
          sectionPages[b.sectionTag] = pageNum;
        }
      });
    });

    setPackedResult({ frontPages, bodyPages, sectionPages });
  }, [flowBlocks, bodyMaxHeight]);

  // Susun halaman tetap: Cover, Kata Pengantar (front), Daftar Isi, Daftar Tabel/Lampiran, Body (BAB I-VI), dan Lampiran
  const appendixResult = useMemo(() => {
    const startPageNum = packedResult.bodyPages.length + 1;
    let cursor = startPageNum;
    const pages: FixedPageSpec[] = [];
    const lampiranMeta: Array<{ title: string; page: number }> = [];

    if (tr.tampilkanLampiran) {
      const lampiranStart = cursor;
      pages.push({
        id: 'app-cover',
        kind: 'lampiran-cover',
        sectionTag: 'lampiran',
      });
      cursor += 1;

      tr.lampiranDividers
        .filter((d) => d.enabled)
        .forEach((div) => {
          const pNum = cursor;
          lampiranMeta.push({ title: div.judulDaftar, page: pNum });
          pages.push({
            id: `app-div-${div.id}`,
            kind: 'divider',
            divider: div,
            sectionTag: `div-${div.id}`,
          });
          cursor += 1;
          if (div.photos.length > 0) {
            pages.push({ id: `app-div-ph-${div.id}`, kind: 'divider-photos', divider: div });
            cursor += 1;
          }
        });

      if (tr.tampilkanTabelNilai) {
        lampiranMeta.push({
          title: 'Data Peserta dan Proses Pembelajaran Peserta',
          page: cursor,
        });
        pages.push({ id: 'app-nilai-div', kind: 'nilai-divider', sectionTag: 'nilai' });
        cursor += 1;

        const rowsPerPage = 24;
        const rows = tr.pesertaNilaiList;
        if (rows.length === 0) {
          pages.push({ id: 'app-nilai-tbl-empty', kind: 'nilai-table', rows: [], startNo: 1 });
          cursor += 1;
        } else {
          for (let i = 0; i < rows.length; i += rowsPerPage) {
            pages.push({
              id: `app-nilai-tbl-${i}`,
              kind: 'nilai-table',
              rows: rows.slice(i, i + rowsPerPage),
              startNo: i + 1,
            });
            cursor += 1;
          }
        }
      }

      if (tr.tampilkanBeritaAcara) {
        lampiranMeta.push({
          title: 'Berita Acara Serah Terima Laporan Pelatihan',
          page: cursor,
        });
        pages.push({ id: 'app-ba-div', kind: 'berita-divider', sectionTag: 'ba' });
        cursor += 1;
        pages.push({ id: 'app-ba-page', kind: 'berita-acara' });
        cursor += 1;
      }

      if (tr.tampilkanHalamanTerimakasih) {
        pages.push({ id: 'app-thanks', kind: 'terimakasih' });
        cursor += 1;
      }

      return { pages, lampiranMeta, lampiranStart };
    }

    return { pages: [] as FixedPageSpec[], lampiranMeta, lampiranStart: cursor };
  }, [packedResult.bodyPages.length, tr]);

  const frontRomanStart = packedResult.frontPages.length; // e.g., 1 if Kata Pengantar is 1 page
  const daftarIsiRoman = tr.tampilkanDaftarIsi ? toRoman(frontRomanStart + 1) : '';
  const daftarTabelRoman = tr.tampilkanDaftarIsi ? toRoman(frontRomanStart + 2) : '';

  const totalRenderedSheets =
    (tr.tampilkanCover ? 1 : 0) +
    packedResult.frontPages.length +
    (tr.tampilkanDaftarIsi ? 2 : 0) +
    packedResult.bodyPages.length +
    appendixResult.pages.length;

  useLayoutEffect(() => {
    onPageCountChange?.(totalRenderedSheets);
  }, [totalRenderedSheets, onPageCountChange]);

  const footerLeftText = `Laporan Pelatihan ${toTitleCase(
    report.namaInstansi || 'Lembaga Pelatihan'
  )}`;
  const fallbackCode = report.docType === 'laporan-kkmn' ? 'K K M N' : 'B T C L S';
  const footerRightText = `| ${tr.footerProgramCode.trim() || fallbackCode}`;

  const renderRunningFooter = () => (
    <footer className="btcls-footer">
      <span className="btcls-footer-left">{footerLeftText}</span>
      <span className="btcls-footer-right">{footerRightText}</span>
    </footer>
  );

  const renderCurriculumTable = () => {
    const dasarRows = tr.bab2StrukturProgram.filter((c) => c.kategori === 'dasar');
    const intiRows = tr.bab2StrukturProgram.filter((c) => c.kategori === 'inti');
    const penunjangRows = tr.bab2StrukturProgram.filter((c) => c.kategori === 'penunjang');

    const subDasar = sumCurriculumByCategory(tr.bab2StrukturProgram, 'dasar');
    const subInti = sumCurriculumByCategory(tr.bab2StrukturProgram, 'inti');
    const subPen = sumCurriculumByCategory(tr.bab2StrukturProgram, 'penunjang');
    const totalAll = sumCurriculumByCategory(tr.bab2StrukturProgram);

    const renderGroup = (
      code: string,
      title: string,
      rows: typeof dasarRows,
      sub: ReturnType<typeof sumCurriculumByCategory>
    ) => (
      <>
        <tr className="btcls-cur-cat">
          <td className="btcls-td-center">
            <strong>{code}</strong>
          </td>
          <td colSpan={5}>
            <strong>{title}</strong>
          </td>
        </tr>
        {rows.map((r, idx) => {
          const jml =
            (Number(r.waktuT.replace(',', '.')) || 0) +
            (Number(r.waktuP.replace(',', '.')) || 0) +
            (Number(r.waktuPL.replace(',', '.')) || 0);
          return (
            <tr key={r.id}>
              <td className="btcls-td-center">{idx + 1}</td>
              <td>{r.materi}</td>
              <td className="btcls-td-center">{r.waktuT || '0'}</td>
              <td className="btcls-td-center">{r.waktuP || '0'}</td>
              <td className="btcls-td-center">{r.waktuPL || '0'}</td>
              <td className="btcls-td-center">{jml}</td>
            </tr>
          );
        })}
        <tr className="btcls-cur-sub">
          <td />
          <td className="btcls-td-center">
            <em>Sub Total</em>
          </td>
          <td className="btcls-td-center">{sub.t}</td>
          <td className="btcls-td-center">{sub.p}</td>
          <td className="btcls-td-center">{sub.pl}</td>
          <td className="btcls-td-center">{sub.jml}</td>
        </tr>
      </>
    );

    return (
      <div className="btcls-cur-wrap">
        <p className="btcls-table-caption">
          Tabel 2.1
          <br />
          {tr.bab2JudulTabelProgram ||
            (report.docType === 'laporan-kkmn'
              ? 'Struktur Program Pelatihan KKMN'
              : 'Struktur Program Pelatihan BTCLS')}
        </p>
        <table className="btcls-cur-table">
          <thead>
            <tr>
              <th rowSpan={2} style={{ width: 38 }}>
                NO
              </th>
              <th rowSpan={2}>MATERI</th>
              <th colSpan={4}>WAKTU</th>
            </tr>
            <tr>
              <th style={{ width: 42 }}>T</th>
              <th style={{ width: 42 }}>P</th>
              <th style={{ width: 42 }}>PL</th>
              <th style={{ width: 48 }}>JML</th>
            </tr>
          </thead>
          <tbody>
            {renderGroup('A', 'Mata Pelatihan Dasar', dasarRows, subDasar)}
            {renderGroup('B', 'Mata Pelatihan Inti', intiRows, subInti)}
            {renderGroup('C.', 'Materi Penunjang', penunjangRows, subPen)}
            <tr className="btcls-cur-total">
              <td colSpan={2} className="btcls-td-center">
                <strong>JUMLAH</strong>
              </td>
              <td className="btcls-td-center">
                <strong>{totalAll.t}</strong>
              </td>
              <td className="btcls-td-center">
                <strong>{totalAll.p}</strong>
              </td>
              <td className="btcls-td-center">
                <strong>{totalAll.pl}</strong>
              </td>
              <td className="btcls-td-center">
                <strong>{totalAll.jml}</strong>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    );
  };

  // Render satu blok tunggal untuk pengukuran tinggi (di measureHost)
  const renderSingleMeasureBlock = (blk: FlowBlock) => {
    switch (blk.kind) {
      case 'kata-pengantar':
        return (
          <div key={blk.id} className="btcls-kp-wrap">
            <h2 className="btcls-section-center-title">KATA PENGANTAR</h2>
            {splitParagraphs(tr.kataPengantarIsi).map((p, idx) => (
              <p key={idx} className="btcls-p btcls-p--indent">
                {p}
              </p>
            ))}
            <div className="btcls-kp-sign">
              <div className="btcls-kp-sign-inner">
                <p>{tr.kataPengantarKotaTanggal}</p>
                <p className="btcls-bold">{tr.kataPengantarInstansi}</p>
                <div className="btcls-sign-img-box">
                  {tr.kataPengantarTtdDataUrl && (
                    <img src={tr.kataPengantarTtdDataUrl} alt="TTD Kata Pengantar" />
                  )}
                </div>
                <p className="btcls-sign-name">{tr.kataPengantarNama}</p>
                <p>{tr.kataPengantarJabatan}</p>
              </div>
            </div>
          </div>
        );

      case 'bab-heading':
        return (
          <div key={blk.id} className="btcls-bab-head">
            <p className="btcls-bab-num">{blk.babLabel}</p>
            <p className="btcls-bab-title">{blk.babTitle}</p>
          </div>
        );

      case 'sub-heading':
        return (
          <p key={blk.id} className="btcls-sub-head">
            {blk.text}
          </p>
        );

      case 'paragraph':
        return (
          <p
            key={blk.id}
            className={`btcls-p${blk.indented ? ' btcls-p--indent' : ''}`}
          >
            {blk.text}
          </p>
        );

      case 'ordered-list':
        return (
          <ol
            key={blk.id}
            className={`btcls-ol btcls-ol--${blk.listStyle}`}
          >
            {blk.items.map((item, idx) => (
              <li key={idx}>{item}</li>
            ))}
          </ol>
        );

      case 'curriculum-table':
        return <div key={blk.id}>{renderCurriculumTable()}</div>;

      case 'suasana-photos':
        return (
          <div key={blk.id} className="btcls-suasana-wrap">
            {blk.photos.map((ph, idx) => (
              <div key={ph.id} className="btcls-suasana-img">
                <img src={ph.dataUrl} alt={blk.caption || `Suasana ${idx + 1}`} />
              </div>
            ))}
            {blk.caption.trim() && (
              <p className="btcls-suasana-cap">({blk.caption.replace(/^\(|\)$/g, '')})</p>
            )}
          </div>
        );

      case 'session-table-head':
        return (
          <table key={blk.id} className="btcls-ses-table btcls-ses-table--measure">
            <thead>
              {blk.bannerTitle.trim() && (
                <tr>
                  <th colSpan={2} className="btcls-ses-banner">
                    {blk.bannerTitle}
                  </th>
                </tr>
              )}
              <tr>
                <th className="btcls-ses-col-doc">DOKUMENTASI</th>
                <th className="btcls-ses-col-ket">KETERANGAN</th>
              </tr>
            </thead>
          </table>
        );

      case 'session-row':
        return (
          <table key={blk.id} className="btcls-ses-table btcls-ses-table--measure">
            <tbody>
              <SessionRowContent session={blk.session} />
            </tbody>
          </table>
        );

      case 'penutupan-photo':
        return (
          <div key={blk.id} className="btcls-close-photo-wrap">
            <p className="btcls-sub-head">{blk.title}</p>
            {blk.photos.map((ph, idx) => (
              <div key={ph.id} className="btcls-close-photo-box">
                <img src={ph.dataUrl} alt={`Foto Penutupan ${idx + 1}`} />
              </div>
            ))}
          </div>
        );

      case 'bab6-signature':
        return (
          <div key={blk.id} className="btcls-bab6-sign">
            <div className="btcls-bab6-sign-row">
              {report.tampilkanPihak2 ? (
                <div className="btcls-sign-col">
                  <p className="btcls-bold">{report.pihak2.jabatan}</p>
                  <div className="btcls-sign-img-box">
                    {report.pihak2.signatureDataUrl && (
                      <img src={report.pihak2.signatureDataUrl} alt="TTD Kiri" />
                    )}
                  </div>
                  <p className="btcls-sign-name">{report.pihak2.nama}</p>
                  {report.pihak2.nip.trim() && <p>{report.pihak2.nip}</p>}
                </div>
              ) : (
                <div />
              )}
              <div className="btcls-sign-col">
                {(report.kotaPengesahan.trim() || report.tanggalPengesahan.trim()) && (
                  <p>
                    {[report.kotaPengesahan.trim(), report.tanggalPengesahan.trim()]
                      .filter(Boolean)
                      .join(', ')}
                  </p>
                )}
                <p className="btcls-bold">{report.pihak1.jabatan}</p>
                <div className="btcls-sign-img-box">
                  {report.pihak1.signatureDataUrl && (
                    <img src={report.pihak1.signatureDataUrl} alt="TTD Kanan" />
                  )}
                </div>
                <p className="btcls-sign-name">{report.pihak1.nama}</p>
                {report.pihak1.nip.trim() && <p>{report.pihak1.nip}</p>}
              </div>
            </div>
          </div>
        );
    }
  };

  // Render blok pada satu halaman nyata, menggabungkan consecutive session-row dalam tabel yang rapi + header ulang saat lanjut ke halaman baru
  const renderPageBlocks = (pageBlocks: FlowBlock[]) => {
    const out: React.ReactNode[] = [];
    let i = 0;

    while (i < pageBlocks.length) {
      const blk = pageBlocks[i];

      if (blk.kind === 'session-table-head' || blk.kind === 'session-row') {
        const groupId = blk.tableGroupId;
        const bannerTitle = blk.bannerTitle;
        let showBanner = false;
        const rows: TrainingSessionItem[] = [];

        if (blk.kind === 'session-table-head') {
          showBanner = true;
          i++;
          while (
            i < pageBlocks.length &&
            pageBlocks[i].kind === 'session-row' &&
            (pageBlocks[i] as Extract<FlowBlock, { kind: 'session-row' }>).tableGroupId === groupId
          ) {
            rows.push((pageBlocks[i] as Extract<FlowBlock, { kind: 'session-row' }>).session);
            i++;
          }
        } else {
          // Lanjutan tabel dari halaman sebelumnya: ulangi banner (opsional) atau header DOKUMENTASI | KETERANGAN
          while (
            i < pageBlocks.length &&
            pageBlocks[i].kind === 'session-row' &&
            (pageBlocks[i] as Extract<FlowBlock, { kind: 'session-row' }>).tableGroupId === groupId
          ) {
            rows.push((pageBlocks[i] as Extract<FlowBlock, { kind: 'session-row' }>).session);
            i++;
          }
        }

        out.push(
          <table key={`grp-${groupId}-${i}`} className="btcls-ses-table">
            <thead>
              {showBanner && bannerTitle.trim() && (
                <tr>
                  <th colSpan={2} className="btcls-ses-banner">
                    {bannerTitle}
                  </th>
                </tr>
              )}
              <tr>
                <th className="btcls-ses-col-doc">DOKUMENTASI</th>
                <th className="btcls-ses-col-ket">KETERANGAN</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((ses) => (
                <SessionRowContent key={ses.id} session={ses} />
              ))}
            </tbody>
          </table>
        );
        continue;
      }

      out.push(renderSingleMeasureBlock(blk));
      i++;
    }

    return out;
  };

  const renderTocRow = (label: string, pageText: string | number | undefined, bold = false, indent = false) => (
    <div className={`btcls-toc-row${bold ? ' is-bold' : ''}${indent ? ' is-indent' : ''}`}>
      <span className="btcls-toc-label">{label}</span>
      <span className="btcls-toc-dots" aria-hidden="true" />
      <span className="btcls-toc-page">{pageText ?? ''}</span>
    </div>
  );

  const renderFixedPage = (spec: FixedPageSpec) => {
    switch (spec.kind) {
      case 'cover':
        return (
          <article
            key={spec.id}
            className="a4-sheet a4-sheet--fixed btcls-sheet btcls-cover-sheet"
            style={{
              width: paper.widthPx,
              minHeight: paper.heightPx,
              height: paper.heightPx,
            }}
          >
            <div className="btcls-cover-top">
              {tr.coverLabel.trim() && <p>{tr.coverLabel}</p>}
              {tr.coverJudulPelatihan.trim() && <p>{tr.coverJudulPelatihan}</p>}
              {tr.coverMitra.trim() && <p>{tr.coverMitra}</p>}
              {tr.coverGelombang.trim() && <p>{tr.coverGelombang}</p>}
              {tr.coverTanggal.trim() && <p>{tr.coverTanggal}</p>}
            </div>

            <div className="btcls-cover-logo-wrap">
              {report.logoDataUrl && (
                <img src={report.logoDataUrl} alt="Logo Lembaga" className="btcls-cover-logo" />
              )}
            </div>

            <div className="btcls-cover-bottom">
              <p className="btcls-cover-org">{report.namaInstansi}</p>
              {tr.akreditasiLabel.trim() && (
                <p className="btcls-cover-akred">{tr.akreditasiLabel}</p>
              )}
              <div className="btcls-cover-rule" />
              {report.alamatInstansi.trim() && (
                <p className="btcls-cover-addr">{report.alamatInstansi}</p>
              )}
              {tr.emailInstansi.trim() && (
                <p className="btcls-cover-contact">{tr.emailInstansi}</p>
              )}
              {tr.telpInstansi.trim() && (
                <p className="btcls-cover-contact">{tr.telpInstansi}</p>
              )}
            </div>
          </article>
        );

      case 'daftar-isi': {
        const sp = packedResult.sectionPages;
        return (
          <article
            key={spec.id}
            className="a4-sheet a4-sheet--fixed btcls-sheet"
            style={{
              width: paper.widthPx,
              minHeight: paper.heightPx,
              height: paper.heightPx,
            }}
          >
            <div className="btcls-sheet-body">
              <h2 className="btcls-section-center-title">DAFTAR ISI</h2>
              <div className="btcls-toc-list">
                {tr.tampilkanCover && renderTocRow('HALAMAN JUDUL', '', true)}
                {tr.tampilkanKataPengantar &&
                  renderTocRow('KATA PENGANTAR', sp['kata-pengantar'] || 'i', true)}
                {renderTocRow('DAFTAR ISI', spec.romanLabel, true)}
                {renderTocRow('DAFTAR TABEL', daftarTabelRoman, true)}
                {renderTocRow('DAFTAR LAMPIRAN', daftarTabelRoman, true)}

                <div style={{ height: 10 }} />

                {renderTocRow('BAB I       PENDAHULUAN', sp['bab-1'], true)}
                {renderTocRow('A. Latar Belakang', sp['bab-1-a'], false, true)}
                {renderTocRow('B. Tujuan Pelatihan', sp['bab-1-b'], false, true)}
                {renderTocRow('C. Tujuan Penulisan Laporan', sp['bab-1-c'], false, true)}

                <div style={{ height: 8 }} />

                {renderTocRow('BAB II     PERSIAPAN PELATIHAN', sp['bab-2'], true)}
                {renderTocRow('A. Persiapan Teknis', sp['bab-2-a'], false, true)}
                {renderTocRow('B. Persiapan Administrasi', sp['bab-2-b'], false, true)}
                {renderTocRow('C. Persiapan Sarana', sp['bab-2-c'], false, true)}

                <div style={{ height: 8 }} />

                {renderTocRow('BAB III    PELAKSANAAN PELATIHAN', sp['bab-3'], true)}
                {renderTocRow('A. Peserta', sp['bab-3-a'], false, true)}
                {renderTocRow('B. Jumlah Peserta', sp['bab-3-b'], false, true)}
                {renderTocRow('C. Fasilitator', sp['bab-3-c'], false, true)}
                {renderTocRow('D. Waktu', sp['bab-3-d'], false, true)}
                {renderTocRow('E. Alat Bantu Pelatihan', sp['bab-3-e'], false, true)}
                {renderTocRow('F. Biaya', sp['bab-3-f'], false, true)}
                {renderTocRow('G. Pelaksanaan Proses Pelatihan', sp['bab-3-g'], false, true)}

                <div style={{ height: 8 }} />

                {renderTocRow('BAB IV     EVALUASI PEMBELAJARAN & PENYELENGGARAAN', sp['bab-4'], true)}
                {renderTocRow('A. Rekapitulasi Evaluasi Peserta', sp['bab-4-a'], false, true)}
                {renderTocRow('B. Rekapitulasi Evaluasi Fasilitator', sp['bab-4-b'], false, true)}
                {renderTocRow('C. Rekapitulasi Evaluasi Penyelenggara', sp['bab-4-c'], false, true)}

                <div style={{ height: 8 }} />

                {renderTocRow('BAB V      KESIMPULAN DAN SARAN', sp['bab-5'], true)}
                {renderTocRow('A. Kesimpulan', sp['bab-5-a'], false, true)}
                {renderTocRow('B. Saran', sp['bab-5-b'], false, true)}

                <div style={{ height: 8 }} />

                {renderTocRow('BAB VI     PENUTUP', sp['bab-6'], true)}
                {tr.tampilkanLampiran &&
                  renderTocRow('LAMPIRAN-LAMPIRAN', appendixResult.lampiranStart, true)}
              </div>
            </div>
            {renderRunningFooter()}
          </article>
        );
      }

      case 'daftar-tabel-lampiran': {
        const sp = packedResult.sectionPages;
        return (
          <article
            key={spec.id}
            className="a4-sheet a4-sheet--fixed btcls-sheet"
            style={{
              width: paper.widthPx,
              minHeight: paper.heightPx,
              height: paper.heightPx,
            }}
          >
            <div className="btcls-sheet-body">
              <h2 className="btcls-section-center-title">DAFTAR TABEL</h2>
              <div className="btcls-toc-list" style={{ marginBottom: 36 }}>
                {renderTocRow(
                  `Table 2.1 ${tr.bab2JudulTabelProgram || 'Struktur Program Pelatihan'}`,
                  sp['tabel-2-1']
                )}
              </div>

              <h2 className="btcls-section-center-title">DAFTAR LAMPIRAN</h2>
              <div className="btcls-toc-list">
                {appendixResult.lampiranMeta.map((item, idx) => (
                  <React.Fragment key={idx}>
                    {renderTocRow(item.title, item.page)}
                  </React.Fragment>
                ))}
              </div>
            </div>
            {renderRunningFooter()}
          </article>
        );
      }

      case 'lampiran-cover':
        return (
          <article
            key={spec.id}
            className="a4-sheet a4-sheet--fixed btcls-sheet btcls-divider-sheet"
            style={{
              width: paper.widthPx,
              minHeight: paper.heightPx,
              height: paper.heightPx,
            }}
          >
            <div className="btcls-divider-top">
              <h2>LAMPIRAN-LAMPIRAN</h2>
            </div>
            <div className="btcls-divider-bottom">
              <p className="btcls-divider-org">{report.namaInstansi}</p>
            </div>
            {renderRunningFooter()}
          </article>
        );

      case 'divider':
        return (
          <article
            key={spec.id}
            className="a4-sheet a4-sheet--fixed btcls-sheet btcls-divider-sheet"
            style={{
              width: paper.widthPx,
              minHeight: paper.heightPx,
              height: paper.heightPx,
            }}
          >
            <div className="btcls-divider-top">
              {splitParagraphs(spec.divider.judulHalaman).map((line, idx) => (
                <h2 key={idx}>{line}</h2>
              ))}
              {spec.divider.subJudulHalaman.trim() && (
                <p>{spec.divider.subJudulHalaman}</p>
              )}
            </div>
            <div className="btcls-divider-bottom">
              <p className="btcls-divider-org">{report.namaInstansi}</p>
            </div>
            {renderRunningFooter()}
          </article>
        );

      case 'divider-photos':
        return (
          <article
            key={spec.id}
            className="a4-sheet a4-sheet--fixed btcls-sheet"
            style={{
              width: paper.widthPx,
              minHeight: paper.heightPx,
              height: paper.heightPx,
            }}
          >
            <div className="btcls-sheet-body">
              <table className="btcls-div-photo-table">
                <tbody>
                  {spec.divider.photos.slice(0, MAX_PHOTOS_PER_SKILL).map((ph, idx) => (
                    <tr key={ph.id}>
                      <td className="btcls-div-photo-td">
                        <img src={ph.dataUrl} alt={`Lampiran foto ${idx + 1}`} />
                      </td>
                    </tr>
                  ))}
                  {spec.divider.photoCaption.trim() && (
                    <tr>
                      <td className="btcls-div-photo-cap">{spec.divider.photoCaption}</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            {renderRunningFooter()}
          </article>
        );

      case 'nilai-divider':
        return (
          <article
            key={spec.id}
            className="a4-sheet a4-sheet--fixed btcls-sheet btcls-divider-sheet"
            style={{
              width: paper.widthPx,
              minHeight: paper.heightPx,
              height: paper.heightPx,
            }}
          >
            <div className="btcls-divider-top">
              {splitParagraphs(tr.pesertaNilaiTitle).map((line, idx) => (
                <h2 key={idx}>{line}</h2>
              ))}
            </div>
            <div className="btcls-divider-bottom">
              <p className="btcls-divider-org">{report.namaInstansi}</p>
            </div>
            {renderRunningFooter()}
          </article>
        );

      case 'nilai-table':
        return (
          <article
            key={spec.id}
            className="a4-sheet a4-sheet--fixed btcls-sheet"
            style={{
              width: paper.widthPx,
              minHeight: paper.heightPx,
              height: paper.heightPx,
            }}
          >
            <div className="btcls-sheet-body">
              <table className="btcls-score-table">
                <thead>
                  <tr>
                    <th style={{ width: 32 }}>No</th>
                    <th>Nama</th>
                    <th style={{ width: 64 }}>Kemajuan (%)</th>
                    <th style={{ width: 58 }}>Nilai Kuis Pre Test</th>
                    <th style={{ width: 68 }}>Penilaian Praktik</th>
                    <th style={{ width: 58 }}>Nilai Final Quiz</th>
                    <th style={{ width: 56 }}>Nilai Akhir</th>
                    <th style={{ width: 68 }}>Status Kelulusan</th>
                  </tr>
                </thead>
                <tbody>
                  {spec.rows.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="btcls-td-center" style={{ padding: 14 }}>
                        Belum ada data peserta. Tambahkan peserta di tab 5. Lampiran.
                      </td>
                    </tr>
                  ) : (
                    spec.rows.map((r, idx) => (
                      <tr key={r.id}>
                        <td className="btcls-td-center">{spec.startNo + idx}</td>
                        <td>{r.nama}</td>
                        <td className="btcls-td-center">{r.kemajuan}</td>
                        <td className="btcls-td-center">{r.nilaiPreTest}</td>
                        <td className="btcls-td-center">{r.penilaianPraktik}</td>
                        <td className="btcls-td-center">{r.nilaiFinalQuiz}</td>
                        <td className="btcls-td-center">{r.nilaiAkhir}</td>
                        <td className="btcls-td-center">{r.statusKelulusan}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
            {renderRunningFooter()}
          </article>
        );

      case 'berita-divider':
        return (
          <article
            key={spec.id}
            className="a4-sheet a4-sheet--fixed btcls-sheet btcls-divider-sheet"
            style={{
              width: paper.widthPx,
              minHeight: paper.heightPx,
              height: paper.heightPx,
            }}
          >
            <div className="btcls-divider-top">
              <h2>LAMPIRAN BERITA ACARA</h2>
              <h2>SERAH TERIMA LAPORAN PELATIHAN</h2>
            </div>
            <div className="btcls-divider-bottom">
              <p className="btcls-divider-org">{report.namaInstansi}</p>
              {tr.taglineInstansi.trim() && (
                <p className="btcls-divider-tag">“{tr.taglineInstansi}”</p>
              )}
            </div>
            {renderRunningFooter()}
          </article>
        );

      case 'berita-acara': {
        const ba = tr.beritaAcara;
        return (
          <article
            key={spec.id}
            className="a4-sheet a4-sheet--fixed btcls-sheet"
            style={{
              width: paper.widthPx,
              minHeight: paper.heightPx,
              height: paper.heightPx,
            }}
          >
            <div className="btcls-sheet-body">
              <div className="btcls-ba-kop">
                <p className="btcls-ba-kop-org">{ba.kopInstansi}</p>
                <p className="btcls-ba-kop-addr">{ba.kopAlamat}</p>
                <p className="btcls-ba-kop-contact">{ba.kopKontak}</p>
              </div>

              <div className="btcls-ba-title">
                <p>{ba.judulBaris1}</p>
                <p>{ba.judulBaris2}</p>
                <p>{ba.judulBaris3}</p>
                <p>{ba.judulBaris4}</p>
                <p>{ba.judulBaris5}</p>
              </div>

              <p className="btcls-p btcls-p--indent">{ba.paragrafPembuka}</p>

              <table className="btcls-ba-meta">
                <tbody>
                  <tr>
                    <td style={{ width: 140 }}>Nama</td>
                    <td style={{ width: 14 }}>:</td>
                    <td>{ba.namaPenyerah}</td>
                  </tr>
                  <tr>
                    <td>Jabatan</td>
                    <td>:</td>
                    <td>{ba.jabatanPenyerah}</td>
                  </tr>
                  <tr>
                    <td>Tempat pelatihan</td>
                    <td>:</td>
                    <td>{ba.tempatPelatihan}</td>
                  </tr>
                  <tr>
                    <td>Tanggal Pelatihan</td>
                    <td>:</td>
                    <td>{ba.tanggalPelatihan}</td>
                  </tr>
                </tbody>
              </table>

              <p className="btcls-p btcls-p--indent">{ba.paragrafPenerima}</p>
              <p className="btcls-p btcls-p--indent">{ba.paragrafPenutup}</p>

              <div className="btcls-ba-sign-head">
                <p>{ba.kotaTanggal}</p>
                <p className="btcls-bold">{ba.instansiPenutup}</p>
              </div>

              <div className="btcls-ba-sign-two">
                <div className="btcls-sign-col">
                  <p>{ba.dibuatOlehLabel}</p>
                  <div className="btcls-sign-img-box" />
                  <p className="btcls-sign-name">{ba.dibuatOlehNama}</p>
                  <p>{ba.dibuatOlehJabatan}</p>
                </div>
                <div className="btcls-sign-col">
                  <p>{ba.disetujuiOlehLabel}</p>
                  <div className="btcls-sign-img-box" />
                  <p className="btcls-sign-name">{ba.disetujuiOlehNama}</p>
                  <p>{ba.disetujuiOlehJabatan}</p>
                </div>
              </div>

              <div className="btcls-ba-sign-one">
                <div className="btcls-sign-col">
                  <p>{ba.diterimaOlehLabel}</p>
                  <div className="btcls-sign-img-box" />
                  <p className="btcls-sign-name">{ba.diterimaOlehNama}</p>
                  <p>{ba.diterimaOlehJabatan}</p>
                </div>
              </div>
            </div>
            {renderRunningFooter()}
          </article>
        );
      }

      case 'terimakasih':
        return (
          <article
            key={spec.id}
            className="a4-sheet a4-sheet--fixed btcls-sheet btcls-divider-sheet"
            style={{
              width: paper.widthPx,
              minHeight: paper.heightPx,
              height: paper.heightPx,
            }}
          >
            <div className="btcls-divider-top">
              <h2>-TERIMAKASIH-</h2>
            </div>
            <div className="btcls-divider-bottom">
              <p className="btcls-divider-org">{report.namaInstansi}</p>
              {tr.akreditasiLabel.trim() && (
                <p className="btcls-bold" style={{ margin: '4px 0' }}>
                  {tr.akreditasiLabel}
                </p>
              )}
              {report.alamatInstansi.trim() && (
                <p style={{ margin: '2px 0', fontSize: 12 }}>{report.alamatInstansi}</p>
              )}
              {tr.telpInstansi.trim() && (
                <p style={{ margin: '2px 0', fontSize: 12 }}>Telp.: {tr.telpInstansi}</p>
              )}
              {tr.emailInstansi.trim() && (
                <p style={{ margin: '2px 0', fontSize: 12 }}>
                  Email: <em>{tr.emailInstansi}</em>
                </p>
              )}
            </div>
            {renderRunningFooter()}
          </article>
        );
    }
  };

  return (
    <>
      {/* Off-screen measurement host untuk menghitung tinggi blok sebenarnya */}
      <div
        ref={measureRef}
        aria-hidden="true"
        className="btcls-measure-host"
        style={{ width: printableWidthPx }}
      >
        {flowBlocks.map((blk) => renderSingleMeasureBlock(blk))}
      </div>

      {/* 1. Halaman Judul (Cover) */}
      {tr.tampilkanCover && renderFixedPage({ id: 'fixed-cover', kind: 'cover' })}

      {/* 2. Kata Pengantar */}
      {packedResult.frontPages.map((pgBlocks, idx) => (
        <article
          key={`front-${idx}`}
          className="a4-sheet a4-sheet--fixed btcls-sheet"
          style={{
            width: paper.widthPx,
            minHeight: paper.heightPx,
            height: paper.heightPx,
          }}
        >
          <div className="btcls-sheet-body">{renderPageBlocks(pgBlocks)}</div>
          {renderRunningFooter()}
        </article>
      ))}

      {/* 3. Daftar Isi & Daftar Tabel / Lampiran */}
      {tr.tampilkanDaftarIsi && (
        <>
          {renderFixedPage({
            id: 'fixed-daftar-isi',
            kind: 'daftar-isi',
            romanLabel: daftarIsiRoman,
          })}
          {renderFixedPage({
            id: 'fixed-daftar-tbl-lamp',
            kind: 'daftar-tabel-lampiran',
            romanLabel: daftarTabelRoman,
          })}
        </>
      )}

      {/* 4. Isi Laporan (BAB I s.d BAB VI) */}
      {packedResult.bodyPages.map((pgBlocks, idx) => (
        <article
          key={`body-${idx}`}
          className="a4-sheet a4-sheet--fixed btcls-sheet"
          style={{
            width: paper.widthPx,
            minHeight: paper.heightPx,
            height: paper.heightPx,
          }}
        >
          <div className="btcls-sheet-body">{renderPageBlocks(pgBlocks)}</div>
          {renderRunningFooter()}
        </article>
      ))}

      {/* 5. Lampiran-Lampiran & Halaman Penutup */}
      {appendixResult.pages.map((spec) => renderFixedPage(spec))}
    </>
  );
};
