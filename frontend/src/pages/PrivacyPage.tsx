import { motion } from 'framer-motion';
import { ShieldCheck } from 'lucide-react';

export function PrivacyPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card rounded-2xl p-6 sm:p-10 space-y-6"
      >
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-emerald-500/15 text-emerald-500 flex items-center justify-center">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[var(--text-primary)]">
              Privacy Policy
            </h1>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">Last updated: December 2026</p>
          </div>
        </div>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-[var(--text-primary)]">1. Information We Collect</h2>
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
            CodeEasy collects only the minimum information required to operate your account: your
            full name, email address, a salted bcrypt hash of your password, account timestamps
            (registration and last login), and the prompts and generated code you create while
            signed in.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-[var(--text-primary)]">2. How We Protect Your Data</h2>
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
            Passwords are never stored or transmitted in plain text and are never accessible to
            administrators. Sessions use signed HTTP-only cookies with strict server-side
            authorization. AI provider API keys reside exclusively on the backend server.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-[var(--text-primary)]">3. Private Generation History</h2>
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
            Your saved code generation history is strictly scoped to your account. Other users
            cannot view, modify, or delete your records. Administrators can view aggregate usage
            statistics and account metadata, never your readable password.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-[var(--text-primary)]">4. Your Control & Account Deletion</h2>
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
            You may update your name, change your password, delete individual history items, clear
            your entire history, or permanently delete your account (including all saved programs)
            directly from your Profile page at any time.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-[var(--text-primary)]">5. Third-Party AI Processing</h2>
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
            When you submit a coding prompt, the prompt text and selected language are sent to the
            server-configured AI provider to generate your code. Avoid entering confidential
            credentials, private keys, or sensitive personal information in prompts.
          </p>
        </section>
      </motion.div>
    </div>
  );
}
