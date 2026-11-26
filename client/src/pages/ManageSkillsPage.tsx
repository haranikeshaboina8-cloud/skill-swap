import React, { useEffect, useState } from 'react';
import { Layers, Plus, Trash2, Edit2, CheckCircle, AlertCircle, Sparkles, BookOpen } from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

export const ManageSkillsPage: React.FC = () => {
  const { user, refreshUser } = useAuth();

  const [activeTab, setActiveTab] = useState<'offered' | 'wanted'>('offered');
  const [categories, setCategories] = useState<any[]>([]);

  // Offered Form State
  const [offeredName, setOfferedName] = useState('');
  const [offeredCategoryId, setOfferedCategoryId] = useState('');
  const [offeredProficiency, setOfferedProficiency] = useState<'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED' | 'EXPERT'>('ADVANCED');
  const [offeredDesc, setOfferedDesc] = useState('');
  const [offeredYears, setOfferedYears] = useState<number>(2);

  // Wanted Form State
  const [wantedName, setWantedName] = useState('');
  const [wantedCategoryId, setWantedCategoryId] = useState('');
  const [wantedTargetProficiency, setWantedTargetProficiency] = useState<'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED' | 'EXPERT'>('BEGINNER');
  const [wantedGoals, setWantedGoals] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    api.get('/skills/categories').then((res) => {
      setCategories(res.data.categories || []);
      if (res.data.categories?.length > 0) {
        setOfferedCategoryId(res.data.categories[0].id);
        setWantedCategoryId(res.data.categories[0].id);
      }
    });
  }, []);

  const handleAddOffered = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!offeredName.trim()) return;

    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      await api.post('/skills/offered', {
        name: offeredName.trim(),
        categoryId: offeredCategoryId,
        proficiency: offeredProficiency,
        description: offeredDesc.trim() || undefined,
        yearsExperience: Number(offeredYears) || 0,
      });

      setSuccess(`Added "${offeredName}" to your teaching skills!`);
      setOfferedName('');
      setOfferedDesc('');
      await refreshUser();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to add teaching skill.');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteOffered = async (id: string) => {
    if (!window.confirm('Are you sure you want to remove this skill from your profile?')) return;
    try {
      await api.delete(`/skills/offered/${id}`);
      await refreshUser();
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddWanted = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!wantedName.trim()) return;

    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      await api.post('/skills/wanted', {
        name: wantedName.trim(),
        categoryId: wantedCategoryId,
        targetProficiency: wantedTargetProficiency,
        learningGoals: wantedGoals.trim() || undefined,
      });

      setSuccess(`Added "${wantedName}" to your learning interests!`);
      setWantedName('');
      setWantedGoals('');
      await refreshUser();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to add learning interest.');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteWanted = async (id: string) => {
    if (!window.confirm('Are you sure you want to remove this learning interest?')) return;
    try {
      await api.delete(`/skills/wanted/${id}`);
      await refreshUser();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Manage My Skills</h1>
        <p className="text-xs text-slate-500 mt-1">
          Keep your skills and learning goals up to date to receive optimal reciprocal matches.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200">
        <button
          onClick={() => {
            setActiveTab('offered');
            setError(null);
            setSuccess(null);
          }}
          className={`py-3 px-6 text-xs font-semibold border-b-2 flex items-center gap-2 transition-colors ${
            activeTab === 'offered'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          <span>Skills I Can Teach ({user?.offeredSkills?.length || 0})</span>
        </button>

        <button
          onClick={() => {
            setActiveTab('wanted');
            setError(null);
            setSuccess(null);
          }}
          className={`py-3 px-6 text-xs font-semibold border-b-2 flex items-center gap-2 transition-colors ${
            activeTab === 'wanted'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Sparkles className="w-4 h-4" />
          <span>Skills I Want to Learn ({user?.wantedSkills?.length || 0})</span>
        </button>
      </div>

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700 flex items-start gap-2">
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-800 flex items-start gap-2">
          <CheckCircle className="w-4 h-4 mt-0.5 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      {/* Tab 1: Skills I Can Teach */}
      {activeTab === 'offered' && (
        <div className="space-y-6">
          {/* Add Skill Form */}
          <form
            onSubmit={handleAddOffered}
            className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4"
          >
            <h3 className="text-sm font-bold text-slate-900">Add a Skill You Can Teach</h3>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                  Skill Name
                </label>
                <input
                  type="text"
                  value={offeredName}
                  onChange={(e) => setOfferedName(e.target.value)}
                  placeholder="e.g. Python Programming"
                  required
                  className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                  Category
                </label>
                <select
                  value={offeredCategoryId}
                  onChange={(e) => setOfferedCategoryId(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                  Proficiency Level
                </label>
                <select
                  value={offeredProficiency}
                  onChange={(e) => setOfferedProficiency(e.target.value as any)}
                  className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none"
                >
                  <option value="BEGINNER">Beginner</option>
                  <option value="INTERMEDIATE">Intermediate</option>
                  <option value="ADVANCED">Advanced</option>
                  <option value="EXPERT">Expert</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                  Years of Experience
                </label>
                <input
                  type="number"
                  min="0"
                  max="40"
                  value={offeredYears}
                  onChange={(e) => setOfferedYears(parseInt(e.target.value, 10))}
                  className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                Description / Experience Background
              </label>
              <textarea
                value={offeredDesc}
                onChange={(e) => setOfferedDesc(e.target.value)}
                placeholder="Mention what aspects of this skill you are comfortable coaching..."
                rows={2}
                className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              />
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={loading}
                className="px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-sm flex items-center gap-1.5 disabled:opacity-50"
              >
                <Plus className="w-3.5 h-3.5" />
                {loading ? 'Adding...' : 'Add Teaching Skill'}
              </button>
            </div>
          </form>

          {/* List of Skills Currently Offered */}
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
            <div className="px-6 py-4 border-b border-slate-100">
              <h3 className="text-sm font-bold text-slate-900">Your Teaching Skills</h3>
            </div>

            {user?.offeredSkills?.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-500">
                You haven't added any teaching skills yet. Add a skill above to start getting matched.
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {user?.offeredSkills.map((s) => (
                  <div key={s.id} className="p-5 flex items-start justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-slate-900">{s.name}</span>
                        <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-indigo-50 text-indigo-700 uppercase">
                          {s.proficiency}
                        </span>
                        <span className="text-[11px] text-slate-500">· {s.category?.name}</span>
                      </div>
                      {s.description && (
                        <p className="text-xs text-slate-600 leading-relaxed">{s.description}</p>
                      )}
                    </div>

                    <button
                      onClick={() => handleDeleteOffered(s.id)}
                      className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      title="Delete skill"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab 2: Skills I Want to Learn */}
      {activeTab === 'wanted' && (
        <div className="space-y-6">
          {/* Add Wanted Form */}
          <form
            onSubmit={handleAddWanted}
            className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4"
          >
            <h3 className="text-sm font-bold text-slate-900">Add a Skill You Want to Learn</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                  Skill Name
                </label>
                <input
                  type="text"
                  value={wantedName}
                  onChange={(e) => setWantedName(e.target.value)}
                  placeholder="e.g. Graphic Design"
                  required
                  className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                  Category
                </label>
                <select
                  value={wantedCategoryId}
                  onChange={(e) => setWantedCategoryId(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                  Target Proficiency
                </label>
                <select
                  value={wantedTargetProficiency}
                  onChange={(e) => setWantedTargetProficiency(e.target.value as any)}
                  className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none"
                >
                  <option value="BEGINNER">Beginner</option>
                  <option value="INTERMEDIATE">Intermediate</option>
                  <option value="ADVANCED">Advanced</option>
                  <option value="EXPERT">Expert</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                Your Learning Goals
              </label>
              <textarea
                value={wantedGoals}
                onChange={(e) => setWantedGoals(e.target.value)}
                placeholder="What specific projects or outcomes do you want to accomplish?"
                rows={2}
                className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              />
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={loading}
                className="px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-sm flex items-center gap-1.5 disabled:opacity-50"
              >
                <Plus className="w-3.5 h-3.5" />
                {loading ? 'Adding...' : 'Add Learning Interest'}
              </button>
            </div>
          </form>

          {/* List of Wanted Skills */}
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
            <div className="px-6 py-4 border-b border-slate-100">
              <h3 className="text-sm font-bold text-slate-900">Your Learning Interests</h3>
            </div>

            {user?.wantedSkills?.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-500">
                You haven't listed any learning interests yet. Add one above to find mentors.
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {user?.wantedSkills.map((s) => (
                  <div key={s.id} className="p-5 flex items-start justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-slate-900">{s.name}</span>
                        <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-slate-100 text-slate-700 uppercase">
                          Target: {s.targetProficiency}
                        </span>
                        <span className="text-[11px] text-slate-500">· {s.category?.name}</span>
                      </div>
                      {s.learningGoals && (
                        <p className="text-xs text-slate-600 leading-relaxed">{s.learningGoals}</p>
                      )}
                    </div>

                    <button
                      onClick={() => handleDeleteWanted(s.id)}
                      className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      title="Delete learning interest"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

