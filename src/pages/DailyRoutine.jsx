import React, { useState, useEffect, useMemo, useCallback } from "react";

// ---------- Static routine data (built‑in tasks) ----------
const staticRoutineData = [
  {
    id: "morning",
    name: "🌅 Morning",
    icon: "☀️",
    items: [
      { id: "fajr", time: "5:10 – 5:25", activity: "Fajr Prayer" },
      { id: "sleep1", time: "5:30 – 7:00", activity: "Sleep / Rest" },
      { id: "breakfast", time: "7:00 – 7:30", activity: "Breakfast + Free Time" },
      { id: "english1", time: "7:30 – 8:30", activity: "English Grammar Study" },
    ],
  },
  {
    id: "morningAfternoon",
    name: "☀️ Morning–Afternoon",
    icon: "🌞",
    items: [
      { id: "coding1", time: "8:30 – 10:30", activity: "Coding Practice" },
      { id: "break1", time: "10:30 – 11:00", activity: "Break" },
      { id: "mcq1", time: "11:00 – 12:00", activity: "MCQ Practice" },
      { id: "zohr", time: "12:30 – 12:45", activity: "Zuhr Prayer" },
    ],
  },
  {
    id: "afternoon",
    name: "⛅ Afternoon",
    icon: "⛅",
    items: [
      { id: "coding2", time: "1:00 – 3:00", activity: "Coding / Project Work" },
      { id: "asr", time: "3:45 – 4:00", activity: "Asr Prayer" },
      { id: "exercise", time: "4:15 – 4:45", activity: "Exercise" },
    ],
  },
  {
    id: "evening",
    name: "🌙 Evening–Night",
    icon: "🌜",
    items: [
      { id: "maghrib", time: "6:10 – 6:20", activity: "Maghrib Prayer" },
      { id: "revision", time: "6:30 – 7:30", activity: "MCQ / English Revision" },
      { id: "isha", time: "7:45 – 8:00", activity: "Isha Prayer" },
      { id: "coding3", time: "8:00 – 9:30", activity: "Light Coding / Learning" },
      { id: "sleep2", time: "9:30 – 10:30", activity: "Relax / Sleep Preparation 😴" },
    ],
  },
];

// ---------- Local date helpers ----------
const getLocalDate = () => new Date().toLocaleDateString('en-CA');

const getLast7Days = () => {
  const dates = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    dates.push(d.toLocaleDateString('en-CA'));
  }
  return dates;
};

// ---------- Default data for routine ----------
const defaultData = {
  date: getLocalDate(),
  completed: {},
  history: [], // each entry: { date, completed }
};

// ---------- Load routine data from localStorage ----------
const loadStoredData = (today, customTasks) => {
  try {
    const stored = localStorage.getItem("dailyRoutine");
    if (!stored) return defaultData;

    const parsed = JSON.parse(stored);
    if (typeof parsed !== "object" || parsed === null) return defaultData;

    return {
      date: typeof parsed.date === "string" ? parsed.date : today,
      completed: parsed.completed || {},
      history: Array.isArray(parsed.history) ? parsed.history : [],
    };
  } catch (e) {
    console.warn("Error loading routine data, using default", e);
    return defaultData;
  }
};

// ---------- Motivational Quotes (English + Bangla) ----------
const quotes = [
  {
    en: "The secret of getting ahead is getting started.",
    bn: "এগিয়ে যাওয়ার রহস্য হলো শুরু করে দেওয়া।"
  },
  {
    en: "Your only limit is your mind.",
    bn: "তোমার একমাত্র সীমা হলো তোমার মন।"
  },
  {
    en: "Small progress is still progress.",
    bn: "ছোট অগ্রগতিও অগ্রগতি।"
  },
  {
    en: "Don't watch the clock; do what it does. Keep going.",
    bn: "ঘড়ি দেখো না; ঘড়ি যা করে তাই করো – চলতে থাকো।"
  },
  {
    en: "It always seems impossible until it's done.",
    bn: "কাজটা শেষ না হওয়া পর্যন্ত সবসময় অসম্ভব মনে হয়।"
  },
  {
    en: "The harder you work for something, the greater you'll feel when you achieve it.",
    bn: "কোনো কিছুর জন্য যত কঠিন পরিশ্রম করবে, তা অর্জন করার পর তত বেশি ভালো লাগবে।"
  },
  {
    en: "Dream big. Start small. Act now.",
    bn: "বড় স্বপ্ন দেখো। ছোট করে শুরু করো। এখনই কাজ করো।"
  },
  {
    en: "Every expert was once a beginner.",
    bn: "প্রত্যেক বিশেষজ্ঞ একসময় beginner ছিল।"
  },
  {
    en: "The only way to do great work is to love what you do.",
    bn: "মহান কাজ করার একমাত্র উপায় হলো যা করো তাকে ভালোবাসা।"
  },
  {
    en: "Success is not final, failure is not fatal: it is the courage to continue that counts.",
    bn: "সফলতা চূড়ান্ত নয়, ব্যর্থতা মারাত্মক নয়: আসল কথা হলো চালিয়ে যাওয়ার সাহস।"
  },
  {
    en: "Believe you can and you're halfway there.",
    bn: "বিশ্বাস করো যে তুমি পারবে, তাহলে তুমি অর্ধেক পথ পেরিয়েছ।"
  },
  {
    en: "Do something today that your future self will thank you for.",
    bn: "আজ এমন কিছু করো যার জন্য তোমার ভবিষ্যৎ নিজে তোমাকে ধন্যবাদ জানাবে।"
  },
  {
    en: "It's not whether you get knocked down, it's whether you get up.",
    bn: "তুমি পড়ে গেলে কিনা সেটা গুরুত্বপূর্ণ নয়, গুরুত্বপূর্ণ হলো তুমি আবার উঠে দাঁড়াও কিনা।"
  },
  {
    en: "You are never too old to set another goal or to dream a new dream.",
    bn: "নতুন লক্ষ্য স্থির করতে বা নতুন স্বপ্ন দেখতে তুমি কখনোই বেশি বয়স্ক নও।"
  },
  {
    en: "The future depends on what you do today.",
    bn: "ভবিষ্যৎ নির্ভর করে আজ তুমি কী করো তার ওপর।"
  },
  {
    en: "Don't let yesterday take up too much of today.",
    bn: "গতকালকে আজকের অনেকটা জায়গা দখল করতে দিও না।"
  },
  {
    en: "You don't have to be great to start, but you have to start to be great.",
    bn: "শুরু করতে হলে মহান হতে হবে না, কিন্তু মহান হতে হলে শুরু করতে হবে।"
  },
  {
    en: "The best time to plant a tree was 20 years ago. The second best time is now.",
    bn: "গাছ লাগানোর সবচেয়ে ভালো সময় ছিল ২০ বছর আগে। দ্বিতীয় ভালো সময় হলো এখন।"
  },
  {
    en: "Your positive action combined with positive thinking results in success.",
    bn: "তোমার ইতিবাচক কাজ ও ইতিবাচক চিন্তা একসঙ্গে সফলতা আনে।"
  },
  {
    en: "Success is the sum of small efforts, repeated day in and day out.",
    bn: "সফলতা হলো ছোট ছোট প্রচেষ্টার সমষ্টি, যা প্রতিদিন পুনরাবৃত্তি করা হয়।"
  },
  {
    en: "The journey of a thousand miles begins with one step.",
    bn: "হাজার মাইলের যাত্রা শুরু হয় এক পদক্ষেপ দিয়ে।"
  },
  {
    en: "What you get by achieving your goals is not as important as what you become by achieving your goals.",
    bn: "লক্ষ্য অর্জন করে তুমি যা পাও তা নয়, বরং লক্ষ্য অর্জন করে তুমি যা হয়ে ওঠো সেটাই গুরুত্বপূর্ণ।"
  },
  {
    en: "If you are working on something that you really care about, you don't have to be pushed.",
    bn: "তুমি যদি সত্যিই কোনোকিছু নিয়ে কাজ করো যা তুমি খুব যত্ন করো, তাহলে তোমাকে ঠেলে দেওয়ার প্রয়োজন হয় না।"
  },
  {
    en: "The only place where success comes before work is in the dictionary.",
    bn: "শুধু অভিধানেই সাফল্য কাজের আগে আসে।"
  },
  {
    en: "Quality is not an act, it is a habit.",
    bn: "গুণ কোনো কাজ নয়, এটি অভ্যাস।"
  },
];

// ---------- Main Component ----------
const DailyRoutine = () => {
  const [today, setToday] = useState(getLocalDate);
  const [completed, setCompleted] = useState({});
  const [history, setHistory] = useState([]);
  const [showHistory, setShowHistory] = useState(false);
  const [showPerformance, setShowPerformance] = useState(false);
  const [selectedSection, setSelectedSection] = useState(() => {
    const saved = localStorage.getItem("dailyRoutine_section");
    return saved && (staticRoutineData.some(s => s.id === saved) || saved === "exercises")
      ? saved
      : staticRoutineData[0].id;
  });
  const [viewMode, setViewMode] = useState(() => {
    const saved = localStorage.getItem("dailyRoutine_viewMode");
    return saved === "grid" ? "grid" : "column";
  });
  const [expandedHistoryDates, setExpandedHistoryDates] = useState(new Set());
  const [quoteIndex, setQuoteIndex] = useState(() => Math.floor(Math.random() * quotes.length));

  // ---------- Custom Tasks ----------
  const [customTasks, setCustomTasks] = useState(() => {
    const saved = localStorage.getItem("dailyRoutine_customTasks");
    return saved ? JSON.parse(saved) : [];
  });

  // Save custom tasks to localStorage
  useEffect(() => {
    localStorage.setItem("dailyRoutine_customTasks", JSON.stringify(customTasks));
  }, [customTasks]);

  // ---------- All valid task IDs (static + custom) ----------
  const allTaskIds = useMemo(() => {
    const staticIds = staticRoutineData.flatMap(s => s.items.map(i => i.id));
    const customIds = customTasks.map(t => t.id);
    return new Set([...staticIds, ...customIds]);
  }, [customTasks]);

  // Filter completed object (remove invalid IDs)
  const filterCompleted = useCallback((comp) => {
    if (!comp || typeof comp !== 'object') return {};
    const filtered = {};
    Object.entries(comp).forEach(([id, value]) => {
      if (allTaskIds.has(id) && value === true) {
        filtered[id] = true;
      }
    });
    return filtered;
  }, [allTaskIds]);

  // ---------- Routine data loading (with custom tasks) ----------
  useEffect(() => {
    const storedData = loadStoredData(today, customTasks);

    if (storedData.date === today) {
      setCompleted(filterCompleted(storedData.completed));
      setHistory(storedData.history || []);
    } else {
      const previousCompleted = filterCompleted(storedData.completed);
      const previousDate = storedData.date;

      let newHistory = [...(storedData.history || [])];
      const existingIndex = newHistory.findIndex(e => e.date === previousDate);
      if (existingIndex !== -1) {
        newHistory[existingIndex].completed = { ...newHistory[existingIndex].completed, ...previousCompleted };
      } else if (Object.keys(previousCompleted).length > 0) {
        newHistory.push({ date: previousDate, completed: previousCompleted });
      }

      // Filter and validate each history entry
      newHistory = newHistory
        .map(entry => ({
          date: entry.date,
          completed: filterCompleted(entry.completed),
        }))
        .filter(entry => Object.keys(entry.completed).length > 0)
        .reduce((acc, entry) => {
          const idx = acc.findIndex(e => e.date === entry.date);
          if (idx !== -1) {
            acc[idx].completed = { ...acc[idx].completed, ...entry.completed };
          } else {
            acc.push(entry);
          }
          return acc;
        }, [])
        .sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0))
        .slice(-30);

      setHistory(newHistory);
      setCompleted({});
    }
  }, [today, customTasks, filterCompleted]);

  // Save routine data to localStorage
  useEffect(() => {
    try {
      const filteredCompleted = filterCompleted(completed);
      const filteredHistory = history.map(entry => ({
        date: entry.date,
        completed: filterCompleted(entry.completed),
      })).filter(entry => Object.keys(entry.completed).length > 0);

      const dataToStore = { date: today, completed: filteredCompleted, history: filteredHistory };
      localStorage.setItem("dailyRoutine", JSON.stringify(dataToStore));
    } catch (e) {
      console.warn("Error saving routine data", e);
    }
  }, [completed, history, today, filterCompleted]);

  // Save section & view mode preferences
  useEffect(() => {
    localStorage.setItem("dailyRoutine_section", selectedSection);
  }, [selectedSection]);
  useEffect(() => {
    localStorage.setItem("dailyRoutine_viewMode", viewMode);
  }, [viewMode]);

  // Date change check every minute (only when tab active)
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        const newDate = getLocalDate();
        if (newDate !== today) setToday(newDate);
      }
    };
    const interval = setInterval(() => {
      if (document.visibilityState === "visible") {
        const newDate = getLocalDate();
        if (newDate !== today) setToday(newDate);
      }
    }, 60000);
    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [today]);

  // Multi-tab sync
  useEffect(() => {
    const handleStorageChange = (e) => {
      if (e.key === "dailyRoutine") {
        const newData = loadStoredData(today, customTasks);
        if (newData.date === today) {
          setCompleted(filterCompleted(newData.completed));
          setHistory(newData.history || []);
        } else {
          setHistory(newData.history || []);
        }
      }
    };
    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, [today, customTasks, filterCompleted]);

  // ---------- Handlers for routine tasks ----------
  const toggleTask = useCallback((taskId) => {
    if (!allTaskIds.has(taskId)) return;
    setCompleted(prev => {
      const newCompleted = { ...prev };
      if (newCompleted[taskId]) {
        delete newCompleted[taskId];
      } else {
        newCompleted[taskId] = true;
      }
      return newCompleted;
    });
  }, [allTaskIds]);

  const resetToday = useCallback(() => {
    if (window.confirm("Uncheck all today's tasks?")) {
      setCompleted({});
    }
  }, []);

  const clearHistory = useCallback(() => {
    if (window.confirm("Delete entire history?")) {
      setHistory([]);
      setExpandedHistoryDates(new Set());
    }
  }, []);

  // ---------- Custom Tasks Management ----------
  const [addingTaskForSection, setAddingTaskForSection] = useState(null);
  const [newTaskTime, setNewTaskTime] = useState("");
  const [newTaskActivity, setNewTaskActivity] = useState("");

  const addCustomTask = useCallback((sectionId) => {
    if (!newTaskTime.trim() || !newTaskActivity.trim()) return;
    const newId = `custom_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    setCustomTasks(prev => [
      ...prev,
      {
        id: newId,
        sectionId,
        time: newTaskTime.trim(),
        activity: newTaskActivity.trim(),
      },
    ]);
    setNewTaskTime("");
    setNewTaskActivity("");
    setAddingTaskForSection(null);
  }, [newTaskTime, newTaskActivity]);

  const deleteCustomTask = useCallback((taskId) => {
    setCustomTasks(prev => prev.filter(t => t.id !== taskId));
    setCompleted(prev => {
      const newComp = { ...prev };
      delete newComp[taskId];
      return newComp;
    });
  }, []);

  // ---------- Exercises ----------
  const [exercises, setExercises] = useState(() => {
    const saved = localStorage.getItem("dailyRoutine_exercises");
    return saved ? JSON.parse(saved) : [
      { id: "ex1", name: "Stretching", duration: "5 min" },
      { id: "ex2", name: "Walking", duration: "10 min" },
      { id: "ex3", name: "Breathing exercise", duration: "5 min" },
      { id: "ex4", name: "Neck & Shoulder Rolls", duration: "3 min" },
      { id: "ex5", name: "Eye Exercises", duration: "2 min" },
      { id: "ex6", name: "Yoga", duration: "15 min" },
      { id: "ex7", name: "Light Cardio", duration: "10 min" },
    ];
  });
  const [exercisesCompleted, setExercisesCompleted] = useState({});
  const [isAddingExercise, setIsAddingExercise] = useState(false);
  const [newExerciseName, setNewExerciseName] = useState("");
  const [newExerciseDuration, setNewExerciseDuration] = useState("");

  // Save exercises list to localStorage
  useEffect(() => {
    localStorage.setItem("dailyRoutine_exercises", JSON.stringify(exercises));
  }, [exercises]);

  // Load exercises completion for today
  useEffect(() => {
    const savedExercisesCompleted = localStorage.getItem("dailyRoutine_exercisesCompleted");
    const savedDate = localStorage.getItem("dailyRoutine_exercisesDate");
    if (savedDate === today && savedExercisesCompleted) {
      setExercisesCompleted(JSON.parse(savedExercisesCompleted));
    } else {
      setExercisesCompleted({});
    }
  }, [today]);

  // Save exercises completion for today
  useEffect(() => {
    localStorage.setItem("dailyRoutine_exercisesCompleted", JSON.stringify(exercisesCompleted));
    localStorage.setItem("dailyRoutine_exercisesDate", today);
  }, [exercisesCompleted, today]);

  const toggleExercise = useCallback((exerciseId) => {
    setExercisesCompleted(prev => ({
      ...prev,
      [exerciseId]: !prev[exerciseId],
    }));
  }, []);

  const addExercise = useCallback(() => {
    if (!newExerciseName.trim()) return;
    const newId = `ex_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    setExercises(prev => [
      ...prev,
      { id: newId, name: newExerciseName.trim(), duration: newExerciseDuration.trim() || "—" }
    ]);
    setNewExerciseName("");
    setNewExerciseDuration("");
    setIsAddingExercise(false);
  }, [newExerciseName, newExerciseDuration]);

  const deleteExercise = useCallback((exerciseId) => {
    setExercises(prev => prev.filter(ex => ex.id !== exerciseId));
    setExercisesCompleted(prev => {
      const newComp = { ...prev };
      delete newComp[exerciseId];
      return newComp;
    });
  }, []);

  // ---------- Helper to get all tasks for a specific day (including custom) ----------
  const getAllTasksForDay = useCallback((completedObj) => {
    const staticTasks = staticRoutineData.flatMap(section =>
      section.items.map(item => ({
        ...item,
        done: !!completedObj[item.id],
        isCustom: false,
        sectionId: section.id,
      }))
    );
    const customTasksForDay = customTasks.map(task => ({
      ...task,
      done: !!completedObj[task.id],
      isCustom: true,
    }));
    return [...staticTasks, ...customTasksForDay];
  }, [customTasks]);

  // ---------- Tasks grouped by section for display ----------
  const tasksBySection = useMemo(() => {
    const sections = staticRoutineData.map(section => ({
      ...section,
      tasks: [
        ...section.items.map(item => ({
          ...item,
          completed: !!completed[item.id],
          isCustom: false,
        })),
        ...customTasks
          .filter(t => t.sectionId === section.id)
          .map(t => ({
            ...t,
            completed: !!completed[t.id],
            isCustom: true,
          })),
      ],
    }));
    return sections;
  }, [completed, customTasks]);

  const currentSection = tasksBySection.find(sec => sec.id === selectedSection);
  const totalTasks = useMemo(() => {
    const staticCount = staticRoutineData.reduce((acc, sec) => acc + sec.items.length, 0);
    return staticCount + customTasks.length;
  }, [customTasks.length]);
  const completedCount = useMemo(() => Object.keys(completed).length, [completed]);
  const progress = totalTasks ? (completedCount / totalTasks) * 100 : 0;

  // Performance data for last 7 days (using Map for O(1) lookup)
  const performanceData = useMemo(() => {
    const last7Dates = getLast7Days();
    const historyMap = new Map();
    history.forEach(entry => {
      historyMap.set(entry.date, Object.keys(entry.completed).length);
    });
    return last7Dates.map(date => {
      let count = 0;
      if (date === today) {
        count = completedCount;
      } else {
        count = historyMap.get(date) || 0;
      }
      const percent = (count / totalTasks) * 100;
      let rating = '';
      if (percent >= 80) rating = 'Excellent!';
      else if (percent >= 50) rating = 'Good';
      else if (percent > 0) rating = 'Keep trying';
      else rating = 'Start now';
      return { date, count, percent, rating };
    });
  }, [history, today, completedCount, totalTasks]);

  const todayRating = useMemo(() => {
    const percent = (completedCount / totalTasks) * 100;
    if (percent >= 80) return { text: 'Excellent!', color: 'text-green-600', bg: 'bg-green-100' };
    if (percent >= 50) return { text: 'Good', color: 'text-blue-600', bg: 'bg-blue-100' };
    if (percent > 0) return { text: 'Keep trying', color: 'text-yellow-600', bg: 'bg-yellow-100' };
    return { text: 'Start now', color: 'text-gray-600', bg: 'bg-gray-100' };
  }, [completedCount, totalTasks]);

  const toggleExpanded = useCallback((date) => {
    setExpandedHistoryDates(prev => {
      const newSet = new Set(prev);
      if (newSet.has(date)) newSet.delete(date);
      else newSet.add(date);
      return newSet;
    });
  }, []);

  const refreshQuote = useCallback(() => {
    setQuoteIndex(Math.floor(Math.random() * quotes.length));
  }, []);

  const colorClasses = [
    'bg-blue-100', 'bg-green-100', 'bg-yellow-100', 'bg-pink-100',
    'bg-purple-100', 'bg-indigo-100', 'bg-red-100', 'bg-orange-100',
    'bg-teal-100', 'bg-cyan-100',
  ];

  return (
    <div className="max-w-4xl mx-auto p-6 bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl shadow-xl my-8">
      <h2 className="text-3xl md:text-4xl font-bold text-center mb-2 text-gray-800 border-b-4 border-teal-500 pb-4">
        📅 Daily Routine Tracker
      </h2>
      <p className="text-center text-gray-600 mb-4">
        Today's Date: <span className="font-semibold text-teal-700">{today}</span>
      </p>

      {/* Progress Bar + Today's Performance Badge */}
      <div className="mb-6">
        <div className="flex justify-between items-center text-sm text-gray-700 mb-1">
          <span>Today's Progress</span>
          <div className="flex items-center gap-2">
            <span>{completedCount}/{totalTasks} tasks completed</span>
            <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${todayRating.bg} ${todayRating.color}`}>
              {todayRating.text}
            </span>
          </div>
        </div>
        <div className="w-full bg-gray-300 rounded-full h-4">
          <div
            className="bg-teal-500 h-4 rounded-full transition-all duration-500"
            style={{ width: `${progress}%` }}
          ></div>
        </div>
      </div>

      {/* Motivational Quote Card (Bilingual) */}
      <div className="mb-6 p-5 bg-gradient-to-r from-indigo-50 to-purple-50 rounded-xl shadow-md border border-indigo-200">
        <div className="flex flex-col items-center text-center">
          <p className="text-lg italic text-gray-800">"{quotes[quoteIndex].en}"</p>
          <p className="text-md text-gray-600 mt-2">"{quotes[quoteIndex].bn}"</p>
          <button
            onClick={refreshQuote}
            className="mt-3 px-4 py-2 bg-indigo-500 hover:bg-indigo-600 text-white rounded-lg shadow transition text-sm"
          >
            🔄 New Quote
          </button>
        </div>
      </div>

      {/* Control Buttons */}
      <div className="flex flex-wrap gap-3 mb-6">
        <button
          onClick={resetToday}
          className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white rounded-lg shadow transition"
        >
          Reset Today
        </button>
        <button
          onClick={() => setShowHistory(!showHistory)}
          className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-lg shadow transition"
        >
          {showHistory ? "Hide History" : "View History"}
        </button>
        <button
          onClick={() => setShowPerformance(!showPerformance)}
          className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg shadow transition"
        >
          {showPerformance ? "Hide Performance" : "📊 7-Day Performance"}
        </button>
        {history.length > 0 && (
          <button
            onClick={clearHistory}
            className="px-4 py-2 bg-rose-500 hover:bg-rose-600 text-white rounded-lg shadow transition"
          >
            Clear History
          </button>
        )}
      </div>

      {/* History Panel */}
      {showHistory && (
        <div className="mb-8 p-4 bg-white rounded-xl shadow-inner border border-teal-200">
          <h3 className="text-xl font-semibold mb-3 text-teal-800">📜 Previous Days' Records</h3>
          {history.length === 0 ? (
            <p className="text-gray-500">No history yet.</p>
          ) : (
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {history.slice().reverse().map((entry) => {
                const allTasks = getAllTasksForDay(entry.completed);
                const completedCount = allTasks.filter(t => t.done).length;
                const isExpanded = expandedHistoryDates.has(entry.date);
                return (
                  <div key={entry.date} className="border-b border-gray-200 pb-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-gray-800">
                        <span className="font-medium">{entry.date}</span> – {completedCount}/{allTasks.length} tasks completed
                      </p>
                      <button
                        onClick={() => toggleExpanded(entry.date)}
                        className="px-3 py-1 text-sm bg-teal-100 text-teal-700 rounded hover:bg-teal-200 transition"
                      >
                        {isExpanded ? "Collapse" : "Details"}
                      </button>
                    </div>
                    {isExpanded && (
                      <div className="mt-2 ml-4 p-2 bg-teal-50 rounded max-h-60 overflow-y-auto">
                        {allTasks.map((task) => (
                          <div key={task.id} className="flex items-center gap-2 text-sm py-1 border-b border-teal-100 last:border-0">
                            <span className="text-base">{task.done ? "✅" : "⭕"}</span>
                            <span className="font-medium text-gray-600 w-24">{task.time}</span>
                            <span className={task.done ? "text-green-700 line-through" : "text-gray-700"}>
                              {task.activity}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Performance Chart */}
      {showPerformance && (
        <div className="mb-8 p-4 bg-white rounded-xl shadow-inner border border-purple-200">
          <h3 className="text-xl font-semibold mb-3 text-purple-800">📊 Last 7 Days Performance</h3>
          <div className="space-y-3">
            {performanceData.map((day) => (
              <div key={day.date} className="flex flex-col sm:flex-row sm:items-center gap-2">
                <div className="sm:w-28 text-sm font-medium text-gray-700">{day.date}</div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-6 bg-gray-200 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-purple-500 rounded-full"
                        style={{ width: `${day.percent}%` }}
                      ></div>
                    </div>
                    <span className="text-sm font-semibold text-gray-700 min-w-[4rem]">
                      {day.count}/{totalTasks}
                    </span>
                  </div>
                </div>
                <div className="sm:w-32 text-sm text-right font-medium text-purple-700">
                  {day.rating}
                </div>
              </div>
            ))}
          </div>
          <p className="text-xs text-gray-500 mt-3">Total tasks: {totalTasks}</p>
        </div>
      )}

      {/* Section Tabs (including Exercises) */}
      <div className="flex flex-wrap gap-2 mb-6 border-b-2 border-teal-200 pb-2">
        {staticRoutineData.map((section) => (
          <button
            key={section.id}
            onClick={() => setSelectedSection(section.id)}
            className={`px-4 py-2 rounded-t-lg text-lg font-medium transition ${
              selectedSection === section.id
                ? "bg-teal-600 text-white shadow"
                : "bg-white text-teal-700 hover:bg-teal-100"
            }`}
          >
            {section.icon} {section.name}
          </button>
        ))}
        <button
          onClick={() => setSelectedSection("exercises")}
          className={`px-4 py-2 rounded-t-lg text-lg font-medium transition ${
            selectedSection === "exercises"
              ? "bg-teal-600 text-white shadow"
              : "bg-white text-teal-700 hover:bg-teal-100"
          }`}
        >
          🏋️ Exercises
        </button>
      </div>

      {/* Grid/Column Toggle (only for routine sections) */}
      {selectedSection !== "exercises" && (
        <div className="flex justify-end mb-4">
          <button
            onClick={() => setViewMode(viewMode === "grid" ? "column" : "grid")}
            className="px-4 py-2 bg-teal-100 text-teal-700 rounded-lg hover:bg-teal-200 transition flex items-center gap-2"
          >
            {viewMode === "grid" ? (
              <>
                <span>📋</span> Column View
              </>
            ) : (
              <>
                <span>📱</span> Grid View
              </>
            )}
          </button>
        </div>
      )}

      {/* Content: Routine Tasks or Exercises */}
      {selectedSection === "exercises" ? (
        <div className="mb-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-2xl font-semibold text-teal-800">🏋️ Your Exercises</h3>
            <button
              onClick={() => setIsAddingExercise(true)}
              className="px-4 py-2 bg-teal-500 hover:bg-teal-600 text-white rounded-lg shadow transition"
            >
              + Add Exercise
            </button>
          </div>

          {/* Add Exercise Form – fixed text visibility */}
          {isAddingExercise && (
            <div className="mb-4 p-4 bg-white rounded-lg shadow border border-teal-200">
              <h4 className="text-lg font-medium mb-2 text-gray-800">New Exercise</h4>
              <div className="flex flex-col gap-3">
                <input
                  type="text"
                  placeholder="Exercise name (e.g., Stretching)"
                  value={newExerciseName}
                  onChange={(e) => setNewExerciseName(e.target.value)}
                  className="px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-teal-500 bg-white text-gray-900 placeholder-gray-500"
                />
                <input
                  type="text"
                  placeholder="Duration (e.g., 10 min) – optional"
                  value={newExerciseDuration}
                  onChange={(e) => setNewExerciseDuration(e.target.value)}
                  className="px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-teal-500 bg-white text-gray-900 placeholder-gray-500"
                />
                <div className="flex gap-2">
                  <button
                    onClick={addExercise}
                    className="px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded"
                  >
                    Save
                  </button>
                  <button
                    onClick={() => setIsAddingExercise(false)}
                    className="px-4 py-2 bg-gray-500 hover:bg-gray-600 text-white rounded"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Exercises List */}
          <div className="space-y-3">
            {exercises.length === 0 ? (
              <p className="text-gray-500 text-center py-8">No exercises added yet. Click "Add Exercise" to start.</p>
            ) : (
              exercises.map((exercise, index) => {
                const isCompleted = !!exercisesCompleted[exercise.id];
                const bgColor = isCompleted
                  ? 'bg-green-200 border-l-4 border-green-600'
                  : `${colorClasses[index % colorClasses.length]} border-l-4 border-teal-500 hover:opacity-90`;
                return (
                  <div
                    key={exercise.id}
                    className={`flex items-start sm:items-center gap-3 p-4 rounded-lg shadow-md transition ${bgColor}`}
                  >
                    <input
                      type="checkbox"
                      checked={isCompleted}
                      onChange={() => toggleExercise(exercise.id)}
                      className="mt-1 sm:mt-0 w-5 h-5 text-teal-600 rounded focus:ring-teal-500"
                    />
                    <div className="flex-1 flex flex-col sm:flex-row sm:items-center">
                      <div className="sm:w-1/3 font-medium text-gray-700 text-base mb-1 sm:mb-0">
                        {exercise.duration && exercise.duration !== "—" ? `⏱️ ${exercise.duration}` : "⏱️ —"}
                      </div>
                      <div className={`sm:w-2/3 text-gray-800 text-base ${isCompleted ? "line-through text-gray-500" : ""}`}>
                        {exercise.name}
                      </div>
                    </div>
                    <button
                      onClick={() => deleteExercise(exercise.id)}
                      className="text-red-500 hover:text-red-700 transition"
                      title="Delete exercise"
                    >
                      🗑️
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>
      ) : (
        /* Routine Tasks for selected section */
        currentSection && (
          <div>
            {/* Add Task button for this section */}
            <div className="flex justify-end mb-3">
              <button
                onClick={() => setAddingTaskForSection(currentSection.id)}
                className="px-4 py-2 bg-teal-500 hover:bg-teal-600 text-white rounded-lg shadow transition text-sm"
              >
                + Add Task to {currentSection.name}
              </button>
            </div>

            {/* Add Task Form */}
            {addingTaskForSection === currentSection.id && (
              <div className="mb-4 p-4 bg-white rounded-lg shadow border border-teal-200">
                <h4 className="text-lg font-medium mb-2 text-gray-800">New Task in {currentSection.name}</h4>
                <div className="flex flex-col gap-3">
                  <input
                    type="text"
                    placeholder="Time (e.g., 9:00 – 9:30)"
                    value={newTaskTime}
                    onChange={(e) => setNewTaskTime(e.target.value)}
                    className="px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-teal-500 bg-white text-gray-900 placeholder-gray-500"
                  />
                  <input
                    type="text"
                    placeholder="Activity (e.g., Study)"
                    value={newTaskActivity}
                    onChange={(e) => setNewTaskActivity(e.target.value)}
                    className="px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-teal-500 bg-white text-gray-900 placeholder-gray-500"
                  />
                  <div className="flex gap-2">
                    <button
                      onClick={() => addCustomTask(currentSection.id)}
                      className="px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded"
                    >
                      Save
                    </button>
                    <button
                      onClick={() => setAddingTaskForSection(null)}
                      className="px-4 py-2 bg-gray-500 hover:bg-gray-600 text-white rounded"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Task Cards */}
            <div
              className={`mb-6 ${
                viewMode === "grid"
                  ? "grid grid-cols-1 sm:grid-cols-2 gap-4"
                  : "space-y-3"
              }`}
            >
              {currentSection.tasks.map((task, index) => {
                const bgColor = task.completed
                  ? 'bg-green-200 border-l-4 border-green-600'
                  : `${colorClasses[index % colorClasses.length]} border-l-4 border-teal-500 hover:opacity-90`;
                return (
                  <div
                    key={task.id}
                    className={`flex items-start sm:items-center gap-3 p-4 rounded-lg shadow-md transition ${bgColor}`}
                  >
                    <input
                      type="checkbox"
                      checked={task.completed}
                      onChange={() => toggleTask(task.id)}
                      className="mt-1 sm:mt-0 w-5 h-5 text-teal-600 rounded focus:ring-teal-500"
                    />
                    <div className="flex-1 flex flex-col sm:flex-row sm:items-center">
                      <div className="sm:w-1/3 font-medium text-gray-700 text-base mb-1 sm:mb-0">
                        ⏰ {task.time}
                      </div>
                      <div
                        className={`sm:w-2/3 text-gray-800 text-base ${
                          task.completed ? "line-through text-gray-500" : ""
                        }`}
                      >
                        {task.activity}
                      </div>
                    </div>
                    {task.isCustom && (
                      <button
                        onClick={() => deleteCustomTask(task.id)}
                        className="text-red-500 hover:text-red-700 transition"
                        title="Delete custom task"
                      >
                        🗑️
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )
      )}

      <p className="text-center text-gray-600 mt-8 text-lg">
        🌟 Stay consistent and success will follow!
      </p>
    </div>
  );
};

export default DailyRoutine;