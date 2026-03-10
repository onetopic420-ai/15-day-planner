import { useState, useEffect, useMemo, useCallback } from 'react';

// ------------------- কাস্টম হুক -------------------

const useLocalStorage = (key, initialValue) => {
  const [storedValue, setStoredValue] = useState(() => {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.error(error);
      return initialValue;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(storedValue));
    } catch (error) {
      console.error(error);
    }
  }, [key, storedValue]);

  return [storedValue, setStoredValue];
};

// আজকের তারিখ রিয়েল-টাইমে আপডেট হয়
const useTodayDate = () => {
  const getToday = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const [today, setToday] = useState(getToday);

  useEffect(() => {
    const checkDate = () => {
      const newToday = getToday();
      if (newToday !== today) setToday(newToday);
    };
    const interval = setInterval(checkDate, 60000);
    document.addEventListener('visibilitychange', checkDate);
    return () => {
      clearInterval(interval);
      document.removeEventListener('visibilitychange', checkDate);
    };
  }, [today]);

  return today;
};

// ------------------- কনফার্মেশন মডেল -------------------

const ConfirmModal = ({ isOpen, message, onConfirm, onCancel }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl max-w-md w-full p-6 transform transition-all animate-slideUp">
        <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
          <span className="text-2xl">⚠️</span> Confirmation
        </h3>
        <p className="text-gray-700 dark:text-gray-300 mb-6 text-lg">{message}</p>
        <div className="flex justify-end gap-3">
          <button
            onClick={onCancel}
            className="px-5 py-2.5 bg-gray-200 hover:bg-gray-300 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-800 dark:text-gray-200 rounded-xl font-medium transition-all"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="px-5 py-2.5 bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white rounded-xl font-medium shadow-md transition-all"
          >
            Confirm
          </button>
        </div>
      </div>
    </div>
  );
};

// ------------------- স্ক্রোল টু টপ বাটন -------------------

const ScrollToTop = () => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const toggleVisibility = () => setIsVisible(window.pageYOffset > 300);
    window.addEventListener('scroll', toggleVisibility);
    return () => window.removeEventListener('scroll', toggleVisibility);
  }, []);

  const scrollToTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });

  if (!isVisible) return null;

  return (
    <button
      onClick={scrollToTop}
      className="fixed bottom-6 right-6 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white p-3 rounded-full shadow-lg transition-all transform hover:scale-110 z-40"
      aria-label="Scroll to top"
    >
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
      </svg>
    </button>
  );
};

// ------------------- ২৫টি অনুপ্রেরণামূলক উক্তি (ইংরেজি ও বাংলা) -------------------
const motivationalQuotes = [
  {
    english: "It always seems impossible until it's done.",
    bangla: "কাজটা শেষ না হওয়া পর্যন্ত সবসময় অসম্ভব মনে হয়।"
  },
  {
    english: "The future depends on what you do today.",
    bangla: "ভবিষ্যৎ নির্ভর করে আপনি আজ কী করেন তার ওপর।"
  },
  {
    english: "Don't watch the clock; do what it does. Keep going.",
    bangla: "ঘড়ি দেখবেন না; ঘড়ি যা করে তাই করুন। চলতে থাকুন।"
  },
  {
    english: "Your only limit is your mind.",
    bangla: "আপনার একমাত্র সীমা হলো আপনার মন।"
  },
  {
    english: "Success is not final, failure is not fatal: it is the courage to continue that counts.",
    bangla: "সফলতা চূড়ান্ত নয়, ব্যর্থতা মারাত্মক নয়: চলতে থাকার সাহসই আসল।"
  },
  {
    english: "The harder you work for something, the greater you'll feel when you achieve it.",
    bangla: "কোনো কিছুর জন্য যত কঠোর পরিশ্রম করবেন, তা অর্জন করার পর তত বেশি ভালো লাগবে।"
  },
  {
    english: "Dream bigger. Do bigger.",
    bangla: "বড় স্বপ্ন দেখুন। বড় কিছু করুন।"
  },
  {
    english: "Wake up with determination. Go to bed with satisfaction.",
    bangla: "দৃঢ় সংকল্প নিয়ে ঘুম থেকে উঠুন। সন্তুষ্টি নিয়ে ঘুমাতে যান।"
  },
  {
    english: "Do something today that your future self will thank you for.",
    bangla: "আজ এমন কিছু করুন যার জন্য ভবিষ্যতের আপনি কৃতজ্ঞ থাকবেন।"
  },
  {
    english: "It's going to be hard, but hard does not mean impossible.",
    bangla: "কঠিন হবে, কিন্তু কঠিন মানেই অসম্ভব নয়।"
  },
  {
    english: "The secret of getting ahead is getting started.",
    bangla: "এগিয়ে যাওয়ার রহস্য হলো শুরু করে দেওয়া।"
  },
  {
    english: "Believe you can and you're halfway there.",
    bangla: "বিশ্বাস করুন আপনি পারবেন, তাহলে আপনি অর্ধেক পথ পেরিয়ে গেছেন।"
  },
  {
    english: "Everything you’ve ever wanted is on the other side of fear.",
    bangla: "আপনি যা কিছু চেয়েছেন তা সবই ভয়ের অপর পাশে অবস্থিত।"
  },
  {
    english: "Small steps every day lead to big results.",
    bangla: "প্রতিদিনের ছোট ছোট পদক্ষেপ বড় ফলাফল আনে।"
  },
  {
    english: "Your time is limited, don't waste it living someone else's life.",
    bangla: "আপনার সময় সীমিত, অন্যের জীবন যাপনে তা নষ্ট করবেন না।"
  },
  {
    english: "If you get tired, learn to rest, not to quit.",
    bangla: "ক্লান্ত হলে বিশ্রাম নিতে শিখুন, ছেড়ে দিতে নয়।"
  },
  {
    english: "The only way to do great work is to love what you do.",
    bangla: "মহান কাজ করার একমাত্র উপায় হলো আপনি যা করেন তাকে ভালোবাসা।"
  },
  {
    english: "Opportunities don't happen. You create them.",
    bangla: "সুযোগ তৈরি হয় না। আপনাকে সেগুলো তৈরি করতে হয়।"
  },
  {
    english: "Don't let yesterday take up too much of today.",
    bangla: "গতকালকে আজকের বেশি জায়গা দেবেন না।"
  },
  {
    english: "You are stronger than you think.",
    bangla: "আপনি যা ভাবেন তার চেয়ে অনেক শক্তিশালী।"
  },
  {
    english: "The best time to plant a tree was 20 years ago. The second best time is now.",
    bangla: "গাছ লাগানোর সবচেয়ে ভালো সময় ছিল ২০ বছর আগে। দ্বিতীয় ভালো সময় হলো এখন।"
  },
  {
    english: "Success is the sum of small efforts, repeated day in and day out.",
    bangla: "সফলতা হলো ছোট ছোট প্রচেষ্টার সমষ্টি, যা দিনের পর দিন পুনরাবৃত্তি করা হয়।"
  },
  {
    english: "Keep your face always toward the sunshine—and shadows will fall behind you.",
    bangla: "সবসময় সূর্যালোকের দিকে মুখ রাখুন—ছায়াগুলো পিছনে পড়ে থাকবে।"
  },
  {
    english: "What you get by achieving your goals is not as important as what you become by achieving your goals.",
    bangla: "লক্ষ্য অর্জনের পর যা পান তা নয়, বরং লক্ষ্য অর্জনের মাধ্যমে আপনি যা হয়ে ওঠেন সেটাই গুরুত্বপূর্ণ।"
  },
  {
    english: "The only person you are destined to become is the person you decide to be.",
    bangla: "আপনি যে ব্যক্তি হওয়ার জন্য নির্ধারিত, তিনি হলেন আপনি নিজেই যিনি হওয়ার সিদ্ধান্ত নেন।"
  }
];

// ------------------- মেইন কম্পোনেন্ট -------------------

const DailyActivity = () => {
  const today = useTodayDate();

  // স্টেট
  const [currentEntry, setCurrentEntry] = useState({
    bangla: '',
    english: '',
    tags: '',
    date: today,
  });
  const [entries, setEntries] = useLocalStorage('dailyActivities', {});
  const [searchTerm, setSearchTerm] = useState('');
  const [showStats, setShowStats] = useState(false);
  const [darkMode, setDarkMode] = useState(
    localStorage.getItem('darkMode') === 'true' || 
    (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches)
  );
  const [modal, setModal] = useState({ isOpen: false, message: '', onConfirm: null });
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  // র‍্যান্ডম উক্তি (প্রতি রিফ্রেশে পরিবর্তিত হয়)
  const [randomQuote, setRandomQuote] = useState(() => {
    const randomIndex = Math.floor(Math.random() * motivationalQuotes.length);
    return motivationalQuotes[randomIndex];
  });

  // ডার্ক মোড ইফেক্ট
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('darkMode', darkMode);
  }, [darkMode]);

  // স্ট্রীক ক্যালকুলেশন
  const calculateStreak = useCallback((entriesObj) => {
    let currentDate = new Date(today);
    let streak = 0;
    while (true) {
      const dateStr = currentDate.toISOString().split('T')[0];
      if (entriesObj[dateStr]) {
        streak++;
        currentDate.setDate(currentDate.getDate() - 1);
      } else break;
    }
    return streak;
  }, [today]);

  // ফর্ম হ্যান্ডলার
  const handleChange = useCallback((field, value) => {
    setCurrentEntry(prev => ({ ...prev, [field]: value }));
    setHasUnsavedChanges(true);
  }, []);

  // সর্বোচ্চ ৭ দিন রাখার ফাংশন
  const keepLast7Days = useCallback((entriesObj) => {
    const dates = Object.keys(entriesObj).sort().reverse();
    if (dates.length <= 7) return entriesObj;
    const filtered = {};
    dates.slice(0, 7).forEach(date => { filtered[date] = entriesObj[date]; });
    return filtered;
  }, []);

  // সেভ
  const handleSave = useCallback(() => {
    const updatedEntry = { ...currentEntry };
    if (!updatedEntry.bangla.trim() && !updatedEntry.english.trim()) {
      alert('Please write something.');
      return;
    }

    setEntries(prev => {
      const newEntries = { ...prev, [updatedEntry.date]: updatedEntry };
      const limited = keepLast7Days(newEntries);

      const streak = calculateStreak(limited);
      if (streak >= 7) alert('🎉 Congratulations! You have entered for 7 consecutive days!');
      else if (streak >= 3) alert(`🔥 ${streak} days in a row! Keep going!`);

      return limited;
    });

    setCurrentEntry({ bangla: '', english: '', tags: '', date: today });
    setHasUnsavedChanges(false);
  }, [currentEntry, today, setEntries, calculateStreak, keepLast7Days]);

  // লোড এন্ট্রি (এডিট)
  const loadEntry = useCallback((date) => {
    const entry = entries[date];
    if (!entry) return;
    if (hasUnsavedChanges) {
      setModal({
        isOpen: true,
        message: 'You have unsaved changes. Load new entry anyway?',
        onConfirm: () => {
          setCurrentEntry({ ...entry, date });
          setHasUnsavedChanges(false);
          setModal({ isOpen: false, message: '', onConfirm: null });
        }
      });
    } else {
      setCurrentEntry({ ...entry, date });
    }
  }, [entries, hasUnsavedChanges]);

  // ডিলিট
  const openDeleteModal = useCallback((date, e) => {
    e.stopPropagation();
    setModal({
      isOpen: true,
      message: 'Are you sure you want to delete this entry?',
      onConfirm: () => {
        setEntries(prev => {
          const newEntries = { ...prev };
          delete newEntries[date];
          return newEntries;
        });
        if (currentEntry.date === date) {
          setCurrentEntry({ bangla: '', english: '', tags: '', date: today });
          setHasUnsavedChanges(false);
        }
        setModal({ isOpen: false, message: '', onConfirm: null });
      }
    });
  }, [setEntries, currentEntry.date, today]);

  const closeModal = useCallback(() => setModal({ isOpen: false, message: '', onConfirm: null }), []);

  // ফরম্যাট তারিখ
  const formatDate = useCallback((dateStr) => {
    const options = { weekday: 'long', year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateStr).toLocaleDateString(undefined, options);
  }, []);

  // কপি
  const copyEntry = useCallback((entry) => {
    const parts = [
      `📅 ${formatDate(entry.date)}`,
      entry.bangla && `🇧🇩 ${entry.bangla}`,
      entry.english && `🇬🇧 ${entry.english}`,
      entry.tags && `🏷️ Tags: ${entry.tags}`
    ].filter(Boolean);
    navigator.clipboard.writeText(parts.join('\n\n'));
    alert('Copied!');
  }, [formatDate]);

  // ইতিহাস সাজানো
  const historyEntries = useMemo(() => {
    return Object.entries(entries)
      .sort(([a], [b]) => b.localeCompare(a))
      .map(([date, entry]) => ({ ...entry, date }));
  }, [entries]);

  // সার্চ ফিল্টার
  const filteredEntries = useMemo(() => {
    if (!searchTerm.trim()) return historyEntries;
    const term = searchTerm.toLowerCase();
    return historyEntries.filter(e =>
      e.bangla.toLowerCase().includes(term) ||
      e.english.toLowerCase().includes(term) ||
      (e.tags && e.tags.toLowerCase().includes(term))
    );
  }, [historyEntries, searchTerm]);

  // পরিসংখ্যান
  const stats = useMemo(() => {
    const total = historyEntries.length;
    const hasToday = historyEntries.some(e => e.date === today);
    const longest = historyEntries.reduce((max, e) => {
      const len = (e.bangla?.length || 0) + (e.english?.length || 0);
      return len > max.len ? { len, date: e.date } : max;
    }, { len: 0, date: null });
    return { total, hasToday, longest, lastDate: historyEntries[0]?.date || null };
  }, [historyEntries, today]);

  // এক্সপোর্ট
  const exportData = useCallback(() => {
    const blob = new Blob([JSON.stringify(entries, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `daily-activity-backup-${today}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, [entries, today]);

  // ইম্পোর্ট
  const importData = useCallback((e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const imported = JSON.parse(ev.target.result);
        if (typeof imported !== 'object' || imported === null) throw new Error();
        const limited = keepLast7Days(imported);
        const originalCount = Object.keys(imported).length;
        const keptCount = Object.keys(limited).length;
        setModal({
          isOpen: true,
          message: originalCount > keptCount
            ? `Only last 7 days will be kept. ${originalCount} days found, ${keptCount} will be kept. Continue?`
            : 'This will overwrite current data. Continue?',
          onConfirm: () => {
            setEntries(limited);
            setModal({ isOpen: false, message: '', onConfirm: null });
          }
        });
      } catch {
        alert('Invalid JSON file.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  }, [setEntries, keepLast7Days]);

  // ট্যাগ লিস্ট
  const tagsList = useMemo(() => {
    const set = new Set();
    historyEntries.forEach(e => {
      if (e.tags) e.tags.split(',').map(t => t.trim()).filter(Boolean).forEach(t => set.add(t));
    });
    return Array.from(set);
  }, [historyEntries]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 transition-colors">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header and Dark Mode Toggle */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
          <div>
            <h1 className="text-4xl md:text-5xl font-extrabold bg-gradient-to-r from-green-600 to-blue-600 bg-clip-text text-transparent">
              ✅ Daily Activity
            </h1>
            <p className="text-gray-600 dark:text-gray-400 text-lg mt-1">Track what you do every day</p>
          </div>
          <button
            onClick={() => setDarkMode(!darkMode)}
            className="p-3 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-full shadow-lg hover:shadow-xl transition-all"
          >
            {darkMode ? '☀️' : '🌙'}
          </button>
        </div>

        {/* Random Motivational Quote (English + Bengali) */}
        <div className="mb-8 relative overflow-hidden rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 p-1 shadow-xl">
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 text-center">
            <p className="text-xl md:text-2xl font-medium text-gray-800 dark:text-gray-200 italic">
              "{randomQuote.english}"
            </p>
            <p className="text-lg text-gray-600 dark:text-gray-400 mt-2">
              "{randomQuote.bangla}"
            </p>
            <div className="absolute -top-10 -right-10 w-32 h-32 bg-amber-300/20 rounded-full blur-3xl"></div>
            <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-orange-300/20 rounded-full blur-3xl"></div>
          </div>
        </div>

        {/* Info Bar */}
        <div className="bg-gradient-to-r from-blue-500 to-indigo-600 rounded-2xl shadow-xl p-5 mb-8 text-white flex items-start gap-3">
          <span className="text-2xl">ℹ️</span>
          <p className="text-lg font-medium">Only the last 7 days are kept. Older entries are automatically removed. Don't forget to backup.</p>
        </div>

        {/* Today's Form */}
        <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-2xl p-6 md:p-8 mb-10 border border-gray-200 dark:border-gray-700">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <h2 className="text-2xl font-bold text-gray-800 dark:text-white flex items-center gap-2">
              <span className="bg-green-500 text-white px-4 py-2 rounded-full text-sm">📝 Today</span>
              <span className="text-gray-600 dark:text-gray-300">{formatDate(today)}</span>
            </h2>
            {stats.hasToday && (
              <span className="bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300 px-4 py-2 rounded-full text-sm font-medium flex items-center gap-1">
                <span>✅</span> Entry exists for today
              </span>
            )}
          </div>

          <div className="space-y-5">
            <div>
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2 flex items-center gap-2">
                <span className="text-xl">🇧🇩</span> Bengali (What you did)
              </label>
              <textarea
                value={currentEntry.bangla}
                onChange={(e) => handleChange('bangla', e.target.value)}
                rows="3"
                className="w-full px-5 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-4 focus:ring-green-200 dark:focus:ring-green-800 bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200 transition resize-none"
                placeholder="e.g., Read Quran, Went to gym, Worked on project..."
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2 flex items-center gap-2">
                <span className="text-xl">🇬🇧</span> English (What you did)
              </label>
              <textarea
                value={currentEntry.english}
                onChange={(e) => handleChange('english', e.target.value)}
                rows="3"
                className="w-full px-5 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-4 focus:ring-green-200 dark:focus:ring-green-800 bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200 transition resize-none"
                placeholder="e.g., Read Quran, Went to gym, Worked on project..."
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2 flex items-center gap-2">
                <span className="text-xl">🏷️</span> Tags (separate with commas)
              </label>
              <input
                type="text"
                value={currentEntry.tags || ''}
                onChange={(e) => handleChange('tags', e.target.value)}
                className="w-full px-5 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-4 focus:ring-green-200 dark:focus:ring-green-800 bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200 transition"
                placeholder="e.g., health, study, work"
              />
              {tagsList.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {tagsList.map(tag => (
                    <span
                      key={tag}
                      onClick={() => setSearchTerm(tag)}
                      className="cursor-pointer bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 px-3 py-1.5 rounded-full text-sm hover:bg-gray-200 dark:hover:bg-gray-600 transition flex items-center gap-1"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="flex justify-end gap-3 pt-2">
              {hasUnsavedChanges && (
                <span className="text-orange-600 dark:text-orange-400 self-center font-medium flex items-center gap-1">
                  <span className="w-2 h-2 bg-orange-500 rounded-full animate-pulse"></span>
                  Unsaved
                </span>
              )}
              <button
                onClick={handleSave}
                className="px-8 py-3 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white font-semibold rounded-xl shadow-lg transition-all transform hover:scale-105 flex items-center gap-2"
              >
                <span>💾</span> Save
              </button>
            </div>
          </div>
        </div>

        {/* Control Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => setShowStats(!showStats)}
              className="px-5 py-2.5 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white font-medium rounded-xl shadow-md transition-all flex items-center gap-2"
            >
              <span>📊</span> {showStats ? 'Hide Statistics' : 'Show Statistics'}
            </button>
            <button
              onClick={exportData}
              className="px-5 py-2.5 bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 text-white font-medium rounded-xl shadow-md transition-all flex items-center gap-2"
            >
              <span>⬇️</span> Backup
            </button>
            <label className="px-5 py-2.5 bg-gradient-to-r from-indigo-500 to-purple-500 hover:from-indigo-600 hover:to-purple-600 text-white font-medium rounded-xl shadow-md transition-all flex items-center gap-2 cursor-pointer">
              <span>⬆️</span> Import
              <input type="file" accept=".json" onChange={importData} className="hidden" />
            </label>
          </div>
          <div className="relative w-full sm:w-80">
            <input
              type="text"
              placeholder="🔍 Search history..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-5 py-3 pl-12 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-200 focus:ring-4 focus:ring-green-200 dark:focus:ring-green-800 transition"
            />
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-xl">🔍</span>
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 text-xl"
              >
                ✕
              </button>
            )}
          </div>
        </div>

        {/* Statistics Card */}
        {showStats && (
          <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-xl p-6 mb-10 border border-gray-200 dark:border-gray-700">
            <h3 className="text-2xl font-bold text-gray-800 dark:text-white mb-6 flex items-center gap-2">
              <span>📈</span> Statistics
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-gradient-to-br from-purple-100 to-purple-200 dark:from-purple-900/40 dark:to-purple-800/40 p-5 rounded-xl text-center">
                <p className="text-sm text-purple-700 dark:text-purple-300">Total Entries</p>
                <p className="text-3xl font-bold text-purple-800 dark:text-purple-200">{stats.total}</p>
              </div>
              <div className="bg-gradient-to-br from-green-100 to-green-200 dark:from-green-900/40 dark:to-green-800/40 p-5 rounded-xl text-center">
                <p className="text-sm text-green-700 dark:text-green-300">Today's Entry</p>
                <p className="text-3xl font-bold text-green-800 dark:text-green-200">{stats.hasToday ? '✓' : '✗'}</p>
              </div>
              <div className="bg-gradient-to-br from-blue-100 to-blue-200 dark:from-blue-900/40 dark:to-blue-800/40 p-5 rounded-xl text-center">
                <p className="text-sm text-blue-700 dark:text-blue-300">Max Length</p>
                <p className="text-xl font-bold text-blue-800 dark:text-blue-200">{stats.longest.len} chars</p>
              </div>
              <div className="bg-gradient-to-br from-amber-100 to-amber-200 dark:from-amber-900/40 dark:to-amber-800/40 p-5 rounded-xl text-center">
                <p className="text-sm text-amber-700 dark:text-amber-300">Last Entry</p>
                <p className="text-lg font-bold text-amber-800 dark:text-amber-200">
                  {stats.lastDate ? formatDate(stats.lastDate).slice(0, 12) : 'None'}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* History */}
        <div>
          <h2 className="text-3xl font-bold text-gray-800 dark:text-white mb-6 flex items-center gap-2">
            <span>📜</span> History <span className="text-base font-normal text-gray-500 dark:text-gray-400">(last 7 days)</span>
          </h2>
          {filteredEntries.length === 0 ? (
            <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-xl p-12 text-center border border-gray-200 dark:border-gray-700">
              <p className="text-5xl mb-4">😴</p>
              <p className="text-2xl text-gray-600 dark:text-gray-400 mb-2">No activity found</p>
              <p className="text-gray-500 dark:text-gray-500">Write something today or change your search</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredEntries.map((entry) => {
                const isToday = entry.date === today;
                return (
                  <div
                    key={entry.date}
                    onClick={() => loadEntry(entry.date)}
                    className={`group bg-white dark:bg-gray-800 rounded-2xl shadow-xl hover:shadow-2xl transition-all p-6 border-2 cursor-pointer relative ${
                      isToday ? 'border-green-400 dark:border-green-600' : 'border-transparent hover:border-green-300 dark:hover:border-green-700'
                    }`}
                  >
                    {/* Action Buttons */}
                    <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition">
                      <button
                        onClick={(e) => { e.stopPropagation(); loadEntry(entry.date); }}
                        className="p-2 bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-400 rounded-lg hover:bg-blue-200 dark:hover:bg-blue-800 transition"
                        title="Edit"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                        </svg>
                      </button>
                      <button
                        onClick={(e) => { e.stopPropagation(); copyEntry(entry); }}
                        className="p-2 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition"
                        title="Copy"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
                        </svg>
                      </button>
                      <button
                        onClick={(e) => openDeleteModal(entry.date, e)}
                        className="p-2 bg-red-100 dark:bg-red-900/50 text-red-600 dark:text-red-400 rounded-lg hover:bg-red-200 dark:hover:bg-red-800 transition"
                        title="Delete"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>

                    {/* Content */}
                    <div className="pr-12">
                      <div className="flex items-center gap-2 mb-4">
                        <span className={`text-sm font-semibold px-3 py-1.5 rounded-full ${
                          isToday
                            ? 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300'
                            : 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300'
                        }`}>
                          {formatDate(entry.date)}
                          {isToday && <span className="ml-1">(Today)</span>}
                        </span>
                      </div>
                      {entry.tags && (
                        <div className="flex flex-wrap gap-1 mb-3">
                          {entry.tags.split(',').map(t => t.trim()).filter(Boolean).map(tag => (
                            <span key={tag} className="text-xs bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 px-2 py-1 rounded-full">#{tag}</span>
                          ))}
                        </div>
                      )}
                      {entry.bangla && (
                        <div className="mb-3">
                          <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1 flex items-center gap-1">
                            <span>🇧🇩</span> Bengali
                          </p>
                          <p className="text-gray-800 dark:text-gray-200 line-clamp-3 border-l-4 border-green-400 pl-3 italic">
                            {entry.bangla}
                          </p>
                        </div>
                      )}
                      {entry.english && (
                        <div>
                          <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1 flex items-center gap-1">
                            <span>🇬🇧</span> English
                          </p>
                          <p className="text-gray-800 dark:text-gray-200 line-clamp-3 border-l-4 border-blue-400 pl-3">
                            {entry.english}
                          </p>
                        </div>
                      )}
                      <div className="mt-4 text-xs text-gray-400 dark:text-gray-500 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                        </svg>
                        Click to edit
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Scroll to Top Button */}
        <ScrollToTop />

        {/* Confirmation Modal */}
        <ConfirmModal
          isOpen={modal.isOpen}
          message={modal.message}
          onConfirm={modal.onConfirm}
          onCancel={closeModal}
        />
      </div>
    </div>
  );
};

export default DailyActivity;