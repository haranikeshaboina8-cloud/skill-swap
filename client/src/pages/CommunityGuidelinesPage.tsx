import React from 'react';
import { ShieldCheck, Users, HeartHandshake, AlertTriangle, EyeOff } from 'lucide-react';

export const CommunityGuidelinesPage: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-10">
      <div className="space-y-3">
        <h1 className="text-3xl font-bold text-slate-900 tracking-tight">
          Community Guidelines & Safety
        </h1>
        <p className="text-sm text-slate-600 leading-relaxed">
          Skill Swap is a supportive, safe, and collaborative learning environment.
          These standards ensure that every exchange is respectful, productive, and trustworthy.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-xl border border-slate-200 space-y-3">
          <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <HeartHandshake className="w-4 h-4" />
          </div>
          <h3 className="text-sm font-bold text-slate-900">1. Mutual Respect & Reliability</h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            Honor scheduled sessions and be punctual. If you need to reschedule or cancel, give your partner ample notice through the session scheduling tool.
          </p>
        </div>

        <div className="bg-white p-6 rounded-xl border border-slate-200 space-y-3">
          <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <ShieldCheck className="w-4 h-4" />
          </div>
          <h3 className="text-sm font-bold text-slate-900">2. No Commercial Solicitation</h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            Skill Swap is strictly non-monetary. Asking for payment, promoting paid courses, or recruiting for commercial businesses is strictly prohibited and subject to account suspension.
          </p>
        </div>

        <div className="bg-white p-6 rounded-xl border border-slate-200 space-y-3">
          <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
            <EyeOff className="w-4 h-4" />
          </div>
          <h3 className="text-sm font-bold text-slate-900">3. Privacy & Personal Boundaries</h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            Never share private contact details, passwords, or financial information. Use our built-in private messaging and approved video call tools. You can also hide your location and schedule in your profile settings.
          </p>
        </div>

        <div className="bg-white p-6 rounded-xl border border-slate-200 space-y-3">
          <div className="w-8 h-8 rounded-lg bg-red-50 text-red-600 flex items-center justify-center">
            <AlertTriangle className="w-4 h-4" />
          </div>
          <h3 className="text-sm font-bold text-slate-900">4. Zero Tolerance for Harassment</h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            Hate speech, intimidation, abusive behavior, and unsolicited romantic advances are forbidden. Violations result in immediate permanent banning.
          </p>
        </div>
      </div>

      <div id="safety" className="bg-slate-50 p-6 rounded-xl border border-slate-200 space-y-3">
        <h2 className="text-base font-bold text-slate-900">Safety Controls & Moderation</h2>
        <p className="text-xs text-slate-600 leading-relaxed">
          - <strong>Blocking:</strong> You can block any member from their public profile. Blocked users cannot send exchange requests, cannot message you, and are removed from your recommendations.
        </p>
        <p className="text-xs text-slate-600 leading-relaxed">
          - <strong>Reporting:</strong> Every profile and review contains a "Report" action that escalates directly to administrator review.
        </p>
        <p className="text-xs text-slate-600 leading-relaxed">
          - <strong>Verified Reviews:</strong> Reviews can only be submitted after a skill exchange is marked completed by both participants, preventing fake reputation inflation.
        </p>
      </div>
    </div>
  );
};

