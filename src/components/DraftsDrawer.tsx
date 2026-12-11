import React from 'react';
import { FilePlus2, Trash2, X } from 'lucide-react';
import { ReportDraftMeta } from '../types/report';

interface DraftsDrawerProps {
  isOpen: boolean;
  drafts: ReportDraftMeta[];
  activeId: string;
  onClose: () => void;
  onSelect: (id: string) => void;
  onCreateNew: () => void;
  onDelete: (id: string) => void;
}

function formatDateTime(iso: string): string {
  try {
    return new Intl.DateTimeFormat('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export const DraftsDrawer: React.FC<DraftsDrawerProps> = ({
  isOpen,
  drafts,
  activeId,
  onClose,
  onSelect,
  onCreateNew,
  onDelete,
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="drawer-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Daftar Draft Laporan"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="drawer-panel">
        <div className="drawer-header">
          <h2 className="drawer-title">Daftar Draft Laporan</h2>
          <button
            type="button"
            className="btn btn-sm btn-ghost"
            onClick={onClose}
            aria-label="Tutup daftar draft"
          >
            <X size={18} />
          </button>
        </div>

        <div className="drawer-body">
          <button
            type="button"
            className="btn btn-primary"
            style={{ width: '100%', marginBottom: 6 }}
            onClick={() => {
              onCreateNew();
              onClose();
            }}
          >
            <FilePlus2 size={16} />
            <span>Buat Laporan Baru</span>
          </button>

          {drafts.map((draft) => {
            const isCurrent = draft.id === activeId;
            return (
              <div
                key={draft.id}
                className={`draft-item${isCurrent ? ' is-current' : ''}`}
              >
                <p className="draft-item-title">{draft.judulKegiatan}</p>
                <p className="draft-item-meta">
                  <span>{draft.namaInstansi}</span>
                  <span>{draft.skillCount} skill</span>
                  <span>{draft.photoCount} foto</span>
                  <span>Diubah {formatDateTime(draft.updatedAt)}</span>
                </p>
                <div className="draft-item-actions">
                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={() => {
                      onSelect(draft.id);
                      onClose();
                    }}
                    disabled={isCurrent}
                  >
                    {isCurrent ? 'Sedang Dibuka' : 'Buka Draft'}
                  </button>
                  {drafts.length > 1 && (
                    <button
                      type="button"
                      className="btn btn-sm btn-danger-ghost"
                      onClick={() => onDelete(draft.id)}
                    >
                      <Trash2 size={14} />
                      <span>Hapus</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
