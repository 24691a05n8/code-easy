import { Link } from 'react-router-dom';
import { Logo } from './Logo';
import { ShieldCheck, Sparkles, Terminal } from 'lucide-react';

export function Footer() {
  return (
    <footer className="border-t border-[var(--border-subtle)] bg-[var(--bg-secondary)]/50 mt-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2 space-y-3">
            <Logo size="md" />
            <p className="text-sm text-[var(--text-muted)] max-w-md leading-relaxed">
              One Idea. Any Language. Simple Code. Transform any programming problem into clean,
              readable, beginner-friendly code across 14 popular programming languages.
            </p>
            <div className="flex flex-wrap gap-3 pt-2 text-xs text-[var(--text-muted)]">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-[var(--border-subtle)]">
                <Sparkles className="w-3.5 h-3.5 text-[#3B82F6]" />
                AI-Powered
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-[var(--border-subtle)]">
                <Terminal className="w-3.5 h-3.5 text-[#8B5CF6]" />
                14 Languages
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-[var(--border-subtle)]">
                <ShieldCheck className="w-3.5 h-3.5 text-[#22C55E]" />
                Privacy First
              </span>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-[var(--text-primary)] mb-3">Platform</h3>
            <ul className="space-y-2 text-sm text-[var(--text-muted)]">
              <li>
                <Link to="/" className="hover:text-[var(--text-primary)] transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/generator" className="hover:text-[var(--text-primary)] transition-colors">
                  Code Generator
                </Link>
              </li>
              <li>
                <Link to="/languages" className="hover:text-[var(--text-primary)] transition-colors">
                  Supported Languages
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-[var(--text-primary)] transition-colors">
                  About CodeEasy
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-[var(--text-primary)] mb-3">Account & Legal</h3>
            <ul className="space-y-2 text-sm text-[var(--text-muted)]">
              <li>
                <Link to="/login" className="hover:text-[var(--text-primary)] transition-colors">
                  Login
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-[var(--text-primary)] transition-colors">
                  Create Account
                </Link>
              </li>
              <li>
                <Link to="/profile" className="hover:text-[var(--text-primary)] transition-colors">
                  History & Profile
                </Link>
              </li>
              <li>
                <Link to="/privacy" className="hover:text-[var(--text-primary)] transition-colors">
                  Privacy Policy
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-[var(--border-subtle)] flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
          <p>© {new Date().getFullYear()} CodeEasy. Built for clarity, speed, and learning.</p>
          <p>Always review generated code before running it in production.</p>
        </div>
      </div>
    </footer>
  );
}
