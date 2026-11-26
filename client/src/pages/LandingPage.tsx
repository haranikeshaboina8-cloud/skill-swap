import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRightLeft,
  Search,
  Users,
  Compass,
  CheckCircle,
  Sparkles,
  BookOpen,
  Calendar,
  MessageSquare,
  Shield,
  ChevronDown,
  ArrowRight,
} from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

export const LandingPage: React.FC = () => {
  const { user } = useAuth();
  const [categories, setCategories] = useState<any[]>([]);
  const [featuredMembers, setFeaturedMembers] = useState<any[]>([]);
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  useEffect(() => {
    // Load categories
    api.get('/skills/categories')
      .then((res) => setCategories(res.data.categories || []))
      .catch((err) => console.error(err));

    // Load real members
    api.get('/match/discover?limit=3')
      .then((res) => setFeaturedMembers(res.data.members || []))
      .catch((err) => console.error(err));
  }, []);

  const faqs = [
    {
      q: 'How does Skill Swap work without money?',
      a: 'Skill Swap operates on a pure reciprocal or peer-to-peer knowledge sharing model. You offer to teach a skill you are proficient in (e.g. Python, Graphic Design, or Spanish) in exchange for someone teaching you a skill you want to learn. No financial transactions are required.',
    },
    {
      q: 'What if I am a beginner and do not have an advanced skill to teach?',
      a: 'Everyone knows something valuable! Even foundational knowledge in a language, study methods, beginner instrument playing, local crafts, or business productivity tools is useful to someone just starting out.',
    },
    {
      q: 'How are learning sessions conducted?',
      a: 'Partners can choose between Online video meetings (via Google Meet, Zoom, or Jitsi links) or In-Person sessions at local study spaces or cafes, depending on their shared preferences.',
    },
    {
      q: 'How does the platform ensure safety and trust?',
      a: 'We provide community guidelines, verified profile reviews after completed exchanges, user blocking, and an active moderation reporting queue. Private messages and contact info are only accessible between mutual exchange partners.',
    },
  ];

  return (
    <div className="space-y-20 pb-16">
      {/* Hero Section */}
      <section className="pt-16 pb-12 sm:pt-24 sm:pb-16 text-center max-w-4xl mx-auto px-4">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-100 mb-6">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Peer-to-Peer Knowledge Exchange</span>
        </div>

        <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-slate-900 leading-[1.15]">
          Your Skills Have Value.{' '}
          <span className="text-indigo-600 block sm:inline">Share Them. Learn More.</span>
        </h1>

        <p className="mt-5 text-base sm:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
          Connect with people who have the skills you want to learn, and share what you already know.
          Build meaningful learning relationships through mutual skill exchange.
        </p>

        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            to={user ? "/dashboard" : "/register"}
            className="w-full sm:w-auto px-6 py-3 rounded-lg text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 shadow-sm transition-all"
          >
            {user ? "Go to Dashboard" : "Get Started — It's Free"}
          </Link>
          <Link
            to="/discover"
            className="w-full sm:w-auto px-6 py-3 rounded-lg text-sm font-semibold text-slate-700 hover:text-slate-900 bg-white border border-slate-300 hover:bg-slate-50 transition-all"
          >
            Explore Community
          </Link>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-xs font-bold uppercase tracking-wider text-indigo-600 mb-2">
            The Exchange Workflow
          </h2>
          <h3 className="text-2xl sm:text-3xl font-bold text-slate-900">How Skill Swap Works</h3>
          <p className="mt-2 text-sm text-slate-600">
            A structured, reliable framework for discovering learning partners and sharing expertise.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-6 relative">
          {[
            {
              step: '01',
              title: 'Create Profile',
              desc: 'Set up your background, bio, learning format preferences, and availability schedule.',
            },
            {
              step: '02',
              title: 'Share Skills to Teach',
              desc: 'List skills you are comfortable sharing, along with your proficiency level.',
            },
            {
              step: '03',
              title: 'Add Skills to Learn',
              desc: 'Specify the topics you wish to acquire and your target learning goals.',
            },
            {
              step: '04',
              title: 'Discover Matches',
              desc: 'Our recommendation engine identifies reciprocal and complementary learning partners.',
            },
            {
              step: '05',
              title: 'Exchange Knowledge',
              desc: 'Connect via private messaging, schedule sessions, and leave reviews after completing swaps.',
            },
          ].map((item, idx) => (
            <div
              key={item.step}
              className="bg-white p-5 rounded-xl border border-slate-200 relative flex flex-col justify-between shadow-sm"
            >
              <div>
                <span className="text-2xl font-bold text-indigo-200 block mb-3 font-mono">
                  {item.step}
                </span>
                <h4 className="text-sm font-bold text-slate-900 mb-1.5">{item.title}</h4>
                <p className="text-xs text-slate-600 leading-relaxed">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Skill Categories Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-indigo-600 mb-1">
              Browse Topics
            </h2>
            <h3 className="text-2xl font-bold text-slate-900">Explore Skill Categories</h3>
          </div>
          <Link
            to="/explore-skills"
            className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 flex items-center gap-1"
          >
            <span>All Categories</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {categories.slice(0, 10).map((cat) => (
            <Link
              key={cat.id}
              to={`/discover?category=${cat.slug}`}
              className="p-4 bg-white rounded-xl border border-slate-200 hover:border-indigo-300 hover:shadow-sm transition-all group"
            >
              <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center mb-3 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                <BookOpen className="w-4 h-4" />
              </div>
              <h4 className="text-xs font-bold text-slate-900 mb-1 group-hover:text-indigo-600 transition-colors">
                {cat.name}
              </h4>
              <p className="text-[11px] text-slate-500 line-clamp-1">
                {cat._count?.offeredSkills || 0} skills offered
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Community Members (Real Database Users) */}
      {featuredMembers.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <h2 className="text-xs font-bold uppercase tracking-wider text-indigo-600 mb-2">
              Our Community
            </h2>
            <h3 className="text-2xl font-bold text-slate-900">Featured Learning Partners</h3>
            <p className="mt-1 text-xs text-slate-600">
              Real members currently sharing their skills and learning new abilities.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {featuredMembers.map((member) => (
              <div
                key={member.userId}
                className="bg-white p-5 rounded-xl border border-slate-200 flex flex-col justify-between shadow-sm"
              >
                <div>
                  <div className="flex items-center gap-3 mb-3">
                    {member.avatarUrl ? (
                      <img
                        src={member.avatarUrl}
                        alt={member.fullName}
                        className="w-12 h-12 rounded-full object-cover border border-slate-200"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-full bg-indigo-100 text-indigo-700 font-bold text-sm flex items-center justify-center">
                        {member.fullName ? member.fullName[0].toUpperCase() : 'U'}
                      </div>
                    )}
                    <div>
                      <h4 className="text-sm font-bold text-slate-900">{member.fullName}</h4>
                      <p className="text-xs text-slate-500">
                        {member.location || 'Remote'} · {member.completedExchanges} swaps
                      </p>
                    </div>
                  </div>

                  {member.bio && (
                    <p className="text-xs text-slate-600 line-clamp-2 mb-4 leading-relaxed">
                      {member.bio}
                    </p>
                  )}

                  <div className="space-y-2 text-xs mb-4">
                    <div>
                      <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block mb-1">
                        Offers
                      </span>
                      <div className="flex flex-wrap gap-1">
                        {member.offeredSkills.slice(0, 3).map((s: any) => (
                          <span
                            key={s.name}
                            className="px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 font-medium text-[11px]"
                          >
                            {s.name}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div>
                      <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block mb-1">
                        Wants to learn
                      </span>
                      <div className="flex flex-wrap gap-1">
                        {member.wantedSkills.slice(0, 3).map((s: any) => (
                          <span
                            key={s.name}
                            className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-[11px]"
                          >
                            {s.name}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                <Link
                  to={`/profile/${member.username}`}
                  className="w-full py-2 text-center text-xs font-semibold text-indigo-600 hover:text-indigo-800 bg-indigo-50/50 hover:bg-indigo-50 rounded-lg transition-colors border border-indigo-100"
                >
                  View Profile & Skills
                </Link>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Community Benefits */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-slate-900 text-white rounded-2xl p-8 sm:p-12">
          <div className="max-w-2xl mb-8">
            <h3 className="text-2xl font-bold tracking-tight">
              Why Learn Through Peer-to-Peer Skill Swapping?
            </h3>
            <p className="mt-2 text-sm text-slate-400">
              Direct, 1-on-1 human learning is faster, more engaging, and mutually empowering.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 text-xs">
            <div className="space-y-2">
              <div className="w-7 h-7 rounded bg-indigo-600/40 text-indigo-400 flex items-center justify-center font-bold">
                ✓
              </div>
              <h4 className="font-semibold text-sm text-slate-200">No Expensive Course Fees</h4>
              <p className="text-slate-400 leading-relaxed">
                Learn directly without spending thousands on subscriptions or pre-recorded bootcamps.
              </p>
            </div>

            <div className="space-y-2">
              <div className="w-7 h-7 rounded bg-indigo-600/40 text-indigo-400 flex items-center justify-center font-bold">
                ✓
              </div>
              <h4 className="font-semibold text-sm text-slate-200">Share Your Existing Knowledge</h4>
              <p className="text-slate-400 leading-relaxed">
                Solidify what you know by teaching others. Teaching is the best way to master any subject.
              </p>
            </div>

            <div className="space-y-2">
              <div className="w-7 h-7 rounded bg-indigo-600/40 text-indigo-400 flex items-center justify-center font-bold">
                ✓
              </div>
              <h4 className="font-semibold text-sm text-slate-200">Reciprocal Relationships</h4>
              <p className="text-slate-400 leading-relaxed">
                Both participants are equally invested in the success of the exchange.
              </p>
            </div>

            <div className="space-y-2">
              <div className="w-7 h-7 rounded bg-indigo-600/40 text-indigo-400 flex items-center justify-center font-bold">
                ✓
              </div>
              <h4 className="font-semibold text-sm text-slate-200">Tailored Practical Practice</h4>
              <p className="text-slate-400 leading-relaxed">
                Work on real problems, get immediate feedback, and ask specific questions.
              </p>
            </div>

            <div className="space-y-2">
              <div className="w-7 h-7 rounded bg-indigo-600/40 text-indigo-400 flex items-center justify-center font-bold">
                ✓
              </div>
              <h4 className="font-semibold text-sm text-slate-200">Flexible Scheduling</h4>
              <p className="text-slate-400 leading-relaxed">
                Coordinate dates, times, and meeting formats that fit your personal schedule.
              </p>
            </div>

            <div className="space-y-2">
              <div className="w-7 h-7 rounded bg-indigo-600/40 text-indigo-400 flex items-center justify-center font-bold">
                ✓
              </div>
              <h4 className="font-semibold text-sm text-slate-200">Safe Community Environment</h4>
              <p className="text-slate-400 leading-relaxed">
                Transparent feedback, verified reviews, and dedicated moderation controls.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="max-w-3xl mx-auto px-4">
        <div className="text-center mb-8">
          <h2 className="text-xs font-bold uppercase tracking-wider text-indigo-600 mb-1">
            Questions & Answers
          </h2>
          <h3 className="text-2xl font-bold text-slate-900">Frequently Asked Questions</h3>
        </div>

        <div className="space-y-3">
          {faqs.map((faq, idx) => (
            <div
              key={idx}
              className="bg-white rounded-xl border border-slate-200 overflow-hidden"
            >
              <button
                onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                className="w-full px-5 py-4 text-left flex items-center justify-between text-sm font-semibold text-slate-900 hover:text-indigo-600 transition-colors"
              >
                <span>{faq.q}</span>
                <ChevronDown
                  className={`w-4 h-4 text-slate-400 transition-transform ${
                    openFaq === idx ? 'rotate-180 text-indigo-600' : ''
                  }`}
                />
              </button>
              {openFaq === idx && (
                <div className="px-5 pb-4 text-xs text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
                  {faq.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Call to Action */}
      <section className="text-center max-w-2xl mx-auto px-4">
        <h3 className="text-2xl font-bold text-slate-900">Ready to Share and Learn?</h3>
        <p className="mt-2 text-xs text-slate-600">
          Join Skill Swap today and connect with learning partners around the world.
        </p>
        <div className="mt-6">
          <Link
            to="/register"
            className="px-6 py-3 rounded-lg text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 shadow-sm transition-colors inline-block"
          >
            Create Your Account
          </Link>
        </div>
      </section>
    </div>
  );
};

