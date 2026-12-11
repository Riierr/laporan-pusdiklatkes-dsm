import React, { useState } from 'react';
import { Download, Printer } from 'lucide-react';
import logoDsmDataUrl from '../assets/logo-dsm.png?inline';

export type ExportFormat = 'pdf' | 'word';

interface HeaderBarProps {
  lastSavedText: string;
  isExporting: boolean;
  exportProgress: string;
  onPrint: () => void;
  onDownload: (format: ExportFormat) => void;
}

export const HeaderBar: React.FC<HeaderBarProps> = ({
  lastSavedText,
  isExporting,
  exportProgress,
  onPrint,
  onDownload,
}) => {
  const [exportFormat, setExportFormat] = useState<ExportFormat>('pdf');

  return (
    <header className="topbar">
      <div className="topbar-brand">
        <img
          src={logoDsmDataUrl}
          alt="Logo PUSDIKLATKES Darussalam Sepakat Mandiri"
          className="brand-logo-img"
        />
        <div className="brand-copy">
          <h1 className="brand-title">Dokumen Laporan &amp; Surat Tugas</h1>
          <p className="brand-subtitle" aria-live="polite">
            <span className="save-dot" aria-hidden="true" />
            <span>{lastSavedText}</span>
          </p>
        </div>
      </div>

      <div className="topbar-actions" role="group" aria-label="Cetak dan unduh dokumen">
        <button
          type="button"
          className="btn"
          onClick={onPrint}
          title="Cetak atau simpan sebagai PDF vektor via dialog cetak browser"
        >
          <Printer size={15} aria-hidden="true" />
          <span>Cetak</span>
        </button>

        <div className="export-group">
          <label className="sr-only" htmlFor="export-format-select">
            Pilih format unduhan
          </label>
          <select
            id="export-format-select"
            className="select-compact export-format-select"
            value={exportFormat}
            onChange={(e) => setExportFormat(e.target.value as ExportFormat)}
            disabled={isExporting}
            aria-label="Pilih format unduhan PDF atau Word"
          >
            <option value="pdf">PDF (.pdf)</option>
            <option value="word">Word (.docx)</option>
          </select>

          <button
            type="button"
            className="btn btn-primary export-download-btn"
            onClick={() => onDownload(exportFormat)}
            disabled={isExporting}
          >
            <Download size={15} aria-hidden="true" />
            <span>
              {isExporting
                ? exportProgress || 'Memproses…'
                : exportFormat === 'pdf'
                  ? 'Unduh PDF'
                  : 'Unduh Word'}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
};
