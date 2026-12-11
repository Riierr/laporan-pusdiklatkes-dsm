import React, { useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Camera,
  ChevronDown,
  ChevronUp,
  ListChecks,
  Plus,
  Trash2,
} from 'lucide-react';
import { ActivitySkillItem, ReportPhoto } from '../types/report';
import { compressImageFile, isAcceptedImageFile } from '../utils/image';
import {
  createEmptySkillItem,
  createTenSkillsPreset,
  generateId,
} from '../utils/sampleData';

interface SkillItemsEditorProps {
  sectionTitle: string;
  items: ActivitySkillItem[];
  onChangeTitle: (title: string) => void;
  onChangeItems: (items: ActivitySkillItem[]) => void;
  onError: (message: string) => void;
}

const MAX_PHOTOS_PER_SKILL = 2;

const STATUS_SUGGESTIONS = [
  'Terlaksana tepat waktu',
  'Terlaksana dengan baik',
  'Terlaksana dengan penyesuaian waktu',
];

export const SkillItemsEditor: React.FC<SkillItemsEditorProps> = ({
  sectionTitle,
  items,
  onChangeTitle,
  onChangeItems,
  onError,
}) => {
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>(() => {
    const init: Record<string, boolean> = {};
    if (items[0]) init[items[0].id] = true;
    return init;
  });
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [dragSkillId, setDragSkillId] = useState<string | null>(null);
  const fileInputsRef = useRef<Record<string, HTMLInputElement | null>>({});

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const expandAll = (open: boolean) => {
    const next: Record<string, boolean> = {};
    items.forEach((item) => {
      next[item.id] = open;
    });
    setExpandedIds(next);
  };

  const updateItem = (id: string, patch: Partial<ActivitySkillItem>) => {
    onChangeItems(
      items.map((item) => (item.id === id ? { ...item, ...patch } : item))
    );
  };

  const handleAddSkill = () => {
    const nextItem = createEmptySkillItem('');
    onChangeItems([...items, nextItem]);
    setExpandedIds((prev) => ({ ...prev, [nextItem.id]: true }));
  };

  const handleLoadTenPreset = () => {
    const hasContent = items.some(
      (i) =>
        i.namaKegiatan.trim() ||
        i.deskripsiSingkat.trim() ||
        i.photos.length > 0
    );
    if (hasContent) {
      const ok = window.confirm(
        'Ganti daftar kegiatan saat ini dengan Preset 10 Skill Kegawatdaruratan?'
      );
      if (!ok) return;
    }
    const preset = createTenSkillsPreset(false);
    onChangeItems(preset);
    const nextExp: Record<string, boolean> = {};
    if (preset[0]) nextExp[preset[0].id] = true;
    setExpandedIds(nextExp);
  };

  const handleMoveSkill = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= items.length) return;
    const next = [...items];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    onChangeItems(next);
  };

  const handleDeleteSkill = (id: string) => {
    onChangeItems(items.filter((i) => i.id !== id));
  };

  const handleUploadPhotos = async (skillId: string, fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;

    const currentTarget = items.find((i) => i.id === skillId);
    if (!currentTarget) return;

    const remainingSlots = MAX_PHOTOS_PER_SKILL - currentTarget.photos.length;
    if (remainingSlots <= 0) {
      onError(
        `Maksimal ${MAX_PHOTOS_PER_SKILL} foto untuk 1 kegiatan sudah tercapai. Hapus salah satu foto jika ingin mengganti.`
      );
      return;
    }

    const files = Array.from(fileList);
    const valid = files.filter(isAcceptedImageFile);
    if (valid.length < files.length) {
      onError(
        `${files.length - valid.length} file dilewati. Gunakan gambar JPG, PNG, atau WEBP.`
      );
    }
    if (valid.length === 0) return;

    const acceptedBatch = valid.slice(0, remainingSlots);
    if (valid.length > remainingSlots) {
      onError(
        `Maksimal ${MAX_PHOTOS_PER_SKILL} foto per kegiatan. Hanya ${remainingSlots} foto pertama yang ditambahkan.`
      );
    }

    setProcessingId(skillId);
    try {
      const uploaded: ReportPhoto[] = [];
      for (const file of acceptedBatch) {
        const { dataUrl, sizeLabel } = await compressImageFile(file, {
          maxWidth: 960,
          maxHeight: 960,
          quality: 0.75,
        });
        uploaded.push({
          id: generateId('ph'),
          dataUrl,
          caption: '',
          fileName: file.name,
          sizeLabel,
        });
      }
      updateItem(skillId, {
        photos: [...currentTarget.photos, ...uploaded].slice(0, MAX_PHOTOS_PER_SKILL),
      });
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Gagal memproses foto.');
    } finally {
      setProcessingId(null);
      const input = fileInputsRef.current[skillId];
      if (input) input.value = '';
    }
  };

  const handlePhotoCaption = (skillId: string, photoId: string, caption: string) => {
    const target = items.find((i) => i.id === skillId);
    if (!target) return;
    updateItem(skillId, {
      photos: target.photos.map((p) => (p.id === photoId ? { ...p, caption } : p)),
    });
  };

  const handleMovePhoto = (skillId: string, photoIdx: number, dir: -1 | 1) => {
    const target = items.find((i) => i.id === skillId);
    if (!target) return;
    const swapIdx = photoIdx + dir;
    if (swapIdx < 0 || swapIdx >= target.photos.length) return;
    const nextPhotos = [...target.photos];
    const [moved] = nextPhotos.splice(photoIdx, 1);
    nextPhotos.splice(swapIdx, 0, moved);
    updateItem(skillId, { photos: nextPhotos });
  };

  const handleRemovePhoto = (skillId: string, photoId: string) => {
    const target = items.find((i) => i.id === skillId);
    if (!target) return;
    updateItem(skillId, {
      photos: target.photos.filter((p) => p.id !== photoId),
    });
  };

  return (
    <div>
      <div className="skill-toolbar-head">
        <h2 className="editor-section-title" style={{ margin: 0 }}>
          Daftar Kegiatan / Skill ({items.length})
        </h2>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-sm"
            onClick={handleLoadTenPreset}
            title="Muat daftar 10 skill (BHD, Triase, Resusitasi Cairan, dll)"
          >
            <ListChecks size={14} />
            <span>Preset 10 Skill</span>
          </button>
          <button
            type="button"
            className="btn btn-sm btn-primary"
            onClick={handleAddSkill}
          >
            <Plus size={14} />
            <span>Tambah Skill</span>
          </button>
        </div>
      </div>

      <div className="field" style={{ marginTop: 12 }}>
        <label className="field-label" htmlFor="skill-section-title">
          Judul Bagian di Laporan
        </label>
        <input
          id="skill-section-title"
          type="text"
          className="input"
          value={sectionTitle}
          onChange={(e) => onChangeTitle(e.target.value)}
          placeholder="Contoh: Rincian Pelaksanaan 10 Skill Kegiatan"
        />
      </div>

      {items.length > 1 && (
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 10,
          }}
        >
          <span className="field-hint">
            Tiap kegiatan bisa mengunggah hingga {MAX_PHOTOS_PER_SKILL} foto dokumentasi.
          </span>
          <div style={{ display: 'flex', gap: 6 }}>
            <button
              type="button"
              className="btn btn-sm btn-ghost"
              onClick={() => expandAll(true)}
            >
              Buka Semua
            </button>
            <button
              type="button"
              className="btn btn-sm btn-ghost"
              onClick={() => expandAll(false)}
            >
              Tutup Semua
            </button>
          </div>
        </div>
      )}

      {items.length === 0 ? (
        <div className="rundown-row" style={{ textAlign: 'center', padding: 20 }}>
          <p className="field-hint" style={{ margin: '0 0 10px' }}>
            Belum ada kegiatan/skill. Tambahkan satu per satu atau gunakan Preset 10 Skill.
          </p>
          <div style={{ display: 'flex', gap: 8, justifyContent: 'center' }}>
            <button type="button" className="btn btn-sm" onClick={handleLoadTenPreset}>
              Muat Preset 10 Skill
            </button>
            <button
              type="button"
              className="btn btn-sm btn-primary"
              onClick={handleAddSkill}
            >
              + Tambah Kegiatan
            </button>
          </div>
        </div>
      ) : (
        <div className="skill-editor-list">
          {items.map((item, idx) => {
            const isOpen = !!expandedIds[item.id];
            const isFull = item.photos.length >= MAX_PHOTOS_PER_SKILL;
            const remaining = MAX_PHOTOS_PER_SKILL - item.photos.length;

            return (
              <div key={item.id} className="skill-editor-card">
                <div className="skill-editor-card-head">
                  <button
                    type="button"
                    className="skill-accordion-btn"
                    onClick={() => toggleExpand(item.id)}
                    aria-expanded={isOpen}
                  >
                    <span className="skill-num-badge">{idx + 1}</span>
                    <div className="skill-head-text">
                      <span className="skill-head-name">
                        {item.namaKegiatan.trim() || `Kegiatan / Skill #${idx + 1}`}
                      </span>
                      <span className="skill-head-sub">
                        {item.statusPelaksanaan.trim() || 'Belum ada status'},{' '}
                        {item.photos.length}/{MAX_PHOTOS_PER_SKILL} foto
                      </span>
                    </div>
                    {isOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                  </button>

                  <div className="skill-head-actions">
                    <button
                      type="button"
                      className="btn btn-sm btn-ghost"
                      onClick={() => handleMoveSkill(idx, -1)}
                      disabled={idx === 0}
                      title="Naikkan urutan"
                      aria-label={`Naikkan skill ${idx + 1}`}
                    >
                      <ArrowUp size={14} />
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm btn-ghost"
                      onClick={() => handleMoveSkill(idx, 1)}
                      disabled={idx === items.length - 1}
                      title="Turunkan urutan"
                      aria-label={`Turunkan skill ${idx + 1}`}
                    >
                      <ArrowDown size={14} />
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm btn-danger-ghost"
                      onClick={() => handleDeleteSkill(item.id)}
                      title="Hapus skill ini"
                      aria-label={`Hapus skill ${idx + 1}`}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>

                {isOpen && (
                  <div className="skill-editor-card-body">
                    <div className="field">
                      <label
                        className="field-label"
                        htmlFor={`sk-name-${item.id}`}
                      >
                        Nama Kegiatan / Skill
                      </label>
                      <input
                        id={`sk-name-${item.id}`}
                        type="text"
                        className="input"
                        value={item.namaKegiatan}
                        onChange={(e) =>
                          updateItem(item.id, { namaKegiatan: e.target.value })
                        }
                        placeholder="Contoh: Bantuan Hidup Dasar (BHD)"
                      />
                    </div>

                    <div className="field">
                      <label
                        className="field-label"
                        htmlFor={`sk-desc-${item.id}`}
                      >
                        Keterangan Singkat Kegiatan
                      </label>
                      <textarea
                        id={`sk-desc-${item.id}`}
                        className="textarea"
                        style={{ minHeight: 72 }}
                        value={item.deskripsiSingkat}
                        onChange={(e) =>
                          updateItem(item.id, { deskripsiSingkat: e.target.value })
                        }
                        placeholder="Jelaskan secara singkat materi atau tindakan yang dilakukan..."
                      />
                    </div>

                    <div className="field">
                      <label
                        className="field-label"
                        htmlFor={`sk-status-${item.id}`}
                      >
                        Keterangan Pelaksanaan
                      </label>
                      <input
                        id={`sk-status-${item.id}`}
                        type="text"
                        className="input"
                        value={item.statusPelaksanaan}
                        onChange={(e) =>
                          updateItem(item.id, { statusPelaksanaan: e.target.value })
                        }
                        placeholder="Contoh: Terlaksana tepat waktu"
                      />
                      <div className="status-chips">
                        {STATUS_SUGGESTIONS.map((preset) => (
                          <button
                            key={preset}
                            type="button"
                            className={`status-chip${
                              item.statusPelaksanaan === preset ? ' is-selected' : ''
                            }`}
                            onClick={() =>
                              updateItem(item.id, { statusPelaksanaan: preset })
                            }
                          >
                            {preset}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="field" style={{ marginBottom: 0 }}>
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          marginBottom: 8,
                        }}
                      >
                        <span className="field-label">
                          Foto Dokumentasi ({item.photos.length}/{MAX_PHOTOS_PER_SKILL} foto)
                        </span>
                        <input
                          ref={(el) => {
                            fileInputsRef.current[item.id] = el;
                          }}
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          multiple
                          hidden
                          onChange={(e) =>
                            void handleUploadPhotos(item.id, e.target.files)
                          }
                        />
                        <button
                          type="button"
                          className="btn btn-sm"
                          disabled={processingId === item.id || isFull}
                          onClick={() => fileInputsRef.current[item.id]?.click()}
                        >
                          <Camera size={14} />
                          <span>
                            {processingId === item.id
                              ? 'Memproses...'
                              : isFull
                                ? 'Maksimal 2 Foto'
                                : `Tambah Foto (sisa ${remaining})`}
                          </span>
                        </button>
                      </div>

                      {!isFull && (
                        <button
                          type="button"
                          className={`skill-mini-dropzone${
                            dragSkillId === item.id ? ' is-dragover' : ''
                          }`}
                          onClick={() => fileInputsRef.current[item.id]?.click()}
                          onDragOver={(e) => {
                            e.preventDefault();
                            setDragSkillId(item.id);
                          }}
                          onDragLeave={() => setDragSkillId(null)}
                          onDrop={(e) => {
                            e.preventDefault();
                            setDragSkillId(null);
                            void handleUploadPhotos(item.id, e.dataTransfer.files);
                          }}
                          disabled={processingId === item.id}
                        >
                          <Camera size={16} />
                          <span>Seret atau pilih foto</span>
                        </button>
                      )}

                      {item.photos.length > 0 && (
                        <div className="skill-photo-mini-list" style={{ marginTop: 8 }}>
                          {item.photos.map((photo, pIdx) => (
                            <div key={photo.id} className="skill-photo-mini-row">
                              <img
                                src={photo.dataUrl}
                                alt={photo.caption || `Foto ${pIdx + 1}`}
                                className="skill-photo-mini-thumb"
                              />
                              <input
                                type="text"
                                className="input"
                                value={photo.caption}
                                onChange={(e) =>
                                  handlePhotoCaption(
                                    item.id,
                                    photo.id,
                                    e.target.value
                                  )
                                }
                                placeholder={`Keterangan foto ${pIdx + 1} (opsional)...`}
                              />
                              <div className="skill-photo-mini-actions">
                                <button
                                  type="button"
                                  className="btn btn-sm btn-ghost"
                                  onClick={() => handleMovePhoto(item.id, pIdx, -1)}
                                  disabled={pIdx === 0}
                                  title="Geser foto ke kiri/atas"
                                  aria-label={`Geser foto ${pIdx + 1} ke atas`}
                                >
                                  <ArrowUp size={13} />
                                </button>
                                <button
                                  type="button"
                                  className="btn btn-sm btn-ghost"
                                  onClick={() => handleMovePhoto(item.id, pIdx, 1)}
                                  disabled={pIdx === item.photos.length - 1}
                                  title="Geser foto ke kanan/bawah"
                                  aria-label={`Geser foto ${pIdx + 1} ke bawah`}
                                >
                                  <ArrowDown size={13} />
                                </button>
                                <button
                                  type="button"
                                  className="btn btn-sm btn-danger-ghost"
                                  onClick={() => handleRemovePhoto(item.id, photo.id)}
                                  title="Hapus foto ini"
                                  aria-label={`Hapus foto ${pIdx + 1}`}
                                >
                                  <Trash2 size={14} />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
