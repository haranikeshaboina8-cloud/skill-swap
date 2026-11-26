import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRightLeft, UserCheck, Search, MessageSquare, Calendar, Award } from 'lucide-react';

export const HowItWorksPage: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-12">
      <div className="text-center space-y-3">
        <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight">
          How Skill Swap Works
        </h1>
        <p className="text-base text-slate-600 max-w-2xl mx-auto">
          Skill Swap enables people to learn from one another by exchanging knowledge rather than currency.
        </p>
      </div>

      <div className="space-y-8">
        <div className="bg-white p-6 rounded-xl border border-slate-200 space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-indigo-100 text-indigo-700 font-bold flex items-center justify-center text-sm">
              1
            </div>
            <h2 className="text-base font-bold text-slate-900">Define Your Profile & Knowledge</h2>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed pl-11">
            After registering, you specify skills you can comfortably teach (along with your proficiency level: Beginner, Intermediate, Advanced, or Expert) and skills you want to learn. You also set your preferred learning format (Online, In Person, or Either) and your weekly availability.
          </p>
        </div>

        <div className="bg-white p-6 rounded-xl border border-slate-200 space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-indigo-100 text-indigo-700 font-bold flex items-center justify-center text-sm">
              2
            </div>
            <h2 className="text-base font-bold text-slate-900">Intelligent Reciprocal Matching</h2>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed pl-11">
            The platform algorithm actively pairs complementary skills. If you teach Python and want to learn Graphic Design, and another user teaches Graphic Design and wants Python, the system identifies a direct reciprocal match with high compatibility scoring.
          </p>
        </div>

        <div className="bg-white p-6 rounded-xl border border-slate-200 space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-indigo-100 text-indigo-700 font-bold flex items-center justify-center text-sm">
              3
            </div>
            <h2 className="text-base font-bold text-slate-900">Send & Accept Exchange Requests</h2>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed pl-11">
            You can initiate a request specifying which skill you will provide and which skill you want to receive, along with a personal note. The receiving user can review your profile and either accept or decline the proposal.
          </p>
        </div>

        <div className="bg-white p-6 rounded-xl border border-slate-200 space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-indigo-100 text-indigo-700 font-bold flex items-center justify-center text-sm">
              4
            </div>
            <h2 className="text-base font-bold text-slate-900">Private Messaging & Session Scheduling</h2>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed pl-11">
            Once a request is accepted, a secure private conversation opens between the two members. You can arrange schedules and propose structured learning sessions with specific agendas, time ranges, and meeting links.
          </p>
        </div>

        <div className="bg-white p-6 rounded-xl border border-slate-200 space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-indigo-100 text-indigo-700 font-bold flex items-center justify-center text-sm">
              5
            </div>
            <h2 className="text-base font-bold text-slate-900">Completion & Verified Reviews</h2>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed pl-11">
            After learning sessions have taken place, participants mark the exchange as completed. Both users can then submit a 1 to 5 star rating and written review, helping establish reputation and community trust.
          </p>
        </div>
      </div>

      <div className="text-center pt-6">
        <Link
          to="/register"
          className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm rounded-lg shadow-sm transition-colors inline-block"
        >
          Join Skill Swap Today
        </Link>
      </div>
    </div>
  );
};

