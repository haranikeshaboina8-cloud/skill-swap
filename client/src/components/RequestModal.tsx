import React, { useState } from 'react';
import { X, ArrowRightLeft, Send, AlertCircle, CheckCircle } from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

interface RequestModalProps {
  isOpen: boolean;
  onClose: () => void;
  targetUser: {
    userId: string;
    fullName: string;
    username: string;
    offeredSkills: Array<{ name: string; proficiency?: string; category?: string }>;
    wantedSkills?: Array<{ name: string }>;
  };
  defaultRequestedSkill?: string;
  onSuccess?: () => void;
}

export const RequestModal: React.FC<RequestModalProps> = ({
  isOpen,
  onClose,
  targetUser,
  defaultRequestedSkill,
  onSuccess,
}) => {
  const { user, refreshUser } = useAuth();

  const [offeredSkillName, setOfferedSkillName] = useState<string>(
    user?.offeredSkills[0]?.name || ''
  );
  const [requestedSkillName, setRequestedSkillName] = useState<string>(
    defaultRequestedSkill || targetUser.offeredSkills[0]?.name || ''
  );
  const [message, setMessage] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<boolean>(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!offeredSkillName || !requestedSkillName) {
      setError('Please select both a skill you can teach and a skill you want to learn.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      await api.post('/requests', {
        receiverId: targetUser.userId,
        offeredSkillName,
        requestedSkillName,
        message,
      });

      setSuccess(true);
      await refreshUser();
      setTimeout(() => {
        setSuccess(false);
        onClose();
        if (onSuccess) onSuccess();
      }, 1500);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to send exchange request. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
      <div className="bg-white rounded-xl shadow-xl border border-slate-200 w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-600">
              <ArrowRightLeft className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-slate-900">Request Skill Exchange</h3>
              <p className="text-xs text-slate-500">with {targetUser.fullName}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 p-1 rounded-md hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        {success ? (
          <div className="p-8 text-center space-y-3">
            <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
              <CheckCircle className="w-6 h-6" />
            </div>
            <h4 className="text-base font-medium text-slate-900">Request Sent Successfully!</h4>
            <p className="text-xs text-slate-500">
              {targetUser.fullName} has been notified and can review your exchange request.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            {error && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2 text-xs text-red-700">
                <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Requested Skill from Partner */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Skill you want {targetUser.fullName} to teach you:
              </label>
              <select
                value={requestedSkillName}
                onChange={(e) => setRequestedSkillName(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                required
              >
                {targetUser.offeredSkills.length === 0 ? (
                  <option value="">No skills listed</option>
                ) : (
                  targetUser.offeredSkills.map((s) => (
                    <option key={s.name} value={s.name}>
                      {s.name} {s.proficiency ? `(${s.proficiency.toLowerCase()})` : ''}
                    </option>
                  ))
                )}
              </select>
            </div>

            {/* Offered Skill by Current User */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Skill you can teach {targetUser.fullName} in return:
              </label>
              {user?.offeredSkills && user.offeredSkills.length > 0 ? (
                <select
                  value={offeredSkillName}
                  onChange={(e) => setOfferedSkillName(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                  required
                >
                  {user.offeredSkills.map((s) => (
                    <option key={s.id} value={s.name}>
                      {s.name} ({s.proficiency?.toLowerCase() || 'intermediate'})
                    </option>
                  ))}
                </select>
              ) : (
                <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-800">
                  You haven't added any teaching skills to your profile yet.{' '}
                  <a href="/manage-skills" className="font-semibold underline">
                    Add a skill now
                  </a>
                </div>
              )}
            </div>

            {/* Personal Message */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Personal Message (Optional):
              </label>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Introduce yourself, share what you'd like to achieve, or suggest times..."
                rows={3}
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              />
            </div>

            {/* Actions */}
            <div className="pt-2 flex justify-end gap-2 border-t border-slate-100">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-medium text-slate-600 hover:text-slate-800 hover:bg-slate-100 rounded-lg"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading || !user?.offeredSkills?.length}
                className="px-4 py-2 text-xs font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg disabled:opacity-50 flex items-center gap-1.5 shadow-sm"
              >
                <Send className="w-3.5 h-3.5" />
                {loading ? 'Sending...' : 'Send Exchange Request'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

