import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, Info, Loader2, Sparkles, Wand2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { apiRequest, ApiError } from '../lib/api';
import { EXAMPLE_PROMPTS } from '../lib/languages';
import { LanguageDropdown } from './LanguageDropdown';
import { CodeEditorPanel } from './CodeEditorPanel';
import { useAuth } from '../context/AuthContext';
import type { GenerateApiResponse, GeneratedCode, SupportedLanguage } from '../types';

interface CodeGeneratorWidgetProps {
  initialPrompt?: string;
  initialLanguage?: SupportedLanguage;
  initialGeneration?: GeneratedCode | null;
}

const LOADING_STEPS = [
  'Understanding your problem...',
  'Designing clean beginner-friendly logic...',
  'Writing syntax-accurate code...',
  'Adding explanation and sample output...',
];

export function CodeGeneratorWidget({
  initialPrompt = '',
  initialLanguage = 'Python',
  initialGeneration = null,
}: CodeGeneratorWidgetProps) {
  const { user, refreshUser } = useAuth();
  const [prompt, setPrompt] = useState(initialPrompt);
  const [language, setLanguage] = useState<SupportedLanguage>(initialLanguage);
  const [generation, setGeneration] = useState<GeneratedCode | null>(initialGeneration);
  const [clarification, setClarification] = useState<{
    language: SupportedLanguage;
    question: string;
  } | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const outputRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (initialPrompt) setPrompt(initialPrompt);
  }, [initialPrompt]);

  useEffect(() => {
    if (initialLanguage) setLanguage(initialLanguage);
  }, [initialLanguage]);

  useEffect(() => {
    if (initialGeneration) {
      setGeneration(initialGeneration);
      setPrompt(initialGeneration.prompt);
      setLanguage(initialGeneration.language);
      setClarification(null);
    }
  }, [initialGeneration]);

  useEffect(() => {
    if (!loading) {
      setLoadingStep(0);
      return;
    }
    const interval = setInterval(() => {
      setLoadingStep((prev) => (prev + 1) % LOADING_STEPS.length);
    }, 1400);
    return () => clearInterval(interval);
  }, [loading]);

  const runGenerate = async (targetPrompt: string, targetLanguage: SupportedLanguage) => {
    const trimmed = targetPrompt.trim();
    if (trimmed.length < 3) {
      setError('Please describe the program or coding problem you want to generate.');
      return;
    }

    setError(null);
    setClarification(null);
    setLoading(true);

    try {
      const response = await apiRequest<GenerateApiResponse>('/generate', {
        method: 'POST',
        body: JSON.stringify({ prompt: trimmed, language: targetLanguage }),
      });

      if (response.status === 'clarification') {
        setGeneration(null);
        setClarification({
          language: response.language,
          question: response.clarificationQuestion,
        });
      } else {
        setGeneration(response.generation);
        setLanguage(response.generation.language);
        if (user) {
          void refreshUser();
        }
      }

      setTimeout(() => {
        outputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }, 100);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Could not generate code right now. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void runGenerate(prompt, language);
  };

  const handleLanguageSwitch = (newLang: SupportedLanguage) => {
    setLanguage(newLang);
    const activePrompt = generation?.prompt || prompt;
    if (activePrompt.trim().length >= 3) {
      void runGenerate(activePrompt, newLang);
    }
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit} className="glass-card rounded-2xl p-5 sm:p-6 space-y-5">
        <div>
          <div className="flex items-center justify-between gap-2 mb-2">
            <label
              htmlFor="codeeasy-prompt"
              className="text-sm font-semibold text-[var(--text-primary)]"
            >
              What program do you want to build?
            </label>
            <span className="text-xs text-[var(--text-muted)] font-mono">
              {prompt.length}/2000
            </span>
          </div>
          <div className="glow-ring rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]/70 transition-all">
            <textarea
              id="codeeasy-prompt"
              rows={4}
              maxLength={2000}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Describe any program or coding problem..."
              className="w-full p-4 bg-transparent text-[var(--text-primary)] placeholder:text-[var(--text-muted)] text-sm sm:text-base resize-y min-h-[118px] focus:outline-none rounded-xl"
            />
          </div>
        </div>

        {/* Controls row */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
          <div className="sm:col-span-5 lg:col-span-4">
            <label
              htmlFor="codeeasy-language"
              className="block text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-1.5"
            >
              Target Language
            </label>
            <LanguageDropdown
              id="codeeasy-language"
              value={language}
              onChange={setLanguage}
              disabled={loading}
            />
          </div>

          <div className="sm:col-span-7 lg:col-span-8">
            <motion.button
              type="submit"
              disabled={loading}
              whileHover={{ scale: loading ? 1 : 1.01 }}
              whileTap={{ scale: loading ? 1 : 0.98 }}
              className="btn-primary w-full py-3 px-6 rounded-xl font-semibold text-sm sm:text-base inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Generating {language} Code...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Generate My Code</span>
                </>
              )}
            </motion.button>
          </div>
        </div>

        {/* Example prompt chips */}
        <div className="pt-1">
          <p className="text-xs text-[var(--text-muted)] mb-2 flex items-center gap-1.5">
            <Wand2 className="w-3.5 h-3.5 text-[#8B5CF6]" />
            Try an example (or type any problem of your own):
          </p>
          <div className="flex flex-wrap gap-2">
            {EXAMPLE_PROMPTS.map((example) => (
              <button
                key={example}
                type="button"
                disabled={loading}
                onClick={() => setPrompt(example)}
                className="text-xs px-3 py-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-secondary)]/60 text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[#3B82F6]/50 hover:bg-blue-500/10 transition-colors cursor-pointer disabled:opacity-50"
              >
                {example}
              </button>
            ))}
          </div>
        </div>

        {/* Guest info hint */}
        {!user && (
          <div className="flex items-start gap-2 rounded-xl bg-blue-500/8 border border-blue-500/20 px-3.5 py-2.5 text-xs text-[var(--text-secondary)]">
            <Info className="w-4 h-4 text-[#3B82F6] shrink-0 mt-0.5" />
            <span>
              Generating as a guest.{' '}
              <Link to="/register" className="text-[#3B82F6] font-semibold hover:underline">
                Create a free account
              </Link>{' '}
              to automatically save your code history and reopen programs anytime.
            </span>
          </div>
        )}
      </form>

      {/* Error banner */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            role="alert"
            className="flex items-start gap-3 rounded-2xl border border-red-500/35 bg-red-500/10 p-4 text-sm text-red-400"
          >
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">Generation Failed</p>
              <p className="text-xs sm:text-sm text-red-300/90 mt-0.5">{error}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Output area */}
      <div ref={outputRef} aria-live="polite">
        <AnimatePresence mode="wait">
          {loading ? (
            <motion.div
              key="loading-skeleton"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              className="glass-card rounded-2xl p-6 space-y-4"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#3B82F6]/30 to-[#8B5CF6]/30 flex items-center justify-center">
                    <Loader2 className="w-4 h-4 text-[#3B82F6] animate-spin" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-[var(--text-primary)]">
                      {LOADING_STEPS[loadingStep]}
                    </p>
                    <p className="text-xs text-[var(--text-muted)]">
                      Targeting {language} with beginner-friendly structure
                    </p>
                  </div>
                </div>
              </div>
              <div className="space-y-2.5 pt-2">
                {['w-3/5', 'w-4/5', 'w-2/3', 'w-11/12', 'w-1/2', 'w-3/4'].map((w, idx) => (
                  <motion.div
                    key={idx}
                    animate={{ opacity: [0.35, 0.7, 0.35] }}
                    transition={{
                      duration: 1.4,
                      repeat: Infinity,
                      delay: idx * 0.12,
                    }}
                    className={`h-3.5 ${w} rounded-md bg-slate-500/25`}
                  />
                ))}
              </div>
            </motion.div>
          ) : (
            <CodeEditorPanel
              key="output-panel"
              generation={generation}
              clarification={clarification}
              loading={loading}
              onRegenerate={() =>
                void runGenerate(generation?.prompt || prompt, generation?.language || language)
              }
              onLanguageSwitch={handleLanguageSwitch}
            />
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
