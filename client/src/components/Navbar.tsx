import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  BookOpen,
  Compass,
  MessageSquare,
  Calendar,
  Bell,
  User as UserIcon,
  LogOut,
  Shield,
  Layers,
  ArrowRightLeft,
  Menu,
  X,
  CheckCircle,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';

export const Navbar: React.FC = () => {
  const { user, stats, logout } = useAuth();
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications();
  const navigate = useNavigate();
  const location = useLocation();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [notifDropdownOpen, setNotifDropdownOpen] = useState(false);

  const notifRef = useRef<HTMLDivElement>(null);
  const userRef = useRef<HTMLDivElement>(null);

  // Close dropdowns on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setNotifDropdownOpen(false);
      }
      if (userRef.current && !userRef.current.contains(event.target as Node)) {
        setUserDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setMobileMenuOpen(false);
    setUserDropdownOpen(false);
    setNotifDropdownOpen(false);
  }, [location.pathname]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const isActive = (path: string) => location.pathname === path;

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          {/* Logo */}
          <div className="flex items-center">
            <Link to={user ? "/dashboard" : "/"} className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-lg bg-indigo-600 flex items-center justify-center text-white shadow-sm">
                <ArrowRightLeft className="w-5 h-5 stroke-[2.2]" />
              </div>
              <span className="font-semibold text-lg tracking-tight text-slate-900">
                Skill<span className="text-indigo-600">Swap</span>
              </span>
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden md:ml-8 md:flex md:space-x-1">
              {user ? (
                <>
                  <Link
                    to="/dashboard"
                    className={`inline-flex items-center px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                      isActive('/dashboard')
                        ? 'text-indigo-600 bg-indigo-50/70'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    Dashboard
                  </Link>
                  <Link
                    to="/discover"
                    className={`inline-flex items-center px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                      isActive('/discover')
                        ? 'text-indigo-600 bg-indigo-50/70'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    <Compass className="w-4 h-4 mr-1.5" />
                    Discover
                  </Link>
                  <Link
                    to="/requests"
                    className={`inline-flex items-center px-3 py-1.5 rounded-md text-sm font-medium transition-colors relative ${
                      isActive('/requests')
                        ? 'text-indigo-600 bg-indigo-50/70'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    Requests
                    {stats && stats.pendingRequestsCount > 0 && (
                      <span className="ml-1.5 inline-flex items-center px-1.5 py-0.2 rounded-full text-xs font-semibold bg-indigo-600 text-white">
                        {stats.pendingRequestsCount}
                      </span>
                    )}
                  </Link>
                  <Link
                    to="/messages"
                    className={`inline-flex items-center px-3 py-1.5 rounded-md text-sm font-medium transition-colors relative ${
                      isActive('/messages')
                        ? 'text-indigo-600 bg-indigo-50/70'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    <MessageSquare className="w-4 h-4 mr-1.5" />
                    Messages
                    {stats && stats.unreadMessagesCount > 0 && (
                      <span className="ml-1.5 inline-flex items-center px-1.5 py-0.2 rounded-full text-xs font-semibold bg-indigo-600 text-white">
                        {stats.unreadMessagesCount}
                      </span>
                    )}
                  </Link>
                  <Link
                    to="/sessions"
                    className={`inline-flex items-center px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                      isActive('/sessions')
                        ? 'text-indigo-600 bg-indigo-50/70'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    <Calendar className="w-4 h-4 mr-1.5" />
                    Sessions
                  </Link>
                  <Link
                    to="/manage-skills"
                    className={`inline-flex items-center px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                      isActive('/manage-skills')
                        ? 'text-indigo-600 bg-indigo-50/70'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    <Layers className="w-4 h-4 mr-1.5" />
                    My Skills
                  </Link>
                </>
              ) : (
                <>
                  <Link
                    to="/explore-skills"
                    className={`inline-flex items-center px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                      isActive('/explore-skills')
                        ? 'text-indigo-600 bg-indigo-50/70'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    Explore Skills
                  </Link>
                  <Link
                    to="/how-it-works"
                    className={`inline-flex items-center px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                      isActive('/how-it-works')
                        ? 'text-indigo-600 bg-indigo-50/70'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    How It Works
                  </Link>
                  <Link
                    to="/community-guidelines"
                    className={`inline-flex items-center px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                      isActive('/community-guidelines')
                        ? 'text-indigo-600 bg-indigo-50/70'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    Guidelines
                  </Link>
                </>
              )}
            </nav>
          </div>

          {/* Right Controls */}
          <div className="flex items-center space-x-3">
            {user ? (
              <>
                {/* Admin badge link */}
                {user.role === 'ADMIN' && (
                  <Link
                    to="/admin"
                    className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100 transition-colors"
                  >
                    <Shield className="w-3.5 h-3.5 mr-1" />
                    Admin
                  </Link>
                )}

                {/* Notifications Dropdown */}
                <div className="relative" ref={notifRef}>
                  <button
                    onClick={() => setNotifDropdownOpen(!notifDropdownOpen)}
                    className="p-2 rounded-md text-slate-500 hover:text-slate-700 hover:bg-slate-100 focus:outline-none relative transition-colors"
                    title="Notifications"
                    aria-label="Notifications"
                  >
                    <Bell className="w-5 h-5" />
                    {unreadCount > 0 && (
                      <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-indigo-600 ring-2 ring-white"></span>
                    )}
                  </button>

                  {notifDropdownOpen && (
                    <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-lg shadow-lg border border-slate-200 py-2 z-50">
                      <div className="px-4 py-2 border-b border-slate-100 flex items-center justify-between">
                        <span className="text-sm font-semibold text-slate-900">Notifications</span>
                        {unreadCount > 0 && (
                          <button
                            onClick={markAllAsRead}
                            className="text-xs text-indigo-600 hover:text-indigo-800 font-medium"
                          >
                            Mark all as read
                          </button>
                        )}
                      </div>

                      <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
                        {notifications.length === 0 ? (
                          <div className="py-6 text-center text-xs text-slate-500">
                            No notifications yet
                          </div>
                        ) : (
                          notifications.slice(0, 10).map((n) => (
                            <div
                              key={n.id}
                              onClick={() => {
                                if (!n.isRead) markAsRead(n.id);
                                if (n.link) navigate(n.link);
                                setNotifDropdownOpen(false);
                              }}
                              className={`p-3 text-left hover:bg-slate-50 cursor-pointer transition-colors ${
                                !n.isRead ? 'bg-indigo-50/40' : ''
                              }`}
                            >
                              <div className="flex items-start gap-2">
                                {!n.isRead && (
                                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-600 mt-1.5 shrink-0" />
                                )}
                                <div className="flex-1 min-w-0">
                                  <p className="text-xs font-semibold text-slate-800">{n.title}</p>
                                  <p className="text-xs text-slate-600 line-clamp-2 mt-0.5">{n.message}</p>
                                  <p className="text-[10px] text-slate-400 mt-1">
                                    {new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                  </p>
                                </div>
                              </div>
                            </div>
                          ))
                        )}
                      </div>

                      <div className="px-4 py-2 border-t border-slate-100 text-center">
                        <Link
                          to="/notifications"
                          onClick={() => setNotifDropdownOpen(false)}
                          className="text-xs font-medium text-indigo-600 hover:text-indigo-800"
                        >
                          View all notifications
                        </Link>
                      </div>
                    </div>
                  )}
                </div>

                {/* User Dropdown */}
                <div className="relative" ref={userRef}>
                  <button
                    onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                    className="flex items-center gap-2 p-1 rounded-full hover:ring-2 hover:ring-indigo-200 transition-all focus:outline-none"
                    aria-label="User menu"
                  >
                    {user.profile?.avatarUrl ? (
                      <img
                        src={user.profile.avatarUrl}
                        alt={user.profile.fullName}
                        className="w-8 h-8 rounded-full object-cover border border-slate-200"
                      />
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-700 font-semibold text-xs flex items-center justify-center">
                        {user.profile?.fullName ? user.profile.fullName[0].toUpperCase() : 'U'}
                      </div>
                    )}
                  </button>

                  {userDropdownOpen && (
                    <div className="absolute right-0 mt-2 w-56 bg-white rounded-lg shadow-lg border border-slate-200 py-1.5 z-50">
                      <div className="px-4 py-2 border-b border-slate-100">
                        <p className="text-sm font-semibold text-slate-900 truncate">
                          {user.profile?.fullName || 'User'}
                        </p>
                        <p className="text-xs text-slate-500 truncate">@{user.profile?.username}</p>
                      </div>

                      <Link
                        to={`/profile/${user.profile?.username}`}
                        className="flex items-center px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                      >
                        <UserIcon className="w-4 h-4 mr-2.5 text-slate-400" />
                        View Public Profile
                      </Link>

                      <Link
                        to="/edit-profile"
                        className="flex items-center px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                      >
                        <BookOpen className="w-4 h-4 mr-2.5 text-slate-400" />
                        Edit Profile & Settings
                      </Link>

                      {user.role === 'ADMIN' && (
                        <Link
                          to="/admin"
                          className="flex items-center px-4 py-2 text-xs font-medium text-amber-700 hover:bg-amber-50"
                        >
                          <Shield className="w-4 h-4 mr-2.5 text-amber-600" />
                          Admin Console
                        </Link>
                      )}

                      <div className="border-t border-slate-100 mt-1 pt-1">
                        <button
                          onClick={handleLogout}
                          className="flex items-center w-full px-4 py-2 text-xs font-medium text-red-600 hover:bg-red-50 text-left"
                        >
                          <LogOut className="w-4 h-4 mr-2.5 text-red-500" />
                          Sign Out
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="flex items-center space-x-2">
                <Link
                  to="/login"
                  className="px-3.5 py-1.5 text-sm font-medium text-slate-700 hover:text-slate-900 rounded-md hover:bg-slate-100 transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="px-3.5 py-1.5 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-md shadow-sm transition-colors"
                >
                  Join Skill Swap
                </Link>
              </div>
            )}

            {/* Mobile menu button */}
            <div className="md:hidden">
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2 rounded-md text-slate-600 hover:text-slate-900 hover:bg-slate-100 focus:outline-none"
              >
                {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 pt-2 pb-4 space-y-1">
          {user ? (
            <>
              <Link
                to="/dashboard"
                className="block px-3 py-2 rounded-md text-base font-medium text-slate-800 hover:bg-slate-50"
              >
                Dashboard
              </Link>
              <Link
                to="/discover"
                className="block px-3 py-2 rounded-md text-base font-medium text-slate-800 hover:bg-slate-50"
              >
                Discover Community
              </Link>
              <Link
                to="/requests"
                className="block px-3 py-2 rounded-md text-base font-medium text-slate-800 hover:bg-slate-50"
              >
                Exchange Requests
              </Link>
              <Link
                to="/messages"
                className="block px-3 py-2 rounded-md text-base font-medium text-slate-800 hover:bg-slate-50"
              >
                Messages
              </Link>
              <Link
                to="/sessions"
                className="block px-3 py-2 rounded-md text-base font-medium text-slate-800 hover:bg-slate-50"
              >
                Learning Sessions
              </Link>
              <Link
                to="/manage-skills"
                className="block px-3 py-2 rounded-md text-base font-medium text-slate-800 hover:bg-slate-50"
              >
                Manage My Skills
              </Link>
              <Link
                to={`/profile/${user.profile?.username}`}
                className="block px-3 py-2 rounded-md text-base font-medium text-slate-800 hover:bg-slate-50"
              >
                My Profile
              </Link>
              <Link
                to="/edit-profile"
                className="block px-3 py-2 rounded-md text-base font-medium text-slate-800 hover:bg-slate-50"
              >
                Settings
              </Link>
              {user.role === 'ADMIN' && (
                <Link
                  to="/admin"
                  className="block px-3 py-2 rounded-md text-base font-medium text-amber-700 hover:bg-amber-50"
                >
                  Admin Console
                </Link>
              )}
              <button
                onClick={handleLogout}
                className="w-full text-left block px-3 py-2 rounded-md text-base font-medium text-red-600 hover:bg-red-50"
              >
                Sign Out
              </button>
            </>
          ) : (
            <>
              <Link
                to="/explore-skills"
                className="block px-3 py-2 rounded-md text-base font-medium text-slate-800 hover:bg-slate-50"
              >
                Explore Skills
              </Link>
              <Link
                to="/how-it-works"
                className="block px-3 py-2 rounded-md text-base font-medium text-slate-800 hover:bg-slate-50"
              >
                How It Works
              </Link>
              <Link
                to="/community-guidelines"
                className="block px-3 py-2 rounded-md text-base font-medium text-slate-800 hover:bg-slate-50"
              >
                Community Guidelines
              </Link>
              <Link
                to="/login"
                className="block px-3 py-2 rounded-md text-base font-medium text-slate-800 hover:bg-slate-50"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="block px-3 py-2 rounded-md text-base font-medium text-indigo-600 hover:bg-indigo-50"
              >
                Join Skill Swap
              </Link>
            </>
          )}
        </div>
      )}
    </header>
  );
};

