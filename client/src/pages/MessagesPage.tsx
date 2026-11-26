import React, { useEffect, useState, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  MessageSquare,
  Send,
  User,
  ArrowRightLeft,
  Clock,
  Check,
  CheckCheck,
} from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

export const MessagesPage: React.FC = () => {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  const activeConversationId = searchParams.get('c');

  const [conversations, setConversations] = useState<any[]>([]);
  const [activeConversation, setActiveConversation] = useState<any>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [loadingConversations, setLoadingConversations] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [sending, setSending] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Load conversations list
  const loadConversations = async () => {
    try {
      const res = await api.get('/messages/conversations');
      setConversations(res.data.conversations || []);
      // If no active conversation selected but conversations exist, select the first one
      if (!activeConversationId && res.data.conversations?.length > 0) {
        setSearchParams({ c: res.data.conversations[0].id });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingConversations(false);
    }
  };

  useEffect(() => {
    loadConversations();
  }, []);

  // Load active conversation messages
  const loadMessages = async (convId: string) => {
    try {
      const res = await api.get(`/messages/${convId}`);
      setActiveConversation(res.data.conversation);
      setMessages(res.data.messages || []);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (activeConversationId) {
      loadMessages(activeConversationId);
    }
  }, [activeConversationId]);

  // Polling every 3 seconds for messages updates in the current conversation
  useEffect(() => {
    if (!activeConversationId) return;

    const interval = setInterval(() => {
      api.get(`/messages/${activeConversationId}`).then((res) => {
        setMessages(res.data.messages || []);
      }).catch(() => {});
    }, 3000);

    return () => clearInterval(interval);
  }, [activeConversationId]);

  // Scroll to bottom on messages update
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !activeConversationId || sending) return;

    const content = newMessage.trim();
    setNewMessage('');
    setSending(true);

    try {
      const res = await api.post(`/messages/${activeConversationId}`, { content });
      setMessages((prev) => [...prev, res.data.data]);
      loadConversations(); // refresh conversation preview
    } catch (err) {
      console.error('Failed to send message:', err);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden h-[78vh] flex">
        {/* Left Column: Conversations List */}
        <div className="w-full sm:w-80 border-r border-slate-200 flex flex-col h-full bg-slate-50/50">
          <div className="p-4 border-b border-slate-200 bg-white">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-indigo-600" />
              <span>Direct Messages</span>
            </h2>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
            {loadingConversations ? (
              <div className="p-6 text-center text-xs text-slate-400">Loading chats...</div>
            ) : conversations.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-500 space-y-2">
                <p>No active conversations yet.</p>
                <p className="text-[11px] text-slate-400">
                  When an exchange request is accepted, a chat will automatically open here.
                </p>
              </div>
            ) : (
              conversations.map((c) => {
                const isSelected = c.id === activeConversationId;
                return (
                  <button
                    key={c.id}
                    onClick={() => setSearchParams({ c: c.id })}
                    className={`w-full p-4 text-left transition-colors flex items-start gap-3 hover:bg-white ${
                      isSelected ? 'bg-white border-l-4 border-indigo-600 shadow-sm' : ''
                    }`}
                  >
                    {c.partner?.avatarUrl ? (
                      <img
                        src={c.partner.avatarUrl}
                        alt={c.partner.fullName}
                        className="w-10 h-10 rounded-full object-cover border border-slate-200 shrink-0"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-indigo-100 text-indigo-700 font-bold text-xs flex items-center justify-center shrink-0">
                        {c.partner?.fullName ? c.partner.fullName[0].toUpperCase() : 'U'}
                      </div>
                    )}

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-xs text-slate-900 truncate">
                          {c.partner?.fullName}
                        </span>
                        {c.lastMessage && (
                          <span className="text-[10px] text-slate-400">
                            {new Date(c.lastMessage.createdAt).toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </span>
                        )}
                      </div>

                      <p className="text-[11px] text-slate-500 truncate mt-0.5">
                        {c.lastMessage ? c.lastMessage.content : 'Started an exchange'}
                      </p>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Right Column: Chat View */}
        <div className="flex-1 flex flex-col h-full bg-slate-50/20">
          {activeConversation ? (
            <>
              {/* Chat Header */}
              <div className="p-4 border-b border-slate-200 bg-white flex items-center justify-between">
                <div className="flex items-center gap-3">
                  {activeConversation.partner?.avatarUrl ? (
                    <img
                      src={activeConversation.partner.avatarUrl}
                      alt={activeConversation.partner.fullName}
                      className="w-9 h-9 rounded-full object-cover border border-slate-200"
                    />
                  ) : (
                    <div className="w-9 h-9 rounded-full bg-indigo-100 text-indigo-700 font-bold text-xs flex items-center justify-center">
                      {activeConversation.partner?.fullName ? activeConversation.partner.fullName[0].toUpperCase() : 'U'}
                    </div>
                  )}
                  <div>
                    <h3 className="font-bold text-xs text-slate-900">
                      {activeConversation.partner?.fullName}
                    </h3>
                    <p className="text-[10px] text-slate-500">
                      @{activeConversation.partner?.username} · Skill Swap Partner
                    </p>
                  </div>
                </div>

                <div className="text-right text-[11px] text-slate-500">
                  <span className="bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded font-medium">
                    {activeConversation.exchangeDetails?.offeredSkillName} ↔{' '}
                    {activeConversation.exchangeDetails?.requestedSkillName}
                  </span>
                </div>
              </div>

              {/* Message Thread */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {messages.length === 0 ? (
                  <div className="py-20 text-center text-xs text-slate-400 space-y-1">
                    <p>No messages yet.</p>
                    <p className="text-[11px]">Say hello and coordinate your first learning session!</p>
                  </div>
                ) : (
                  messages.map((m) => (
                    <div
                      key={m.id}
                      className={`flex flex-col ${m.isMine ? 'items-end' : 'items-start'}`}
                    >
                      <div
                        className={`max-w-md px-3.5 py-2 rounded-2xl text-xs leading-relaxed shadow-sm ${
                          m.isMine
                            ? 'bg-indigo-600 text-white rounded-br-none'
                            : 'bg-white text-slate-800 border border-slate-200 rounded-bl-none'
                        }`}
                      >
                        {m.content}
                      </div>
                      <span className="text-[10px] text-slate-400 mt-1 px-1">
                        {new Date(m.createdAt).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>
                  ))
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Message Input */}
              <form onSubmit={handleSendMessage} className="p-3 bg-white border-t border-slate-200 flex gap-2">
                <input
                  type="text"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder="Type a message to your learning partner..."
                  className="flex-1 px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                />
                <button
                  type="submit"
                  disabled={!newMessage.trim() || sending}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors disabled:opacity-50"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Send</span>
                </button>
              </form>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-slate-400 text-xs p-6">
              <MessageSquare className="w-10 h-10 mb-2 stroke-1 text-slate-300" />
              <p>Select a conversation from the left to start messaging.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

