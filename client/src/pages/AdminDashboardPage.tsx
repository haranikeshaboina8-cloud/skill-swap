import React, { useEffect, useState } from 'react';
import {
  Shield,
  Users,
  Layers,
  ShieldAlert,
  BarChart3,
  Search,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Plus,
  Trash2,
} from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

export const AdminDashboardPage: React.FC = () => {
  const { user } = useAuth();

  const [activeTab, setActiveTab] = useState<'stats' | 'users' | 'categories' | 'reports'>('stats');
  const [stats, setStats] = useState<any>(null);
  const [usersList, setUsersList] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [reports, setReports] = useState<any[]>([]);
  const [searchUserQuery, setSearchUserQuery] = useState('');
  const [loading, setLoading] = useState(true);

  // New Category Form
  const [newCatName, setNewCatName] = useState('');
  const [newCatDesc, setNewCatDesc] = useState('');

  const loadAdminData = async () => {
    setLoading(true);
    try {
      const [statsRes, usersRes, catsRes, repsRes] = await Promise.all([
        api.get('/admin/stats'),
        api.get(`/admin/users${searchUserQuery ? `?q=${encodeURIComponent(searchUserQuery)}` : ''}`),
        api.get('/skills/categories'),
        api.get('/admin/reports'),
      ]);

      setStats(statsRes.data.stats);
      setUsersList(usersRes.data.users || []);
      setCategories(catsRes.data.categories || []);
      setReports(repsRes.data.reports || []);
    } catch (err) {
      console.error('Failed to load admin data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdminData();
  }, [activeTab]);

  const handleUserSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.get(`/admin/users?q=${encodeURIComponent(searchUserQuery)}`);
      setUsersList(res.data.users || []);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSuspendUser = async (userId: string) => {
    const reason = window.prompt('Enter reason for account suspension:');
    if (!reason) return;
    try {
      await api.post(`/admin/users/${userId}/suspend`, { reason });
      await loadAdminData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleReactivateUser = async (userId: string) => {
    if (!window.confirm('Reactivate this account?')) return;
    try {
      await api.post(`/admin/users/${userId}/reactivate`);
      await loadAdminData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) return;
    try {
      await api.post('/admin/categories', {
        name: newCatName.trim(),
        description: newCatDesc.trim() || undefined,
      });
      setNewCatName('');
      setNewCatDesc('');
      await loadAdminData();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Failed to add category');
    }
  };

  const handleDeleteCategory = async (catId: string) => {
    if (!window.confirm('Are you sure you want to delete this category?')) return;
    try {
      await api.delete(`/admin/categories/${catId}`);
      await loadAdminData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleActionReport = async (reportId: string, action: 'ACTIONED' | 'DISMISSED') => {
    const actionTaken = window.prompt(`Enter resolution notes for ${action}:`);
    if (!actionTaken) return;
    try {
      await api.post(`/admin/reports/${reportId}/action`, { action, actionTaken });
      await loadAdminData();
    } catch (err) {
      console.error(err);
    }
  };

  if (user?.role !== 'ADMIN') {
    return (
      <div className="max-w-md mx-auto py-24 text-center space-y-3">
        <ShieldAlert className="w-12 h-12 text-red-500 mx-auto" />
        <h2 className="text-base font-bold text-slate-900">Access Restricted</h2>
        <p className="text-xs text-slate-500">
          This section requires verified Administrator privileges.
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500 text-white flex items-center justify-center shadow-sm">
            <Shield className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Admin Moderation Console</h1>
            <p className="text-xs text-slate-500">
              Platform governance, member moderation, category management, and usage analytics.
            </p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200">
        <button
          onClick={() => setActiveTab('stats')}
          className={`py-3 px-5 text-xs font-semibold border-b-2 flex items-center gap-2 transition-colors ${
            activeTab === 'stats'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <BarChart3 className="w-4 h-4" />
          <span>Platform Overview</span>
        </button>

        <button
          onClick={() => setActiveTab('users')}
          className={`py-3 px-5 text-xs font-semibold border-b-2 flex items-center gap-2 transition-colors ${
            activeTab === 'users'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>User Management</span>
        </button>

        <button
          onClick={() => setActiveTab('categories')}
          className={`py-3 px-5 text-xs font-semibold border-b-2 flex items-center gap-2 transition-colors ${
            activeTab === 'categories'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Layers className="w-4 h-4" />
          <span>Categories</span>
        </button>

        <button
          onClick={() => setActiveTab('reports')}
          className={`py-3 px-5 text-xs font-semibold border-b-2 flex items-center gap-2 transition-colors ${
            activeTab === 'reports'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <ShieldAlert className="w-4 h-4" />
          <span>Reports Queue ({reports.filter((r) => r.status === 'PENDING').length})</span>
        </button>
      </div>

      {loading ? (
        <div className="py-20 text-center text-xs text-slate-500">Loading administrator console...</div>
      ) : (
        <>
          {/* TAB 1: OVERVIEW STATS */}
          {activeTab === 'stats' && stats && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                  <span className="text-[11px] font-medium text-slate-500 block">Total Users</span>
                  <span className="text-xl font-bold text-slate-900">{stats.totalUsers}</span>
                </div>
                <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                  <span className="text-[11px] font-medium text-slate-500 block">Offered Skills</span>
                  <span className="text-xl font-bold text-slate-900">{stats.totalOfferedSkills}</span>
                </div>
                <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                  <span className="text-[11px] font-medium text-slate-500 block">Wanted Skills</span>
                  <span className="text-xl font-bold text-slate-900">{stats.totalWantedSkills}</span>
                </div>
                <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                  <span className="text-[11px] font-medium text-slate-500 block">Active Swaps</span>
                  <span className="text-xl font-bold text-indigo-600">{stats.activeExchanges}</span>
                </div>
                <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                  <span className="text-[11px] font-medium text-slate-500 block">Completed Swaps</span>
                  <span className="text-xl font-bold text-emerald-600">{stats.completedExchanges}</span>
                </div>
                <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                  <span className="text-[11px] font-medium text-slate-500 block">Pending Reports</span>
                  <span className={`text-xl font-bold ${stats.pendingReportsCount > 0 ? 'text-red-600' : 'text-slate-900'}`}>
                    {stats.pendingReportsCount}
                  </span>
                </div>
              </div>

              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-2">
                <h3 className="text-sm font-bold text-slate-900">Database & System Health</h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  The SQLite database is active and persisting records to <code className="bg-slate-100 px-1 py-0.5 rounded text-indigo-600 font-mono">prisma/dev.db</code>.
                  All user accounts, skill taxonomies, reciprocal matches, private conversations, learning sessions, and reviews reflect actual stored records.
                </p>
              </div>
            </div>
          )}

          {/* TAB 2: USER MANAGEMENT */}
          {activeTab === 'users' && (
            <div className="space-y-4">
              <form onSubmit={handleUserSearch} className="flex gap-2 max-w-md">
                <input
                  type="text"
                  value={searchUserQuery}
                  onChange={(e) => setSearchUserQuery(e.target.value)}
                  placeholder="Search users by name, email, or username..."
                  className="flex-1 px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none"
                />
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-xs font-semibold"
                >
                  Search
                </button>
              </form>

              <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs text-slate-600">
                    <thead className="bg-slate-50 border-b border-slate-200 text-slate-700 font-semibold">
                      <tr>
                        <th className="p-3">User</th>
                        <th className="p-3">Role</th>
                        <th className="p-3">Status</th>
                        <th className="p-3">Skills (Teach / Learn)</th>
                        <th className="p-3">Joined</th>
                        <th className="p-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {usersList.map((u) => (
                        <tr key={u.id} className="hover:bg-slate-50">
                          <td className="p-3">
                            <span className="font-bold text-slate-900 block">{u.fullName || 'No Name'}</span>
                            <span className="text-[11px] text-slate-400">{u.email}</span>
                          </td>
                          <td className="p-3">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                              u.role === 'ADMIN' ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-700'
                            }`}>
                              {u.role}
                            </span>
                          </td>
                          <td className="p-3">
                            {u.isSuspended ? (
                              <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-red-100 text-red-700">
                                Suspended
                              </span>
                            ) : (
                              <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-100 text-emerald-800">
                                Active
                              </span>
                            )}
                          </td>
                          <td className="p-3">
                            {u.counts?.offeredSkills || 0} / {u.counts?.wantedSkills || 0}
                          </td>
                          <td className="p-3">
                            {new Date(u.createdAt).toLocaleDateString()}
                          </td>
                          <td className="p-3 text-right space-x-2">
                            {u.role !== 'ADMIN' && (
                              <>
                                {u.isSuspended ? (
                                  <button
                                    onClick={() => handleReactivateUser(u.id)}
                                    className="text-xs font-semibold text-emerald-600 hover:underline"
                                  >
                                    Reactivate
                                  </button>
                                ) : (
                                  <button
                                    onClick={() => handleSuspendUser(u.id)}
                                    className="text-xs font-semibold text-red-600 hover:underline"
                                  >
                                    Suspend
                                  </button>
                                )}
                              </>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: CATEGORIES MANAGEMENT */}
          {activeTab === 'categories' && (
            <div className="space-y-6">
              {/* Add category form */}
              <form onSubmit={handleAddCategory} className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">Add Standard Category</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={newCatName}
                    onChange={(e) => setNewCatName(e.target.value)}
                    placeholder="Category Name (e.g. Culinary Arts)"
                    required
                    className="px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none"
                  />
                  <input
                    type="text"
                    value={newCatDesc}
                    onChange={(e) => setNewCatDesc(e.target.value)}
                    placeholder="Short description..."
                    className="px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add Category
                </button>
              </form>

              {/* Categories table */}
              <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
                <table className="w-full text-left text-xs text-slate-600">
                  <thead className="bg-slate-50 border-b border-slate-200 text-slate-700 font-semibold">
                    <tr>
                      <th className="p-3">Category Name</th>
                      <th className="p-3">Slug</th>
                      <th className="p-3">Description</th>
                      <th className="p-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {categories.map((c) => (
                      <tr key={c.id}>
                        <td className="p-3 font-bold text-slate-900">{c.name}</td>
                        <td className="p-3 font-mono text-slate-500">{c.slug}</td>
                        <td className="p-3 text-slate-600">{c.description || '—'}</td>
                        <td className="p-3 text-right">
                          <button
                            onClick={() => handleDeleteCategory(c.id)}
                            className="p-1 text-slate-400 hover:text-red-600"
                            title="Delete category"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 4: REPORTS QUEUE */}
          {activeTab === 'reports' && (
            <div className="space-y-4">
              {reports.length === 0 ? (
                <div className="bg-white p-10 text-center rounded-xl border border-slate-200 text-xs text-slate-500">
                  The reports queue is clear. No active member or content reports at this time.
                </div>
              ) : (
                <div className="space-y-3">
                  {reports.map((rep) => (
                    <div
                      key={rep.id}
                      className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-3"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-red-100 text-red-800">
                            {rep.targetType} REPORT
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                              rep.status === 'PENDING'
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-slate-100 text-slate-700'
                            }`}
                          >
                            {rep.status}
                          </span>
                        </div>
                        <span className="text-[11px] text-slate-400">
                          {new Date(rep.createdAt).toLocaleString()}
                        </span>
                      </div>

                      <div className="text-xs space-y-1">
                        <p className="text-slate-900">
                          <strong>Reason:</strong> {rep.reason}
                        </p>
                        {rep.details && (
                          <p className="text-slate-600 bg-slate-50 p-2 rounded border border-slate-100">
                            "{rep.details}"
                          </p>
                        )}
                        <p className="text-slate-500 text-[11px]">
                          Reported by: {rep.reporter?.profile?.fullName || rep.reporter?.email}
                          {rep.reportedUser && ` against ${rep.reportedUser?.profile?.fullName || rep.reportedUser?.email}`}
                        </p>
                      </div>

                      {rep.status === 'PENDING' && (
                        <div className="pt-2 border-t border-slate-100 flex items-center justify-end gap-2">
                          <button
                            onClick={() => handleActionReport(rep.id, 'DISMISSED')}
                            className="px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-lg"
                          >
                            Dismiss
                          </button>
                          <button
                            onClick={() => handleActionReport(rep.id, 'ACTIONED')}
                            className="px-3 py-1.5 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-lg shadow-sm"
                          >
                            Resolve & Action
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
};

