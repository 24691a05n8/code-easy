import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import CodeMirror from '@uiw/react-codemirror';
import {
  Check,
  Copy,
  Download,
  HelpCircle,
  RefreshCw,
  Terminal,
  BookOpen,
  ArrowRightLeft,
} from 'lucide-react';
import { getCodeMirrorExtension, LANGUAGE_MAP, slugifyFilename } from '../lib/languages';
import { useTheme } from '../context/ThemeContext';
import { LanguageDropdown } from './LanguageDropdown';
import type { GeneratedCode, SupportedLanguage } from '../types';

interface CodeEditorPanelProps {
  generation: GeneratedCode | null;
  clarification: { language: SupportedLanguage; question: string } | null;
  loading: boolean;
  onRegenerate: () => void;
  onLanguageSwitch: (newLang: SupportedLanguage) => void;
}

export function CodeEditorPanel({
  generation,
  clarification,
  loading,
  onRegenerate,
  onLanguageSwitch,
}: CodeEditorPanelProps) {
  const { theme } = useTheme();
  const [copied, setCopied] = useState(false);

  const extensions = useMemo(
    () => (generation ? getCodeMirrorExtension(generation.language) : []),
    [generation]
  );

  const handleCopy = async () => {
    if (!generation) return;
    try {
      await navigator.clipboard.writeText(generation.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = generation.code;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleDownload = () => {
    if (!generation) return;
    const filename = generation.filename || slugifyFilename(generation.title, generation.language);
    const blob = new Blob([generation.code], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    URL.revokeObjectURL(url);
  };

  if (clarification) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card rounded-2xl p-6 border-amber-500/35"
      >
        <div className="flex items-start gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-amber-500/15 text-amber-400 flex items-center justify-center shrink-0">
            <HelpCircle className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-[var(--text-primary)] mb-1">
              Quick Clarification Needed
            </h3>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
              {clarification.question}
            </p>
            <p className="text-xs text-[var(--text-muted)] mt-3">
              Update your description above and click{' '}
              <span className="font-semibold text-[var(--text-primary)]">Generate My Code</span>{' '}
              to generate your {clarification.language} program.
            </p>
          </div>
        </div>
      </motion.div>
    );
  }

  if (!generation) return null;

  const langMeta = LANGUAGE_MAP[generation.language];

  return (
    <motion.div
      key={`${generation.language}-${generation.createdAt}`}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      className="glass-card rounded-2xl overflow-hidden"
    >
      {/* Top Editor Header */}
      <div className="px-4 sm:px-5 py-3.5 border-b border-[var(--border-subtle)] bg-[var(--bg-secondary)]/60 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="hidden sm:flex items-center gap-1.5 shrink-0" aria-hidden="true">
            <span className="w-3 h-3 rounded-full bg-red-400/80" />
            <span className="w-3 h-3 rounded-full bg-amber-400/80" />
            <span className="w-3 h-3 rounded-full bg-emerald-400/80" />
          </div>
          <div className="min-w-0">
            <h3 className="text-sm sm:text-base font-bold text-[var(--text-primary)] truncate">
              {generation.title}
            </h3>
            <div className="flex flex-wrap items-center gap-2 mt-0.5 text-xs">
              <span
                style={{ backgroundColor: `${langMeta.color}22`, color: langMeta.color }}
                className="inline-flex items-center px-2 py-0.5 rounded-md font-mono font-semibold"
              >
                {generation.language} ({generation.fileExtension || langMeta.extension})
              </span>
              {generation.category && (
                <span className="px-2 py-0.5 rounded-md bg-slate-500/12 text-[var(--text-muted)]">
                  {generation.category}
                </span>
              )}
              {generation.savedToHistory && (
                <span className="text-emerald-500 font-medium">Saved to history</span>
              )}
            </div>
          </div>
        </div>

        {/* Action controls */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5">
            <ArrowRightLeft className="w-3.5 h-3.5 text-[var(--text-muted)] hidden sm:block" />
            <LanguageDropdown
              value={generation.language}
              onChange={(lang) => {
                if (lang !== generation.language) onLanguageSwitch(lang);
              }}
              disabled={loading}
              compact
            />
          </div>

          <button
            type="button"
            onClick={onRegenerate}
            disabled={loading}
            title="Regenerate code"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border border-[var(--border-subtle)] bg-[var(--bg-secondary)]/80 text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors disabled:opacity-60 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">Regenerate</span>
          </button>

          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border border-[var(--border-subtle)] bg-[var(--bg-secondary)]/80 text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-500" />
                <span className="text-emerald-500">Copied!</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-blue-500/15 text-[#3B82F6] hover:bg-blue-500/25 transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download</span>
          </button>
        </div>
      </div>

      {/* CodeMirror Editor Body */}
      <div className="bg-[#0B1020]/5 dark:bg-[#070B16]/85 overflow-x-auto">
        <CodeMirror
          value={generation.code}
          extensions={extensions}
          theme={theme === 'dark' ? 'dark' : 'light'}
          editable={false}
          basicSetup={{
            lineNumbers: true,
            foldGutter: false,
            highlightActiveLine: false,
            highlightActiveLineGutter: false,
          }}
          maxHeight="520px"
          className="text-sm"
        />
      </div>

      {/* Explanation & Sample Input/Output */}
      {(generation.explanation || generation.sampleInput || generation.sampleOutput) && (
        <div className="p-4 sm:p-5 border-t border-[var(--border-subtle)] grid grid-cols-1 lg:grid-cols-12 gap-4 bg-[var(--bg-secondary)]/40">
          {generation.explanation && (
            <div
              className={
                generation.sampleInput || generation.sampleOutput
                  ? 'lg:col-span-6'
                  : 'lg:col-span-12'
              }
            >
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#3B82F6] mb-2">
                <BookOpen className="w-3.5 h-3.5" />
                How It Works
              </div>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                {generation.explanation}
              </p>
            </div>
          )}

          {(generation.sampleInput || generation.sampleOutput) && (
            <div
              className={`grid grid-cols-1 sm:grid-cols-2 gap-3 ${
                generation.explanation ? 'lg:col-span-6' : 'lg:col-span-12'
              }`}
            >
              {generation.sampleInput && (
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]/60 p-3">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-1.5">
                    <Terminal className="w-3 h-3" />
                    Sample Input
                  </div>
                  <pre className="font-mono text-xs text-[var(--text-primary)] whitespace-pre-wrap break-words m-0">
                    {generation.sampleInput}
                  </pre>
                </div>
              )}
              {generation.sampleOutput && (
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]/60 p-3">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-emerald-500 mb-1.5">
                    <Terminal className="w-3 h-3" />
                    Sample Output
                  </div>
                  <pre className="font-mono text-xs text-[var(--text-primary)] whitespace-pre-wrap break-words m-0">
                    {generation.sampleOutput}
                  </pre>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </motion.div>
  );
}
