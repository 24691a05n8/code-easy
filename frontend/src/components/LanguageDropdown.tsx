import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, ChevronDown, Search } from 'lucide-react';
import { LANGUAGES, LANGUAGE_MAP } from '../lib/languages';
import type { SupportedLanguage } from '../types';

interface LanguageDropdownProps {
  value: SupportedLanguage;
  onChange: (lang: SupportedLanguage) => void;
  disabled?: boolean;
  compact?: boolean;
  id?: string;
}

export function LanguageDropdown({
  value,
  onChange,
  disabled = false,
  compact = false,
  id,
}: LanguageDropdownProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const selected = LANGUAGE_MAP[value];
  const filtered = LANGUAGES.filter(
    (lang) =>
      lang.name.toLowerCase().includes(query.trim().toLowerCase()) ||
      lang.extension.toLowerCase().includes(query.trim().toLowerCase())
  );

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
        setQuery('');
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        setQuery('');
      }
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [open]);

  return (
    <div ref={containerRef} className={`relative ${compact ? 'w-44' : 'w-full'}`}>
      <button
        id={id}
        type="button"
        disabled={disabled}
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label="Select programming language"
        className={`w-full flex items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)]/90 text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-all disabled:opacity-60 cursor-pointer ${
          compact ? 'px-3 py-1.5 text-xs font-medium' : 'px-3.5 py-3 text-sm font-medium'
        }`}
      >
        <span className="flex items-center gap-2.5 min-w-0">
          <span
            style={{ backgroundColor: `${selected.color}22`, color: selected.color }}
            className={`inline-flex items-center justify-center rounded-md font-mono font-bold shrink-0 ${
              compact ? 'text-[10px] px-1.5 py-0.5' : 'text-xs w-8 h-7'
            }`}
          >
            {selected.badge}
          </span>
          <span className="truncate">{selected.name}</span>
          {!compact && (
            <span className="text-xs font-mono text-[var(--text-muted)] shrink-0">
              {selected.extension}
            </span>
          )}
        </span>
        <ChevronDown
          className={`w-4 h-4 text-[var(--text-muted)] shrink-0 transition-transform duration-200 ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.97 }}
            transition={{ duration: 0.16, ease: 'easeOut' }}
            className={`absolute z-50 mt-2 glass-card rounded-2xl p-2 ${
              compact ? 'right-0 w-56' : 'left-0 right-0'
            }`}
          >
            <div className="relative mb-2">
              <Search className="w-3.5 h-3.5 text-[var(--text-muted)] absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search language..."
                aria-label="Filter languages"
                className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-[var(--bg-primary)]/70 border border-[var(--border-subtle)] text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[#3B82F6]"
              />
            </div>

            <ul
              role="listbox"
              aria-label="Programming languages"
              className="max-h-60 overflow-y-auto space-y-0.5 pr-1"
            >
              {filtered.length === 0 ? (
                <li className="px-3 py-4 text-center text-xs text-[var(--text-muted)]">
                  No matching language
                </li>
              ) : (
                filtered.map((lang) => {
                  const active = lang.name === value;
                  return (
                    <li key={lang.name} role="option" aria-selected={active}>
                      <button
                        type="button"
                        onClick={() => {
                          onChange(lang.name);
                          setOpen(false);
                          setQuery('');
                        }}
                        className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl text-left text-sm transition-colors cursor-pointer ${
                          active
                            ? 'bg-blue-500/15 text-[var(--text-primary)] font-medium'
                            : 'text-[var(--text-secondary)] hover:bg-slate-500/12 hover:text-[var(--text-primary)]'
                        }`}
                      >
                        <span className="flex items-center gap-2.5 min-w-0">
                          <span
                            style={{ backgroundColor: `${lang.color}22`, color: lang.color }}
                            className="inline-flex items-center justify-center rounded-md font-mono font-bold text-[10px] w-7 h-6 shrink-0"
                          >
                            {lang.badge}
                          </span>
                          <span className="truncate">{lang.name}</span>
                          <span className="text-[11px] font-mono text-[var(--text-muted)]">
                            {lang.extension}
                          </span>
                        </span>
                        {active && <Check className="w-4 h-4 text-[#3B82F6] shrink-0" />}
                      </button>
                    </li>
                  );
                })
              )}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
