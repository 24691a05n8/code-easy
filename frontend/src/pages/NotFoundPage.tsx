import { Link } from 'react-router-dom';
import { ArrowLeft, Terminal } from 'lucide-react';

export function NotFoundPage() {
  return (
    <div className="min-h-[65vh] flex items-center justify-center px-4 py-16">
      <div className="glass-card rounded-2xl p-10 text-center max-w-md w-full">
        <div className="mx-auto w-14 h-14 rounded-2xl bg-blue-500/15 text-[#3B82F6] flex items-center justify-center mb-4">
          <Terminal className="w-7 h-7" />
        </div>
        <p className="font-mono text-sm font-bold text-[#8B5CF6] mb-1">404</p>
        <h1 className="text-2xl font-extrabold text-[var(--text-primary)]">Page not found</h1>
        <p className="text-sm text-[var(--text-muted)] mt-2 mb-6">
          The page you're looking for doesn't exist or has moved.
        </p>
        <Link
          to="/"
          className="btn-primary inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Home
        </Link>
      </div>
    </div>
  );
}
