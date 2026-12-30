import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Cpu, ShieldCheck, Sparkles } from 'lucide-react';

const PILLARS = [
  {
    icon: BookOpen,
    title: 'Simplicity First',
    text: 'Every prompt is tuned to act like a patient programming tutor — producing readable variable names, straightforward logic, and minimal clutter.',
  },
  {
    icon: Cpu,
    title: 'True Multi-Language AI',
    text: 'Programs are generated dynamically by a live server-side AI engine and verified against the language you selected — never restricted to static templates.',
  },
  {
    icon: ShieldCheck,
    title: 'Security & Privacy',
    text: 'API credentials never leave the server. User passwords are salted and hashed with bcrypt, cookies are HTTP-only, and personal histories stay strictly isolated.',
  },
];

const FAQS = [
  {
    q: 'Can I enter any programming problem?',
    a: 'Yes. Example prompts are just quick suggestions. You can enter basic exercises, math problems, sorting/searching algorithms, patterns, data structures, SQL queries, or custom requirements.',
  },
  {
    q: 'What if I want the same program in a different language?',
    a: 'Use the language switcher directly in the top bar of the code output panel. CodeEasy regenerates the exact same problem in the new language without making you retype anything.',
  },
  {
    q: 'Do I need an account to generate code?',
    a: 'No — guests can generate code immediately. Creating a free account lets you automatically save your generation history, search past programs, and reopen them anytime.',
  },
  {
    q: 'How do I delete my history or account?',
    a: 'Inside Profile & History you can delete individual snippets, clear your entire history, or permanently delete your account along with all stored records.',
  },
];

export function AboutPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-16">
      <motion.section
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center max-w-3xl mx-auto"
      >
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[var(--border-subtle)] bg-blue-500/10 text-xs font-medium text-[#3B82F6] mb-4">
          <Sparkles className="w-3.5 h-3.5" />
          About CodeEasy
        </div>
        <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[var(--text-primary)]">
          Making Code <span className="gradient-text">Clear for Everyone</span>
        </h1>
        <p className="text-base sm:text-lg text-[var(--text-secondary)] mt-4 leading-relaxed">
          CodeEasy helps students, beginners, and busy developers turn programming ideas into
          clean, understandable code across 14 languages — without fighting confusing boilerplate.
        </p>
      </motion.section>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {PILLARS.map((pillar, idx) => (
          <motion.div
            key={pillar.title}
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ delay: idx * 0.07 }}
            className="glass-card rounded-2xl p-6"
          >
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#3B82F6]/20 to-[#8B5CF6]/20 text-[#3B82F6] flex items-center justify-center mb-4">
              <pillar.icon className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-bold text-[var(--text-primary)] mb-2">{pillar.title}</h2>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{pillar.text}</p>
          </motion.div>
        ))}
      </section>

      <section className="glass-card rounded-2xl p-6 sm:p-8 space-y-6">
        <h2 className="text-2xl font-bold text-[var(--text-primary)]">Frequently Asked Questions</h2>
        <div className="divide-y divide-[var(--border-subtle)]">
          {FAQS.map((item) => (
            <div key={item.q} className="py-4 first:pt-0 last:pb-0">
              <h3 className="text-base font-semibold text-[var(--text-primary)]">{item.q}</h3>
              <p className="text-sm text-[var(--text-secondary)] mt-1.5 leading-relaxed">
                {item.a}
              </p>
            </div>
          ))}
        </div>
      </section>

      <div className="text-center">
        <Link
          to="/generator"
          className="btn-primary inline-flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-sm"
        >
          Start Generating Code
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}
