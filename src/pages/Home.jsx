import { useState, useEffect, useCallback, useMemo } from "react";
import {
  TrashIcon,
  CheckCircleIcon,
  PlayIcon,
  PauseIcon,
  ArrowPathIcon,
  Cog6ToothIcon,
  SunIcon,
  MoonIcon,
  PencilSquareIcon,
} from "@heroicons/react/24/outline";

// ---------- দ্বিভাষিক কোটের তালিকা (ইংরেজি + বাংলা অনুবাদ) ----------
const bilingualQuotes = [
  {
    english: "The secret of getting ahead is getting started.",
    bangla: "এগিয়ে যাওয়ার রহস্য হলো শুরু করে দেওয়া।",
    author: "Mark Twain",
  },
  {
    english: "It always seems impossible until it’s done.",
    bangla: "কাজ শেষ না হওয়া পর্যন্ত সবকিছুই অসম্ভব মনে হয়।",
    author: "Nelson Mandela",
  },
  {
    english: "Don’t watch the clock; do what it does. Keep going.",
    bangla: "ঘড়ি দেখো না; ঘড়ি যা করে তাই করো। চলতে থাকো।",
    author: "Sam Levenson",
  },
  {
    english: "The way to get started is to quit talking and begin doing.",
    bangla: "শুরু করার উপায় হলো কথা বন্ধ করে কাজ শুরু করা।",
    author: "Walt Disney",
  },
  {
    english: "Your time is limited, so don’t waste it living someone else’s life.",
    bangla: "তোমার সময় সীমিত, তাই অন্যের জীবনযাপন করে সময় নষ্ট করো না।",
    author: "Steve Jobs",
  },
  {
    english: "The future depends on what you do today.",
    bangla: "ভবিষ্যৎ নির্ভর করে আজ তুমি কী করো তার ওপর।",
    author: "Mahatma Gandhi",
  },
  {
    english: "It does not matter how slowly you go as long as you do not stop.",
    bangla: "তুমি কত ধীরে যাচ্ছ তা গুরুত্বপূর্ণ নয়, যতক্ষণ না থামছ।",
    author: "Confucius",
  },
  {
    english: "You don’t have to be great to start, but you have to start to be great.",
    bangla: "শুরু করার জন্য মহান হওয়া জরুরি না, কিন্তু মহান হওয়ার জন্য শুরু করা জরুরি।",
    author: "Zig Ziglar",
  },
  {
    english: "The only way to do great work is to love what you do.",
    bangla: "মহান কাজ করার একমাত্র উপায় হলো যা করো তা ভালোবাসা।",
    author: "Steve Jobs",
  },
  {
    english: "Believe you can and you're halfway there.",
    bangla: "বিশ্বাস করো তুমি পারবে, তাহলে অর্ধেক পথ পেরিয়ে এসেছ।",
    author: "Theodore Roosevelt",
  },
  {
    english: "Start where you are. Use what you have. Do what you can.",
    bangla: "যেখানে আছ সেখান থেকে শুরু করো। যা আছে তাই ব্যবহার করো। যা পারো তাই করো।",
    author: "Arthur Ashe",
  },
  {
    english: "Little by little, one travels far.",
    bangla: "আস্তে আস্তে, একটু একটু করে দূর যাওয়া যায়।",
    author: "J.R.R. Tolkien",
  },
  {
    english: "The best time to plant a tree was 20 years ago. The second best time is now.",
    bangla: "গাছ লাগানোর সবচেয়ে ভালো সময় ছিল ২০ বছর আগে। দ্বিতীয় ভালো সময় হলো এখন।",
    author: "Chinese Proverb",
  },
  {
    english: "You are never too old to set another goal or to dream a new dream.",
    bangla: "নতুন লক্ষ্য নির্ধারণ বা নতুন স্বপ্ন দেখার জন্য তুমি কখনোই বেশি বয়স্ক নও।",
    author: "C.S. Lewis",
  },
  {
    english: "If you want to lift yourself up, lift up someone else.",
    bangla: "নিজেকে উপরে তুলতে চাইলে অন্যকে উপরে তোলো।",
    author: "Booker T. Washington",
  },
];

// ---------- ফিক্সড বাংলা কোট (আপনার দেওয়া) ----------
const fixedBanglaQuote = {
  text: "স্বপ্ন দেখো, বিশ্বাস রাখো, কাজ করে যাও ইনশাআল্লাহ সফলতা পাবে",
  author: "অজানা",
};

// ---------- ডেইলি দ্বিভাষিক কোট সিলেক্টর (তারিখ অনুযায়ী) ----------
const getDailyBilingualQuote = () => {
  const dayOfYear = Math.floor(
    (new Date() - new Date(new Date().getFullYear(), 0, 0)) / 86400000
  );
  const index = dayOfYear % bilingualQuotes.length;
  return bilingualQuotes[index];
};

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
  } catch {
    return defaultValue;
  }
};
const saveState = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {}
};

// ---------- localStorage ব্যবহারের হিসাব ----------
const getLocalStorageUsage = () => {
  const keys = Object.keys(localStorage);
  let totalBytes = 0;
  const details = {};

  keys.forEach((key) => {
    const value = localStorage.getItem(key) || "";
    // আন্দাজ করা বাইট সাইজ (UTF-8 বাইট, বাস্তবে এটি একটু কম বেশি হতে পারে)
    const keyBytes = new Blob([key]).size;
    const valueBytes = new Blob([value]).size;
    const bytes = keyBytes + valueBytes;
    details[key] = bytes;
    totalBytes += bytes;
  });

  return { totalBytes, details };
};

// ---------- কাস্টম টাইমার হুক ----------
const useTimer = (initialMode, settings, onComplete) => {
  const [mode, setMode] = useState(initialMode);
  const [minutes, setMinutes] = useState(settings[mode]);
  const [seconds, setSeconds] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [pomodoroCount, setPomodoroCount] = useState(0);

  useEffect(() => {
    setMinutes(settings[mode]);
    setSeconds(0);
    setIsRunning(false);
  }, [mode, settings]);

  const resetTimer = useCallback(() => {
    setIsRunning(false);
    setSeconds(0);
    setMinutes(settings[mode]);
  }, [mode, settings]);

  const startTimer = useCallback(() => {
    if (minutes === 0 && seconds === 0) {
      setMinutes(settings[mode]);
      setSeconds(0);
    }
    setIsRunning(true);
  }, [minutes, seconds, mode, settings]);

  const pauseTimer = useCallback(() => setIsRunning(false), []);

  const switchMode = useCallback((newMode) => {
    if (newMode === mode) return;
    setMode(newMode);
  }, [mode]);

  useEffect(() => {
    let interval;
    if (isRunning) {
      interval = setInterval(() => {
        setSeconds((prev) => {
          if (prev > 0) return prev - 1;
          setMinutes((m) => {
            if (m === 0) {
              setIsRunning(false);
              return 0;
            }
            return m - 1;
          });
          return 59;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isRunning]);

  useEffect(() => {
    if (minutes === 0 && seconds === 0 && isRunning) {
      setIsRunning(false);
      if (onComplete) {
        onComplete(mode, pomodoroCount, setPomodoroCount, switchMode);
      }
    }
  }, [minutes, seconds, isRunning, mode, pomodoroCount, onComplete, switchMode]);

  const adjustMinutes = useCallback(
    (delta) => {
      if (isRunning) return;
      const newMinutes = Math.min(60, Math.max(1, minutes + delta));
      setMinutes(newMinutes);
      setSeconds(0);
    },
    [isRunning, minutes]
  );

  return {
    mode,
    minutes,
    seconds,
    isRunning,
    pomodoroCount,
    startTimer,
    pauseTimer,
    resetTimer,
    switchMode,
    adjustMinutes,
  };
};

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

  // টাইমার সেটিংস
  const [settings, setSettings] = useState(() =>
    loadState("timerSettings", {
      pomodoro: 25,
      shortBreak: 5,
      longBreak: 15,
    })
  );
  const [showSettings, setShowSettings] = useState(false);
  const [tempSettings, setTempSettings] = useState(settings);

  // টাস্ক স্টেট
  const [tasks, setTasks] = useState(() => loadState("tasks", []));
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [newTaskDesc, setNewTaskDesc] = useState("");

  // এডিট মডাল স্টেট
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingTaskId, setEditingTaskId] = useState(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDesc, setEditDesc] = useState("");

  // হিস্টোরি
  const [history, setHistory] = useState(() => loadState("history", []));

  // স্ট্যাটিস্টিক্স
  const [stats, setStats] = useState(() =>
    loadState("stats", { totalPomodoros: 0, totalTasks: 0, daily: {} })
  );

  // ---------- দ্বিভাষিক কোট (ইংরেজি + বাংলা) ----------
  const [bilingualQuote, setBilingualQuote] = useState(() => getDailyBilingualQuote());

  // রিফ্রেশ বাটনের জন্য র্যান্ডম কোট ফাংশন
  const refreshBilingualQuote = () => {
    const randomIndex = Math.floor(Math.random() * bilingualQuotes.length);
    setBilingualQuote(bilingualQuotes[randomIndex]);
  };

  // লোকালস্টোরেজে সেভ
  useEffect(() => saveState("tasks", tasks), [tasks]);
  useEffect(() => saveState("history", history), [history]);
  useEffect(() => saveState("stats", stats), [stats]);
  useEffect(() => saveState("timerSettings", settings), [settings]);

  // হিস্টোরি এন্ট্রি যোগ
  const addHistoryEntry = useCallback((entry) => {
    setHistory((prev) => [entry, ...prev]);
    setStats((prev) => {
      const today = new Date().toISOString().split("T")[0];
      const newDaily = { ...prev.daily };
      if (!newDaily[today]) {
        newDaily[today] = { pomodoros: 0, tasks: 0 };
      }
      if (entry.type === "pomodoro") {
        newDaily[today].pomodoros += 1;
      } else if (entry.type === "task") {
        newDaily[today].tasks += 1;
      }
      return {
        totalPomodoros:
          prev.totalPomodoros + (entry.type === "pomodoro" ? 1 : 0),
        totalTasks: prev.totalTasks + (entry.type === "task" ? 1 : 0),
        daily: newDaily,
      };
    });
  }, []);

  // টাইমার কমপ্লিট কলব্যাক
  const handleTimerComplete = useCallback(
    (completedMode, currentCount, setPomodoroCount, switchModeFunc) => {
      if (completedMode === "pomodoro") {
        const newCount = currentCount + 1;
        setPomodoroCount(newCount);
        addHistoryEntry({
          id: generateId(),
          type: "pomodoro",
          duration: settings.pomodoro,
          completedAt: new Date().toISOString(),
        });
        if (Notification.permission === "granted") {
          new Notification("🍅 Pomodoro finished! Time for a break.");
        }
        if (newCount % 4 === 0) {
          switchModeFunc("longBreak");
        } else {
          switchModeFunc("shortBreak");
        }
      } else {
        addHistoryEntry({
          id: generateId(),
          type: completedMode,
          completedAt: new Date().toISOString(),
        });
        switchModeFunc("pomodoro");
        if (completedMode === "shortBreak" || completedMode === "longBreak") {
          if (Notification.permission === "granted") {
            new Notification("⏰ Break finished! Back to work.");
          }
        }
      }
    },
    [addHistoryEntry, settings]
  );

  // টাইমার হুক
  const {
    mode,
    minutes,
    seconds,
    isRunning,
    startTimer,
    pauseTimer,
    resetTimer,
    switchMode,
    adjustMinutes,
  } = useTimer("pomodoro", settings, handleTimerComplete);

  // টাস্ক অ্যাড
  const addTask = (e) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    setTasks((prev) => [
      ...prev,
      {
        id: generateId(),
        text: newTaskTitle,
        description: newTaskDesc.trim() || "",
        completed: false,
        createdAt: new Date().toISOString(),
      },
    ]);
    setNewTaskTitle("");
    setNewTaskDesc("");
  };

  // টাস্ক টগল
  const toggleTask = (id) => {
    const task = tasks.find((t) => t.id === id);
    if (task && !task.completed) {
      addHistoryEntry({
        id: generateId(),
        type: "task",
        taskText: task.text,
        completedAt: new Date().toISOString(),
      });
    }
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
    );
  };

  // টাস্ক ডিলিট
  const deleteTask = (id) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
  };

  // এডিট মডাল খোলা
  const openEditModal = (task) => {
    setEditingTaskId(task.id);
    setEditTitle(task.text);
    setEditDesc(task.description || "");
    setShowEditModal(true);
  };

  // এডিট সেভ
  const saveEdit = () => {
    if (!editTitle.trim()) {
      setShowEditModal(false);
      return;
    }
    setTasks((prev) =>
      prev.map((t) =>
        t.id === editingTaskId
          ? { ...t, text: editTitle, description: editDesc.trim() || "" }
          : t
      )
    );
    setShowEditModal(false);
    setEditingTaskId(null);
    setEditTitle("");
    setEditDesc("");
  };

  // হিস্টোরি ক্লিয়ার
  const clearHistory = () => setHistory([]);

  // টাইমার ফরম্যাট
  const formatTime = (mins, secs) =>
    `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;

  // তারিখ ফরম্যাট
  const formatDate = (isoString) => {
    const date = new Date(isoString);
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  // গত ৭ দিনের ডেটা
  const last7Days = useMemo(() => {
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split("T")[0];
      const dayData = stats.daily[dateStr] || { pomodoros: 0, tasks: 0 };
      days.push({ date: dateStr, ...dayData });
    }
    return days;
  }, [stats.daily]);

  // নোটিফিকেশন পারমিশন
  useEffect(() => {
    if (Notification.permission === "default") {
      Notification.requestPermission();
    }
  }, []);

  // localStorage ব্যবহারের হিসাব
  const storageUsage = useMemo(() => {
    return getLocalStorageUsage();
  }, [tasks, history, stats, settings, darkMode]); // যেকোনো পরিবর্তনে আপডেট হবে

  const formatBytes = (bytes) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  // স্টোরেজ ডিটেলস টগল করার জন্য স্টেট
  const [showStorageDetails, setShowStorageDetails] = useState(false);

  return (
    <div
      className={`min-h-screen transition-colors duration-300 ${
        darkMode
          ? "dark bg-gray-900"
          : "bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50"
      }`}
    >
      {/* হেডার (ডার্ক মোড ও সেটিংস) */}
      <div className="max-w-7xl mx-auto p-4 flex justify-end gap-2">
        <button
          onClick={() => setDarkMode(!darkMode)}
          className="p-2 rounded-full bg-white/30 dark:bg-gray-800/30 backdrop-blur-sm shadow-md hover:scale-110 transition-transform"
          aria-label="Toggle dark mode"
        >
          {darkMode ? (
            <SunIcon className="w-6 h-6 text-yellow-400" />
          ) : (
            <MoonIcon className="w-6 h-6 text-gray-700" />
          )}
        </button>
        <button
          onClick={() => {
            setTempSettings(settings);
            setShowSettings(true);
          }}
          className="p-2 rounded-full bg-white/30 dark:bg-gray-800/30 backdrop-blur-sm shadow-md hover:scale-110 transition-transform"
          aria-label="Settings"
        >
          <Cog6ToothIcon className="w-6 h-6 text-gray-700 dark:text-gray-300" />
        </button>
      </div>

      {/* ---------- মোটিভেশনাল কোট ব্যানার (কেন্দ্রীভূত, রিফ্রেশ বাটন নিচে) ---------- */}
      <div className="max-w-7xl mx-auto px-4 mb-4">
        <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-2xl shadow-xl p-6 border border-white/50 dark:border-gray-700">
          {/* উপরের অংশ: দৈনিক দ্বিভাষিক কোট (কেন্দ্রীভূত) */}
          <div className="flex flex-col items-center text-center">
            <p className="text-lg font-medium text-gray-800 dark:text-white italic">
              “{bilingualQuote.english}”
            </p>
            <p className="text-base text-gray-700 dark:text-gray-300 mt-2">
              “{bilingualQuote.bangla}”
            </p>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
              — {bilingualQuote.author}
            </p>
            <button
              onClick={refreshBilingualQuote}
              className="mt-4 p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition"
              aria-label="New quote"
            >
              <ArrowPathIcon className="w-5 h-5 text-gray-600 dark:text-gray-400" />
            </button>
          </div>

          {/* নিচের অংশ: ফিক্সড বাংলা কোট (কেন্দ্রীভূত) */}
          <div className="mt-6 pt-4 border-t border-gray-200 dark:border-gray-700 text-center">
            <p className="text-lg font-medium text-gray-800 dark:text-white">
              “{fixedBanglaQuote.text}”
            </p>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
              — {fixedBanglaQuote.author}
            </p>
          </div>
        </div>
      </div>

      {/* সেটিংস মোডাল */}
      {showSettings && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 max-w-md w-full">
            <h3 className="text-xl font-bold mb-4 dark:text-white">
              Timer Settings
            </h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium dark:text-gray-300">
                  Pomodoro (minutes)
                </label>
                <input
                  type="number"
                  min="1"
                  max="60"
                  value={tempSettings.pomodoro}
                  onChange={(e) =>
                    setTempSettings({
                      ...tempSettings,
                      pomodoro: parseInt(e.target.value) || 1,
                    })
                  }
                  className="w-full border rounded-lg px-3 py-2 dark:bg-gray-700 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-sm font-medium dark:text-gray-300">
                  Short Break (minutes)
                </label>
                <input
                  type="number"
                  min="1"
                  max="30"
                  value={tempSettings.shortBreak}
                  onChange={(e) =>
                    setTempSettings({
                      ...tempSettings,
                      shortBreak: parseInt(e.target.value) || 1,
                    })
                  }
                  className="w-full border rounded-lg px-3 py-2 dark:bg-gray-700 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-sm font-medium dark:text-gray-300">
                  Long Break (minutes)
                </label>
                <input
                  type="number"
                  min="1"
                  max="60"
                  value={tempSettings.longBreak}
                  onChange={(e) =>
                    setTempSettings({
                      ...tempSettings,
                      longBreak: parseInt(e.target.value) || 1,
                    })
                  }
                  className="w-full border rounded-lg px-3 py-2 dark:bg-gray-700 dark:text-white"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 mt-6">
              <button
                onClick={() => setShowSettings(false)}
                className="px-4 py-2 bg-gray-200 dark:bg-gray-600 rounded-lg hover:bg-gray-300 transition"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  setSettings(tempSettings);
                  setShowSettings(false);
                }}
                className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}

      {/* এডিট টাস্ক মোডাল */}
      {showEditModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 max-w-md w-full">
            <h3 className="text-xl font-bold mb-4 dark:text-white">
              Edit Task
            </h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium dark:text-gray-300">
                  Title
                </label>
                <input
                  type="text"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="w-full border rounded-lg px-3 py-2 dark:bg-gray-700 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-sm font-medium dark:text-gray-300">
                  Description (optional)
                </label>
                <textarea
                  value={editDesc}
                  onChange={(e) => setEditDesc(e.target.value)}
                  rows="3"
                  className="w-full border rounded-lg px-3 py-2 dark:bg-gray-700 dark:text-white resize-none"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 mt-6">
              <button
                onClick={() => setShowEditModal(false)}
                className="px-4 py-2 bg-gray-200 dark:bg-gray-600 rounded-lg hover:bg-gray-300 transition"
              >
                Cancel
              </button>
              <button
                onClick={saveEdit}
                className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}

      {/* মূল গ্রিড (তিন কলাম) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 max-w-7xl mx-auto p-4">
        {/* কলাম ১: টাস্ক ম্যানেজার */}
        <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-2xl shadow-xl p-5 border border-white/50 dark:border-gray-700 hover:shadow-2xl transition-shadow">
          <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-4 flex items-center gap-2">
            <span className="bg-blue-500 text-white p-2 rounded-lg">📋</span>{" "}
            Tasks
          </h2>
          <form onSubmit={addTask} className="flex flex-col gap-2 mb-6">
            <input
              type="text"
              value={newTaskTitle}
              onChange={(e) => setNewTaskTitle(e.target.value)}
              placeholder="Task title..."
              className="border border-gray-200 dark:border-gray-600 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-400/50 bg-white/70 dark:bg-gray-700 dark:text-white"
            />
            <textarea
              value={newTaskDesc}
              onChange={(e) => setNewTaskDesc(e.target.value)}
              placeholder="Description (optional)"
              rows="2"
              className="border border-gray-200 dark:border-gray-600 rounded-xl px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400/50 bg-white/70 dark:bg-gray-700 dark:text-white resize-none"
            />
            <button
              type="submit"
              className="bg-blue-500 hover:bg-blue-600 text-white px-5 py-3 rounded-xl font-medium transition-all hover:scale-105 active:scale-95 shadow-md"
            >
              Add Task
            </button>
          </form>

          <ul className="space-y-3 max-h-96 overflow-y-auto pr-1">
            {tasks.map((task) => (
              <li
                key={task.id}
                className="group flex items-start justify-between bg-white/70 dark:bg-gray-700/70 p-3 rounded-xl border border-gray-100 dark:border-gray-600 hover:border-blue-200 dark:hover:border-blue-700 transition-all"
              >
                <div className="flex items-start space-x-3 flex-1">
                  <button
                    onClick={() => toggleTask(task.id)}
                    className="focus:outline-none mt-1"
                    aria-label={task.completed ? "Mark incomplete" : "Mark complete"}
                  >
                    {task.completed ? (
                      <CheckCircleIcon className="w-6 h-6 text-green-500 hover:scale-110 transition" />
                    ) : (
                      <div className="w-6 h-6 border-2 border-gray-300 dark:border-gray-500 rounded-full hover:border-blue-400 transition" />
                    )}
                  </button>
                  <div className="flex-1">
                    <span
                      className={`${
                        task.completed
                          ? "line-through text-gray-400"
                          : "text-gray-700 dark:text-gray-200"
                      } font-medium break-words`}
                    >
                      {task.text}
                    </span>
                    {task.description && (
                      <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 break-words">
                        {task.description}
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex gap-1 ml-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  {!task.completed && (
                    <button
                      onClick={() => openEditModal(task)}
                      className="text-blue-400 hover:text-blue-600"
                      aria-label="Edit task"
                    >
                      <PencilSquareIcon className="w-5 h-5" />
                    </button>
                  )}
                  <button
                    onClick={() => deleteTask(task.id)}
                    className="text-red-400 hover:text-red-600"
                    aria-label="Delete task"
                  >
                    <TrashIcon className="w-5 h-5" />
                  </button>
                </div>
              </li>
            ))}
            {tasks.length === 0 && (
              <p className="text-gray-400 dark:text-gray-500 text-center py-6">
                ✨ No tasks yet.
              </p>
            )}
          </ul>
        </div>

        {/* কলাম ২: পোমোডোরো টাইমার ও মোড সিলেক্টর */}
        <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-2xl shadow-xl p-5 border border-white/50 dark:border-gray-700 hover:shadow-2xl transition-shadow">
          <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-4 flex items-center gap-2">
            <span className="bg-orange-500 text-white p-2 rounded-lg">⏳</span>{" "}
            Timer
          </h2>

          {/* মোড সুইচার */}
          <div className="flex justify-center gap-2 mb-6 relative">
            {["pomodoro", "shortBreak", "longBreak"].map((m) => (
              <button
                key={m}
                onClick={() => switchMode(m)}
                className={`px-4 py-2 rounded-xl font-medium transition-all relative ${
                  mode === m
                    ? "text-blue-600 dark:text-blue-400"
                    : "text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                }`}
              >
                {m === "pomodoro"
                  ? "Pomodoro"
                  : m === "shortBreak"
                  ? "Short"
                  : "Long"}
                {mode === m && (
                  <span className="absolute bottom-0 left-0 w-full h-0.5 bg-blue-500 rounded-full" />
                )}
              </button>
            ))}
          </div>

          <div className="text-center">
            <div className="text-7xl font-mono font-bold text-gray-800 dark:text-white mb-6">
              {formatTime(minutes, seconds)}
            </div>
            <div className="flex justify-center gap-4 mb-6">
              <button
                onClick={() => adjustMinutes(-1)}
                disabled={isRunning}
                className="px-4 py-2 bg-gray-100 dark:bg-gray-700 rounded-xl font-medium disabled:opacity-50 hover:bg-gray-200 transition"
              >
                -1 min
              </button>
              <button
                onClick={() => adjustMinutes(1)}
                disabled={isRunning}
                className="px-4 py-2 bg-gray-100 dark:bg-gray-700 rounded-xl font-medium disabled:opacity-50 hover:bg-gray-200 transition"
              >
                +1 min
              </button>
            </div>
            <div className="flex justify-center gap-4">
              {!isRunning ? (
                <button
                  onClick={startTimer}
                  className="flex items-center gap-2 bg-blue-500 hover:bg-blue-600 text-white px-6 py-3 rounded-xl font-medium transition-all hover:scale-105 active:scale-95 shadow-md"
                >
                  <PlayIcon className="w-5 h-5" /> Start
                </button>
              ) : (
                <button
                  onClick={pauseTimer}
                  className="flex items-center gap-2 bg-gray-200 dark:bg-gray-600 hover:bg-gray-300 text-gray-800 dark:text-white px-6 py-3 rounded-xl font-medium transition-all hover:scale-105 active:scale-95"
                >
                  <PauseIcon className="w-5 h-5" /> Pause
                </button>
              )}
              <button
                onClick={resetTimer}
                className="flex items-center gap-2 bg-gray-200 dark:bg-gray-600 hover:bg-gray-300 text-gray-800 dark:text-white px-6 py-3 rounded-xl font-medium transition-all hover:scale-105 active:scale-95"
              >
                <ArrowPathIcon className="w-5 h-5" /> Reset
              </button>
            </div>
          </div>
        </div>

        {/* কলাম ৩: স্ট্যাটিস্টিক্স ও হিস্টোরি */}
        <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-2xl shadow-xl p-5 border border-white/50 dark:border-gray-700 hover:shadow-2xl transition-shadow">
          <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-4 flex items-center gap-2">
            <span className="bg-purple-500 text-white p-2 rounded-lg">📊</span>{" "}
            Stats
          </h2>
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div className="bg-blue-100 dark:bg-blue-900/30 p-3 rounded-xl text-center">
              <p className="text-sm text-gray-600 dark:text-gray-300">
                Pomodoros
              </p>
              <p className="text-3xl font-bold text-blue-600 dark:text-blue-400">
                {stats.totalPomodoros}
              </p>
            </div>
            <div className="bg-green-100 dark:bg-green-900/30 p-3 rounded-xl text-center">
              <p className="text-sm text-gray-600 dark:text-gray-300">
                Tasks Done
              </p>
              <p className="text-3xl font-bold text-green-600 dark:text-green-400">
                {stats.totalTasks}
              </p>
            </div>
          </div>

          {/* localStorage ব্যবহারের হিসাব - এখন ক্লিক করে বিস্তারিত দেখা যাবে */}
          <div className="mb-6 p-3 bg-gray-100 dark:bg-gray-700/50 rounded-xl">
            <div
              className="flex items-center justify-between cursor-pointer select-none"
              onClick={() => setShowStorageDetails(!showStorageDetails)}
            >
              <h3 className="font-semibold text-gray-700 dark:text-gray-300 flex items-center gap-1">
                📦 Storage Usage
                <span className="text-xs text-gray-500 dark:text-gray-400 ml-1">
                  ({showStorageDetails ? "▲" : "▼"} বিস্তারিত)
                </span>
              </h3>
              <span className="text-sm font-mono bg-white dark:bg-gray-800 px-2 py-1 rounded">
                {formatBytes(storageUsage.totalBytes)}
              </span>
            </div>
            {showStorageDetails && (
              <div className="mt-3 space-y-1 text-xs border-t border-gray-200 dark:border-gray-600 pt-2">
                {Object.entries(storageUsage.details).map(([key, bytes]) => (
                  <div key={key} className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">{key}:</span>
                    <span className="font-mono text-gray-800 dark:text-gray-200">
                      {formatBytes(bytes)}
                    </span>
                  </div>
                ))}
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                  * আন্দাজ করা মাপ (প্রকৃত মান একটু কম/বেশি হতে পারে)
                </p>
              </div>
            )}
          </div>

          {/* গত ৭ দিনের বারচার্ট */}
          <div className="mb-6">
            <h3 className="font-semibold text-gray-700 dark:text-gray-300 mb-2">
              Last 7 days
            </h3>
            <div className="flex items-end gap-1 h-24">
              {last7Days.map((day, idx) => (
                <div key={idx} className="flex-1 flex flex-col items-center">
                  <div
                    className="w-full bg-blue-200 dark:bg-blue-900/50 rounded-t transition-all duration-500"
                    style={{ height: `${Math.min(day.pomodoros * 8, 80)}px` }}
                    title={`${day.pomodoros} pomodoros`}
                  ></div>
                  <div
                    className="w-full bg-green-200 dark:bg-green-900/50 rounded-t transition-all duration-500"
                    style={{ height: `${Math.min(day.tasks * 8, 80)}px` }}
                    title={`${day.tasks} tasks`}
                  ></div>
                  <span className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    {day.date.slice(5)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* হিস্টোরি */}
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-semibold text-gray-700 dark:text-gray-300">
              Recent History
            </h3>
            {history.length > 0 && (
              <button
                onClick={clearHistory}
                className="text-sm text-red-500 hover:text-red-700"
              >
                Clear
              </button>
            )}
          </div>
          <ul className="space-y-2 max-h-48 overflow-y-auto pr-1">
            {history.slice(0, 10).map((entry) => (
              <li
                key={entry.id}
                className="bg-white/70 dark:bg-gray-700/70 p-2 rounded-lg flex items-start gap-2 text-sm hover:bg-white/90 transition"
              >
                <span className="text-lg">
                  {entry.type === "pomodoro" ? "🍅" : "✅"}
                </span>
                <div className="flex-1">
                  <p className="font-medium text-gray-800 dark:text-gray-200">
                    {entry.type === "pomodoro"
                      ? `Pomodoro (${entry.duration} min)`
                      : entry.taskText || "Task"}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {formatDate(entry.completedAt)}
                  </p>
                </div>
              </li>
            ))}
            {history.length === 0 && (
              <p className="text-gray-400 dark:text-gray-500 text-center py-4">
                No history yet.
              </p>
            )}
          </ul>
        </div>
      </div>
    </div>
  );
}