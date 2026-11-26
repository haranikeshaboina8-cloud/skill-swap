import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, BookOpen, ArrowRight, Layers } from 'lucide-react';
import api from '../api/client';

export const ExploreSkillsPage: React.FC = () => {
  const [categories, setCategories] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/skills/categories')
      .then((res) => {
        setCategories(res.data.categories || []);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) {
      setSearchResults([]);
      return;
    }
    try {
      const res = await api.get(`/skills/search?q=${encodeURIComponent(searchQuery)}`);
      setSearchResults(res.data.skills || []);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Header */}
      <div className="max-w-2xl">
        <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Explore Skills</h1>
        <p className="mt-2 text-sm text-slate-600">
          Discover topics being shared across programming, creative arts, languages, and professional crafts.
        </p>

        {/* Search Bar */}
        <form onSubmit={handleSearch} className="mt-6 flex gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search skills (e.g. Python, Graphic Design, Spanish, SQL)..."
              className="w-full pl-10 pr-4 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-sm transition-colors"
          >
            Search
          </button>
        </form>
      </div>

      {/* Search results if any */}
      {searchResults.length > 0 && (
        <div className="bg-white p-6 rounded-xl border border-slate-200">
          <h3 className="text-sm font-bold text-slate-900 mb-3">
            Matching Skills ({searchResults.length})
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {searchResults.map((s) => (
              <Link
                key={s.id}
                to={`/discover?q=${encodeURIComponent(s.name)}`}
                className="p-3 rounded-lg border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/30 transition-all flex items-center justify-between"
              >
                <div>
                  <p className="text-xs font-semibold text-slate-900">{s.name}</p>
                  <p className="text-[10px] text-slate-500">{s.category.name}</p>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Categories Grid */}
      <div className="space-y-4">
        <h2 className="text-lg font-bold text-slate-900">Standardized Skill Categories</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {categories.map((cat) => (
            <div
              key={cat.id}
              className="bg-white p-6 rounded-xl border border-slate-200 hover:border-slate-300 transition-all flex flex-col justify-between shadow-sm"
            >
              <div>
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
                    <BookOpen className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">{cat.name}</h3>
                    <p className="text-[11px] text-slate-500">
                      {cat._count?.offeredSkills || 0} skills offered · {cat._count?.wantedSkills || 0} learners
                    </p>
                  </div>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed mb-4">
                  {cat.description || 'Explore active mentors and learners in this field.'}
                </p>
              </div>

              <Link
                to={`/discover?category=${cat.slug}`}
                className="inline-flex items-center justify-center w-full py-2 text-xs font-semibold text-indigo-600 hover:text-indigo-800 bg-indigo-50/60 hover:bg-indigo-50 rounded-lg transition-colors border border-indigo-100"
              >
                Find People in {cat.name}
              </Link>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

