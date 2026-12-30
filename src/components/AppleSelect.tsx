import React, { useEffect, useId, useRef, useState } from 'react';

export interface AppleSelectOption {
  value: string;
  label: string;
  description?: string;
}

interface AppleSelectProps {
  value: string;
  onChange: (value: string) => void;
  options: Array<string | AppleSelectOption>;
  placeholder?: string;
  ariaLabel?: string;
  className?: string;
  id?: string;
}

function normalize(opt: string | AppleSelectOption): AppleSelectOption {
  return typeof opt === 'string' ? { value: opt, label: opt } : opt;
}

export const AppleSelect: React.FC<AppleSelectProps> = ({
  value,
  onChange,
  options,
  placeholder = 'Select an option',
  ariaLabel,
  className = '',
  id,
}) => {
  const [open, setOpen] = useState(false);
  const [openUpward, setOpenUpward] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const listboxId = useId();

  const handleToggle = () => {
    if (!open && buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();
      const spaceBelow = window.innerHeight - rect.bottom;
      setOpenUpward(spaceBelow < 260 && rect.top > spaceBelow);
    }
    setOpen((v) => !v);
  };

  const normalized = options.map(normalize);
  const selectedIndex = normalized.findIndex((o) => o.value === value);
  const selected = selectedIndex >= 0 ? normalized[selectedIndex] : null;

  useEffect(() => {
    if (!open) return;
    setHighlightedIndex(selectedIndex >= 0 ? selectedIndex : 0);

    const handlePointerDown = (e: PointerEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        buttonRef.current?.focus();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setHighlightedIndex((i) => (i + 1) % normalized.length);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setHighlightedIndex((i) => (i - 1 + normalized.length) % normalized.length);
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        const item = normalized[highlightedIndex];
        if (item) {
          onChange(item.value);
          setOpen(false);
          buttonRef.current?.focus();
        }
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, highlightedIndex, normalized, onChange, selectedIndex]);

  return (
    <div ref={containerRef} className={`relative w-full ${className}`}>
      <button
        ref={buttonRef}
        id={id}
        type="button"
        role="combobox"
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-controls={listboxId}
        aria-label={ariaLabel}
        onClick={handleToggle}
        className={`apple-select-trigger w-full min-h-[44px] flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-[10px] text-left font-body text-body-md transition-all cursor-pointer ${
          open ? 'is-open' : ''
        }`}
      >
        <span className={`truncate ${selected ? 'text-light-primary' : 'text-light-outline'}`}>
          {selected ? selected.label : placeholder}
        </span>
        <span
          className={`material-symbols-outlined text-[18px] text-light-on-surface-variant shrink-0 transition-transform duration-200 ${
            open ? 'rotate-180 text-brand-blue' : ''
          }`}
          aria-hidden="true"
        >
          expand_more
        </span>
      </button>

      {open && (
        <ul
          id={listboxId}
          role="listbox"
          className={`apple-popover-menu absolute left-0 right-0 z-50 rounded-[14px] p-1.5 max-h-64 overflow-y-auto focus:outline-none ${
            openUpward ? 'bottom-full mb-1.5 origin-bottom' : 'top-full mt-1.5 origin-top'
          }`}
        >
          {normalized.map((opt, idx) => {
            const isSelected = opt.value === value;
            const isHighlighted = idx === highlightedIndex;
            return (
              <li
                key={opt.value}
                role="option"
                aria-selected={isSelected}
                onMouseEnter={() => setHighlightedIndex(idx)}
                onClick={() => {
                  onChange(opt.value);
                  setOpen(false);
                  buttonRef.current?.focus();
                }}
                className={`apple-menu-item flex items-center justify-between gap-3 px-3 py-2.5 rounded-[9px] cursor-pointer select-none ${
                  isSelected
                    ? 'bg-brand-blue text-white'
                    : isHighlighted
                    ? 'bg-light-primary/6 text-light-primary'
                    : 'text-light-on-surface'
                }`}
              >
                <div className="flex flex-col min-w-0">
                  <span className="font-body text-body-sm font-medium truncate">{opt.label}</span>
                  {opt.description && (
                    <span
                      className={`font-body text-[11px] truncate ${
                        isSelected ? 'text-white/80' : 'text-light-on-surface-variant'
                      }`}
                    >
                      {opt.description}
                    </span>
                  )}
                </div>
                <span
                  className={`material-symbols-outlined text-[17px] shrink-0 transition-opacity ${
                    isSelected ? 'opacity-100 text-white' : 'opacity-0'
                  }`}
                  aria-hidden="true"
                >
                  check
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};
