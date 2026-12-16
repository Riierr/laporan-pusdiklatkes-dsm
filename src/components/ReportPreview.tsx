import React, { useMemo, useState } from 'react';
import { ZoomIn, ZoomOut } from 'lucide-react';
import { ActivityReport, PaperSize, ReportTemplate } from '../types/report';
import { countArchiveReportPhotos } from '../utils/archivePreset';
import { getPaperSpec, PAPER_OPTIONS } from '../utils/paperSizes';
import {
  countTrainingReportPhotos,
  countTrainingReportSessions,
  getActiveTrainingReport,
} from '../utils/reportPreset';
import { ArchiveReportPreview } from './ArchiveReportPreview';
import { SuratTugasPreview } from './SuratTugasPreview';
import { TrainingReportPreview } from './TrainingReportPreview';

interface ReportPreviewProps {
  report: ActivityReport;
  previewContainerRef: React.RefObject<HTMLDivElement>;
  onTemplateChange: (template: ReportTemplate) => void;
  onPaperSizeChange: (paperSize: PaperSize) => void;
}

export const ReportPreview: React.FC<ReportPreviewProps> = ({
  report,
  previewContainerRef,
  onPaperSizeChange,
}) => {
  const [zoom, setZoom] = useState(0.85);
  const [suratTugasPageCount, setSuratTugasPageCount] = useState(5);
  const [trainingPageCount, setTrainingPageCount] = useState(12);
  const [archivePageCount, setArchivePageCount] = useState(20);
  const paper = useMemo(() => getPaperSpec(report.paperSize), [report.paperSize]);

  const activeTrainingReport = useMemo(() => getActiveTrainingReport(report), [report]);
  const totalArchivePhotos = useMemo(
    () => countArchiveReportPhotos(report.archiveReport),
    [report.archiveReport]
  );

  const totalSessions = useMemo(
    () => countTrainingReportSessions(activeTrainingReport),
    [activeTrainingReport]
  );

  const totalTrainingPhotos = useMemo(
    () => countTrainingReportPhotos(activeTrainingReport),
    [activeTrainingReport]
  );

  const totalPages =
    report.docType === 'surat-tugas-fasil'
      ? suratTugasPageCount
      : report.docType === 'laporan-arsip-kkmn'
        ? archivePageCount
        : trainingPageCount;

  return (
    <section
      className="preview-pane"
      aria-label={`Pratinjau Dokumen ${paper.shortLabel}`}
      style={
        {
          '--paper-width-mm': `${paper.widthMm}mm`,
          '--paper-height-mm': `${paper.heightMm}mm`,
        } as React.CSSProperties
      }
    >
      <style>{`@media print { @page { size: ${paper.widthMm}mm ${paper.heightMm}mm; margin: 0; } }`}</style>
      <div className="preview-toolbar">
        <div className="preview-meta-group">
          <label className="sr-only" htmlFor="preview-paper-select">
            Pilih ukuran kertas
          </label>
          <select
            id="preview-paper-select"
            className="select-compact select-sm select-light"
            value={report.paperSize}
            onChange={(e) => onPaperSizeChange(e.target.value as PaperSize)}
            aria-label="Pilih ukuran kertas laporan"
          >
            {PAPER_OPTIONS.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {opt.label}
              </option>
            ))}
          </select>

          <span className="preview-meta-text">
            {report.docType === 'surat-tugas-fasil'
              ? `${totalPages} hal · ${report.suratTugas.assignees.length} petugas`
              : report.docType === 'laporan-arsip-kkmn'
                ? `${totalPages} hal · ${report.archiveReport.nilaiPesertaRows.length} nilai · ${totalArchivePhotos} lampiran`
                : `${totalPages} hal · ${totalSessions} sesi · ${totalTrainingPhotos} foto`}
          </span>
        </div>

        <div className="preview-zoom-controls">
          <div className="zoom-stepper" role="group" aria-label="Atur skala pratinjau">
            <button
              type="button"
              className="zoom-stepper-btn"
              onClick={() => setZoom((z) => Math.max(0.55, Number((z - 0.1).toFixed(2))))}
              aria-label="Perkecil pratinjau"
            >
              <ZoomOut size={14} aria-hidden="true" />
            </button>
            <span className="preview-zoom-readout">{Math.round(zoom * 100)}%</span>
            <button
              type="button"
              className="zoom-stepper-btn"
              onClick={() => setZoom((z) => Math.min(1.2, Number((z + 0.1).toFixed(2))))}
              aria-label="Perbesar pratinjau"
            >
              <ZoomIn size={14} aria-hidden="true" />
            </button>
          </div>
          <button
            type="button"
            className="btn btn-sm btn-ghost-link"
            onClick={() => setZoom(0.85)}
            title="Kembalikan zoom ke 85%"
          >
            Reset
          </button>
        </div>
      </div>

      <div className="preview-scroll">
        <div
          ref={previewContainerRef}
          className="preview-zoom-wrapper"
          style={{
            width: paper.widthPx,
            transform: `scale(${zoom})`,
            marginBottom:
              zoom < 1 ? `${(zoom - 1) * (totalPages * paper.heightPx)}px` : undefined,
          }}
        >
          {report.docType === 'surat-tugas-fasil' ? (
            <SuratTugasPreview
              data={report.suratTugas}
              paper={paper}
              onPageCountChange={setSuratTugasPageCount}
            />
          ) : report.docType === 'laporan-arsip-kkmn' ? (
            <ArchiveReportPreview
              data={report.archiveReport}
              paper={paper}
              onPageCountChange={setArchivePageCount}
            />
          ) : (
            <TrainingReportPreview
              report={report}
              paper={paper}
              onPageCountChange={setTrainingPageCount}
            />
          )}
        </div>
      </div>
    </section>
  );
};
