import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, Filter, Sparkles, Star, ChevronLeft, ChevronRight, X } from 'lucide-react';
import api from '../api/client';
import { RecommendationCard } from '../components/RecommendationCard';

export const DiscoverPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [category, setCategory] = useState(searchParams.get('category') || '');
  const [proficiency, setProficiency] = useState(searchParams.get('proficiency') || '');
  const [format, setFormat] = useState(searchParams.get('format') || 'ALL');
  const [location, setLocation] = useState(searchParams.get('location') || '');
  const [sortBy, setSortBy] = useState(searchParams.get('sortBy') || 'relevance');
  const [page, setPage] = useState(parseInt(searchParams.get('page') || '1', 10));

  const [members, setMembers] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [totalMembers, setTotalMembers] = useState(0);
  const [loading, setLoading] = useState(true);

  // Fetch categories
  useEffect(() => {
    api.get('/skills/categories').then((res) => {
      setCategories(res.data.categories || []);
    });
  }, []);

  // Fetch filtered members
  const fetchMembers = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (query) params.append('q', query);
      if (category) params.append('category', category);
      if (proficiency) params.append('proficiency', proficiency);
      if (format && format !== 'ALL') params.append('format', format);
      if (location) params.append('location', location);
      if (sortBy) params.append('sortBy', sortBy);
      params.append('page', page.toString());
      params.append('limit', '12');

      const res = await api.get(`/match/discover?${params.toString()}`);
      setMembers(res.data.members || []);
      setTotalPages(res.data.pagination?.totalPages || 1);
      setTotalMembers(res.data.pagination?.total || 0);
    } catch (err) {
      console.error('Fetch members error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMembers();
  }, [category, proficiency, format, sortBy, page]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchMembers();
  };

  const handleClearFilters = () => {
    setQuery('');
    setCategory('');
    setProficiency('');
    setFormat('ALL');
    setLocation('');
    setSortBy('relevance');
    setPage(1);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Page Title & Search Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Discover Community</h1>
          <p className="text-xs text-slate-500 mt-1">
            Browse members, find teaching partners, or connect based on mutual skill exchange.
          </p>
        </div>

        {/* Global Search Bar */}
        <form onSubmit={handleSearchSubmit} className="flex gap-2 max-w-md w-full">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by person name, skill, or bio..."
              className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-sm transition-colors"
          >
            Search
          </button>
        </form>
      </div>

      {/* Filter Controls Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-3">
        <div className="flex items-center justify-between text-xs font-semibold text-slate-700 border-b border-slate-100 pb-2">
          <span className="flex items-center gap-1.5">
            <Filter className="w-3.5 h-3.5 text-indigo-600" />
            Filter Learning Partners
          </span>
          {(category || proficiency || format !== 'ALL' || location || query) && (
            <button
              onClick={handleClearFilters}
              className="text-indigo-600 hover:text-indigo-800 text-[11px] font-medium flex items-center gap-1"
            >
              <X className="w-3 h-3" />
              Clear all filters
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs">
          {/* Category Filter */}
          <div>
            <label className="block text-[11px] font-medium text-slate-500 mb-1">Category</label>
            <select
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                setPage(1);
              }}
              className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg focus:outline-none text-xs"
            >
              <option value="">All Categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          {/* Proficiency Filter */}
          <div>
            <label className="block text-[11px] font-medium text-slate-500 mb-1">Proficiency</label>
            <select
              value={proficiency}
              onChange={(e) => {
                setProficiency(e.target.value);
                setPage(1);
              }}
              className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg focus:outline-none text-xs"
            >
              <option value="">Any Level</option>
              <option value="BEGINNER">Beginner</option>
              <option value="INTERMEDIATE">Intermediate</option>
              <option value="ADVANCED">Advanced</option>
              <option value="EXPERT">Expert</option>
            </select>
          </div>

          {/* Format Filter */}
          <div>
            <label className="block text-[11px] font-medium text-slate-500 mb-1">Format</label>
            <select
              value={format}
              onChange={(e) => {
                setFormat(e.target.value);
                setPage(1);
              }}
              className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg focus:outline-none text-xs"
            >
              <option value="ALL">All Formats</option>
              <option value="ONLINE">Online</option>
              <option value="IN_PERSON">In Person</option>
              <option value="EITHER">Flexible / Either</option>
            </select>
          </div>

          {/* Sort By */}
          <div>
            <label className="block text-[11px] font-medium text-slate-500 mb-1">Sort By</label>
            <select
              value={sortBy}
              onChange={(e) => {
                setSortBy(e.target.value);
                setPage(1);
              }}
              className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg focus:outline-none text-xs"
            >
              <option value="relevance">Match Relevance</option>
              <option value="rating">Highest Rating</option>
              <option value="exchanges">Most Completed Swaps</option>
              <option value="newest">Newest Members</option>
            </select>
          </div>

          {/* Location filter */}
          <div>
            <label className="block text-[11px] font-medium text-slate-500 mb-1">Location</label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              onBlur={() => {
                setPage(1);
                fetchMembers();
              }}
              placeholder="City or state..."
              className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg focus:outline-none text-xs"
            />
          </div>
        </div>
      </div>

      {/* Results Header */}
      <div className="flex items-center justify-between text-xs text-slate-600">
        <span>Showing {members.length} of {totalMembers} community members</span>
      </div>

      {/* Members Grid */}
      {loading ? (
        <div className="py-20 text-center text-xs text-slate-500">
          Loading learning partners...
        </div>
      ) : members.length === 0 ? (
        <div className="bg-white p-12 text-center rounded-xl border border-slate-200 space-y-3">
          <p className="text-sm font-semibold text-slate-800">No community members matched your filters</p>
          <p className="text-xs text-slate-500">
            Try broadening your search term or clearing some filter criteria.
          </p>
          <button
            onClick={handleClearFilters}
            className="px-4 py-2 text-xs font-semibold text-indigo-600 bg-indigo-50 rounded-lg hover:bg-indigo-100"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {members.map((member) => (
            <RecommendationCard
              key={member.userId}
              member={member}
              onRequestSent={fetchMembers}
            />
          ))}
        </div>
      )}

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-4">
          <button
            onClick={() => setPage(Math.max(1, page - 1))}
            disabled={page === 1}
            className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 disabled:opacity-40 flex items-center gap-1"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            Previous
          </button>
          <span className="text-xs text-slate-600 px-3">
            Page {page} of {totalPages}
          </span>
          <button
            onClick={() => setPage(Math.min(totalPages, page + 1))}
            disabled={page === totalPages}
            className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 disabled:opacity-40 flex items-center gap-1"
          >
            Next
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
};

