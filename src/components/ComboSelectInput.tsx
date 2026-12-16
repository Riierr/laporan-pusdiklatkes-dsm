import React, { useRef, useState } from 'react';

export interface ComboSelectInputProps {
  id?: string;
  value: string;
  options: readonly string[];
  onChange: (next: string) => void;
  placeholder?: string;
  toggleLabel?: string;
}

/** Searchable text input with filterable dropdown listbox allowing custom values. */
export const ComboSelectInput: React.FC<ComboSelectInputProps> = ({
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
