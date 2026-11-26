import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  ArrowRightLeft,
  MapPin,
  Star,
  CheckCircle2,
  Calendar,
  Monitor,
  Info,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { RequestModal } from './RequestModal';

export interface RecommendationCardProps {
  member: {
    userId: string;
    fullName: string;
    username: string;
    avatarUrl?: string | null;
    bio?: string | null;
    location?: string | null;
    preferredFormat: string;
    averageRating: number;
    completedExchanges: number;
    offeredSkills: Array<{ name: string; proficiency: string; category: string }>;
    wantedSkills: Array<{ name: string; targetProficiency?: string; category: string }>;
    compatibilityScore: number;
    isReciprocal: boolean;
    explanation?: {
      reciprocal: boolean;
      theyCanTeachYou: Array<{ name: string; proficiency: string; category: string }>;
      youCanTeachThem: Array<{ name: string; proficiency: string; category: string }>;
      formatCompatibility: { compatible: boolean; reason: string };
      availabilityCompatibility: { compatible: boolean; sharedDays: string[]; sharedTimes: string[] };
      breakdown: {
        reciprocalScore: number;
        directSkillScore: number;
        formatScore: number;
        availabilityScore: number;
        proficiencyScore: number;
      };
      summary: string;
    };
  };
  onRequestSent?: () => void;
}

export const RecommendationCard: React.FC<RecommendationCardProps> = ({ member, onRequestSent }) => {
  const [modalOpen, setModalOpen] = useState(false);
  const [showExplanation, setShowExplanation] = useState(false);

  return (
    <div className="bg-white rounded-xl border border-slate-200 hover:border-slate-300 transition-all p-5 flex flex-col justify-between shadow-sm relative">
      {/* Top Banner: Reciprocal badge or Compatibility score */}
      <div className="flex items-center justify-between mb-4">
        {member.isReciprocal ? (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/60">
            <ArrowRightLeft className="w-3.5 h-3.5" />
            Reciprocal Match
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-700">
            Teaching Partner
          </span>
        )}

        <div className="flex items-center gap-1 text-xs font-semibold text-slate-700">
          <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
          <span>{member.compatibilityScore}% Match</span>
        </div>
      </div>

      {/* Profile Header */}
      <div className="flex items-start gap-3.5 mb-3">
        {member.avatarUrl ? (
          <img
            src={member.avatarUrl}
            alt={member.fullName}
            className="w-12 h-12 rounded-full object-cover border border-slate-200 shrink-0"
          />
        ) : (
          <div className="w-12 h-12 rounded-full bg-indigo-100 text-indigo-700 font-semibold text-sm flex items-center justify-center shrink-0">
            {member.fullName ? member.fullName[0].toUpperCase() : 'U'}
          </div>
        )}

        <div className="min-w-0 flex-1">
          <Link
            to={`/profile/${member.username}`}
            className="font-semibold text-slate-900 text-sm hover:text-indigo-600 transition-colors block truncate"
          >
            {member.fullName}
          </Link>
          <div className="flex items-center gap-3 text-xs text-slate-500 mt-0.5">
            {member.location && (
              <span className="flex items-center gap-1 truncate">
                <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                {member.location}
              </span>
            )}
            <span className="flex items-center gap-1">
              <Star className="w-3 h-3 text-amber-500 fill-amber-500 shrink-0" />
              {member.averageRating > 0 ? member.averageRating.toFixed(1) : 'New'}
            </span>
          </div>
        </div>
      </div>

      {/* Bio Snippet */}
      {member.bio && (
        <p className="text-xs text-slate-600 line-clamp-2 mb-3 leading-relaxed">
          {member.bio}
        </p>
      )}

      {/* Complementary Skills Matrix */}
      <div className="space-y-2 mb-4 bg-slate-50/70 p-3 rounded-lg border border-slate-100 text-xs">
        <div>
          <span className="font-semibold text-slate-700 block mb-1">
            {member.fullName} can teach you:
          </span>
          <div className="flex flex-wrap gap-1">
            {member.offeredSkills.slice(0, 3).map((s) => (
              <span
                key={s.name}
                className="px-2 py-0.5 rounded bg-white text-indigo-700 border border-indigo-100 font-medium text-[11px]"
              >
                {s.name}
              </span>
            ))}
          </div>
        </div>

        <div>
          <span className="font-semibold text-slate-700 block mb-1">
            Looking to learn:
          </span>
          <div className="flex flex-wrap gap-1">
            {member.wantedSkills.slice(0, 3).map((s) => (
              <span
                key={s.name}
                className="px-2 py-0.5 rounded bg-white text-slate-600 border border-slate-200 text-[11px]"
              >
                {s.name}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Explainable Matching Breakdown Toggle */}
      {member.explanation && (
        <div className="mb-4">
          <button
            onClick={() => setShowExplanation(!showExplanation)}
            className="flex items-center justify-between w-full text-[11px] font-medium text-slate-500 hover:text-slate-800 py-1"
          >
            <span className="flex items-center gap-1">
              <Info className="w-3.5 h-3.5 text-indigo-500" />
              Why this match?
            </span>
            {showExplanation ? (
              <ChevronUp className="w-3.5 h-3.5" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" />
            )}
          </button>

          {showExplanation && (
            <div className="mt-1.5 p-3 bg-slate-50 rounded-lg text-xs space-y-2 border border-slate-200 animate-in fade-in duration-100">
              <p className="text-slate-700 font-medium leading-relaxed">
                {member.explanation.summary}
              </p>
              <div className="space-y-1 text-[11px] text-slate-600 pt-1 border-t border-slate-200">
                <div className="flex justify-between">
                  <span>Learning format:</span>
                  <span className="font-medium text-slate-800">
                    {member.explanation.formatCompatibility.reason}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Availability:</span>
                  <span className="font-medium text-slate-800">
                    {member.explanation.availabilityCompatibility.compatible ? 'Overlapping schedule' : 'Flexible'}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Bottom Actions */}
      <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
        <Link
          to={`/profile/${member.username}`}
          className="flex-1 py-1.5 px-3 text-center text-xs font-medium text-slate-700 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
        >
          View Profile
        </Link>
        <button
          onClick={() => setModalOpen(true)}
          className="flex-1 py-1.5 px-3 text-center text-xs font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors shadow-sm flex items-center justify-center gap-1"
        >
          <ArrowRightLeft className="w-3.5 h-3.5" />
          Request Swap
        </button>
      </div>

      {/* Modal */}
      <RequestModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        targetUser={{
          userId: member.userId,
          fullName: member.fullName,
          username: member.username,
          offeredSkills: member.offeredSkills,
          wantedSkills: member.wantedSkills,
        }}
        onSuccess={onRequestSent}
      />
    </div>
  );
};

