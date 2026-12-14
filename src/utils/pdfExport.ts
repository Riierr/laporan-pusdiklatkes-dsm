import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import { PaperSize } from '../types/report';
import { getPaperSpec } from './paperSizes';

function sanitizeFileName(raw: string): string {
  const cleaned = raw
    .trim()
    .replace(/[\\/:*?"<>|]+/g, '')
    .replace(/\s+/g, '_')
    .slice(0, 64);
  return cleaned || 'Laporan_Pelaksanaan_Kegiatan';
}

function addCanvasPage(
  pdf: jsPDF,
  canvas: HTMLCanvasElement,
  pageWidthMm: number,
  pageHeightMm: number,
  isFirstPage: boolean
): void {
  if (!isFirstPage) pdf.addPage([pageWidthMm, pageHeightMm], 'portrait');
  const imgData = canvas.toDataURL('image/png');
  const renderedHeightMm = Math.min(pageHeightMm, (canvas.height * pageWidthMm) / canvas.width);
  pdf.addImage(imgData, 'PNG', 0, 0, pageWidthMm, renderedHeightMm, undefined, 'FAST');
}

export async function exportReportToPdf(
  containerEl: HTMLElement,
  reportTitle: string,
  paperSize: PaperSize,
  onProgress?: (current: number, total: number) => void
): Promise<void> {
  const sheets = Array.from(containerEl.querySelectorAll<HTMLElement>('.a4-sheet'));
  if (sheets.length === 0) {
    throw new Error('Tidak ada halaman pratinjau yang dapat diekspor.');
  }

  if (document.fonts?.ready) {
    await document.fonts.ready;
  }

  const paper = getPaperSpec(paperSize);
  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: [paper.widthMm, paper.heightMm],
    compress: true,
  });

  const pageWidthMm = paper.widthMm;
  const pageHeightMm = paper.heightMm;
  let isFirstPdfPage = true;

  for (let i = 0; i < sheets.length; i++) {
    onProgress?.(i + 1, sheets.length);
    await new Promise((resolve) => window.setTimeout(resolve, 0));
    const sheet = sheets[i];

    const canvas = await html2canvas(sheet, {
      scale: 3,
      useCORS: true,
      backgroundColor: '#ffffff',
      logging: false,
      windowWidth: 1440,
      onclone: (clonedDoc) => {
        const wrappers = clonedDoc.querySelectorAll<HTMLElement>('.preview-zoom-wrapper');
        wrappers.forEach((el) => {
          el.style.transform = 'none';
          el.style.marginBottom = '0';
          el.style.width = `${paper.widthPx}px`;
        });
        const clonedSheets = clonedDoc.querySelectorAll<HTMLElement>('.a4-sheet');
        clonedSheets.forEach((el) => {
          el.style.boxShadow = 'none';
          el.style.margin = '0';
        });
      },
    });

    const pageHeightPx = Math.floor((canvas.width * pageHeightMm) / pageWidthMm);

    if (canvas.height <= pageHeightPx + 10) {
      addCanvasPage(pdf, canvas, pageWidthMm, pageHeightMm, isFirstPdfPage);
      isFirstPdfPage = false;
    } else {
      let offsetY = 0;
      while (offsetY < canvas.height) {
        const sliceHeight = Math.min(pageHeightPx, canvas.height - offsetY);
        const sliceCanvas = document.createElement('canvas');
        sliceCanvas.width = canvas.width;
        sliceCanvas.height = sliceHeight;

        const ctx = sliceCanvas.getContext('2d');
        if (ctx) {
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, sliceCanvas.width, sliceCanvas.height);
          ctx.drawImage(
            canvas,
            0,
            offsetY,
            canvas.width,
            sliceHeight,
            0,
            0,
            canvas.width,
            sliceHeight
          );
        }

        addCanvasPage(pdf, sliceCanvas, pageWidthMm, pageHeightMm, isFirstPdfPage);
        isFirstPdfPage = false;

        offsetY += pageHeightPx;
      }
    }
  }

  const fileName = `${sanitizeFileName(reportTitle)}.pdf`;
  pdf.save(fileName);
}
