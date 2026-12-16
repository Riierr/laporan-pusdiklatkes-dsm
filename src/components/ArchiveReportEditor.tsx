import React, { useRef, useState } from 'react';
import {
  Building2,
  ChevronLeft,
  ChevronRight,
  FileSpreadsheet,
  Plus,
  Trash2,
  Upload,
} from 'lucide-react';
import logoDsmDataUrl from '../assets/logo-dsm.png?inline';
import logoLpkbnDataUrl from '../assets/logo-lpkbn.jpg?inline';
import { ComboSelectInput } from './ComboSelectInput';
import { DateAssignmentInput } from './DateAssignmentInput';
import { ArchivePanitiaRow, ArchiveReportData, ArchiveScoreRow } from '../types/report';
import { compressImageFile, isAcceptedImageFile } from '../utils/image';
import { generateId } from '../utils/sampleData';
import { PhotoSlotUploader } from './TrainingExecutionEditor';

export type ArchiveReportTab =
  | 'cover-pengantar'
  | 'bab-1-3'
  | 'lampiran-doc'
  | 'dokumentasi'
  | 'panitia-nilai';

const ARCHIVE_TABS: Array<{ id: ArchiveReportTab; num: string; label: string }> = [
  { id: 'cover-pengantar', num: '01', label: 'Cover & Pengantar' },
  { id: 'bab-1-3', num: '02', label: 'BAB I–III' },
  { id: 'lampiran-doc', num: '03', label: 'Dokumen & Rapat' },
  { id: 'dokumentasi', num: '04', label: 'Dokumentasi' },
  { id: 'panitia-nilai', num: '05', label: 'Panitia & Nilai' },
];

interface ArchiveReportEditorProps {
  data: ArchiveReportData;
  activeTab: ArchiveReportTab;
  onTabChange: (tab: ArchiveReportTab) => void;
  onChange: (patch: Partial<ArchiveReportData>) => void;
  onError: (msg: string) => void;
}

export const ARCHIVE_FASILITATOR_OPTIONS = [
  'Bd. Arista Ardilla S.Si.T., M.K.M',
  'Ners. Azhari, S.Kep',
  'dr. Bob Irsan, Sp.OG',
  'Cut Rosnawati, S.ST., M.Keb',
  'dr. Deasy Nediyanti, Sp.A',
  'Desy Azzura, S.Tr.Keb',
  'Bd. Devi Andriani, S.SiT., MKM',
  'Bdn. Dewina Susanti, S.ST., M.Keb',
  'Bd. Dian Meilanie, M.Keb',
  'Bd. Erjuliani, S.Si.T',
  'Ns. Feandi Putera, S.Kep., M.Kep',
  'Fernando Lenta, S.Kep., C.MD., M.Sc',
  'Bd. Fitria, S.ST., M.K.M., M.Keb',
  'Bdn. Imelda Diana Marsilia, SST., SKM., M.Keb',
  'Bd. Ismawati, S.Tr.Keb',
  'Ns. Joike James Lumataw, S.Kep',
  'Ners. Lenawida, S.Kep., M.Kes',
  'dr. M. Arif Matondang, Sp.A',
  'Ns. Mahzar, S.Kep., M.M',
  'Dr. Maidar, M.Kes',
  'Ns. Maimun Thasir, S.Kep., M.Kep',
  'Maskurah, S.Keb',
  'Bd. Muaddah, S.SiT., S.Pd., M.Keb',
  'Ns. Muhamad Syukran, S.Kep',
  'dr. Muhammad Yusuf, Sp.OG',
  'Dr. Bdn. Murniati, S.Tr.Keb., MKM., M.Keb',
  'Nizan Mauyah, S.SiT., SKM., M.Kes',
  'Bdn. Nurheriani, S.Keb',
  'Nurmi, S.SiT., M.Keb',
  'Nurul Fitri, S.Tr.Keb',
  'Nurul Husna, S.Tr.Keb',
  'Bd. Nyanyak Mutia, M.Keb',
  'Bd. Rinasari Marliaty., S.SiT., M.K.M',
  'Saiful Ahmad, SKM., M.Kes',
  'Siti Nurhasiyah Jamil, M.Keb',
  'Ns. Suwandi I. Luneto, S.Kep., M.Kes',
  'Suwarni, SKM., MPH',
  'Bd. Titin Atiti S.ST., M.K.M',
  'Ns. Towe Christian Pamantung, S.ST., M.Kes',
  'Tri Rahayu Dara Setia Budi',
  'Bd. Zahara, S.SiT., MMKes., M.Keb',
  'Ns. Zoel Hafiqi, S.Kep',
  'Ns. Zuheri, S.Kep., M.Kes',
  'Bd. Zuraida, S.Tr.Keb',
] as const;

interface ArchiveListFieldProps {
  label: string;
  items: string[];
  bulletStyle?: 'number' | 'bullet';
  suggestions?: readonly string[];
  placeholder?: string;
  toggleLabel?: string;
  onChange: (next: string[]) => void;
}

const ArchiveListField: React.FC<ArchiveListFieldProps> = ({
  label,
  items,
  bulletStyle = 'number',
  suggestions,
  placeholder,
  toggleLabel,
  onChange,
}) => (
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
      <button type="button" className="btn btn-sm" onClick={() => onChange([...items, ''])}>
        <Plus size={14} />
        <span>Tambah Baris</span>
      </button>
    </div>
    <div className="rundown-list">
      {items.map((val, idx) => (
        <div key={idx} style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
          <span className="field-hint" style={{ minWidth: 20 }}>
            {bulletStyle === 'number' ? `${idx + 1}.` : '•'}
          </span>
          {suggestions ? (
            <div style={{ flex: 1, minWidth: 0 }}>
              <ComboSelectInput
                value={val}
                options={suggestions}
                onChange={(nextVal) => {
                  const next = [...items];
                  next[idx] = nextVal;
                  onChange(next);
                }}
                placeholder={placeholder}
                toggleLabel={toggleLabel}
              />
            </div>
          ) : (
            <input
              type="text"
              className="input"
              value={val}
              onChange={(e) => {
                const next = [...items];
                next[idx] = e.target.value;
                onChange(next);
              }}
            />
          )}
          <button
            type="button"
            className="btn btn-sm btn-danger-ghost"
            onClick={() => onChange(items.filter((_, i) => i !== idx))}
            aria-label={`Hapus item ${idx + 1}`}
          >
            <Trash2 size={14} />
          </button>
        </div>
      ))}
    </div>
  </div>
);

export const ArchiveReportEditor: React.FC<ArchiveReportEditorProps> = ({
  data,
  activeTab,
  onTabChange,
  onChange,
  onError,
}) => {
  const logoLeftRef = useRef<HTMLInputElement | null>(null);
  const logoRightRef = useRef<HTMLInputElement | null>(null);
  const [bulkText, setBulkText] = useState('');
  const [showBulkBox, setShowBulkBox] = useState(false);

  const currentIdx = Math.max(
    0,
    ARCHIVE_TABS.findIndex((t) => t.id === activeTab)
  );

  const handleLogoUpload = async (
    file: File | undefined,
    target: 'logoLeftDataUrl' | 'logoRightDataUrl'
  ) => {
    if (!file) return;
    if (!isAcceptedImageFile(file)) {
      onError('Format logo tidak didukung. Gunakan JPG, PNG, atau WEBP.');
      return;
    }
    try {
      const compressed = await compressImageFile(file, {
        maxWidth: 700,
        maxHeight: 400,
        quality: 0.9,
        preservePng: file.type === 'image/png',
      });
      onChange({ [target]: compressed.dataUrl } as Partial<ArchiveReportData>);
    } catch {
      onError('Gagal membaca gambar logo.');
    }
  };

  const updatePanitiaRow = (id: string, patch: Partial<ArchivePanitiaRow>) => {
    onChange({
      panitiaRows: data.panitiaRows.map((row) => (row.id === id ? { ...row, ...patch } : row)),
    });
  };

  const updateScoreRow = (id: string, patch: Partial<ArchiveScoreRow>) => {
    onChange({
      nilaiPesertaRows: data.nilaiPesertaRows.map((row) =>
        row.id === id ? { ...row, ...patch } : row
      ),
    });
  };

  const handleParseBulkScores = () => {
    const lines = bulkText
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length === 0) return;

    const parsed: ArchiveScoreRow[] = lines.map((line) => {
      const cols = line.includes('\t') ? line.split('\t') : line.split(';');
      const cleaned = cols.map((c) => c.trim());
      const offset = /^\d+$/.test(cleaned[0] ?? '') && cleaned.length >= 3 ? 1 : 0;
      return {
        id: generateId('ars'),
        nama: cleaned[offset] || 'PESERTA',
        nilaiPreTest: cleaned[offset + 1] || '0',
        nilaiPostTest: cleaned[offset + 2] || '0',
        nilaiAkhir: cleaned[offset + 3] || '0',
        statusKelulusan: cleaned[offset + 4] || 'Lulus',
      };
    });

    onChange({ nilaiPesertaRows: [...data.nilaiPesertaRows, ...parsed] });
    setBulkText('');
    setShowBulkBox(false);
  };

  return (
    <>
      <nav className="editor-tabs" aria-label="Bagian laporan arsip KKMN">
        {ARCHIVE_TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            className={`editor-tab${activeTab === t.id ? ' is-active' : ''}`}
            onClick={() => onTabChange(t.id)}
          >
            <span className="editor-tab-num">{t.num}</span>
            <span>{t.label}</span>
          </button>
        ))}
      </nav>

      <div className="editor-scroll">
        {activeTab === 'cover-pengantar' && (
          <div>
            <h2 className="editor-section-title">Cover Arsip KKMN &amp; Kata Pengantar</h2>

            <div className="field">
              <label className="field-label" htmlFor="ar-cov1">
                Judul Cover Baris 1
              </label>
              <input
                id="ar-cov1"
                type="text"
                className="input"
                value={data.coverBaris1}
                onChange={(e) => onChange({ coverBaris1: e.target.value })}
              />
            </div>

            <div className="field">
              <label className="field-label" htmlFor="ar-cov2">
                Judul Cover Baris 2 (Nama Pelatihan)
              </label>
              <input
                id="ar-cov2"
                type="text"
                className="input"
                value={data.coverBaris2}
                onChange={(e) => onChange({ coverBaris2: e.target.value })}
              />
            </div>

            <div className="field-row">
              <div className="field">
                <label className="field-label" htmlFor="ar-cov-ang">
                  Angkatan / Kelas
                </label>
                <input
                  id="ar-cov-ang"
                  type="text"
                  className="input"
                  value={data.coverAngkatan}
                  onChange={(e) => onChange({ coverAngkatan: e.target.value })}
                />
              </div>
              <div className="field">
                <label className="field-label" htmlFor="ar-cov-thn">
                  Tahun (Bawah Cover)
                </label>
                <input
                  id="ar-cov-thn"
                  type="text"
                  className="input"
                  value={data.coverTahun}
                  onChange={(e) => onChange({ coverTahun: e.target.value })}
                />
              </div>
            </div>

            <div className="field">
              <label className="field-label" htmlFor="ar-kj1">
                Subjudul Kerjasama (Baris 1–3)
              </label>
              <div className="rundown-list">
                <input
                  id="ar-kj1"
                  type="text"
                  className="input"
                  value={data.coverKerjasama1}
                  onChange={(e) => onChange({ coverKerjasama1: e.target.value })}
                />
                <input
                  type="text"
                  className="input"
                  value={data.coverKerjasama2}
                  onChange={(e) => onChange({ coverKerjasama2: e.target.value })}
                />
                <input
                  type="text"
                  className="input"
                  value={data.coverKerjasama3}
                  onChange={(e) => onChange({ coverKerjasama3: e.target.value })}
                />
              </div>
            </div>

            <div className="field-row">
              <div className="field">
                <span className="field-label">Logo Kiri (LPK Bestari Nusantara)</span>
                <div className="inline-upload-row">
                  <div className="thumb-box">
                    {data.logoLeftDataUrl ? (
                      <img src={data.logoLeftDataUrl} alt="Logo kiri" />
                    ) : (
                      <Building2 size={18} style={{ color: 'var(--color-ink-muted)' }} />
                    )}
                  </div>
                  <input
                    ref={logoLeftRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    hidden
                    onChange={(e) => {
                      void handleLogoUpload(e.target.files?.[0], 'logoLeftDataUrl');
                      e.target.value = '';
                    }}
                  />
                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={() => logoLeftRef.current?.click()}
                  >
                    <Upload size={14} />
                    <span>{data.logoLeftDataUrl ? 'Ganti' : 'Unggah'}</span>
                  </button>
                  {data.logoLeftDataUrl !== logoLpkbnDataUrl && (
                    <button
                      type="button"
                      className="btn btn-sm"
                      onClick={() => onChange({ logoLeftDataUrl: logoLpkbnDataUrl })}
                    >
                      Reset
                    </button>
                  )}
                  {data.logoLeftDataUrl && (
                    <button
                      type="button"
                      className="btn btn-sm btn-danger-ghost"
                      onClick={() => onChange({ logoLeftDataUrl: '' })}
                    >
                      Hapus
                    </button>
                  )}
                </div>
              </div>

              <div className="field">
                <span className="field-label">Logo Kanan (PT. DSM)</span>
                <div className="inline-upload-row">
                  <div className="thumb-box">
                    {data.logoRightDataUrl ? (
                      <img src={data.logoRightDataUrl} alt="Logo kanan" />
                    ) : (
                      <Building2 size={18} style={{ color: 'var(--color-ink-muted)' }} />
                    )}
                  </div>
                  <input
                    ref={logoRightRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    hidden
                    onChange={(e) => {
                      void handleLogoUpload(e.target.files?.[0], 'logoRightDataUrl');
                      e.target.value = '';
                    }}
                  />
                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={() => logoRightRef.current?.click()}
                  >
                    <Upload size={14} />
                    <span>Ganti</span>
                  </button>
                  {data.logoRightDataUrl !== logoDsmDataUrl && (
                    <button
                      type="button"
                      className="btn btn-sm"
                      onClick={() => onChange({ logoRightDataUrl: logoDsmDataUrl })}
                    >
                      Reset
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div className="section-divider" />
            <h3 className="editor-section-subtitle">Kata Pengantar (Halaman 2)</h3>

            <div className="field">
              <label className="field-label" htmlFor="ar-kp1">
                Paragraf 1
              </label>
              <textarea
                id="ar-kp1"
                className="textarea"
                rows={4}
                value={data.kataPengantarParagraf1}
                onChange={(e) => onChange({ kataPengantarParagraf1: e.target.value })}
              />
            </div>

            <div className="field">
              <label className="field-label" htmlFor="ar-kp2">
                Paragraf 2
              </label>
              <textarea
                id="ar-kp2"
                className="textarea"
                rows={3}
                value={data.kataPengantarParagraf2}
                onChange={(e) => onChange({ kataPengantarParagraf2: e.target.value })}
              />
            </div>

            <div className="field">
              <label className="field-label" htmlFor="ar-kp3">
                Paragraf 3
              </label>
              <textarea
                id="ar-kp3"
                className="textarea"
                rows={2}
                value={data.kataPengantarParagraf3}
                onChange={(e) => onChange({ kataPengantarParagraf3: e.target.value })}
              />
            </div>

            <div className="field-row">
              <div className="field">
                <label className="field-label" htmlFor="ar-pg-tgl">
                  Tempat &amp; Tanggal Pengantar
                </label>
                <input
                  id="ar-pg-tgl"
                  type="text"
                  className="input"
                  value={data.pengesahanTanggal}
                  onChange={(e) => onChange({ pengesahanTanggal: e.target.value })}
                />
              </div>
              <div className="field">
                <label className="field-label" htmlFor="ar-pg-nama">
                  Nama Penandatangan
                </label>
                <input
                  id="ar-pg-nama"
                  type="text"
                  className="input"
                  value={data.pengesahanNama}
                  onChange={(e) => onChange({ pengesahanNama: e.target.value })}
                />
              </div>
            </div>

            <div className="field">
              <label className="field-label" htmlFor="ar-pg-jab">
                Jabatan Penandatangan
              </label>
              <input
                id="ar-pg-jab"
                type="text"
                className="input"
                value={data.pengesahanJabatan}
                onChange={(e) => onChange({ pengesahanJabatan: e.target.value })}
              />
            </div>
          </div>
        )}

        {activeTab === 'bab-1-3' && (
          <div>
            <h2 className="editor-section-title">BAB I – BAB III (Narasi Pelatihan KKMN)</h2>

            <h3 className="editor-section-subtitle">BAB I — Persiapan Pelatihan</h3>
            <div className="field">
              <label className="field-label" htmlFor="ar-b1-adm-intro">
                A. Persiapan Administrasi (Pembuka)
              </label>
              <textarea
                id="ar-b1-adm-intro"
                className="textarea"
                rows={2}
                value={data.bab1AdminIntro}
                onChange={(e) => onChange({ bab1AdminIntro: e.target.value })}
              />
            </div>
            <ArchiveListField
              label="Poin Persiapan Administrasi"
              items={data.bab1AdminList}
              onChange={(bab1AdminList) => onChange({ bab1AdminList })}
            />

            <div className="field">
              <label className="field-label" htmlFor="ar-b1-tek-intro">
                B. Persiapan Teknis (Pembuka)
              </label>
              <textarea
                id="ar-b1-tek-intro"
                className="textarea"
                rows={3}
                value={data.bab1TeknisIntro}
                onChange={(e) => onChange({ bab1TeknisIntro: e.target.value })}
              />
            </div>
            <ArchiveListField
              label="Poin Rapat Persiapan (1–4)"
              items={data.bab1TeknisList}
              onChange={(bab1TeknisList) => onChange({ bab1TeknisList })}
            />

            <div className="section-divider" />
            <h3 className="editor-section-subtitle">BAB II — Pelaksanaan Pelatihan</h3>

            <div className="field">
              <label className="field-label" htmlFor="ar-b2-pes">
                A. Peserta
              </label>
              <textarea
                id="ar-b2-pes"
                className="textarea"
                rows={3}
                value={data.bab2PesertaText}
                onChange={(e) => onChange({ bab2PesertaText: e.target.value })}
              />
            </div>

            <div className="field">
              <label className="field-label" htmlFor="ar-b2-fas-intro">
                B. Pengajar / Fasilitator (Pembuka)
              </label>
              <input
                id="ar-b2-fas-intro"
                type="text"
                className="input"
                value={data.bab2FasilitatorIntro}
                onChange={(e) => onChange({ bab2FasilitatorIntro: e.target.value })}
              />
            </div>
            <ArchiveListField
              label="Daftar Nama Pengajar / Fasilitator"
              items={data.bab2FasilitatorList}
              suggestions={ARCHIVE_FASILITATOR_OPTIONS}
              placeholder="Ketik beberapa huruf / pilih pengajar..."
              toggleLabel="Pilih nama pengajar / fasilitator"
              onChange={(bab2FasilitatorList) => onChange({ bab2FasilitatorList })}
            />

            <div className="field-row">
              <div className="field">
                <label className="field-label" htmlFor="ar-b2-hari">
                  1. Hari Kegiatan
                </label>
                <input
                  id="ar-b2-hari"
                  type="text"
                  className="input"
                  value={data.bab2HariKegiatan}
                  onChange={(e) => onChange({ bab2HariKegiatan: e.target.value })}
                />
              </div>
              <div className="field">
                <label className="field-label" htmlFor="ar-b2-met">
                  D. Metode Pelatihan
                </label>
                <input
                  id="ar-b2-met"
                  type="text"
                  className="input"
                  value={data.bab2MetodeText}
                  onChange={(e) => onChange({ bab2MetodeText: e.target.value })}
                />
              </div>
            </div>

            <div className="field-row">
              <div className="field">
                <label className="field-label" htmlFor="ar-b2-dar">
                  2. Tanggal Kegiatan (Daring)
                </label>
                <DateAssignmentInput
                  id="ar-b2-dar"
                  value={data.bab2TanggalDaring}
                  onChange={(bab2TanggalDaring) => onChange({ bab2TanggalDaring })}
                  prefix="Daring"
                  monthStyle="full"
                  placeholder="Daring 16–18 Juli 2026"
                  ariaLabel="Pilih tanggal kegiatan daring dari kalender"
                />
              </div>
              <div className="field">
                <label className="field-label" htmlFor="ar-b2-lur">
                  Tanggal Kegiatan (Luring)
                </label>
                <DateAssignmentInput
                  id="ar-b2-lur"
                  value={data.bab2TanggalLuring}
                  onChange={(bab2TanggalLuring) => onChange({ bab2TanggalLuring })}
                  prefix="Luring"
                  monthStyle="full"
                  placeholder="Luring 19–21 Juli 2026"
                  ariaLabel="Pilih tanggal kegiatan luring dari kalender"
                />
              </div>
            </div>

            <div className="field">
              <label className="field-label" htmlFor="ar-b2-tmp">
                3. Tempat Pelaksanaan
              </label>
              <input
                id="ar-b2-tmp"
                type="text"
                className="input"
                value={data.bab2TempatPelaksanaan}
                onChange={(e) => onChange({ bab2TempatPelaksanaan: e.target.value })}
              />
            </div>

            <div className="field">
              <label className="field-label" htmlFor="ar-b2-biaya">
                E. Pembiayaan
              </label>
              <input
                id="ar-b2-biaya"
                type="text"
                className="input"
                value={data.bab2PembiayaanText}
                onChange={(e) => onChange({ bab2PembiayaanText: e.target.value })}
              />
            </div>

            <div className="section-divider" />
            <h3 className="editor-section-subtitle">BAB III — Evaluasi Pelatihan</h3>

            <div className="field">
              <label className="field-label" htmlFor="ar-b3-p1">
                A. Evaluasi Peserta (Paragraf 1)
              </label>
              <textarea
                id="ar-b3-p1"
                className="textarea"
                rows={4}
                value={data.bab3EvaluasiParagraf1}
                onChange={(e) => onChange({ bab3EvaluasiParagraf1: e.target.value })}
              />
            </div>
            <div className="field">
              <label className="field-label" htmlFor="ar-b3-p2">
                Paragraf 2
              </label>
              <textarea
                id="ar-b3-p2"
                className="textarea"
                rows={2}
                value={data.bab3EvaluasiParagraf2}
                onChange={(e) => onChange({ bab3EvaluasiParagraf2: e.target.value })}
              />
            </div>
          </div>
        )}

        {activeTab === 'lampiran-doc' && (
          <div>
            <h2 className="editor-section-title">BAB IV — Dokumen Penyelenggaraan &amp; Rapat 1–3</h2>

            <div className="field">
              <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13 }}>
                <input
                  type="checkbox"
                  checked={data.tampilkanSlotKosong}
                  onChange={(e) => onChange({ tampilkanSlotKosong: e.target.checked })}
                />
                <span>Tampilkan bingkai area unggah pada lampiran yang belum diisi foto/scan</span>
              </label>
            </div>

            <div className="field">
              <label className="field-label" htmlFor="ar-mou-link">
                a. Link Dokumen Perjanjian Kerjasama / MoU
              </label>
              <input
                id="ar-mou-link"
                type="text"
                className="input"
                value={data.mouLink}
                onChange={(e) => onChange({ mouLink: e.target.value })}
              />
            </div>
            <PhotoSlotUploader
              label="a. Gambar Halaman MoU"
              photos={data.mouImages}
              maxPhotos={8}
              onChange={(mouImages) => onChange({ mouImages })}
              onError={onError}
            />

            <PhotoSlotUploader
              label="b. Surat Permohonan Pelaksanaan Kegiatan"
              photos={data.suratPermohonanImages}
              maxPhotos={8}
              onChange={(suratPermohonanImages) => onChange({ suratPermohonanImages })}
              onError={onError}
            />

            <PhotoSlotUploader
              label="c. Surat Tugas LPKBN"
              photos={data.suratTugasLpkbnImages}
              maxPhotos={8}
              onChange={(suratTugasLpkbnImages) => onChange({ suratTugasLpkbnImages })}
              onError={onError}
            />

            <div className="section-divider" />
            <h3 className="editor-section-subtitle">Rapat Persiapan 1 &amp; Notulen 1</h3>

            <div className="field">
              <label className="field-label" htmlFor="ar-r1-zoom">
                Link Zoom Rapat Persiapan 1
              </label>
              <input
                id="ar-r1-zoom"
                type="text"
                className="input"
                value={data.rapat1UndanganZoomUrl}
                onChange={(e) => onChange({ rapat1UndanganZoomUrl: e.target.value })}
              />
            </div>
            <div className="field-row">
              <div className="field">
                <label className="field-label" htmlFor="ar-r1-id">
                  ID Rapat
                </label>
                <input
                  id="ar-r1-id"
                  type="text"
                  className="input"
                  value={data.rapat1MeetingId}
                  onChange={(e) => onChange({ rapat1MeetingId: e.target.value })}
                />
              </div>
              <div className="field">
                <label className="field-label" htmlFor="ar-r1-pw">
                  Kode Sandi
                </label>
                <input
                  id="ar-r1-pw"
                  type="text"
                  className="input"
                  value={data.rapat1Passcode}
                  onChange={(e) => onChange({ rapat1Passcode: e.target.value })}
                />
              </div>
            </div>

            <PhotoSlotUploader
              label="- Capture Undangan Rapat 1 (WA/Zoom)"
              photos={data.rapat1UndanganImages}
              maxPhotos={6}
              onChange={(rapat1UndanganImages) => onChange({ rapat1UndanganImages })}
              onError={onError}
            />
            <PhotoSlotUploader
              label="- Capture Absensi Rapat 1 (Screenshot Zoom)"
              photos={data.rapat1AbsensiImages}
              maxPhotos={6}
              onChange={(rapat1AbsensiImages) => onChange({ rapat1AbsensiImages })}
              onError={onError}
            />

            <div className="field">
              <label className="field-label" htmlFor="ar-not1-tgl">
                Judul Tanggal Notulen 1
              </label>
              <input
                id="ar-not1-tgl"
                type="text"
                className="input"
                value={data.notulen1Tanggal}
                onChange={(e) => onChange({ notulen1Tanggal: e.target.value })}
              />
            </div>
            <ArchiveListField
              label="Isi Notulen Rapat Persiapan Pertama"
              items={data.notulen1Items}
              onChange={(notulen1Items) => onChange({ notulen1Items })}
            />

            <div className="section-divider" />
            <h3 className="editor-section-subtitle">Dokumen d – h</h3>

            <PhotoSlotUploader
              label="d. Surat Permohonan Menjadi Narasumber"
              photos={data.suratNarasumberImages}
              maxPhotos={8}
              onChange={(suratNarasumberImages) => onChange({ suratNarasumberImages })}
              onError={onError}
            />

            <div className="field">
              <label className="field-label" htmlFor="ar-kak-link">
                e. Kerangka Acuan Kegiatan (Link GDrive / Teks)
              </label>
              <input
                id="ar-kak-link"
                type="text"
                className="input"
                placeholder="https://drive.google.com/..."
                value={data.kakLink}
                onChange={(e) => onChange({ kakLink: e.target.value })}
              />
            </div>
            <PhotoSlotUploader
              label="e. Gambar / Scan Kerangka Acuan Kegiatan (Opsional)"
              photos={data.kakImages}
              maxPhotos={8}
              onChange={(kakImages) => onChange({ kakImages })}
              onError={onError}
            />

            <PhotoSlotUploader
              label="f. Bukti Screenshot WA Meminta Bahan Ajar & Soal Pre/Post Test"
              photos={data.captureWaBahanAjarImages}
              maxPhotos={8}
              onChange={(captureWaBahanAjarImages) => onChange({ captureWaBahanAjarImages })}
              onError={onError}
            />
            <PhotoSlotUploader
              label="g. Surat Keterangan Registrasi Pelatihan"
              photos={data.suratRegistrasiImages}
              maxPhotos={6}
              onChange={(suratRegistrasiImages) => onChange({ suratRegistrasiImages })}
              onError={onError}
            />
            <PhotoSlotUploader
              label="h. Screenshot Tampilan Pelatihan di Plataran Sehat / LMS"
              photos={data.capturePlataranTerbitImages}
              maxPhotos={6}
              onChange={(capturePlataranTerbitImages) => onChange({ capturePlataranTerbitImages })}
              onError={onError}
            />

            <div className="section-divider" />
            <h3 className="editor-section-subtitle">Rapat Persiapan 2 &amp; Notulen 2</h3>

            <PhotoSlotUploader
              label="- Dokumentasi Rapat Persiapan 2: Undangan Rapat"
              photos={data.rapat2UndanganImages}
              maxPhotos={6}
              onChange={(rapat2UndanganImages) => onChange({ rapat2UndanganImages })}
              onError={onError}
            />
            <PhotoSlotUploader
              label="- Absensi Rapat Persiapan 2"
              photos={data.rapat2AbsensiImages}
              maxPhotos={6}
              onChange={(rapat2AbsensiImages) => onChange({ rapat2AbsensiImages })}
              onError={onError}
            />

            <div className="field">
              <label className="field-label" htmlFor="ar-not2-tgl">
                Judul Tanggal Notulen 2
              </label>
              <input
                id="ar-not2-tgl"
                type="text"
                className="input"
                value={data.notulen2Tanggal}
                onChange={(e) => onChange({ notulen2Tanggal: e.target.value })}
              />
            </div>
            <ArchiveListField
              label="Isi Notulen Rapat Persiapan Kedua"
              items={data.notulen2Items}
              onChange={(notulen2Items) => onChange({ notulen2Items })}
            />

            <div className="section-divider" />
            <h3 className="editor-section-subtitle">Rapat Persiapan 3 &amp; Notulen 3</h3>

            <PhotoSlotUploader
              label="- Surat Rapat Persiapan 3: Undangan Rapat"
              photos={data.rapat3UndanganImages}
              maxPhotos={6}
              onChange={(rapat3UndanganImages) => onChange({ rapat3UndanganImages })}
              onError={onError}
            />
            <PhotoSlotUploader
              label="- Bukti Screenshot WA / Foto PMP Mengingatkan Narasumber"
              photos={data.rapat3WaPmpImages}
              maxPhotos={6}
              onChange={(rapat3WaPmpImages) => onChange({ rapat3WaPmpImages })}
              onError={onError}
            />
            <PhotoSlotUploader
              label="- Screenshot Rapat Persiapan 3 (Online / Zoom)"
              photos={data.rapat3ZoomAbsensiImages}
              maxPhotos={6}
              onChange={(rapat3ZoomAbsensiImages) => onChange({ rapat3ZoomAbsensiImages })}
              onError={onError}
            />

            <div className="field">
              <label className="field-label" htmlFor="ar-not3-tgl">
                Judul Tanggal Notulen 3
              </label>
              <input
                id="ar-not3-tgl"
                type="text"
                className="input"
                value={data.notulen3Tanggal}
                onChange={(e) => onChange({ notulen3Tanggal: e.target.value })}
              />
            </div>

            <ArchiveListField
              label="1. Agenda Rapat"
              items={data.notulen3Agenda}
              bulletStyle="bullet"
              onChange={(notulen3Agenda) => onChange({ notulen3Agenda })}
            />
            <ArchiveListField
              label="2. Pembahasan Utama (Panitia & Dinas Kesehatan)"
              items={data.notulen3PembahasanIntro}
              bulletStyle="bullet"
              onChange={(notulen3PembahasanIntro) => onChange({ notulen3PembahasanIntro })}
            />
            <ArchiveListField
              label="Sub-poin Pengelola Plataran Sehat"
              items={data.notulen3PembahasanPlataran}
              bulletStyle="bullet"
              onChange={(notulen3PembahasanPlataran) => onChange({ notulen3PembahasanPlataran })}
            />
            <div className="field">
              <label className="field-label" htmlFor="ar-not3-pakhir">
                Poin Terakhir Pembahasan Utama (Peserta KKMN)
              </label>
              <input
                id="ar-not3-pakhir"
                type="text"
                className="input"
                value={data.notulen3PembahasanAkhir}
                onChange={(e) => onChange({ notulen3PembahasanAkhir: e.target.value })}
              />
            </div>
            <ArchiveListField
              label="3. Keputusan Rapat"
              items={data.notulen3Keputusan}
              bulletStyle="bullet"
              onChange={(notulen3Keputusan) => onChange({ notulen3Keputusan })}
            />
            <ArchiveListField
              label="4. Tindak Lanjut"
              items={data.notulen3TindakLanjut}
              bulletStyle="bullet"
              onChange={(notulen3TindakLanjut) => onChange({ notulen3TindakLanjut })}
            />
            <div className="field">
              <label className="field-label" htmlFor="ar-not3-tutup">
                5. Penutup Notulen 3
              </label>
              <textarea
                id="ar-not3-tutup"
                className="textarea"
                rows={2}
                value={data.notulen3Penutup}
                onChange={(e) => onChange({ notulen3Penutup: e.target.value })}
              />
            </div>
          </div>
        )}

        {activeTab === 'dokumentasi' && (
          <div>
            <h2 className="editor-section-title">Lampiran Dokumentasi &amp; Absensi (a – e)</h2>

            <PhotoSlotUploader
              label="a. Foto Ruangan / Kelas Pelatihan yang Sesuai Standar"
              photos={data.fotoRuangKelasImages}
              maxPhotos={8}
              onChange={(fotoRuangKelasImages) => onChange({ fotoRuangKelasImages })}
              onError={onError}
            />

            <PhotoSlotUploader
              label="b. Foto / Dokumentasi Peserta Sedang Mengerjakan Pre Test"
              photos={data.fotoPreTestImages}
              maxPhotos={8}
              onChange={(fotoPreTestImages) => onChange({ fotoPreTestImages })}
              onError={onError}
            />

            <PhotoSlotUploader
              label="c. Foto / Screenshot Narasumber Membawakan Materi & Skill Station (Grid 2 Kolom)"
              photos={data.fotoMateriSkillImages}
              maxPhotos={32}
              onChange={(fotoMateriSkillImages) => onChange({ fotoMateriSkillImages })}
              onError={onError}
            />

            <PhotoSlotUploader
              label="d.1. Absen Peserta (Scan Daftar Hadir Harian)"
              photos={data.absenPesertaImages}
              maxPhotos={16}
              onChange={(absenPesertaImages) => onChange({ absenPesertaImages })}
              onError={onError}
            />

            <PhotoSlotUploader
              label="d.2. Absen Penyelenggara Pelatihan (Panitia, PMP, PSI & Narasumber)"
              photos={data.absenPenyelenggaraImages}
              maxPhotos={16}
              onChange={(absenPenyelenggaraImages) => onChange({ absenPenyelenggaraImages })}
              onError={onError}
            />

            <PhotoSlotUploader
              label="e. Foto / Dokumentasi Post Test"
              photos={data.fotoPostTestImages}
              maxPhotos={8}
              onChange={(fotoPostTestImages) => onChange({ fotoPostTestImages })}
              onError={onError}
            />
          </div>
        )}

        {activeTab === 'panitia-nilai' && (
          <div>
            <h2 className="editor-section-title">Daftar Hadir Panitia, Nilai Peserta &amp; Survei</h2>

            <h3 className="editor-section-subtitle">Tabel Daftar Hadir Panitia</h3>
            <div className="field-row">
              <div className="field">
                <label className="field-label" htmlFor="ar-pan-judul">
                  Judul Tabel
                </label>
                <input
                  id="ar-pan-judul"
                  type="text"
                  className="input"
                  value={data.panitiaJudul}
                  onChange={(e) => onChange({ panitiaJudul: e.target.value })}
                />
              </div>
              <div className="field">
                <label className="field-label" htmlFor="ar-pan-waktu">
                  Lokasi &amp; Tanggal
                </label>
                <input
                  id="ar-pan-waktu"
                  type="text"
                  className="input"
                  value={data.panitiaTempatWaktu}
                  onChange={(e) => onChange({ panitiaTempatWaktu: e.target.value })}
                />
              </div>
            </div>

            <div className="field">
              <label className="field-label" htmlFor="ar-pan-pel">
                Nama Pelatihan (Subjudul)
              </label>
              <input
                id="ar-pan-pel"
                type="text"
                className="input"
                value={data.panitiaNamaPelatihan}
                onChange={(e) => onChange({ panitiaNamaPelatihan: e.target.value })}
              />
            </div>

            <div className="field">
              <label className="field-label" htmlFor="ar-pan-kj">
                Kerjasama
              </label>
              <input
                id="ar-pan-kj"
                type="text"
                className="input"
                value={data.panitiaKerjasama}
                onChange={(e) => onChange({ panitiaKerjasama: e.target.value })}
              />
            </div>

            <div className="field">
              <span className="field-label">Kolom Tanggal (6 Kolom)</span>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6 }}>
                {data.panitiaTanggalCols.map((col, ci) => (
                  <input
                    key={ci}
                    type="text"
                    className="input"
                    value={col}
                    onChange={(e) => {
                      const next = [...data.panitiaTanggalCols];
                      next[ci] = e.target.value;
                      onChange({ panitiaTanggalCols: next });
                    }}
                  />
                ))}
              </div>
            </div>

            <div className="field">
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: 6,
                }}
              >
                <span className="field-label">Baris Panitia ({data.panitiaRows.length})</span>
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() =>
                    onChange({
                      panitiaRows: [
                        ...data.panitiaRows,
                        {
                          id: generateId('pan'),
                          nama: '',
                          jabatan: '',
                          kehadiran: data.panitiaTanggalCols.map(() => 'Hadir'),
                        },
                      ],
                    })
                  }
                >
                  <Plus size={14} />
                  <span>Tambah Panitia</span>
                </button>
              </div>
              <div className="rundown-list">
                {data.panitiaRows.map((row, idx) => (
                  <div key={row.id} className="item-card" style={{ padding: 10 }}>
                    <div style={{ display: 'flex', gap: 6, marginBottom: 6 }}>
                      <input
                        type="text"
                        className="input"
                        placeholder={`Nama Panitia ${idx + 1}`}
                        value={row.nama}
                        onChange={(e) => updatePanitiaRow(row.id, { nama: e.target.value })}
                      />
                      <input
                        type="text"
                        className="input"
                        placeholder="Jabatan"
                        value={row.jabatan}
                        onChange={(e) => updatePanitiaRow(row.id, { jabatan: e.target.value })}
                      />
                      <button
                        type="button"
                        className="btn btn-sm btn-danger-ghost"
                        onClick={() =>
                          onChange({
                            panitiaRows: data.panitiaRows.filter((r) => r.id !== row.id),
                          })
                        }
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(3, 1fr)',
                        gap: 4,
                      }}
                    >
                      {data.panitiaTanggalCols.map((tgl, ci) => (
                        <input
                          key={ci}
                          type="text"
                          className="input"
                          title={tgl}
                          value={row.kehadiran[ci] ?? 'Hadir'}
                          onChange={(e) => {
                            const nextK = [...row.kehadiran];
                            nextK[ci] = e.target.value;
                            updatePanitiaRow(row.id, { kehadiran: nextK });
                          }}
                        />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="field-row">
              <div className="field">
                <label className="field-label" htmlFor="ar-man-lbl">
                  Label Pengesahan Panitia
                </label>
                <input
                  id="ar-man-lbl"
                  type="text"
                  className="input"
                  value={data.panitiaManagerLabel}
                  onChange={(e) => onChange({ panitiaManagerLabel: e.target.value })}
                />
              </div>
              <div className="field">
                <label className="field-label" htmlFor="ar-man-nama">
                  Nama Manager Pelatihan
                </label>
                <input
                  id="ar-man-nama"
                  type="text"
                  className="input"
                  value={data.panitiaManagerNama}
                  onChange={(e) => onChange({ panitiaManagerNama: e.target.value })}
                />
              </div>
            </div>
            <div className="field">
              <label className="field-label" htmlFor="ar-man-nirp">
                NIRP Manager
              </label>
              <input
                id="ar-man-nirp"
                type="text"
                className="input"
                value={data.panitiaManagerNirp}
                onChange={(e) => onChange({ panitiaManagerNirp: e.target.value })}
              />
            </div>

            <div className="section-divider" />
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 8,
                marginBottom: 8,
              }}
            >
              <h3 className="editor-section-subtitle" style={{ margin: 0 }}>
                f. Nilai Pre &amp; Post Test ({data.nilaiPesertaRows.length})
              </h3>
              <div style={{ display: 'flex', gap: 6 }}>
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => setShowBulkBox((v) => !v)}
                >
                  <FileSpreadsheet size={14} />
                  <span>Tempel Excel</span>
                </button>
                <button
                  type="button"
                  className="btn btn-sm btn-primary"
                  onClick={() =>
                    onChange({
                      nilaiPesertaRows: [
                        ...data.nilaiPesertaRows,
                        {
                          id: generateId('ars'),
                          nama: '',
                          nilaiPreTest: '70',
                          nilaiPostTest: '85',
                          nilaiAkhir: '85',
                          statusKelulusan: 'Lulus',
                        },
                      ],
                    })
                  }
                >
                  <Plus size={14} />
                  <span>Tambah</span>
                </button>
              </div>
            </div>

            {showBulkBox && (
              <div className="item-card" style={{ padding: 10, marginBottom: 10 }}>
                <p className="field-hint" style={{ marginTop: 0 }}>
                  Tempel baris dari Excel (kolom: Nama | Pre Test | Post Test | Nilai Akhir | Status):
                </p>
                <textarea
                  className="textarea"
                  rows={4}
                  value={bulkText}
                  onChange={(e) => setBulkText(e.target.value)}
                />
                <div style={{ display: 'flex', gap: 6, marginTop: 6 }}>
                  <button
                    type="button"
                    className="btn btn-sm btn-primary"
                    onClick={handleParseBulkScores}
                  >
                    Tambahkan Baris
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={() => setShowBulkBox(false)}
                  >
                    Batal
                  </button>
                </div>
              </div>
            )}

            <div className="rundown-list" style={{ maxHeight: 340, overflowY: 'auto' }}>
              {data.nilaiPesertaRows.map((row, idx) => (
                <div key={row.id} className="item-card" style={{ padding: 8 }}>
                  <div style={{ display: 'flex', gap: 6, marginBottom: 6, alignItems: 'center' }}>
                    <span className="field-hint" style={{ minWidth: 20 }}>
                      {idx + 1}.
                    </span>
                    <input
                      type="text"
                      className="input"
                      placeholder="Nama Peserta"
                      value={row.nama}
                      onChange={(e) => updateScoreRow(row.id, { nama: e.target.value })}
                    />
                    <button
                      type="button"
                      className="btn btn-sm btn-danger-ghost"
                      onClick={() =>
                        onChange({
                          nilaiPesertaRows: data.nilaiPesertaRows.filter((r) => r.id !== row.id),
                        })
                      }
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 4 }}>
                    <input
                      type="text"
                      className="input"
                      placeholder="Pre"
                      value={row.nilaiPreTest}
                      onChange={(e) => updateScoreRow(row.id, { nilaiPreTest: e.target.value })}
                    />
                    <input
                      type="text"
                      className="input"
                      placeholder="Post"
                      value={row.nilaiPostTest}
                      onChange={(e) => updateScoreRow(row.id, { nilaiPostTest: e.target.value })}
                    />
                    <input
                      type="text"
                      className="input"
                      placeholder="Akhir"
                      value={row.nilaiAkhir}
                      onChange={(e) => updateScoreRow(row.id, { nilaiAkhir: e.target.value })}
                    />
                    <input
                      type="text"
                      className="input"
                      placeholder="Status"
                      value={row.statusKelulusan}
                      onChange={(e) => updateScoreRow(row.id, { statusKelulusan: e.target.value })}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="section-divider" />
            <div className="field">
              <label className="field-label" htmlFor="ar-srv-link">
                g. Link Data Isian Survei Evaluasi Plataran Sehat
              </label>
              <input
                id="ar-srv-link"
                type="text"
                className="input"
                value={data.surveyLink}
                onChange={(e) => onChange({ surveyLink: e.target.value })}
              />
            </div>
            <PhotoSlotUploader
              label="g. Screenshot / Capture Survei Evaluasi (Opsional)"
              photos={data.surveyImages}
              maxPhotos={8}
              onChange={(surveyImages) => onChange({ surveyImages })}
              onError={onError}
            />
          </div>
        )}
      </div>

      <div className="editor-footer-nav">
        <button
          type="button"
          className="btn btn-sm"
          disabled={currentIdx === 0}
          onClick={() => onTabChange(ARCHIVE_TABS[currentIdx - 1].id)}
        >
          <ChevronLeft size={15} aria-hidden="true" />
          <span>Sebelumnya</span>
        </button>
        <div className="editor-step-progress">
          <span className="field-hint step-count-text">
            Langkah {currentIdx + 1} / {ARCHIVE_TABS.length}
          </span>
          <div className="editor-step-track" aria-hidden="true">
            <div
              className="editor-step-fill"
              style={{ transform: `scaleX(${(currentIdx + 1) / ARCHIVE_TABS.length})` }}
            />
          </div>
        </div>
        <button
          type="button"
          className="btn btn-sm btn-primary"
          disabled={currentIdx === ARCHIVE_TABS.length - 1}
          onClick={() => onTabChange(ARCHIVE_TABS[currentIdx + 1].id)}
        >
          <span>Berikutnya</span>
          <ChevronRight size={15} aria-hidden="true" />
        </button>
      </div>
    </>
  );
};
