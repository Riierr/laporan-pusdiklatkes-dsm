import React, { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { ScheduleDay, ScheduleSessionRow, SuratTugasData } from '../types/report';
import { PaperSpec } from '../utils/paperSizes';
import { formatJplNumber, sumAllDaysJpl, sumDayJpl } from '../utils/suratTugasPreset';

interface SuratTugasPreviewProps {
  data: SuratTugasData;
  paper: PaperSpec;
  onPageCountChange?: (totalPages: number) => void;
}

type FlatScheduleRow =
  | { key: string; kind: 'day-inline'; day: ScheduleDay }
  | { key: string; kind: 'day-header'; day: ScheduleDay }
  | { key: string; kind: 'session'; dayId: string; metodeVertikal: string; session: ScheduleSessionRow }
  | { key: string; kind: 'day-subtotal'; day: ScheduleDay }
  | { key: string; kind: 'grand-total' };

interface SchedulePage {
  rows: FlatScheduleRow[];
  isFirstSchedulePage: boolean;
  includeClosingSign: boolean;
}

function flattenScheduleRows(days: ScheduleDay[]): FlatScheduleRow[] {
  const rows: FlatScheduleRow[] = [];
  for (const day of days) {
    if (day.inlineSingleRow) {
      rows.push({ key: `inline-${day.id}`, kind: 'day-inline', day });
      continue;
    }
    rows.push({ key: `hdr-${day.id}`, kind: 'day-header', day });
    for (const ses of day.sessions) {
      rows.push({
        key: `ses-${ses.id}`,
        kind: 'session',
        dayId: day.id,
        metodeVertikal: day.metodeVertikal,
        session: ses,
      });
    }
    if (day.subtotalLabel.trim()) {
      rows.push({ key: `sub-${day.id}`, kind: 'day-subtotal', day });
    }
  }
  if (days.length > 0) {
    rows.push({ key: 'grand-total', kind: 'grand-total' });
  }
  return rows;
}

export const SuratTugasPreview: React.FC<SuratTugasPreviewProps> = ({
  data,
  paper,
  onPageCountChange,
}) => {
  const measureRowsRef = useRef<HTMLTableSectionElement | null>(null);
  const measureHeaderRef = useRef<HTMLDivElement | null>(null);
  const measureSignRef = useRef<HTMLDivElement | null>(null);

  const flatRows = useMemo(() => {
    if (!data.tampilkanJadwal) return [];
    return flattenScheduleRows(data.jadwalDays);
  }, [data.tampilkanJadwal, data.jadwalDays]);

  const grandTotal = useMemo(() => sumAllDaysJpl(data.jadwalDays), [data.jadwalDays]);

  const [schedulePages, setSchedulePages] = useState<SchedulePage[]>([]);

  useLayoutEffect(() => {
    if (!data.tampilkanJadwal || flatRows.length === 0) {
      setSchedulePages([]);
      onPageCountChange?.(1);
      return;
    }

    const tbody = measureRowsRef.current;
    if (!tbody) return;

    const trNodes = Array.from(tbody.children) as HTMLElement[];
    if (trNodes.length !== flatRows.length) return;

    // Printable body space inside .st-sheet (height - top Kop - bottom Footer - margins)
    const kopAndFooterReserved = 230;
    const maxBodyH = paper.heightPx - kopAndFooterReserved;
    const titleH = measureHeaderRef.current?.offsetHeight ?? 76;
    const theadH = 48;
    const signH = measureSignRef.current?.offsetHeight ?? 170;

    const pages: SchedulePage[] = [];
    let currentRows: FlatScheduleRow[] = [];
    let usedH = titleH + theadH;

    for (let i = 0; i < flatRows.length; i++) {
      const rowH = trNodes[i].offsetHeight;
      const isFirstPage = pages.length === 0;
      const limit = maxBodyH;

      // Avoid stranding a day-header alone at bottom of a page
      const isDayHeader = flatRows[i].kind === 'day-header';
      const nextRowH = isDayHeader && i + 1 < flatRows.length ? trNodes[i + 1].offsetHeight : 0;

      if (currentRows.length > 0 && usedH + rowH + nextRowH > limit) {
        pages.push({
          rows: currentRows,
          isFirstSchedulePage: isFirstPage,
          includeClosingSign: false,
        });
        currentRows = [flatRows[i]];
        usedH = rowH;
      } else {
        currentRows.push(flatRows[i]);
        usedH += rowH;
      }
    }

    if (currentRows.length > 0) {
      const fitsSign = usedH + signH + 16 <= maxBodyH;
      pages.push({
        rows: currentRows,
        isFirstSchedulePage: pages.length === 0,
        includeClosingSign: fitsSign,
      });
      if (!fitsSign) {
        pages.push({
          rows: [],
          isFirstSchedulePage: false,
          includeClosingSign: true,
        });
      }
    }

    setSchedulePages(pages);
    onPageCountChange?.(1 + pages.length);
  }, [data, flatRows, paper.heightPx, onPageCountChange]);

  const renderKop = () => (
    <header className="st-kop">
      <div className="st-kop-logo-col">
        {data.kopLogoDataUrl && (
          <img src={data.kopLogoDataUrl} alt="Logo DSM" className="st-kop-logo" />
        )}
      </div>
      <div className="st-kop-center">
        <h2 className="st-kop-org">{data.kopNamaPerusahaan}</h2>
        <p className="st-kop-tagline">{data.kopTagline}</p>
        <p className="st-kop-legal">{data.kopAktaNotaris}</p>
        <p className="st-kop-legal">{data.kopMenkumham}</p>
      </div>
      <div className="st-kop-npwp">
        <p>NPWP :</p>
        <p>{data.kopNpwp}</p>
      </div>
    </header>
  );

  const renderFooter = () => (
    <footer className="st-footer">
      <p>{data.kopAlamat}</p>
      <p>{data.kopKontak}</p>
    </footer>
  );

  const renderSignature = () => (
    <div className="st-sign-wrap">
      <div className="st-sign-block">
        <p className="st-sign-date">{data.kotaTanggalTtd}</p>
        <p className="st-sign-inst">{data.instansiTtdBaris1}</p>
        <p className="st-sign-inst">{data.instansiTtdBaris2}</p>
        <div className="st-sign-media">
          {data.stempelDataUrl && (
            <img src={data.stempelDataUrl} alt="Stempel" className="st-stamp-img" />
          )}
          {data.ttdDataUrl && (
            <img src={data.ttdDataUrl} alt="Tanda tangan" className="st-ttd-img" />
          )}
        </div>
        <p className="st-sign-name">{data.namaDirektur}</p>
        <p className="st-sign-role">{data.jabatanDirektur}</p>
      </div>
    </div>
  );

  const renderScheduleTableRows = (rows: FlatScheduleRow[]) => {
    // Compute rowSpan for vertical METODE column per contiguous session run of the same day
    const spanMap = new Map<number, number>();
    let idx = 0;
    while (idx < rows.length) {
      const r = rows[idx];
      if (r.kind === 'session') {
        let end = idx + 1;
        while (
          end < rows.length &&
          rows[end].kind === 'session' &&
          (rows[end] as Extract<FlatScheduleRow, { kind: 'session' }>).dayId === r.dayId
        ) {
          end++;
        }
        spanMap.set(idx, end - idx);
        for (let k = idx + 1; k < end; k++) spanMap.set(k, 0);
        idx = end;
      } else {
        idx++;
      }
    }

    return rows.map((row, rIdx) => {
      if (row.kind === 'day-inline') {
        const firstSes = row.day.sessions[0];
        return (
          <tr key={row.key} className="st-sched-row-bold">
            <td>{row.day.hariLabel}</td>
            <td>{firstSes?.materi || ''}</td>
            <td className="st-td-center">{firstSes?.jplT || ''}</td>
            <td className="st-td-center">{firstSes?.jplP || ''}</td>
            <td className="st-td-center">{firstSes?.jplJlm || ''}</td>
            <td className="st-td-center">{row.day.metodeVertikal}</td>
            <td>{firstSes?.fasilitator || ''}</td>
          </tr>
        );
      }

      if (row.kind === 'day-header') {
        return (
          <tr key={row.key} className="st-sched-day-hdr">
            <td>{row.day.hariLabel}</td>
            <td colSpan={6}>{row.day.tanggalLabel}</td>
          </tr>
        );
      }

      if (row.kind === 'session') {
        const span = spanMap.get(rIdx);
        const letters = row.metodeVertikal
          .trim()
          .toUpperCase()
          .split('')
          .filter((ch) => ch.trim() !== '');

        return (
          <tr key={row.key}>
            <td className="st-td-nowrap">{row.session.waktu}</td>
            <td className={row.session.isBreak ? 'st-cell-break' : 'st-cell-materi'}>
              {row.session.materi}
            </td>
            <td className="st-td-center">{row.session.jplT}</td>
            <td className="st-td-center">{row.session.jplP}</td>
            <td className="st-td-center">{row.session.jplJlm}</td>
            {span && span > 0 ? (
              <td rowSpan={span} className="st-td-metode-vert">
                <div className="st-vert-letters">
                  {letters.map((ch, lIdx) => (
                    <span key={lIdx}>{ch}</span>
                  ))}
                </div>
              </td>
            ) : null}
            <td className={row.session.isBreak ? 'st-cell-bold' : ''}>
              {row.session.fasilitator}
            </td>
          </tr>
        );
      }

      if (row.kind === 'day-subtotal') {
        const sub = sumDayJpl(row.day);
        return (
          <tr key={row.key} className="st-sched-subtotal">
            <td colSpan={2} className="st-td-center">
              {row.day.subtotalLabel}
            </td>
            <td className="st-td-center">{formatJplNumber(sub.t)}</td>
            <td className="st-td-center">{formatJplNumber(sub.p)}</td>
            <td className="st-td-center">{formatJplNumber(sub.jlm)}</td>
            <td />
            <td />
          </tr>
        );
      }

      return (
        <tr key={row.key} className="st-sched-subtotal">
          <td colSpan={2} className="st-td-center">
            Total JPL
          </td>
          <td className="st-td-center">{formatJplNumber(grandTotal.t)}</td>
          <td className="st-td-center">{formatJplNumber(grandTotal.p)}</td>
          <td className="st-td-center">{formatJplNumber(grandTotal.jlm)}</td>
          <td />
          <td />
        </tr>
      );
    });
  };

  const sheetDims = {
    width: paper.widthPx,
    minHeight: paper.heightPx,
    height: paper.heightPx,
  };

  const measureTableWidth = paper.widthPx - 96;

  return (
    <>
      {/* Hidden off-screen measurer for schedule rows */}
      <div
        aria-hidden="true"
        className="st-measure-host"
        style={{ width: measureTableWidth }}
      >
        <div ref={measureHeaderRef} className="st-jadwal-heading">
          <p>{data.jadwalJudul1}</p>
          <p>{data.jadwalJudul2}</p>
          <p>{data.jadwalJudul3}</p>
        </div>
        <table className="st-sched-table" style={{ width: measureTableWidth }}>
          <tbody ref={measureRowsRef}>{renderScheduleTableRows(flatRows)}</tbody>
        </table>
        <div ref={measureSignRef}>{renderSignature()}</div>
      </div>

      {/* HALAMAN 1: SURAT TUGAS */}
      <article className="a4-sheet st-sheet" style={sheetDims}>
        {renderKop()}

        <div className="st-body">
          <div className="st-title-wrap">
            <h3 className="st-title">{data.judulSurat}</h3>
            <p className="st-nomor">Nomor : {data.nomorSurat}</p>
          </div>

          <p className="st-para">{data.paragrafPembuka}</p>

          <table className="st-assign-table">
            <thead>
              <tr>
                <th style={{ width: 38 }}>NO</th>
                <th>NAMA</th>
                <th style={{ width: 132 }}>JABATAN</th>
                <th style={{ width: 162 }}>TANGGAL PENUGASAN</th>
                <th style={{ width: 112 }}>METODE</th>
              </tr>
            </thead>
            <tbody>
              {data.assignees.map((person, idx) => (
                <tr key={person.id}>
                  <td className="st-td-center">{idx + 1}</td>
                  <td>{person.nama}</td>
                  <td className="st-td-center">{person.jabatan}</td>
                  <td className="st-td-center">{person.tanggalPenugasan}</td>
                  <td className="st-td-center">{person.metode}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <p className="st-para">{data.paragrafTugas}</p>

          <table className="st-detail-table">
            <tbody>
              <tr>
                <td className="st-detail-lbl">Tanggal</td>
                <td className="st-detail-sep">:</td>
                <td>{data.detailTanggal}</td>
              </tr>
              <tr>
                <td className="st-detail-lbl">Waktu</td>
                <td className="st-detail-sep">:</td>
                <td>{data.detailWaktu}</td>
              </tr>
              <tr>
                <td className="st-detail-lbl">Tempat</td>
                <td className="st-detail-sep">:</td>
                <td>{data.detailTempat}</td>
              </tr>
            </tbody>
          </table>

          <p className="st-para">{data.kalimatPenutup}</p>

          {renderSignature()}
        </div>

        {renderFooter()}
      </article>

      {/* HALAMAN 2..N: LAMPIRAN JADWAL PELATIHAN */}
      {schedulePages.map((page, pIdx) => (
        <article key={`st-sched-page-${pIdx}`} className="a4-sheet st-sheet" style={sheetDims}>
          {renderKop()}

          <div className="st-body st-body--sched">
            {data.tampilkanWatermark && data.watermarkDataUrl && (
              <img
                src={data.watermarkDataUrl}
                alt=""
                aria-hidden="true"
                className="st-watermark"
              />
            )}

            {page.isFirstSchedulePage && (
              <div className="st-jadwal-heading">
                <p>{data.jadwalJudul1}</p>
                <p>{data.jadwalJudul2}</p>
                <p>{data.jadwalJudul3}</p>
              </div>
            )}

            {page.rows.length > 0 && (
              <table className="st-sched-table">
                {page.isFirstSchedulePage && (
                  <thead>
                    <tr>
                      <th rowSpan={2} style={{ width: 88 }}>
                        WAKTU
                      </th>
                      <th rowSpan={2}>MATERI</th>
                      <th colSpan={3} style={{ width: 96 }}>
                        JPL
                      </th>
                      <th rowSpan={2} style={{ width: 68 }}>
                        METODE
                      </th>
                      <th rowSpan={2} style={{ width: 118 }}>
                        PELATIH/ FASILITATOR
                      </th>
                    </tr>
                    <tr>
                      <th style={{ width: 30 }}>T</th>
                      <th style={{ width: 30 }}>P</th>
                      <th style={{ width: 36 }}>Jlm</th>
                    </tr>
                  </thead>
                )}
                <colgroup>
                  <col style={{ width: 88 }} />
                  <col />
                  <col style={{ width: 30 }} />
                  <col style={{ width: 30 }} />
                  <col style={{ width: 36 }} />
                  <col style={{ width: 68 }} />
                  <col style={{ width: 118 }} />
                </colgroup>
                <tbody>{renderScheduleTableRows(page.rows)}</tbody>
              </table>
            )}

            {page.includeClosingSign && renderSignature()}
          </div>

          {renderFooter()}
        </article>
      ))}
    </>
  );
};
