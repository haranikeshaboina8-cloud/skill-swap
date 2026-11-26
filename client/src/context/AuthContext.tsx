import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../api/client';

export interface UserProfile {
  id: string;
  userId: string;
  fullName: string;
  username: string;
  avatarUrl?: string | null;
  bio?: string | null;
  location?: string | null;
  interests?: string | null;
  preferredFormat: 'ONLINE' | 'IN_PERSON' | 'EITHER';
  availabilityDays?: string | null;
  availabilityTimes?: string | null;
  hideLocation: boolean;
  hideAvailability: boolean;
  isPublic: boolean;
  averageRating: number;
  completedExchanges: number;
}

export interface UserSkill {
  id: string;
  name: string;
  normalizedName: string;
  proficiency?: string;
  targetProficiency?: string;
  description?: string | null;
  yearsExperience?: number | null;
  learningGoals?: string | null;
  category: { id: string; name: string; slug: string };
}

export interface AuthUser {
  id: string;
  email: string;
  role: 'USER' | 'ADMIN';
  createdAt: string;
  profile: UserProfile | null;
  offeredSkills: UserSkill[];
  wantedSkills: UserSkill[];
}

export interface UserStats {
  completionPercentage: number;
  unreadNotificationsCount: number;
  unreadMessagesCount: number;
  pendingRequestsCount: number;
  activeExchangesCount: number;
}

interface AuthContextType {
  user: AuthUser | null;
  stats: UserStats | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (data: any) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [stats, setStats] = useState<UserStats | null>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem('skillswap_token'));
  const [loading, setLoading] = useState<boolean>(true);

  const refreshUser = async () => {
    const storedToken = localStorage.getItem('skillswap_token');
    if (!storedToken) {
      setUser(null);
      setStats(null);
      setLoading(false);
      return;
    }

    try {
      const res = await api.get('/auth/me');
      setUser(res.data.user);
      setStats(res.data.stats);
    } catch (err) {
      console.error('Failed to restore session:', err);
      localStorage.removeItem('skillswap_token');
      setToken(null);
      setUser(null);
      setStats(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshUser();
  }, [token]);

  const login = async (email: string, password: string) => {
    const res = await api.post('/auth/login', { email, password });
    const { token: receivedToken, user: receivedUser } = res.data;
    if (typeof receivedToken !== 'string' || !receivedUser) {
      throw new Error('The sign-in service is unavailable. Please try again later.');
    }

    localStorage.setItem('skillswap_token', receivedToken);
    setToken(receivedToken);
    setUser(receivedUser);
    await refreshUser();
  };

  const register = async (data: any) => {
    const res = await api.post('/auth/register', data);
    const { token: receivedToken, user: receivedUser } = res.data;
    localStorage.setItem('skillswap_token', receivedToken);
    setToken(receivedToken);
    setUser(receivedUser);
    await refreshUser();
  };

  const logout = () => {
    localStorage.removeItem('skillswap_token');
    setToken(null);
    setUser(null);
    setStats(null);
  };

  return (
    <AuthContext.Provider value={{ user, stats, token, loading, login, register, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

