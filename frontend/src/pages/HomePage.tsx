import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Code2,
  Download,
  History,
  Languages,
  Lock,
  Sparkles,
  Zap,
} from 'lucide-react';
import { CodeGeneratorWidget } from '../components/CodeGeneratorWidget';
import { LANGUAGES } from '../lib/languages';

const FEATURES = [
  {
    icon: Zap,
    title: 'Instant Clean Code',
    description:
      'Skip boilerplate and cryptic one-liners. Get short, well-structured, beginner-friendly solutions tailored to your problem.',
    accent: 'text-[#3B82F6] bg-blue-500/12',
  },
  {
    icon: Languages,
    title: '14 Languages, One Prompt',
    description:
      'Switch between Python, Java, C, C++, JavaScript, TypeScript, Go, Rust, SQL, and more without retyping your idea.',
    accent: 'text-[#8B5CF6] bg-purple-500/12',
  },
  {
    icon: Download,
    title: 'Copy & Download Ready',
    description:
      'Every output includes syntax highlighting, one-click copy, and direct downloads with the exact right file extension.',
    accent: 'text-[#22C55E] bg-emerald-500/12',
  },
  {
    icon: History,
    title: 'Private History Vault',
    description:
      'Sign in to automatically store your generated programs, search past solutions, reopen them, or delete them anytime.',
    accent: 'text-sky-400 bg-sky-500/12',
  },
  {
    icon: Code2,
    title: 'Clear Explanations',
    description:
      'Understand how the code actually works with concise step-by-step explanations and sample input/output.',
    accent: 'text-amber-400 bg-amber-500/12',
  },
  {
    icon: Lock,
    title: 'Secure by Design',
    description:
      'AI keys stay strictly on the server. Passwords are hashed with bcrypt, and sessions use secure HTTP-only cookies.',
    accent: 'text-rose-400 bg-rose-500/12',
  },
];

const STEPS = [
  {
    num: '01',
    title: 'Describe Any Idea',
    text: 'Type any programming task, algorithm, data structure, pattern, or custom requirement in plain English.',
  },
  {
    num: '02',
    title: 'Choose Your Language',
    text: 'Pick from 14 languages dynamically. Convert the exact same problem into another language in one click.',
  },
  {
    num: '03',
    title: 'Learn, Copy & Ship',
    text: 'Inspect syntax-highlighted code, read the short explanation, verify sample I/O, copy or download instantly.',
  },
];

export function HomePage() {
  return (
    <div className="space-y-24 pb-12">
      {/* Hero + Main Generator */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 sm:pt-16 lg:pt-20">
        <div className="text-center max-w-3xl mx-auto mb-10">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-[var(--border-strong)] bg-blue-500/10 text-xs sm:text-sm font-medium text-[#3B82F6] mb-6"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>One Idea. Any Language. Simple Code.</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.08 }}
            className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.1] text-[var(--text-primary)]"
          >
            Your Idea. Any Language.{' '}
            <span className="gradient-text">Instant Code.</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.16 }}
            className="mt-5 text-base sm:text-lg text-[var(--text-secondary)] max-w-2xl mx-auto leading-relaxed"
          >
            Turn your programming ideas into clean, simple and understandable code in seconds.
          </motion.p>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.24 }}
        >
          <CodeGeneratorWidget />
        </motion.div>
      </section>

      {/* Supported languages strip */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.5 }}
          className="glass-card rounded-2xl p-6 sm:p-8"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-[var(--text-primary)]">
                14 Languages Supported Out of the Box
              </h2>
              <p className="text-sm text-[var(--text-muted)] mt-1">
                Click any language to launch the generator pre-configured for it.
              </p>
            </div>
            <Link
              to="/languages"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#3B82F6] hover:text-[#60A5FA] shrink-0"
            >
              Explore all languages
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2.5">
            {LANGUAGES.map((lang) => (
              <Link
                key={lang.name}
                to={`/generator?lang=${encodeURIComponent(lang.name)}`}
                className="group flex items-center gap-2 p-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]/50 hover:border-[#3B82F6]/50 hover:-translate-y-0.5 transition-all"
              >
                <span
                  style={{ backgroundColor: `${lang.color}22`, color: lang.color }}
                  className="w-7 h-7 rounded-lg font-mono text-[10px] font-bold flex items-center justify-center shrink-0"
                >
                  {lang.badge}
                </span>
                <span className="text-xs font-semibold text-[var(--text-primary)] truncate">
                  {lang.name}
                </span>
              </Link>
            ))}
          </div>
        </motion.div>
      </section>

      {/* Features Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          className="text-center max-w-2xl mx-auto mb-12"
        >
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[var(--text-primary)]">
            Built for Beginners. Loved by Developers.
          </h2>
          <p className="text-sm sm:text-base text-[var(--text-muted)] mt-3">
            Everything you need to generate, understand, translate, and save clean code across
            every major language.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {FEATURES.map((feature, idx) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.45, delay: idx * 0.06 }}
              whileHover={{ y: -4 }}
              className="glass-card rounded-2xl p-6 transition-shadow"
            >
              <div
                className={`w-11 h-11 rounded-xl flex items-center justify-center mb-4 ${feature.accent}`}
              >
                <feature.icon className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-[var(--text-primary)] mb-2">
                {feature.title}
              </h3>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                {feature.description}
              </p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {STEPS.map((step, idx) => (
            <motion.div
              key={step.num}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.45, delay: idx * 0.08 }}
              className="relative glass-card rounded-2xl p-6"
            >
              <span className="font-mono text-3xl font-extrabold gradient-text opacity-85">
                {step.num}
              </span>
              <h3 className="text-lg font-bold text-[var(--text-primary)] mt-3 mb-2">
                {step.title}
              </h3>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{step.text}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.35 }}
          className="rounded-3xl p-8 sm:p-12 text-center bg-gradient-to-br from-[#3B82F6]/20 via-[#8B5CF6]/15 to-transparent border border-[var(--border-strong)]"
        >
          <h2 className="text-2xl sm:text-4xl font-extrabold text-[var(--text-primary)]">
            Save every snippet in your personal vault
          </h2>
          <p className="text-sm sm:text-base text-[var(--text-secondary)] mt-3 max-w-xl mx-auto">
            Create a free CodeEasy account to track your history, reopen past programs, and switch
            languages anytime.
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/register"
              className="btn-primary px-6 py-3 rounded-xl font-semibold text-sm inline-flex items-center gap-2"
            >
              Create Free Account
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/generator"
              className="px-6 py-3 rounded-xl font-semibold text-sm border border-[var(--border-subtle)] bg-[var(--bg-secondary)]/80 text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors"
            >
              Open Code Generator
            </Link>
          </div>
        </motion.div>
      </section>
    </div>
  );
}
