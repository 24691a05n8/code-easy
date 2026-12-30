import { Navigate, useLocation } from 'react-router-dom';
import { Loader2, ShieldAlert } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

export function ProtectedRoute({
  children,
  requireAdmin = false,
}: {
  children: ReactNode;
  requireAdmin?: boolean;
}) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3 text-[var(--text-muted)]">
        <Loader2 className="w-7 h-7 animate-spin text-[#3B82F6]" />
        <p className="text-sm">Checking your session...</p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  if (requireAdmin && user.role !== 'admin') {
    return (
      <div className="max-w-lg mx-auto px-6 py-24 text-center">
        <div className="glass-card rounded-2xl p-8">
          <div className="mx-auto mb-4 w-14 h-14 rounded-2xl bg-red-500/15 text-red-400 flex items-center justify-center">
            <ShieldAlert className="w-7 h-7" />
          </div>
          <h1 className="text-xl font-bold mb-2">Admin Access Required</h1>
          <p className="text-sm text-[var(--text-muted)] mb-6">
            This area is restricted to authorized CodeEasy administrators.
          </p>
          <Link
            to="/"
            className="btn-primary inline-flex items-center justify-center px-5 py-2.5 rounded-xl text-sm font-medium"
          >
            Back to Home
          </Link>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
