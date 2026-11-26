import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  ArrowRightLeft,
  Calendar,
  MessageSquare,
  Compass,
  Layers,
  CheckCircle,
  AlertCircle,
  ArrowRight,
  Clock,
  Video,
} from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { RecommendationCard } from '../components/RecommendationCard';

export const DashboardPage: React.FC = () => {
  const { user, stats, refreshUser } = useAuth();

  const [recommendations, setRecommendations] = useState<any[]>([]);
  const [incomingRequests, setIncomingRequests] = useState<any[]>([]);
  const [activeExchanges, setActiveExchanges] = useState<any[]>([]);
  const [upcomingSessions, setUpcomingSessions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const [recsRes, inReqRes, activeExRes, sessRes] = await Promise.all([
        api.get('/match/recommendations?limit=4'),
        api.get('/requests/incoming'),
        api.get('/requests/active'),
        api.get('/sessions'),
      ]);

      setRecommendations(recsRes.data.recommendations || []);
      setIncomingRequests(inReqRes.data.requests || []);
      setActiveExchanges(activeExRes.data.exchanges || []);

      // Filter upcoming sessions (future or today)
      const allSessions = sessRes.data.sessions || [];
      const upcoming = allSessions.filter(
        (s: any) => s.status === 'CONFIRMED' || s.status === 'PROPOSED'
      );
      setUpcomingSessions(upcoming.slice(0, 3));
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleAcceptRequest = async (requestId: string) => {
    try {
      await api.post(`/requests/${requestId}/accept`);
      await fetchDashboardData();
      await refreshUser();
    } catch (err) {
      console.error('Error accepting request:', err);
    }
  };

  const handleRejectRequest = async (requestId: string) => {
    try {
      await api.post(`/requests/${requestId}/reject`);
      await fetchDashboardData();
      await refreshUser();
    } catch (err) {
      console.error('Error rejecting request:', err);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Welcome Banner */}
      <div className="bg-white p-6 rounded-xl border border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
            Welcome back, {user?.profile?.fullName || 'Learner'}
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            You are offering {user?.offeredSkills?.length || 0} skills and looking to learn{' '}
            {user?.wantedSkills?.length || 0} skills.
          </p>
        </div>

        {/* Profile Completion Indicator */}
        <div className="flex items-center gap-4 bg-slate-50 p-3 rounded-lg border border-slate-100">
          <div className="space-y-1">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-700 gap-4">
              <span>Profile Setup</span>
              <span className="text-indigo-600 font-bold">{stats?.completionPercentage || 50}%</span>
            </div>
            <div className="w-36 bg-slate-200 h-1.5 rounded-full overflow-hidden">
              <div
                className="bg-indigo-600 h-full rounded-full transition-all"
                style={{ width: `${stats?.completionPercentage || 50}%` }}
              />
            </div>
          </div>
          {stats && stats.completionPercentage < 100 && (
            <Link
              to="/edit-profile"
              className="text-[11px] font-semibold text-indigo-600 hover:text-indigo-800 underline"
            >
              Complete Profile
            </Link>
          )}
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Link
          to="/requests"
          className="bg-white p-4 rounded-xl border border-slate-200 hover:border-indigo-300 transition-all flex items-center gap-3.5 shadow-sm group"
        >
          <div className="w-10 h-10 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center group-hover:bg-indigo-600 group-hover:text-white transition-colors">
            <ArrowRightLeft className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs font-medium text-slate-500 block">Pending Requests</span>
            <span className="text-lg font-bold text-slate-900">
              {stats?.pendingRequestsCount || 0}
            </span>
          </div>
        </Link>

        <Link
          to="/requests?tab=active"
          className="bg-white p-4 rounded-xl border border-slate-200 hover:border-emerald-300 transition-all flex items-center gap-3.5 shadow-sm group"
        >
          <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center group-hover:bg-emerald-600 group-hover:text-white transition-colors">
            <CheckCircle className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs font-medium text-slate-500 block">Active Exchanges</span>
            <span className="text-lg font-bold text-slate-900">
              {stats?.activeExchangesCount || 0}
            </span>
          </div>
        </Link>

        <Link
          to="/sessions"
          className="bg-white p-4 rounded-xl border border-slate-200 hover:border-purple-300 transition-all flex items-center gap-3.5 shadow-sm group"
        >
          <div className="w-10 h-10 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center group-hover:bg-purple-600 group-hover:text-white transition-colors">
            <Calendar className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs font-medium text-slate-500 block">Upcoming Sessions</span>
            <span className="text-lg font-bold text-slate-900">{upcomingSessions.length}</span>
          </div>
        </Link>

        <Link
          to="/messages"
          className="bg-white p-4 rounded-xl border border-slate-200 hover:border-amber-300 transition-all flex items-center gap-3.5 shadow-sm group"
        >
          <div className="w-10 h-10 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center group-hover:bg-amber-600 group-hover:text-white transition-colors">
            <MessageSquare className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs font-medium text-slate-500 block">Unread Messages</span>
            <span className="text-lg font-bold text-slate-900">
              {stats?.unreadMessagesCount || 0}
            </span>
          </div>
        </Link>
      </div>

      {/* Incoming Requests Alert if any */}
      {incomingRequests.length > 0 && (
        <div className="bg-amber-50/70 border border-amber-200 rounded-xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-amber-600" />
              <h2 className="text-xs font-bold uppercase tracking-wider text-amber-900">
                Incoming Exchange Requests ({incomingRequests.length})
              </h2>
            </div>
            <Link
              to="/requests"
              className="text-xs font-semibold text-amber-800 hover:underline flex items-center gap-1"
            >
              <span>View All</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {incomingRequests.slice(0, 2).map((req) => (
              <div
                key={req.id}
                className="bg-white p-4 rounded-lg border border-amber-200 flex items-center justify-between gap-3 shadow-sm"
              >
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-900">
                    {req.sender.profile?.fullName || 'Member'}
                  </p>
                  <p className="text-[11px] text-slate-600 truncate mt-0.5">
                    Teaches <span className="font-semibold">{req.offeredSkillName}</span> · Wants{' '}
                    <span className="font-semibold">{req.requestedSkillName}</span>
                  </p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    onClick={() => handleAcceptRequest(req.id)}
                    className="px-2.5 py-1 text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white rounded transition-colors"
                  >
                    Accept
                  </button>
                  <button
                    onClick={() => handleRejectRequest(req.id)}
                    className="px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded transition-colors"
                  >
                    Decline
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Reciprocal Matches & Recommendations */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-bold text-indigo-600 uppercase tracking-wider mb-1">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Intelligent Recommendations</span>
            </div>
            <h2 className="text-xl font-bold text-slate-900">Recommended Learning Partners</h2>
          </div>
          <Link
            to="/discover"
            className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 flex items-center gap-1"
          >
            <span>Explore All Partners</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {recommendations.length === 0 ? (
          <div className="p-8 text-center bg-white rounded-xl border border-slate-200 space-y-3">
            <Compass className="w-8 h-8 text-slate-400 mx-auto" />
            <h3 className="text-sm font-semibold text-slate-800">No direct matches yet</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Add more teaching and learning skills to increase your compatibility matches across the community.
            </p>
            <Link
              to="/manage-skills"
              className="inline-block px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-sm"
            >
              Manage My Skills
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {recommendations.map((rec) => (
              <RecommendationCard
                key={rec.userId}
                member={rec}
                onRequestSent={fetchDashboardData}
              />
            ))}
          </div>
        )}
      </div>

      {/* Bottom Grid: Upcoming Sessions & Active Exchanges */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Upcoming Sessions */}
        <div className="bg-white p-6 rounded-xl border border-slate-200 space-y-4 shadow-sm">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-indigo-600" />
              <span>Upcoming Learning Sessions</span>
            </h3>
            <Link
              to="/sessions"
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-800"
            >
              View calendar
            </Link>
          </div>

          {upcomingSessions.length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-500">
              No sessions scheduled currently. Connect with an active partner to arrange a session.
            </div>
          ) : (
            <div className="space-y-3">
              {upcomingSessions.map((session) => (
                <div
                  key={session.id}
                  className="p-3.5 rounded-lg border border-slate-100 bg-slate-50 flex items-center justify-between gap-3 text-xs"
                >
                  <div className="space-y-1 min-w-0">
                    <p className="font-semibold text-slate-900 truncate">{session.title}</p>
                    <p className="text-slate-500 text-[11px] flex items-center gap-2">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3 text-slate-400" />
                        {session.date} ({session.startTime} - {session.endTime})
                      </span>
                      <span>·</span>
                      <span>with {session.partner?.fullName}</span>
                    </p>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider shrink-0 ${
                      session.status === 'CONFIRMED'
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {session.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Quick Shortcuts */}
        <div className="bg-white p-6 rounded-xl border border-slate-200 space-y-4 shadow-sm">
          <h3 className="text-sm font-bold text-slate-900">Quick Actions</h3>
          <div className="grid grid-cols-2 gap-3 text-xs">
            <Link
              to="/discover"
              className="p-4 rounded-lg border border-slate-200 hover:border-indigo-400 hover:bg-indigo-50/30 transition-all flex flex-col justify-between"
            >
              <Compass className="w-5 h-5 text-indigo-600 mb-2" />
              <div>
                <span className="font-semibold block text-slate-900">Find Partners</span>
                <span className="text-[11px] text-slate-500">Search by skill or category</span>
              </div>
            </Link>

            <Link
              to="/manage-skills"
              className="p-4 rounded-lg border border-slate-200 hover:border-indigo-400 hover:bg-indigo-50/30 transition-all flex flex-col justify-between"
            >
              <Layers className="w-5 h-5 text-indigo-600 mb-2" />
              <div>
                <span className="font-semibold block text-slate-900">Update Skills</span>
                <span className="text-[11px] text-slate-500">Add teaching & learning topics</span>
              </div>
            </Link>

            <Link
              to="/messages"
              className="p-4 rounded-lg border border-slate-200 hover:border-indigo-400 hover:bg-indigo-50/30 transition-all flex flex-col justify-between"
            >
              <MessageSquare className="w-5 h-5 text-indigo-600 mb-2" />
              <div>
                <span className="font-semibold block text-slate-900">Messages</span>
                <span className="text-[11px] text-slate-500">Chat with exchange partners</span>
              </div>
            </Link>

            <Link
              to="/requests?tab=completed"
              className="p-4 rounded-lg border border-slate-200 hover:border-indigo-400 hover:bg-indigo-50/30 transition-all flex flex-col justify-between"
            >
              <CheckCircle className="w-5 h-5 text-emerald-600 mb-2" />
              <div>
                <span className="font-semibold block text-slate-900">Leave Reviews</span>
                <span className="text-[11px] text-slate-500">Rate completed exchanges</span>
              </div>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

