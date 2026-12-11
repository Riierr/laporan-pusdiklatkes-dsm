import React, { useId, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Camera,
  ChevronDown,
  ChevronUp,
  Copy,
  ListChecks,
  Plus,
  Trash2,
} from 'lucide-react';
import {
  MAX_PHOTOS_PER_SKILL,
  ReportPhoto,
  TrainingBatch,
  TrainingDayLog,
  TrainingReportData,
  TrainingSessionItem,
  TrainingSessionTable,
} from '../types/report';
import { compressImageFile, isAcceptedImageFile } from '../utils/image';
import {
  createKkmnFullAngkatanPreset,
  createQuickKkmnDayWithSkills,
} from '../utils/kkmnPreset';
import {
  createBtclsFullAngkatanPreset,
  createEmptyBatch,
  createEmptyDayLog,
  createEmptySessionItem,
  createQuickDayWithTenSkills,
} from '../utils/reportPreset';
import { generateId } from '../utils/sampleData';

interface TrainingExecutionEditorProps {
  data: TrainingReportData;
  programKind?: 'btcls' | 'kkmn';
  onChange: (patch: Partial<TrainingReportData>) => void;
  onError: (msg: string) => void;
}

type Bab3SubTab = 'umum' | 'pra' | 'angkatan';

interface PhotoSlotUploaderProps {
  label: string;
  photos: ReportPhoto[];
  maxPhotos?: number;
  onChange: (photos: ReportPhoto[]) => void;
  onError: (msg: string) => void;
}

export const PhotoSlotUploader: React.FC<PhotoSlotUploaderProps> = ({
  label,
  photos,
  maxPhotos = MAX_PHOTOS_PER_SKILL,
  onChange,
  onError,
}) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isDrag, setIsDrag] = useState(false);

  const isFull = photos.length >= maxPhotos;
  const remaining = Math.max(0, maxPhotos - photos.length);

  const handleFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    if (remaining <= 0) {
      onError(
        `Maksimal ${maxPhotos} foto per skill station / sesi sudah tercapai. Hapus salah satu foto untuk mengganti.`
      );
      return;
    }

    const files = Array.from(fileList);
    const valid = files.filter(isAcceptedImageFile);
    if (valid.length < files.length) {
      onError(`${files.length - valid.length} file dilewati. Gunakan JPG, PNG, atau WEBP.`);
    }
    if (valid.length === 0) return;

    const accepted = valid.slice(0, remaining);
    if (valid.length > remaining) {
      onError(
        `Batas maksimal ${maxPhotos} foto per skill station. Hanya ${remaining} foto pertama yang ditambahkan.`
      );
    }

    setIsProcessing(true);
    try {
      const added: ReportPhoto[] = [];
      for (const file of accepted) {
        const { dataUrl, sizeLabel } = await compressImageFile(file, {
          maxWidth: 960,
          maxHeight: 760,
          quality: 0.74,
        });
        added.push({
          id: generateId('ph'),
          dataUrl,
          caption: '',
          fileName: file.name,
          sizeLabel,
        });
      }
      onChange([...photos, ...added].slice(0, maxPhotos));
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Gagal memproses foto.');
    } finally {
      setIsProcessing(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const movePhoto = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= photos.length) return;
    const next = [...photos];
    const [item] = next.splice(idx, 1);
    next.splice(target, 0, item);
    onChange(next);
  };

  return (
    <div className="field" style={{ marginBottom: 0 }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 8,
          marginBottom: 6,
        }}
      >
        <span className="field-label">
          {label} ({photos.length}/{maxPhotos} foto)
        </span>
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          hidden
          onChange={(e) => void handleFiles(e.target.files)}
        />
        <button
          type="button"
          className="btn btn-sm"
          disabled={isProcessing || isFull}
          onClick={() => inputRef.current?.click()}
        >
          <Camera size={14} aria-hidden="true" />
          <span>
            {isProcessing
              ? 'Memproses…'
              : isFull
                ? `Maksimal ${maxPhotos} Foto`
                : `Unggah Foto (sisa ${remaining})`}
          </span>
        </button>
      </div>

      {!isFull && (
        <button
          type="button"
          className={`skill-mini-dropzone${isDrag ? ' is-dragover' : ''}`}
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setIsDrag(true);
          }}
          onDragLeave={() => setIsDrag(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDrag(false);
            void handleFiles(e.dataTransfer.files);
          }}
          disabled={isProcessing}
        >
          <Camera size={15} aria-hidden="true" />
          <span>Seret atau pilih foto (maks. {maxPhotos} foto)</span>
        </button>
      )}

      {photos.length > 0 && (
        <div className="skill-photo-mini-list" style={{ marginTop: 8 }}>
          {photos.map((ph, idx) => (
            <div key={ph.id} className="skill-photo-mini-row">
              <img
                src={ph.dataUrl}
                alt={ph.caption || `Foto ${idx + 1}`}
                className="skill-photo-mini-thumb"
              />
              <span
                style={{
                  fontSize: 12,
                  color: 'var(--color-ink-secondary)',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                Foto #{idx + 1} · {ph.fileName} ({ph.sizeLabel})
              </span>
              <div className="skill-photo-mini-actions">
                <button
                  type="button"
                  className="btn btn-sm btn-ghost"
                  disabled={idx === 0}
                  onClick={() => movePhoto(idx, -1)}
                  aria-label={`Geser foto ${idx + 1} ke atas`}
                >
                  <ArrowUp size={13} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  className="btn btn-sm btn-ghost"
                  disabled={idx === photos.length - 1}
                  onClick={() => movePhoto(idx, 1)}
                  aria-label={`Geser foto ${idx + 1} ke bawah`}
                >
                  <ArrowDown size={13} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  className="btn btn-sm btn-danger-ghost"
                  onClick={() => onChange(photos.filter((p) => p.id !== ph.id))}
                  aria-label={`Hapus foto ${idx + 1}`}
                >
                  <Trash2 size={14} aria-hidden="true" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

interface SessionEditorCardProps {
  session: TrainingSessionItem;
  index: number;
  isExpanded: boolean;
  canMoveUp: boolean;
  canMoveDown: boolean;
  showMoveControls?: boolean;
  onToggle: () => void;
  onUpdate: (patch: Partial<TrainingSessionItem>) => void;
  onMove?: (dir: -1 | 1) => void;
  onDelete?: () => void;
  onError: (msg: string) => void;
}

const SessionEditorCard: React.FC<SessionEditorCardProps> = ({
  session,
  index,
  isExpanded,
  canMoveUp,
  canMoveDown,
  showMoveControls = true,
  onToggle,
  onUpdate,
  onMove,
  onDelete,
  onError,
}) => {
  const uid = useId();

  return (
    <div className="session-accordion-item">
      <div className="session-accordion-head">
        <button
          type="button"
          className="skill-accordion-btn"
          onClick={onToggle}
          aria-expanded={isExpanded}
        >
          <span className="skill-num-badge">{String(index + 1).padStart(2, '0')}</span>
          <div className="skill-head-text">
            <span className="skill-head-name">
              {session.judulMateri.trim() || `Materi / Skill Station #${index + 1}`}
            </span>
            <span className="skill-head-sub">
              {session.waktu.trim() ? `${session.waktu} · ` : ''}
              {session.photos.length}/{MAX_PHOTOS_PER_SKILL} foto
            </span>
          </div>
          {isExpanded ? (
            <ChevronUp size={15} aria-hidden="true" />
          ) : (
            <ChevronDown size={15} aria-hidden="true" />
          )}
        </button>

        {showMoveControls && (
          <div className="skill-head-actions">
            {onMove && (
              <>
                <button
                  type="button"
                  className="btn btn-sm btn-ghost"
                  disabled={!canMoveUp}
                  onClick={() => onMove(-1)}
                  title="Naikkan urutan"
                  aria-label={`Naikkan urutan ${session.judulMateri.trim() || `sesi ${index + 1}`}`}
                >
                  <ArrowUp size={14} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  className="btn btn-sm btn-ghost"
                  disabled={!canMoveDown}
                  onClick={() => onMove(1)}
                  title="Turunkan urutan"
                  aria-label={`Turunkan urutan ${session.judulMateri.trim() || `sesi ${index + 1}`}`}
                >
                  <ArrowDown size={14} aria-hidden="true" />
                </button>
              </>
            )}
            {onDelete && (
              <button
                type="button"
                className="btn btn-sm btn-danger-ghost"
                onClick={onDelete}
                title="Hapus materi/skill station"
                aria-label={`Hapus ${session.judulMateri.trim() || `sesi ${index + 1}`}`}
              >
                <Trash2 size={14} aria-hidden="true" />
              </button>
            )}
          </div>
        )}
      </div>

      {isExpanded && (
        <div className="session-accordion-body">
          <div className="field-grid" style={{ marginBottom: 12 }}>
            <div className="field">
              <label className="field-label" htmlFor={`${uid}-judul`}>
                Judul Materi / Skill Station
              </label>
              <input
                id={`${uid}-judul`}
                type="text"
                className="input"
                value={session.judulMateri}
                onChange={(e) => onUpdate({ judulMateri: e.target.value })}
                placeholder="Contoh: Materi: EKG"
              />
            </div>
            <div className="field">
              <label className="field-label" htmlFor={`${uid}-waktu`}>
                Pukul / Jam Pelaksanaan
              </label>
              <input
                id={`${uid}-waktu`}
                type="text"
                className="input"
                value={session.waktu}
                onChange={(e) => onUpdate({ waktu: e.target.value })}
                placeholder="Contoh: 08.00 – 09.52 WIB"
              />
            </div>
          </div>

          <div className="field">
            <label className="field-label" htmlFor={`${uid}-fasil`}>
              Fasilitator / Pengendali Pelatihan (Opsional)
            </label>
            <input
              id={`${uid}-fasil`}
              type="text"
              className="input"
              value={session.fasilitator}
              onChange={(e) => onUpdate({ fasilitator: e.target.value })}
              placeholder="Kosongkan jika tidak perlu ditampilkan di baris ini"
            />
          </div>

          <div className="field">
            <label className="field-label" htmlFor={`${uid}-desc`}>
              1. Deskripsi
            </label>
            <textarea
              id={`${uid}-desc`}
              className="textarea"
              style={{ minHeight: 62 }}
              value={session.deskripsi}
              onChange={(e) => onUpdate({ deskripsi: e.target.value })}
              placeholder="Deskripsi singkat materi / skill station…"
            />
          </div>

          <div className="field-grid" style={{ marginBottom: 12 }}>
            <div className="field">
              <label className="field-label" htmlFor={`${uid}-ketepatan`}>
                2. Ketepatan Waktu
              </label>
              <input
                id={`${uid}-ketepatan`}
                type="text"
                className="input"
                value={session.ketepatanWaktu}
                onChange={(e) => onUpdate({ ketepatanWaktu: e.target.value })}
                placeholder="Tepat"
              />
            </div>
            <div className="field">
              <label className="field-label" htmlFor={`${uid}-sistematika`}>
                3. Sistematika
              </label>
              <input
                id={`${uid}-sistematika`}
                type="text"
                className="input"
                value={session.sistematika}
                onChange={(e) => onUpdate({ sistematika: e.target.value })}
                placeholder="Terarah"
              />
            </div>
          </div>

          <div className="field">
            <label className="field-label" htmlFor={`${uid}-metode`}>
              4. Metode
            </label>
            <input
              id={`${uid}-metode`}
              type="text"
              className="input"
              value={session.metode}
              onChange={(e) => onUpdate({ metode: e.target.value })}
              placeholder="Contoh: Ceramah, Demonstrasi & Review, diskusi tanya jawab"
            />
          </div>

          <div className="field">
            <label className="field-label" htmlFor={`${uid}-alat`}>
              5. Alat Bantu
            </label>
            <input
              id={`${uid}-alat`}
              type="text"
              className="input"
              value={session.alatBantu}
              onChange={(e) => onUpdate({ alatBantu: e.target.value })}
              placeholder="Contoh: Set alat EKG, Probandus"
            />
          </div>

          <div className="field">
            <label className="field-label" htmlFor={`${uid}-kegfasil`}>
              6. Kegiatan Fasilitator
            </label>
            <textarea
              id={`${uid}-kegfasil`}
              className="textarea"
              style={{ minHeight: 64 }}
              value={session.kegiatanFasilitator}
              onChange={(e) => onUpdate({ kegiatanFasilitator: e.target.value })}
            />
          </div>

          <div className="field">
            <label className="field-label" htmlFor={`${uid}-kegpeserta`}>
              7. Kegiatan Peserta
            </label>
            <textarea
              id={`${uid}-kegpeserta`}
              className="textarea"
              style={{ minHeight: 64 }}
              value={session.kegiatanPeserta}
              onChange={(e) => onUpdate({ kegiatanPeserta: e.target.value })}
            />
          </div>

          <PhotoSlotUploader
            label="Foto Dokumentasi Skill Station / Sesi"
            photos={session.photos}
            maxPhotos={MAX_PHOTOS_PER_SKILL}
            onChange={(photos) => onUpdate({ photos: photos.slice(0, MAX_PHOTOS_PER_SKILL) })}
            onError={onError}
          />
        </div>
      )}
    </div>
  );
};

export const TrainingExecutionEditor: React.FC<TrainingExecutionEditorProps> = ({
  data,
  programKind = 'btcls',
  onChange,
  onError,
}) => {
  const [subTab, setSubTab] = useState<Bab3SubTab>('angkatan');
  const [activeBatchIdx, setActiveBatchIdx] = useState(0);
  const [expandedDays, setExpandedDays] = useState<Record<string, boolean>>({});
  const [expandedSessions, setExpandedSessions] = useState<Record<string, boolean>>({});

  const safeBatchIdx = Math.min(activeBatchIdx, Math.max(0, data.batches.length - 1));
  const activeBatch: TrainingBatch | undefined = data.batches[safeBatchIdx];

  const toggleDay = (id: string) =>
    setExpandedDays((prev) => ({ ...prev, [id]: !prev[id] }));

  const toggleSession = (id: string) =>
    setExpandedSessions((prev) => ({ ...prev, [id]: !prev[id] }));

  const updateBatch = (batchId: string, patch: Partial<TrainingBatch>) => {
    onChange({
      batches: data.batches.map((b) => (b.id === batchId ? { ...b, ...patch } : b)),
    });
  };

  const handleAddBatch = () => {
    const nextNum = data.batches.length + 1;
    const letters = 'abcdefghijklmnopqrstuvwxyz';
    const prefix = letters[(nextNum - 1) % letters.length] || String(nextNum);
    const created = createEmptyBatch(`${prefix}. Gelombang I Angkatan ${nextNum}`);
    onChange({ batches: [...data.batches, created] });
    setActiveBatchIdx(data.batches.length);
  };

  const handleDuplicateBatch = (batch: TrainingBatch) => {
    const nextNum = data.batches.length + 1;
    const letters = 'abcdefghijklmnopqrstuvwxyz';
    const prefix = letters[(nextNum - 1) % letters.length] || String(nextNum);
    const cloned: TrainingBatch = {
      ...batch,
      id: generateId('bat'),
      namaAngkatan: `${prefix}. Gelombang I Angkatan ${nextNum}`,
      penutupanPhotos: [], // Foto berbeda tiap angkatan, kosongkan agar mudah diisi foto baru
      days: batch.days.map((d) => ({
        ...d,
        id: generateId('day'),
        fotoSuasana: [],
        tables: d.tables.map((t) => ({
          ...t,
          id: generateId('tbl'),
          bannerTitle: t.bannerTitle.replace(/ANGKATAN\s+\d+/i, `ANGKATAN ${nextNum}`),
          sessions: t.sessions.map((s) => ({
            ...s,
            id: generateId('ses'),
            photos: [],
          })),
        })),
      })),
    };
    onChange({ batches: [...data.batches, cloned] });
    setActiveBatchIdx(data.batches.length);
  };

  const handleDeleteBatch = (batchId: string) => {
    if (data.batches.length <= 1) return;
    const next = data.batches.filter((b) => b.id !== batchId);
    onChange({ batches: next });
    setActiveBatchIdx(0);
  };

  const handleLoadFullBatchPreset = (batch: TrainingBatch, idx: number) => {
    const label = programKind === 'kkmn' ? 'KKMN' : 'BTCLS';
    const ok = window.confirm(
      `Muat struktur lengkap Hari 1 s.d 6 ${label} (Daring, Skill Station Luring, Post Test & Ujian) ke "${batch.namaAngkatan}"?`
    );
    if (!ok) return;
    const preset =
      programKind === 'kkmn'
        ? createKkmnFullAngkatanPreset(idx + 1, false)
        : createBtclsFullAngkatanPreset(idx + 1, false);
    updateBatch(batch.id, {
      days: preset.days,
      tampilkanPenutupanFoto: preset.tampilkanPenutupanFoto,
      judulPenutupanFoto: preset.judulPenutupanFoto,
    });
  };

  const handleAppendSkillDays = (batch: TrainingBatch, idx: number) => {
    const { day4, day5 } =
      programKind === 'kkmn'
        ? createQuickKkmnDayWithSkills(idx + 1, false)
        : createQuickDayWithTenSkills(idx + 1, false);
    updateBatch(batch.id, { days: [...batch.days, day4, day5] });
    setExpandedDays((prev) => ({ ...prev, [day4.id]: true }));
  };

  const updateDay = (batch: TrainingBatch, dayId: string, patch: Partial<TrainingDayLog>) => {
    updateBatch(batch.id, {
      days: batch.days.map((d) => (d.id === dayId ? { ...d, ...patch } : d)),
    });
  };

  const updateTable = (
    batch: TrainingBatch,
    day: TrainingDayLog,
    tblId: string,
    patch: Partial<TrainingSessionTable>
  ) => {
    updateDay(batch, day.id, {
      tables: day.tables.map((t) => (t.id === tblId ? { ...t, ...patch } : t)),
    });
  };

  return (
    <div>
      <div className="st-subtabs" style={{ gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' }}>
        <button
          type="button"
          className={`st-subtab-btn${subTab === 'umum' ? ' is-active' : ''}`}
          onClick={() => setSubTab('umum')}
        >
          Info Umum (A–F)
        </button>
        <button
          type="button"
          className={`st-subtab-btn${subTab === 'pra' ? ' is-active' : ''}`}
          onClick={() => setSubTab('pra')}
        >
          Pra &amp; Pembukaan
        </button>
        <button
          type="button"
          className={`st-subtab-btn${subTab === 'angkatan' ? ' is-active' : ''}`}
          onClick={() => setSubTab('angkatan')}
        >
          Angkatan &amp; Skill ({data.batches.length})
        </button>
      </div>

      {subTab === 'umum' && (
        <div>
          <h2 className="editor-section-title">BAB III — Informasi Umum Pelaksanaan</h2>

          <div className="field">
            <label className="field-label">A. Peserta</label>
            <textarea
              className="textarea"
              value={data.bab3Peserta}
              onChange={(e) => onChange({ bab3Peserta: e.target.value })}
            />
          </div>

          <div className="field">
            <label className="field-label">B. Jumlah Peserta</label>
            <textarea
              className="textarea"
              style={{ minHeight: 64 }}
              value={data.bab3JumlahPeserta}
              onChange={(e) => onChange({ bab3JumlahPeserta: e.target.value })}
            />
          </div>

          <div className="field">
            <label className="field-label">C. Pengantar Fasilitator</label>
            <input
              type="text"
              className="input"
              value={data.bab3FasilitatorIntro}
              onChange={(e) => onChange({ bab3FasilitatorIntro: e.target.value })}
            />
          </div>

          <div className="field">
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 6,
              }}
            >
              <span className="field-label">Kriteria Fasilitator (Daftar Nomor)</span>
              <button
                type="button"
                className="btn btn-sm"
                onClick={() =>
                  onChange({ bab3FasilitatorList: [...data.bab3FasilitatorList, ''] })
                }
              >
                <Plus size={14} />
                <span>Tambah</span>
              </button>
            </div>
            <div className="rundown-list">
              {data.bab3FasilitatorList.map((txt, idx) => (
                <div key={idx} style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                  <span className="field-hint" style={{ minWidth: 18 }}>
                    {idx + 1}.
                  </span>
                  <input
                    type="text"
                    className="input"
                    value={txt}
                    onChange={(e) => {
                      const next = [...data.bab3FasilitatorList];
                      next[idx] = e.target.value;
                      onChange({ bab3FasilitatorList: next });
                    }}
                  />
                  <button
                    type="button"
                    className="btn btn-sm btn-danger-ghost"
                    onClick={() =>
                      onChange({
                        bab3FasilitatorList: data.bab3FasilitatorList.filter((_, i) => i !== idx),
                      })
                    }
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="field">
            <label className="field-label">D. Waktu Penyelenggaraan</label>
            <textarea
              className="textarea"
              style={{ minHeight: 68 }}
              value={data.bab3WaktuPenyelenggaraan}
              onChange={(e) => onChange({ bab3WaktuPenyelenggaraan: e.target.value })}
            />
          </div>

          <div className="field">
            <label className="field-label">E. Alat Bantu</label>
            <textarea
              className="textarea"
              style={{ minHeight: 68 }}
              value={data.bab3AlatBantu}
              onChange={(e) => onChange({ bab3AlatBantu: e.target.value })}
            />
          </div>

          <div className="field">
            <label className="field-label">F. Biaya</label>
            <textarea
              className="textarea"
              style={{ minHeight: 60 }}
              value={data.bab3Biaya}
              onChange={(e) => onChange({ bab3Biaya: e.target.value })}
            />
          </div>
        </div>
      )}

      {subTab === 'pra' && (
        <div>
          <h2 className="editor-section-title">G.1 &amp; G.2 — Pra Pelatihan &amp; Pembukaan</h2>
          <p className="field-hint" style={{ marginTop: -8, marginBottom: 14 }}>
            Setiap sesi maksimal {MAX_PHOTOS_PER_SKILL} foto dokumentasi (ditampilkan di kolom kiri
            tabel DOKUMENTASI | KETERANGAN).
          </p>

          <div className="subsection-flat" style={{ marginBottom: 14 }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700 }}>
              <input
                type="checkbox"
                checked={data.tampilkanPraPelatihan}
                onChange={(e) => onChange({ tampilkanPraPelatihan: e.target.checked })}
              />
              <span>Tampilkan 1. Simulasi Apersepsi Pra Pelatihan &amp; Safety Briefing</span>
            </label>

            {data.tampilkanPraPelatihan && (
              <>
                <div className="field" style={{ marginTop: 4 }}>
                  <label className="field-label" htmlFor="pra-judul">
                    Judul Sub-Bagian
                  </label>
                  <input
                    id="pra-judul"
                    type="text"
                    className="input"
                    value={data.praPelatihanJudul}
                    onChange={(e) => onChange({ praPelatihanJudul: e.target.value })}
                  />
                </div>
                <div className="field">
                  <label className="field-label" htmlFor="pra-intro">
                    Paragraf Pengantar
                  </label>
                  <textarea
                    id="pra-intro"
                    className="textarea"
                    style={{ minHeight: 64 }}
                    value={data.praPelatihanIntro}
                    onChange={(e) => onChange({ praPelatihanIntro: e.target.value })}
                  />
                </div>
                <SessionEditorCard
                  session={data.praPelatihanSession}
                  index={0}
                  isExpanded={true}
                  canMoveUp={false}
                  canMoveDown={false}
                  showMoveControls={false}
                  onToggle={() => {}}
                  onUpdate={(patch) =>
                    onChange({ praPelatihanSession: { ...data.praPelatihanSession, ...patch } })
                  }
                  onError={onError}
                />
              </>
            )}
          </div>

          <div className="subsection-flat">
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700 }}>
              <input
                type="checkbox"
                checked={data.tampilkanPembukaan}
                onChange={(e) => onChange({ tampilkanPembukaan: e.target.checked })}
              />
              <span>Tampilkan 2. Pembukaan Pelatihan</span>
            </label>

            {data.tampilkanPembukaan && (
              <>
                <div className="field" style={{ marginTop: 4 }}>
                  <label className="field-label" htmlFor="pembukaan-judul">
                    Judul Sub-Bagian
                  </label>
                  <input
                    id="pembukaan-judul"
                    type="text"
                    className="input"
                    value={data.pembukaanJudul}
                    onChange={(e) => onChange({ pembukaanJudul: e.target.value })}
                  />
                </div>
                <div className="field">
                  <label className="field-label" htmlFor="pembukaan-intro">
                    Paragraf Pengantar
                  </label>
                  <textarea
                    id="pembukaan-intro"
                    className="textarea"
                    style={{ minHeight: 64 }}
                    value={data.pembukaanIntro}
                    onChange={(e) => onChange({ pembukaanIntro: e.target.value })}
                  />
                </div>
                <SessionEditorCard
                  session={data.pembukaanSession}
                  index={0}
                  isExpanded={true}
                  canMoveUp={false}
                  canMoveDown={false}
                  showMoveControls={false}
                  onToggle={() => {}}
                  onUpdate={(patch) =>
                    onChange({ pembukaanSession: { ...data.pembukaanSession, ...patch } })
                  }
                  onError={onError}
                />
              </>
            )}
          </div>
        </div>
      )}

      {subTab === 'angkatan' && (
        <div>
          <div className="skill-toolbar-head" style={{ marginBottom: 12 }}>
            <h2 className="editor-section-title" style={{ margin: 0 }}>
              G.3 — Proses Pembelajaran &amp; Skill Station
            </h2>
            <button type="button" className="btn btn-sm btn-primary" onClick={handleAddBatch}>
              <Plus size={14} />
              <span>Tambah Angkatan</span>
            </button>
          </div>

          <div className="field">
            <label className="field-label">Judul Bagian Pembelajaran</label>
            <input
              type="text"
              className="input"
              value={data.pembelajaranJudul}
              onChange={(e) => onChange({ pembelajaranJudul: e.target.value })}
              placeholder="Contoh: 3. Pelaksanaan Proses Pembelajaran Gelombang I"
            />
          </div>

          {/* Pilihan Angkatan */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 12 }}>
            {data.batches.map((b, idx) => (
              <button
                key={b.id}
                type="button"
                className={`btn btn-sm${idx === safeBatchIdx ? ' btn-primary' : ''}`}
                onClick={() => setActiveBatchIdx(idx)}
              >
                Angkatan {idx + 1}
              </button>
            ))}
          </div>

          {activeBatch && (
            <div className="batch-section">
              <div className="field" style={{ marginBottom: 0 }}>
                <label className="field-label" htmlFor={`batch-name-${activeBatch.id}`}>
                  Nama Sub-Bab Angkatan
                </label>
                <div style={{ display: 'flex', gap: 6 }}>
                  <input
                    id={`batch-name-${activeBatch.id}`}
                    type="text"
                    className="input"
                    value={activeBatch.namaAngkatan}
                    onChange={(e) =>
                      updateBatch(activeBatch.id, { namaAngkatan: e.target.value })
                    }
                    placeholder="Contoh: a. Gelombang I Angkatan 1"
                  />
                  {data.batches.length > 1 && (
                    <button
                      type="button"
                      className="btn btn-sm btn-danger-ghost"
                      onClick={() => handleDeleteBatch(activeBatch.id)}
                      title="Hapus Angkatan ini"
                      aria-label={`Hapus ${activeBatch.namaAngkatan}`}
                    >
                      <Trash2 size={14} aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                <button
                  type="button"
                  className="btn btn-sm btn-soft"
                  onClick={() => handleLoadFullBatchPreset(activeBatch, safeBatchIdx)}
                >
                  <ListChecks size={14} aria-hidden="true" />
                  <span>{programKind === 'kkmn' ? 'Preset Hari 1–6 KKMN' : 'Preset Hari 1–6 BTCLS'}</span>
                </button>
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => handleAppendSkillDays(activeBatch, safeBatchIdx)}
                >
                  <Plus size={14} aria-hidden="true" />
                  <span>
                    {programKind === 'kkmn'
                      ? '+ Skill Station KKMN (Hari 4 & 5)'
                      : '+ 10 Skill Station (Hari 4 & 5)'}
                  </span>
                </button>
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => handleDuplicateBatch(activeBatch)}
                  title="Salin struktur hari & materi ke Angkatan baru"
                >
                  <Copy size={14} aria-hidden="true" />
                  <span>Duplikat ke Angkatan Baru</span>
                </button>
              </div>

              <p className="field-hint" style={{ margin: 0 }}>
                Aturan foto: setiap skill station / materi hanya diisi maksimal{' '}
                <strong>{MAX_PHOTOS_PER_SKILL} foto</strong> (tidak lebih).
              </p>

              {/* Daftar Hari Pembelajaran dalam Angkatan */}
              <div className="skill-editor-list">
                {activeBatch.days.map((day, dIdx) => {
                  const isDayOpen = !!expandedDays[day.id];
                  const totalSes = day.tables.reduce((acc, t) => acc + t.sessions.length, 0);
                  const totalPhotos =
                    day.fotoSuasana.length +
                    day.tables.reduce(
                      (acc, t) =>
                        acc + t.sessions.reduce((sAcc, s) => sAcc + s.photos.length, 0),
                      0
                    );

                  return (
                    <div key={day.id} className="skill-editor-card">
                      <div className="skill-editor-card-head">
                        <button
                          type="button"
                          className="skill-accordion-btn"
                          onClick={() => toggleDay(day.id)}
                          aria-expanded={isDayOpen}
                        >
                          <span className="skill-num-badge">
                            {String(dIdx + 1).padStart(2, '0')}
                          </span>
                          <div className="skill-head-text">
                            <span className="skill-head-name">
                              {day.judulHari.trim() || `Hari #${dIdx + 1}`}
                            </span>
                            <span className="skill-head-sub">
                              {totalSes} sesi/skill station · {totalPhotos} foto
                            </span>
                          </div>
                          {isDayOpen ? (
                            <ChevronUp size={15} aria-hidden="true" />
                          ) : (
                            <ChevronDown size={15} aria-hidden="true" />
                          )}
                        </button>

                        <div className="skill-head-actions">
                          <button
                            type="button"
                            className="btn btn-sm btn-danger-ghost"
                            onClick={() =>
                              updateBatch(activeBatch.id, {
                                days: activeBatch.days.filter((d) => d.id !== day.id),
                              })
                            }
                            title="Hapus hari ini"
                            aria-label={`Hapus ${day.judulHari.trim() || `Hari #${dIdx + 1}`}`}
                          >
                            <Trash2 size={14} aria-hidden="true" />
                          </button>
                        </div>
                      </div>

                      {isDayOpen && (
                        <div className="skill-editor-card-body" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                          <div className="field" style={{ marginBottom: 0 }}>
                            <label className="field-label" htmlFor={`day-title-${day.id}`}>
                              Judul Hari Pembelajaran
                            </label>
                            <input
                              id={`day-title-${day.id}`}
                              type="text"
                              className="input"
                              value={day.judulHari}
                              onChange={(e) =>
                                updateDay(activeBatch, day.id, { judulHari: e.target.value })
                              }
                            />
                          </div>

                          <div className="field" style={{ marginBottom: 0 }}>
                            <label className="field-label" htmlFor={`day-desc-${day.id}`}>
                              Narasi Pembuka Hari
                            </label>
                            <textarea
                              id={`day-desc-${day.id}`}
                              className="textarea"
                              style={{ minHeight: 74 }}
                              value={day.deskripsiHari}
                              onChange={(e) =>
                                updateDay(activeBatch, day.id, { deskripsiHari: e.target.value })
                              }
                            />
                          </div>

                          <div className="subsection-flat">
                            <PhotoSlotUploader
                              label="Foto Suasana / Safety Briefing Luring (Opsional)"
                              photos={day.fotoSuasana}
                              maxPhotos={MAX_PHOTOS_PER_SKILL}
                              onChange={(fotoSuasana) =>
                                updateDay(activeBatch, day.id, {
                                  fotoSuasana: fotoSuasana.slice(0, MAX_PHOTOS_PER_SKILL),
                                })
                              }
                              onError={onError}
                            />
                            {day.fotoSuasana.length > 0 && (
                              <input
                                type="text"
                                className="input"
                                aria-label="Keterangan foto suasana"
                                value={day.fotoSuasanaCaption}
                                onChange={(e) =>
                                  updateDay(activeBatch, day.id, {
                                    fotoSuasanaCaption: e.target.value,
                                  })
                                }
                                placeholder="Keterangan foto suasana (opsional, misal: Safety Briefing Sesi Luring)"
                              />
                            )}
                          </div>

                          {day.tables.map((tbl) => (
                            <div key={tbl.id} className="table-group-section">
                              <div className="field" style={{ marginBottom: 4 }}>
                                <div
                                  style={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    marginBottom: 4,
                                  }}
                                >
                                  <label className="field-label" htmlFor={`tbl-banner-${tbl.id}`}>
                                    Header Banner Tabel
                                  </label>
                                  {day.tables.length > 1 && (
                                    <button
                                      type="button"
                                      className="btn btn-sm btn-danger-ghost"
                                      onClick={() =>
                                        updateDay(activeBatch, day.id, {
                                          tables: day.tables.filter((t) => t.id !== tbl.id),
                                        })
                                      }
                                    >
                                      Hapus Tabel
                                    </button>
                                  )}
                                </div>
                                <input
                                  id={`tbl-banner-${tbl.id}`}
                                  type="text"
                                  className="input"
                                  value={tbl.bannerTitle}
                                  onChange={(e) =>
                                    updateTable(activeBatch, day, tbl.id, {
                                      bannerTitle: e.target.value,
                                    })
                                  }
                                  placeholder="PEMBELAJARAN LURING ANGKATAN 1"
                                />
                              </div>

                              <div className="session-list-flat">
                                {tbl.sessions.map((ses, sIdx) => (
                                  <SessionEditorCard
                                    key={ses.id}
                                    session={ses}
                                    index={sIdx}
                                    isExpanded={!!expandedSessions[ses.id]}
                                    canMoveUp={sIdx > 0}
                                    canMoveDown={sIdx < tbl.sessions.length - 1}
                                    onToggle={() => toggleSession(ses.id)}
                                    onUpdate={(patch) =>
                                      updateTable(activeBatch, day, tbl.id, {
                                        sessions: tbl.sessions.map((item) =>
                                          item.id === ses.id ? { ...item, ...patch } : item
                                        ),
                                      })
                                    }
                                    onMove={(dir) => {
                                      const target = sIdx + dir;
                                      if (target < 0 || target >= tbl.sessions.length) return;
                                      const next = [...tbl.sessions];
                                      const [moved] = next.splice(sIdx, 1);
                                      next.splice(target, 0, moved);
                                      updateTable(activeBatch, day, tbl.id, { sessions: next });
                                    }}
                                    onDelete={() =>
                                      updateTable(activeBatch, day, tbl.id, {
                                        sessions: tbl.sessions.filter((item) => item.id !== ses.id),
                                      })
                                    }
                                    onError={onError}
                                  />
                                ))}
                              </div>

                              <button
                                type="button"
                                className="btn btn-sm"
                                style={{ marginTop: 10, width: '100%' }}
                                onClick={() => {
                                  const created = createEmptySessionItem(
                                    `Materi ${tbl.sessions.length + 1}`
                                  );
                                  updateTable(activeBatch, day, tbl.id, {
                                    sessions: [...tbl.sessions, created],
                                  });
                                  setExpandedSessions((prev) => ({
                                    ...prev,
                                    [created.id]: true,
                                  }));
                                }}
                              >
                                <Plus size={14} />
                                <span>Tambah Skill Station / Materi</span>
                              </button>
                            </div>
                          ))}

                          <button
                            type="button"
                            className="btn btn-sm btn-ghost"
                            onClick={() =>
                              updateDay(activeBatch, day.id, {
                                tables: [
                                  ...day.tables,
                                  {
                                    id: generateId('tbl'),
                                    bannerTitle: `SESI TAMBAHAN ANGKATAN ${safeBatchIdx + 1}`,
                                    sessions: [createEmptySessionItem('Materi / Ujian')],
                                  },
                                ],
                              })
                            }
                          >
                            <Plus size={14} />
                            <span>Tambah Kelompok Tabel Sesi di Hari Ini</span>
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <button
                type="button"
                className="btn btn-sm"
                onClick={() => {
                  const nextIdx = activeBatch.days.length + 1;
                  const created = createEmptyDayLog(
                    `${nextIdx}) Pembelajaran hari ke-${nextIdx}`,
                    `PEMBELAJARAN ANGKATAN ${safeBatchIdx + 1}`
                  );
                  updateBatch(activeBatch.id, { days: [...activeBatch.days, created] });
                  setExpandedDays((prev) => ({ ...prev, [created.id]: true }));
                }}
              >
                <Plus size={14} />
                <span>Tambah Hari Pembelajaran</span>
              </button>

              {/* Foto Penutupan Angkatan */}
              <div
                style={{
                  borderTop: '1px solid var(--color-border)',
                  paddingTop: 12,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 10,
                }}
              >
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 600 }}>
                  <input
                    type="checkbox"
                    checked={activeBatch.tampilkanPenutupanFoto}
                    onChange={(e) =>
                      updateBatch(activeBatch.id, {
                        tampilkanPenutupanFoto: e.target.checked,
                      })
                    }
                  />
                  <span>Tampilkan Foto Evaluasi &amp; Penutupan Angkatan</span>
                </label>

                {activeBatch.tampilkanPenutupanFoto && (
                  <>
                    <input
                      type="text"
                      className="input"
                      value={activeBatch.judulPenutupanFoto}
                      onChange={(e) =>
                        updateBatch(activeBatch.id, { judulPenutupanFoto: e.target.value })
                      }
                      placeholder="7) Evaluasi dan Penutupan Pelaksanaan Pembelajaran"
                    />
                    <PhotoSlotUploader
                      label="Foto Bersama / Penutupan"
                      photos={activeBatch.penutupanPhotos}
                      maxPhotos={MAX_PHOTOS_PER_SKILL}
                      onChange={(penutupanPhotos) =>
                        updateBatch(activeBatch.id, {
                          penutupanPhotos: penutupanPhotos.slice(0, MAX_PHOTOS_PER_SKILL),
                        })
                      }
                      onError={onError}
                    />
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
