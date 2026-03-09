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

// ফিক্সড: টাইমজোন ইস্যু ছাড়াই আজকের তারিখ বের করা
const useTodayDate = () => {
  const getToday = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const [today] = useState(getToday);
  return today;
};

// ------------------- কনফার্মেশন মডেল -------------------

const ConfirmModal = ({ isOpen, message, onConfirm, onCancel }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl max-w-md w-full p-6 transform transition-all">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">নিশ্চিতকরণ</h3>
        <p className="text-gray-700 dark:text-gray-300 mb-6">{message}</p>
        <div className="flex justify-end gap-3">
          <button
            onClick={onCancel}
            className="px-4 py-2 bg-gray-200 hover:bg-gray-300 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-800 dark:text-gray-200 rounded-lg transition"
          >
            বাতিল
          </button>
          <button
            onClick={onConfirm}
            className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition"
          >
            নিশ্চিত করুন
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
    const toggleVisibility = () => {
      setIsVisible(window.pageYOffset > 300);
    };
    window.addEventListener('scroll', toggleVisibility);
    return () => window.removeEventListener('scroll', toggleVisibility);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (!isVisible) return null;

  return (
    <button
      onClick={scrollToTop}
      className="fixed bottom-6 right-6 bg-green-600 hover:bg-green-700 text-white p-3 rounded-full shadow-lg transition transform hover:scale-110 z-40"
      aria-label="স্ক্রোল টু টপ"
    >
      <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
      </svg>
    </button>
  );
};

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

  // ডার্ক মোড ইফেক্ট
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('darkMode', darkMode);
  }, [darkMode]);

  // ---------- স্ট্রীক ক্যালকুলেশন ফাংশন ----------
  const calculateStreak = useCallback((entriesObj) => {
    const todayStr = today;
    let currentDate = new Date(todayStr);
    let streak = 0;
    while (true) {
      const dateStr = currentDate.toISOString().split('T')[0];
      if (entriesObj[dateStr]) {
        streak++;
        currentDate.setDate(currentDate.getDate() - 1);
      } else {
        break;
      }
    }
    return streak;
  }, [today]);

  // ফর্ম হ্যান্ডলার - unsaved changes ট্র্যাক
  const handleChange = useCallback((field, value) => {
    setCurrentEntry(prev => ({ ...prev, [field]: value }));
    setHasUnsavedChanges(true);
  }, []);

  // সেভ - সর্বোচ্চ ৭ দিন রাখা হয়েছে, এবং ডেটা মিউটেশন ছাড়া
  const handleSave = useCallback(() => {
    const updatedEntry = { ...currentEntry };
    if (!updatedEntry.bangla.trim() && !updatedEntry.english.trim()) {
      alert('দয়া করে কিছু লিখুন।');
      return;
    }

    setEntries(prev => {
      // নতুন এন্ট্রি যোগ
      const newEntries = { ...prev, [updatedEntry.date]: updatedEntry };

      // সর্বোচ্চ ৭ দিন রাখার জন্য পুরোনো ডেটা বাদ দেওয়া
      const dates = Object.keys(newEntries).sort().reverse();
      let filteredEntries = newEntries;
      if (dates.length > 7) {
        filteredEntries = {};
        dates.slice(0, 7).forEach(date => {
          filteredEntries[date] = newEntries[date];
        });
      }

      // ---------- স্ট্রীক চেক ও রিওয়ার্ড মেসেজ ----------
      const streak = calculateStreak(filteredEntries);
      if (streak >= 7) {
        alert(`🎉 অভিনন্দন! আপনি টানা ৭ দিন এন্ট্রি করেছেন!`);
      } else if (streak >= 3) {
        alert(`🔥 টানা ${streak} দিন! চালিয়ে যান!`);
      }

      return filteredEntries;
    });

    // ফর্ম খালি করে আবার আজকের জন্য তৈরি
    setCurrentEntry({
      bangla: '',
      english: '',
      tags: '',
      date: today,
    });
    setHasUnsavedChanges(false);
  }, [currentEntry, today, setEntries, calculateStreak]);

  // লোড এন্ট্রি (এডিট করার জন্য) - unsaved changes চেক
  const loadEntry = useCallback((date) => {
    const entry = entries[date];
    if (entry) {
      if (hasUnsavedChanges) {
        setModal({
          isOpen: true,
          message: 'আপনার করা পরিবর্তনগুলি সংরক্ষিত হয়নি। কি নতুন এন্ট্রি লোড করবেন?',
          onConfirm: () => {
            setCurrentEntry({ ...entry, date });
            setHasUnsavedChanges(false);
            setModal({ isOpen: false, message: '', onConfirm: null });
          }
        });
      } else {
        setCurrentEntry({ ...entry, date });
      }
    }
  }, [entries, hasUnsavedChanges]);

  // ডিলিট (মডেল সহ)
  const openDeleteModal = useCallback((date, e) => {
    e.stopPropagation();
    setModal({
      isOpen: true,
      message: 'নিশ্চিতভাবে এন্ট্রিটি ডিলিট করতে চান?',
      onConfirm: () => {
        setEntries(prev => {
          const newEntries = { ...prev };
          delete newEntries[date];
          return newEntries;
        });
        // যদি ডিলিট করা এন্ট্রি বর্তমানে এডিট মোডে থাকে, তাহলে ফর্ম রিসেট
        if (currentEntry.date === date) {
          setCurrentEntry({
            bangla: '',
            english: '',
            tags: '',
            date: today,
          });
          setHasUnsavedChanges(false);
        }
        setModal({ isOpen: false, message: '', onConfirm: null });
      }
    });
  }, [setEntries, currentEntry.date, today]);

  const closeModal = useCallback(() => {
    setModal({ isOpen: false, message: '', onConfirm: null });
  }, []);

  // ফরম্যাট তারিখ
  const formatDate = useCallback((dateStr) => {
    const options = { weekday: 'long', year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateStr).toLocaleDateString('bn-BD', options);
  }, []);

  // কপি - ফিক্সড: অতিরিক্ত খালি লাইন বাদ
  const copyEntry = useCallback((entry) => {
    const tagsText = entry.tags ? `\n🏷️ ট্যাগ: ${entry.tags}` : '';
    const banglaPart = entry.bangla ? `🇧🇩 ${entry.bangla}` : '';
    const englishPart = entry.english ? `🇬🇧 ${entry.english}` : '';
    const text = [
      `📅 ${formatDate(entry.date)}`,
      banglaPart,
      englishPart,
      tagsText ? tagsText.substring(1) : ''
    ].filter(Boolean).join('\n\n');

    navigator.clipboard.writeText(text);
    alert('কপি হয়েছে!');
  }, [formatDate]);

  // ইতিহাস সাজানো (মেমো)
  const historyEntries = useMemo(() => {
    return Object.entries(entries)
      .sort(([dateA], [dateB]) => dateB.localeCompare(dateA))
      .map(([date, entry]) => ({ ...entry, date }));
  }, [entries]);

  // সার্চ ফিল্টার (ট্যাগ সহ)
  const filteredEntries = useMemo(() => {
    if (!searchTerm.trim()) return historyEntries;
    const term = searchTerm.toLowerCase();
    return historyEntries.filter(entry => 
      entry.bangla.toLowerCase().includes(term) ||
      entry.english.toLowerCase().includes(term) ||
      (entry.tags && entry.tags.toLowerCase().includes(term))
    );
  }, [historyEntries, searchTerm]);

  // পরিসংখ্যান (মেমো)
  const stats = useMemo(() => {
    const total = historyEntries.length;
    const hasToday = historyEntries.some(entry => entry.date === today);
    const longest = historyEntries.reduce((max, entry) => {
      const len = (entry.bangla?.length || 0) + (entry.english?.length || 0);
      return len > max.len ? { len, date: entry.date } : max;
    }, { len: 0, date: null });
    const lastDate = historyEntries[0]?.date || null;
    return { total, hasToday, longest, lastDate };
  }, [historyEntries, today]);

  // এক্সপোর্ট
  const exportData = useCallback(() => {
    const dataStr = JSON.stringify(entries, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `daily-activity-backup-${today}.json`;
    link.click();
    URL.revokeObjectURL(url);
  }, [entries, today]);

  // ইম্পোর্ট - ফিক্সড: ConfirmModal ব্যবহার করা হয়েছে
  const importData = useCallback((event) => {
    const file = event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const imported = JSON.parse(e.target.result);
        if (typeof imported === 'object' && imported !== null) {
          setModal({
            isOpen: true,
            message: 'বর্তমান ডেটা ওভাররাইট হবে। নিশ্চিত?',
            onConfirm: () => {
              setEntries(imported);
              setModal({ isOpen: false, message: '', onConfirm: null });
            }
          });
        } else {
          alert('ভালো JSON ফাইল নয়।');
        }
      } catch (error) {
        alert('JSON পার্স করতে সমস্যা হয়েছে।');
      }
    };
    reader.readAsText(file);
    event.target.value = '';
  }, [setEntries]);

  // ট্যাগ অপশন (কমা দিয়ে পৃথক)
  const tagsList = useMemo(() => {
    const allTags = new Set();
    historyEntries.forEach(entry => {
      if (entry.tags) {
        entry.tags.split(',').map(t => t.trim()).filter(Boolean).forEach(t => allTags.add(t));
      }
    });
    return Array.from(allTags);
  }, [historyEntries]);

  // ক্লিয়ার সার্চ
  const clearSearch = () => setSearchTerm('');

  return (
    <div className="max-w-4xl mx-auto p-4 md:p-6 bg-gray-50 dark:bg-gray-900 min-h-screen transition-colors">
      {/* হেডার ও ডার্ক মোড টগল */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl md:text-4xl font-bold text-gray-800 dark:text-white">
          ✅ দৈনিক কার্যকলাপ
          <span className="text-sm block text-gray-500 dark:text-gray-400 font-normal mt-1">Daily Activity</span>
        </h1>
        <button
          onClick={() => setDarkMode(!darkMode)}
          className="p-2 bg-gray-200 dark:bg-gray-700 rounded-full text-gray-800 dark:text-gray-200 hover:bg-gray-300 dark:hover:bg-gray-600 transition"
          aria-label="টগল ডার্ক মোড"
        >
          {darkMode ? '☀️' : '🌙'}
        </button>
      </div>

      {/* আজকের ফর্ম */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-6 mb-8 border border-gray-200 dark:border-gray-700 transition-all hover:shadow-2xl">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-gray-700 dark:text-gray-200 flex items-center">
            <span className="bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200 rounded-full px-4 py-1.5 text-sm mr-3 flex items-center">
              <span className="mr-1">📝</span> আজ
            </span>
            {formatDate(today)}
          </h2>
          {stats.hasToday && (
            <span className="text-xs bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200 px-3 py-1 rounded-full">
              আজকের এন্ট্রি আছে
            </span>
          )}
        </div>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 flex items-center">
              <span className="mr-1">🇧🇩</span> বাংলা (কী কী করলেন)
            </label>
            <textarea
              value={currentEntry.bangla}
              onChange={(e) => handleChange('bangla', e.target.value)}
              rows="3"
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200 transition"
              placeholder="যেমন: কুরআন পড়লাম, জিম করলাম, প্রোজেক্টের কাজ করলাম..."
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 flex items-center">
              <span className="mr-1">🇬🇧</span> English (What you did)
            </label>
            <textarea
              value={currentEntry.english}
              onChange={(e) => handleChange('english', e.target.value)}
              rows="3"
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200 transition"
              placeholder="e.g., Read Quran, Went to gym, Worked on project..."
            />
          </div>
          {/* ট্যাগ ইনপুট */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 flex items-center">
              <span className="mr-1">🏷️</span> ট্যাগ (কমা দিয়ে আলাদা করুন)
            </label>
            <input
              type="text"
              value={currentEntry.tags || ''}
              onChange={(e) => handleChange('tags', e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200 transition"
              placeholder="যেমন: স্বাস্থ্য, পড়াশোনা, কাজ"
            />
            {tagsList.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1">
                {tagsList.map(tag => (
                  <span
                    key={tag}
                    onClick={() => setSearchTerm(tag)}
                    className="cursor-pointer text-xs bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 px-2 py-1 rounded-full hover:bg-gray-300 dark:hover:bg-gray-600 transition"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}
          </div>
          <div className="flex justify-end gap-2">
            {hasUnsavedChanges && (
              <span className="text-sm text-orange-600 dark:text-orange-400 self-center">
                * আনসেভড পরিবর্তন
              </span>
            )}
            <button
              onClick={handleSave}
              className="px-6 py-2 bg-green-600 hover:bg-green-700 text-white font-medium rounded-lg shadow-md transition duration-200 transform hover:scale-105 flex items-center"
            >
              <span className="mr-1">💾</span> সংরক্ষণ / Save
            </button>
          </div>
        </div>
      </div>

      {/* কন্ট্রোল বার */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setShowStats(!showStats)}
            className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg shadow-md transition flex items-center"
          >
            <span className="mr-1">📊</span> {showStats ? 'স্ট্যাটিস্টিক্স লুকান' : 'স্ট্যাটিস্টিক্স দেখুন'}
          </button>
          <button
            onClick={exportData}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg shadow-md transition flex items-center"
            title="এক্সপোর্ট JSON"
          >
            <span className="mr-1">⬇️</span> ব্যাকআপ নিন
          </button>
          <label className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg shadow-md transition flex items-center cursor-pointer">
            <span className="mr-1">⬆️</span> ইম্পোর্ট
            <input type="file" accept=".json" onChange={importData} className="hidden" />
          </label>
        </div>
        <div className="relative">
          <input
            type="text"
            placeholder="🔍 ইতিহাসে খুঁজুন..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full md:w-64 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-200 focus:ring-2 focus:ring-green-500 focus:border-transparent"
          />
          {searchTerm && (
            <button
              onClick={clearSearch}
              className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      {/* স্ট্যাটিস্টিক্স কার্ড */}
      {showStats && (
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-6 mb-8 border border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-200 mb-4">📈 সংক্ষিপ্ত পরিসংখ্যান</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-purple-50 dark:bg-purple-900/20 p-4 rounded-lg text-center">
              <p className="text-sm text-gray-600 dark:text-gray-400">মোট এন্ট্রি</p>
              <p className="text-2xl font-bold text-purple-700 dark:text-purple-300">{stats.total}</p>
            </div>
            <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg text-center">
              <p className="text-sm text-gray-600 dark:text-gray-400">আজকের এন্ট্রি</p>
              <p className="text-2xl font-bold text-green-700 dark:text-green-300">{stats.hasToday ? '✓' : '✗'}</p>
            </div>
            <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg text-center">
              <p className="text-sm text-gray-600 dark:text-gray-400">সর্বোচ্চ দৈর্ঘ্য</p>
              <p className="text-xl font-bold text-blue-700 dark:text-blue-300">{stats.longest.len} অক্ষর</p>
            </div>
            <div className="bg-amber-50 dark:bg-amber-900/20 p-4 rounded-lg text-center">
              <p className="text-sm text-gray-600 dark:text-gray-400">সর্বশেষ তারিখ</p>
              <p className="text-sm font-bold text-amber-700 dark:text-amber-300">
                {stats.lastDate ? formatDate(stats.lastDate).slice(0, 12) : 'নেই'}
              </p>
            </div>
          </div>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-4">
            * শুধুমাত্র সর্বশেষ ৭ দিনের এন্ট্রি সংরক্ষিত থাকে। ব্যাকআপ নিতে ভুলবেন না।
          </p>
        </div>
      )}

      {/* ইতিহাস */}
      <div>
        <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-4 flex items-center">
          <span className="mr-2">📜</span> ইতিহাস / History
          <span className="text-sm font-normal text-gray-500 dark:text-gray-400 ml-2">(সর্বশেষ ৭ দিন)</span>
        </h2>
        {filteredEntries.length === 0 ? (
          <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-2xl shadow-md border border-gray-200 dark:border-gray-700">
            <p className="text-gray-500 dark:text-gray-400 mb-2">😴 কোনো কার্যকলাপ নেই</p>
            <p className="text-sm text-gray-400 dark:text-gray-500">আজ কিছু লিখুন বা সার্চ পরিবর্তন করুন</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredEntries.map((entry) => {
              const isToday = entry.date === today;
              return (
                <div
                  key={entry.date}
                  onClick={() => loadEntry(entry.date)}
                  className={`bg-white dark:bg-gray-800 rounded-xl shadow-md hover:shadow-xl transition-all p-5 border-2 cursor-pointer relative group ${
                    isToday ? 'border-green-400 dark:border-green-600' : 'border-gray-200 dark:border-gray-700'
                  }`}
                >
                  {/* অ্যাকশন বাটন */}
                  <div className="absolute top-2 right-2 flex gap-1">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        loadEntry(entry.date);
                      }}
                      className="p-1 text-gray-400 hover:text-blue-500 transition"
                      title="এডিট"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                      </svg>
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        copyEntry(entry);
                      }}
                      className="p-1 text-gray-400 hover:text-blue-500 transition"
                      title="কপি"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
                      </svg>
                    </button>
                    <button
                      onClick={(e) => openDeleteModal(entry.date, e)}
                      className="p-1 text-gray-400 hover:text-red-500 transition"
                      title="ডিলিট"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                  <div className="pr-8">
                    <div className="flex items-center justify-between mb-3">
                      <span className={`text-sm font-medium px-3 py-1 rounded-full ${
                        isToday
                          ? 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300'
                          : 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300'
                      }`}>
                        {formatDate(entry.date)}
                        {isToday && <span className="ml-1">(আজ)</span>}
                      </span>
                    </div>
                    {entry.tags && (
                      <div className="mb-2 flex flex-wrap gap-1">
                        {entry.tags.split(',').map(tag => tag.trim()).filter(Boolean).map(tag => (
                          <span
                            key={tag}
                            className="text-xs bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 px-2 py-0.5 rounded-full"
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>
                    )}
                    {entry.bangla && (
                      <div className="mb-3">
                        <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 flex items-center mb-1">
                          <span className="mr-1">🇧🇩</span> বাংলা
                        </p>
                        <p className="text-gray-800 dark:text-gray-200 whitespace-pre-wrap line-clamp-3 border-l-2 border-green-300 pl-3 italic">
                          {entry.bangla}
                        </p>
                      </div>
                    )}
                    {entry.english && (
                      <div>
                        <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 flex items-center mb-1">
                          <span className="mr-1">🇬🇧</span> English
                        </p>
                        <p className="text-gray-800 dark:text-gray-200 whitespace-pre-wrap line-clamp-3 border-l-2 border-blue-300 pl-3">
                          {entry.english}
                        </p>
                      </div>
                    )}
                    <div className="mt-3 text-xs text-gray-400 dark:text-gray-500 opacity-0 group-hover:opacity-100 transition flex items-center">
                      <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                      </svg>
                      ক্লিক করুন এডিট করতে
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* স্ক্রোল টু টপ বাটন */}
      <ScrollToTop />

      {/* কনফার্মেশন মডেল */}
      <ConfirmModal
        isOpen={modal.isOpen}
        message={modal.message}
        onConfirm={modal.onConfirm}
        onCancel={closeModal}
      />
    </div>
  );
};

export default DailyActivity;