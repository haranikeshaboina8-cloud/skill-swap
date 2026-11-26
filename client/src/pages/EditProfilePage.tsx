import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  User,
  Lock,
  Eye,
  EyeOff,
  Upload,
  CheckCircle,
  AlertCircle,
  Trash2,
  AlertTriangle,
  ExternalLink,
  MapPin,
  Sparkles,
} from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

export const EditProfilePage: React.FC = () => {
  const { user, logout, refreshUser } = useAuth();
  const navigate = useNavigate();

  // Helper safe parser
  const safeParseJSON = (jsonString: string | null | undefined, fallback: string[]): string[] => {
    if (!jsonString) return fallback;
    try {
      const parsed = JSON.parse(jsonString);
      return Array.isArray(parsed) ? parsed : fallback;
    } catch {
      return fallback;
    }
  };

  const [fullName, setFullName] = useState(user?.profile?.fullName || '');
  const [bio, setBio] = useState(user?.profile?.bio || '');
  const [location, setLocation] = useState(user?.profile?.location || '');
  const [interests, setInterests] = useState(user?.profile?.interests || '');
  const [preferredFormat, setPreferredFormat] = useState<'ONLINE' | 'IN_PERSON' | 'EITHER'>(
    user?.profile?.preferredFormat || 'EITHER'
  );
  const [hideLocation, setHideLocation] = useState(user?.profile?.hideLocation || false);
  const [hideAvailability, setHideAvailability] = useState(user?.profile?.hideAvailability || false);
  const [selectedDays, setSelectedDays] = useState<string[]>(() =>
    safeParseJSON(user?.profile?.availabilityDays, ['MONDAY', 'WEDNESDAY', 'SATURDAY'])
  );
  const [selectedTimes, setSelectedTimes] = useState<string[]>(() =>
    safeParseJSON(user?.profile?.availabilityTimes, ['EVENING'])
  );

  // Avatar Upload & Local Preview
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);

  // Password Change State
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);

  const [profileLoading, setProfileLoading] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [profileMsg, setProfileMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [passwordMsg, setPasswordMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    if (user?.profile) {
      setFullName(user.profile.fullName || '');
      setBio(user.profile.bio || '');
      setLocation(user.profile.location || '');
      setInterests(user.profile.interests || '');
      setPreferredFormat(user.profile.preferredFormat || 'EITHER');
      setHideLocation(user.profile.hideLocation || false);
      setHideAvailability(user.profile.hideAvailability || false);
      setSelectedDays(safeParseJSON(user.profile.availabilityDays, ['MONDAY', 'WEDNESDAY', 'SATURDAY']));
      setSelectedTimes(safeParseJSON(user.profile.availabilityTimes, ['EVENING']));
    }
  }, [user]);

  // Clean up object URL on unmount or file change
  useEffect(() => {
    if (avatarFile) {
      const objectUrl = URL.createObjectURL(avatarFile);
      setAvatarPreview(objectUrl);
      return () => URL.revokeObjectURL(objectUrl);
    } else {
      setAvatarPreview(null);
    }
  }, [avatarFile]);

  const toggleDay = (day: string) => {
    setSelectedDays(prev => prev.includes(day) ? prev.filter(d => d !== day) : [...prev, day]);
  };

  const toggleTime = (time: string) => {
    setSelectedTimes(prev => prev.includes(time) ? prev.filter(t => t !== time) : [...prev, time]);
  };

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileLoading(true);
    setProfileMsg(null);

    try {
      // 1. Update text fields
      await api.put('/users/profile', {
        fullName: fullName.trim(),
        bio: bio.trim() || null,
        location: location.trim() || null,
        interests: interests.trim() || null,
        preferredFormat,
        availabilityDays: selectedDays,
        availabilityTimes: selectedTimes,
        hideLocation,
        hideAvailability,
      });

      // 2. Upload avatar if selected
      if (avatarFile) {
        const formData = new FormData();
        formData.append('avatar', avatarFile);
        await api.post('/users/avatar', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        setAvatarFile(null);
      }

      await refreshUser();
      setProfileMsg({ type: 'success', text: 'Profile updated successfully!' });
    } catch (err: any) {
      setProfileMsg({ type: 'error', text: err.response?.data?.error || 'Failed to update profile.' });
    } finally {
      setProfileLoading(false);
    }
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      setPasswordMsg({ type: 'error', text: 'New passwords do not match.' });
      return;
    }
    if (newPassword.length < 6) {
      setPasswordMsg({ type: 'error', text: 'New password must be at least 6 characters.' });
      return;
    }

    setPasswordLoading(true);
    setPasswordMsg(null);

    try {
      await api.post('/auth/change-password', {
        currentPassword,
        newPassword,
        confirmPassword,
      });
      setPasswordMsg({ type: 'success', text: 'Password changed successfully!' });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err: any) {
      setPasswordMsg({ type: 'error', text: err.response?.data?.error || 'Failed to update password.' });
    } finally {
      setPasswordLoading(false);
    }
  };

  const handleDeactivate = async () => {
    if (!window.confirm('Are you sure you want to deactivate your account? You will be signed out.')) return;
    try {
      await api.post('/auth/deactivate');
      logout();
      navigate('/');
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteAccount = async () => {
    const confirmation = window.prompt('WARNING: This permanently removes your account, skills, and history. Type "DELETE" to confirm:');
    if (confirmation !== 'DELETE') return;
    try {
      await api.delete('/auth/delete-account');
      logout();
      navigate('/');
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Profile & Account Settings</h1>
          <p className="text-xs text-slate-500 mt-1">
            Update your public profile, availability schedule, security credentials, and privacy settings.
          </p>
        </div>

        {user?.profile?.username && (
          <Link
            to={`/profile/${user.profile.username}`}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-lg transition-colors border border-indigo-200 self-start sm:self-auto"
          >
            <span>View Public Profile</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
        )}
      </div>

      {/* Main Profile Form */}
      <form onSubmit={handleProfileSubmit} className="bg-white p-6 sm:p-8 rounded-xl border border-slate-200 shadow-sm space-y-6">
        <h2 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-3 flex items-center gap-2">
          <User className="w-4 h-4 text-indigo-600" />
          <span>Profile Information</span>
        </h2>

        {profileMsg && (
          <div
            className={`p-3 rounded-lg text-xs flex items-center gap-2 ${profileMsg.type === 'success'
              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
              : 'bg-red-50 text-red-700 border border-red-200'
              }`}
          >
            {profileMsg.type === 'success' ? <CheckCircle className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
            <span>{profileMsg.text}</span>
          </div>
        )}

        {/* Avatar Upload with Live Preview */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-2">Profile Picture</label>
          <div className="flex items-center gap-4">
            {avatarPreview ? (
              <img
                src={avatarPreview}
                alt="New Preview"
                className="w-16 h-16 rounded-full object-cover border-2 border-indigo-500 shadow-sm"
              />
            ) : user?.profile?.avatarUrl ? (
              <img
                src={user.profile.avatarUrl}
                alt="Current Avatar"
                className="w-16 h-16 rounded-full object-cover border border-slate-200 shadow-sm"
              />
            ) : (
              <div className="w-16 h-16 rounded-full bg-indigo-100 text-indigo-700 font-bold text-lg flex items-center justify-center border border-slate-200">
                {fullName ? fullName[0].toUpperCase() : 'U'}
              </div>
            )}

            <div className="space-y-1">
              <label className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer transition-colors border border-slate-200">
                <Upload className="w-3.5 h-3.5" />
                <span>Choose New Image</span>
                <input
                  type="file"
                  accept="image/png, image/jpeg, image/webp, image/gif"
                  onChange={(e) => setAvatarFile(e.target.files?.[0] || null)}
                  className="hidden"
                />
              </label>
              {avatarFile && (
                <p className="text-[11px] text-indigo-600 font-medium">
                  Selected: {avatarFile.name} (will save on submit)
                </p>
              )}
              <p className="text-[10px] text-slate-400">JPG, PNG, WebP or GIF. Max 5MB.</p>
            </div>
          </div>
        </div>

        {/* Full Name & Location */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
              className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Location</label>
            <div className="relative">
              <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. Austin, TX or Remote"
                className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              />
            </div>
          </div>
        </div>

        {/* Biography */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Biography</label>
          <textarea
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            rows={3}
            placeholder="Share your background, educational interests, and learning philosophy..."
            className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
          />
        </div>

        {/* Interests & Hobbies */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            General Interests & Hobbies (Comma-separated)
          </label>
          <div className="relative">
            <Sparkles className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={interests}
              onChange={(e) => setInterests(e.target.value)}
              placeholder="e.g. Web Development, Open Source, Photography, Hiking"
              className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
            />
          </div>
        </div>

        {/* Preferred Learning Format */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Preferred Learning Format</label>
          <select
            value={preferredFormat}
            onChange={(e) => setPreferredFormat(e.target.value as any)}
            className="w-full sm:w-64 px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none"
          >
            <option value="ONLINE">Online Video Calls</option>
            <option value="IN_PERSON">In-Person</option>
            <option value="EITHER">Either Online or In-Person</option>
          </select>
        </div>

        {/* Availability Schedule */}
        <div className="space-y-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Available Days</label>
            <div className="flex flex-wrap gap-1.5">
              {['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY'].map((day) => (
                <button
                  key={day}
                  type="button"
                  onClick={() => toggleDay(day)}
                  className={`px-3 py-1 rounded text-[11px] font-medium transition-colors ${
                    selectedDays.includes(day)
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {day.slice(0, 3)}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Available Times</label>
            <div className="flex flex-wrap gap-1.5">
              {['MORNING', 'AFTERNOON', 'EVENING'].map((time) => (
                <button
                  key={time}
                  type="button"
                  onClick={() => toggleTime(time)}
                  className={`px-3 py-1 rounded text-[11px] font-medium transition-colors ${
                    selectedTimes.includes(time)
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {time}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Privacy Toggles */}
        <div className="pt-3 border-t border-slate-100 space-y-2">
          <h3 className="text-xs font-semibold text-slate-700">Privacy Controls</h3>
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="hideLoc"
              checked={hideLocation}
              onChange={(e) => setHideLocation(e.target.checked)}
              className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
            />
            <label htmlFor="hideLoc" className="text-xs text-slate-600 cursor-pointer">
              Hide my location from public profile visitors
            </label>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="hideAvail"
              checked={hideAvailability}
              onChange={(e) => setHideAvailability(e.target.checked)}
              className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
            />
            <label htmlFor="hideAvail" className="text-xs text-slate-600 cursor-pointer">
              Hide my weekly schedule from non-connected members
            </label>
          </div>
        </div>

        <div className="pt-2 flex justify-end">
          <button
            type="submit"
            disabled={profileLoading}
            className="px-5 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-sm disabled:opacity-50 transition-colors"
          >
            {profileLoading ? 'Saving...' : 'Save Profile Changes'}
          </button>
        </div>
      </form>

      {/* Security: Change Password */}
      <form onSubmit={handlePasswordSubmit} className="bg-white p-6 sm:p-8 rounded-xl border border-slate-200 shadow-sm space-y-4">
        <h2 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-3 flex items-center gap-2">
          <Lock className="w-4 h-4 text-indigo-600" />
          <span>Change Password</span>
        </h2>

        {passwordMsg && (
          <div
            className={`p-3 rounded-lg text-xs flex items-center gap-2 ${passwordMsg.type === 'success'
              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
              : 'bg-red-50 text-red-700 border border-red-200'
              }`}
          >
            {passwordMsg.type === 'success' ? <CheckCircle className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
            <span>{passwordMsg.text}</span>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Current Password</label>
            <div className="relative">
              <input
                type={showCurrentPassword ? 'text' : 'password'}
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                required
                className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 pr-8"
              />
              <button
                type="button"
                onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600"
              >
                {showCurrentPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">New Password</label>
            <div className="relative">
              <input
                type={showNewPassword ? 'text' : 'password'}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
                placeholder="Min 6 characters"
                className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 pr-8"
              />
              <button
                type="button"
                onClick={() => setShowNewPassword(!showNewPassword)}
                className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600"
              >
                {showNewPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Confirm New Password</label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              placeholder="Repeat new password"
              className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
            />
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={passwordLoading}
            className="px-4 py-2 text-xs font-semibold text-slate-700 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-lg disabled:opacity-50 transition-colors"
          >
            {passwordLoading ? 'Updating...' : 'Update Password'}
          </button>
        </div>
      </form>

      {/* Danger Zone: Deactivate & Delete Account */}
      <div className="bg-red-50/50 p-6 rounded-xl border border-red-200 space-y-4">
        <h2 className="text-sm font-bold text-red-900 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-red-600" />
          <span>Danger Zone</span>
        </h2>
        <p className="text-xs text-red-700">
          Deactivating or deleting your account will terminate any active skill swaps.
        </p>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button
            type="button"
            onClick={handleDeactivate}
            className="px-4 py-2 text-xs font-semibold text-red-700 bg-white border border-red-300 hover:bg-red-50 rounded-lg transition-colors"
          >
            Deactivate Account
          </button>
          <button
            type="button"
            onClick={handleDeleteAccount}
            className="px-4 py-2 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors flex items-center gap-1.5 shadow-sm"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Delete Account Permanently
          </button>
        </div>
      </div>
    </div>
  );
};
