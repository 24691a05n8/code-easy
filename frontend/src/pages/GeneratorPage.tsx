import { useLocation, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Terminal } from 'lucide-react';
import { CodeGeneratorWidget } from '../components/CodeGeneratorWidget';
import { LANGUAGES } from '../lib/languages';
import type { GeneratedCode, SupportedLanguage } from '../types';

export function GeneratorPage() {
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const state = (location.state ?? {}) as { reopened?: GeneratedCode; prompt?: string };

  const rawLang = searchParams.get('lang');
  const matchedLang = LANGUAGES.find(
    (l) => l.name.toLowerCase() === rawLang?.trim().toLowerCase()
  )?.name;

  const initialLanguage: SupportedLanguage =
    state.reopened?.language ?? matchedLang ?? 'Python';

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="mb-8"
      >
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[var(--border-subtle)] bg-blue-500/10 text-xs font-medium text-[#3B82F6] mb-3">
          <Terminal className="w-3.5 h-3.5" />
          Interactive AI Code Studio
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[var(--text-primary)]">
          Code <span className="gradient-text">Generator</span>
        </h1>
        <p className="text-sm sm:text-base text-[var(--text-muted)] mt-2 max-w-2xl">
          Describe any problem, algorithm, or custom coding task. Switch target languages directly
          from the output panel without re-entering your prompt.
        </p>
      </motion.div>

      <CodeGeneratorWidget
        initialPrompt={state.prompt ?? state.reopened?.prompt ?? ''}
        initialLanguage={initialLanguage}
        initialGeneration={state.reopened ?? null}
      />
    </div>
  );
}
