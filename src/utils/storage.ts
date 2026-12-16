import { ActivityReport, DocumentKind, MAX_PHOTOS_PER_SKILL, ReportDraftMeta } from '../types/report';
import {
  countArchiveReportPhotos,
  normalizeArchiveReportData,
} from './archivePreset';
import { createDefaultKkmnReportData } from './kkmnPreset';
import {
  countTrainingReportPhotos,
  countTrainingReportSessions,
  normalizeTrainingReportData,
} from './reportPreset';
import { createEmptyReport } from './sampleData';
import { createDefaultSuratTugasData } from './suratTugasPreset';

const STORAGE_KEY = 'laporkit_drafts_v1';
const ACTIVE_ID_KEY = 'laporkit_active_id_v1';

function normalizeDocType(rawDocType: unknown): DocumentKind {
  if (rawDocType === 'surat-tugas-fasil') return 'surat-tugas-fasil';
  if (rawDocType === 'laporan-arsip-kkmn') return 'laporan-arsip-kkmn';
  if (rawDocType === 'laporan-kkmn') return 'laporan-kkmn';
  return 'laporan-kegiatan';
}

function normalizeDraft(raw: Partial<ActivityReport>): ActivityReport {
  const base = createEmptyReport();
  const normalizedTemplate = raw.template === 'compact' ? 'compact' : 'formal';
  const defaultSurat = createDefaultSuratTugasData();
  const rawSurat = raw.suratTugas;
  return {
    ...base,
    ...raw,
    docType: normalizeDocType(raw.docType),
    template: normalizedTemplate,
    paperSize: raw.paperSize ?? base.paperSize,
    kegiatanSectionTitle: raw.kegiatanSectionTitle ?? base.kegiatanSectionTitle,
    kegiatanItems: Array.isArray(raw.kegiatanItems)
      ? raw.kegiatanItems.map((sk) => ({
          ...sk,
          photos: Array.isArray(sk.photos) ? sk.photos.slice(0, MAX_PHOTOS_PER_SKILL) : [],
        }))
      : [],
    rundown: Array.isArray(raw.rundown) ? raw.rundown : [],
    photos: Array.isArray(raw.photos) ? raw.photos : [],
    pihak1: { ...base.pihak1, ...(raw.pihak1 ?? {}) },
    pihak2: { ...base.pihak2, ...(raw.pihak2 ?? {}) },
    trainingReport: normalizeTrainingReportData(raw.trainingReport),
    kkmnReport: normalizeTrainingReportData(raw.kkmnReport, createDefaultKkmnReportData(false)),
    archiveReport: normalizeArchiveReportData(raw.archiveReport),
    suratTugas: rawSurat
      ? {
          ...defaultSurat,
          ...rawSurat,
          kopLogoDataUrl:
            typeof rawSurat.kopLogoDataUrl === 'string' &&
            rawSurat.kopLogoDataUrl.startsWith('data:')
              ? rawSurat.kopLogoDataUrl
              : defaultSurat.kopLogoDataUrl,
          kopImageDataUrl:
            typeof rawSurat.kopImageDataUrl === 'string' &&
            rawSurat.kopImageDataUrl.startsWith('data:')
              ? rawSurat.kopImageDataUrl
              : defaultSurat.kopImageDataUrl,
          watermarkDataUrl:
            typeof rawSurat.watermarkDataUrl === 'string' &&
            rawSurat.watermarkDataUrl.startsWith('data:')
              ? rawSurat.watermarkDataUrl
              : defaultSurat.watermarkDataUrl,
          assignees: Array.isArray(rawSurat.assignees)
            ? rawSurat.assignees
            : defaultSurat.assignees,
          jadwalDays: Array.isArray(rawSurat.jadwalDays)
            ? rawSurat.jadwalDays
            : defaultSurat.jadwalDays,
        }
      : defaultSurat,
  };
}

export function loadAllDrafts(): ActivityReport[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.map((item) => normalizeDraft(item as Partial<ActivityReport>));
  } catch {
    return [];
  }
}

export function saveAllDrafts(drafts: ActivityReport[]): { ok: boolean; error?: string } {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(drafts));
    return { ok: true };
  } catch (err) {
    const message =
      err instanceof Error && err.name === 'QuotaExceededError'
        ? 'Penyimpanan browser penuh. Kurangi jumlah foto jika ingin menyimpan lebih banyak draft.'
        : 'Gagal menyimpan draft ke penyimpanan lokal.';
    return { ok: false, error: message };
  }
}

export function loadInitialReport(): { active: ActivityReport; drafts: ActivityReport[] } {
  const drafts = loadAllDrafts();
  if (drafts.length === 0) {
    const initial = createEmptyReport();
    return { active: initial, drafts: [initial] };
  }

  const activeId = localStorage.getItem(ACTIVE_ID_KEY);
  const found = drafts.find((d) => d.id === activeId) ?? drafts[0];
  return { active: found, drafts };
}

export function saveActiveReportId(id: string): void {
  try {
    localStorage.setItem(ACTIVE_ID_KEY, id);
  } catch {
    // ignore storage access issues
  }
}

export function extractDraftMeta(drafts: ActivityReport[]): ReportDraftMeta[] {
  return drafts
    .map((d) => {
      const isSurat = d.docType === 'surat-tugas-fasil';
      const isArsip = d.docType === 'laporan-arsip-kkmn';
      const isKkmn = d.docType === 'laporan-kkmn';
      if (isArsip) {
        const ar = normalizeArchiveReportData(d.archiveReport);
        return {
          id: d.id,
          judulKegiatan:
            [ar.coverBaris2, ar.coverAngkatan].filter(Boolean).join(' ') ||
            'Arsip KKMN Kelas A',
          namaInstansi: ar.panitiaKerjasama || 'LPKBN × PT. Darussalam Sepakat Mandiri',
          updatedAt: d.updatedAt,
          photoCount: countArchiveReportPhotos(ar),
          skillCount: ar.nilaiPesertaRows.length,
        };
      }
      const tr = isKkmn
        ? normalizeTrainingReportData(d.kkmnReport, createDefaultKkmnReportData(false))
        : normalizeTrainingReportData(d.trainingReport);
      return {
        id: d.id,
        judulKegiatan: isSurat
          ? `Surat Tugas ${d.suratTugas.nomorSurat || '(Baru)'}`
          : tr.coverJudulPelatihan.trim() || d.judulKegiatan.trim() || 'Laporan Tanpa Judul',
        namaInstansi: isSurat
          ? d.suratTugas.kopNamaPerusahaan || 'PT. Darussalam Sepakat Mandiri'
          : d.namaInstansi.trim() || 'Instansi belum diisi',
        updatedAt: d.updatedAt,
        photoCount: isSurat ? 0 : countTrainingReportPhotos(tr),
        skillCount: isSurat
          ? d.suratTugas.assignees.length
          : countTrainingReportSessions(tr),
      };
    })
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
}
