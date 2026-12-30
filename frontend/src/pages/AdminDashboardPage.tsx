import { useCallback, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Activity,
  Ban,
  CheckCircle2,
  Code2,
  Eye,
  Loader2,
  RefreshCw,
  Search,
  Shield,
  Trash2,
  UserPlus,
  Users,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { apiRequest, ApiError } from '../lib/api';
import { AnimatedCounter } from '../components/AnimatedCounter';
import { Modal } from '../components/Modal';
import { useAuth } from '../context/AuthContext';
import type {
  AdminStatsResponse,
  AdminUserDetailsResponse,
  Pagination,
  User,
} from '../types';

function formatDate(iso: string | null): string {
  if (!iso) return 'Never';
  return new Date(iso).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function AdminDashboardPage() {
  const { user: currentUser } = useAuth();

  const [stats, setStats] = useState<AdminStatsResponse | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [pagination, setPagination] = useState<Pagination>({
    page: 1,
    limit: 15,
    total: 0,
    totalPages: 1,
  });
  const [loadingStats, setLoadingStats] = useState(true);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [roleFilter, setRoleFilter] = useState('all');

  const [selectedUser, setSelectedUser] = useState<AdminUserDetailsResponse | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<User | null>(null);

  const loadStats = useCallback(async () => {
    setLoadingStats(true);
    try {
      const data = await apiRequest<AdminStatsResponse>('/admin/stats');
      setStats(data);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to load admin statistics.');
    } finally {
      setLoadingStats(false);
    }
  }, []);

  const loadUsers = useCallback(
    async (page = 1) => {
      setLoadingUsers(true);
      try {
        const params = new URLSearchParams({
          page: String(page),
          limit: '15',
        });
        if (search.trim()) params.set('search', search.trim());
        if (statusFilter !== 'all') params.set('status', statusFilter);
        if (roleFilter !== 'all') params.set('role', roleFilter);

        const data = await apiRequest<{ users: User[]; pagination: Pagination }>(
          `/admin/users?${params.toString()}`
        );
        setUsers(data.users);
        setPagination(data.pagination);
      } catch (err) {
        setError(err instanceof ApiError ? err.message : 'Failed to load users.');
      } finally {
        setLoadingUsers(false);
      }
    },
    [search, statusFilter, roleFilter]
  );

  useEffect(() => {
    void loadStats();
  }, [loadStats]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadUsers(1);
    }, 220);
    return () => clearTimeout(timer);
  }, [loadUsers]);

  const handleViewUser = async (id: string) => {
    try {
      const details = await apiRequest<AdminUserDetailsResponse>(`/admin/users/${id}`);
      setSelectedUser(details);
      setDetailsOpen(true);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to fetch user details.');
    }
  };

  const handleToggleStatus = async (target: User) => {
    const nextStatus = target.status === 'active' ? 'disabled' : 'active';
    try {
      await apiRequest(`/admin/users/${target.id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status: nextStatus }),
      });
      void loadUsers(pagination.page);
      void loadStats();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to update user status.');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await apiRequest(`/admin/users/${deleteTarget.id}`, { method: 'DELETE' });
      setDeleteTarget(null);
      void loadUsers(pagination.page);
      void loadStats();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to delete user.');
      setDeleteTarget(null);
    }
  };

  const overview = stats?.overview;
  const kpiCards = [
    {
      label: 'Total Users',
      value: overview?.totalUsers ?? 0,
      icon: Users,
      accent: 'text-[#3B82F6] bg-blue-500/12',
    },
    {
      label: 'Active Users (30d)',
      value: overview?.activeUsers ?? 0,
      icon: Activity,
      accent: 'text-[#22C55E] bg-emerald-500/12',
    },
    {
      label: 'New Registrations (7d)',
      value: overview?.newRegistrations ?? 0,
      icon: UserPlus,
      accent: 'text-[#8B5CF6] bg-purple-500/12',
    },
    {
      label: 'Total Code Generations',
      value: overview?.totalGenerations ?? 0,
      icon: Code2,
      accent: 'text-sky-400 bg-sky-500/12',
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-500/12 text-purple-400 text-xs font-semibold mb-2">
            <Shield className="w-3.5 h-3.5" />
            Protected Admin Console
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-[var(--text-primary)]">
            Admin <span className="gradient-text">Dashboard</span>
          </h1>
          <p className="text-sm text-[var(--text-muted)] mt-1">
            Monitor platform growth, popular languages, and user account status safely.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setError(null);
            void loadStats();
            void loadUsers(pagination.page);
          }}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)]/80 text-sm font-medium hover:border-[var(--border-strong)] cursor-pointer shrink-0"
        >
          <RefreshCw className={`w-4 h-4 ${loadingStats ? 'animate-spin' : ''}`} />
          Refresh Data
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-500/35 bg-red-500/10 p-3.5 text-sm text-red-400 flex items-center justify-between"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={() => setError(null)}
            className="text-xs underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpiCards.map((card, idx) => (
          <motion.div
            key={card.label}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.05 }}
            className="glass-card rounded-2xl p-5"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider">
                {card.label}
              </span>
              <span className={`w-9 h-9 rounded-xl flex items-center justify-center ${card.accent}`}>
                <card.icon className="w-4 h-4" />
              </span>
            </div>
            <p className="text-3xl font-extrabold text-[var(--text-primary)]">
              {loadingStats ? '—' : <AnimatedCounter value={card.value} />}
            </p>
          </motion.div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 glass-card rounded-2xl p-5 sm:p-6">
          <h2 className="text-base font-bold text-[var(--text-primary)] mb-1">
            Daily Usage Trends (Last 14 Days)
          </h2>
          <p className="text-xs text-[var(--text-muted)] mb-5">
            Code generations and new user registrations
          </p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={stats?.dailyTrends ?? []}>
                <defs>
                  <linearGradient id="genGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="regGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.15)" />
                <XAxis dataKey="label" tick={{ fill: '#94A3B8', fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fill: '#94A3B8', fontSize: 11 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#111827',
                    border: '1px solid rgba(148,163,184,0.2)',
                    borderRadius: '12px',
                    fontSize: '12px',
                    color: '#F9FAFB',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="generations"
                  name="Generations"
                  stroke="#3B82F6"
                  strokeWidth={2}
                  fill="url(#genGrad)"
                />
                <Area
                  type="monotone"
                  dataKey="registrations"
                  name="Registrations"
                  stroke="#8B5CF6"
                  strokeWidth={2}
                  fill="url(#regGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 glass-card rounded-2xl p-5 sm:p-6">
          <h2 className="text-base font-bold text-[var(--text-primary)] mb-1">
            Popular Languages
          </h2>
          <p className="text-xs text-[var(--text-muted)] mb-5">
            Most frequently generated languages
          </p>
          <div className="h-64 w-full">
            {(stats?.popularLanguages.length ?? 0) === 0 ? (
              <div className="h-full flex items-center justify-center text-sm text-[var(--text-muted)]">
                No generation data yet
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats?.popularLanguages ?? []} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.15)" />
                  <XAxis type="number" allowDecimals={false} tick={{ fill: '#94A3B8', fontSize: 11 }} />
                  <YAxis
                    type="category"
                    dataKey="language"
                    width={82}
                    tick={{ fill: '#CBD5E1', fontSize: 11 }}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#111827',
                      border: '1px solid rgba(148,163,184,0.2)',
                      borderRadius: '12px',
                      fontSize: '12px',
                      color: '#F9FAFB',
                    }}
                  />
                  <Bar dataKey="count" name="Programs" fill="#3B82F6" radius={[0, 6, 6, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      {/* Popular categories */}
      {(stats?.popularCategories.length ?? 0) > 0 && (
        <div className="glass-card rounded-2xl p-5 sm:p-6">
          <h2 className="text-base font-bold text-[var(--text-primary)] mb-3">
            Popular Program Categories
          </h2>
          <div className="flex flex-wrap gap-2.5">
            {stats?.popularCategories.map((item) => (
              <div
                key={item.category}
                className="px-3.5 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]/50 text-sm flex items-center gap-2"
              >
                <span className="font-medium text-[var(--text-primary)]">{item.category}</span>
                <span className="px-2 py-0.5 rounded-md bg-blue-500/15 text-[#3B82F6] font-mono text-xs font-bold">
                  {item.count}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* User Management Table */}
      <div className="glass-card rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-[var(--text-primary)]">User Management</h2>
            <p className="text-xs text-[var(--text-muted)]">
              Passwords are never stored in plain text or exposed here.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <div className="relative">
              <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search name or email..."
                aria-label="Search users"
                className="pl-9 pr-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]/70 text-sm text-[var(--text-primary)] focus:outline-none focus:border-[#3B82F6]"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter users by status"
              className="px-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]/70 text-sm text-[var(--text-primary)]"
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="disabled">Disabled</option>
            </select>

            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              aria-label="Filter users by role"
              className="px-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]/70 text-sm text-[var(--text-primary)]"
            >
              <option value="all">All Roles</option>
              <option value="user">Users</option>
              <option value="admin">Admins</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left min-w-[780px]">
            <thead>
              <tr className="border-b border-[var(--border-subtle)] text-xs uppercase tracking-wider text-[var(--text-muted)]">
                <th className="py-3 pr-4">Full Name</th>
                <th className="py-3 px-4">Email</th>
                <th className="py-3 px-4">Registered</th>
                <th className="py-3 px-4">Last Login</th>
                <th className="py-3 px-4 text-center">Generations</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 pl-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {loadingUsers ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-[var(--text-muted)]">
                    <Loader2 className="w-5 h-5 animate-spin inline mr-2 text-[#3B82F6]" />
                    Loading users...
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-[var(--text-muted)]">
                    No matching users found.
                  </td>
                </tr>
              ) : (
                users.map((u) => {
                  const isSelf = currentUser?.id === u.id;
                  return (
                    <tr key={u.id} className="hover:bg-slate-500/5 transition-colors">
                      <td className="py-3 pr-4 font-semibold text-[var(--text-primary)]">
                        {u.fullName}
                        {u.role === 'admin' && (
                          <span className="ml-2 px-1.5 py-0.5 rounded text-[10px] font-semibold bg-purple-500/15 text-purple-400">
                            Admin
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-[var(--text-secondary)]">{u.email}</td>
                      <td className="py-3 px-4 text-[var(--text-muted)]">
                        {formatDate(u.createdAt)}
                      </td>
                      <td className="py-3 px-4 text-[var(--text-muted)]">
                        {formatDate(u.lastLoginAt)}
                      </td>
                      <td className="py-3 px-4 text-center font-mono font-semibold text-[var(--text-primary)]">
                        {u.totalGenerations}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                            u.status === 'active'
                              ? 'bg-emerald-500/15 text-emerald-400'
                              : 'bg-red-500/15 text-red-400'
                          }`}
                        >
                          {u.status === 'active' ? 'Active' : 'Disabled'}
                        </span>
                      </td>
                      <td className="py-3 pl-4">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => void handleViewUser(u.id)}
                            title="View user details"
                            className="p-1.5 rounded-lg text-[var(--text-secondary)] hover:text-[#3B82F6] hover:bg-blue-500/10 cursor-pointer"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          {!isSelf && (
                            <>
                              <button
                                type="button"
                                onClick={() => void handleToggleStatus(u)}
                                title={u.status === 'active' ? 'Disable user' : 'Enable user'}
                                className={`p-1.5 rounded-lg cursor-pointer ${
                                  u.status === 'active'
                                    ? 'text-amber-400 hover:bg-amber-500/10'
                                    : 'text-emerald-400 hover:bg-emerald-500/10'
                                }`}
                              >
                                {u.status === 'active' ? (
                                  <Ban className="w-4 h-4" />
                                ) : (
                                  <CheckCircle2 className="w-4 h-4" />
                                )}
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeleteTarget(u)}
                                title="Delete user"
                                className="p-1.5 rounded-lg text-red-400 hover:bg-red-500/10 cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {pagination.totalPages > 1 && (
          <div className="flex items-center justify-center gap-3 pt-2">
            <button
              type="button"
              disabled={pagination.page <= 1}
              onClick={() => void loadUsers(pagination.page - 1)}
              className="px-4 py-1.5 rounded-xl border border-[var(--border-subtle)] text-xs font-medium disabled:opacity-40 cursor-pointer"
            >
              Previous
            </button>
            <span className="text-xs text-[var(--text-muted)]">
              Page {pagination.page} of {pagination.totalPages}
            </span>
            <button
              type="button"
              disabled={pagination.page >= pagination.totalPages}
              onClick={() => void loadUsers(pagination.page + 1)}
              className="px-4 py-1.5 rounded-xl border border-[var(--border-subtle)] text-xs font-medium disabled:opacity-40 cursor-pointer"
            >
              Next
            </button>
          </div>
        )}
      </div>

      {/* User Details Modal */}
      <Modal
        open={detailsOpen}
        onClose={() => setDetailsOpen(false)}
        title={selectedUser?.user.fullName ?? 'User Details'}
        description={selectedUser?.user.email}
      >
        {selectedUser && (
          <div className="space-y-4 text-sm">
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-[var(--border-subtle)] p-3">
                <p className="text-xs text-[var(--text-muted)]">Role</p>
                <p className="font-semibold capitalize mt-0.5">{selectedUser.user.role}</p>
              </div>
              <div className="rounded-xl border border-[var(--border-subtle)] p-3">
                <p className="text-xs text-[var(--text-muted)]">Status</p>
                <p className="font-semibold capitalize mt-0.5">{selectedUser.user.status}</p>
              </div>
              <div className="rounded-xl border border-[var(--border-subtle)] p-3">
                <p className="text-xs text-[var(--text-muted)]">Registered</p>
                <p className="font-semibold mt-0.5">{formatDate(selectedUser.user.createdAt)}</p>
              </div>
              <div className="rounded-xl border border-[var(--border-subtle)] p-3">
                <p className="text-xs text-[var(--text-muted)]">Total Generations</p>
                <p className="font-semibold mt-0.5">{selectedUser.user.totalGenerations}</p>
              </div>
            </div>

            {selectedUser.languageBreakdown.length > 0 && (
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-2">
                  Top Languages
                </h3>
                <div className="flex flex-wrap gap-2">
                  {selectedUser.languageBreakdown.map((l) => (
                    <span
                      key={l.language}
                      className="px-2.5 py-1 rounded-lg bg-blue-500/12 text-[#3B82F6] text-xs font-semibold"
                    >
                      {l.language}: {l.count}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {selectedUser.recentActivity.length > 0 && (
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-2">
                  Recent Generations
                </h3>
                <ul className="space-y-1.5">
                  {selectedUser.recentActivity.map((act) => (
                    <li
                      key={act.id}
                      className="flex items-center justify-between gap-2 text-xs px-3 py-2 rounded-lg bg-[var(--bg-primary)]/50 border border-[var(--border-subtle)]"
                    >
                      <span className="truncate font-medium">{act.title}</span>
                      <span className="text-[var(--text-muted)] shrink-0">{act.language}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Delete User Modal */}
      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete User Account?"
        description={`This will permanently remove ${deleteTarget?.email ?? 'this user'} and all of their generation history.`}
      >
        <div className="flex justify-end gap-2 mt-4">
          <button
            type="button"
            onClick={() => setDeleteTarget(null)}
            className="px-4 py-2 rounded-xl border border-[var(--border-subtle)] text-sm font-medium cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => void handleConfirmDelete()}
            className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white text-sm font-semibold cursor-pointer"
          >
            Delete User
          </button>
        </div>
      </Modal>
    </div>
  );
}
