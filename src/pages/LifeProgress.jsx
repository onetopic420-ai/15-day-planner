import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  Heart,
  Target,
  Trash2,
  Edit,
  Settings,
  Plus,
  X,
} from 'lucide-react';
import {
  differenceInMilliseconds,
  differenceInYears,
  intervalToDuration,
} from 'date-fns';

const LifeProgress = () => {
  // -------------------- State --------------------
  const [language, setLanguage] = useState(() => localStorage.getItem('language') || 'en');
  const [isPaused, setIsPaused] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  // Birth & life expectancy
  const [birthDate, setBirthDate] = useState(() => {
    const saved = localStorage.getItem('birthDate');
    return saved || '2004-10-01';
  });
  const [lifeExpectancyYears, setLifeExpectancyYears] = useState(() => {
    const saved = localStorage.getItem('lifeExpectancyYears');
    return saved ? parseInt(saved, 10) : 80;
  });

  // Goals
  const [goals, setGoals] = useState([]);
  const [editingGoal, setEditingGoal] = useState(null);
  const [newGoalTitle, setNewGoalTitle] = useState('');
  const [newGoalDeadline, setNewGoalDeadline] = useState('');

  // Animation refs
  const birthAnimationRef = useRef();
  const goalsAnimationRef = useRef();

  // Timer data
  const [birthTime, setBirthTime] = useState({
    totalMs: 0,
    years: 0,
    months: 0,
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    milliseconds: 0,
  });

  // -------------------- Translations --------------------
  const t = useMemo(() => {
    const translations = {
      en: {
        lifeTimer: 'Life Progress',
        timeLived: 'Time Lived',
        millisecondsSinceBirth: 'milliseconds since birth',
        born: 'Born',
        today: 'Today',
        years: 'Years',
        months: 'Months',
        days: 'Days',
        hours: 'Hours',
        minutes: 'Minutes',
        seconds: 'Seconds',
        ms: 'MS',
        pause: 'Pause',
        resume: 'Resume',
        en: 'English',
        bn: 'বাংলা',
        goalCountdown: 'Goal Countdown',
        goalTitle: 'Goal',
        deadline: 'Deadline',
        remaining: 'Remaining',
        daysRemaining: 'days',
        hoursRemaining: 'hours',
        minutesRemaining: 'minutes',
        secondsRemaining: 'seconds',
        goalCompleted: 'Goal Completed! 🎉',
        noGoal: 'No goals yet. Add one in Settings.',
        lifeProgress: 'Life Progress',
        of: 'of',
        delete: 'Delete',
        edit: 'Edit',
        save: 'Save',
        cancel: 'Cancel',
        settings: 'Settings',
        close: 'Close',
        addGoal: 'Add Goal',
        goalPlaceholder: 'e.g. Learn React',
        deadlinePlaceholder: 'Deadline date',
        birthDateLabel: 'Birth Date',
        lifeExpectancyLabel: 'Life Expectancy (years)',
        saveSettings: 'Save Settings',
      },
      bn: {
        lifeTimer: 'জীবনের অগ্রগতি',
        timeLived: 'জীবনকাল',
        millisecondsSinceBirth: 'জন্ম থেকে মিলিসেকেন্ড',
        born: 'জন্ম',
        today: 'আজ',
        years: 'বছর',
        months: 'মাস',
        days: 'দিন',
        hours: 'ঘন্টা',
        minutes: 'মিনিট',
        seconds: 'সেকেন্ড',
        ms: 'মি.সে.',
        pause: 'বিরাম',
        resume: 'চালু',
        en: 'ইংরেজি',
        bn: 'বাংলা',
        goalCountdown: 'লক্ষ্য কাউন্টডাউন',
        goalTitle: 'লক্ষ্য',
        deadline: 'শেষ তারিখ',
        remaining: 'অবশিষ্ট',
        daysRemaining: 'দিন',
        hoursRemaining: 'ঘন্টা',
        minutesRemaining: 'মিনিট',
        secondsRemaining: 'সেকেন্ড',
        goalCompleted: 'লক্ষ্য পূরণ হয়েছে! 🎉',
        noGoal: 'কোনো লক্ষ্য নেই। সেটিংসে যোগ করুন।',
        lifeProgress: 'জীবনের অগ্রগতি',
        of: 'এর মধ্যে',
        delete: 'মুছুন',
        edit: 'সম্পাদনা',
        save: 'সংরক্ষণ',
        cancel: 'বাতিল',
        settings: 'সেটিংস',
        close: 'বন্ধ',
        addGoal: 'লক্ষ্য যোগ করুন',
        goalPlaceholder: 'যেমন: রিঅ্যাক্ট শিখব',
        deadlinePlaceholder: 'শেষ তারিখ',
        birthDateLabel: 'জন্ম তারিখ',
        lifeExpectancyLabel: 'আয়ু (বছর)',
        saveSettings: 'সেটিংস সংরক্ষণ',
      },
    };
    return (key) => translations[language][key] || key;
  }, [language]);

  // -------------------- Persist settings --------------------
  useEffect(() => {
    localStorage.setItem('language', language);
  }, [language]);

  useEffect(() => {
    localStorage.setItem('birthDate', birthDate);
  }, [birthDate]);

  useEffect(() => {
    localStorage.setItem('lifeExpectancyYears', lifeExpectancyYears.toString());
  }, [lifeExpectancyYears]);

  // -------------------- Goals persistence --------------------
  useEffect(() => {
    const stored = localStorage.getItem('goalsList');
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        const goalsWithMeta = parsed.map((g) => ({
          ...g,
          id: g.id || crypto.randomUUID?.() || Date.now() + Math.random(),
          remaining: {},
        }));
        setGoals(goalsWithMeta);
      } catch (e) {
        console.error('Error parsing goalsList', e);
        setGoals([]);
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(
      'goalsList',
      JSON.stringify(goals.map(({ remaining, ...rest }) => rest))
    );
  }, [goals]);

  // -------------------- Birth timer update --------------------
  useEffect(() => {
    if (!birthDate) return;

    const updateBirthTimer = () => {
      const birth = new Date(birthDate);
      const now = new Date();
      const diffMs = differenceInMilliseconds(now, birth);

      if (diffMs < 0) {
        setBirthTime({
          totalMs: 0,
          years: 0,
          months: 0,
          days: 0,
          hours: 0,
          minutes: 0,
          seconds: 0,
          milliseconds: 0,
        });
        return;
      }

      const duration = intervalToDuration({ start: birth, end: now });
      setBirthTime({
        totalMs: diffMs,
        years: duration.years || 0,
        months: duration.months || 0,
        days: duration.days || 0,
        hours: duration.hours || 0,
        minutes: duration.minutes || 0,
        seconds: duration.seconds || 0,
        milliseconds: diffMs % 1000,
      });

      birthAnimationRef.current = requestAnimationFrame(updateBirthTimer);
    };

    if (!isPaused) {
      birthAnimationRef.current = requestAnimationFrame(updateBirthTimer);
    }

    return () => {
      if (birthAnimationRef.current) {
        cancelAnimationFrame(birthAnimationRef.current);
      }
    };
  }, [birthDate, isPaused]);

  // -------------------- Goals countdown update --------------------
  useEffect(() => {
    const updateGoals = () => {
      setGoals((prevGoals) =>
        prevGoals.map((goal) => {
          if (!goal.deadline) return goal;
          const now = new Date();
          const deadline = new Date(goal.deadline);
          const diff = deadline - now;

          if (diff <= 0) {
            return { ...goal, remaining: { completed: true } };
          }

          const days = Math.floor(diff / (1000 * 60 * 60 * 24));
          const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
          const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
          const seconds = Math.floor((diff % (1000 * 60)) / 1000);

          return { ...goal, remaining: { days, hours, minutes, seconds } };
        })
      );
      goalsAnimationRef.current = requestAnimationFrame(updateGoals);
    };

    if (!isPaused) {
      goalsAnimationRef.current = requestAnimationFrame(updateGoals);
    }

    return () => {
      if (goalsAnimationRef.current) {
        cancelAnimationFrame(goalsAnimationRef.current);
      }
    };
  }, [isPaused]);

  // -------------------- Goal CRUD --------------------
  const addGoal = () => {
    if (!newGoalTitle.trim() || !newGoalDeadline) return;
    const newGoal = {
      id: crypto.randomUUID?.() || Date.now() + Math.random(),
      title: newGoalTitle,
      deadline: newGoalDeadline,
      remaining: {},
    };
    setGoals((prev) => [...prev, newGoal]);
    setNewGoalTitle('');
    setNewGoalDeadline('');
  };

  const deleteGoal = (id) => {
    if (window.confirm(t('delete') + '?')) {
      setGoals((prev) => prev.filter((g) => g.id !== id));
    }
  };

  const startEdit = (goal) => {
    setEditingGoal({ ...goal });
  };

  const saveEdit = () => {
    if (!editingGoal.title || !editingGoal.deadline) return;
    setGoals((prev) =>
      prev.map((g) => (g.id === editingGoal.id ? { ...editingGoal } : g))
    );
    setEditingGoal(null);
  };

  const cancelEdit = () => setEditingGoal(null);

  // -------------------- Life progress --------------------
  const lifeProgress = useMemo(() => {
    if (!birthDate) return 0;
    const birth = new Date(birthDate);
    const now = new Date();
    const yearsLived = differenceInYears(now, birth);
    return Math.min(100, (yearsLived / lifeExpectancyYears) * 100);
  }, [birthDate, birthTime.years, lifeExpectancyYears]);

  const formatNumber = (num) => {
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  };

  // -------------------- Render --------------------
  return (
    <div className="space-y-6 p-4 sm:p-6 max-w-7xl mx-auto" aria-live="polite">
      {/* Top bar: Language, Pause, Settings */}
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div className="flex gap-2">
          <button
            onClick={() => setLanguage('en')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
              language === 'en'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
            }`}
          >
            {t('en')}
          </button>
          <button
            onClick={() => setLanguage('bn')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
              language === 'bn'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
            }`}
          >
            {t('bn')}
          </button>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setIsPaused(!isPaused)}
            className="px-4 py-2 bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 rounded-lg text-sm font-medium transition"
          >
            {isPaused ? t('resume') : t('pause')}
          </button>
          <button
            onClick={() => setShowSettings(!showSettings)}
            className="px-4 py-2 bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 rounded-lg text-sm font-medium transition flex items-center gap-1"
          >
            <Settings className="w-4 h-4" />
            {t('settings')}
          </button>
        </div>
      </div>

      {/* Settings Panel */}
      {showSettings && (
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-2xl border border-gray-200 dark:border-gray-700 transition-all">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-xl font-bold text-gray-900 dark:text-white">{t('settings')}</h3>
            <button
              onClick={() => setShowSettings(false)}
              className="p-1 hover:bg-gray-200 dark:hover:bg-gray-700 rounded"
            >
              <X className="w-5 h-5 text-gray-500" />
            </button>
          </div>

          {/* Birth & Life Expectancy */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                {t('birthDateLabel')}
              </label>
              <input
                type="date"
                value={birthDate}
                onChange={(e) => setBirthDate(e.target.value)}
                className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                {t('lifeExpectancyLabel')}
              </label>
              <input
                type="number"
                min="1"
                max="150"
                value={lifeExpectancyYears}
                onChange={(e) => setLifeExpectancyYears(parseInt(e.target.value) || 80)}
                className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              />
            </div>
          </div>

          {/* Add New Goal */}
          <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
            <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
              <Plus className="w-5 h-5 text-green-600" />
              {t('addGoal')}
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                placeholder={t('goalPlaceholder')}
                value={newGoalTitle}
                onChange={(e) => setNewGoalTitle(e.target.value)}
                className="p-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              />
              <input
                type="date"
                value={newGoalDeadline}
                onChange={(e) => setNewGoalDeadline(e.target.value)}
                className="p-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              />
              <button
                onClick={addGoal}
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition flex items-center justify-center gap-1"
              >
                <Plus className="w-4 h-4" />
                {t('addGoal')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Life Timer Card */}
      <div className="bg-gradient-to-br from-blue-600 to-purple-600 rounded-xl p-6 sm:p-8 text-white shadow-2xl">
        <div className="flex items-center gap-3 mb-6">
          <Heart className="w-8 h-8 text-white/80" />
          <h2 className="text-2xl sm:text-3xl font-bold">{t('timeLived')}</h2>
        </div>

        <div className="text-center mb-6">
          <div className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-mono font-bold tracking-wider break-all">
            {formatNumber(birthTime.totalMs)}
          </div>
          <p className="text-xs sm:text-sm text-white/70 mt-2">{t('millisecondsSinceBirth')}</p>
        </div>

        <div className="grid grid-cols-2 xs:grid-cols-4 sm:grid-cols-7 gap-2 sm:gap-4 text-center">
          {[
            { label: t('years'), value: birthTime.years },
            { label: t('months'), value: birthTime.months },
            { label: t('days'), value: birthTime.days },
            { label: t('hours'), value: birthTime.hours },
            { label: t('minutes'), value: birthTime.minutes },
            { label: t('seconds'), value: birthTime.seconds },
            { label: t('ms'), value: birthTime.milliseconds },
          ].map((unit, idx) => (
            <div key={idx} className="bg-white/10 backdrop-blur-sm rounded-lg p-2 sm:p-3">
              <div className="text-lg sm:text-xl md:text-2xl lg:text-3xl font-bold">{unit.value}</div>
              <div className="text-[0.6rem] sm:text-xs uppercase tracking-wider text-white/70">{unit.label}</div>
            </div>
          ))}
        </div>

        <div className="mt-6 text-xs sm:text-sm text-white/70 flex flex-wrap justify-between items-center">
          <div>{t('born')}: {new Date(birthDate).toLocaleDateString()}</div>
          <div>{t('today')}: {new Date().toLocaleDateString()}</div>
        </div>

        <div className="mt-6">
          <div className="flex justify-between text-xs sm:text-sm text-white/70 mb-1">
            <span>{t('lifeProgress')}</span>
            <span>{Math.round(lifeProgress)}% {t('of')} {lifeExpectancyYears} {t('years')}</span>
          </div>
          <div className="w-full bg-white/30 rounded-full h-2.5">
            <div
              className="bg-white h-2.5 rounded-full transition-all duration-300"
              style={{ width: `${lifeProgress}%` }}
            ></div>
          </div>
        </div>
      </div>

      {/* Goals List */}
      {goals.length > 0 ? (
        <div className="space-y-4">
          {goals.map((goal) => (
            <div
              key={goal.id}
              className="bg-gradient-to-br from-purple-600 to-pink-600 rounded-xl p-6 text-white shadow-2xl"
            >
              {editingGoal?.id === goal.id ? (
                <div className="space-y-4">
                  <input
                    type="text"
                    value={editingGoal.title}
                    onChange={(e) => setEditingGoal({ ...editingGoal, title: e.target.value })}
                    className="w-full p-2 rounded bg-white/20 text-white placeholder-white/50 border border-white/30"
                    placeholder={t('goalTitle')}
                  />
                  <input
                    type="date"
                    value={editingGoal.deadline}
                    onChange={(e) => setEditingGoal({ ...editingGoal, deadline: e.target.value })}
                    className="w-full p-2 rounded bg-white/20 text-white border border-white/30"
                  />
                  <div className="flex gap-2">
                    <button
                      onClick={saveEdit}
                      className="px-4 py-2 bg-green-500 rounded hover:bg-green-600 transition"
                    >
                      {t('save')}
                    </button>
                    <button
                      onClick={cancelEdit}
                      className="px-4 py-2 bg-gray-500 rounded hover:bg-gray-600 transition"
                    >
                      {t('cancel')}
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex items-center gap-3 mb-4">
                    <Target className="w-6 h-6 text-white/80" />
                    <h2 className="text-xl sm:text-2xl font-bold">{t('goalCountdown')}</h2>
                  </div>
                  <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-4">
                    <div className="flex-1">
                      <p className="text-xs sm:text-sm text-white/70">{t('goalTitle')}</p>
                      <p className="text-base sm:text-lg font-bold break-words">{goal.title}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <div>
                        <p className="text-xs sm:text-sm text-white/70">{t('deadline')}</p>
                        <p className="text-sm sm:text-base font-semibold">
                          {new Date(goal.deadline).toLocaleDateString()}
                        </p>
                      </div>
                      <button
                        onClick={() => startEdit(goal)}
                        className="p-2 hover:bg-white/20 rounded transition"
                      >
                        <Edit className="w-5 h-5" />
                      </button>
                      <button
                        onClick={() => deleteGoal(goal.id)}
                        className="p-2 hover:bg-white/20 rounded transition"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  </div>

                  {goal.remaining.completed ? (
                    <div className="text-center py-4">
                      <p className="text-4xl mb-2">🎉</p>
                      <p className="text-lg sm:text-xl font-bold">{t('goalCompleted')}</p>
                    </div>
                  ) : (
                    <>
                      <div className="text-center mb-4">
                        <p className="text-xs sm:text-sm text-white/70">{t('remaining')}</p>
                        <div className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-mono font-bold tracking-wider overflow-x-auto whitespace-nowrap pb-1">
                          {goal.remaining.days}d {goal.remaining.hours}h {goal.remaining.minutes}m{' '}
                          {goal.remaining.seconds}s
                        </div>
                      </div>
                      <div className="grid grid-cols-4 gap-2 sm:gap-3 text-center">
                        {['days', 'hours', 'minutes', 'seconds'].map((unit) => (
                          <div key={unit} className="bg-white/10 backdrop-blur-sm rounded-lg p-2">
                            <div className="text-lg sm:text-xl md:text-2xl font-bold">
                              {goal.remaining[unit]}
                            </div>
                            <div className="text-[0.6rem] sm:text-xs uppercase tracking-wider text-white/70">
                              {t(unit + 'Remaining')}
                            </div>
                          </div>
                        ))}
                      </div>
                    </>
                  )}
                </>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 text-center shadow-lg border border-gray-200 dark:border-gray-700">
          <Target className="w-12 h-12 mx-auto text-gray-400 mb-2" />
          <p className="text-gray-600 dark:text-gray-400">{t('noGoal')}</p>
        </div>
      )}
    </div>
  );
};

export default LifeProgress;