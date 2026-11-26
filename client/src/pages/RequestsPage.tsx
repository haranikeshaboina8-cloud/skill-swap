import React, { useEffect, useState } from 'react';
import { useSearchParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowRightLeft,
  CheckCircle,
  XCircle,
  Clock,
  MessageSquare,
  Calendar,
  Star,
  User,
  AlertCircle,
} from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { ReviewModal } from '../components/ReviewModal';
import { SessionModal } from '../components/SessionModal';

export const RequestsPage: React.FC = () => {
  const { user, refreshUser } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const tab = searchParams.get('tab') || 'incoming';

  const [incoming, setIncoming] = useState<any[]>([]);
  const [sent, setSent] = useState<any[]>([]);
  const [active, setActive] = useState<any[]>([]);
  const [completed, setCompleted] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Modals state
  const [reviewModalData, setReviewModalData] = useState<{
    isOpen: boolean;
    exchangeRequestId: string;
    partnerName: string;
  }>({ isOpen: false, exchangeRequestId: '', partnerName: '' });

  const [sessionModalData, setSessionModalData] = useState<{
    isOpen: boolean;
    exchangeRequestId: string;
    defaultSkillName: string;
    partnerName: string;
  }>({ isOpen: false, exchangeRequestId: '', defaultSkillName: '', partnerName: '' });

  const loadRequests = async () => {
    setLoading(true);
    try {
      const [inRes, sentRes, actRes, compRes] = await Promise.all([
        api.get('/requests/incoming'),
        api.get('/requests/sent'),
        api.get('/requests/active'),
        api.get('/requests/completed'),
      ]);

      setIncoming(inRes.data.requests || []);
      setSent(sentRes.data.requests || []);
      setActive(actRes.data.exchanges || []);
      setCompleted(compRes.data.exchanges || []);
    } catch (err) {
      console.error('Failed to load requests:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRequests();
  }, [tab]);

  const handleAccept = async (id: string) => {
    try {
      await api.post(`/requests/${id}/accept`);
      await loadRequests();
      await refreshUser();
    } catch (err) {
      console.error(err);
    }
  };

  const handleReject = async (id: string) => {
    try {
      await api.post(`/requests/${id}/reject`);
      await loadRequests();
      await refreshUser();
    } catch (err) {
      console.error(err);
    }
  };

  const handleCancel = async (id: string) => {
    if (!window.confirm('Are you sure you want to cancel this pending request?')) return;
    try {
      await api.post(`/requests/${id}/cancel`);
      await loadRequests();
      await refreshUser();
    } catch (err) {
      console.error(err);
    }
  };

  const handleCompleteExchange = async (id: string) => {
    if (!window.confirm('Mark this skill exchange as fully completed? Both you and your partner will be invited to leave reviews.')) return;
    try {
      await api.post(`/requests/${id}/complete`);
      await loadRequests();
      await refreshUser();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Exchange Requests & Swaps</h1>
        <p className="text-xs text-slate-500 mt-1">
          Manage your incoming requests, sent proposals, active exchanges, and completed learning partnerships.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 overflow-x-auto">
        <button
          onClick={() => setSearchParams({ tab: 'incoming' })}
          className={`py-3 px-5 text-xs font-semibold border-b-2 whitespace-nowrap transition-colors flex items-center gap-1.5 ${
            tab === 'incoming'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <span>Incoming Requests</span>
          {incoming.length > 0 && (
            <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-indigo-600 text-white font-bold">
              {incoming.length}
            </span>
          )}
        </button>

        <button
          onClick={() => setSearchParams({ tab: 'sent' })}
          className={`py-3 px-5 text-xs font-semibold border-b-2 whitespace-nowrap transition-colors flex items-center gap-1.5 ${
            tab === 'sent'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <span>Sent Proposals</span>
          {sent.length > 0 && (
            <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-slate-200 text-slate-700 font-bold">
              {sent.length}
            </span>
          )}
        </button>

        <button
          onClick={() => setSearchParams({ tab: 'active' })}
          className={`py-3 px-5 text-xs font-semibold border-b-2 whitespace-nowrap transition-colors flex items-center gap-1.5 ${
            tab === 'active'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <span>Active Exchanges</span>
          {active.length > 0 && (
            <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-emerald-100 text-emerald-800 font-bold">
              {active.length}
            </span>
          )}
        </button>

        <button
          onClick={() => setSearchParams({ tab: 'completed' })}
          className={`py-3 px-5 text-xs font-semibold border-b-2 whitespace-nowrap transition-colors flex items-center gap-1.5 ${
            tab === 'completed'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <span>Completed History</span>
          {completed.length > 0 && (
            <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-slate-100 text-slate-600 font-bold">
              {completed.length}
            </span>
          )}
        </button>
      </div>

      {/* Tab Contents */}
      {loading ? (
        <div className="py-16 text-center text-xs text-slate-500">Loading requests...</div>
      ) : (
        <>
          {/* TAB 1: INCOMING */}
          {tab === 'incoming' && (
            <div className="space-y-4">
              {incoming.length === 0 ? (
                <div className="bg-white p-10 text-center rounded-xl border border-slate-200 text-xs text-slate-500">
                  No pending incoming exchange requests at this time.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {incoming.map((req) => (
                    <div
                      key={req.id}
                      className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-4 flex flex-col justify-between"
                    >
                      <div className="space-y-3">
                        <div className="flex items-center gap-3">
                          {req.sender.profile?.avatarUrl ? (
                            <img
                              src={req.sender.profile.avatarUrl}
                              alt={req.sender.profile.fullName}
                              className="w-10 h-10 rounded-full object-cover border border-slate-200"
                            />
                          ) : (
                            <div className="w-10 h-10 rounded-full bg-indigo-100 text-indigo-700 font-bold text-xs flex items-center justify-center">
                              {req.sender.profile?.fullName ? req.sender.profile.fullName[0].toUpperCase() : 'U'}
                            </div>
                          )}
                          <div>
                            <Link
                              to={`/profile/${req.sender.profile?.username}`}
                              className="font-bold text-sm text-slate-900 hover:text-indigo-600 transition-colors"
                            >
                              {req.sender.profile?.fullName}
                            </Link>
                            <p className="text-[11px] text-slate-500">
                              @{req.sender.profile?.username} · {req.sender.profile?.location || 'Remote'}
                            </p>
                          </div>
                        </div>

                        <div className="bg-slate-50 p-3 rounded-lg border border-slate-100 text-xs space-y-1.5">
                          <p className="text-slate-700">
                            <strong>Offers to teach you:</strong>{' '}
                            <span className="text-indigo-600 font-semibold">{req.offeredSkillName}</span>
                          </p>
                          <p className="text-slate-700">
                            <strong>Wants to learn from you:</strong>{' '}
                            <span className="text-emerald-700 font-semibold">{req.requestedSkillName}</span>
                          </p>
                          {req.message && (
                            <p className="text-slate-600 pt-1.5 border-t border-slate-200 text-[11px] italic">
                              "{req.message}"
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
                        <button
                          onClick={() => handleAccept(req.id)}
                          className="flex-1 py-1.5 px-3 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-sm transition-colors"
                        >
                          Accept Request
                        </button>
                        <button
                          onClick={() => handleReject(req.id)}
                          className="flex-1 py-1.5 px-3 text-xs font-medium text-slate-600 hover:text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
                        >
                          Decline
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 2: SENT */}
          {tab === 'sent' && (
            <div className="space-y-4">
              {sent.length === 0 ? (
                <div className="bg-white p-10 text-center rounded-xl border border-slate-200 text-xs text-slate-500">
                  You haven't sent any exchange requests yet.{' '}
                  <Link to="/discover" className="text-indigo-600 underline font-medium">
                    Find partners to connect with
                  </Link>
                </div>
              ) : (
                <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
                  <div className="divide-y divide-slate-100">
                    {sent.map((req) => (
                      <div
                        key={req.id}
                        className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                      >
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-slate-500">Proposal sent to:</span>
                            <Link
                              to={`/profile/${req.receiver.profile?.username}`}
                              className="font-bold text-sm text-slate-900 hover:text-indigo-600 transition-colors"
                            >
                              {req.receiver.profile?.fullName}
                            </Link>
                            <span
                              className={`px-2 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider ${
                                req.status === 'ACCEPTED'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : req.status === 'PENDING'
                                  ? 'bg-amber-100 text-amber-800'
                                  : req.status === 'REJECTED'
                                  ? 'bg-slate-100 text-slate-600'
                                  : 'bg-red-100 text-red-700'
                              }`}
                            >
                              {req.status}
                            </span>
                          </div>
                          <p className="text-xs text-slate-600">
                            Offered: <span className="font-semibold text-slate-800">{req.offeredSkillName}</span> ·
                            Requested: <span className="font-semibold text-slate-800">{req.requestedSkillName}</span>
                          </p>
                          {req.message && (
                            <p className="text-[11px] text-slate-500 italic">"{req.message}"</p>
                          )}
                        </div>

                        {req.status === 'PENDING' && (
                          <button
                            onClick={() => handleCancel(req.id)}
                            className="px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 border border-red-200 rounded-lg transition-colors self-start sm:self-auto"
                          >
                            Cancel Proposal
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: ACTIVE EXCHANGES */}
          {tab === 'active' && (
            <div className="space-y-4">
              {active.length === 0 ? (
                <div className="bg-white p-10 text-center rounded-xl border border-slate-200 text-xs text-slate-500">
                  No active exchanges at the moment.{' '}
                  <Link to="/discover" className="text-indigo-600 underline font-medium">
                    Discover compatible partners
                  </Link>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {active.map((ex) => {
                    const isSender = ex.senderId === user?.id;
                    const partner = isSender ? ex.receiver : ex.sender;
                    const partnerTeach = isSender ? ex.requestedSkillName : ex.offeredSkillName;
                    const userTeach = isSender ? ex.offeredSkillName : ex.requestedSkillName;

                    return (
                      <div
                        key={ex.id}
                        className="bg-white p-5 rounded-xl border border-emerald-200 shadow-sm flex flex-col justify-between space-y-4"
                      >
                        <div className="space-y-3">
                          <div className="flex items-center justify-between">
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                              <CheckCircle className="w-3.5 h-3.5" />
                              Active Swap
                            </span>
                            <span className="text-[11px] text-slate-400">
                              Started {new Date(ex.updatedAt).toLocaleDateString()}
                            </span>
                          </div>

                          <div className="flex items-center gap-3">
                            {partner.profile?.avatarUrl ? (
                              <img
                                src={partner.profile.avatarUrl}
                                alt={partner.profile.fullName}
                                className="w-11 h-11 rounded-full object-cover border border-slate-200"
                              />
                            ) : (
                              <div className="w-11 h-11 rounded-full bg-indigo-100 text-indigo-700 font-bold text-xs flex items-center justify-center">
                                {partner.profile?.fullName ? partner.profile.fullName[0].toUpperCase() : 'U'}
                              </div>
                            )}
                            <div>
                              <Link
                                to={`/profile/${partner.profile?.username}`}
                                className="font-bold text-sm text-slate-900 hover:text-indigo-600 transition-colors"
                              >
                                {partner.profile?.fullName}
                              </Link>
                              <p className="text-xs text-slate-500">
                                @{partner.profile?.username} · {partner.profile?.location || 'Remote'}
                              </p>
                            </div>
                          </div>

                          <div className="bg-slate-50 p-3 rounded-lg border border-slate-100 text-xs space-y-1">
                            <p className="text-slate-700">
                              <strong>They teach you:</strong>{' '}
                              <span className="text-indigo-600 font-semibold">{partnerTeach}</span>
                            </p>
                            <p className="text-slate-700">
                              <strong>You teach them:</strong>{' '}
                              <span className="text-emerald-700 font-semibold">{userTeach}</span>
                            </p>
                          </div>
                        </div>

                        {/* Action buttons */}
                        <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-100">
                          <Link
                            to="/messages"
                            className="py-1.5 px-2 text-center text-xs font-medium text-slate-700 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-lg flex items-center justify-center gap-1"
                          >
                            <MessageSquare className="w-3.5 h-3.5" />
                            Message
                          </Link>

                          <button
                            onClick={() =>
                              setSessionModalData({
                                isOpen: true,
                                exchangeRequestId: ex.id,
                                defaultSkillName: partnerTeach,
                                partnerName: partner.profile?.fullName || 'Partner',
                              })
                            }
                            className="py-1.5 px-2 text-center text-xs font-medium text-indigo-700 hover:text-indigo-900 bg-indigo-50 hover:bg-indigo-100 border border-indigo-100 rounded-lg flex items-center justify-center gap-1"
                          >
                            <Calendar className="w-3.5 h-3.5" />
                            Schedule
                          </button>

                          <button
                            onClick={() => handleCompleteExchange(ex.id)}
                            className="py-1.5 px-2 text-center text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg flex items-center justify-center gap-1 shadow-sm"
                          >
                            <CheckCircle className="w-3.5 h-3.5" />
                            Complete
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* TAB 4: COMPLETED */}
          {tab === 'completed' && (
            <div className="space-y-4">
              {completed.length === 0 ? (
                <div className="bg-white p-10 text-center rounded-xl border border-slate-200 text-xs text-slate-500">
                  No completed skill exchanges yet. Complete an active exchange to leave reviews.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {completed.map((ex) => {
                    const isSender = ex.senderId === user?.id;
                    const partner = isSender ? ex.receiver : ex.sender;
                    const myReview = ex.reviews?.find((r: any) => r.reviewerId === user?.id);

                    return (
                      <div
                        key={ex.id}
                        className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-3"
                      >
                        <div className="flex items-center justify-between">
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-800">
                            Completed Exchange
                          </span>
                          <span className="text-[11px] text-slate-400">
                            {ex.completedAt
                              ? new Date(ex.completedAt).toLocaleDateString()
                              : 'Completed'}
                          </span>
                        </div>

                        <div className="flex items-center gap-3">
                          {partner.profile?.avatarUrl ? (
                            <img
                              src={partner.profile.avatarUrl}
                              alt={partner.profile.fullName}
                              className="w-10 h-10 rounded-full object-cover border border-slate-200"
                            />
                          ) : (
                            <div className="w-10 h-10 rounded-full bg-indigo-100 text-indigo-700 font-bold text-xs flex items-center justify-center">
                              {partner.profile?.fullName ? partner.profile.fullName[0].toUpperCase() : 'U'}
                            </div>
                          )}
                          <div>
                            <Link
                              to={`/profile/${partner.profile?.username}`}
                              className="font-bold text-sm text-slate-900 hover:text-indigo-600 transition-colors"
                            >
                              {partner.profile?.fullName}
                            </Link>
                            <p className="text-[11px] text-slate-500">
                              Swapped: {ex.offeredSkillName} ↔ {ex.requestedSkillName}
                            </p>
                          </div>
                        </div>

                        {/* Review Status */}
                        <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                          {myReview ? (
                            <div className="flex items-center gap-1 text-xs text-amber-600 font-semibold">
                              <Star className="w-4 h-4 fill-amber-500 text-amber-500" />
                              <span>You rated {myReview.rating} / 5 stars</span>
                            </div>
                          ) : (
                            <button
                              onClick={() =>
                                setReviewModalData({
                                  isOpen: true,
                                  exchangeRequestId: ex.id,
                                  partnerName: partner.profile?.fullName || 'Partner',
                                })
                              }
                              className="px-3 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg flex items-center gap-1.5 shadow-sm"
                            >
                              <Star className="w-3.5 h-3.5" />
                              Leave Review
                            </button>
                          )}

                          <Link
                            to={`/profile/${partner.profile?.username}`}
                            className="text-xs font-medium text-slate-600 hover:text-slate-900"
                          >
                            View Profile
                          </Link>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </>
      )}

      {/* Review Modal */}
      <ReviewModal
        isOpen={reviewModalData.isOpen}
        onClose={() => setReviewModalData({ isOpen: false, exchangeRequestId: '', partnerName: '' })}
        exchangeRequestId={reviewModalData.exchangeRequestId}
        partnerName={reviewModalData.partnerName}
        onSuccess={loadRequests}
      />

      {/* Session Modal */}
      <SessionModal
        isOpen={sessionModalData.isOpen}
        onClose={() => setSessionModalData({ isOpen: false, exchangeRequestId: '', defaultSkillName: '', partnerName: '' })}
        exchangeRequestId={sessionModalData.exchangeRequestId}
        defaultSkillName={sessionModalData.defaultSkillName}
        partnerName={sessionModalData.partnerName}
        onSuccess={loadRequests}
      />
    </div>
  );
};

