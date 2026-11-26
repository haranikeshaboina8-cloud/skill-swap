import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRightLeft, ShieldCheck, Heart } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-slate-900 text-slate-400 text-sm mt-auto border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand Info */}
          <div className="space-y-4 md:col-span-1">
            <Link to="/" className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-indigo-500 flex items-center justify-center text-white">
                <ArrowRightLeft className="w-4 h-4 stroke-[2.2]" />
              </div>
              <span className="font-semibold text-lg text-white tracking-tight">
                Skill<span className="text-indigo-400">Swap</span>
              </span>
            </Link>
            <p className="text-xs text-slate-400 leading-relaxed">
              A peer-to-peer learning and skill exchange community. Connect with learners and mentors based on mutual knowledge sharing.
            </p>
            <div className="flex items-center text-xs text-slate-500 gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-500" />
              <span>Safe, verified community standards</span>
            </div>
          </div>

          {/* Explore */}
          <div>
            <h4 className="text-xs font-semibold text-white uppercase tracking-wider mb-3">Explore</h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link to="/explore-skills" className="hover:text-white transition-colors">
                  Skill Categories
                </Link>
              </li>
              <li>
                <Link to="/discover" className="hover:text-white transition-colors">
                  Community Directory
                </Link>
              </li>
              <li>
                <Link to="/how-it-works" className="hover:text-white transition-colors">
                  How Exchange Works
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-white transition-colors">
                  Join Community
                </Link>
              </li>
            </ul>
          </div>

          {/* Trust & Community */}
          <div>
            <h4 className="text-xs font-semibold text-white uppercase tracking-wider mb-3">Community & Safety</h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link to="/community-guidelines" className="hover:text-white transition-colors">
                  Community Guidelines
                </Link>
              </li>
              <li>
                <a href="#faq" className="hover:text-white transition-colors">
                  Frequently Asked Questions
                </a>
              </li>
              <li>
                <Link to="/community-guidelines#safety" className="hover:text-white transition-colors">
                  Safety Tips
                </Link>
              </li>
              <li>
                <Link to="/community-guidelines#moderation" className="hover:text-white transition-colors">
                  Reporting & Moderation
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal & About */}
          <div>
            <h4 className="text-xs font-semibold text-white uppercase tracking-wider mb-3">Platform</h4>
            <ul className="space-y-2 text-xs">
              <li>
                <span className="text-slate-400">Skill Swap Platform v1.0</span>
              </li>
              <li>
                <span className="text-slate-400">Open Exchange Protocol</span>
              </li>
              <li>
                <span className="text-slate-500">Contact: support@skillswap.local</span>
              </li>
              <li className="pt-2 text-[11px] text-slate-500">
                Built for students, professionals, and lifelong learners.
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-800 mt-10 pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500">
          <p>© {new Date().getFullYear()} Skill Swap. All rights reserved.</p>
          <div className="flex space-x-6 mt-4 sm:mt-0">
            <Link to="/community-guidelines" className="hover:text-slate-400">Privacy Notice</Link>
            <Link to="/community-guidelines" className="hover:text-slate-400">Terms of Use</Link>
            <Link to="/community-guidelines" className="hover:text-slate-400">Code of Conduct</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

