import React, { useEffect, useRef, useState } from 'react';
import { CalendarDays } from 'lucide-react';

const BULAN_FULL = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
] as const;

const BULAN_SHORT = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'Mei',
  'Jun',
  'Jul',
  'Agu',
  'Sep',
  'Okt',
  'Nov',
  'Des',
] as const;

interface DateParts {
  day: number;
  month: number; // 0..11
  year: number;
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function daysInMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate();
}

function clampDate(parts: DateParts): DateParts {
  const maxD = daysInMonth(parts.year, parts.month);
  return {
    day: Math.max(1, Math.min(parts.day, maxD)),
    month: Math.max(0, Math.min(parts.month, 11)),
    year: parts.year,
  };
}

function toIsoDate(p: DateParts): string {
  const c = clampDate(p);
  return `${c.year}-${String(c.month + 1).padStart(2, '0')}-${String(c.day).padStart(2, '0')}`;
}

function fromIsoDate(iso: string): DateParts | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!m) return null;
  return clampDate({ year: Number(m[1]), month: Number(m[2]) - 1, day: Number(m[3]) });
}

function parseMonthToken(token: string): number | null {
  const lower = token.trim().toLowerCase();
  if (!lower) return null;
  if (lower === 'nop' || lower === 'nopember') return 10;
  if (lower === 'agust') return 7;
  const fullIdx = BULAN_FULL.findIndex((b) => b.toLowerCase().startsWith(lower));
  if (fullIdx >= 0) return fullIdx;
  const shortIdx = BULAN_SHORT.findIndex((b) => b.toLowerCase() === lower.slice(0, 3));
  return shortIdx >= 0 ? shortIdx : null;
}

function parseSinglePart(raw: string, fallback: DateParts): Partial<DateParts> {
  const tokens = raw.trim().split(/\s+/).filter(Boolean);
  const res: Partial<DateParts> = {};
  for (const tok of tokens) {
    if (/^\d{4}$/.test(tok)) {
      res.year = Number(tok);
    } else if (/^\d{1,2}$/.test(tok)) {
      res.day = Number(tok);
    } else {
      const m = parseMonthToken(tok);
      if (m !== null) res.month = m;
    }
  }
  return {
    day: res.day ?? fallback.day,
    month: res.month,
    year: res.year,
  };
}

function parseTanggalRange(
  raw: string,
  prefix?: string
): {
  start: DateParts;
  end: DateParts;
  useRange: boolean;
} {
  const now = new Date();
  const base: DateParts = {
    day: now.getDate(),
    month: now.getMonth(),
    year: now.getFullYear(),
  };
  let trimmed = raw.trim();
  if (prefix) {
    trimmed = trimmed.replace(new RegExp(`^${escapeRegExp(prefix)}\\s+`, 'i'), '').trim();
  }
  if (!trimmed) return { start: base, end: base, useRange: false };

  const parts = trimmed.split(/\s*(?:–|-|s[./]d\.?)\s*/i).filter(Boolean);
  if (parts.length >= 2) {
    const endPartial = parseSinglePart(parts[1], base);
    const end = clampDate({
      day: endPartial.day ?? base.day,
      month: endPartial.month ?? base.month,
      year: endPartial.year ?? base.year,
    });
    const startPartial = parseSinglePart(parts[0], end);
    const start = clampDate({
      day: startPartial.day ?? end.day,
      month: startPartial.month ?? end.month,
      year: startPartial.year ?? end.year,
    });
    return { start, end, useRange: true };
  }

  const singlePartial = parseSinglePart(parts[0], base);
  const single = clampDate({
    day: singlePartial.day ?? base.day,
    month: singlePartial.month ?? base.month,
    year: singlePartial.year ?? base.year,
  });
  return { start: single, end: single, useRange: false };
}

function formatTanggalRange(
  start: DateParts,
  end: DateParts,
  useRange: boolean,
  monthStyle: 'auto' | 'full' = 'auto',
  prefix?: string
): string {
  const s = clampDate(start);
  const sDay = String(s.day).padStart(2, '0');
  const crossMonths = monthStyle === 'full' ? BULAN_FULL : BULAN_SHORT;
  let formatted: string;
  if (!useRange) {
    formatted = `${sDay} ${BULAN_FULL[s.month]} ${s.year}`;
  } else {
    const e = clampDate(end);
    const eDay = String(e.day).padStart(2, '0');
    if (s.year === e.year && s.month === e.month) {
      formatted = `${sDay} – ${eDay} ${BULAN_FULL[e.month]} ${e.year}`;
    } else if (s.year === e.year) {
      formatted = `${sDay} ${crossMonths[s.month]} – ${eDay} ${crossMonths[e.month]} ${e.year}`;
    } else {
      formatted = `${sDay} ${crossMonths[s.month]} ${s.year} – ${eDay} ${crossMonths[e.month]} ${e.year}`;
    }
  }
  return prefix ? `${prefix} ${formatted}` : formatted;
}

export interface DateAssignmentInputProps {
  id?: string;
  value: string;
  onChange: (next: string) => void;
  placeholder?: string;
  prefix?: string;
  monthStyle?: 'auto' | 'full';
  ariaLabel?: string;
}

/** Input tanggal dengan popover pemilih tanggal, bulan, tahun, dan kalender native. */
export const DateAssignmentInput: React.FC<DateAssignmentInputProps> = ({
  id,
  value,
  onChange,
  placeholder,
  prefix,
  monthStyle = 'auto',
  ariaLabel = 'Pilih tanggal dari kalender',
}) => {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [start, setStart] = useState<DateParts>(() => parseTanggalRange(value, prefix).start);
  const [end, setEnd] = useState<DateParts>(() => parseTanggalRange(value, prefix).end);
  const [useRange, setUseRange] = useState<boolean>(
    () => parseTanggalRange(value, prefix).useRange
  );

  useEffect(() => {
    if (!open) return;
    const onDocDown = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDocDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDocDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const toggleOpen = () => {
    if (!open) {
      const parsed = parseTanggalRange(value, prefix);
      setStart(parsed.start);
      setEnd(parsed.end);
      setUseRange(parsed.useRange);
    }
    setOpen((prev) => !prev);
  };

  const applyParts = (nextStart: DateParts, nextEnd: DateParts, nextRange: boolean) => {
    const s = clampDate(nextStart);
    const e = clampDate(nextEnd);
    setStart(s);
    setEnd(e);
    setUseRange(nextRange);
    onChange(formatTanggalRange(s, e, nextRange, monthStyle, prefix));
  };

  const baseYears = [2024, 2025, 2026, 2027, 2028, 2029, 2030, 2031, 2032];
  const years = Array.from(new Set([...baseYears, start.year, end.year])).sort((a, b) => a - b);

  const renderDateRow = (
    parts: DateParts,
    onPartsChange: (next: DateParts) => void,
    labelPrefix: string
  ) => {
    const maxD = daysInMonth(parts.year, parts.month);
    return (
      <div className="date-picker-row">
        <select
          className="date-picker-select"
          aria-label={`${labelPrefix} tanggal`}
          value={parts.day}
          onChange={(e) => onPartsChange({ ...parts, day: Number(e.target.value) })}
        >
          {Array.from({ length: maxD }, (_, i) => i + 1).map((d) => (
            <option key={d} value={d}>
              {String(d).padStart(2, '0')}
            </option>
          ))}
        </select>
        <select
          className="date-picker-select"
          aria-label={`${labelPrefix} bulan`}
          value={parts.month}
          onChange={(e) => onPartsChange({ ...parts, month: Number(e.target.value) })}
        >
          {BULAN_FULL.map((b, mIdx) => (
            <option key={b} value={mIdx}>
              {b}
            </option>
          ))}
        </select>
        <select
          className="date-picker-select"
          aria-label={`${labelPrefix} tahun`}
          value={parts.year}
          onChange={(e) => onPartsChange({ ...parts, year: Number(e.target.value) })}
        >
          {years.map((y) => (
            <option key={y} value={y}>
              {y}
            </option>
          ))}
        </select>
        <input
          type="date"
          className="date-picker-native"
          aria-label={`Kalender ${labelPrefix}`}
          title="Buka kalender"
          value={toIsoDate(parts)}
          onChange={(e) => {
            const picked = fromIsoDate(e.target.value);
            if (picked) onPartsChange(picked);
          }}
        />
      </div>
    );
  };

  return (
    <div ref={wrapRef} className="fasil-combobox">
      <input
        id={id}
        type="text"
        className="input"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
      />
      <button
        type="button"
        className="fasil-combobox-toggle"
        aria-label={ariaLabel}
        aria-expanded={open}
        title="Pilih tanggal / kalender"
        onClick={toggleOpen}
      >
        <CalendarDays size={15} />
      </button>

      {open && (
        <div className="date-picker-popover" role="dialog" aria-label={ariaLabel}>
          <div className="date-picker-head">
            <span>Pilih Tanggal, Bulan &amp; Tahun</span>
            <button
              type="button"
              className="btn btn-sm btn-ghost"
              onClick={() => setOpen(false)}
            >
              Selesai
            </button>
          </div>

          <div>
            {useRange && <span className="date-picker-sub">Tanggal Mulai</span>}
            {renderDateRow(
              start,
              (nextStart) => applyParts(nextStart, useRange ? end : nextStart, useRange),
              'mulai'
            )}
          </div>

          <label className="date-picker-range-toggle">
            <input
              type="checkbox"
              checked={useRange}
              onChange={(e) => applyParts(start, end, e.target.checked)}
            />
            <span>Rentang tanggal (s.d.)</span>
          </label>

          {useRange && (
            <div>
              <span className="date-picker-sub">Tanggal Selesai</span>
              {renderDateRow(
                end,
                (nextEnd) => applyParts(start, nextEnd, true),
                'selesai'
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
