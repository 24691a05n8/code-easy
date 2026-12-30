import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Clock,
  Code2,
  ExternalLink,
  History,
  Loader2,
  Lock,
  Search,
  Settings,
  Trash2,
  User as UserIcon,
} from 'lucide-react';
import { apiRequest, ApiError } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { LANGUAGES, LANGUAGE_MAP, getExtensionForLanguage, slugifyFilename } from '../lib/languages';
import { Modal } from '../components/Modal';
import { PasswordStrengthMeter } from '../components/PasswordStrengthMeter';
import type { GeneratedCode, HistoryItem, Pagination, User } from '../types';

type Tab = 'history' | 'settings' | 'security';

function formatDate(iso: string | null): string {
  if (!iso) return 'Never';
  return new Date(iso).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function ProfilePage() {
  const { user, setUser, logout } = useAuth();
  const navigate = useNavigate();

  const [tab, setTab] = useState<Tab>('history');
  const [profileStats, setProfileStats] = useState<{
    totalGenerations: number;
    topLanguages: Array<{ language: string; count: number }>;
  }>({ totalGenerations: user?.totalGenerations ?? 0, topLanguages: [] });

  // History state
  const [historyItems, setHistoryItems] = useState<HistoryItem[]>([]);
  const [pagination, setPagination] = useState<Pagination>({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });
  const [historyLoading, setHistoryLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [langFilter, setLangFilter] = useState('All');
  const [clearModalOpen, setClearModalOpen] = useState(false);

  // Settings state
  const [fullName, setFullName] = useState(user?.fullName ?? '');
  const [settingsMsg, setSettingsMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [settingsLoading, setSettingsLoading] = useState(false);

  // Security state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [securityMsg, setSecurityMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [securityLoading, setSecurityLoading] = useState(false);

  // Account deletion modal
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deletePassword, setDeletePassword] = useState('');
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const loadProfile = useCallback(async () => {
    try {
      const data = await apiRequest<{
        user: User;
        stats: { totalGenerations: number; topLanguages: Array<{ language: string; count: number }> };
      }>('/users/profile');
      setUser(data.user);
      setFullName(data.user.fullName);
      setProfileStats(data.stats);
    } catch {
      // Handled gracefully by auth context
    }
  }, [setUser]);

  const loadHistory = useCallback(
    async (page = 1) => {
      setHistoryLoading(true);
      try {
        const params = new URLSearchParams({
          page: String(page),
          limit: '10',
        });
        if (search.trim()) params.set('search', search.trim());
        if (langFilter !== 'All') params.set('language', langFilter);
        const data = await apiRequest<{ items: HistoryItem[]; pagination: Pagination }>(
          `/users/history?${params.toString()}`
        );
        setHistoryItems(data.items);
        setPagination(data.pagination);
      } catch {
        setHistoryItems([]);
      } finally {
        setHistoryLoading(false);
      }
    },
    [search, langFilter]
  );

  useEffect(() => {
    void loadProfile();
  }, [loadProfile]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadHistory(1);
    }, 220);
    return () => clearTimeout(timer);
  }, [loadHistory]);

  const handleReopen = (item: HistoryItem) => {
    const reopened: GeneratedCode = {
      id: item.id,
      prompt: item.prompt,
      title: item.title,
      language: item.language,
      fileExtension: getExtensionForLanguage(item.language),
      filename: slugifyFilename(item.title, item.language),
      category: item.category,
      code: item.code,
      explanation: item.explanation,
      sampleInput: item.sampleInput,
      sampleOutput: item.sampleOutput,
      savedToHistory: true,
      createdAt: item.createdAt,
    };
    navigate('/generator', { state: { reopened } });
  };

  const handleDeleteItem = async (id: string) => {
    try {
      await apiRequest(`/users/history/${id}`, { method: 'DELETE' });
      void loadHistory(pagination.page);
      void loadProfile();
    } catch {
      // Ignore quietly if already removed
    }
  };

  const handleClearAll = async () => {
    try {
      await apiRequest('/users/history', { method: 'DELETE' });
      setClearModalOpen(false);
      void loadHistory(1);
      void loadProfile();
    } catch {
      setClearModalOpen(false);
    }
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSettingsMsg(null);
    setSettingsLoading(true);
    try {
      const res = await apiRequest<{ message: string; user: User }>('/users/profile', {
        method: 'PATCH',
        body: JSON.stringify({ fullName: fullName.trim() }),
      });
      setUser(res.user);
      setSettingsMsg({ type: 'ok', text: res.message });
    } catch (err) {
      setSettingsMsg({
        type: 'err',
        text: err instanceof ApiError ? err.message : 'Failed to update profile.',
      });
    } finally {
      setSettingsLoading(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setSecurityMsg(null);
    if (newPassword !== confirmPassword) {
      setSecurityMsg({ type: 'err', text: 'New passwords do not match.' });
      return;
    }
    setSecurityLoading(true);
    try {
      const res = await apiRequest<{ message: string }>('/users/change-password', {
        method: 'POST',
        body: JSON.stringify({ currentPassword, newPassword, confirmPassword }),
      });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setSecurityMsg({ type: 'ok', text: res.message });
    } catch (err) {
      setSecurityMsg({
        type: 'err',
        text: err instanceof ApiError ? err.message : 'Failed to change password.',
      });
    } finally {
      setSecurityLoading(false);
    }
  };

  const handleDeleteAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    setDeleteError(null);
    if (!deletePassword) {
      setDeleteError('Please enter your password to confirm.');
      return;
    }
    setDeleteLoading(true);
    try {
      await apiRequest('/users/account', {
        method: 'DELETE',
        body: JSON.stringify({ password: deletePassword }),
      });
      setDeleteModalOpen(false);
      await logout();
      navigate('/');
    } catch (err) {
      setDeleteError(err instanceof ApiError ? err.message : 'Unable to delete account.');
    } finally {
      setDeleteLoading(false);
    }
  };

  if (!user) return null;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header summary */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card rounded-2xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6"
      >
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#3B82F6] to-[#8B5CF6] text-white text-2xl font-extrabold flex items-center justify-center shrink-0 shadow-lg shadow-blue-500/25">
            {user.fullName.charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-2xl font-extrabold text-[var(--text-primary)] truncate">
                {user.fullName}
              </h1>
              {user.role === 'admin' && (
                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-purple-500/15 text-purple-400">
                  Admin
                </span>
              )}
            </div>
            <p className="text-sm text-[var(--text-muted)] truncate">{user.email}</p>
            <div className="flex flex-wrap gap-4 mt-2 text-xs text-[var(--text-muted)]">
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" />
                Joined {formatDate(user.createdAt)}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" />
                Last login {formatDate(user.lastLoginAt)}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-6 shrink-0">
          <div className="text-center px-5 py-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]/50">
            <p className="text-2xl font-extrabold gradient-text">
              {profileStats.totalGenerations}
            </p>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">Programs Generated</p>
          </div>
          <Link
            to="/generator"
            className="btn-primary px-5 py-3 rounded-xl text-sm font-semibold inline-flex items-center gap-2"
          >
            <Code2 className="w-4 h-4" />
            New Code
          </Link>
        </div>
      </motion.div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[var(--border-subtle)] pb-2">
        {[
          { id: 'history' as const, label: 'Generation History', icon: History },
          { id: 'settings' as const, label: 'Profile Settings', icon: Settings },
          { id: 'security' as const, label: 'Security & Account', icon: Lock },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
              tab === item.id
                ? 'bg-blue-500/15 text-[#3B82F6]'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-slate-500/10'
            }`}
          >
            <item.icon className="w-4 h-4" />
            {item.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {tab === 'history' && (
        <div className="space-y-5">
          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
            <div className="flex flex-col sm:flex-row gap-3 flex-1">
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search saved programs..."
                  aria-label="Search generation history"
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)]/80 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[#3B82F6]"
                />
              </div>

              <select
                value={langFilter}
                onChange={(e) => setLangFilter(e.target.value)}
                aria-label="Filter history by language"
                className="px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)]/80 text-sm text-[var(--text-primary)] focus:outline-none focus:border-[#3B82F6]"
              >
                <option value="All">All Languages</option>
                {LANGUAGES.map((l) => (
                  <option key={l.name} value={l.name}>
                    {l.name}
                  </option>
                ))}
              </select>
            </div>

            {pagination.total > 0 && (
              <button
                type="button"
                onClick={() => setClearModalOpen(true)}
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-red-400 border border-red-500/30 hover:bg-red-500/10 transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Clear History
              </button>
            )}
          </div>

          {historyLoading ? (
            <div className="glass-card rounded-2xl p-12 flex items-center justify-center gap-3 text-[var(--text-muted)]">
              <Loader2 className="w-5 h-5 animate-spin text-[#3B82F6]" />
              <span className="text-sm">Loading your history...</span>
            </div>
          ) : historyItems.length === 0 ? (
            <div className="glass-card rounded-2xl p-12 text-center">
              <div className="mx-auto w-12 h-12 rounded-2xl bg-blue-500/12 text-[#3B82F6] flex items-center justify-center mb-3">
                <History className="w-6 h-6" />
              </div>
              <h2 className="text-lg font-bold text-[var(--text-primary)]">No saved programs yet</h2>
              <p className="text-sm text-[var(--text-muted)] mt-1 mb-5">
                {search || langFilter !== 'All'
                  ? 'No programs match your current filter.'
                  : 'Generate your first program and it will automatically appear here.'}
              </p>
              <Link
                to="/generator"
                className="btn-primary inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold"
              >
                Open Code Generator
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {historyItems.map((item) => {
                const meta = LANGUAGE_MAP[item.language];
                return (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="glass-card rounded-2xl p-5 flex flex-col justify-between gap-4"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <h3 className="text-base font-bold text-[var(--text-primary)] line-clamp-1">
                          {item.title}
                        </h3>
                        <span
                          style={{ backgroundColor: `${meta.color}22`, color: meta.color }}
                          className="px-2 py-0.5 rounded-md font-mono text-[11px] font-bold shrink-0"
                        >
                          {item.language}
                        </span>
                      </div>
                      <p className="text-xs text-[var(--text-muted)] mt-1.5 line-clamp-2">
                        {item.prompt}
                      </p>
                      <div className="flex items-center gap-3 mt-3 text-[11px] text-[var(--text-muted)]">
                        <span className="px-2 py-0.5 rounded-md bg-slate-500/12">
                          {item.category}
                        </span>
                        <span>{formatDate(item.createdAt)}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pt-2 border-t border-[var(--border-subtle)]">
                      <button
                        type="button"
                        onClick={() => handleReopen(item)}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-blue-500/15 text-[#3B82F6] hover:bg-blue-500/25 transition-colors cursor-pointer"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        Reopen in Generator
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDeleteItem(item.id)}
                        aria-label={`Delete ${item.title}`}
                        className="p-2 rounded-xl text-[var(--text-muted)] hover:text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}

          {pagination.totalPages > 1 && (
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                type="button"
                disabled={pagination.page <= 1}
                onClick={() => void loadHistory(pagination.page - 1)}
                className="px-4 py-2 rounded-xl border border-[var(--border-subtle)] text-xs font-medium disabled:opacity-40 cursor-pointer"
              >
                Previous
              </button>
              <span className="text-xs text-[var(--text-muted)]">
                Page {pagination.page} of {pagination.totalPages}
              </span>
              <button
                type="button"
                disabled={pagination.page >= pagination.totalPages}
                onClick={() => void loadHistory(pagination.page + 1)}
                className="px-4 py-2 rounded-xl border border-[var(--border-subtle)] text-xs font-medium disabled:opacity-40 cursor-pointer"
              >
                Next
              </button>
            </div>
          )}
        </div>
      )}

      {tab === 'settings' && (
        <motion.form
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          onSubmit={handleUpdateProfile}
          className="glass-card rounded-2xl p-6 max-w-xl space-y-4"
        >
          <div className="flex items-center gap-2.5 mb-2">
            <UserIcon className="w-5 h-5 text-[#3B82F6]" />
            <h2 className="text-lg font-bold text-[var(--text-primary)]">Profile Information</h2>
          </div>

          {settingsMsg && (
            <div
              className={`flex items-center gap-2 rounded-xl p-3 text-sm ${
                settingsMsg.type === 'ok'
                  ? 'bg-emerald-500/10 border border-emerald-500/35 text-emerald-400'
                  : 'bg-red-500/10 border border-red-500/35 text-red-400'
              }`}
            >
              {settingsMsg.type === 'ok' ? (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0" />
              )}
              <span>{settingsMsg.text}</span>
            </div>
          )}

          <div>
            <label
              htmlFor="profile-fullname"
              className="block text-sm font-medium text-[var(--text-primary)] mb-1.5"
            >
              Full Name
            </label>
            <input
              id="profile-fullname"
              type="text"
              required
              minLength={2}
              maxLength={80}
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]/70 text-[var(--text-primary)] text-sm focus:outline-none focus:border-[#3B82F6]"
            />
          </div>

          <div>
            <label
              htmlFor="profile-email"
              className="block text-sm font-medium text-[var(--text-primary)] mb-1.5"
            >
              Email Address
            </label>
            <input
              id="profile-email"
              type="email"
              disabled
              value={user.email}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-slate-500/10 text-[var(--text-muted)] text-sm cursor-not-allowed"
            />
          </div>

          <button
            type="submit"
            disabled={settingsLoading}
            className="btn-primary px-5 py-2.5 rounded-xl text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
          >
            {settingsLoading && <Loader2 className="w-4 h-4 animate-spin" />}
            Save Changes
          </button>
        </motion.form>
      )}

      {tab === 'security' && (
        <div className="space-y-6 max-w-xl">
          <motion.form
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            onSubmit={handleChangePassword}
            className="glass-card rounded-2xl p-6 space-y-4"
          >
            <div className="flex items-center gap-2.5 mb-2">
              <Lock className="w-5 h-5 text-[#8B5CF6]" />
              <h2 className="text-lg font-bold text-[var(--text-primary)]">Change Password</h2>
            </div>

            {securityMsg && (
              <div
                className={`flex items-center gap-2 rounded-xl p-3 text-sm ${
                  securityMsg.type === 'ok'
                    ? 'bg-emerald-500/10 border border-emerald-500/35 text-emerald-400'
                    : 'bg-red-500/10 border border-red-500/35 text-red-400'
                }`}
              >
                {securityMsg.type === 'ok' ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                ) : (
                  <AlertCircle className="w-4 h-4 shrink-0" />
                )}
                <span>{securityMsg.text}</span>
              </div>
            )}

            <div>
              <label
                htmlFor="sec-current"
                className="block text-sm font-medium text-[var(--text-primary)] mb-1.5"
              >
                Current Password
              </label>
              <input
                id="sec-current"
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]/70 text-[var(--text-primary)] text-sm focus:outline-none focus:border-[#3B82F6]"
              />
            </div>

            <div>
              <label
                htmlFor="sec-new"
                className="block text-sm font-medium text-[var(--text-primary)] mb-1.5"
              >
                New Password
              </label>
              <input
                id="sec-new"
                type="password"
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]/70 text-[var(--text-primary)] text-sm focus:outline-none focus:border-[#3B82F6]"
              />
              <PasswordStrengthMeter password={newPassword} />
            </div>

            <div>
              <label
                htmlFor="sec-confirm"
                className="block text-sm font-medium text-[var(--text-primary)] mb-1.5"
              >
                Confirm New Password
              </label>
              <input
                id="sec-confirm"
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]/70 text-[var(--text-primary)] text-sm focus:outline-none focus:border-[#3B82F6]"
              />
            </div>

            <button
              type="submit"
              disabled={securityLoading}
              className="btn-primary px-5 py-2.5 rounded-xl text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
            >
              {securityLoading && <Loader2 className="w-4 h-4 animate-spin" />}
              Update Password
            </button>
          </motion.form>

          <div className="glass-card rounded-2xl p-6 border-red-500/30">
            <h2 className="text-lg font-bold text-red-400">Danger Zone</h2>
            <p className="text-sm text-[var(--text-muted)] mt-1 mb-4">
              Permanently delete your account and all saved code generation history. This action
              cannot be undone.
            </p>
            <button
              type="button"
              onClick={() => setDeleteModalOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-red-500/15 text-red-400 border border-red-500/35 hover:bg-red-500/25 transition-colors cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
              Delete My Account
            </button>
          </div>
        </div>
      )}

      {/* Clear History Modal */}
      <Modal
        open={clearModalOpen}
        onClose={() => setClearModalOpen(false)}
        title="Clear all generation history?"
        description="This will permanently delete all of your saved programs. Your account itself will remain active."
      >
        <div className="flex justify-end gap-2 mt-4">
          <button
            type="button"
            onClick={() => setClearModalOpen(false)}
            className="px-4 py-2 rounded-xl border border-[var(--border-subtle)] text-sm font-medium cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => void handleClearAll()}
            className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white text-sm font-semibold cursor-pointer"
          >
            Clear All
          </button>
        </div>
      </Modal>

      {/* Delete Account Modal */}
      <Modal
        open={deleteModalOpen}
        onClose={() => {
          setDeleteModalOpen(false);
          setDeleteError(null);
          setDeletePassword('');
        }}
        title="Confirm Account Deletion"
        description="Enter your password to permanently delete your CodeEasy account and all history."
      >
        <form onSubmit={handleDeleteAccount} className="space-y-4">
          {deleteError && (
            <div className="rounded-xl border border-red-500/35 bg-red-500/10 p-3 text-sm text-red-400">
              {deleteError}
            </div>
          )}
          <input
            type="password"
            required
            value={deletePassword}
            onChange={(e) => setDeletePassword(e.target.value)}
            placeholder="Your current password"
            aria-label="Current password confirmation"
            className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]/70 text-sm text-[var(--text-primary)] focus:outline-none focus:border-red-500"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setDeleteModalOpen(false)}
              className="px-4 py-2 rounded-xl border border-[var(--border-subtle)] text-sm font-medium cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={deleteLoading}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white text-sm font-semibold cursor-pointer disabled:opacity-60"
            >
              {deleteLoading && <Loader2 className="w-4 h-4 animate-spin" />}
              Delete Permanently
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
