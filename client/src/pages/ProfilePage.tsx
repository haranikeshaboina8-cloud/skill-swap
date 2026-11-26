import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  MapPin,
  Calendar,
  Star,
  CheckCircle,
  ArrowRightLeft,
  Shield,
  ShieldAlert,
  Edit,
  Clock,
  Sparkles,
  BookOpen,
} from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { RequestModal } from '../components/RequestModal';
import { ReportModal } from '../components/ReportModal';

export const ProfilePage: React.FC = () => {
  const { username } = useParams<{ username: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [profileData, setProfileData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [requestModalOpen, setRequestModalOpen] = useState(false);
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [isBlocked, setIsBlocked] = useState(false);

  const fetchProfile = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get(`/users/profile/${username}`);
      setProfileData(res.data);
      setIsBlocked(res.data.profile.isBlocked);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Profile not found.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, [username]);

  const handleToggleBlock = async () => {
    if (!profileData?.profile?.userId) return;
    try {
      if (isBlocked) {
        await api.delete(`/users/block/${profileData.profile.userId}`);
        setIsBlocked(false);
      } else {
        if (!window.confirm(`Block ${profileData.profile.fullName}? You won't see their messages or recommendations.`)) return;
        await api.post(`/users/block/${profileData.profile.userId}`);
        setIsBlocked(true);
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return <div className="py-20 text-center text-xs text-slate-500">Loading user profile...</div>;
  }

  if (error || !profileData) {
    return (
      <div className="max-w-md mx-auto py-20 text-center space-y-3">
        <h2 className="text-base font-bold text-slate-900">Profile Unavailable</h2>
        <p className="text-xs text-slate-500">{error || 'This user does not exist or has been deactivated.'}</p>
        <Link to="/discover" className="text-xs text-indigo-600 font-semibold underline">
          Back to Community Directory
        </Link>
      </div>
    );
  }

  const { profile, offeredSkills, wantedSkills, reviews } = profileData;
  const isOwnProfile = user?.id === profile.userId;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Profile Header Card */}
      <div className="bg-white p-6 sm:p-8 rounded-xl border border-slate-200 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-6">
          <div className="flex items-start gap-4 sm:gap-6">
            {profile.avatarUrl ? (
              <img
                src={profile.avatarUrl}
                alt={profile.fullName}
                className="w-20 h-20 rounded-full object-cover border-2 border-slate-200 shadow-sm"
              />
            ) : (
              <div className="w-20 h-20 rounded-full bg-indigo-100 text-indigo-700 font-bold text-2xl flex items-center justify-center border-2 border-slate-200">
                {profile.fullName ? profile.fullName[0].toUpperCase() : 'U'}
              </div>
            )}

            <div className="space-y-1">
              <h1 className="text-xl sm:text-2xl font-bold text-slate-900">{profile.fullName}</h1>
              <p className="text-xs text-slate-500 font-medium">@{profile.username}</p>

              <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600 pt-2">
                {profile.location && (
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                    {profile.location}
                  </span>
                )}
                <span className="flex items-center gap-1">
                  <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                  <strong>{profile.averageRating > 0 ? profile.averageRating.toFixed(1) : 'New'}</strong>{' '}
                  ({reviews.length} reviews)
                </span>
                <span className="flex items-center gap-1">
                  <CheckCircle className="w-3.5 h-3.5 text-emerald-500" />
                  <strong>{profile.completedExchanges}</strong> exchanges completed
                </span>
                <span className="text-slate-400">
                  Member since {new Date(profile.memberSince).toLocaleDateString(undefined, { year: 'numeric', month: 'short' })}
                </span>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2 self-start">
            {isOwnProfile ? (
              <Link
                to="/edit-profile"
                className="px-4 py-2 text-xs font-semibold text-slate-700 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-lg flex items-center gap-1.5 transition-colors"
              >
                <Edit className="w-3.5 h-3.5" />
                Edit Profile
              </Link>
            ) : (
              <>
                <button
                  onClick={() => setRequestModalOpen(true)}
                  disabled={isBlocked}
                  className="px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-sm flex items-center gap-1.5 transition-colors disabled:opacity-50"
                >
                  <ArrowRightLeft className="w-3.5 h-3.5" />
                  Request Skill Swap
                </button>
                <button
                  onClick={handleToggleBlock}
                  className="p-2 text-xs text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg border border-slate-200 transition-colors"
                  title={isBlocked ? 'Unblock user' : 'Block user'}
                >
                  <Shield className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setReportModalOpen(true)}
                  className="p-2 text-xs text-slate-400 hover:text-amber-600 hover:bg-amber-50 rounded-lg border border-slate-200 transition-colors"
                  title="Report user"
                >
                  <ShieldAlert className="w-4 h-4" />
                </button>
              </>
            )}
          </div>
        </div>

        {/* Bio */}
        {profile.bio && (
          <div className="pt-2 border-t border-slate-100">
            <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">About</h3>
            <p className="text-xs text-slate-700 leading-relaxed max-w-3xl">{profile.bio}</p>
          </div>
        )}

        {/* Preferences & Availability */}
        <div className="pt-2 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div>
            <span className="text-slate-500 block mb-1 font-medium">Preferred Learning Format:</span>
            <span className="font-semibold text-slate-800">
              {profile.preferredFormat === 'ONLINE'
                ? 'Online Video Calls'
                : profile.preferredFormat === 'IN_PERSON'
                ? 'In-Person Meetings'
                : 'Flexible (Either Online or In-Person)'}
            </span>
          </div>

          {profile.availabilityDays && profile.availabilityDays.length > 0 && (
            <div>
              <span className="text-slate-500 block mb-1 font-medium">Availability Schedule:</span>
              <span className="text-slate-800">
                {profile.availabilityDays.map((d: string) => d.slice(0, 3)).join(', ')}
                {profile.availabilityTimes?.length > 0 ? ` (${profile.availabilityTimes.join(', ').toLowerCase()})` : ''}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Skills Matrix (Offered & Wanted) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Offered Skills */}
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-indigo-600" />
            <h2 className="text-sm font-bold text-slate-900">Skills {profile.fullName} Can Teach</h2>
          </div>

          {offeredSkills.length === 0 ? (
            <p className="text-xs text-slate-400">No teaching skills listed yet.</p>
          ) : (
            <div className="space-y-3">
              {offeredSkills.map((s: any) => (
                <div key={s.id} className="p-3 bg-indigo-50/40 rounded-lg border border-indigo-100/60 text-xs space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900">{s.name}</span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-indigo-100 text-indigo-800 uppercase">
                      {s.proficiency}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500">Category: {s.category}</p>
                  {s.description && (
                    <p className="text-slate-600 text-[11px] leading-relaxed pt-1">{s.description}</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Wanted Skills */}
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-indigo-600" />
            <h2 className="text-sm font-bold text-slate-900">Skills Looking to Learn</h2>
          </div>

          {wantedSkills.length === 0 ? (
            <p className="text-xs text-slate-400">No learning interests listed yet.</p>
          ) : (
            <div className="space-y-3">
              {wantedSkills.map((s: any) => (
                <div key={s.id} className="p-3 bg-slate-50 rounded-lg border border-slate-200 text-xs space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900">{s.name}</span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-slate-200 text-slate-700 uppercase">
                      Target: {s.targetProficiency}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500">Category: {s.category}</p>
                  {s.learningGoals && (
                    <p className="text-slate-600 text-[11px] leading-relaxed pt-1">{s.learningGoals}</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Reviews Received */}
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
        <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
          <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
          <span>Community Reviews ({reviews.length})</span>
        </h2>

        {reviews.length === 0 ? (
          <p className="text-xs text-slate-400 py-4 text-center">
            No reviews yet. Completed skill exchanges will appear here with feedback.
          </p>
        ) : (
          <div className="divide-y divide-slate-100">
            {reviews.map((r: any) => (
              <div key={r.id} className="py-4 space-y-1.5 first:pt-0 last:pb-0">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-900">{r.reviewerName}</span>
                    <span className="text-[11px] text-slate-400">@{r.reviewerUsername}</span>
                  </div>
                  <div className="flex items-center gap-0.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className={`w-3 h-3 ${
                          r.rating >= star
                            ? 'text-amber-500 fill-amber-500'
                            : 'text-slate-300'
                        }`}
                      />
                    ))}
                  </div>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">{r.comment}</p>
                <p className="text-[10px] text-slate-400">
                  {new Date(r.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modals */}
      <RequestModal
        isOpen={requestModalOpen}
        onClose={() => setRequestModalOpen(false)}
        targetUser={{
          userId: profile.userId,
          fullName: profile.fullName,
          username: profile.username,
          offeredSkills,
          wantedSkills,
        }}
        onSuccess={() => alert('Exchange request submitted successfully!')}
      />

      <ReportModal
        isOpen={reportModalOpen}
        onClose={() => setReportModalOpen(false)}
        targetType="PROFILE"
        targetId={profile.userId}
        reportedUserId={profile.userId}
        targetLabel={`User Profile: ${profile.fullName}`}
      />
    </div>
  );
};

