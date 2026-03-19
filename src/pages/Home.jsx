import { useState, useEffect, useMemo } from "react";
import {
  CheckCircleIcon,
  SunIcon,
  MoonIcon,
  PlusIcon,
  PencilIcon,
  TrashIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline";

// ---------- ইউনিক আইডি জেনারেটর ----------
const generateId = () => {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
};

// ---------- localStorage হেল্পার ----------
const loadState = (key, defaultValue) => {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : defaultValue;
  } catch (e) {
    console.warn(`Error loading ${key} from localStorage:`, e);
    return defaultValue;
  }
};
const saveState = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.warn(`Error saving ${key} to localStorage:`, e);
  }
};

// ---------- স্থানীয় তারিখ ফরম্যাট হেল্পার ----------
const getLocalDateStr = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const parseLocalDate = (dateStr) => {
  const [year, month, day] = dateStr.split('-').map(Number);
  return new Date(year, month - 1, day);
};

// ---------- localStorage ব্যবহারের হিসাব ----------
const getLocalStorageUsage = () => {
  const keys = Object.keys(localStorage);
  let totalBytes = 0;
  const details = {};

  keys.forEach((key) => {
    const value = localStorage.getItem(key) || "";
    const keyBytes = new Blob([key]).size;
    const valueBytes = new Blob([value]).size;
    const bytes = keyBytes + valueBytes;
    details[key] = bytes;
    totalBytes += bytes;
  });

  return { totalBytes, details };
};

const getStreakMessage = (streak, missed) => {
  if (streak === 0 && missed > 0)
    return `😞 আপনি ইতিমধ্যে ${missed} দিন মিস করেছেন! আজই শুরু করুন, সময় ফুরিয়ে আসছে! 💪`;
  if (streak === 0) return "আজই শুরু করুন, আপনার লক্ষ্যের কাছাকাছি পৌঁছান! 💪";
  if (streak >= 100) return "💯 টানা ১০০ দিন! আপনি কিংবদন্তি! 🌟";
  if (streak >= 30) return "🌟 টানা ১ মাস! আপনি অদম্য! 🏆";
  if (streak >= 15) return "🏆 টানা ১৫ দিন! আপনি একজন সত্যিকারের যোদ্ধা! 🔥";
  if (streak >= 7) return "🎉 টানা ১ সপ্তাহ! অসাধারণ! 🚀";
  if (streak >= 1) return `🔥 টানা ${streak} দিন সফল! এগিয়ে চলুন!`;
  return "আজই শুরু করুন, আপনার লক্ষ্যের কাছাকাছি পৌঁছান! 💪";
};

// ---------- মাসের নাম বাংলায় ----------
const monthNamesBengali = [
  'জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন',
  'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'
];

// ---------- ডিফল্ট টাস্ক ----------
const DEFAULT_TASKS = [
  { id: 'coding', name: 'কোডিং', emoji: '💻', color: 'blue' },
  { id: 'study', name: 'পড়াশোনা', emoji: '📚', color: 'green' },
  { id: 'namaz', name: 'নামাজ পড়া', emoji: '🕌', color: 'orange' },
];

// ---------- রঙের তালিকা ----------
const COLOR_OPTIONS = [
  { name: 'নীল', value: 'blue', bg: 'bg-blue-100 dark:bg-blue-900/40', border: 'border-blue-200 dark:border-blue-800', hover: 'hover:border-blue-500', text: 'text-blue-600', hex: '#3B82F6' },
  { name: 'সবুজ', value: 'green', bg: 'bg-green-100 dark:bg-green-900/40', border: 'border-green-200 dark:border-green-800', hover: 'hover:border-green-500', text: 'text-green-600', hex: '#22C55E' },
  { name: 'কমলা', value: 'orange', bg: 'bg-orange-100 dark:bg-orange-900/40', border: 'border-orange-200 dark:border-orange-800', hover: 'hover:border-orange-500', text: 'text-orange-600', hex: '#F97316' },
  { name: 'লাল', value: 'red', bg: 'bg-red-100 dark:bg-red-900/40', border: 'border-red-200 dark:border-red-800', hover: 'hover:border-red-500', text: 'text-red-600', hex: '#EF4444' },
  { name: 'বেগুনি', value: 'purple', bg: 'bg-purple-100 dark:bg-purple-900/40', border: 'border-purple-200 dark:border-purple-800', hover: 'hover:border-purple-500', text: 'text-purple-600', hex: '#A855F7' },
  { name: 'পিংক', value: 'pink', bg: 'bg-pink-100 dark:bg-pink-900/40', border: 'border-pink-200 dark:border-pink-800', hover: 'hover:border-pink-500', text: 'text-pink-600', hex: '#EC4899' },
  { name: 'ইন্ডিগো', value: 'indigo', bg: 'bg-indigo-100 dark:bg-indigo-900/40', border: 'border-indigo-200 dark:border-indigo-800', hover: 'hover:border-indigo-500', text: 'text-indigo-600', hex: '#6366F1' },
  { name: 'সিয়ান', value: 'cyan', bg: 'bg-cyan-100 dark:bg-cyan-900/40', border: 'border-cyan-200 dark:border-cyan-800', hover: 'hover:border-cyan-500', text: 'text-cyan-600', hex: '#06B6D4' },
];

export default function Home() {
  // ডার্ক মোড
  const [darkMode, setDarkMode] = useState(() => loadState("darkMode", false));
  useEffect(() => {
    saveState("darkMode", darkMode);
    if (darkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [darkMode]);

  // ---------- কাস্টম টাস্ক ম্যানেজমেন্ট ----------
  const [customTasks, setCustomTasks] = useState(() => 
    loadState("customTasks", DEFAULT_TASKS)
  );

  // টাস্ক এডিট/অ্যাড করার জন্য স্টেট
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [taskForm, setTaskForm] = useState({ name: '', emoji: '📌', color: 'blue' });

  // ডিলিট কনফার্মেশনের জন্য স্টেট
  const [deleteConfirmTaskId, setDeleteConfirmTaskId] = useState(null);

  // টাস্ক সংরক্ষণ
  useEffect(() => saveState("customTasks", customTasks), [customTasks]);

  // টাস্ক যোগ/হালনাগাদ ফাংশন
  const saveTask = () => {
    if (!taskForm.name.trim()) return;

    if (editingTask) {
      // এডিট
      setCustomTasks(prev => 
        prev.map(t => t.id === editingTask.id ? { ...t, ...taskForm } : t)
      );
    } else {
      // নতুন টাস্ক
      const newTask = {
        id: `task-${generateId()}`,
        ...taskForm,
      };
      setCustomTasks(prev => [...prev, newTask]);
    }

    // মডাল বন্ধ ও ফর্ম রিসেট
    setIsTaskModalOpen(false);
    setEditingTask(null);
    setTaskForm({ name: '', emoji: '📌', color: 'blue' });
  };

  // টাস্ক মুছুন (এখন ডিলিট কনফার্ম মডাল থেকে কল হবে)
  const deleteTask = (taskId) => {
    setCustomTasks(prev => prev.filter(t => t.id !== taskId));
    
    // dailyTasks থেকে ঐ টাস্কের এন্ট্রি সরান (undefined চেক সহ)
    setDailyTasks(prev => {
      const updated = { ...prev };
      Object.keys(updated).forEach(date => {
        if (updated[date] && updated[date][taskId] !== undefined) {
          delete updated[date][taskId];
        }
      });
      return updated;
    });
    
    // হিস্টোরি থেকে টাস্ক সংক্রান্ত এন্ট্রি মুছুন
    setHistory(prev => prev.filter(entry => entry.taskId !== taskId));
  };

  // টাস্ক এডিট শুরু
  const startEditTask = (task) => {
    setEditingTask(task);
    setTaskForm({ name: task.name, emoji: task.emoji, color: task.color });
    setIsTaskModalOpen(true);
  };

  // ---------- দৈনিক টাস্কের জন্য স্টেট ----------
  const [dailyTasks, setDailyTasks] = useState(() =>
    loadState("dailyTasks", {})
  );

  // হিস্টোরি (সময়ভিত্তিক)
  const [history, setHistory] = useState(() => loadState("history", []));

  // লোকালস্টোরেজে সেভ
  useEffect(() => saveState("dailyTasks", dailyTasks), [dailyTasks]);
  useEffect(() => saveState("history", history), [history]);

  // -------------------- তারিখ রিয়েল-টাইম আপডেট --------------------
  const [todayStr, setTodayStr] = useState(() => {
    const now = new Date();
    return now.toLocaleDateString('en-CA');
  });

  useEffect(() => {
    const interval = setInterval(() => {
      const newDateStr = new Date().toLocaleDateString('en-CA');
      setTodayStr(prev => (prev !== newDateStr ? newDateStr : prev));
    }, 60000);

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        const newDateStr = new Date().toLocaleDateString('en-CA');
        setTodayStr(prev => (prev !== newDateStr ? newDateStr : prev));
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      clearInterval(interval);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);
  // -----------------------------------------------------------------

  // -------------------- ইতিহাস ৩৬৫ দিনের মধ্যে সীমিত রাখা --------------------
  const pruneHistory = (entries, referenceDateStr) => {
    const cutoffDate = parseLocalDate(referenceDateStr);
    cutoffDate.setDate(cutoffDate.getDate() - 365);
    return entries.filter(entry => {
      if (!entry.date) return false;
      const entryDate = parseLocalDate(entry.date);
      return entryDate >= cutoffDate;
    });
  };

  useEffect(() => {
    setHistory(prev => pruneHistory(prev, todayStr));
  }, [todayStr]);

  const addHistoryEntry = (entry) => {
    setHistory(prev => {
      const newHistory = [entry, ...prev];
      return pruneHistory(newHistory, todayStr);
    });
  };
  // -------------------------------------------------------------------------

  // -------------------- মাসিক রিপোর্টের জন্য স্টেট ও লজিক --------------------
  const [selectedMonth, setSelectedMonth] = useState(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  });

  // dailyTasks থেকে উপলব্ধ মাসের তালিকা তৈরি
  const availableMonths = useMemo(() => {
    const monthsSet = new Set();
    Object.keys(dailyTasks).forEach(dateStr => {
      const month = dateStr.slice(0, 7); // YYYY-MM
      monthsSet.add(month);
    });
    return Array.from(monthsSet).sort().reverse(); // নতুন মাস আগে
  }, [dailyTasks]);

  // নির্বাচিত মাসের জন্য পরিসংখ্যান
  const monthlyReport = useMemo(() => {
    if (!selectedMonth || availableMonths.length === 0) return null;

    const [year, month] = selectedMonth.split('-').map(Number);
    const firstDay = new Date(year, month - 1, 1);
    const lastDay = new Date(year, month, 0); // মাসের শেষ দিন
    const totalDaysInMonth = lastDay.getDate();

    let successfulDays = 0;
    let maxStreak = 0;
    let currentStreak = 0;

    // মাসের প্রতিটি দিন লুপ
    for (let d = 1; d <= totalDaysInMonth; d++) {
      const dateStr = `${selectedMonth}-${String(d).padStart(2, '0')}`;
      const tasks = dailyTasks[dateStr] || {};
      
      // সব টাস্ক সম্পূর্ণ হয়েছে কিনা চেক (কাস্টম টাস্ক অনুযায়ী)
      const allCompleted = customTasks.every(task => tasks[task.id] === true);

      if (allCompleted) {
        successfulDays++;
        currentStreak++;
        if (currentStreak > maxStreak) maxStreak = currentStreak;
      } else {
        currentStreak = 0;
      }
    }

    const missedDays = totalDaysInMonth - successfulDays;

    return {
      year,
      month: month - 1, // 0-ভিত্তিক মাস
      totalDays: totalDaysInMonth,
      successfulDays,
      missedDays,
      maxStreak
    };
  }, [dailyTasks, selectedMonth, availableMonths, customTasks]);

  // মাস নির্বাচনের হ্যান্ডলার
  const handleMonthChange = (e) => {
    setSelectedMonth(e.target.value);
  };
  // -------------------------------------------------------------------------

  // আজকের টাস্ক কমপ্লিশন স্ট্যাটাস (কাস্টম টাস্ক অনুযায়ী)
  const todayTasks = useMemo(() => {
    const todayData = dailyTasks[todayStr] || {};
    const tasks = {};
    customTasks.forEach(task => {
      tasks[task.id] = todayData[task.id] || false;
    });
    return tasks;
  }, [dailyTasks, todayStr, customTasks]);

  // টাস্ক টগল হ্যান্ডলার (stats আর নাই)
  const toggleTask = (taskId) => {
    const task = customTasks.find(t => t.id === taskId);
    if (!task) return;

    const newStatus = !todayTasks[taskId];

    setDailyTasks((prev) => ({
      ...prev,
      [todayStr]: {
        ...prev[todayStr],
        [taskId]: newStatus,
      },
    }));

    if (newStatus) {
      // টাস্ক সম্পূর্ণ হলে হিস্টোরিতে যোগ
      const newEntry = {
        id: generateId(),
        type: "task",
        taskId: taskId,
        taskText: task.name,
        taskEmoji: task.emoji,
        completedAt: new Date().toISOString(),
        date: todayStr,
      };
      addHistoryEntry(newEntry);
    } else {
      // টাস্ক আনচেক করলে হিস্টোরি থেকে এন্ট্রি সরান (শুধু আজকের)
      setHistory((prev) =>
        prev.filter(
          (entry) => !(entry.taskId === taskId && entry.date === todayStr)
        )
      );
    }
  };

  // হিস্টোরি ক্লিয়ার
  const clearHistory = () => setHistory([]);

  // streak গণনা (এখন while লুপ ব্যবহার করে সীমাহীন)
  const { streak, totalSuccess } = useMemo(() => {
    let streakCount = 0;
    const today = new Date();
    let i = 0;
    while (true) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dateStr = getLocalDateStr(date);
      const tasks = dailyTasks[dateStr] || {};
      const allCompleted = customTasks.every(task => tasks[task.id] === true);
      if (allCompleted) {
        streakCount++;
        i++;
      } else {
        break;
      }
    }

    let successCount = 0;
    Object.values(dailyTasks).forEach((tasks) => {
      const allCompleted = customTasks.every(task => tasks[task.id] === true);
      if (allCompleted) successCount++;
    });

    return { streak: streakCount, totalSuccess: successCount };
  }, [dailyTasks, customTasks]);

  // মোট মিস করা দিন
  const { firstDate, totalMissed, totalDays } = useMemo(() => {
    const dates = Object.keys(dailyTasks).sort();
    if (dates.length === 0) {
      return { firstDate: null, totalMissed: 0, totalDays: 0 };
    }

    const firstDateStr = dates[0];
    const first = parseLocalDate(firstDateStr);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    let missed = 0;
    let daysCount = 0;

    for (let d = new Date(first); d <= today; d.setDate(d.getDate() + 1)) {
      daysCount++;
      const dateStr = getLocalDateStr(d);
      const tasks = dailyTasks[dateStr] || {};
      const allCompleted = customTasks.every(task => tasks[task.id] === true);
      if (!allCompleted) missed++;
    }

    return {
      firstDate: firstDateStr,
      totalMissed: missed,
      totalDays: daysCount,
    };
  }, [dailyTasks, customTasks]);

  // মোট সম্পূর্ণ কাজের সংখ্যা (stats প্রতিস্থাপন)
  const totalCompletedTasks = useMemo(() => {
    let count = 0;
    Object.entries(dailyTasks).forEach(([date, tasks]) => {
      customTasks.forEach(task => {
        if (tasks[task.id]) count++;
      });
    });
    return count;
  }, [dailyTasks, customTasks]);

  // তারিখ ফরম্যাট
  const formatTime = (isoString) => {
    const date = new Date(isoString);
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  const formatBengaliDate = (dateStr) => {
    const date = parseLocalDate(dateStr);
    const weekdays = ['রবি', 'সোম', 'মঙ্গল', 'বুধ', 'বৃহস্পতি', 'শুক্র', 'শনি'];
    const months = ['জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'];
    const weekday = weekdays[date.getDay()];
    const day = date.getDate();
    const month = months[date.getMonth()];
    return `${weekday} ${day} ${month}`;
  };

  // গত ৭ দিনের তারিখ ও টাস্ক ডেটা (কাস্টম টাস্ক অনুযায়ী)
  const last7DaysData = useMemo(() => {
    const days = [];
    for (let i = 0; i <= 6; i++) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = getLocalDateStr(d);
      const tasks = dailyTasks[dateStr] || {};
      const dayData = { date: dateStr };
      customTasks.forEach(task => {
        dayData[task.id] = tasks[task.id] || false;
      });
      days.push(dayData);
    }
    return days;
  }, [dailyTasks, customTasks]);

  const last7DaysChart = useMemo(() => {
    return last7DaysData.map((day) => ({
      date: day.date,
      tasks: customTasks.reduce((sum, task) => sum + (day[task.id] ? 1 : 0), 0),
    }));
  }, [last7DaysData, customTasks]);

  const completedCount = Object.values(todayTasks).filter(Boolean).length;
  const missedTasks = customTasks.filter(task => !todayTasks[task.id]);

  const storageUsage = useMemo(() => getLocalStorageUsage(), [dailyTasks, history, customTasks]);
  const formatBytes = (bytes) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  const [showStorageDetails, setShowStorageDetails] = useState(false);
  const streakMessage = getStreakMessage(streak, totalMissed);

  return (
    <div
      className={`min-h-screen transition-colors duration-300 ${
        darkMode
          ? "dark bg-gray-900"
          : "bg-gradient-to-br from-indigo-100 via-purple-50 to-pink-100"
      }`}
    >
      {/* হেডার */}
      <div className="flex justify-end p-4 mx-auto max-w-7xl">
        <button
          onClick={() => setDarkMode(!darkMode)}
          className="p-2 transition-transform rounded-full shadow-md bg-white/60 dark:bg-gray-800/60 backdrop-blur-md hover:scale-110"
          aria-label="Toggle dark mode"
        >
          {darkMode ? (
            <SunIcon className="w-6 h-6 text-yellow-400" />
          ) : (
            <MoonIcon className="w-6 h-6 text-gray-700" />
          )}
        </button>
      </div>

      {/* মূল গ্রিড */}
      <div className="grid grid-cols-1 gap-6 p-4 mx-auto lg:grid-cols-2 max-w-7xl">
        {/* কলাম ১ */}
        <div className="p-6 transition-shadow border shadow-xl bg-white/60 dark:bg-gray-800/60 backdrop-blur-md rounded-3xl border-white/40 dark:border-gray-700/40 hover:shadow-2xl">
          {/* প্রেরণাদায়ক বার্তা - কাজের সংখ্যা অনুযায়ী */}
          {completedCount === 0 && (
            <div className="p-8 mb-8 text-center transition-all duration-500 border-2 border-red-400 shadow-2xl bg-gradient-to-br from-red-600 to-red-800 rounded-3xl hover:scale-[1.02]">
              <p className="mb-3 text-4xl font-black text-white drop-shadow-2xl animate-pulse">
                ⏳ সময় কি আপনার জন্য থমকে আছে?
              </p>
              <p className="mb-4 text-2xl font-bold text-red-100">
                আজকের দিনটি আপনার জীবন থেকে চিরতরে হারিয়ে যাচ্ছে!
              </p>
              <div className="p-5 my-6 leading-relaxed border-l-8 border-white rounded-r-2xl bg-white/20 backdrop-blur-lg">
                <p className="text-xl italic font-medium text-white/90">
                  "মৃত্যু বলে দেবে না সে কখন আসবে, কিন্তু প্রতিটি হারানো সেকেন্ড বলে দিচ্ছে—আপনি পিছিয়ে পড়ছেন।"
                </p>
              </div>
              <div className="p-4 my-4 rounded-xl bg-black/30">
                <p className="mb-3 text-2xl font-bold text-yellow-300 underline">
                  যে শূন্যতাগুলো পূরণ করা জরুরি:
                </p>
                <ul className="space-y-3 text-2xl text-white">
                  {missedTasks.map((task, i) => (
                    <li key={i} className="flex items-center justify-center gap-3 font-bold">
                      <span className="text-red-300">✘</span> {task.emoji} {task.name}
                    </li>
                  ))}
                </ul>
              </div>
              <p className="mt-6 text-xl leading-relaxed text-white/90">
                {customTasks.map(t => t.name).join(', ')}—এগুলো ছাড়া আপনার দিন অসম্পূর্ণ। এখনই শুরু করুন!
              </p>
            </div>
          )}

          {completedCount === 1 && (
            <div className="p-8 mb-8 text-center transition-all border-2 border-orange-400 shadow-2xl bg-gradient-to-br from-orange-600 to-red-600 rounded-3xl hover:scale-[1.02]">
              <p className="mb-3 text-4xl font-black text-white drop-shadow-lg">
                ⚠️ শুরুটা ভালো, কিন্তু শেষটা কোথায়?
              </p>
              <p className="mb-4 text-xl font-semibold text-orange-100">
                আপনি একটি ধাপ পার করেছেন, কিন্তু বাকি {missedTasks.length}টি ছাড়া দিনটি "ব্যর্থ" হিসেবেই গণ্য হবে।
              </p>
              <div className="p-6 my-5 border bg-white/20 rounded-2xl border-white/30">
                <p className="mb-3 text-2xl font-bold text-white">এখনও যা বাকি আছে:</p>
                <ul className="grid grid-cols-1 gap-3 text-xl text-white">
                  {missedTasks.map((task, i) => (
                    <li key={i} className="py-2 rounded-lg bg-black/20">❌ {task.emoji} {task.name}</li>
                  ))}
                </ul>
              </div>
              <p className="mt-4 text-xl italic leading-snug text-white">
                {missedTasks.map(t => t.name).join(', ')}—এখনই শেষ করুন!
              </p>
              <p className="mt-4 text-2xl font-black text-yellow-300 animate-bounce">দেরি করবেন না, এখনই কাজে ফিরুন!</p>
            </div>
          )}

          {completedCount === 2 && (
            <div className="p-8 mb-8 text-center border-2 border-yellow-300 shadow-2xl bg-gradient-to-br from-yellow-500 via-orange-500 to-yellow-700 rounded-3xl hover:scale-[1.02]">
              <p className="mb-2 text-5xl font-black text-white drop-shadow-lg">
                🔥 মাত্র {missedTasks.length} পা দূরে!
              </p>
              <p className="mb-4 text-2xl font-bold text-white">
                আপনি আজ প্রায় জয়ী। কিন্তু একটি ছোট অবহেলা কি সব চেষ্টা মাটি করে দেবে?
              </p>
              <div className="p-8 my-4 border-4 border-dashed rounded-full bg-white/20 border-white/40">
                <p className="text-3xl font-black text-white">
                  অপেক্ষায় আছে: {missedTasks.map(t => t.emoji).join(' ')}
                </p>
              </div>
              <p className="mt-6 text-xl font-medium leading-relaxed text-white">
                {missedTasks.map(t => t.name).join(', ')}—এখনই শেষ করে ফেলুন!
              </p>
              <p className="mt-4 text-2xl font-bold text-black/80">
                "শেষ ভালো যার, সব ভালো তার!"—প্রমাণ করুন আপনি পারবেন।
              </p>
            </div>
          )}

          {completedCount === customTasks.length && (
            <div className="p-10 mb-8 text-center border-2 border-green-300 shadow-2xl bg-gradient-to-br from-green-600 via-emerald-600 to-teal-700 rounded-3xl hover:scale-[1.02]">
              <p className="mb-3 text-5xl font-black text-white drop-shadow-2xl animate-bounce">
                🏆 আলহামদুলিল্লাহ! আপনি বিজয়ী!
              </p>
              <p className="mb-6 text-2xl font-bold text-green-50">
                আজকের দিনটি আপনি সার্থক করেছেন। আপনি শুধু কাজ করেননি, নিজের ভবিষ্যৎ গড়েছেন।
              </p>
              <div className="relative p-6 my-4 italic text-white rounded-xl bg-white/20">
                <span className="absolute top-0 left-0 text-5xl opacity-30">“</span>
                <p className="text-2xl font-semibold">
                  "আজকের পরিশ্রমই আগামীকালের সাফল্যের চাবিকাঠি।"
                </p>
                <span className="absolute bottom-0 right-0 text-5xl opacity-30">”</span>
              </div>
              <p className="mt-6 text-xl leading-relaxed text-white/90">
                এভাবেই প্রতিটি দিন জয় করুন। এখন আপনার প্রশান্তির ঘুমের সময়। <br />
                <span className="font-bold text-yellow-300">আগামীকাল আবার দেখা হবে ইনশাআল্লাহ! 🚀</span>
              </p>
            </div>
          )}

          {/* আজকের কাজ শিরোনাম ও টাস্ক কার্ড */}
          <div className="flex items-center justify-between mb-6">
            <h2 className="flex items-center gap-2 text-3xl font-bold text-transparent bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text">
              <span className="p-2 text-white bg-blue-500 rounded-xl">📋</span> আজকের কাজ
            </h2>
            <button
              onClick={() => {
                setEditingTask(null);
                setTaskForm({ name: '', emoji: '📌', color: 'blue' });
                setIsTaskModalOpen(true);
              }}
              className="flex items-center gap-1 px-3 py-2 text-sm text-white transition bg-purple-500 rounded-full shadow-lg hover:bg-purple-600"
            >
              <PlusIcon className="w-4 h-4" />
              নতুন টাস্ক
            </button>
          </div>

          {/* টাস্ক কার্ড গ্রিড - ডায়নামিক */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {customTasks.map((task) => {
              const colorOption = COLOR_OPTIONS.find(c => c.value === task.color) || COLOR_OPTIONS[0];
              const isCompleted = todayTasks[task.id] || false;
              
              // গ্রেডিয়েন্ট ওভারলে inline style
              const gradientStyle = {
                background: `linear-gradient(to right, ${colorOption.hex}30, ${colorOption.hex}30)`,
              };

              return (
                <div key={task.id} className="relative overflow-hidden group">
                  {/* গ্রেডিয়েন্ট ওভারলে (inline style) */}
                  <div 
                    className="absolute inset-0 transition-opacity opacity-0 group-hover:opacity-100 rounded-2xl" 
                    style={gradientStyle}
                  ></div>
                  <div className={`relative flex flex-col items-center justify-between p-5 transition-all ${colorOption.bg} backdrop-blur-sm rounded-2xl border ${colorOption.border} hover:shadow-lg hover:scale-[1.02] min-h-[200px]`}>
                    <div className="flex justify-between w-full">
                      <span className="text-4xl filter drop-shadow-lg">{task.emoji}</span>
                      <div className="flex gap-1">
                        <button
                          onClick={() => startEditTask(task)}
                          className="p-1 transition bg-white rounded-full shadow-md opacity-0 group-hover:opacity-100 hover:bg-gray-100"
                        >
                          <PencilIcon className="w-4 h-4 text-gray-600" />
                        </button>
                        {!DEFAULT_TASKS.some(t => t.id === task.id) && (
                          <button
                            onClick={() => setDeleteConfirmTaskId(task.id)}
                            className="p-1 transition bg-white rounded-full shadow-md opacity-0 group-hover:opacity-100 hover:bg-red-100"
                          >
                            <TrashIcon className="w-4 h-4 text-red-500" />
                          </button>
                        )}
                      </div>
                    </div>
                    <span className="text-xl font-bold text-gray-800 dark:text-white">{task.name}</span>
                    <button
                      onClick={() => toggleTask(task.id)}
                      className="mt-2 focus:outline-none"
                      aria-label={isCompleted ? "সম্পূর্ণ হয়েছে" : "অসম্পূর্ণ"}
                    >
                      {isCompleted ? (
                        <CheckCircleIcon className="w-10 h-10 text-green-500 transition hover:scale-110 drop-shadow-md" />
                      ) : (
                        <div className={`w-10 h-10 transition border-4 rounded-full ${colorOption.border} ${colorOption.hover} hover:scale-110`} />
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* কলাম ২: পরিসংখ্যান ও ইতিহাস */}
        <div className="p-6 transition-shadow border shadow-xl bg-white/60 dark:bg-gray-800/60 backdrop-blur-md rounded-3xl border-white/40 dark:border-gray-700/40 hover:shadow-2xl">
          <h2 className="flex items-center gap-2 mb-6 text-3xl font-bold text-transparent bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text">
            <span className="p-2 text-white bg-purple-500 rounded-xl">📊</span> পরিসংখ্যান
          </h2>

          {/* streak এবং মোট সফল দিন */}
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div className="p-4 text-center shadow-inner bg-gradient-to-br from-yellow-200 to-yellow-300 dark:from-yellow-800 dark:to-yellow-700 rounded-2xl">
              <p className="text-sm font-medium text-gray-700 dark:text-gray-300">বর্তমান ধারা</p>
              <p className="text-4xl font-bold text-yellow-700 dark:text-yellow-300">{streak} দিন</p>
            </div>
            <div className="p-4 text-center shadow-inner bg-gradient-to-br from-green-200 to-green-300 dark:from-green-800 dark:to-green-700 rounded-2xl">
              <p className="text-sm font-medium text-gray-700 dark:text-gray-300">মোট সফল দিন</p>
              <p className="text-4xl font-bold text-green-700 dark:text-green-300">{totalSuccess} দিন</p>
            </div>
          </div>

          {/* মোট মিস করা দিন */}
          {totalDays > 0 && (
            <div className="p-4 mb-6 text-center shadow-inner bg-gradient-to-br from-red-200 to-red-300 dark:from-red-800 dark:to-red-700 rounded-2xl">
              <p className="text-sm font-medium text-gray-700 dark:text-gray-300">মোট মিস করা দিন</p>
              <p className="text-4xl font-bold text-red-700 dark:text-red-300">{totalMissed} দিন</p>
              <p className="mt-1 text-xs text-gray-600 dark:text-gray-400">
                (মোট {totalDays} দিনের মধ্যে)
              </p>
            </div>
          )}

          {/* মাসিক রিপোর্ট সেকশন */}
          {availableMonths.length > 0 && monthlyReport && (
            <div className="p-4 mb-6 shadow-inner bg-gradient-to-br from-blue-200 to-indigo-300 dark:from-blue-800 dark:to-indigo-700 rounded-2xl">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-lg font-semibold text-gray-800 dark:text-white">
                  📅 মাসিক কর্মদক্ষতা
                </h3>
                <select
                  value={selectedMonth}
                  onChange={handleMonthChange}
                  className="px-2 py-1 text-sm bg-white border border-gray-300 rounded-lg dark:bg-gray-800 dark:text-white dark:border-gray-600"
                >
                  {availableMonths.map(month => {
                    const [y, m] = month.split('-');
                    return (
                      <option key={month} value={month}>
                        {monthNamesBengali[parseInt(m)-1]} {y}
                      </option>
                    );
                  })}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3 text-center">
                <div className="p-2 bg-white/70 dark:bg-gray-800/70 rounded-xl">
                  <p className="text-xs text-gray-600 dark:text-gray-300">মোট দিন</p>
                  <p className="text-2xl font-bold text-gray-800 dark:text-white">{monthlyReport.totalDays}</p>
                </div>
                <div className="p-2 bg-white/70 dark:bg-gray-800/70 rounded-xl">
                  <p className="text-xs text-gray-600 dark:text-gray-300">সফল দিন</p>
                  <p className="text-2xl font-bold text-green-600 dark:text-green-400">{monthlyReport.successfulDays}</p>
                </div>
                <div className="p-2 bg-white/70 dark:bg-gray-800/70 rounded-xl">
                  <p className="text-xs text-gray-600 dark:text-gray-300">মিস দিন</p>
                  <p className="text-2xl font-bold text-red-600 dark:text-red-400">{monthlyReport.missedDays}</p>
                </div>
                <div className="p-2 bg-white/70 dark:bg-gray-800/70 rounded-xl">
                  <p className="text-xs text-gray-600 dark:text-gray-300">সর্বোচ্চ ধারা</p>
                  <p className="text-2xl font-bold text-yellow-600 dark:text-yellow-400">{monthlyReport.maxStreak}</p>
                </div>
              </div>
            </div>
          )}

          {/* অনুপ্রেরণাদায়ক streak বার্তা */}
          <div className="p-5 mb-6 text-center transition-transform transform shadow-lg bg-gradient-to-r from-purple-500 to-pink-500 rounded-2xl hover:scale-105">
            <p className="text-xl font-bold text-white">{streakMessage}</p>
            {streak === 0 && totalMissed > 0 && (
              <p className="mt-2 text-sm text-white/80">
                আপনি ইতিমধ্যে {totalMissed} দিন মিস করেছেন। আজই শুরু করুন!
              </p>
            )}
          </div>

          {/* মোট কাজ সম্পূর্ণ (stats প্রতিস্থাপন) */}
          <div className="grid grid-cols-1 gap-4 mb-8">
            <div className="p-5 text-center shadow-inner bg-gradient-to-br from-green-200 to-green-300 dark:from-green-800 dark:to-green-700 rounded-2xl">
              <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                মোট কাজ সম্পূর্ণ
              </p>
              <p className="text-5xl font-bold text-green-700 dark:text-green-300">
                {totalCompletedTasks}
              </p>
            </div>
          </div>

          {/* দৈনিক ইতিহাস (গত ৭ দিন) - ডায়নামিক */}
          <div className="mb-8">
            <h3 className="mb-4 text-xl font-semibold text-gray-700 dark:text-gray-300">
              📅 গত ৭ দিনের ইতিহাস (নতুন দিন প্রথমে)
            </h3>
            <div className="pr-2 space-y-3 overflow-y-auto max-h-72">
              {last7DaysData.map((day) => (
                <div
                  key={day.date}
                  className="p-4 transition border border-gray-200 bg-white/70 dark:bg-gray-700/70 backdrop-blur-sm rounded-xl dark:border-gray-600 hover:border-purple-300 hover:shadow-md"
                >
                  <div className="flex items-center justify-between mb-3">
                    <span className="font-medium text-gray-700 dark:text-gray-300">
                      {formatBengaliDate(day.date)}
                    </span>
                    <span className="text-xs text-gray-500 dark:text-gray-400">
                      {day.date}
                    </span>
                  </div>
                  <div className="grid gap-3 text-center" style={{ gridTemplateColumns: `repeat(${customTasks.length}, minmax(0, 1fr))` }}>
                    {customTasks.map((task) => {
                      const colorOption = COLOR_OPTIONS.find(c => c.value === task.color) || COLOR_OPTIONS[0];
                      return (
                        <div key={task.id} className={`flex flex-col items-center p-2 rounded-lg ${colorOption.bg}`}>
                          <span className="mb-1 text-2xl">{task.emoji}</span>
                          {day[task.id] ? (
                            <CheckCircleIcon className="w-6 h-6 text-green-500" />
                          ) : (
                            <span className="w-6 h-6 text-red-400">❌</span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* গত ৭ দিনের বারচার্ট */}
          <div className="mb-8">
            <h3 className="mb-3 text-xl font-semibold text-gray-700 dark:text-gray-300">
              গত ৭ দিনের কাজের সংখ্যা
            </h3>
            <div className="flex items-end h-32 gap-2 p-4 bg-white/50 dark:bg-gray-800/50 rounded-2xl backdrop-blur-sm">
              {last7DaysChart.map((day, idx) => (
                <div key={idx} className="flex flex-col items-center flex-1">
                  <div
                    className="w-full transition-all duration-500 rounded-t-lg bg-gradient-to-t from-green-400 to-green-300 dark:from-green-700 dark:to-green-600 hover:from-green-500"
                    style={{ height: `${Math.min(day.tasks * (32 / (customTasks.length || 1)), 100)}px` }}
                    title={`${day.tasks}টি কাজ`}
                  ></div>
                  <span className="mt-2 text-xs font-medium text-gray-600 dark:text-gray-400">
                    {day.date.slice(5)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* localStorage ব্যবহারের হিসাব */}
          <div className="p-4 mb-6 bg-white/70 dark:bg-gray-700/70 backdrop-blur-sm rounded-xl">
            <div
              className="flex items-center justify-between cursor-pointer select-none"
              onClick={() => setShowStorageDetails(!showStorageDetails)}
            >
              <h3 className="flex items-center gap-2 font-semibold text-gray-700 dark:text-gray-300">
                <span className="text-xl">📦</span> স্টোরেজ ব্যবহার
                <span className="text-xs text-gray-500 dark:text-gray-400">
                  ({showStorageDetails ? "▲" : "▼"} বিস্তারিত)
                </span>
              </h3>
              <span className="px-3 py-1 font-mono text-sm bg-white rounded-full shadow-sm dark:bg-gray-800">
                {formatBytes(storageUsage.totalBytes)}
              </span>
            </div>
            {showStorageDetails && (
              <div className="pt-3 mt-3 space-y-1 text-xs border-t border-gray-300 dark:border-gray-600">
                {Object.entries(storageUsage.details).map(([key, bytes]) => (
                  <div key={key} className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">{key}:</span>
                    <span className="font-mono text-gray-800 dark:text-gray-200">
                      {formatBytes(bytes)}
                    </span>
                  </div>
                ))}
                <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                  * আনুমানিক মাপ
                </p>
              </div>
            )}
          </div>

          {/* সম্প্রতি ইতিহাস (সময়ভিত্তিক) */}
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-xl font-semibold text-gray-700 dark:text-gray-300">
              সম্প্রতি ইতিহাস (সময়ভিত্তিক)
            </h3>
            {history.length > 0 && (
              <button
                onClick={clearHistory}
                className="px-3 py-1 text-sm text-red-600 transition bg-red-100 rounded-full dark:bg-red-900/50 dark:text-red-300 hover:bg-red-200"
              >
                মুছুন
              </button>
            )}
          </div>
          <ul className="pr-1 space-y-2 overflow-y-auto max-h-48">
            {history.slice(0, 10).map((entry) => (
              <li
                key={entry.id}
                className="flex items-start gap-3 p-3 text-sm transition border-l-4 border-green-500 bg-white/70 dark:bg-gray-700/70 backdrop-blur-sm rounded-xl hover:bg-white/90"
              >
                <span className="text-2xl">{entry.taskEmoji || '✅'}</span>
                <div className="flex-1">
                  <p className="font-bold text-gray-800 dark:text-gray-200">
                    {entry.taskText || "কাজ"}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {formatTime(entry.completedAt)}
                  </p>
                </div>
              </li>
            ))}
            {history.length === 0 && (
              <p className="py-6 text-center text-gray-400 dark:text-gray-500">
                কোনো ইতিহাস নেই।
              </p>
            )}
          </ul>
        </div>
      </div>

      {/* টাস্ক এডিট/অ্যাড মডাল */}
      {isTaskModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="w-full max-w-md p-6 bg-white shadow-2xl rounded-2xl dark:bg-gray-800">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold text-gray-800 dark:text-white">
                {editingTask ? 'টাস্ক সম্পাদনা' : 'নতুন টাস্ক যোগ'}
              </h3>
              <button
                onClick={() => {
                  setIsTaskModalOpen(false);
                  setEditingTask(null);
                }}
                className="p-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700"
              >
                <XMarkIcon className="w-6 h-6 text-gray-500" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block mb-1 text-sm font-medium text-gray-700 dark:text-gray-300">
                  টাস্কের নাম
                </label>
                <input
                  type="text"
                  value={taskForm.name}
                  onChange={(e) => setTaskForm({ ...taskForm, name: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                  placeholder="যেমন: ব্যায়াম"
                />
              </div>

              <div>
                <label className="block mb-1 text-sm font-medium text-gray-700 dark:text-gray-300">
                  ইমোজি
                </label>
                <input
                  type="text"
                  value={taskForm.emoji}
                  onChange={(e) => setTaskForm({ ...taskForm, emoji: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                  placeholder="যেমন: 💪"
                  maxLength={4}
                />
              </div>

              <div>
                <label className="block mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                  রঙ
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {COLOR_OPTIONS.map((color) => {
                    // ডায়নামিক বর্ডার ক্লাসের পরিবর্তে inline style ব্যবহার
                    const isSelected = taskForm.color === color.value;
                    return (
                      <button
                        key={color.value}
                        onClick={() => setTaskForm({ ...taskForm, color: color.value })}
                        className={`p-3 rounded-lg border-2 transition ${
                          isSelected ? 'border-2' : 'border-gray-200 dark:border-gray-700'
                        } ${color.bg}`}
                        style={{
                          borderColor: isSelected ? color.hex : undefined,
                          boxShadow: isSelected ? `0 0 0 2px ${color.hex}80` : 'none'
                        }}
                      >
                        <span className="text-2xl">
                          {color.value === 'blue' ? '🔵' : 
                           color.value === 'green' ? '🟢' : 
                           color.value === 'orange' ? '🟠' : 
                           color.value === 'red' ? '🔴' : 
                           color.value === 'purple' ? '🟣' : 
                           color.value === 'pink' ? '💗' : 
                           color.value === 'indigo' ? '🔷' : '🔵'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="flex gap-2 mt-6">
              <button
                onClick={saveTask}
                className="flex-1 px-4 py-2 text-white bg-purple-600 rounded-lg hover:bg-purple-700"
              >
                {editingTask ? 'হালনাগাদ' : 'যোগ করুন'}
              </button>
              <button
                onClick={() => {
                  setIsTaskModalOpen(false);
                  setEditingTask(null);
                }}
                className="px-4 py-2 text-gray-700 bg-gray-200 rounded-lg dark:bg-gray-700 dark:text-gray-300 hover:bg-gray-300"
              >
                বাতিল
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ডিলিট কনফার্মেশন মডাল */}
      {deleteConfirmTaskId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="w-full max-w-md p-6 bg-white shadow-2xl rounded-2xl dark:bg-gray-800">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold text-gray-800 dark:text-white">
                টাস্ক মুছুন
              </h3>
              <button
                onClick={() => setDeleteConfirmTaskId(null)}
                className="p-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700"
              >
                <XMarkIcon className="w-6 h-6 text-gray-500" />
              </button>
            </div>
            <p className="mb-6 text-gray-700 dark:text-gray-300">
              টাস্কটি মুছে ফেলতে চান? সব সম্পর্কিত ডেটা (ইতিহাস, পরিসংখ্যান) হারিয়ে যাবে।
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => {
                  deleteTask(deleteConfirmTaskId);
                  setDeleteConfirmTaskId(null);
                }}
                className="flex-1 px-4 py-2 text-white bg-red-600 rounded-lg hover:bg-red-700"
              >
                হ্যাঁ, মুছুন
              </button>
              <button
                onClick={() => setDeleteConfirmTaskId(null)}
                className="flex-1 px-4 py-2 text-gray-700 bg-gray-200 rounded-lg dark:bg-gray-700 dark:text-gray-300 hover:bg-gray-300"
              >
                বাতিল
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}