import React, { useRef, useState } from 'react';
import { ArrowDown, ArrowUp, ImagePlus, Trash2 } from 'lucide-react';
import { PhotoLayout, ReportPhoto } from '../types/report';
import { compressImageFile, isAcceptedImageFile } from '../utils/image';
import { generateId } from '../utils/sampleData';

interface PhotoManagerProps {
  photos: ReportPhoto[];
  photoLayout: PhotoLayout;
  photoPageTitle: string;
  onChangePhotos: (photos: ReportPhoto[]) => void;
  onChangeLayout: (layout: PhotoLayout) => void;
  onChangeTitle: (title: string) => void;
  onError: (message: string) => void;
}

export const PhotoManager: React.FC<PhotoManagerProps> = ({
  photos,
  photoLayout,
  photoPageTitle,
  onChangePhotos,
  onChangeLayout,
  onChangeTitle,
  onError,
}) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;

    const files = Array.from(fileList);
    const validFiles = files.filter(isAcceptedImageFile);
    const rejectedCount = files.length - validFiles.length;

    if (rejectedCount > 0) {
      onError(
        `${rejectedCount} file dilewati. Gunakan gambar berformat JPG, PNG, atau WEBP.`
      );
    }

    if (validFiles.length === 0) return;

    setIsProcessing(true);
    try {
      const processed: ReportPhoto[] = [];
      for (const file of validFiles) {
        const { dataUrl, sizeLabel } = await compressImageFile(file, {
          maxWidth: 1400,
          maxHeight: 1400,
          quality: 0.82,
        });
        processed.push({
          id: generateId('ph'),
          dataUrl,
          caption: '',
          fileName: file.name,
          sizeLabel,
        });
      }
      onChangePhotos([...photos, ...processed]);
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Gagal memproses foto yang diunggah.');
    } finally {
      setIsProcessing(false);
      if (inputRef.current) {
        inputRef.current.value = '';
      }
    }
  };

  const handleCaptionChange = (id: string, caption: string) => {
    onChangePhotos(
      photos.map((photo) => (photo.id === id ? { ...photo, caption } : photo))
    );
  };

  const handleMove = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= photos.length) return;
    const next = [...photos];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    onChangePhotos(next);
  };

  const handleRemove = (id: string) => {
    onChangePhotos(photos.filter((p) => p.id !== id));
  };

  return (
    <div>
      <h2 className="editor-section-title">Foto Dokumentasi Kegiatan</h2>

      <div className="field">
        <label className="field-label" htmlFor="photo-page-title">
          Judul Halaman Lampiran
        </label>
        <input
          id="photo-page-title"
          type="text"
          className="input"
          value={photoPageTitle}
          onChange={(e) => onChangeTitle(e.target.value)}
          placeholder="Contoh: Lampiran Dokumentasi Kegiatan"
        />
      </div>

      <div className="field">
        <label className="field-label" htmlFor="photo-layout-select">
          Tata Letak Foto di PDF
        </label>
        <select
          id="photo-layout-select"
          className="input"
          value={photoLayout}
          onChange={(e) => onChangeLayout(e.target.value as PhotoLayout)}
        >
          <option value="grid-2">Grid 2 Kolom (maks. 4 foto per halaman)</option>
          <option value="list-1">1 Kolom Besar (maks. 2 foto per halaman)</option>
          <option value="single-page">1 Foto Penuh per Halaman</option>
        </select>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        hidden
        onChange={(e) => handleFiles(e.target.files)}
      />

      <button
        type="button"
        className={`dropzone${isDragOver ? ' is-dragover' : ''}`}
        style={{ width: '100%' }}
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragOver(true);
        }}
        onDragLeave={() => setIsDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragOver(false);
          void handleFiles(e.dataTransfer.files);
        }}
        disabled={isProcessing}
      >
        <ImagePlus size={22} style={{ color: 'var(--color-accent-text)' }} />
        <span className="dropzone-title">
          {isProcessing ? 'Memproses...' : 'Unggah foto'}
        </span>
      </button>
      <p className="field-hint" style={{ marginTop: 8 }}>
        Format JPG, PNG, atau WEBP. Bisa pilih atau seret beberapa foto sekaligus.
      </p>

      {photos.length === 0 ? (
        <p className="field-hint" style={{ marginTop: 14 }}>
          Belum ada foto diunggah. Halaman lampiran foto akan otomatis muncul di pratinjau
          setelah Anda menambahkan foto.
        </p>
      ) : (
        <div className="photo-list">
          {photos.map((photo, index) => (
            <div key={photo.id} className="photo-card">
              <div className="photo-card-thumb">
                <img src={photo.dataUrl} alt={photo.caption || `Foto ${index + 1}`} />
              </div>

              <div className="photo-card-body">
                <div className="photo-card-meta">
                  <span className="photo-card-name">
                    #{index + 1} · {photo.fileName} ({photo.sizeLabel})
                  </span>
                  <div className="photo-card-actions">
                    <button
                      type="button"
                      className="btn btn-sm btn-ghost"
                      onClick={() => handleMove(index, -1)}
                      disabled={index === 0}
                      title="Pindah ke atas"
                      aria-label={`Pindahkan foto ${index + 1} ke atas`}
                    >
                      <ArrowUp size={14} />
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm btn-ghost"
                      onClick={() => handleMove(index, 1)}
                      disabled={index === photos.length - 1}
                      title="Pindah ke bawah"
                      aria-label={`Pindahkan foto ${index + 1} ke bawah`}
                    >
                      <ArrowDown size={14} />
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm btn-danger-ghost"
                      onClick={() => handleRemove(photo.id)}
                      title="Hapus foto"
                      aria-label={`Hapus foto ${index + 1}`}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>

                <input
                  type="text"
                  className="input"
                  value={photo.caption}
                  onChange={(e) => handleCaptionChange(photo.id, e.target.value)}
                  placeholder="Tulis keterangan foto (caption)..."
                  aria-label={`Keterangan foto ${index + 1}`}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
