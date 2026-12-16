import { useEffect, useMemo, useRef, useState } from 'react';
import { Eye, FileEdit, X } from 'lucide-react';
import { ArchiveReportTab } from './components/ArchiveReportEditor';
import { DraftsDrawer } from './components/DraftsDrawer';
import { EditorPanel, EditorTab } from './components/EditorPanel';
import { ExportFormat, HeaderBar } from './components/HeaderBar';
import { ReportPreview } from './components/ReportPreview';
import { SuratTugasTab } from './components/SuratTugasEditor';
import {
  ActivityReport,
  ArchiveReportData,
  SuratTugasData,
  TrainingReportData,
} from './types/report';
import { createDefaultArchiveKkmnData } from './utils/archivePreset';
import { exportReportToPdf } from './utils/pdfExport';
import { exportArchiveReportToWord } from './utils/archiveWordExport';
import { getActiveTrainingReport } from './utils/reportPreset';
import { exportReportToWord } from './utils/wordExport';
import { createEmptyReport, createSampleReport } from './utils/sampleData';
import {
  extractDraftMeta,
  loadInitialReport,
  saveActiveReportId,
  saveAllDrafts,
} from './utils/storage';
import { createDefaultSuratTugasData } from './utils/suratTugasPreset';

export function App() {
  const initialState = useMemo(() => loadInitialReport(), []);
  const [drafts, setDrafts] = useState<ActivityReport[]>(initialState.drafts);
  const [activeId, setActiveId] = useState<string>(initialState.active.id);
  const [activeTab, setActiveTab] = useState<EditorTab>('cover');
  const [suratTugasTab, setSuratTugasTab] = useState<SuratTugasTab>('kop-surat');
  const [archiveTab, setArchiveTab] = useState<ArchiveReportTab>('cover-pengantar');
  const [mobilePane, setMobilePane] = useState<'editor' | 'preview'>('editor');
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const [banner, setBanner] = useState<{ type: 'warning' | 'error'; text: string } | null>(
    null
  );
  const [lastSavedText, setLastSavedText] = useState('Draft tersimpan otomatis di browser');
  const [isExporting, setIsExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState('');

  const previewContainerRef = useRef<HTMLDivElement>(null);

  const activeReport = useMemo(
    () => drafts.find((d) => d.id === activeId) ?? drafts[0],
    [drafts, activeId]
  );

  const draftMetaList = useMemo(() => extractDraftMeta(drafts), [drafts]);

  useEffect(() => {
    saveActiveReportId(activeReport.id);
  }, [activeReport.id]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const result = saveAllDrafts(drafts);
      if (result.ok) {
        const timeStr = new Intl.DateTimeFormat('id-ID', {
          hour: '2-digit',
          minute: '2-digit',
        }).format(new Date());
        setLastSavedText(`Tersimpan otomatis pukul ${timeStr}`);
      } else if (result.error) {
        setBanner({ type: 'warning', text: result.error });
      }
    }, 250);

    return () => window.clearTimeout(timer);
  }, [drafts]);

  const handleUpdateReport = (patch: Partial<ActivityReport>) => {
    const now = new Date().toISOString();
    setDrafts((prev) =>
      prev.map((d) => (d.id === activeReport.id ? { ...d, ...patch, updatedAt: now } : d))
    );
  };

  const handleUpdateTrainingReport = (patch: Partial<TrainingReportData>) => {
    if (activeReport.docType === 'laporan-kkmn') {
      handleUpdateReport({
        kkmnReport: { ...activeReport.kkmnReport, ...patch },
      });
      return;
    }
    handleUpdateReport({
      trainingReport: { ...activeReport.trainingReport, ...patch },
    });
  };

  const handleUpdateSuratTugas = (patch: Partial<SuratTugasData>) => {
    handleUpdateReport({
      suratTugas: { ...activeReport.suratTugas, ...patch },
    });
  };

  const handleUpdateArchiveReport = (patch: Partial<ArchiveReportData>) => {
    handleUpdateReport({
      archiveReport: { ...activeReport.archiveReport, ...patch },
    });
  };

  const handleCreateNew = () => {
    const fresh = createEmptyReport(activeReport.docType);
    setDrafts((prev) => [fresh, ...prev]);
    setActiveId(fresh.id);
    setActiveTab('cover');
    setSuratTugasTab('kop-surat');
    setArchiveTab('cover-pengantar');
    setBanner(null);
  };

  const handleLoadSample = () => {
    const sample = createSampleReport(activeReport.id, activeReport.docType);
    const merged: ActivityReport =
      activeReport.docType === 'laporan-kkmn'
        ? {
          ...sample,
          trainingReport: activeReport.trainingReport,
          archiveReport: activeReport.archiveReport,
          suratTugas: activeReport.suratTugas,
        }
        : activeReport.docType === 'laporan-arsip-kkmn'
          ? {
            ...sample,
            trainingReport: activeReport.trainingReport,
            kkmnReport: activeReport.kkmnReport,
            suratTugas: activeReport.suratTugas,
          }
          : activeReport.docType === 'laporan-kegiatan'
            ? {
              ...sample,
              kkmnReport: activeReport.kkmnReport,
              archiveReport: activeReport.archiveReport,
              suratTugas: activeReport.suratTugas,
            }
            : {
              ...sample,
              trainingReport: activeReport.trainingReport,
              kkmnReport: activeReport.kkmnReport,
              archiveReport: activeReport.archiveReport,
            };
    setDrafts((prev) => prev.map((d) => (d.id === activeReport.id ? merged : d)));
    setBanner(null);
  };

  const handleResetCurrent = () => {
    const confirmed = window.confirm(
      'Kosongkan seluruh isian pada dokumen yang sedang aktif?'
    );
    if (!confirmed) return;
    if (activeReport.docType === 'surat-tugas-fasil') {
      const blankSurat = {
        ...createDefaultSuratTugasData(),
        nomorSurat: '',
        paragrafPembuka: '',
        assignees: [],
        detailTanggal: '',
        detailWaktu: '',
        detailTempat: '',
      };
      handleUpdateReport({ suratTugas: blankSurat });
    } else if (activeReport.docType === 'laporan-arsip-kkmn') {
      const blankArchive = {
        ...createDefaultArchiveKkmnData(false),
        nilaiPesertaRows: [],
      };
      handleUpdateReport({ archiveReport: blankArchive });
    } else if (activeReport.docType === 'laporan-kkmn') {
      const blankKkmn = createEmptyReport('laporan-kkmn');
      handleUpdateReport({
        kkmnReport: blankKkmn.kkmnReport,
        judulKegiatan: blankKkmn.judulKegiatan,
        nomorSurat: '',
      });
    } else {
      const blank = {
        ...createEmptyReport('laporan-kegiatan'),
        id: activeReport.id,
        kkmnReport: activeReport.kkmnReport,
        suratTugas: activeReport.suratTugas,
      };
      setDrafts((prev) => prev.map((d) => (d.id === activeReport.id ? blank : d)));
    }
    setBanner(null);
  };

  const handleDeleteDraft = (id: string) => {
    if (drafts.length <= 1) return;
    const next = drafts.filter((d) => d.id !== id);
    setDrafts(next);
    if (activeId === id) {
      setActiveId(next[0].id);
    }
  };

  const handleDownload = async (format: ExportFormat) => {
    setBanner(null);
    setIsExporting(true);
    setExportProgress(format === 'pdf' ? 'Menyiapkan PDF...' : 'Menyiapkan Word...');
    const exportTitle =
      activeReport.docType === 'surat-tugas-fasil'
        ? `Surat_Tugas_${activeReport.suratTugas.nomorSurat || 'Fasil'}`
        : activeReport.docType === 'laporan-arsip-kkmn'
          ? [activeReport.archiveReport.coverBaris2, activeReport.archiveReport.coverAngkatan]
              .filter(Boolean)
              .join('_') || 'Laporan_Arsip_KKMN'
          : getActiveTrainingReport(activeReport).coverJudulPelatihan ||
            activeReport.judulKegiatan ||
            'Dokumen_Laporan_Pelatihan';
    try {
      if (format === 'word') {
        if (activeReport.docType === 'laporan-arsip-kkmn') {
          await exportArchiveReportToWord(activeReport, (statusText) => {
            setExportProgress(statusText);
          });
        } else {
          await exportReportToWord(activeReport, (statusText) => {
            setExportProgress(statusText);
          });
        }
      } else {
        if (!previewContainerRef.current) return;
        await exportReportToPdf(
          previewContainerRef.current,
          exportTitle,
          activeReport.paperSize,
          (current, total) => {
            setExportProgress(`Memproses hal. ${current}/${total}...`);
          }
        );
      }
    } catch (err) {
      setBanner({
        type: 'error',
        text:
          err instanceof Error
            ? err.message
            : `Gagal mengekspor ${format === 'word' ? 'Word' : 'PDF'}.`,
      });
    } finally {
      setIsExporting(false);
      setExportProgress('');
    }
  };

  return (
    <div className="app-shell">
      <HeaderBar
        lastSavedText={lastSavedText}
        isExporting={isExporting}
        exportProgress={exportProgress}
        onPrint={() => window.print()}
        onDownload={(format) => void handleDownload(format)}
      />

      {banner && (
        <div className={`status-banner status-banner--${banner.type}`} role="alert">
          <span>{banner.text}</span>
          <button
            type="button"
            className="btn btn-sm btn-ghost"
            onClick={() => setBanner(null)}
            aria-label="Tutup peringatan"
          >
            <X size={15} />
          </button>
        </div>
      )}

      <div className="mobile-view-switch">
        <button
          type="button"
          className={`btn${mobilePane === 'editor' ? ' btn-tab-active' : ''}`}
          onClick={() => setMobilePane('editor')}
        >
          <FileEdit size={16} />
          <span>Edit Dokumen</span>
        </button>
        <button
          type="button"
          className={`btn${mobilePane === 'preview' ? ' btn-tab-active' : ''}`}
          onClick={() => setMobilePane('preview')}
        >
          <Eye size={16} />
          <span>Pratinjau Dokumen</span>
        </button>
      </div>

      <main className="workspace">
        <div
          className={`workspace-col${mobilePane === 'preview' ? ' pane-hidden-mobile' : ''
            }`}
        >
          <EditorPanel
            report={activeReport}
            activeTab={activeTab}
            suratTugasTab={suratTugasTab}
            archiveTab={archiveTab}
            draftCount={drafts.length}
            onTabChange={setActiveTab}
            onSuratTugasTabChange={setSuratTugasTab}
            onArchiveTabChange={setArchiveTab}
            onDocTypeChange={(docType) => handleUpdateReport({ docType })}
            onUpdate={handleUpdateReport}
            onUpdateTrainingReport={handleUpdateTrainingReport}
            onUpdateArchiveReport={handleUpdateArchiveReport}
            onUpdateSuratTugas={handleUpdateSuratTugas}
            onOpenDrafts={() => setIsDrawerOpen(true)}
            onCreateNew={handleCreateNew}
            onLoadSample={handleLoadSample}
            onResetCurrent={handleResetCurrent}
            onError={(text) => setBanner({ type: 'error', text })}
          />
        </div>

        <div
          className={`workspace-col${mobilePane === 'editor' ? ' pane-hidden-mobile' : ''
            }`}
        >
          <ReportPreview
            report={activeReport}
            previewContainerRef={previewContainerRef}
            onTemplateChange={(template) => handleUpdateReport({ template })}
            onPaperSizeChange={(paperSize) => handleUpdateReport({ paperSize })}
          />
        </div>
      </main>

      <DraftsDrawer
        isOpen={isDrawerOpen}
        drafts={draftMetaList}
        activeId={activeReport.id}
        onClose={() => setIsDrawerOpen(false)}
        onSelect={(id) => setActiveId(id)}
        onCreateNew={handleCreateNew}
        onDelete={handleDeleteDraft}
      />
    </div>
  );
}

export default App;
