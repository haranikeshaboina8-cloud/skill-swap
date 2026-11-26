import React, { useEffect, useState } from 'react';
import {
  Calendar,
  Clock,
  Video,
  MapPin,
  CheckCircle,
  XCircle,
  AlertCircle,
  Plus,
  ExternalLink,
} from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { SessionModal } from '../components/SessionModal';

export const SessionsPage: React.FC = () => {
  const { user } = useAuth();
  const [sessions, setSessions] = useState<any[]>([]);
  const [activeExchanges, setActiveExchanges] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal State
  const [sessionModalOpen, setSessionModalOpen] = useState(false);
  const [selectedExchangeId, setSelectedExchangeId] = useState('');
  const [selectedPartnerName, setSelectedPartnerName] = useState('');
  const [selectedSkill, setSelectedSkill] = useState('');

  const loadSessionsData = async () => {
    setLoading(true);
    try {
      const [sessRes, exRes] = await Promise.all([
        api.get('/sessions'),
        api.get('/requests/active'),
      ]);
      setSessions(sessRes.data.sessions || []);
      setActiveExchanges(exRes.data.exchanges || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSessionsData();
  }, []);

  const handleAccept = async (id: string) => {
    try {
      await api.post(`/sessions/${id}/accept`);
      await loadSessionsData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDecline = async (id: string) => {
    try {
      await api.post(`/sessions/${id}/decline`);
      await loadSessionsData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleCancel = async (id: string) => {
    if (!window.confirm('Are you sure you want to cancel this scheduled session?')) return;
    try {
      await api.post(`/sessions/${id}/cancel`);
      await loadSessionsData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleComplete = async (id: string) => {
    try {
      await api.post(`/sessions/${id}/complete`);
      await loadSessionsData();
    } catch (err) {
      console.error(err);
    }
  };

  const openNewSessionModal = () => {
    if (activeExchanges.length === 0) {
      alert('You need an active skill exchange with a partner before scheduling a session.');
      return;
    }
    const first = activeExchanges[0];
    const isSender = first.senderId === user?.id;
    const partner = isSender ? first.receiver : first.sender;
    setSelectedExchangeId(first.id);
    setSelectedPartnerName(partner.profile?.fullName || 'Partner');
    setSelectedSkill(isSender ? first.requestedSkillName : first.offeredSkillName);
    setSessionModalOpen(true);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Learning Sessions</h1>
          <p className="text-xs text-slate-500 mt-1">
            Organize, schedule, and track 1-on-1 skill exchange sessions with your learning partners.
          </p>
        </div>

        <button
          onClick={openNewSessionModal}
          className="px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-sm flex items-center gap-1.5 transition-colors self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Propose New Session</span>
        </button>
      </div>

      {loading ? (
        <div className="py-16 text-center text-xs text-slate-500">Loading sessions...</div>
      ) : sessions.length === 0 ? (
        <div className="bg-white p-12 text-center rounded-xl border border-slate-200 space-y-3">
          <Calendar className="w-10 h-10 text-slate-300 mx-auto" />
          <h3 className="text-sm font-bold text-slate-900">No Sessions Scheduled</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Once you have an active skill swap, propose a session to set an agenda, time, and meeting link.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {sessions.map((session) => (
              <div
                key={session.id}
                className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  {/* Status & Topic Header */}
                  <div className="flex items-center justify-between">
                    <span className="px-2.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-indigo-50 text-indigo-700 border border-indigo-100">
                      Topic: {session.skillName}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                        session.status === 'CONFIRMED'
                          ? 'bg-emerald-100 text-emerald-800'
                          : session.status === 'PROPOSED'
                          ? 'bg-amber-100 text-amber-800'
                          : session.status === 'COMPLETED'
                          ? 'bg-slate-100 text-slate-700'
                          : 'bg-red-100 text-red-700'
                      }`}
                    >
                      {session.status}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-sm font-bold text-slate-900">{session.title}</h3>
                    {session.description && (
                      <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                        {session.description}
                      </p>
                    )}
                  </div>

                  {/* Schedule Details */}
                  <div className="p-3 bg-slate-50 rounded-lg border border-slate-100 space-y-2 text-xs text-slate-700">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-slate-400" />
                      <span>{new Date(session.date).toLocaleDateString(undefined, { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' })}</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-slate-400" />
                      <span>{session.startTime} – {session.endTime}</span>
                    </div>

                    <div className="flex items-center justify-between pt-1 border-t border-slate-200">
                      <div className="flex items-center gap-2">
                        {session.meetingMethod === 'ONLINE' ? (
                          <Video className="w-4 h-4 text-indigo-500" />
                        ) : (
                          <MapPin className="w-4 h-4 text-emerald-500" />
                        )}
                        <span>{session.meetingMethod === 'ONLINE' ? 'Online Call' : 'In-Person'}</span>
                      </div>

                      {session.meetingLocation && session.meetingMethod === 'ONLINE' && (
                        <a
                          href={session.meetingLocation}
                          target="_blank"
                          rel="noreferrer"
                          className="text-indigo-600 font-semibold hover:underline flex items-center gap-1 text-[11px]"
                        >
                          <span>Join Meeting</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                  </div>

                  <p className="text-[11px] text-slate-500">
                    Partner: <strong className="text-slate-800">{session.partner?.fullName}</strong>{' '}
                    ({session.isCreator ? 'You proposed this session' : 'They proposed this session'})
                  </p>
                </div>

                {/* Session Actions */}
                <div className="pt-2 border-t border-slate-100 flex items-center gap-2">
                  {session.status === 'PROPOSED' && !session.isCreator && (
                    <>
                      <button
                        onClick={() => handleAccept(session.id)}
                        className="flex-1 py-1.5 px-3 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-sm"
                      >
                        Confirm Session
                      </button>
                      <button
                        onClick={() => handleDecline(session.id)}
                        className="flex-1 py-1.5 px-3 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-lg"
                      >
                        Decline
                      </button>
                    </>
                  )}

                  {session.status === 'CONFIRMED' && (
                    <>
                      <button
                        onClick={() => handleComplete(session.id)}
                        className="flex-1 py-1.5 px-3 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow-sm"
                      >
                        Mark Completed
                      </button>
                      <button
                        onClick={() => handleCancel(session.id)}
                        className="py-1.5 px-3 text-xs font-medium text-red-600 hover:bg-red-50 rounded-lg border border-red-200"
                      >
                        Cancel
                      </button>
                    </>
                  )}

                  {(session.status === 'COMPLETED' || session.status === 'CANCELLED' || session.status === 'DECLINED') && (
                    <span className="text-xs text-slate-400 italic">No further actions required.</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Propose Session Modal */}
      <SessionModal
        isOpen={sessionModalOpen}
        onClose={() => setSessionModalOpen(false)}
        exchangeRequestId={selectedExchangeId}
        defaultSkillName={selectedSkill}
        partnerName={selectedPartnerName}
        onSuccess={loadSessionsData}
      />
    </div>
  );
};

