import React, { useRef, useState } from 'react';
import {
  Building2,
  ChevronLeft,
  ChevronRight,
  FilePlus2,
  FileText,
  FolderOpen,
  PenTool,
  Plus,
  RotateCcw,
  Trash2,
  Upload,
} from 'lucide-react';
import logoDsmCubeDataUrl from '../assets/logo-dsm-cube.png?inline';
import logoDsmDataUrl from '../assets/logo-dsm.png?inline';
import {
  ActivityReport,
  ArchiveReportData,
  CurriculumCategory,
  CurriculumItem,
  DocumentKind,
  Signatory,
  SuratTugasData,
  TrainingReportData,
} from '../types/report';
import { compressImageFile, isAcceptedImageFile } from '../utils/image';
import { createDefaultKkmnCurriculum } from '../utils/kkmnPreset';
import {
  countTrainingReportSessions,
  createDefaultCurriculum,
  getActiveTrainingReport,
  sumCurriculumByCategory,
} from '../utils/reportPreset';
import { generateId } from '../utils/sampleData';
import { AppendixEditor } from './AppendixEditor';
import { ArchiveReportEditor, ArchiveReportTab } from './ArchiveReportEditor';
import { SuratTugasEditor, SuratTugasTab } from './SuratTugasEditor';
import { TrainingExecutionEditor } from './TrainingExecutionEditor';

export type EditorTab = 'cover' | 'bab12' | 'bab3' | 'bab46' | 'lampiran';

interface EditorPanelProps {
  report: ActivityReport;
  activeTab: EditorTab;
  suratTugasTab: SuratTugasTab;
  archiveTab: ArchiveReportTab;
  draftCount: number;
  onTabChange: (tab: EditorTab) => void;
  onSuratTugasTabChange: (tab: SuratTugasTab) => void;
  onArchiveTabChange: (tab: ArchiveReportTab) => void;
  onDocTypeChange: (docType: DocumentKind) => void;
  onUpdate: (patch: Partial<ActivityReport>) => void;
  onUpdateTrainingReport: (patch: Partial<TrainingReportData>) => void;
  onUpdateArchiveReport: (patch: Partial<ArchiveReportData>) => void;
  onUpdateSuratTugas: (patch: Partial<SuratTugasData>) => void;
  onOpenDrafts: () => void;
  onCreateNew: () => void;
  onLoadSample: () => void;
  onResetCurrent: () => void;
  onError: (msg: string) => void;
}

const TAB_ORDER: EditorTab[] = ['cover', 'bab12', 'bab3', 'bab46', 'lampiran'];

interface StringListEditorProps {
  label: string;
  items: string[];
  prefixType: 'alpha' | 'number';
  onChange: (next: string[]) => void;
  placeholder?: string;
}

const StringListEditor: React.FC<StringListEditorProps> = ({
  label,
  items,
  prefixType,
  onChange,
  placeholder,
}) => {
  const letters = 'abcdefghijklmnopqrstuvwxyz';
  return (
    <div className="field">
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 4,
        }}
      >
        <span className="field-label">{label}</span>
        <button
          type="button"
          className="btn btn-sm"
          onClick={() => onChange([...items, ''])}
        >
          <Plus size={14} />
          <span>Tambah Poin</span>
        </button>
      </div>
      <div className="rundown-list">
        {items.map((val, idx) => (
          <div key={idx} style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
            <span className="field-hint" style={{ minWidth: 18 }}>
              {prefixType === 'alpha' ? `${letters[idx % letters.length]}.` : `${idx + 1}.`}
            </span>
            <input
              type="text"
              className="input"
              value={val}
              placeholder={placeholder}
              onChange={(e) => {
                const next = [...items];
                next[idx] = e.target.value;
                onChange(next);
              }}
            />
            <button
              type="button"
              className="btn btn-sm btn-danger-ghost"
              onClick={() => onChange(items.filter((_, i) => i !== idx))}
              aria-label={`Hapus poin ${idx + 1}`}
            >
              <Trash2 size={14} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export const EditorPanel: React.FC<EditorPanelProps> = ({
  report,
  activeTab,
  suratTugasTab,
  archiveTab,
  draftCount,
  onTabChange,
  onSuratTugasTabChange,
  onArchiveTabChange,
  onDocTypeChange,
  onUpdate,
  onUpdateTrainingReport,
  onUpdateArchiveReport,
  onUpdateSuratTugas,
  onOpenDrafts,
  onCreateNew,
  onLoadSample,
  onResetCurrent,
  onError,
}) => {
  const logoInputRef = useRef<HTMLInputElement | null>(null);
  const kpSignInputRef = useRef<HTMLInputElement | null>(null);
  const sign1InputRef = useRef<HTMLInputElement | null>(null);
  const sign2InputRef = useRef<HTMLInputElement | null>(null);
  const [bab12Section, setBab12Section] = useState<'bab1' | 'bab2'>('bab1');

  const isKkmn = report.docType === 'laporan-kkmn';
  const tr = getActiveTrainingReport(report);
  const sessionCount = countTrainingReportSessions(tr);

  const handleAssetUpload = async (
    file: File | undefined,
    onLoaded: (dataUrl: string) => void
  ) => {
    if (!file) return;
    if (!isAcceptedImageFile(file)) {
      onError('Format gambar harus JPG, PNG, atau WEBP.');
      return;
    }
    try {
      const { dataUrl } = await compressImageFile(file, {
        maxWidth: 600,
        maxHeight: 400,
        quality: 0.9,
        preservePng: true,
      });
      onLoaded(dataUrl);
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Gagal membaca file gambar.');
    }
  };

  const updateSignatory = (key: 'pihak1' | 'pihak2', patch: Partial<Signatory>) => {
    onUpdate({
      [key]: { ...report[key], ...patch },
    });
  };

  const updateCurriculumItem = (id: string, patch: Partial<CurriculumItem>) => {
    onUpdateTrainingReport({
      bab2StrukturProgram: tr.bab2StrukturProgram.map((c) =>
        c.id === id ? { ...c, ...patch } : c
      ),
    });
  };

  const addCurriculumItem = (kategori: CurriculumCategory) => {
    const newItem: CurriculumItem = {
      id: generateId('cur'),
      kategori,
      materi: '',
      waktuT: '1',
      waktuP: '0',
      waktuPL: '0',
    };
    onUpdateTrainingReport({
      bab2StrukturProgram: [...tr.bab2StrukturProgram, newItem],
    });
  };

  const currentIndex = Math.max(0, TAB_ORDER.indexOf(activeTab));
  const totalCur = sumCurriculumByCategory(tr.bab2StrukturProgram);

  return (
    <aside className="editor-pane" aria-label="Formulir Laporan">
      <div className="editor-action-bar" role="toolbar" aria-label="Kelola draft laporan">
        <div className="editor-action-group">
          <button
            type="button"
            className="btn btn-sm"
            onClick={onOpenDrafts}
            title="Lihat semua draft laporan tersimpan"
          >
            <FolderOpen size={14} aria-hidden="true" />
            <span>Draft ({draftCount})</span>
          </button>
          <button
            type="button"
            className="btn btn-sm"
            onClick={onCreateNew}
            title="Buat laporan baru"
          >
            <FilePlus2 size={14} aria-hidden="true" />
            <span>Baru</span>
          </button>
          <button
            type="button"
            className="btn btn-sm btn-soft"
            onClick={onLoadSample}
            title={
              isKkmn
                ? 'Isi contoh Dokumen Laporan KKMN lengkap (maks. 2 foto per skill station)'
                : report.docType === 'surat-tugas-fasil'
                  ? 'Isi contoh Surat Tugas Fasilitator lengkap'
                  : 'Isi contoh Dokumen Laporan BTCLS lengkap (maks. 2 foto per skill station)'
            }
          >
            <FileText size={14} aria-hidden="true" />
            <span>Isi Contoh</span>
          </button>
        </div>
        <button
          type="button"
          className="btn btn-sm btn-danger-ghost"
          onClick={onResetCurrent}
          title="Kosongkan seluruh isian dokumen aktif"
        >
          <RotateCcw size={14} aria-hidden="true" />
          <span>Reset</span>
        </button>
      </div>

      <div className="doc-kind-switcher" role="tablist" aria-label="Pilih template dokumen">
        <button
          type="button"
          role="tab"
          aria-selected={report.docType === 'laporan-kegiatan'}
          className={`doc-kind-btn${
            report.docType === 'laporan-kegiatan' ? ' is-active' : ''
          }`}
          onClick={() => onDocTypeChange('laporan-kegiatan')}
        >
          Laporan BTCLS
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={report.docType === 'laporan-kkmn'}
          className={`doc-kind-btn${
            report.docType === 'laporan-kkmn' ? ' is-active' : ''
          }`}
          onClick={() => onDocTypeChange('laporan-kkmn')}
        >
          Laporan KKMN
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={report.docType === 'laporan-arsip-kkmn'}
          className={`doc-kind-btn${
            report.docType === 'laporan-arsip-kkmn' ? ' is-active' : ''
          }`}
          onClick={() => onDocTypeChange('laporan-arsip-kkmn')}
        >
          Arsip KKMN
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={report.docType === 'surat-tugas-fasil'}
          className={`doc-kind-btn${
            report.docType === 'surat-tugas-fasil' ? ' is-active' : ''
          }`}
          onClick={() => onDocTypeChange('surat-tugas-fasil')}
        >
          Surat Tugas Fasil
        </button>
      </div>

      {report.docType === 'surat-tugas-fasil' ? (
        <SuratTugasEditor
          data={report.suratTugas}
          activeTab={suratTugasTab}
          onTabChange={onSuratTugasTabChange}
          onChange={onUpdateSuratTugas}
          onError={onError}
        />
      ) : report.docType === 'laporan-arsip-kkmn' ? (
        <ArchiveReportEditor
          data={report.archiveReport}
          activeTab={archiveTab}
          onTabChange={onArchiveTabChange}
          onChange={onUpdateArchiveReport}
          onError={onError}
        />
      ) : (
        <>
          <nav className="editor-tabs" aria-label="Tahapan pengisian laporan">
            <button
              type="button"
              className={`editor-tab${activeTab === 'cover' ? ' is-active' : ''}`}
              onClick={() => onTabChange('cover')}
            >
              <span className="editor-tab-num">01</span>
              <span>Cover</span>
            </button>
            <button
              type="button"
              className={`editor-tab${activeTab === 'bab12' ? ' is-active' : ''}`}
              onClick={() => onTabChange('bab12')}
            >
              <span className="editor-tab-num">02</span>
              <span>BAB I–II</span>
            </button>
            <button
              type="button"
              className={`editor-tab${activeTab === 'bab3' ? ' is-active' : ''}`}
              onClick={() => onTabChange('bab3')}
            >
              <span className="editor-tab-num">03</span>
              <span>BAB III</span>
              {sessionCount > 0 && <span className="tab-count">{sessionCount}</span>}
            </button>
            <button
              type="button"
              className={`editor-tab${activeTab === 'bab46' ? ' is-active' : ''}`}
              onClick={() => onTabChange('bab46')}
            >
              <span className="editor-tab-num">04</span>
              <span>BAB IV–VI</span>
            </button>
            <button
              type="button"
              className={`editor-tab${activeTab === 'lampiran' ? ' is-active' : ''}`}
              onClick={() => onTabChange('lampiran')}
            >
              <span className="editor-tab-num">05</span>
              <span>Lampiran</span>
            </button>
          </nav>

          <div className="editor-scroll">
            {activeTab === 'cover' && (
              <div>
                <h2 className="editor-section-title">Halaman Judul (Cover) &amp; Pengantar</h2>

                <div className="field" style={{ display: 'flex', flexDirection: 'row', gap: 16 }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13 }}>
                    <input
                      type="checkbox"
                      checked={tr.tampilkanCover}
                      onChange={(e) =>
                        onUpdateTrainingReport({ tampilkanCover: e.target.checked })
                      }
                    />
                    <span>Tampilkan Cover</span>
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13 }}>
                    <input
                      type="checkbox"
                      checked={tr.tampilkanDaftarIsi}
                      onChange={(e) =>
                        onUpdateTrainingReport({ tampilkanDaftarIsi: e.target.checked })
                      }
                    />
                    <span>Daftar Isi Otomatis</span>
                  </label>
                </div>

                <div className="field">
                  <span className="field-label">Logo Lembaga di Halaman Cover</span>
                  <div className="inline-upload-row">
                    <div className="thumb-box">
                      {report.logoDataUrl ? (
                        <img src={report.logoDataUrl} alt="Logo instansi" />
                      ) : (
                        <Building2 size={20} style={{ color: 'var(--color-ink-muted)' }} />
                      )}
                    </div>
                    <input
                      ref={logoInputRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      hidden
                      onChange={(e) => {
                        void handleAssetUpload(e.target.files?.[0], (dataUrl) =>
                          onUpdate({ logoDataUrl: dataUrl })
                        );
                        e.target.value = '';
                      }}
                    />
                    <button
                      type="button"
                      className="btn btn-sm"
                      onClick={() => logoInputRef.current?.click()}
                    >
                      <Upload size={14} />
                      <span>{report.logoDataUrl ? 'Ganti Logo' : 'Upload Logo'}</span>
                    </button>
                    {report.logoDataUrl !== logoDsmCubeDataUrl && (
                      <button
                        type="button"
                        className="btn btn-sm btn-soft"
                        onClick={() => onUpdate({ logoDataUrl: logoDsmCubeDataUrl })}
                      >
                        Logo Kubus DSM
                      </button>
                    )}
                    {report.logoDataUrl !== logoDsmDataUrl && (
                      <button
                        type="button"
                        className="btn btn-sm btn-soft"
                        onClick={() => onUpdate({ logoDataUrl: logoDsmDataUrl })}
                      >
                        Logo DSM Panjang
                      </button>
                    )}
                    {report.logoDataUrl && (
                      <button
                        type="button"
                        className="btn btn-sm btn-danger-ghost"
                        onClick={() => onUpdate({ logoDataUrl: '' })}
                      >
                        Hapus
                      </button>
                    )}
                  </div>
                </div>

                <div className="field-grid" style={{ marginBottom: 14 }}>
                  <div className="field">
                    <label className="field-label">Label Atas Cover</label>
                    <input
                      type="text"
                      className="input"
                      value={tr.coverLabel}
                      onChange={(e) =>
                        onUpdateTrainingReport({ coverLabel: e.target.value })
                      }
                      placeholder="DOKUMEN LAPORAN"
                    />
                  </div>
                  <div className="field">
                    <label className="field-label">Kode Footer Kanan</label>
                    <input
                      type="text"
                      className="input"
                      value={tr.footerProgramCode}
                      onChange={(e) =>
                        onUpdateTrainingReport({ footerProgramCode: e.target.value })
                      }
                      placeholder={isKkmn ? 'K K M N' : 'B T C L S'}
                    />
                  </div>
                </div>

                <div className="field">
                  <label className="field-label">Judul Pelatihan (Cover)</label>
                  <input
                    type="text"
                    className="input"
                    value={tr.coverJudulPelatihan}
                    onChange={(e) => {
                      onUpdateTrainingReport({ coverJudulPelatihan: e.target.value });
                      onUpdate({ judulKegiatan: e.target.value });
                    }}
                    placeholder={
                      isKkmn
                        ? 'PELATIHAN KEWASPADAAN KEGAWATDARURATAN MATERNAL DAN NEONATAL (KKMN)'
                        : 'PELATIHAN BASIC TRAUMA CARDIAC LIFE SUPPORT (BTCLS)'
                    }
                  />
                </div>

                <div className="field">
                  <label className="field-label">Penyelenggara / Mitra (Cover)</label>
                  <input
                    type="text"
                    className="input"
                    value={tr.coverMitra}
                    onChange={(e) =>
                      onUpdateTrainingReport({ coverMitra: e.target.value })
                    }
                    placeholder="PUSDIKLATKES DARUSSALAM SEPAKAT MANDIRI"
                  />
                </div>

                <div className="field-grid" style={{ marginBottom: 14 }}>
                  <div className="field">
                    <label className="field-label">Gelombang / Angkatan</label>
                    <input
                      type="text"
                      className="input"
                      value={tr.coverGelombang}
                      onChange={(e) =>
                        onUpdateTrainingReport({ coverGelombang: e.target.value })
                      }
                      placeholder="GELOMBANG I (ANGKATAN 1)"
                    />
                  </div>
                  <div className="field">
                    <label className="field-label">Rentang Tanggal (Cover)</label>
                    <input
                      type="text"
                      className="input"
                      value={tr.coverTanggal}
                      onChange={(e) =>
                        onUpdateTrainingReport({ coverTanggal: e.target.value })
                      }
                      placeholder="16 S.D 21 JULI 2026"
                    />
                  </div>
                </div>

                <div className="field">
                  <label className="field-label">Nama Lembaga (Bawah Cover &amp; Footer)</label>
                  <input
                    type="text"
                    className="input"
                    value={report.namaInstansi}
                    onChange={(e) => onUpdate({ namaInstansi: e.target.value })}
                  />
                </div>

                <div className="field">
                  <label className="field-label">Keterangan Akreditasi (Bawah Cover)</label>
                  <input
                    type="text"
                    className="input"
                    value={tr.akreditasiLabel}
                    onChange={(e) =>
                      onUpdateTrainingReport({ akreditasiLabel: e.target.value })
                    }
                  />
                </div>

                <div className="field">
                  <label className="field-label">Alamat Lembaga</label>
                  <textarea
                    className="textarea"
                    style={{ minHeight: 56 }}
                    value={report.alamatInstansi}
                    onChange={(e) => onUpdate({ alamatInstansi: e.target.value })}
                  />
                </div>

                <div className="field-grid" style={{ marginBottom: 14 }}>
                  <div className="field">
                    <label className="field-label">Email</label>
                    <input
                      type="text"
                      className="input"
                      value={tr.emailInstansi}
                      onChange={(e) =>
                        onUpdateTrainingReport({ emailInstansi: e.target.value })
                      }
                    />
                  </div>
                  <div className="field">
                    <label className="field-label">Telepon / HP</label>
                    <input
                      type="text"
                      className="input"
                      value={tr.telpInstansi}
                      onChange={(e) =>
                        onUpdateTrainingReport({ telpInstansi: e.target.value })
                      }
                    />
                  </div>
                </div>

                <hr className="editor-divider" />

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: 12,
                  }}
                >
                  <h3 className="editor-section-title" style={{ margin: 0, border: 0, padding: 0 }}>
                    Kata Pengantar
                  </h3>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13 }}>
                    <input
                      type="checkbox"
                      checked={tr.tampilkanKataPengantar}
                      onChange={(e) =>
                        onUpdateTrainingReport({ tampilkanKataPengantar: e.target.checked })
                      }
                    />
                    <span>Tampilkan</span>
                  </label>
                </div>

                {tr.tampilkanKataPengantar && (
                  <>
                    <div className="field">
                      <label className="field-label">Isi Kata Pengantar (Paragraf dipisah baris baru)</label>
                      <textarea
                        className="textarea"
                        style={{ minHeight: 150 }}
                        value={tr.kataPengantarIsi}
                        onChange={(e) =>
                          onUpdateTrainingReport({ kataPengantarIsi: e.target.value })
                        }
                      />
                    </div>
                    <div className="field-grid" style={{ marginBottom: 12 }}>
                      <div className="field">
                        <label className="field-label">Kota &amp; Tanggal</label>
                        <input
                          type="text"
                          className="input"
                          value={tr.kataPengantarKotaTanggal}
                          onChange={(e) =>
                            onUpdateTrainingReport({
                              kataPengantarKotaTanggal: e.target.value,
                            })
                          }
                        />
                      </div>
                      <div className="field">
                        <label className="field-label">Instansi Pengantar</label>
                        <input
                          type="text"
                          className="input"
                          value={tr.kataPengantarInstansi}
                          onChange={(e) =>
                            onUpdateTrainingReport({ kataPengantarInstansi: e.target.value })
                          }
                        />
                      </div>
                      <div className="field">
                        <label className="field-label">Nama Penandatangan</label>
                        <input
                          type="text"
                          className="input"
                          value={tr.kataPengantarNama}
                          onChange={(e) =>
                            onUpdateTrainingReport({ kataPengantarNama: e.target.value })
                          }
                        />
                      </div>
                      <div className="field">
                        <label className="field-label">Jabatan</label>
                        <input
                          type="text"
                          className="input"
                          value={tr.kataPengantarJabatan}
                          onChange={(e) =>
                            onUpdateTrainingReport({ kataPengantarJabatan: e.target.value })
                          }
                        />
                      </div>
                    </div>

                    <div className="field">
                      <span className="field-label">Gambar TTD Kata Pengantar (Opsional)</span>
                      <div className="inline-upload-row">
                        <div className="thumb-box">
                          {tr.kataPengantarTtdDataUrl ? (
                            <img src={tr.kataPengantarTtdDataUrl} alt="TTD Kata Pengantar" />
                          ) : (
                            <PenTool size={18} style={{ color: 'var(--color-ink-muted)' }} />
                          )}
                        </div>
                        <input
                          ref={kpSignInputRef}
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          hidden
                          onChange={(e) => {
                            void handleAssetUpload(e.target.files?.[0], (dataUrl) =>
                              onUpdateTrainingReport({ kataPengantarTtdDataUrl: dataUrl })
                            );
                            e.target.value = '';
                          }}
                        />
                        <button
                          type="button"
                          className="btn btn-sm"
                          onClick={() => kpSignInputRef.current?.click()}
                        >
                          <Upload size={14} />
                          <span>{tr.kataPengantarTtdDataUrl ? 'Ganti TTD' : 'Upload TTD'}</span>
                        </button>
                        {tr.kataPengantarTtdDataUrl && (
                          <button
                            type="button"
                            className="btn btn-sm btn-danger-ghost"
                            onClick={() =>
                              onUpdateTrainingReport({ kataPengantarTtdDataUrl: '' })
                            }
                          >
                            Hapus
                          </button>
                        )}
                      </div>
                    </div>
                  </>
                )}
              </div>
            )}

            {activeTab === 'bab12' && (
              <div>
                <div className="st-subtabs">
                  <button
                    type="button"
                    className={`st-subtab-btn${bab12Section === 'bab1' ? ' is-active' : ''}`}
                    onClick={() => setBab12Section('bab1')}
                  >
                    BAB I — Pendahuluan
                  </button>
                  <button
                    type="button"
                    className={`st-subtab-btn${bab12Section === 'bab2' ? ' is-active' : ''}`}
                    onClick={() => setBab12Section('bab2')}
                  >
                    BAB II — Persiapan &amp; Kurikulum
                  </button>
                </div>

                {bab12Section === 'bab1' ? (
                  <div>
                    <h2 className="editor-section-title">BAB I — Pendahuluan</h2>
                    <div className="field">
                      <label className="field-label">A. Latar Belakang</label>
                      <textarea
                        className="textarea"
                        style={{ minHeight: 150 }}
                        value={tr.bab1LatarBelakang}
                        onChange={(e) =>
                          onUpdateTrainingReport({ bab1LatarBelakang: e.target.value })
                        }
                      />
                    </div>
                    <div className="field">
                      <label className="field-label">B.1 Tujuan Umum</label>
                      <textarea
                        className="textarea"
                        style={{ minHeight: 68 }}
                        value={tr.bab1TujuanUmum}
                        onChange={(e) =>
                          onUpdateTrainingReport({ bab1TujuanUmum: e.target.value })
                        }
                      />
                    </div>
                    <StringListEditor
                      label="B.2 Tujuan Khusus"
                      items={tr.bab1TujuanKhusus}
                      prefixType="alpha"
                      onChange={(bab1TujuanKhusus) =>
                        onUpdateTrainingReport({ bab1TujuanKhusus })
                      }
                    />
                    <StringListEditor
                      label="C. Tujuan Penulisan Laporan"
                      items={tr.bab1TujuanPenulisan}
                      prefixType="alpha"
                      onChange={(bab1TujuanPenulisan) =>
                        onUpdateTrainingReport({ bab1TujuanPenulisan })
                      }
                    />
                  </div>
                ) : (
                  <div>
                    <h2 className="editor-section-title">BAB II — Persiapan Pelatihan</h2>
                    <div className="field">
                      <label className="field-label">A. Pengantar Persiapan Teknis</label>
                      <textarea
                        className="textarea"
                        style={{ minHeight: 64 }}
                        value={tr.bab2PersiapanTeknisIntro}
                        onChange={(e) =>
                          onUpdateTrainingReport({ bab2PersiapanTeknisIntro: e.target.value })
                        }
                      />
                    </div>
                    <StringListEditor
                      label="Daftar Persiapan Teknis"
                      items={tr.bab2PersiapanTeknisList}
                      prefixType="number"
                      onChange={(bab2PersiapanTeknisList) =>
                        onUpdateTrainingReport({ bab2PersiapanTeknisList })
                      }
                    />

                    <div className="rundown-row" style={{ marginBottom: 16 }}>
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          gap: 8,
                        }}
                      >
                        <strong style={{ fontSize: 13 }}>
                          Tabel 2.1 Struktur Program (Total: {totalCur.jml} JPL)
                        </strong>
                        <button
                          type="button"
                          className="btn btn-sm btn-soft"
                          onClick={() =>
                            onUpdateTrainingReport({
                              bab2StrukturProgram: isKkmn
                                ? createDefaultKkmnCurriculum()
                                : createDefaultCurriculum(),
                            })
                          }
                        >
                          {isKkmn ? 'Reset Kurikulum KKMN' : 'Reset Kurikulum BTCLS'}
                        </button>
                      </div>
                      <input
                        type="text"
                        className="input"
                        value={tr.bab2JudulTabelProgram}
                        onChange={(e) =>
                          onUpdateTrainingReport({ bab2JudulTabelProgram: e.target.value })
                        }
                        placeholder={
                          isKkmn
                            ? 'Struktur Program Pelatihan KKMN'
                            : 'Struktur Program Pelatihan BTCLS'
                        }
                      />

                      {(
                        [
                          ['dasar', 'A. Mata Pelatihan Dasar'],
                          ['inti', 'B. Mata Pelatihan Inti'],
                          ['penunjang', 'C. Materi Penunjang'],
                        ] as Array<[CurriculumCategory, string]>
                      ).map(([cat, title]) => {
                        const rows = tr.bab2StrukturProgram.filter((c) => c.kategori === cat);
                        const sub = sumCurriculumByCategory(tr.bab2StrukturProgram, cat);
                        return (
                          <div key={cat} style={{ marginTop: 8 }}>
                            <div
                              style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                marginBottom: 6,
                              }}
                            >
                              <span className="field-label">
                                {title} (Sub Total: {sub.jml} JPL)
                              </span>
                              <button
                                type="button"
                                className="btn btn-sm"
                                onClick={() => addCurriculumItem(cat)}
                              >
                                <Plus size={13} />
                                <span>Tambah</span>
                              </button>
                            </div>
                            <div className="rundown-list">
                              {rows.map((item) => (
                                <div
                                  key={item.id}
                                  style={{
                                    display: 'grid',
                                    gridTemplateColumns: 'minmax(0, 1fr) 46px 46px 46px auto',
                                    gap: 6,
                                    alignItems: 'center',
                                  }}
                                >
                                  <input
                                    type="text"
                                    className="input"
                                    value={item.materi}
                                    onChange={(e) =>
                                      updateCurriculumItem(item.id, { materi: e.target.value })
                                    }
                                    placeholder="Nama materi..."
                                  />
                                  <input
                                    type="text"
                                    className="input"
                                    value={item.waktuT}
                                    onChange={(e) =>
                                      updateCurriculumItem(item.id, { waktuT: e.target.value })
                                    }
                                    title="Teori (T)"
                                    placeholder="T"
                                  />
                                  <input
                                    type="text"
                                    className="input"
                                    value={item.waktuP}
                                    onChange={(e) =>
                                      updateCurriculumItem(item.id, { waktuP: e.target.value })
                                    }
                                    title="Praktik (P)"
                                    placeholder="P"
                                  />
                                  <input
                                    type="text"
                                    className="input"
                                    value={item.waktuPL}
                                    onChange={(e) =>
                                      updateCurriculumItem(item.id, { waktuPL: e.target.value })
                                    }
                                    title="Praktik Lapangan (PL)"
                                    placeholder="PL"
                                  />
                                  <button
                                    type="button"
                                    className="btn btn-sm btn-danger-ghost"
                                    onClick={() =>
                                      onUpdateTrainingReport({
                                        bab2StrukturProgram: tr.bab2StrukturProgram.filter(
                                          (c) => c.id !== item.id
                                        ),
                                      })
                                    }
                                  >
                                    <Trash2 size={13} />
                                  </button>
                                </div>
                              ))}
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    <div className="field">
                      <label className="field-label">B. Pengantar Persiapan Administrasi</label>
                      <textarea
                        className="textarea"
                        style={{ minHeight: 68 }}
                        value={tr.bab2PersiapanAdminIntro}
                        onChange={(e) =>
                          onUpdateTrainingReport({ bab2PersiapanAdminIntro: e.target.value })
                        }
                      />
                    </div>
                    <StringListEditor
                      label="Daftar Persiapan Administrasi"
                      items={tr.bab2PersiapanAdminList}
                      prefixType="number"
                      onChange={(bab2PersiapanAdminList) =>
                        onUpdateTrainingReport({ bab2PersiapanAdminList })
                      }
                    />
                    <StringListEditor
                      label="C. Persiapan Sarana dan Prasarana"
                      items={tr.bab2PersiapanSaranaList}
                      prefixType="number"
                      onChange={(bab2PersiapanSaranaList) =>
                        onUpdateTrainingReport({ bab2PersiapanSaranaList })
                      }
                    />
                  </div>
                )}
              </div>
            )}

            {activeTab === 'bab3' && (
              <TrainingExecutionEditor
                data={tr}
                programKind={isKkmn ? 'kkmn' : 'btcls'}
                onChange={onUpdateTrainingReport}
                onError={onError}
              />
            )}

            {activeTab === 'bab46' && (
              <div>
                <h2 className="editor-section-title">BAB IV — Evaluasi Pembelajaran</h2>

                <div className="field">
                  <label className="field-label">A. Rekapitulasi Evaluasi Peserta</label>
                  <textarea
                    className="textarea"
                    value={tr.bab4EvaluasiPeserta}
                    onChange={(e) =>
                      onUpdateTrainingReport({ bab4EvaluasiPeserta: e.target.value })
                    }
                  />
                </div>
                <div className="field">
                  <label className="field-label">B. Rekapitulasi Evaluasi Fasilitator</label>
                  <textarea
                    className="textarea"
                    value={tr.bab4EvaluasiFasilitator}
                    onChange={(e) =>
                      onUpdateTrainingReport({ bab4EvaluasiFasilitator: e.target.value })
                    }
                  />
                </div>
                <div className="field">
                  <label className="field-label">C. Rekapitulasi Evaluasi Penyelenggara</label>
                  <textarea
                    className="textarea"
                    value={tr.bab4EvaluasiPenyelenggara}
                    onChange={(e) =>
                      onUpdateTrainingReport({ bab4EvaluasiPenyelenggara: e.target.value })
                    }
                  />
                </div>

                <hr className="editor-divider" />

                <h2 className="editor-section-title">BAB V — Kesimpulan &amp; Saran</h2>
                <div className="field">
                  <label className="field-label">A. Pengantar Kesimpulan</label>
                  <input
                    type="text"
                    className="input"
                    value={tr.bab5KesimpulanIntro}
                    onChange={(e) =>
                      onUpdateTrainingReport({ bab5KesimpulanIntro: e.target.value })
                    }
                  />
                </div>
                <StringListEditor
                  label="Poin Kesimpulan"
                  items={tr.bab5KesimpulanList}
                  prefixType="number"
                  onChange={(bab5KesimpulanList) =>
                    onUpdateTrainingReport({ bab5KesimpulanList })
                  }
                />
                <div className="field">
                  <label className="field-label">B. Saran</label>
                  <textarea
                    className="textarea"
                    value={tr.bab5Saran}
                    onChange={(e) => onUpdateTrainingReport({ bab5Saran: e.target.value })}
                  />
                </div>

                <hr className="editor-divider" />

                <h2 className="editor-section-title">BAB VI — Penutup &amp; Pengesahan</h2>
                <div className="field">
                  <label className="field-label">Isi Penutup</label>
                  <textarea
                    className="textarea"
                    value={tr.bab6Penutup}
                    onChange={(e) => onUpdateTrainingReport({ bab6Penutup: e.target.value })}
                  />
                </div>

                <div className="field-grid" style={{ marginBottom: 14 }}>
                  <div className="field">
                    <label className="field-label">Kota</label>
                    <input
                      type="text"
                      className="input"
                      value={report.kotaPengesahan}
                      onChange={(e) => onUpdate({ kotaPengesahan: e.target.value })}
                    />
                  </div>
                  <div className="field">
                    <label className="field-label">Tanggal Pengesahan</label>
                    <input
                      type="text"
                      className="input"
                      value={report.tanggalPengesahan}
                      onChange={(e) => onUpdate({ tanggalPengesahan: e.target.value })}
                    />
                  </div>
                </div>

                <h3 className="editor-section-title" style={{ fontSize: 14 }}>
                  Penandatangan Utama (Kanan)
                </h3>
                <div className="field">
                  <label className="field-label">Instansi / Jabatan Atas</label>
                  <input
                    type="text"
                    className="input"
                    value={report.pihak1.jabatan}
                    onChange={(e) => updateSignatory('pihak1', { jabatan: e.target.value })}
                  />
                </div>
                <div className="field-grid" style={{ marginBottom: 12 }}>
                  <div className="field">
                    <label className="field-label">Nama Lengkap</label>
                    <input
                      type="text"
                      className="input"
                      value={report.pihak1.nama}
                      onChange={(e) => updateSignatory('pihak1', { nama: e.target.value })}
                    />
                  </div>
                  <div className="field">
                    <label className="field-label">Sub-Jabatan / NIP</label>
                    <input
                      type="text"
                      className="input"
                      value={report.pihak1.nip}
                      onChange={(e) => updateSignatory('pihak1', { nip: e.target.value })}
                    />
                  </div>
                </div>
                <div className="field">
                  <span className="field-label">Gambar TTD Utama (Opsional)</span>
                  <div className="inline-upload-row">
                    <div className="thumb-box">
                      {report.pihak1.signatureDataUrl ? (
                        <img src={report.pihak1.signatureDataUrl} alt="TTD Utama" />
                      ) : (
                        <PenTool size={18} style={{ color: 'var(--color-ink-muted)' }} />
                      )}
                    </div>
                    <input
                      ref={sign1InputRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      hidden
                      onChange={(e) => {
                        void handleAssetUpload(e.target.files?.[0], (dataUrl) =>
                          updateSignatory('pihak1', { signatureDataUrl: dataUrl })
                        );
                        e.target.value = '';
                      }}
                    />
                    <button
                      type="button"
                      className="btn btn-sm"
                      onClick={() => sign1InputRef.current?.click()}
                    >
                      <Upload size={14} />
                      <span>{report.pihak1.signatureDataUrl ? 'Ganti TTD' : 'Upload TTD'}</span>
                    </button>
                    {report.pihak1.signatureDataUrl && (
                      <button
                        type="button"
                        className="btn btn-sm btn-danger-ghost"
                        onClick={() => updateSignatory('pihak1', { signatureDataUrl: '' })}
                      >
                        Hapus
                      </button>
                    )}
                  </div>
                </div>

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    margin: '16px 0 10px',
                  }}
                >
                  <strong style={{ fontSize: 13.5 }}>Penandatangan Kiri (Opsional)</strong>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13 }}>
                    <input
                      type="checkbox"
                      checked={report.tampilkanPihak2}
                      onChange={(e) => onUpdate({ tampilkanPihak2: e.target.checked })}
                    />
                    <span>Tampilkan</span>
                  </label>
                </div>

                {report.tampilkanPihak2 && (
                  <>
                    <div className="field">
                      <label className="field-label">Jabatan</label>
                      <input
                        type="text"
                        className="input"
                        value={report.pihak2.jabatan}
                        onChange={(e) => updateSignatory('pihak2', { jabatan: e.target.value })}
                      />
                    </div>
                    <div className="field-grid" style={{ marginBottom: 12 }}>
                      <div className="field">
                        <label className="field-label">Nama Lengkap</label>
                        <input
                          type="text"
                          className="input"
                          value={report.pihak2.nama}
                          onChange={(e) => updateSignatory('pihak2', { nama: e.target.value })}
                        />
                      </div>
                      <div className="field">
                        <label className="field-label">Sub-Jabatan / NIP</label>
                        <input
                          type="text"
                          className="input"
                          value={report.pihak2.nip}
                          onChange={(e) => updateSignatory('pihak2', { nip: e.target.value })}
                        />
                      </div>
                    </div>
                    <div className="field">
                      <span className="field-label">Gambar TTD Kiri (Opsional)</span>
                      <div className="inline-upload-row">
                        <div className="thumb-box">
                          {report.pihak2.signatureDataUrl ? (
                            <img src={report.pihak2.signatureDataUrl} alt="TTD Kiri" />
                          ) : (
                            <PenTool size={18} style={{ color: 'var(--color-ink-muted)' }} />
                          )}
                        </div>
                        <input
                          ref={sign2InputRef}
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          hidden
                          onChange={(e) => {
                            void handleAssetUpload(e.target.files?.[0], (dataUrl) =>
                              updateSignatory('pihak2', { signatureDataUrl: dataUrl })
                            );
                            e.target.value = '';
                          }}
                        />
                        <button
                          type="button"
                          className="btn btn-sm"
                          onClick={() => sign2InputRef.current?.click()}
                        >
                          <Upload size={14} />
                          <span>{report.pihak2.signatureDataUrl ? 'Ganti TTD' : 'Upload TTD'}</span>
                        </button>
                        {report.pihak2.signatureDataUrl && (
                          <button
                            type="button"
                            className="btn btn-sm btn-danger-ghost"
                            onClick={() => updateSignatory('pihak2', { signatureDataUrl: '' })}
                          >
                            Hapus
                          </button>
                        )}
                      </div>
                    </div>
                  </>
                )}
              </div>
            )}

            {activeTab === 'lampiran' && (
              <AppendixEditor
                data={tr}
                onChange={onUpdateTrainingReport}
                onError={onError}
              />
            )}
          </div>

          <div className="editor-footer-nav">
            <button
              type="button"
              className="btn btn-sm"
              disabled={currentIndex === 0}
              onClick={() => onTabChange(TAB_ORDER[currentIndex - 1])}
            >
              <ChevronLeft size={15} aria-hidden="true" />
              <span>Sebelumnya</span>
            </button>
            <div className="editor-step-progress">
              <span className="field-hint step-count-text">
                Langkah {currentIndex + 1} / {TAB_ORDER.length}
              </span>
              <div className="editor-step-track" aria-hidden="true">
                <div
                  className="editor-step-fill"
                  style={{ transform: `scaleX(${(currentIndex + 1) / TAB_ORDER.length})` }}
                />
              </div>
            </div>
            <button
              type="button"
              className="btn btn-sm btn-primary"
              disabled={currentIndex === TAB_ORDER.length - 1}
              onClick={() => onTabChange(TAB_ORDER[currentIndex + 1])}
            >
              <span>Berikutnya</span>
              <ChevronRight size={15} aria-hidden="true" />
            </button>
          </div>
        </>
      )}
    </aside>
  );
};
