import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowRight, Code2 } from 'lucide-react';
import { LANGUAGES } from '../lib/languages';

export function LanguagesPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center max-w-2xl mx-auto mb-12"
      >
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[var(--border-subtle)] bg-purple-500/10 text-xs font-medium text-[#8B5CF6] mb-3">
          <Code2 className="w-3.5 h-3.5" />
          Multi-Language Support
        </div>
        <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[var(--text-primary)]">
          Supported <span className="gradient-text">Languages</span>
        </h1>
        <p className="text-sm sm:text-base text-[var(--text-secondary)] mt-3">
          Generate simple, readable, idiomatic code across 14 programming and query languages —
          complete with syntax highlighting and accurate file downloads.
        </p>
      </motion.div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {LANGUAGES.map((lang, idx) => (
          <motion.div
            key={lang.name}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.35, delay: (idx % 6) * 0.04 }}
            whileHover={{ y: -4 }}
            className="glass-card rounded-2xl p-6 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between gap-3 mb-4">
                <span
                  style={{ backgroundColor: `${lang.color}22`, color: lang.color }}
                  className="px-3 py-1.5 rounded-xl font-mono text-sm font-bold"
                >
                  {lang.badge}
                </span>
                <span className="font-mono text-xs px-2.5 py-1 rounded-md border border-[var(--border-subtle)] text-[var(--text-muted)]">
                  {lang.extension}
                </span>
              </div>
              <h2 className="text-xl font-bold text-[var(--text-primary)]">{lang.name}</h2>
              <p className="text-xs font-medium text-[#3B82F6] mt-1">{lang.paradigm}</p>
              <p className="text-sm text-[var(--text-secondary)] mt-3 leading-relaxed">
                {lang.bestFor}
              </p>
            </div>

            <Link
              to={`/generator?lang=${encodeURIComponent(lang.name)}`}
              className="mt-6 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]/60 text-sm font-semibold text-[var(--text-primary)] hover:border-[#3B82F6]/60 hover:bg-blue-500/10 transition-colors"
            >
              Generate {lang.name} Code
              <ArrowRight className="w-4 h-4" />
            </Link>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
