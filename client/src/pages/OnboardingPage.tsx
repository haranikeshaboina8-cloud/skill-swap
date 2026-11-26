import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  User,
  BookOpen,
  Calendar,
  Sparkles,
  ArrowRight,
  ArrowLeft,
  CheckCircle,
  Plus,
  Trash2,
} from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

export const OnboardingPage: React.FC = () => {
  const { user, refreshUser } = useAuth();
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [categories, setCategories] = useState<any[]>([]);

  // Step 1: Bio, Location, Format
  const [bio, setBio] = useState(user?.profile?.bio || '');
  const [location, setLocation] = useState(user?.profile?.location || '');
  const [interests, setInterests] = useState(user?.profile?.interests || '');
  const [preferredFormat, setPreferredFormat] = useState<'ONLINE' | 'IN_PERSON' | 'EITHER'>('ONLINE');
  const [selectedDays, setSelectedDays] = useState<string[]>(['MONDAY', 'WEDNESDAY', 'SATURDAY']);
  const [selectedTimes, setSelectedTimes] = useState<string[]>(['EVENING']);

  // Step 2: Skills I can teach
  const [teachingSkillName, setTeachingSkillName] = useState('');
  const [teachingCategoryId, setTeachingCategoryId] = useState('');
  const [teachingProficiency, setTeachingProficiency] = useState<'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED' | 'EXPERT'>('ADVANCED');
  const [teachingDesc, setTeachingDesc] = useState('');
  const [offeredSkillsList, setOfferedSkillsList] = useState<any[]>([]);

  // Step 3: Skills I want to learn
  const [learningSkillName, setLearningSkillName] = useState('');
  const [learningCategoryId, setLearningCategoryId] = useState('');
  const [learningTargetProficiency, setLearningTargetProficiency] = useState<'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED' | 'EXPERT'>('BEGINNER');
  const [learningGoals, setLearningGoals] = useState('');
  const [wantedSkillsList, setWantedSkillsList] = useState<any[]>([]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.get('/skills/categories').then((res) => {
      setCategories(res.data.categories || []);
      if (res.data.categories?.length > 0) {
        setTeachingCategoryId(res.data.categories[0].id);
        setLearningCategoryId(res.data.categories[0].id);
      }
    });

    if (user?.offeredSkills) {
      setOfferedSkillsList(user.offeredSkills);
    }
    if (user?.wantedSkills) {
      setWantedSkillsList(user.wantedSkills);
    }
  }, [user]);

  const toggleDay = (day: string) => {
    if (selectedDays.includes(day)) {
      setSelectedDays(selectedDays.filter((d) => d !== day));
    } else {
      setSelectedDays([...selectedDays, day]);
    }
  };

  const toggleTime = (time: string) => {
    if (selectedTimes.includes(time)) {
      setSelectedTimes(selectedTimes.filter((t) => t !== time));
    } else {
      setSelectedTimes([...selectedTimes, time]);
    }
  };

  const handleAddOfferedSkill = async () => {
    if (!teachingSkillName.trim()) return;
    try {
      const res = await api.post('/skills/offered', {
        name: teachingSkillName.trim(),
        categoryId: teachingCategoryId,
        proficiency: teachingProficiency,
        description: teachingDesc.trim() || undefined,
      });
      setOfferedSkillsList([...offeredSkillsList, res.data.skill]);
      setTeachingSkillName('');
      setTeachingDesc('');
      setError(null);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to add teaching skill.');
    }
  };

  const handleAddWantedSkill = async () => {
    if (!learningSkillName.trim()) return;
    try {
      const res = await api.post('/skills/wanted', {
        name: learningSkillName.trim(),
        categoryId: learningCategoryId,
        targetProficiency: learningTargetProficiency,
        learningGoals: learningGoals.trim() || undefined,
      });
      setWantedSkillsList([...wantedSkillsList, res.data.skill]);
      setLearningSkillName('');
      setLearningGoals('');
      setError(null);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to add learning interest.');
    }
  };

  const handleFinish = async () => {
    setLoading(true);
    setError(null);
    try {
      await api.put('/users/profile', {
        bio: bio.trim() || null,
        location: location.trim() || null,
        interests: interests.trim() || null,
        preferredFormat,
        availabilityDays: selectedDays,
        availabilityTimes: selectedTimes,
      });

      await refreshUser();
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to save profile settings.');
    } finally {
      setLoading(false);
    }
  };

  // Profile completion score
  let progress = 25;
  if (bio) progress += 25;
  if (offeredSkillsList.length > 0) progress += 25;
  if (wantedSkillsList.length > 0) progress += 25;

  return (
    <div className="max-w-2xl mx-auto px-4 py-12">
      {/* Header & Progress Bar */}
      <div className="text-center mb-8">
        <span className="text-xs font-semibold uppercase tracking-wider text-indigo-600 mb-1 block">
          Welcome to Skill Swap
        </span>
        <h1 className="text-2xl font-bold text-slate-900">Set Up Your Learning Profile</h1>
        <p className="text-xs text-slate-500 mt-1">
          Tell the community what you know and what you're excited to learn.
        </p>

        {/* Progress Bar */}
        <div className="mt-6 max-w-xs mx-auto">
          <div className="flex justify-between text-[11px] font-semibold text-slate-600 mb-1">
            <span>Profile Completion</span>
            <span>{progress}%</span>
          </div>
          <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
            <div
              className="bg-indigo-600 h-full transition-all duration-300 rounded-full"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </div>

      <div className="bg-white p-6 sm:p-8 rounded-xl border border-slate-200 shadow-sm">
        {error && (
          <div className="mb-6 p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700">
            {error}
          </div>
        )}

        {/* Step 1: Bio & Preferences */}
        {step === 1 && (
          <div className="space-y-5">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <User className="w-4 h-4 text-indigo-600" />
              <span>Step 1: About You & Availability</span>
            </h2>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Short Biography</label>
              <textarea
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Introduce yourself, your background, your learning philosophy, or current projects..."
                rows={3}
                className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Location</label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g. Austin, TX or Remote"
                  className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Preferred Format</label>
                <select
                  value={preferredFormat}
                  onChange={(e) => setPreferredFormat(e.target.value as any)}
                  className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                >
                  <option value="ONLINE">Online Video Call</option>
                  <option value="IN_PERSON">In Person Meeting</option>
                  <option value="EITHER">Either Online or In Person</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Days you are typically available:
              </label>
              <div className="flex flex-wrap gap-1.5">
                {['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY'].map((day) => (
                  <button
                    key={day}
                    type="button"
                    onClick={() => toggleDay(day)}
                    className={`px-3 py-1 rounded-md text-[11px] font-medium transition-colors ${
                      selectedDays.includes(day)
                        ? 'bg-indigo-600 text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {day.slice(0, 3)}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Times you prefer to meet:
              </label>
              <div className="flex flex-wrap gap-1.5">
                {['MORNING', 'AFTERNOON', 'EVENING'].map((time) => (
                  <button
                    key={time}
                    type="button"
                    onClick={() => toggleTime(time)}
                    className={`px-3 py-1 rounded-md text-[11px] font-medium transition-colors ${
                      selectedTimes.includes(time)
                        ? 'bg-indigo-600 text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {time}
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-4 flex justify-end">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg flex items-center gap-1.5"
              >
                <span>Next: Add Skills You Can Teach</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* Step 2: Skills I can teach */}
        {step === 2 && (
          <div className="space-y-5">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-indigo-600" />
              <span>Step 2: What Skills Can You Teach?</span>
            </h2>
            <p className="text-xs text-slate-500">
              Add at least one skill you can share with another learner.
            </p>

            <div className="p-4 bg-slate-50 rounded-lg border border-slate-200 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">Skill Name</label>
                  <input
                    type="text"
                    value={teachingSkillName}
                    onChange={(e) => setTeachingSkillName(e.target.value)}
                    placeholder="e.g. Python, Figma, Spanish"
                    className="w-full px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">Category</label>
                  <select
                    value={teachingCategoryId}
                    onChange={(e) => setTeachingCategoryId(e.target.value)}
                    className="w-full px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">Proficiency</label>
                  <select
                    value={teachingProficiency}
                    onChange={(e) => setTeachingProficiency(e.target.value as any)}
                    className="w-full px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none"
                  >
                    <option value="BEGINNER">Beginner</option>
                    <option value="INTERMEDIATE">Intermediate</option>
                    <option value="ADVANCED">Advanced</option>
                    <option value="EXPERT">Expert</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">Experience notes (Optional)</label>
                <input
                  type="text"
                  value={teachingDesc}
                  onChange={(e) => setTeachingDesc(e.target.value)}
                  placeholder="e.g. 3 years experience building APIs and scripts"
                  className="w-full px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none"
                />
              </div>

              <button
                type="button"
                onClick={handleAddOfferedSkill}
                className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded text-xs font-medium flex items-center gap-1 shadow-sm"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Teaching Skill
              </button>
            </div>

            {/* List of added skills */}
            {offeredSkillsList.length > 0 && (
              <div className="space-y-2">
                <span className="text-xs font-semibold text-slate-700">Skills Added So Far:</span>
                <div className="flex flex-wrap gap-2">
                  {offeredSkillsList.map((s) => (
                    <span
                      key={s.name}
                      className="px-3 py-1 bg-indigo-50 border border-indigo-200 text-indigo-800 text-xs rounded-full font-medium flex items-center gap-1.5"
                    >
                      <span>{s.name}</span>
                      <span className="text-[10px] text-indigo-500 font-normal">
                        ({s.proficiency?.toLowerCase() || 'intermediate'})
                      </span>
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="pt-4 flex justify-between">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg flex items-center gap-1.5"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back</span>
              </button>
              <button
                type="button"
                onClick={() => setStep(3)}
                disabled={offeredSkillsList.length === 0}
                className="px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg flex items-center gap-1.5 disabled:opacity-50"
              >
                <span>Next: Add Skills You Want to Learn</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Skills I want to learn */}
        {step === 3 && (
          <div className="space-y-5">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-indigo-600" />
              <span>Step 3: What Skills Do You Want to Learn?</span>
            </h2>
            <p className="text-xs text-slate-500">
              Add skills you are eager to acquire from another community member.
            </p>

            <div className="p-4 bg-slate-50 rounded-lg border border-slate-200 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">Skill Name</label>
                  <input
                    type="text"
                    value={learningSkillName}
                    onChange={(e) => setLearningSkillName(e.target.value)}
                    placeholder="e.g. Graphic Design, Guitar, SQL"
                    className="w-full px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">Category</label>
                  <select
                    value={learningCategoryId}
                    onChange={(e) => setLearningCategoryId(e.target.value)}
                    className="w-full px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">Target Level</label>
                  <select
                    value={learningTargetProficiency}
                    onChange={(e) => setLearningTargetProficiency(e.target.value as any)}
                    className="w-full px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none"
                  >
                    <option value="BEGINNER">Beginner</option>
                    <option value="INTERMEDIATE">Intermediate</option>
                    <option value="ADVANCED">Advanced</option>
                    <option value="EXPERT">Expert</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">Learning Goal (Optional)</label>
                <input
                  type="text"
                  value={learningGoals}
                  onChange={(e) => setLearningGoals(e.target.value)}
                  placeholder="e.g. Want to learn basic typography and layout composition"
                  className="w-full px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none"
                />
              </div>

              <button
                type="button"
                onClick={handleAddWantedSkill}
                className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded text-xs font-medium flex items-center gap-1 shadow-sm"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Learning Interest
              </button>
            </div>

            {/* List of wanted skills */}
            {wantedSkillsList.length > 0 && (
              <div className="space-y-2">
                <span className="text-xs font-semibold text-slate-700">Learning Interests Added:</span>
                <div className="flex flex-wrap gap-2">
                  {wantedSkillsList.map((s) => (
                    <span
                      key={s.name}
                      className="px-3 py-1 bg-slate-100 border border-slate-200 text-slate-800 text-xs rounded-full font-medium flex items-center gap-1.5"
                    >
                      <span>{s.name}</span>
                      <span className="text-[10px] text-slate-500 font-normal">
                        ({s.targetProficiency?.toLowerCase() || 'beginner'})
                      </span>
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="pt-4 flex justify-between">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg flex items-center gap-1.5"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back</span>
              </button>
              <button
                type="button"
                onClick={handleFinish}
                disabled={loading || wantedSkillsList.length === 0}
                className="px-5 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg flex items-center gap-1.5 disabled:opacity-50 shadow-sm"
              >
                <CheckCircle className="w-4 h-4" />
                <span>{loading ? 'Saving...' : 'Complete Profile & Open Dashboard'}</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

