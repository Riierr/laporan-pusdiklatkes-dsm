import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Building2,
  CalendarDays,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  PenTool,
  Plus,
  Stamp,
  Trash2,
  Upload,
  Users,
} from 'lucide-react';
import {
  ScheduleDay,
  ScheduleSessionRow,
  SuratTugasAssignee,
  SuratTugasData,
} from '../types/report';
import kopSuratDsmDataUrl from '../assets/kop-surat-dsm.png?inline';
import { compressImageFile, isAcceptedImageFile } from '../utils/image';
import { generateId } from '../utils/sampleData';
import { formatJplNumber, sumDayJpl } from '../utils/suratTugasPreset';

export type SuratTugasTab = 'kop-surat' | 'petugas' | 'jadwal' | 'pengesahan';

const FASILITATOR_OPTIONS = [
  'ZUHERI ILYAS',
  'AZHARI',
  'ZOE HAFIQI A SAMAN',
  'DEDI SATRIA',
  'IQLIMA SARI',
  'MUHARRIR RAJUDDIN',
  'MUHAMMAD SYUKRAN',
  'EMIL NASHAR',
  'SATRIA DARMA PUTRA',
  'YUSWAR TECKONG',
  'FEANDI PUTERA',
  'CUT ROSNAWATI',
  'T. MURSALAT',
] as const;

const JABATAN_OPTIONS = ['PMP/ Fasilitator', 'Fasilitator', 'PSI'] as const;

const METODE_OPTIONS = ['Daring & Luring', 'Luring', 'Daring'] as const;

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

function parseTanggalPenugasan(raw: string): {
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
  const trimmed = raw.trim();
  if (!trimmed) return { start: base, end: base, useRange: false };

  const parts = trimmed.split(/\s*(?:–|-|s\.d\.?)\s*/i).filter(Boolean);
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

function formatTanggalPenugasan(start: DateParts, end: DateParts, useRange: boolean): string {
  const s = clampDate(start);
  const sDay = String(s.day).padStart(2, '0');
  if (!useRange) {
    return `${sDay} ${BULAN_FULL[s.month]} ${s.year}`;
  }
  const e = clampDate(end);
  const eDay = String(e.day).padStart(2, '0');
  if (s.year === e.year && s.month === e.month) {
    return `${sDay} – ${eDay} ${BULAN_FULL[e.month]} ${e.year}`;
  }
  if (s.year === e.year) {
    return `${sDay} ${BULAN_SHORT[s.month]} – ${eDay} ${BULAN_SHORT[e.month]} ${e.year}`;
  }
  return `${sDay} ${BULAN_SHORT[s.month]} ${s.year} – ${eDay} ${BULAN_SHORT[e.month]} ${e.year}`;
}

interface ComboSelectInputProps {
  id?: string;
  value: string;
  options: readonly string[];
  onChange: (next: string) => void;
  placeholder?: string;
  toggleLabel?: string;
}

const ComboSelectInput: React.FC<ComboSelectInputProps> = ({
  id,
  value,
  options,
  onChange,
  placeholder,
  toggleLabel = 'Tampilkan pilihan',
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const [activeIdx, setActiveIdx] = useState(0);

  const query = showAll ? '' : value.trim().toLowerCase();
  const filtered = query
    ? options.filter((opt) => opt.toLowerCase().includes(query))
    : [...options];
  const safeIdx = Math.min(activeIdx, Math.max(filtered.length - 1, 0));

  const selectOption = (opt: string) => {
    onChange(opt);
    setOpen(false);
    setShowAll(false);
  };

  return (
    <div className="fasil-combobox">
      <input
        ref={inputRef}
        id={id}
        type="text"
        className="input"
        role="combobox"
        aria-expanded={open && filtered.length > 0}
        aria-autocomplete="list"
        value={value}
        onFocus={() => {
          setOpen(true);
          setShowAll(true);
          setActiveIdx(0);
        }}
        onBlur={() => {
          setOpen(false);
          setShowAll(false);
        }}
        onChange={(e) => {
          onChange(e.target.value);
          setShowAll(false);
          setOpen(true);
          setActiveIdx(0);
        }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown') {
            e.preventDefault();
            if (!open) {
              setOpen(true);
              setShowAll(true);
              setActiveIdx(0);
            } else if (filtered.length > 0) {
              setActiveIdx((safeIdx + 1) % filtered.length);
            }
          } else if (e.key === 'ArrowUp' && open && filtered.length > 0) {
            e.preventDefault();
            setActiveIdx((safeIdx - 1 + filtered.length) % filtered.length);
          } else if (e.key === 'Enter' && open && filtered[safeIdx]) {
            e.preventDefault();
            selectOption(filtered[safeIdx]);
          } else if (e.key === 'Escape' && open) {
            e.preventDefault();
            setOpen(false);
          }
        }}
        placeholder={placeholder}
      />
      <button
        type="button"
        className="fasil-combobox-toggle"
        tabIndex={-1}
        aria-label={toggleLabel}
        onMouseDown={(e) => {
          e.preventDefault();
          if (document.activeElement !== inputRef.current) {
            inputRef.current?.focus();
            setOpen(true);
            setShowAll(true);
            setActiveIdx(0);
          } else {
            setOpen((prev) => {
              const next = !prev;
              if (next) {
                setShowAll(true);
                setActiveIdx(0);
              }
              return next;
            });
          }
        }}
      >
        ▾
      </button>
      {open && filtered.length > 0 && (
        <div className="fasil-combobox-menu" role="listbox">
          {filtered.map((opt, idx) => {
            const isSelected = value.trim().toLowerCase() === opt.toLowerCase();
            return (
              <button
                key={opt}
                type="button"
                role="option"
                aria-selected={isSelected}
                className={`fasil-combobox-option${idx === safeIdx ? ' is-active' : ''}${
                  isSelected ? ' is-selected' : ''
                }`}
                onMouseDown={(e) => {
                  e.preventDefault();
                  selectOption(opt);
                }}
              >
                {opt}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

interface DateAssignmentInputProps {
  id?: string;
  value: string;
  onChange: (next: string) => void;
  placeholder?: string;
}

const DateAssignmentInput: React.FC<DateAssignmentInputProps> = ({
  id,
  value,
  onChange,
  placeholder,
}) => {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [start, setStart] = useState<DateParts>(() => parseTanggalPenugasan(value).start);
  const [end, setEnd] = useState<DateParts>(() => parseTanggalPenugasan(value).end);
  const [useRange, setUseRange] = useState<boolean>(
    () => parseTanggalPenugasan(value).useRange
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
      const parsed = parseTanggalPenugasan(value);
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
    onChange(formatTanggalPenugasan(s, e, nextRange));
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
        aria-label="Pilih tanggal penugasan dari kalender"
        aria-expanded={open}
        title="Pilih tanggal / kalender"
        onClick={toggleOpen}
      >
        <CalendarDays size={15} />
      </button>

      {open && (
        <div className="date-picker-popover" role="dialog" aria-label="Pilih tanggal penugasan">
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

interface SuratTugasEditorProps {
  data: SuratTugasData;
  activeTab: SuratTugasTab;
  onTabChange: (tab: SuratTugasTab) => void;
  onChange: (patch: Partial<SuratTugasData>) => void;
  onError: (msg: string) => void;
}

const TAB_ORDER: SuratTugasTab[] = ['kop-surat', 'petugas', 'jadwal', 'pengesahan'];

export const SuratTugasEditor: React.FC<SuratTugasEditorProps> = ({
  data,
  activeTab,
  onTabChange,
  onChange,
  onError,
}) => {
  const logoInputRef = useRef<HTMLInputElement | null>(null);
  const stampInputRef = useRef<HTMLInputElement | null>(null);
  const signInputRef = useRef<HTMLInputElement | null>(null);
  const [expandedDayIds, setExpandedDayIds] = useState<Record<string, boolean>>(() => {
    const init: Record<string, boolean> = {};
    if (data.jadwalDays[1]) init[data.jadwalDays[1].id] = true;
    else if (data.jadwalDays[0]) init[data.jadwalDays[0].id] = true;
    return init;
  });

  const handleImageUpload = async (
    file: File | undefined,
    onLoaded: (dataUrl: string) => void,
    dims: { maxWidth?: number; maxHeight?: number } = {}
  ) => {
    if (!file) return;
    if (!isAcceptedImageFile(file)) {
      onError('Format gambar harus JPG, PNG, atau WEBP.');
      return;
    }
    try {
      const { dataUrl } = await compressImageFile(file, {
        maxWidth: dims.maxWidth ?? 600,
        maxHeight: dims.maxHeight ?? 400,
        quality: 0.9,
        preservePng: true,
      });
      onLoaded(dataUrl);
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Gagal membaca file gambar.');
    }
  };

  // Assignees CRUD
  const addAssignee = () => {
    const next: SuratTugasAssignee = {
      id: generateId('as'),
      nama: '',
      jabatan: 'Fasilitator',
      tanggalPenugasan: '',
      metode: 'Daring & Luring',
    };
    onChange({ assignees: [...data.assignees, next] });
  };

  const updateAssignee = (id: string, patch: Partial<SuratTugasAssignee>) => {
    onChange({
      assignees: data.assignees.map((a) => (a.id === id ? { ...a, ...patch } : a)),
    });
  };

  const moveAssignee = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= data.assignees.length) return;
    const next = [...data.assignees];
    const [moved] = next.splice(idx, 1);
    next.splice(target, 0, moved);
    onChange({ assignees: next });
  };

  const removeAssignee = (id: string) => {
    onChange({ assignees: data.assignees.filter((a) => a.id !== id) });
  };

  // Schedule Days & Sessions CRUD
  const toggleDay = (id: string) => {
    setExpandedDayIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const addDay = () => {
    const num = data.jadwalDays.length;
    const nextDay: ScheduleDay = {
      id: generateId('day'),
      hariLabel: `HARI KE ${num}`,
      tanggalLabel: '',
      metodeVertikal: 'KLASIKAL',
      subtotalLabel: `Jumlah JPL Hari ${num}`,
      sessions: [
        {
          id: generateId('ses'),
          waktu: '08.00 – 09.00',
          materi: '',
          jplT: '',
          jplP: '',
          jplJlm: '',
          fasilitator: '',
        },
      ],
    };
    onChange({ jadwalDays: [...data.jadwalDays, nextDay] });
    setExpandedDayIds((prev) => ({ ...prev, [nextDay.id]: true }));
  };

  const updateDay = (dayId: string, patch: Partial<ScheduleDay>) => {
    onChange({
      jadwalDays: data.jadwalDays.map((d) => (d.id === dayId ? { ...d, ...patch } : d)),
    });
  };

  const removeDay = (dayId: string) => {
    onChange({ jadwalDays: data.jadwalDays.filter((d) => d.id !== dayId) });
  };

  const addSession = (dayId: string) => {
    const targetDay = data.jadwalDays.find((d) => d.id === dayId);
    if (!targetDay) return;
    const newSes: ScheduleSessionRow = {
      id: generateId('ses'),
      waktu: '',
      materi: '',
      jplT: '',
      jplP: '',
      jplJlm: '',
      fasilitator: '',
    };
    updateDay(dayId, { sessions: [...targetDay.sessions, newSes] });
  };

  const updateSession = (
    dayId: string,
    sesId: string,
    patch: Partial<ScheduleSessionRow>
  ) => {
    const targetDay = data.jadwalDays.find((d) => d.id === dayId);
    if (!targetDay) return;
    updateDay(dayId, {
      sessions: targetDay.sessions.map((s) => {
        if (s.id !== sesId) return s;
        const merged = { ...s, ...patch };
        if ('jplT' in patch || 'jplP' in patch) {
          const tVal = merged.jplT.trim().replace(',', '.');
          const pVal = merged.jplP.trim().replace(',', '.');
          if (!tVal && !pVal) {
            merged.jplJlm = '';
          } else {
            const sum = (Number(tVal) || 0) + (Number(pVal) || 0);
            merged.jplJlm = formatJplNumber(sum);
          }
        }
        return merged;
      }),
    });
  };

  const removeSession = (dayId: string, sesId: string) => {
    const targetDay = data.jadwalDays.find((d) => d.id === dayId);
    if (!targetDay) return;
    updateDay(dayId, {
      sessions: targetDay.sessions.filter((s) => s.id !== sesId),
    });
  };

  const currentIndex = TAB_ORDER.indexOf(activeTab);

  return (
    <>
      <nav className="editor-tabs" aria-label="Tahapan surat tugas fasilitator">
        <button
          type="button"
          className={`editor-tab${activeTab === 'kop-surat' ? ' is-active' : ''}`}
          onClick={() => onTabChange('kop-surat')}
        >
          <span className="editor-tab-icon" aria-hidden="true">
            <Building2 size={15} />
          </span>
          <span>1. Kop &amp; Surat</span>
        </button>

        <button
          type="button"
          className={`editor-tab${activeTab === 'petugas' ? ' is-active' : ''}`}
          onClick={() => onTabChange('petugas')}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <span className="editor-tab-icon" aria-hidden="true">
              <Users size={15} />
            </span>
            <span className="tab-badge">{data.assignees.length}</span>
          </div>
          <span>2. Fasilitator</span>
        </button>

        <button
          type="button"
          className={`editor-tab${activeTab === 'jadwal' ? ' is-active' : ''}`}
          onClick={() => onTabChange('jadwal')}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <span className="editor-tab-icon" aria-hidden="true">
              <CalendarDays size={15} />
            </span>
            <span className="tab-badge">{data.jadwalDays.length}</span>
          </div>
          <span>3. Jadwal</span>
        </button>

        <button
          type="button"
          className={`editor-tab${activeTab === 'pengesahan' ? ' is-active' : ''}`}
          onClick={() => onTabChange('pengesahan')}
        >
          <span className="editor-tab-icon" aria-hidden="true">
            <PenTool size={15} />
          </span>
          <span>4. Pengesahan</span>
        </button>
      </nav>

      <div className="editor-scroll">
        {activeTab === 'kop-surat' && (
          <div>
            <h2 className="editor-section-title">Kop Surat &amp; Isi Surat Tugas</h2>

            <div className="field">
              <span className="field-label">Gambar Kop Surat (Header)</span>
              <div
                style={{
                  border: '1px solid var(--color-border)',
                  borderRadius: 'var(--radius-sm)',
                  background: '#fff',
                  padding: 6,
                  marginBottom: 8,
                }}
              >
                <img
                  src={data.kopImageDataUrl || kopSuratDsmDataUrl}
                  alt="Preview kop surat"
                  style={{ width: '100%', height: 'auto', display: 'block' }}
                />
              </div>
              <div className="inline-upload-row">
                <input
                  ref={logoInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  hidden
                  onChange={(e) => {
                    void handleImageUpload(
                      e.target.files?.[0],
                      (url) => onChange({ kopImageDataUrl: url }),
                      { maxWidth: 1400, maxHeight: 500 }
                    );
                    e.target.value = '';
                  }}
                />
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => logoInputRef.current?.click()}
                >
                  <Upload size={14} />
                  <span>Ganti Gambar Kop</span>
                </button>
                {data.kopImageDataUrl && data.kopImageDataUrl !== kopSuratDsmDataUrl && (
                  <button
                    type="button"
                    className="btn btn-sm btn-danger-ghost"
                    onClick={() => onChange({ kopImageDataUrl: kopSuratDsmDataUrl })}
                  >
                    Reset Default
                  </button>
                )}
              </div>
            </div>

            <div className="field">
              <label className="field-label" htmlFor="st-kop-alamat">
                Footer Alamat (muncul di tiap halaman)
              </label>
              <input
                id="st-kop-alamat"
                type="text"
                className="input"
                value={data.kopAlamat}
                onChange={(e) => onChange({ kopAlamat: e.target.value })}
              />
            </div>

            <div className="field">
              <label className="field-label" htmlFor="st-kop-kontak">
                Footer Telepon &amp; Email
              </label>
              <input
                id="st-kop-kontak"
                type="text"
                className="input"
                value={data.kopKontak}
                onChange={(e) => onChange({ kopKontak: e.target.value })}
              />
            </div>

            <hr className="editor-divider" />

            <div className="field-grid" style={{ marginBottom: 16 }}>
              <div className="field">
                <label className="field-label" htmlFor="st-judul">
                  Judul Dokumen
                </label>
                <input
                  id="st-judul"
                  type="text"
                  className="input"
                  value={data.judulSurat}
                  onChange={(e) => onChange({ judulSurat: e.target.value })}
                />
              </div>
              <div className="field">
                <label className="field-label" htmlFor="st-nomor">
                  Nomor Surat Tugas
                </label>
                <input
                  id="st-nomor"
                  type="text"
                  className="input"
                  value={data.nomorSurat}
                  onChange={(e) => onChange({ nomorSurat: e.target.value })}
                />
              </div>
            </div>

            <div className="field">
              <label className="field-label" htmlFor="st-pembuka">
                Paragraf Pembuka
              </label>
              <textarea
                id="st-pembuka"
                className="textarea"
                value={data.paragrafPembuka}
                onChange={(e) => onChange({ paragrafPembuka: e.target.value })}
              />
            </div>

            <div className="field">
              <label className="field-label" htmlFor="st-tugas">
                Paragraf Keterangan Tugas
              </label>
              <textarea
                id="st-tugas"
                className="textarea"
                style={{ minHeight: 72 }}
                value={data.paragrafTugas}
                onChange={(e) => onChange({ paragrafTugas: e.target.value })}
              />
            </div>

            <div className="field">
              <label className="field-label" htmlFor="st-tgl">
                Tanggal Pelaksanaan
              </label>
              <input
                id="st-tgl"
                type="text"
                className="input"
                value={data.detailTanggal}
                onChange={(e) => onChange({ detailTanggal: e.target.value })}
              />
            </div>

            <div className="field">
              <label className="field-label" htmlFor="st-wkt">
                Waktu
              </label>
              <input
                id="st-wkt"
                type="text"
                className="input"
                value={data.detailWaktu}
                onChange={(e) => onChange({ detailWaktu: e.target.value })}
              />
            </div>

            <div className="field">
              <label className="field-label" htmlFor="st-tmp">
                Tempat
              </label>
              <input
                id="st-tmp"
                type="text"
                className="input"
                value={data.detailTempat}
                onChange={(e) => onChange({ detailTempat: e.target.value })}
              />
            </div>

            <div className="field">
              <label className="field-label" htmlFor="st-penutup">
                Kalimat Penutup
              </label>
              <input
                id="st-penutup"
                type="text"
                className="input"
                value={data.kalimatPenutup}
                onChange={(e) => onChange({ kalimatPenutup: e.target.value })}
              />
            </div>
          </div>
        )}

        {activeTab === 'petugas' && (
          <div>
            <div className="skill-toolbar-head" style={{ marginBottom: 14 }}>
              <h2 className="editor-section-title" style={{ margin: 0, borderBottom: 0 }}>
                Daftar Petugas &amp; Fasilitator ({data.assignees.length})
              </h2>
              <button
                type="button"
                className="btn btn-sm btn-primary"
                onClick={addAssignee}
              >
                <Plus size={14} />
                <span>Tambah Petugas</span>
              </button>
            </div>

            <div className="rundown-list">
              {data.assignees.map((person, idx) => (
                <div key={person.id} className="rundown-row">
                  <div className="rundown-row-head">
                    <span className="field-label">No. {idx + 1}</span>
                    <div className="skill-head-actions">
                      <button
                        type="button"
                        className="btn btn-sm btn-ghost"
                        onClick={() => moveAssignee(idx, -1)}
                        disabled={idx === 0}
                        aria-label={`Naikkan petugas ${idx + 1}`}
                      >
                        <ArrowUp size={14} />
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm btn-ghost"
                        onClick={() => moveAssignee(idx, 1)}
                        disabled={idx === data.assignees.length - 1}
                        aria-label={`Turunkan petugas ${idx + 1}`}
                      >
                        <ArrowDown size={14} />
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm btn-danger-ghost"
                        onClick={() => removeAssignee(person.id)}
                        aria-label={`Hapus petugas ${idx + 1}`}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>

                  <div className="field-grid">
                    <div className="field">
                      <label className="field-hint" htmlFor={`as-nama-${person.id}`}>
                        Nama
                      </label>
                      <ComboSelectInput
                        id={`as-nama-${person.id}`}
                        value={person.nama}
                        options={FASILITATOR_OPTIONS}
                        onChange={(nama) => updateAssignee(person.id, { nama })}
                        placeholder="Ketik beberapa huruf / pilih fasilitator..."
                        toggleLabel="Pilih nama fasilitator"
                      />
                    </div>
                    <div className="field">
                      <label className="field-hint" htmlFor={`as-jab-${person.id}`}>
                        Jabatan
                      </label>
                      <ComboSelectInput
                        id={`as-jab-${person.id}`}
                        value={person.jabatan}
                        options={JABATAN_OPTIONS}
                        onChange={(jabatan) => updateAssignee(person.id, { jabatan })}
                        placeholder="PMP/ Fasilitator"
                        toggleLabel="Pilih jabatan fasilitator"
                      />
                    </div>
                  </div>

                  <div className="field-grid">
                    <div className="field">
                      <label className="field-hint" htmlFor={`as-tgl-${person.id}`}>
                        Tanggal Penugasan
                      </label>
                      <DateAssignmentInput
                        id={`as-tgl-${person.id}`}
                        value={person.tanggalPenugasan}
                        onChange={(tanggalPenugasan) =>
                          updateAssignee(person.id, { tanggalPenugasan })
                        }
                        placeholder="31 Okt – 05 Nov 2026"
                      />
                    </div>
                    <div className="field">
                      <label className="field-hint" htmlFor={`as-met-${person.id}`}>
                        Metode
                      </label>
                      <ComboSelectInput
                        id={`as-met-${person.id}`}
                        value={person.metode}
                        options={METODE_OPTIONS}
                        onChange={(metode) => updateAssignee(person.id, { metode })}
                        placeholder="Daring & Luring"
                        toggleLabel="Pilih metode penugasan"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'jadwal' && (
          <div>
            <div className="skill-toolbar-head" style={{ marginBottom: 12 }}>
              <h2 className="editor-section-title" style={{ margin: 0, borderBottom: 0 }}>
                Lampiran Jadwal Pelatihan
              </h2>
              <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13 }}>
                <input
                  type="checkbox"
                  checked={data.tampilkanJadwal}
                  onChange={(e) => onChange({ tampilkanJadwal: e.target.checked })}
                />
                <span>Sertakan Jadwal</span>
              </label>
            </div>

            {data.tampilkanJadwal && (
              <>
                <div className="field">
                  <label className="field-label" htmlFor="jd-j1">
                    Judul Jadwal (Baris 1)
                  </label>
                  <input
                    id="jd-j1"
                    type="text"
                    className="input"
                    value={data.jadwalJudul1}
                    onChange={(e) => onChange({ jadwalJudul1: e.target.value })}
                  />
                </div>
                <div className="field">
                  <label className="field-label" htmlFor="jd-j2">
                    Lokasi / Aula (Baris 2)
                  </label>
                  <input
                    id="jd-j2"
                    type="text"
                    className="input"
                    value={data.jadwalJudul2}
                    onChange={(e) => onChange({ jadwalJudul2: e.target.value })}
                  />
                </div>
                <div className="field">
                  <label className="field-label" htmlFor="jd-j3">
                    Rentang Tanggal (Baris 3)
                  </label>
                  <input
                    id="jd-j3"
                    type="text"
                    className="input"
                    value={data.jadwalJudul3}
                    onChange={(e) => onChange({ jadwalJudul3: e.target.value })}
                  />
                </div>

                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: 12,
                  }}
                >
                  <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12.5 }}>
                    <input
                      type="checkbox"
                      checked={data.tampilkanWatermark}
                      onChange={(e) => onChange({ tampilkanWatermark: e.target.checked })}
                    />
                    <span>Tampilkan watermark logo DSM</span>
                  </label>
                  <button
                    type="button"
                    className="btn btn-sm btn-primary"
                    onClick={addDay}
                  >
                    <Plus size={14} />
                    <span>Tambah Hari</span>
                  </button>
                </div>

                <div className="skill-editor-list">
                  {data.jadwalDays.map((day, dIdx) => {
                    const isOpen = !!expandedDayIds[day.id];
                    const sub = sumDayJpl(day);

                    return (
                      <div key={day.id} className="skill-editor-card">
                        <div className="skill-editor-card-head">
                          <button
                            type="button"
                            className="skill-accordion-btn"
                            onClick={() => toggleDay(day.id)}
                            aria-expanded={isOpen}
                          >
                            <span className="skill-num-badge">{dIdx}</span>
                            <div className="skill-head-text">
                              <span className="skill-head-name">
                                {day.hariLabel || `Hari ${dIdx}`}{' '}
                                {day.tanggalLabel ? `(${day.tanggalLabel})` : ''}
                              </span>
                              <span className="skill-head-sub">
                                {day.sessions.length} sesi, {day.metodeVertikal || '-'}, JPL:{' '}
                                {formatJplNumber(sub.jlm)}
                              </span>
                            </div>
                            {isOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                          </button>
                          <button
                            type="button"
                            className="btn btn-sm btn-danger-ghost"
                            onClick={() => removeDay(day.id)}
                            aria-label={`Hapus ${day.hariLabel}`}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>

                        {isOpen && (
                          <div className="skill-editor-card-body">
                            <div className="field-grid" style={{ marginBottom: 12 }}>
                              <div className="field">
                                <label className="field-hint" htmlFor={`dy-h-${day.id}`}>
                                  Label Hari
                                </label>
                                <input
                                  id={`dy-h-${day.id}`}
                                  type="text"
                                  className="input"
                                  value={day.hariLabel}
                                  onChange={(e) =>
                                    updateDay(day.id, { hariLabel: e.target.value })
                                  }
                                />
                              </div>
                              <div className="field">
                                <label className="field-hint" htmlFor={`dy-t-${day.id}`}>
                                  Tanggal Hari
                                </label>
                                <input
                                  id={`dy-t-${day.id}`}
                                  type="text"
                                  className="input"
                                  value={day.tanggalLabel}
                                  onChange={(e) =>
                                    updateDay(day.id, { tanggalLabel: e.target.value })
                                  }
                                />
                              </div>
                            </div>

                            <div className="field-grid" style={{ marginBottom: 12 }}>
                              <div className="field">
                                <label className="field-hint" htmlFor={`dy-m-${day.id}`}>
                                  Metode Kolom (Vertikal)
                                </label>
                                <input
                                  id={`dy-m-${day.id}`}
                                  type="text"
                                  className="input"
                                  value={day.metodeVertikal}
                                  onChange={(e) =>
                                    updateDay(day.id, { metodeVertikal: e.target.value })
                                  }
                                  placeholder="DARING atau KLASIKAL"
                                />
                              </div>
                              <div className="field">
                                <label className="field-hint" htmlFor={`dy-s-${day.id}`}>
                                  Label Subtotal
                                </label>
                                <input
                                  id={`dy-s-${day.id}`}
                                  type="text"
                                  className="input"
                                  value={day.subtotalLabel}
                                  onChange={(e) =>
                                    updateDay(day.id, { subtotalLabel: e.target.value })
                                  }
                                  placeholder="Kosongkan jika tanpa subtotal"
                                />
                              </div>
                            </div>

                            <div className="rundown-list">
                              {day.sessions.map((ses) => (
                                <div key={ses.id} className="rundown-row">
                                  <div className="rundown-row-head">
                                    <label
                                      style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: 6,
                                        fontSize: 12,
                                      }}
                                    >
                                      <input
                                        type="checkbox"
                                        checked={!!ses.isBreak}
                                        onChange={(e) =>
                                          updateSession(day.id, ses.id, {
                                            isBreak: e.target.checked,
                                          })
                                        }
                                      />
                                      <span>Baris Istirahat (tebal miring)</span>
                                    </label>
                                    <button
                                      type="button"
                                      className="btn btn-sm btn-danger-ghost"
                                      onClick={() => removeSession(day.id, ses.id)}
                                      aria-label="Hapus sesi"
                                    >
                                      <Trash2 size={13} />
                                    </button>
                                  </div>

                                  <div className="field-grid">
                                    <input
                                      type="text"
                                      className="input"
                                      value={ses.waktu}
                                      onChange={(e) =>
                                        updateSession(day.id, ses.id, {
                                          waktu: e.target.value,
                                        })
                                      }
                                      placeholder="07.30 – 08.00"
                                    />
                                    <ComboSelectInput
                                      value={ses.fasilitator}
                                      options={FASILITATOR_OPTIONS}
                                      onChange={(fasilitator) =>
                                        updateSession(day.id, ses.id, {
                                          fasilitator,
                                        })
                                      }
                                      placeholder="Pelatih / Fasilitator"
                                      toggleLabel="Pilih nama fasilitator"
                                    />
                                  </div>

                                  <textarea
                                    className="textarea"
                                    style={{ minHeight: 54 }}
                                    value={ses.materi}
                                    onChange={(e) =>
                                      updateSession(day.id, ses.id, {
                                        materi: e.target.value,
                                      })
                                    }
                                    placeholder="Nama materi / topik..."
                                  />

                                  <div
                                    style={{
                                      display: 'grid',
                                      gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
                                      gap: 8,
                                    }}
                                  >
                                    <input
                                      type="text"
                                      className="input"
                                      value={ses.jplT}
                                      onChange={(e) =>
                                        updateSession(day.id, ses.id, {
                                          jplT: e.target.value,
                                        })
                                      }
                                      placeholder="JPL T"
                                    />
                                    <input
                                      type="text"
                                      className="input"
                                      value={ses.jplP}
                                      onChange={(e) =>
                                        updateSession(day.id, ses.id, {
                                          jplP: e.target.value,
                                        })
                                      }
                                      placeholder="JPL P"
                                    />
                                    <input
                                      type="text"
                                      className="input"
                                      value={ses.jplJlm}
                                      onChange={(e) =>
                                        updateSession(day.id, ses.id, {
                                          jplJlm: e.target.value,
                                        })
                                      }
                                      placeholder="Jlm"
                                    />
                                  </div>
                                </div>
                              ))}
                            </div>

                            <button
                              type="button"
                              className="btn btn-sm"
                              style={{ width: '100%' }}
                              onClick={() => addSession(day.id)}
                            >
                              <Plus size={14} />
                              <span>Tambah Sesi di {day.hariLabel}</span>
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        )}

        {activeTab === 'pengesahan' && (
          <div>
            <h2 className="editor-section-title">Pengesahan Direktur, Stempel &amp; TTD</h2>

            <div className="field">
              <label className="field-label" htmlFor="st-kota-tgl">
                Kota &amp; Tanggal Tanda Tangan
              </label>
              <input
                id="st-kota-tgl"
                type="text"
                className="input"
                value={data.kotaTanggalTtd}
                onChange={(e) => onChange({ kotaTanggalTtd: e.target.value })}
              />
            </div>

            <div className="field-grid" style={{ marginBottom: 16 }}>
              <div className="field">
                <label className="field-label" htmlFor="st-inst-1">
                  Baris Instansi 1
                </label>
                <input
                  id="st-inst-1"
                  type="text"
                  className="input"
                  value={data.instansiTtdBaris1}
                  onChange={(e) => onChange({ instansiTtdBaris1: e.target.value })}
                />
              </div>
              <div className="field">
                <label className="field-label" htmlFor="st-inst-2">
                  Baris Instansi 2
                </label>
                <input
                  id="st-inst-2"
                  type="text"
                  className="input"
                  value={data.instansiTtdBaris2}
                  onChange={(e) => onChange({ instansiTtdBaris2: e.target.value })}
                />
              </div>
            </div>

            <div className="field-grid" style={{ marginBottom: 16 }}>
              <div className="field">
                <label className="field-label" htmlFor="st-dir-nama">
                  Nama Pejabat / Direktur
                </label>
                <input
                  id="st-dir-nama"
                  type="text"
                  className="input"
                  value={data.namaDirektur}
                  onChange={(e) => onChange({ namaDirektur: e.target.value })}
                />
              </div>
              <div className="field">
                <label className="field-label" htmlFor="st-dir-jab">
                  Jabatan
                </label>
                <input
                  id="st-dir-jab"
                  type="text"
                  className="input"
                  value={data.jabatanDirektur}
                  onChange={(e) => onChange({ jabatanDirektur: e.target.value })}
                />
              </div>
            </div>

            <div className="field">
              <span className="field-label">Gambar Stempel Lembaga (Opsional)</span>
              <div className="inline-upload-row">
                <div className="thumb-box">
                  {data.stempelDataUrl ? (
                    <img src={data.stempelDataUrl} alt="Stempel lembaga" />
                  ) : (
                    <Stamp size={18} style={{ color: 'var(--color-ink-muted)' }} />
                  )}
                </div>
                <input
                  ref={stampInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  hidden
                  onChange={(e) => {
                    void handleImageUpload(e.target.files?.[0], (url) =>
                      onChange({ stempelDataUrl: url })
                    );
                    e.target.value = '';
                  }}
                />
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => stampInputRef.current?.click()}
                >
                  <Upload size={14} />
                  <span>{data.stempelDataUrl ? 'Ganti Stempel' : 'Upload Stempel'}</span>
                </button>
                {data.stempelDataUrl && (
                  <button
                    type="button"
                    className="btn btn-sm btn-danger-ghost"
                    onClick={() => onChange({ stempelDataUrl: '' })}
                  >
                    Hapus
                  </button>
                )}
              </div>
            </div>

            <div className="field">
              <span className="field-label">Gambar Tanda Tangan Direktur (Opsional)</span>
              <div className="inline-upload-row">
                <div className="thumb-box">
                  {data.ttdDataUrl ? (
                    <img src={data.ttdDataUrl} alt="Tanda tangan direktur" />
                  ) : (
                    <PenTool size={18} style={{ color: 'var(--color-ink-muted)' }} />
                  )}
                </div>
                <input
                  ref={signInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  hidden
                  onChange={(e) => {
                    void handleImageUpload(e.target.files?.[0], (url) =>
                      onChange({ ttdDataUrl: url })
                    );
                    e.target.value = '';
                  }}
                />
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => signInputRef.current?.click()}
                >
                  <Upload size={14} />
                  <span>{data.ttdDataUrl ? 'Ganti TTD' : 'Upload TTD'}</span>
                </button>
                {data.ttdDataUrl && (
                  <button
                    type="button"
                    className="btn btn-sm btn-danger-ghost"
                    onClick={() => onChange({ ttdDataUrl: '' })}
                  >
                    Hapus
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="editor-footer-nav">
        <button
          type="button"
          className="btn btn-sm"
          disabled={currentIndex === 0}
          onClick={() => onTabChange(TAB_ORDER[currentIndex - 1])}
        >
          <ChevronLeft size={15} />
          <span>Sebelumnya</span>
        </button>
        <div className="editor-step-progress">
          <span className="field-hint">
            Langkah {currentIndex + 1} dari {TAB_ORDER.length}
          </span>
          <div className="editor-step-track" aria-hidden="true">
            <div
              className="editor-step-fill"
              style={{ transform: `scaleX(${(currentIndex + 1) / TAB_ORDER.length})` }}
            />
          </div>
        </div>
        <button
          type="button"
          className="btn btn-sm btn-primary"
          disabled={currentIndex === TAB_ORDER.length - 1}
          onClick={() => onTabChange(TAB_ORDER[currentIndex + 1])}
        >
          <span>Berikutnya</span>
          <ChevronRight size={15} />
        </button>
      </div>
    </>
  );
};
