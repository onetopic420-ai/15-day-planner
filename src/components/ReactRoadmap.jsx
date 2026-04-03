import React, { useState, useEffect, useMemo } from 'react';

const TOTAL_PROJECTS = 15;
const DEFAULT_START_DATE = new Date(Date.UTC(2026, 2, 26)); // March 26, 2026

function formatUTCDate(date) {
  return date.toLocaleDateString('en-GB', { timeZone: 'UTC', day: 'numeric', month: 'short', year: 'numeric' });
}

// 15 Core React Projects (unchanged)
const reactProjectsData = [
  { day: 1, project: "Hello World", description: "Create your first React component that displays 'Hello, React!'", icon: "🌍", userActions: "Write a functional component, render it in App.", reactConcepts: "Functional components, JSX, rendering." },
  { day: 2, project: "Counter with useState", description: "A simple counter with increment, decrement, and reset buttons.", icon: "🔢", userActions: "Click buttons → number updates.", reactConcepts: "useState, event handlers, state updates." },
  { day: 3, project: "Todo List", description: "Add, delete, and mark tasks as complete.", icon: "✅", userActions: "Type task, Add → list updates; click to toggle complete.", reactConcepts: "useState, array methods, list rendering, conditional styling." },
  { day: 4, project: "Temperature Converter", description: "Convert Celsius to Fahrenheit and vice versa in real-time.", icon: "🌡️", userActions: "Type in either input → the other updates automatically.", reactConcepts: "Controlled components, derived state, event handling." },
  { day: 5, project: "Random Quote Machine", description: "Fetch and display a random quote from an API.", icon: "💬", userActions: "Click 'New Quote' → new quote appears.", reactConcepts: "useEffect, fetch API, async/await, loading states." },
  { day: 6, project: "Markdown Previewer", description: "Type Markdown in a textarea and see live HTML preview.", icon: "📝", userActions: "Write Markdown → preview updates instantly.", reactConcepts: "useState, third-party libraries (marked), controlled input, sanitization." },
  { day: 7, project: "Calculator", description: "Perform basic arithmetic operations.", icon: "🧮", userActions: "Click buttons → expression updates and result shown.", reactConcepts: "useState, eval (or safe evaluation), handling edge cases." },
  { day: 8, project: "Stopwatch", description: "Start, stop, and reset a stopwatch with milliseconds.", icon: "⏱️", userActions: "Click Start, Stop, Reset → timer reacts.", reactConcepts: "useEffect, setInterval/clearInterval, cleanup functions." },
  { day: 9, project: "Pomodoro Timer", description: "Work/break timer with sessions.", icon: "🍅", userActions: "Set work/break durations, start/pause/reset.", reactConcepts: "useState, useEffect, timers, custom hooks." },
  { day: 10, project: "Recipe App", description: "Search for recipes using a public API (e.g., TheMealDB).", icon: "🍳", userActions: "Enter ingredient, click search → list of recipes.", reactConcepts: "fetch, useEffect, conditional rendering, loading state, search input." },
  { day: 11, project: "Expense Tracker", description: "Add income/expense entries, see total balance.", icon: "💰", userActions: "Fill form, Add → list updates, total recalculated.", reactConcepts: "useState, forms, list management, derived totals." },
  { day: 12, project: "Movie Search", description: "Search movies using OMDB API, display poster and details.", icon: "🎬", userActions: "Type movie name, click search → results appear.", reactConcepts: "async fetch, error handling, loading indicators, props." },
  { day: 13, project: "Weather App", description: "Get current weather for a city from OpenWeatherMap API.", icon: "🌤️", userActions: "Enter city, click 'Get Weather' → weather data displayed.", reactConcepts: "API keys, environment variables, useEffect with dependencies, conditional rendering." },
  { day: 14, project: "Notes App", description: "Create, edit, delete notes; persist in localStorage.", icon: "📓", userActions: "Add new note, edit, delete; all notes survive reload.", reactConcepts: "useState, useEffect, localStorage, CRUD operations." },
  { day: 15, project: "E-commerce Cart", description: "Product listing with add to cart, adjust quantities, view total.", icon: "🛒", userActions: "Browse products, add to cart, change quantities, remove items.", reactConcepts: "Context API, reducer (optional), lifting state up, derived totals." }
];

// Mega Projects (unlocked after all core projects completed)
const megaProjectsData = [
  {
    id: 1,
    project: "Full-Stack Blog with Comments",
    description: "Build a multi-page blog using React Router, fetch posts from a mock API, and allow comments.",
    icon: "📝",
    userActions: "Create pages for posts, comment form with validation, filter by category.",
    reactConcepts: "React Router, custom hooks, controlled forms, useEffect, API integration.",
    timeEstimate: "4-6 hours"
  },
  {
    id: 2,
    project: "Professional Portfolio",
    description: "Create a personal portfolio website showcasing all your React projects.",
    icon: "🌟",
    userActions: "Design responsive layout, add project cards, implement dark mode, deploy to Netlify/Vercel.",
    reactConcepts: "React Router, responsive design, CSS modules/styled-components, deployment.",
    timeEstimate: "3-5 hours"
  },
  {
    id: 3,
    project: "E-Commerce Store with Redux",
    description: "Build a full e-commerce store using Redux for state management, with cart, checkout, and fake payment.",
    icon: "🛍️",
    userActions: "Browse products, add to cart, update quantities, checkout with form.",
    reactConcepts: "Redux Toolkit, async thunks, local storage persistence, form handling.",
    timeEstimate: "6-8 hours"
  }
];

// Advanced Projects (unlocked after all core projects completed)
const advancedProjectsData = [
  {
    id: 1,
    project: "Blog Platform with React Router & TypeScript",
    description: "A complete blog platform with multi-page routing, TypeScript, and API integration.",
    icon: "📝",
    userActions: "Create posts list, single post view, category filter using React Router and TypeScript.",
    reactConcepts: "React Router, TypeScript, custom hooks, API integration.",
    timeEstimate: "5-6 hours"
  },
  {
    id: 2,
    project: "E-commerce Store with Redux Toolkit & Performance Optimization",
    description: "E-commerce app with Redux Toolkit, useMemo, useCallback, and lazy loading.",
    icon: "🛍️",
    userActions: "Product listing, cart, checkout; optimize rendering with memoization and lazy loading.",
    reactConcepts: "Redux Toolkit, useMemo, useCallback, React.lazy, Suspense.",
    timeEstimate: "6-8 hours"
  },
  {
    id: 3,
    project: "Testing Suite for Todo App",
    description: "Write comprehensive tests for a Todo app using Jest and React Testing Library.",
    icon: "🧪",
    userActions: "Write unit tests, component tests, and integration tests for a Todo application.",
    reactConcepts: "Jest, React Testing Library, mock functions, test coverage.",
    timeEstimate: "4-5 hours"
  },
  {
    id: 4,
    project: "Next.js Portfolio with SSR & File-Based Routing",
    description: "Build a personal portfolio using Next.js with server-side rendering and static generation.",
    icon: "🌐",
    userActions: "Create pages with file-based routing, use getStaticProps/getServerSideProps, deploy to Vercel.",
    reactConcepts: "Next.js, SSR, SSG, file-based routing, image optimization.",
    timeEstimate: "4-6 hours"
  },
  {
    id: 5,
    project: "Full-Stack App with TypeScript & Context API",
    description: "Build a full-stack application with user authentication and dashboard using TypeScript and Context API.",
    icon: "🔐",
    userActions: "Implement login, dashboard, mock backend, use TypeScript for type safety.",
    reactConcepts: "TypeScript, Context API, custom hooks, form validation, mock API.",
    timeEstimate: "5-7 hours"
  }
];

// Color schemes for each day (repeated for 15 days + one extra for mega and advanced)
const colorSchemes = [
  { bg: "bg-gradient-to-br from-indigo-100 to-blue-100 dark:from-indigo-900/40 dark:to-blue-900/40", border: "border-indigo-300 dark:border-indigo-700", heading: "text-indigo-800 dark:text-indigo-200", accent: "text-indigo-600 dark:text-indigo-400" },
  { bg: "bg-gradient-to-br from-emerald-100 to-teal-100 dark:from-emerald-900/40 dark:to-teal-900/40", border: "border-emerald-300 dark:border-emerald-700", heading: "text-emerald-800 dark:text-emerald-200", accent: "text-emerald-600 dark:text-emerald-400" },
  { bg: "bg-gradient-to-br from-rose-100 to-pink-100 dark:from-rose-900/40 dark:to-pink-900/40", border: "border-rose-300 dark:border-rose-700", heading: "text-rose-800 dark:text-rose-200", accent: "text-rose-600 dark:text-rose-400" },
  { bg: "bg-gradient-to-br from-amber-100 to-yellow-100 dark:from-amber-900/40 dark:to-yellow-900/40", border: "border-amber-300 dark:border-amber-700", heading: "text-amber-800 dark:text-amber-200", accent: "text-amber-600 dark:text-amber-400" },
  { bg: "bg-gradient-to-br from-cyan-100 to-sky-100 dark:from-cyan-900/40 dark:to-sky-900/40", border: "border-cyan-300 dark:border-cyan-700", heading: "text-cyan-800 dark:text-cyan-200", accent: "text-cyan-600 dark:text-cyan-400" },
  { bg: "bg-gradient-to-br from-fuchsia-100 to-purple-100 dark:from-fuchsia-900/40 dark:to-purple-900/40", border: "border-fuchsia-300 dark:border-fuchsia-700", heading: "text-fuchsia-800 dark:text-fuchsia-200", accent: "text-fuchsia-600 dark:text-fuchsia-400" },
  { bg: "bg-gradient-to-br from-lime-100 to-green-100 dark:from-lime-900/40 dark:to-green-900/40", border: "border-lime-300 dark:border-lime-700", heading: "text-lime-800 dark:text-lime-200", accent: "text-lime-600 dark:text-lime-400" },
  { bg: "bg-gradient-to-br from-orange-100 to-red-100 dark:from-orange-900/40 dark:to-red-900/40", border: "border-orange-300 dark:border-orange-700", heading: "text-orange-800 dark:text-orange-200", accent: "text-orange-600 dark:text-orange-400" },
  { bg: "bg-gradient-to-br from-violet-100 to-indigo-100 dark:from-violet-900/40 dark:to-indigo-900/40", border: "border-violet-300 dark:border-violet-700", heading: "text-violet-800 dark:text-violet-200", accent: "text-violet-600 dark:text-violet-400" },
  { bg: "bg-gradient-to-br from-teal-100 to-cyan-100 dark:from-teal-900/40 dark:to-cyan-900/40", border: "border-teal-300 dark:border-teal-700", heading: "text-teal-800 dark:text-teal-200", accent: "text-teal-600 dark:text-teal-400" },
  { bg: "bg-gradient-to-br from-slate-100 to-gray-100 dark:from-slate-900/40 dark:to-gray-900/40", border: "border-slate-300 dark:border-slate-700", heading: "text-slate-800 dark:text-slate-200", accent: "text-slate-600 dark:text-slate-400" },
  { bg: "bg-gradient-to-br from-pink-100 to-rose-100 dark:from-pink-900/40 dark:to-rose-900/40", border: "border-pink-300 dark:border-pink-700", heading: "text-pink-800 dark:text-pink-200", accent: "text-pink-600 dark:text-pink-400" },
  { bg: "bg-gradient-to-br from-blue-100 to-indigo-100 dark:from-blue-900/40 dark:to-indigo-900/40", border: "border-blue-300 dark:border-blue-700", heading: "text-blue-800 dark:text-blue-200", accent: "text-blue-600 dark:text-blue-400" },
  { bg: "bg-gradient-to-br from-green-100 to-emerald-100 dark:from-green-900/40 dark:to-emerald-900/40", border: "border-green-300 dark:border-green-700", heading: "text-green-800 dark:text-green-200", accent: "text-green-600 dark:text-green-400" },
  { bg: "bg-gradient-to-br from-yellow-100 to-amber-100 dark:from-yellow-900/40 dark:to-amber-900/40", border: "border-yellow-300 dark:border-yellow-700", heading: "text-yellow-800 dark:text-yellow-200", accent: "text-yellow-600 dark:text-yellow-400" },
  // Mega projects color scheme (special)
  { bg: "bg-gradient-to-br from-violet-200 to-fuchsia-200 dark:from-violet-800/40 dark:to-fuchsia-800/40", border: "border-violet-400 dark:border-violet-500", heading: "text-violet-800 dark:text-violet-200", accent: "text-violet-600 dark:text-violet-400" },
  // Advanced projects color scheme (another special)
  { bg: "bg-gradient-to-br from-purple-200 to-pink-200 dark:from-purple-800/40 dark:to-pink-800/40", border: "border-purple-400 dark:border-purple-500", heading: "text-purple-800 dark:text-purple-200", accent: "text-purple-600 dark:text-purple-400" }
];

// Generate SVG preview
function getProjectPreview(icon, dayIndex) {
  const bgColors = [
    "4F46E5","10B981","F43F5E","F59E0B","06B6D4","C026D3","84CC16","EA580C",
    "8B5CF6","14B8A6","475569","EC4899","3B82F6","22C55E","EAB308","A855F7","EC4899"
  ];
  const bgColor = bgColors[dayIndex % bgColors.length];
  const svgString = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 60" width="80" height="60">
      <rect width="80" height="60" fill="#${bgColor}" rx="8" />
      <text x="40" y="34" text-anchor="middle" dominant-baseline="middle" font-size="28" fill="white">${icon}</text>
    </svg>
  `;
  return `data:image/svg+xml,${encodeURIComponent(svgString)}`;
}

// Custom hook for localStorage
function useLocalStorage(key, initialValue) {
  const [storedValue, setStoredValue] = useState(() => {
    try {
      const item = localStorage.getItem(key);
      if (item) {
        const parsed = JSON.parse(item);
        if (Array.isArray(parsed) && parsed.length === initialValue.length) return parsed;
        return parsed;
      }
      return initialValue;
    } catch { return initialValue; }
  });
  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(storedValue));
  }, [key, storedValue]);
  return [storedValue, setStoredValue];
}

// Progress bar component
function ProgressBar({ completed, total }) {
  const percent = total === 0 ? 0 : Math.round((completed / total) * 100);
  return (
    <div className="w-full bg-gray-200/70 dark:bg-gray-700/70 rounded-full h-2.5 overflow-hidden shadow-inner">
      <div className="h-2.5 rounded-full bg-gradient-to-r from-emerald-500 to-teal-400 shadow-sm" style={{ width: `${percent}%` }}></div>
    </div>
  );
}

// Card component (enhanced with isOffDay)
function Card({ children, completed, day, dateStr, colorScheme, previewUrl, isToday, isMega = false, isAdvanced = false, isOffDay = false }) {
  return (
    <div className={`group rounded-2xl p-5 backdrop-blur-sm transition-all duration-300 border ${colorScheme.border} ${colorScheme.bg} shadow-md hover:shadow-xl`}>
      <div className="flex justify-between items-start gap-3">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-3 flex-wrap">
            <span className="text-xs font-mono font-semibold bg-white/80 dark:bg-gray-800/80 text-gray-700 dark:text-gray-300 px-3 py-1 rounded-full border border-gray-200/60 dark:border-gray-600/60">
              {isAdvanced ? "🏆 Advanced Project" : (isMega ? "🚀 Mega Project" : `📅 Day ${day}`)}
            </span>
            {!isMega && !isAdvanced && (
              <span className="text-xs font-mono bg-white/60 dark:bg-gray-800/60 text-gray-600 dark:text-gray-400 px-3 py-1 rounded-full border border-gray-200/60 dark:border-gray-600/60">
                📅 {dateStr}
                {isToday && <span className="ml-1 text-emerald-500 font-bold">(Today)</span>}
                {isOffDay && <span className="ml-1 text-amber-500 font-bold">⛔ Off Day</span>}
              </span>
            )}
            {completed && (
              <span className="text-xs bg-emerald-100 dark:bg-emerald-900/50 text-emerald-700 dark:text-emerald-300 px-2.5 py-1 rounded-full font-medium flex items-center gap-1">
                ✅ Mastered
              </span>
            )}
          </div>
          {children}
        </div>
        {previewUrl && (
          <div className="flex-shrink-0">
            <img src={previewUrl} alt="Project preview" className="w-16 h-12 rounded-md shadow-sm object-cover" />
          </div>
        )}
      </div>
    </div>
  );
}

// Main component
export default function ReactRoadmap() {
  // Core state
  const [progress, setProgress] = useLocalStorage('react_roadmap_progress', new Array(TOTAL_PROJECTS).fill(false));
  const [notes, setNotes] = useLocalStorage('react_roadmap_notes', new Array(TOTAL_PROJECTS).fill(""));
  const [editNoteIndex, setEditNoteIndex] = useState(null);
  const [editingNoteText, setEditingNoteText] = useState("");
  const [expandedDetails, setExpandedDetails] = useState({});

  // Mega projects state
  const [megaProgress, setMegaProgress] = useLocalStorage('react_roadmap_mega', new Array(megaProjectsData.length).fill(false));
  const [megaNotes, setMegaNotes] = useLocalStorage('react_roadmap_mega_notes', new Array(megaProjectsData.length).fill(""));
  const [editMegaNoteIndex, setEditMegaNoteIndex] = useState(null);
  const [editingMegaNoteText, setEditingMegaNoteText] = useState("");

  // Advanced projects state
  const [advancedProgress, setAdvancedProgress] = useLocalStorage('react_roadmap_advanced', new Array(advancedProjectsData.length).fill(false));
  const [advancedNotes, setAdvancedNotes] = useLocalStorage('react_roadmap_advanced_notes', new Array(advancedProjectsData.length).fill(""));
  const [editAdvancedNoteIndex, setEditAdvancedNoteIndex] = useState(null);
  const [editingAdvancedNoteText, setEditingAdvancedNoteText] = useState("");

  // Dynamic scheduling state
  const [startDate, setStartDate] = useLocalStorage('react_roadmap_start_date', DEFAULT_START_DATE.getTime());
  const [skippedDays, setSkippedDays] = useLocalStorage('react_roadmap_skipped', new Array(TOTAL_PROJECTS).fill(false));

  // Auto-save indicator
  const [saving, setSaving] = useState(false);

  // Computed counts
  const completedCount = progress.filter(Boolean).length;
  const allCoreCompleted = completedCount === TOTAL_PROJECTS;

  // Dynamic project dates based on startDate and skipped days
  const projectDates = useMemo(() => {
    const dates = [];
    const start = new Date(startDate);
    for (let i = 0; i < TOTAL_PROJECTS; i++) {
      let offset = i;
      for (let j = 0; j < i; j++) {
        if (skippedDays[j]) offset++;
      }
      const date = new Date(start);
      date.setUTCDate(date.getUTCDate() + offset);
      dates.push(date);
    }
    return dates;
  }, [startDate, skippedDays]);

  // Toggle core project completion
  const toggleDay = (index) => {
    const updated = [...progress];
    updated[index] = !updated[index];
    setProgress(updated);
  };

  // Toggle off/practice day
  const toggleSkipDay = (index) => {
    const updated = [...skippedDays];
    updated[index] = !updated[index];
    setSkippedDays(updated);
    setSaving(true);
    setTimeout(() => setSaving(false), 500);
  };

  // Reset all progress (including schedule)
  const resetProgress = () => {
    if (window.confirm("Reset all React project progress? This will also reset schedule, mega and advanced projects progress.")) {
      setProgress(new Array(TOTAL_PROJECTS).fill(false));
      setMegaProgress(new Array(megaProjectsData.length).fill(false));
      setAdvancedProgress(new Array(advancedProjectsData.length).fill(false));
      setMegaNotes(new Array(megaProjectsData.length).fill(""));
      setAdvancedNotes(new Array(advancedProjectsData.length).fill(""));
      setSkippedDays(new Array(TOTAL_PROJECTS).fill(false));
      setStartDate(DEFAULT_START_DATE.getTime());
    }
  };

  // Reset only skipped days
  const resetSkippedDays = () => {
    if (window.confirm("Reset all off/practice days? This will restore the original schedule.")) {
      setSkippedDays(new Array(TOTAL_PROJECTS).fill(false));
    }
  };

  // Export data (includes schedule)
  const exportData = () => {
    const data = {
      progress,
      notes,
      megaProgress,
      megaNotes,
      advancedProgress,
      advancedNotes,
      startDate,
      skippedDays,
      version: 2,
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `react_roadmap_backup_${new Date().toISOString().slice(0,10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Import data (includes schedule)
  const importData = (event) => {
    const file = event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target.result);
        if (data.progress && data.progress.length === TOTAL_PROJECTS) setProgress(data.progress);
        if (data.notes && data.notes.length === TOTAL_PROJECTS) setNotes(data.notes);
        if (data.megaProgress && data.megaProgress.length === megaProjectsData.length) setMegaProgress(data.megaProgress);
        if (data.megaNotes && data.megaNotes.length === megaProjectsData.length) setMegaNotes(data.megaNotes);
        if (data.advancedProgress && data.advancedProgress.length === advancedProjectsData.length) setAdvancedProgress(data.advancedProgress);
        if (data.advancedNotes && data.advancedNotes.length === advancedProjectsData.length) setAdvancedNotes(data.advancedNotes);
        if (data.startDate !== undefined) setStartDate(data.startDate);
        if (data.skippedDays && data.skippedDays.length === TOTAL_PROJECTS) setSkippedDays(data.skippedDays);
        alert('Import successful!');
      } catch (err) {
        alert('Invalid file format');
      }
    };
    reader.readAsText(file);
    event.target.value = '';
  };

  // Note handlers (unchanged)
  const startEditNote = (index, currentNote) => {
    setEditNoteIndex(index);
    setEditingNoteText(currentNote);
  };

  const cancelEditNote = () => {
    setEditNoteIndex(null);
    setEditingNoteText("");
  };

  const saveNote = (index) => {
    const updatedNotes = [...notes];
    updatedNotes[index] = editingNoteText;
    setNotes(updatedNotes);
    setEditNoteIndex(null);
    setEditingNoteText("");
    setSaving(true);
    setTimeout(() => setSaving(false), 1000);
  };

  const toggleDetails = (index, type = 'core', id = null) => {
    let key = '';
    if (type === 'core') key = index;
    else if (type === 'mega') key = `mega_${id}`;
    else if (type === 'advanced') key = `advanced_${id}`;
    setExpandedDetails(prev => ({ ...prev, [key]: !prev[key] }));
  };

  // Mega handlers
  const toggleMega = (idx) => {
    const updated = [...megaProgress];
    updated[idx] = !updated[idx];
    setMegaProgress(updated);
  };

  const startEditMegaNote = (idx, currentNote) => {
    setEditMegaNoteIndex(idx);
    setEditingMegaNoteText(currentNote);
  };

  const cancelEditMegaNote = () => {
    setEditMegaNoteIndex(null);
    setEditingMegaNoteText("");
  };

  const saveMegaNote = (idx) => {
    const updated = [...megaNotes];
    updated[idx] = editingMegaNoteText;
    setMegaNotes(updated);
    setEditMegaNoteIndex(null);
    setEditingMegaNoteText("");
    setSaving(true);
    setTimeout(() => setSaving(false), 1000);
  };

  // Advanced handlers
  const toggleAdvanced = (idx) => {
    const updated = [...advancedProgress];
    updated[idx] = !updated[idx];
    setAdvancedProgress(updated);
  };

  const startEditAdvancedNote = (idx, currentNote) => {
    setEditAdvancedNoteIndex(idx);
    setEditingAdvancedNoteText(currentNote);
  };

  const cancelEditAdvancedNote = () => {
    setEditAdvancedNoteIndex(null);
    setEditingAdvancedNoteText("");
  };

  const saveAdvancedNote = (idx) => {
    const updated = [...advancedNotes];
    updated[idx] = editingAdvancedNoteText;
    setAdvancedNotes(updated);
    setEditAdvancedNoteIndex(null);
    setEditingAdvancedNoteText("");
    setSaving(true);
    setTimeout(() => setSaving(false), 1000);
  };

  // Preview URLs
  const previewUrls = useMemo(() => reactProjectsData.map((item, idx) => getProjectPreview(item.icon, idx)), []);
  const megaPreviewUrls = useMemo(() => megaProjectsData.map((item, idx) => getProjectPreview(item.icon, colorSchemes.length + idx)), []);
  const advancedPreviewUrls = useMemo(() => advancedProjectsData.map((item, idx) => getProjectPreview(item.icon, colorSchemes.length + megaProjectsData.length + idx)), []);

  const todayUTC = new Date();
  todayUTC.setUTCHours(0, 0, 0, 0);
  const todayStrUTC = formatUTCDate(todayUTC);
  const startDateObj = new Date(startDate);
  const endDateObj = projectDates[TOTAL_PROJECTS - 1] || startDateObj;
  const startDateStr = formatUTCDate(startDateObj);
  const endDateStr = formatUTCDate(endDateObj);

  return (
    <div className="w-full max-w-7xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex flex-wrap justify-between items-end mb-8 gap-4">
        <div>
          <div className="flex items-center gap-3 flex-wrap">
            <h2 className="text-4xl font-extrabold tracking-tight bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-500 dark:from-indigo-400 dark:via-purple-400 dark:to-indigo-300 bg-clip-text text-transparent flex items-center gap-3">
              ⚛️ React Mastery Arc
            </h2>
            <span className="bg-white/40 dark:bg-gray-800/40 backdrop-blur-sm px-3 py-1 rounded-full text-sm font-medium text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
              {TOTAL_PROJECTS} projects
            </span>
            {allCoreCompleted && (
              <span className="bg-violet-100 dark:bg-violet-900/40 text-violet-700 dark:text-violet-300 px-3 py-1 rounded-full text-sm font-medium border border-violet-300 dark:border-violet-700 animate-pulse">
                🚀 Mega & Advanced Projects Unlocked!
              </span>
            )}
          </div>
          <p className="text-gray-500 dark:text-gray-400 mt-2 flex items-center gap-1">
            📅 Start: {startDateStr} &nbsp;|&nbsp;
            🏁 End: {endDateStr}
          </p>
        </div>
        <div className="flex flex-col items-end gap-2">
          <div className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm rounded-2xl px-5 py-2 shadow-sm border border-gray-100 dark:border-gray-700">
            <div className="flex items-center gap-3">
              <span className="font-bold text-indigo-800 dark:text-indigo-300">
                📊 {completedCount}/{TOTAL_PROJECTS} completed
              </span>
              <div className="flex gap-2">
                <button
                  onClick={exportData}
                  className="text-xs text-gray-400 dark:text-gray-500 hover:text-emerald-500 transition-all flex items-center gap-1 bg-gray-100/60 dark:bg-gray-700/60 px-3 py-1 rounded-full"
                  title="Export progress & notes"
                >
                  📥 Export
                </button>
                <label className="text-xs text-gray-400 dark:text-gray-500 hover:text-emerald-500 transition-all flex items-center gap-1 bg-gray-100/60 dark:bg-gray-700/60 px-3 py-1 rounded-full cursor-pointer">
                  📤 Import
                  <input type="file" accept=".json" onChange={importData} className="hidden" />
                </label>
                <button
                  onClick={resetProgress}
                  className="text-xs text-gray-400 dark:text-gray-500 hover:text-rose-500 transition-all flex items-center gap-1 bg-gray-100/60 dark:bg-gray-700/60 px-3 py-1 rounded-full"
                  title="Reset all progress"
                >
                  🔄 Reset
                </button>
              </div>
            </div>
          </div>
          <ProgressBar completed={completedCount} total={TOTAL_PROJECTS} />
          {saving && (
            <div className="text-xs text-emerald-500 animate-pulse flex items-center gap-1">
              💾 Saving...
            </div>
          )}
        </div>
      </div>

      {/* Start Date & Skipped Days Controls */}
      <div className="mb-6 flex flex-wrap gap-3 items-center justify-between p-4 bg-white/50 dark:bg-gray-800/50 rounded-2xl border border-white/40 dark:border-gray-700/40">
        <div className="flex items-center gap-3">
          <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Start Date:</label>
          <input
            type="date"
            value={startDateObj.toISOString().slice(0,10)}
            onChange={(e) => {
              const newDate = new Date(e.target.value + 'T00:00:00Z');
              setStartDate(newDate.getTime());
            }}
            className="px-3 py-1 rounded-md bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-sm"
          />
          <button
            onClick={() => setStartDate(DEFAULT_START_DATE.getTime())}
            className="text-xs bg-gray-200 dark:bg-gray-700 px-3 py-1 rounded-full hover:bg-gray-300 dark:hover:bg-gray-600"
          >
            Reset to default
          </button>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={resetSkippedDays}
            className="text-xs bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 px-3 py-1 rounded-full hover:bg-amber-200 dark:hover:bg-amber-800/40"
          >
            Reset all off days
          </button>
        </div>
      </div>

      {/* Core Projects Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
        {reactProjectsData.map((item, idx) => {
          const isCompleted = progress[idx] || false;
          const currentNote = notes[idx] || "";
          const isExpanded = expandedDetails[idx] || false;
          const scheme = colorSchemes[idx % colorSchemes.length];
          const previewUrl = previewUrls[idx];
          const dateObj = projectDates[idx];
          const dateStr = dateObj ? formatUTCDate(dateObj) : "Date TBD";
          const isToday = dateStr === todayStrUTC;
          const isOffDay = skippedDays[idx] || false;

          return (
            <Card
              key={item.day}
              completed={isCompleted}
              day={item.day}
              dateStr={dateStr}
              colorScheme={scheme}
              previewUrl={previewUrl}
              isToday={isToday}
              isOffDay={isOffDay}
            >
              <div>
                <h3 className={`text-xl font-bold flex items-start gap-2 mb-2 ${scheme.heading}`}>
                  <span className={`text-xl ${scheme.accent}`}>{item.icon}</span> {item.project}
                </h3>
                <p className="text-gray-700 dark:text-gray-300 text-sm leading-relaxed mb-3">{item.description}</p>

                {/* Expandable details */}
                <div className="mb-3">
                  <button onClick={() => toggleDetails(idx, 'core')} className={`text-xs ${scheme.accent} hover:underline flex items-center gap-1`}>
                    {isExpanded ? "🔽 Hide details" : "▶️ Show project details"}
                  </button>
                  {isExpanded && (
                    <div className="mt-2 p-2 bg-white/60 dark:bg-gray-800/60 rounded-lg text-xs space-y-2">
                      <div>
                        <span className={`font-semibold ${scheme.accent}`}>🧑‍💻 What you'll do:</span>
                        <p className="text-gray-600 dark:text-gray-300 mt-1">{item.userActions}</p>
                      </div>
                      <div>
                        <span className={`font-semibold ${scheme.accent}`}>📚 What you'll learn:</span>
                        <p className="text-gray-600 dark:text-gray-300 mt-1">{item.reactConcepts}</p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Day Planner (notes) */}
                <div className="mt-2 pt-2 border-t border-gray-200/60 dark:border-gray-700/60">
                  <div className="flex items-center justify-between mb-2">
                    <span className={`text-xs font-semibold ${scheme.accent} flex items-center gap-1`}>
                      📝 Day Planner
                    </span>
                    {editNoteIndex !== idx && (
                      <button
                        onClick={() => startEditNote(idx, currentNote)}
                        className="text-xs text-gray-400 hover:text-indigo-500 transition"
                        aria-label="Edit note"
                      >
                        {currentNote ? "✏️" : "➕"}
                      </button>
                    )}
                  </div>
                  {editNoteIndex === idx ? (
                    <div>
                      <textarea
                        className="w-full p-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200 focus:ring-2 focus:ring-indigo-400 focus:outline-none"
                        rows="2"
                        value={editingNoteText}
                        onChange={(e) => setEditingNoteText(e.target.value)}
                        placeholder="Write your plan, goals, or notes for this project..."
                        autoFocus
                      />
                      <div className="flex justify-end gap-2 mt-2">
                        <button onClick={cancelEditNote} className="text-xs px-2 py-1 rounded bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-gray-200">
                          Cancel
                        </button>
                        <button
                          onClick={() => saveNote(idx)}
                          className="text-xs px-2 py-1 rounded bg-indigo-500 text-white hover:bg-indigo-600"
                        >
                          Save
                        </button>
                      </div>
                    </div>
                  ) : (
                    currentNote ? (
                      <div className="text-xs text-gray-600 dark:text-gray-400 bg-white/60 dark:bg-gray-700/50 p-2 rounded-lg break-words">
                        {currentNote}
                      </div>
                    ) : (
                      <p className="text-xs text-gray-400 italic">No plan yet. Click + to add notes.</p>
                    )
                  )}
                </div>

                <div className="flex items-center justify-between mt-4 pt-1 border-t border-gray-100/80 dark:border-gray-700/80">
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-gray-400 dark:text-gray-500 flex items-center gap-1">
                      ⏱️ ~45-90 min build
                    </span>
                    <button
                      onClick={() => toggleSkipDay(idx)}
                      className={`text-xs px-2 py-1 rounded-full transition ${
                        isOffDay
                          ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300'
                          : 'bg-gray-100 text-gray-500 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-400 dark:hover:bg-gray-600'
                      }`}
                    >
                      {isOffDay ? '✅ Remove off day' : '⛔ Mark as off/practice day'}
                    </button>
                  </div>
                  <label className="flex items-center gap-2 cursor-pointer group bg-white/50 dark:bg-gray-700/50 hover:bg-emerald-50 dark:hover:bg-emerald-900/30 px-3 py-1.5 rounded-full transition-all">
                    <span className={`text-sm font-medium text-gray-600 dark:text-gray-300 ${scheme.accent.replace('text-', 'group-hover:text-').replace('dark:text-', ' group-hover:dark:text-')}`}>
                      {isCompleted ? "Done ✓" : "Mark complete"}
                    </span>
                    <input
                      type="checkbox"
                      checked={isCompleted}
                      onChange={() => toggleDay(idx)}
                      className="w-5 h-5 rounded-md border-gray-300 dark:border-gray-600 focus:ring-emerald-400 cursor-pointer accent-emerald-500"
                      aria-label={`Mark project ${item.project} as complete`}
                    />
                  </label>
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Mega Projects Section */}
      {allCoreCompleted && (
        <div className="mt-12">
          <div className="mb-6 text-center">
            <div className="inline-block bg-violet-100 dark:bg-violet-900/30 text-violet-800 dark:text-violet-200 px-4 py-2 rounded-full text-sm font-semibold">
              🎉 Congratulations! You've mastered all core React projects. Now take your skills further with these mega projects! 🚀
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {megaProjectsData.map((item, idx) => {
              const isCompleted = megaProgress[idx] || false;
              const currentNote = megaNotes[idx] || "";
              const isExpanded = expandedDetails[`mega_${idx}`] || false;
              const scheme = colorSchemes[colorSchemes.length - 2]; // mega scheme
              const previewUrl = megaPreviewUrls[idx];

              return (
                <Card
                  key={item.id}
                  completed={isCompleted}
                  day={null}
                  dateStr={null}
                  colorScheme={scheme}
                  previewUrl={previewUrl}
                  isToday={false}
                  isMega={true}
                >
                  <div>
                    <h3 className={`text-xl font-bold flex items-start gap-2 mb-2 ${scheme.heading}`}>
                      <span className={`text-xl ${scheme.accent}`}>{item.icon}</span> {item.project}
                    </h3>
                    <p className="text-gray-700 dark:text-gray-300 text-sm leading-relaxed mb-3">{item.description}</p>

                    <div className="mb-3">
                      <button onClick={() => toggleDetails(idx, 'mega', idx)} className={`text-xs ${scheme.accent} hover:underline flex items-center gap-1`}>
                        {isExpanded ? "🔽 Hide details" : "▶️ Show project details"}
                      </button>
                      {isExpanded && (
                        <div className="mt-2 p-2 bg-white/60 dark:bg-gray-800/60 rounded-lg text-xs space-y-2">
                          <div>
                            <span className={`font-semibold ${scheme.accent}`}>🧑‍💻 What you'll do:</span>
                            <p className="text-gray-600 dark:text-gray-300 mt-1">{item.userActions}</p>
                          </div>
                          <div>
                            <span className={`font-semibold ${scheme.accent}`}>📚 What you'll learn:</span>
                            <p className="text-gray-600 dark:text-gray-300 mt-1">{item.reactConcepts}</p>
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="mt-2 pt-2 border-t border-gray-200/60 dark:border-gray-700/60">
                      <div className="flex items-center justify-between mb-2">
                        <span className={`text-xs font-semibold ${scheme.accent} flex items-center gap-1`}>
                          📝 Project Notes
                        </span>
                        {editMegaNoteIndex !== idx && (
                          <button
                            onClick={() => startEditMegaNote(idx, currentNote)}
                            className="text-xs text-gray-400 hover:text-indigo-500 transition"
                            aria-label="Edit mega project note"
                          >
                            {currentNote ? "✏️" : "➕"}
                          </button>
                        )}
                      </div>
                      {editMegaNoteIndex === idx ? (
                        <div>
                          <textarea
                            className="w-full p-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200 focus:ring-2 focus:ring-indigo-400 focus:outline-none"
                            rows="2"
                            value={editingMegaNoteText}
                            onChange={(e) => setEditingMegaNoteText(e.target.value)}
                            placeholder="Write your plan, goals, or notes for this mega project..."
                            autoFocus
                          />
                          <div className="flex justify-end gap-2 mt-2">
                            <button onClick={cancelEditMegaNote} className="text-xs px-2 py-1 rounded bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-gray-200">
                              Cancel
                            </button>
                            <button
                              onClick={() => saveMegaNote(idx)}
                              className="text-xs px-2 py-1 rounded bg-indigo-500 text-white hover:bg-indigo-600"
                            >
                              Save
                            </button>
                          </div>
                        </div>
                      ) : (
                        currentNote ? (
                          <div className="text-xs text-gray-600 dark:text-gray-400 bg-white/60 dark:bg-gray-700/50 p-2 rounded-lg break-words">
                            {currentNote}
                          </div>
                        ) : (
                          <p className="text-xs text-gray-400 italic">No notes yet. Click + to add.</p>
                        )
                      )}
                    </div>

                    <div className="flex items-center justify-between mt-4 pt-1 border-t border-gray-100/80 dark:border-gray-700/80">
                      <span className="text-xs text-gray-400 dark:text-gray-500 flex items-center gap-1">
                        ⏱️ {item.timeEstimate}
                      </span>
                      <label className="flex items-center gap-2 cursor-pointer group bg-white/50 dark:bg-gray-700/50 hover:bg-emerald-50 dark:hover:bg-emerald-900/30 px-3 py-1.5 rounded-full transition-all">
                        <span className={`text-sm font-medium text-gray-600 dark:text-gray-300 ${scheme.accent.replace('text-', 'group-hover:text-').replace('dark:text-', ' group-hover:dark:text-')}`}>
                          {isCompleted ? "Done ✓" : "Mark complete"}
                        </span>
                        <input
                          type="checkbox"
                          checked={isCompleted}
                          onChange={() => toggleMega(idx)}
                          className="w-5 h-5 rounded-md border-gray-300 dark:border-gray-600 focus:ring-emerald-400 cursor-pointer accent-emerald-500"
                          aria-label={`Mark mega project ${item.project} as complete`}
                        />
                      </label>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {/* Advanced Projects Section */}
      {allCoreCompleted && (
        <div className="mt-12">
          <div className="mb-6 text-center">
            <div className="inline-block bg-purple-100 dark:bg-purple-900/30 text-purple-800 dark:text-purple-200 px-4 py-2 rounded-full text-sm font-semibold">
              🏆 Expert Level: Master Advanced React Concepts! 🚀
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {advancedProjectsData.map((item, idx) => {
              const isCompleted = advancedProgress[idx] || false;
              const currentNote = advancedNotes[idx] || "";
              const isExpanded = expandedDetails[`advanced_${idx}`] || false;
              const scheme = colorSchemes[colorSchemes.length - 1]; // advanced scheme
              const previewUrl = advancedPreviewUrls[idx];

              return (
                <Card
                  key={item.id}
                  completed={isCompleted}
                  day={null}
                  dateStr={null}
                  colorScheme={scheme}
                  previewUrl={previewUrl}
                  isToday={false}
                  isAdvanced={true}
                >
                  <div>
                    <h3 className={`text-xl font-bold flex items-start gap-2 mb-2 ${scheme.heading}`}>
                      <span className={`text-xl ${scheme.accent}`}>{item.icon}</span> {item.project}
                    </h3>
                    <p className="text-gray-700 dark:text-gray-300 text-sm leading-relaxed mb-3">{item.description}</p>

                    <div className="mb-3">
                      <button onClick={() => toggleDetails(idx, 'advanced', idx)} className={`text-xs ${scheme.accent} hover:underline flex items-center gap-1`}>
                        {isExpanded ? "🔽 Hide details" : "▶️ Show project details"}
                      </button>
                      {isExpanded && (
                        <div className="mt-2 p-2 bg-white/60 dark:bg-gray-800/60 rounded-lg text-xs space-y-2">
                          <div>
                            <span className={`font-semibold ${scheme.accent}`}>🧑‍💻 What you'll do:</span>
                            <p className="text-gray-600 dark:text-gray-300 mt-1">{item.userActions}</p>
                          </div>
                          <div>
                            <span className={`font-semibold ${scheme.accent}`}>📚 What you'll learn:</span>
                            <p className="text-gray-600 dark:text-gray-300 mt-1">{item.reactConcepts}</p>
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="mt-2 pt-2 border-t border-gray-200/60 dark:border-gray-700/60">
                      <div className="flex items-center justify-between mb-2">
                        <span className={`text-xs font-semibold ${scheme.accent} flex items-center gap-1`}>
                          📝 Project Notes
                        </span>
                        {editAdvancedNoteIndex !== idx && (
                          <button
                            onClick={() => startEditAdvancedNote(idx, currentNote)}
                            className="text-xs text-gray-400 hover:text-indigo-500 transition"
                            aria-label="Edit advanced project note"
                          >
                            {currentNote ? "✏️" : "➕"}
                          </button>
                        )}
                      </div>
                      {editAdvancedNoteIndex === idx ? (
                        <div>
                          <textarea
                            className="w-full p-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200 focus:ring-2 focus:ring-indigo-400 focus:outline-none"
                            rows="2"
                            value={editingAdvancedNoteText}
                            onChange={(e) => setEditingAdvancedNoteText(e.target.value)}
                            placeholder="Write your plan, goals, or notes for this advanced project..."
                            autoFocus
                          />
                          <div className="flex justify-end gap-2 mt-2">
                            <button onClick={cancelEditAdvancedNote} className="text-xs px-2 py-1 rounded bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-gray-200">
                              Cancel
                            </button>
                            <button
                              onClick={() => saveAdvancedNote(idx)}
                              className="text-xs px-2 py-1 rounded bg-indigo-500 text-white hover:bg-indigo-600"
                            >
                              Save
                            </button>
                          </div>
                        </div>
                      ) : (
                        currentNote ? (
                          <div className="text-xs text-gray-600 dark:text-gray-400 bg-white/60 dark:bg-gray-700/50 p-2 rounded-lg break-words">
                            {currentNote}
                          </div>
                        ) : (
                          <p className="text-xs text-gray-400 italic">No notes yet. Click + to add.</p>
                        )
                      )}
                    </div>

                    <div className="flex items-center justify-between mt-4 pt-1 border-t border-gray-100/80 dark:border-gray-700/80">
                      <span className="text-xs text-gray-400 dark:text-gray-500 flex items-center gap-1">
                        ⏱️ {item.timeEstimate}
                      </span>
                      <label className="flex items-center gap-2 cursor-pointer group bg-white/50 dark:bg-gray-700/50 hover:bg-emerald-50 dark:hover:bg-emerald-900/30 px-3 py-1.5 rounded-full transition-all">
                        <span className={`text-sm font-medium text-gray-600 dark:text-gray-300 ${scheme.accent.replace('text-', 'group-hover:text-').replace('dark:text-', ' group-hover:dark:text-')}`}>
                          {isCompleted ? "Done ✓" : "Mark complete"}
                        </span>
                        <input
                          type="checkbox"
                          checked={isCompleted}
                          onChange={() => toggleAdvanced(idx)}
                          className="w-5 h-5 rounded-md border-gray-300 dark:border-gray-600 focus:ring-emerald-400 cursor-pointer accent-emerald-500"
                          aria-label={`Mark advanced project ${item.project} as complete`}
                        />
                      </label>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}