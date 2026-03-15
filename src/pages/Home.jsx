import { useState, useEffect, useMemo } from "react";
import {
  CheckCircleIcon,
  SunIcon,
  MoonIcon,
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
  } catch {
    return defaultValue;
  }
};
const saveState = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {}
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

const getStreakMessage = (streak) => {
  if (streak === 0) return "আজই শুরু করুন, আপনার লক্ষ্যের কাছাকাছি পৌঁছান! 💪";
  if (streak >= 100) return "💯 টানা ১০০ দিন! আপনি কিংবদন্তি! 🌟";
  if (streak >= 30) return "🌟 টানা ১ মাস! আপনি অদম্য! 🏆";
  if (streak >= 15) return "🏆 টানা ১৫ দিন! আপনি একজন সত্যিকারের যোদ্ধা! 🔥";
  if (streak >= 7) return "🎉 টানা ১ সপ্তাহ! অসাধারণ! 🚀";
  if (streak >= 1) return `🔥 টানা ${streak} দিন সফল! এগিয়ে চলুন!`;
  return "আজই শুরু করুন, আপনার লক্ষ্যের কাছাকাছি পৌঁছান! 💪";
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

  // ---------- দৈনিক ৩টি টাস্কের জন্য স্টেট ----------
  const [dailyTasks, setDailyTasks] = useState(() =>
    loadState("dailyTasks", {})
  );

  // হিস্টোরি (সময়ভিত্তিক)
  const [history, setHistory] = useState(() => loadState("history", []));

  // স্ট্যাটিস্টিক্স
  const [stats, setStats] = useState(() =>
    loadState("stats", { totalTasks: 0, daily: {} })
  );

  // লোকালস্টোরেজে সেভ
  useEffect(() => saveState("dailyTasks", dailyTasks), [dailyTasks]);
  useEffect(() => saveState("history", history), [history]);
  useEffect(() => saveState("stats", stats), [stats]);

  // -------------------- তারিখ রিয়েল-টাইম আপডেট --------------------
  const [todayStr, setTodayStr] = useState(() => {
    const now = new Date();
    return now.toLocaleDateString('en-CA');
  });

  useEffect(() => {
    // প্রতি মিনিটে তারিখ চেক করুন
    const interval = setInterval(() => {
      const newDateStr = new Date().toLocaleDateString('en-CA');
      setTodayStr(prev => (prev !== newDateStr ? newDateStr : prev));
    }, 60000); // ৬০ সেকেন্ড

    // ট্যাব সক্রিয় হলে আপডেট করুন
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
  // একটি ফাংশন যা শুধু গত ৩৬৫ দিনের এন্ট্রি রাখে
  const pruneHistory = (entries, referenceDateStr = todayStr) => {
    const cutoffDate = parseLocalDate(referenceDateStr);
    cutoffDate.setDate(cutoffDate.getDate() - 365); // ৩৬৫ দিন আগে
    return entries.filter(entry => {
      if (!entry.date) return false; // নিরাপত্তা
      const entryDate = parseLocalDate(entry.date);
      return entryDate >= cutoffDate;
    });
  };

  // প্রথম লোডে পুরোনো এন্ট্রি ছেঁটে ফেলা
  useEffect(() => {
    setHistory(prev => pruneHistory(prev));
  }, []); // শুধু একবার

  // নতুন এন্ট্রি যোগ করার সময় ছাঁটাই করা
  const addHistoryEntry = (entry) => {
    setHistory(prev => {
      const newHistory = [entry, ...prev];
      return pruneHistory(newHistory);
    });
  };
  // -------------------------------------------------------------------------

  // আজকের টাস্ক কমপ্লিশন স্ট্যাটাস
  const todayTasks = useMemo(
    () => dailyTasks[todayStr] || { coding: false, study: false, namaz: false },
    [dailyTasks, todayStr]
  );

  // টাস্ক টগল হ্যান্ডলার (সমস্যা সমাধান করা হয়েছে)
  const toggleTask = (taskName) => {
    const newStatus = !todayTasks[taskName];
    const taskText =
      taskName === "coding"
        ? "কোডিং"
        : taskName === "study"
        ? "পড়াশোনা"
        : "নামাজ পড়া";

    setDailyTasks((prev) => ({
      ...prev,
      [todayStr]: {
        ...prev[todayStr],
        [taskName]: newStatus,
      },
    }));

    if (newStatus) {
      // টাস্ক সম্পন্ন হয়েছে: ইতিহাসে নতুন এন্ট্রি যোগ (ছাঁটাইসহ)
      const newEntry = {
        id: generateId(),
        type: "task",
        taskText: taskText,
        taskId: taskName,
        completedAt: new Date().toISOString(),
        date: todayStr,
      };
      addHistoryEntry(newEntry); // ছাঁটাই করা সংস্করণ

      setStats((prev) => {
        const today = todayStr;
        const newDaily = { ...prev.daily };
        if (!newDaily[today]) {
          newDaily[today] = { tasks: 0 };
        }
        newDaily[today].tasks += 1;
        return {
          totalTasks: prev.totalTasks + 1,
          daily: newDaily,
        };
      });
    } else {
      // টাস্ক অসম্পন্ন করা হয়েছে: আজকের তারিখের matching এন্ট্রি মুছে ফেলা
      setHistory((prev) =>
        prev.filter(
          (entry) => !(entry.taskId === taskName && entry.date === todayStr)
        )
      );

      setStats((prev) => {
        const today = todayStr;
        const newDaily = { ...prev.daily };
        if (newDaily[today]) {
          newDaily[today].tasks = Math.max(0, newDaily[today].tasks - 1);
        }
        return {
          totalTasks: Math.max(0, prev.totalTasks - 1),
          daily: newDaily,
        };
      });
    }
  };

  // হিস্টোরি ক্লিয়ার (সম্পূর্ণ মুছতে চাইলে)
  const clearHistory = () => setHistory([]);

  // streak এবং মোট সফল দিন গণনা
  const { streak, totalSuccess } = useMemo(() => {
    let streakCount = 0;
    const today = new Date();
    for (let i = 0; i < 365; i++) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dateStr = getLocalDateStr(date);
      const tasks = dailyTasks[dateStr];
      if (tasks?.coding && tasks?.study && tasks?.namaz) {
        streakCount++;
      } else {
        break;
      }
    }

    let successCount = 0;
    Object.values(dailyTasks).forEach((tasks) => {
      if (tasks?.coding && tasks?.study && tasks?.namaz) {
        successCount++;
      }
    });

    return { streak: streakCount, totalSuccess: successCount };
  }, [dailyTasks]);

  // তারিখ ফরম্যাট (সময়ভিত্তিক ইতিহাসের জন্য)
  const formatTime = (isoString) => {
    const date = new Date(isoString);
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  // বাংলা তারিখ ফরম্যাট
  const formatBengaliDate = (dateStr) => {
    const date = parseLocalDate(dateStr);
    const weekdays = ['রবি', 'সোম', 'মঙ্গল', 'বুধ', 'বৃহস্পতি', 'শুক্র', 'শনি'];
    const months = ['জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'];
    const weekday = weekdays[date.getDay()];
    const day = date.getDate();
    const month = months[date.getMonth()];
    return `${weekday} ${day} ${month}`;
  };

  // গত ৭ দিনের তারিখ ও টাস্ক ডেটা
  const last7DaysData = useMemo(() => {
    const days = [];
    for (let i = 0; i <= 6; i++) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = getLocalDateStr(d);
      const tasks = dailyTasks[dateStr] || { coding: false, study: false, namaz: false };
      days.push({ date: dateStr, ...tasks });
    }
    return days;
  }, [dailyTasks]);

  const last7DaysChart = useMemo(() => {
    return last7DaysData.map((day) => ({
      date: day.date,
      tasks: (day.coding ? 1 : 0) + (day.study ? 1 : 0) + (day.namaz ? 1 : 0),
    }));
  }, [last7DaysData]);

  const completedCount = Object.values(todayTasks).filter(Boolean).length;
  const missedTasks = [];
  if (!todayTasks.coding) missedTasks.push("কোডিং");
  if (!todayTasks.study) missedTasks.push("পড়াশোনা");
  if (!todayTasks.namaz) missedTasks.push("নামাজ পড়া");

  const storageUsage = useMemo(() => getLocalStorageUsage(), [dailyTasks, history, stats]); // darkMode সরানো হয়েছে
  const formatBytes = (bytes) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  const [showStorageDetails, setShowStorageDetails] = useState(false);
  const streakMessage = getStreakMessage(streak);

  return (
    <div
      className={`min-h-screen transition-colors duration-300 ${
        darkMode
          ? "dark bg-gray-900"
          : "bg-gradient-to-br from-indigo-100 via-purple-50 to-pink-100"
      }`}
    >
      {/* হেডার - শুধু ডার্ক মোড বাটন */}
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

      {/* মূল গ্রিড (দুই কলাম) */}
      <div className="grid grid-cols-1 gap-6 p-4 mx-auto lg:grid-cols-2 max-w-7xl">
        {/* কলাম ১: প্রেরণাদায়ক বার্তা + আজকের কাজের কার্ড */}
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
                      <span className="text-red-300">✘</span> {task}
                    </li>
                  ))}
                </ul>
              </div>
              <p className="mt-6 text-xl leading-relaxed text-white/90">
                **নামাজ** ছাড়া আত্মার কোনো শান্তি নেই, **পড়াশোনা** ছাড়া আপনার কোনো পরিচয় নেই, আর **কোডিং** ছাড়া আপনার কোনো ভবিষ্যৎ নেই। 
                এখনই উঠে দাঁড়ান, ওযু করুন বা ল্যাপটপ খুলুন—নিজেকে প্রমাণ করার সময় এখনই!
              </p>
            </div>
          )}

          {completedCount === 1 && (
            <div className="p-8 mb-8 text-center transition-all border-2 border-orange-400 shadow-2xl bg-gradient-to-br from-orange-600 to-red-600 rounded-3xl hover:scale-[1.02]">
              <p className="mb-3 text-4xl font-black text-white drop-shadow-lg">
                ⚠️ শুরুটা ভালো, কিন্তু শেষটা কোথায়?
              </p>
              <p className="mb-4 text-xl font-semibold text-orange-100">
                আপনি একটি ধাপ পার করেছেন, কিন্তু বাকি দুটি ছাড়া দিনটি "ব্যর্থ" হিসেবেই গণ্য হবে।
              </p>
              <div className="p-6 my-5 border bg-white/20 rounded-2xl border-white/30">
                <p className="mb-3 text-2xl font-bold text-white">এখনও যা বাকি আছে:</p>
                <ul className="grid grid-cols-1 gap-3 text-xl text-white">
                  {missedTasks.map((task, i) => (
                    <li key={i} className="py-2 rounded-lg bg-black/20">❌ {task}</li>
                  ))}
                </ul>
              </div>
              <div className="p-6 my-5 border-l-8 border-yellow-300 shadow-inner bg-gradient-to-r from-yellow-500/30 to-amber-600/30 backdrop-blur-md rounded-2xl">
                <p className="mb-2 text-2xl font-bold text-white drop-shadow-lg">
                  🤔 একটু ভাবুন তো...
                </p>
                <p className="text-xl leading-relaxed text-white/90">
                  যদি এটাই আপনার শেষ দিন হতো? স্রষ্টার সামনে দাঁড়ানোর প্রস্তুতি কি নিয়েছেন? 
                  আপনার মা-বাবার স্বপ্নগুলো আপনার বইয়ের পাতার ভাঁজেই লুকিয়ে আছে।
                </p>
              </div>
              <p className="mt-4 text-xl italic leading-snug text-white">
                {missedTasks.includes("নামাজ পড়া") && "নামাজ পড়লে মন শান্তি পাবে—এখনই পড়ে ফেলুন! "}
                {missedTasks.includes("পড়াশোনা") && "একটু সময় দিলে ভবিষ্যতে অনেক দরজা খুলবে। "}
                {missedTasks.includes("কোডিং") && "আজকের অলসতা আগামীকালের দারিদ্র্য ডেকে আনতে পারে। "}
              </p>
              <p className="mt-4 text-2xl font-black text-yellow-300 animate-bounce">দেরি করবেন না, এখনই কাজে ফিরুন!</p>
            </div>
          )}

          {completedCount === 2 && (
            <div className="p-8 mb-8 text-center border-2 border-yellow-300 shadow-2xl bg-gradient-to-br from-yellow-500 via-orange-500 to-yellow-700 rounded-3xl hover:scale-[1.02]">
              <p className="mb-2 text-5xl font-black text-white drop-shadow-lg">
                🔥 মাত্র এক পা দূরে!
              </p>
              <p className="mb-4 text-2xl font-bold text-white">
                আপনি আজ প্রায় জয়ী। কিন্তু একটি ছোট অবহেলা কি সব চেষ্টা মাটি করে দেবে?
              </p>
              <div className="p-8 my-4 border-4 border-dashed rounded-full bg-white/20 border-white/40">
                <p className="text-3xl font-black text-white">
                  অপেক্ষায় আছে: <span className="underline decoration-red-300">{missedTasks[0]}</span>
                </p>
              </div>
              <p className="mt-6 text-xl font-medium leading-relaxed text-white">
                {missedTasks[0] === "নামাজ পড়া" && "সবই তো করলেন, অথচ যিনি আপনাকে সৃষ্টি করেছেন তাঁর জন্য কি ৫ মিনিট সময় হবে না? নামাজই আপনার সেরা অর্জন। "}
                {missedTasks[0] === "পড়াশোনা" && "আজকের পড়াটা শেষ করে ঘুমালে যে প্রশান্তি পাবেন, তা মোবাইল স্ক্রল করে পাবেন না। "}
                {missedTasks[0] === "কোডিং" && "শেষ লজিকটা লিখে ফেলুন—একজন ইঞ্জিনিয়ার কখনো কাজ অসমাপ্ত রেখে হার মানে না। "}
              </p>
              <p className="mt-4 text-2xl font-bold text-black/80">
                "শেষ ভালো যার, সব ভালো তার!"—প্রমাণ করুন আপনি পারবেন।
              </p>
            </div>
          )}

          {completedCount === 3 && (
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
                নামাজের নূর আপনার চেহারায় থাকুক, আর জ্ঞান থাকুক আপনার মস্তকে। 
                এভাবেই প্রতিটি দিন জয় করুন। এখন আপনার প্রশান্তির ঘুমের সময়। <br />
                <span className="font-bold text-yellow-300">আগামীকাল আবার দেখা হবে ইনশাআল্লাহ! 🚀</span>
              </p>
            </div>
          )}

          {/* আজকের কাজ শিরোনাম ও টাস্ক কার্ড */}
          <h2 className="flex items-center gap-2 mb-6 text-3xl font-bold text-transparent bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text">
            <span className="p-2 text-white bg-blue-500 rounded-xl">📋</span>{" "}
            আজকের কাজ
          </h2>

          {/* ৩টি টাস্ক কার্ড */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {/* কোডিং কার্ড */}
            <div className="relative overflow-hidden group">
              <div className="absolute inset-0 transition-opacity opacity-0 bg-gradient-to-r from-blue-400/30 to-cyan-400/30 group-hover:opacity-100 rounded-2xl"></div>
              <div className="relative flex flex-col items-center justify-between p-5 transition-all bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/40 dark:to-blue-800/40 backdrop-blur-sm rounded-2xl border border-blue-200 dark:border-blue-800 hover:shadow-lg hover:scale-[1.02] min-h-[200px]">
                <span className="text-5xl filter drop-shadow-lg">💻</span>
                <span className="text-xl font-bold text-gray-800 dark:text-white">কোডিং</span>
                <button
                  onClick={() => toggleTask("coding")}
                  className="mt-2 focus:outline-none"
                  aria-label={todayTasks.coding ? "সম্পূর্ণ হয়েছে" : "অসম্পূর্ণ"}
                >
                  {todayTasks.coding ? (
                    <CheckCircleIcon className="w-10 h-10 text-green-500 transition hover:scale-110 drop-shadow-md" />
                  ) : (
                    <div className="w-10 h-10 transition border-4 border-blue-300 rounded-full dark:border-blue-600 hover:border-blue-500 hover:scale-110" />
                  )}
                </button>
              </div>
            </div>

            {/* পড়াশোনা কার্ড */}
            <div className="relative overflow-hidden group">
              <div className="absolute inset-0 transition-opacity opacity-0 bg-gradient-to-r from-green-400/30 to-emerald-400/30 group-hover:opacity-100 rounded-2xl"></div>
              <div className="relative flex flex-col items-center justify-between p-5 transition-all bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/40 dark:to-emerald-800/40 backdrop-blur-sm rounded-2xl border border-green-200 dark:border-green-800 hover:shadow-lg hover:scale-[1.02] min-h-[200px]">
                <span className="text-5xl filter drop-shadow-lg">📚</span>
                <span className="text-xl font-bold text-gray-800 dark:text-white">পড়াশোনা</span>
                <button
                  onClick={() => toggleTask("study")}
                  className="mt-2 focus:outline-none"
                  aria-label={todayTasks.study ? "সম্পূর্ণ হয়েছে" : "অসম্পূর্ণ"}
                >
                  {todayTasks.study ? (
                    <CheckCircleIcon className="w-10 h-10 text-green-500 transition hover:scale-110 drop-shadow-md" />
                  ) : (
                    <div className="w-10 h-10 transition border-4 border-green-300 rounded-full dark:border-green-600 hover:border-green-500 hover:scale-110" />
                  )}
                </button>
              </div>
            </div>

            {/* নামাজ পড়া কার্ড */}
            <div className="relative overflow-hidden group">
              <div className="absolute inset-0 transition-opacity opacity-0 bg-gradient-to-r from-orange-400/30 to-amber-400/30 group-hover:opacity-100 rounded-2xl"></div>
              <div className="relative flex flex-col items-center justify-between p-5 transition-all bg-gradient-to-br from-orange-50 to-amber-100 dark:from-orange-900/40 dark:to-amber-800/40 backdrop-blur-sm rounded-2xl border border-orange-200 dark:border-orange-800 hover:shadow-lg hover:scale-[1.02] min-h-[200px]">
                <span className="text-5xl filter drop-shadow-lg">🕌</span>
                <span className="text-xl font-bold text-gray-800 dark:text-white">নামাজ পড়া</span>
                <button
                  onClick={() => toggleTask("namaz")}
                  className="mt-2 focus:outline-none"
                  aria-label={todayTasks.namaz ? "সম্পূর্ণ হয়েছে" : "অসম্পূর্ণ"}
                >
                  {todayTasks.namaz ? (
                    <CheckCircleIcon className="w-10 h-10 text-green-500 transition hover:scale-110 drop-shadow-md" />
                  ) : (
                    <div className="w-10 h-10 transition border-4 border-orange-300 rounded-full dark:border-orange-600 hover:border-orange-500 hover:scale-110" />
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* কলাম ২: পরিসংখ্যান ও ইতিহাস */}
        <div className="p-6 transition-shadow border shadow-xl bg-white/60 dark:bg-gray-800/60 backdrop-blur-md rounded-3xl border-white/40 dark:border-gray-700/40 hover:shadow-2xl">
          <h2 className="flex items-center gap-2 mb-6 text-3xl font-bold text-transparent bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text">
            <span className="p-2 text-white bg-purple-500 rounded-xl">📊</span>{" "}
            পরিসংখ্যান
          </h2>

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

          <div className="p-5 mb-6 text-center transition-transform transform shadow-lg bg-gradient-to-r from-purple-500 to-pink-500 rounded-2xl hover:scale-105">
            <p className="text-xl font-bold text-white">{streakMessage}</p>
            {streak === 0 && (
              <p className="mt-2 text-sm text-white/80">
                আজকের দিনটি সফল করে আপনার streak শুরু করুন!
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 mb-8">
            <div className="p-5 text-center shadow-inner bg-gradient-to-br from-green-200 to-green-300 dark:from-green-800 dark:to-green-700 rounded-2xl">
              <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                মোট কাজ সম্পূর্ণ
              </p>
              <p className="text-5xl font-bold text-green-700 dark:text-green-300">
                {stats.totalTasks}
              </p>
            </div>
          </div>

          {/* দৈনিক ইতিহাস (গত ৭ দিন) */}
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
                  <div className="grid grid-cols-3 gap-3 text-center">
                    <div className="flex flex-col items-center p-2 rounded-lg bg-blue-50 dark:bg-blue-900/30">
                      <span className="mb-1 text-2xl">💻</span>
                      {day.coding ? (
                        <CheckCircleIcon className="w-6 h-6 text-green-500" />
                      ) : (
                        <span className="w-6 h-6 text-red-400">❌</span>
                      )}
                    </div>
                    <div className="flex flex-col items-center p-2 rounded-lg bg-green-50 dark:bg-green-900/30">
                      <span className="mb-1 text-2xl">📚</span>
                      {day.study ? (
                        <CheckCircleIcon className="w-6 h-6 text-green-500" />
                      ) : (
                        <span className="w-6 h-6 text-red-400">❌</span>
                      )}
                    </div>
                    <div className="flex flex-col items-center p-2 rounded-lg bg-orange-50 dark:bg-orange-900/30">
                      <span className="mb-1 text-2xl">🕌</span>
                      {day.namaz ? (
                        <CheckCircleIcon className="w-6 h-6 text-green-500" />
                      ) : (
                        <span className="w-6 h-6 text-red-400">❌</span>
                      )}
                    </div>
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
                    style={{ height: `${Math.min(day.tasks * 12, 100)}px` }}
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
                <span className="text-2xl">✅</span>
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
    </div>
  );
}