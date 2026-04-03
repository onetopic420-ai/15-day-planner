import React, { useState, useEffect, useMemo, useRef } from 'react';

const grammarTopicsData = [
  { 
    day: 1, 
    topic: "Nouns (Common & Proper)", 
    explanation: "A noun is a person, place, thing, or idea. Common nouns are general, proper nouns are specific.", 
    examples: ["dog (common)", "London (proper)", "happiness (abstract)"], 
    icon: "🏷️",
    practice: "Identify nouns in a paragraph; list 10 common and 5 proper nouns.",
    outcome: "Distinguish between common and proper nouns; use them correctly."
  },
  { 
    day: 2, 
    topic: "Pronouns", 
    explanation: "Words that replace nouns: I, you, he, she, it, we, they.", 
    examples: ["She is a teacher.", "They love music.", "It looks great."], 
    icon: "🔄",
    practice: "Replace nouns in sentences with appropriate pronouns.",
    outcome: "Use personal pronouns accurately in writing and speech."
  },
  { 
    day: 3, 
    topic: "Action Verbs", 
    explanation: "Action verbs describe what the subject does.", 
    examples: ["She runs every morning.", "He writes a letter.", "They play football."], 
    icon: "⚡",
    practice: "List 10 action verbs; write sentences using each.",
    outcome: "Identify and use action verbs to make sentences vivid."
  },
  { 
    day: 4, 
    topic: "Adjectives", 
    explanation: "Adjectives describe nouns, giving more detail.", 
    examples: ["A beautiful sunset", "An interesting book", "A tall building"], 
    icon: "🎨",
    practice: "Add adjectives to simple nouns; write descriptive sentences.",
    outcome: "Enhance writing with descriptive adjectives."
  },
  { 
    day: 5, 
    topic: "Adverbs", 
    explanation: "Adverbs modify verbs, adjectives, or other adverbs. Often end in -ly.", 
    examples: ["She sings beautifully.", "He ran quickly.", "They arrived late."], 
    icon: "✨",
    practice: "Convert adjectives to adverbs; rewrite sentences with adverbs.",
    outcome: "Use adverbs to describe how, when, or where actions happen."
  },
  { 
    day: 6, 
    topic: "Simple Present Tense", 
    explanation: "Used for habits, facts, routines. Structure: subject + base verb (add -s for he/she/it).", 
    examples: ["I drink coffee.", "She works at a bank.", "The sun rises in the east."], 
    icon: "⏳",
    practice: "Write 5 sentences about daily routines; correct subject-verb agreement.",
    outcome: "Form and use simple present tense correctly."
  },
  { 
    day: 7, 
    topic: "Simple Past Tense", 
    explanation: "Describes completed actions in the past. Regular verbs + -ed.", 
    examples: ["I visited Paris.", "She watched a movie.", "They played soccer."], 
    icon: "📆",
    practice: "Write a short paragraph about what you did yesterday.",
    outcome: "Use regular and irregular past tense verbs accurately."
  },
  { 
    day: 8, 
    topic: "Simple Future Tense", 
    explanation: "Expresses actions that will happen. Use 'will' + base verb.", 
    examples: ["I will call you.", "She will travel tomorrow.", "They will arrive soon."], 
    icon: "🔮",
    practice: "Make predictions about the future using 'will'.",
    outcome: "Express future plans and predictions with confidence."
  },
  { 
    day: 9, 
    topic: "Present Continuous", 
    explanation: "Actions happening now or around now. am/is/are + verb-ing.", 
    examples: ["I am reading a book.", "She is cooking dinner.", "They are playing outside."], 
    icon: "🔄",
    practice: "Describe what you are doing at this moment.",
    outcome: "Use present continuous for ongoing actions."
  },
  { 
    day: 10, 
    topic: "Prepositions", 
    explanation: "Show relationship between words (time, place, direction).", 
    examples: ["The book is on the table.", "We meet at 5pm.", "She walked to the park."], 
    icon: "📍",
    practice: "Fill in blanks with correct prepositions; draw a room and describe positions.",
    outcome: "Use prepositions of time, place, and direction accurately."
  },
  { 
    day: 11, 
    topic: "Articles (a/an/the)", 
    explanation: "Articles define nouns: 'a/an' for non-specific, 'the' for specific.", 
    examples: ["I saw a bird.", "An apple a day.", "The moon is bright."], 
    icon: "📖",
    practice: "Write sentences using a, an, the; correct common article mistakes.",
    outcome: "Choose correct articles based on noun context."
  },
  { 
    day: 12, 
    topic: "Conjunctions", 
    explanation: "Join words or sentences (and, but, or, so).", 
    examples: ["I like tea and coffee.", "She is tired but happy.", "Is it blue or green?"], 
    icon: "🔗",
    practice: "Combine simple sentences using conjunctions.",
    outcome: "Write compound sentences to improve flow."
  },
  { 
    day: 13, 
    topic: "Subject-Verb Agreement", 
    explanation: "Subject and verb must match in number (singular/plural).", 
    examples: ["He runs fast.", "They run fast.", "The dog barks."], 
    icon: "⚖️",
    practice: "Correct sentences with agreement errors; create your own examples.",
    outcome: "Ensure subjects and verbs agree in all sentences."
  },
  { 
    day: 14, 
    topic: "Question Formation", 
    explanation: "Form yes/no and WH- questions using auxiliary verbs.", 
    examples: ["Do you like pizza?", "What is your name?", "Where does she live?"], 
    icon: "❓",
    practice: "Turn statements into questions; interview a partner.",
    outcome: "Form grammatically correct questions in English."
  },
  { 
    day: 15, 
    topic: "Basic Sentence Structure", 
    explanation: "Subject + Verb + Object (SVO) word order in English.", 
    examples: ["I love JavaScript.", "She reads books.", "They built a website."], 
    icon: "🏛️",
    practice: "Rearrange scrambled words into SVO order; write 10 original SVO sentences.",
    outcome: "Construct clear, well-structured sentences."
  }
];

// Color schemes for each day (15 unique)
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
  { bg: "bg-gradient-to-br from-yellow-100 to-amber-100 dark:from-yellow-900/40 dark:to-amber-900/40", border: "border-yellow-300 dark:border-yellow-700", heading: "text-yellow-800 dark:text-yellow-200", accent: "text-yellow-600 dark:text-yellow-400" }
];

// Helper functions for UTC date handling
const parseUTCDate = (dateString) => {
  if (!dateString) return null;
  const [year, month, day] = dateString.split('-').map(Number);
  if (isNaN(year) || isNaN(month) || isNaN(day)) return null;
  return new Date(Date.UTC(year, month - 1, day));
};

const formatUTCDate = (date) => {
  return date.toLocaleDateString('en-GB', { timeZone: 'UTC', day: 'numeric', month: 'short', year: 'numeric' });
};

const getLocalDateAsUTC = (date) => {
  const year = date.getFullYear();
  const month = date.getMonth();
  const day = date.getDate();
  return new Date(Date.UTC(year, month, day));
};

const daysBetweenUTC = (date1, date2) => {
  const diffTime = date2 - date1;
  return Math.round(diffTime / (1000 * 60 * 60 * 24));
};

const getValidStartDate = (dateStr) => {
  const parsed = parseUTCDate(dateStr);
  if (!parsed || isNaN(parsed.getTime())) {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }
  return dateStr;
};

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
    } catch {
      return initialValue;
    }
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
function Card({ children, completed, day, icon, colorScheme, dateStr, isToday, isOffDay }) {
  return (
    <div className={`group rounded-2xl p-5 backdrop-blur-sm transition-all duration-300 card-hover border ${colorScheme.border} ${colorScheme.bg} shadow-md hover:shadow-xl ${isToday ? 'ring-2 ring-emerald-500 ring-offset-2 ring-offset-white dark:ring-offset-gray-900' : ''}`}>
      <div className="flex justify-between items-start gap-3">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-3 flex-wrap">
            <span className="text-xs font-mono font-semibold bg-white/80 dark:bg-gray-800/80 text-gray-700 dark:text-gray-300 px-3 py-1 rounded-full border border-gray-200/60 dark:border-gray-600/60">
              <i className="far fa-calendar-alt mr-1 text-emerald-400"></i> Day {day} – {dateStr}
              {isOffDay && <span className="ml-1 text-amber-500 font-bold">⛔ Off Day</span>}
            </span>
            {completed && (
              <span className="text-xs bg-emerald-100 dark:bg-emerald-900/50 text-emerald-700 dark:text-emerald-300 px-2.5 py-1 rounded-full font-medium flex items-center gap-1">
                <i className="fas fa-check-circle text-emerald-500 text-xs"></i> Mastered
              </span>
            )}
            {isToday && !completed && (
              <span className="text-xs bg-emerald-500 text-white px-2.5 py-1 rounded-full font-medium flex items-center gap-1 shadow-sm">
                <i className="fas fa-calendar-day text-xs"></i> Today's Lesson
              </span>
            )}
          </div>
          {children}
        </div>
        <div className="pt-1">
          <div className={`text-3xl drop-shadow-sm ${completed ? 'opacity-80' : 'opacity-60 group-hover:opacity-100 transition'}`}>
            {icon}
          </div>
        </div>
      </div>
    </div>
  );
}

// Main component
export default function EnglishRoadmap() {
  const [progress, setProgress] = useLocalStorage('english_roadmap_progress', new Array(15).fill(false));
  const [notes, setNotes] = useLocalStorage('english_roadmap_notes', new Array(15).fill(''));
  const [editNoteIndex, setEditNoteIndex] = useState(null);
  const [expandedDetails, setExpandedDetails] = useState({});
  const textareaRefs = useRef({});

  // Scheduling state
  const [startDate, setStartDate] = useState(() => {
    const stored = localStorage.getItem('english_roadmap_start_date');
    if (stored) return getValidStartDate(stored);
    return '2026-03-26';
  });
  const [skippedDays, setSkippedDays] = useLocalStorage('english_roadmap_skipped', new Array(15).fill(false));
  const [saving, setSaving] = useState(false);

  // Save start date to localStorage
  useEffect(() => {
    localStorage.setItem('english_roadmap_start_date', startDate);
  }, [startDate]);

  // Compute dynamic dates based on start date and skipped days
  const projectDates = useMemo(() => {
    const start = parseUTCDate(startDate);
    if (!start || isNaN(start.getTime())) return new Array(15).fill(null);
    const dates = [];
    for (let i = 0; i < 15; i++) {
      let offset = i;
      for (let j = 0; j < i; j++) {
        if (skippedDays[j]) offset++;
      }
      const date = new Date(start);
      date.setUTCDate(start.getUTCDate() + offset);
      dates.push(date);
    }
    return dates;
  }, [startDate, skippedDays]);

  const todayUTC = useMemo(() => getLocalDateAsUTC(new Date()), []);

  // Reset all skipped days
  const resetSkippedDays = () => {
    if (window.confirm("Reset all off/practice days? This will restore the original schedule.")) {
      setSkippedDays(new Array(15).fill(false));
      setSaving(true);
      setTimeout(() => setSaving(false), 500);
    }
  };

  // Toggle off/practice day
  const toggleSkipDay = (index) => {
    const updated = [...skippedDays];
    updated[index] = !updated[index];
    setSkippedDays(updated);
    setSaving(true);
    setTimeout(() => setSaving(false), 500);
  };

  // Toggle progress
  const toggleDay = (index) => {
    const updated = [...progress];
    updated[index] = !updated[index];
    setProgress(updated);
  };

  // Reset all progress (including schedule)
  const resetProgress = () => {
    if (window.confirm("Reset all grammar progress? This will also reset schedule and notes.")) {
      setProgress(new Array(15).fill(false));
      setNotes(new Array(15).fill(''));
      setSkippedDays(new Array(15).fill(false));
      setStartDate('2026-03-26');
      setSaving(true);
      setTimeout(() => setSaving(false), 500);
    }
  };

  // Update note
  const updateNote = (index, value) => {
    const updatedNotes = [...notes];
    updatedNotes[index] = value;
    setNotes(updatedNotes);
    setEditNoteIndex(null);
    setSaving(true);
    setTimeout(() => setSaving(false), 500);
  };

  // Toggle details
  const toggleDetails = (index) => {
    setExpandedDetails((prev) => ({ ...prev, [index]: !prev[index] }));
  };

  // Export data
  const exportData = () => {
    const data = {
      progress,
      notes,
      startDate,
      skippedDays,
      version: 2,
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `english_grammar_backup_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Import data
  const importData = (event) => {
    const file = event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target.result);
        if (data.progress && data.progress.length === 15) setProgress(data.progress);
        if (data.notes && data.notes.length === 15) setNotes(data.notes);
        if (data.startDate) setStartDate(getValidStartDate(data.startDate));
        if (data.skippedDays && data.skippedDays.length === 15) setSkippedDays(data.skippedDays);
        alert('Import successful!');
      } catch (err) {
        alert('Invalid file format');
      }
    };
    reader.readAsText(file);
    event.target.value = '';
  };

  const completedCount = progress.filter(Boolean).length;

  const handleStartDateChange = (e) => {
    setStartDate(getValidStartDate(e.target.value));
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex flex-wrap justify-between items-end mb-8 gap-4">
        <div>
          <div className="flex items-center gap-3 flex-wrap">
            <h2 className="text-4xl font-extrabold tracking-tight bg-gradient-to-r from-emerald-600 to-teal-500 dark:from-emerald-400 dark:to-teal-400 bg-clip-text text-transparent flex items-center gap-3">
              <i className="fas fa-book-open text-emerald-500 dark:text-emerald-400 text-4xl"></i> Grammar Luminary
            </h2>
            <span className="bg-white/40 dark:bg-gray-800/40 backdrop-blur-sm px-3 py-1 rounded-full text-sm font-medium text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
              15 core topics
            </span>
          </div>
          <p className="text-gray-500 dark:text-gray-400 mt-2">
            <i className="fas fa-graduation-cap text-teal-400"></i> Crystal-clear grammar + interactive examples
          </p>
        </div>
        <div className="flex flex-col items-end gap-2">
          <div className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm rounded-2xl px-5 py-2 shadow-sm border border-gray-100 dark:border-gray-700">
            <div className="flex items-center gap-3">
              <span className="font-bold text-emerald-800 dark:text-emerald-300">
                <i className="fas fa-sparkle mr-1 text-amber-500"></i> {completedCount}/15 topics done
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
                >
                  🔄 Reset
                </button>
              </div>
            </div>
          </div>
          <ProgressBar completed={completedCount} total={15} />
          {saving && (
            <div className="text-xs text-emerald-500 animate-pulse flex items-center gap-1">
              💾 Saving...
            </div>
          )}
        </div>
      </div>

      {/* Schedule Controls */}
      <div className="mb-6 flex flex-wrap gap-3 items-center justify-between p-4 bg-white/50 dark:bg-gray-800/50 rounded-2xl border border-white/40 dark:border-gray-700/40">
        <div className="flex items-center gap-3">
          <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Start Date:</label>
          <input
            type="date"
            value={startDate}
            onChange={handleStartDateChange}
            className="px-3 py-1 rounded-md bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-sm"
          />
          <button
            onClick={() => setStartDate('2026-03-26')}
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

      {/* Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
        {grammarTopicsData.map((item, idx) => {
          const isCompleted = progress[idx] || false;
          const currentNote = notes[idx] || '';
          const isExpanded = expandedDetails[idx] || false;
          const scheme = colorSchemes[idx % colorSchemes.length];
          const dateObj = projectDates[idx];
          const dateStr = dateObj ? formatUTCDate(dateObj) : 'Invalid date';
          const isToday = dateObj ? formatUTCDate(dateObj) === formatUTCDate(todayUTC) : false;
          const isOffDay = skippedDays[idx] || false;

          return (
            <Card
              key={item.day}
              completed={isCompleted}
              day={item.day}
              icon={item.icon}
              colorScheme={scheme}
              dateStr={dateStr}
              isToday={isToday}
              isOffDay={isOffDay}
            >
              <div>
                <h3 className={`text-xl font-bold flex items-center gap-2 mb-2 ${scheme.heading}`}>
                  <span className={`text-xl ${scheme.accent}`}>{item.icon}</span> {item.topic}
                </h3>
                <p className="text-gray-700 dark:text-gray-300 text-sm leading-relaxed mb-3">{item.explanation}</p>
                <div className="bg-white/60 dark:bg-gray-800/60 p-3 rounded-xl border border-gray-200/60 dark:border-gray-700/60 shadow-inner">
                  <p className={`text-xs font-semibold uppercase tracking-wider flex items-center gap-1 ${scheme.accent}`}>
                    <i className="fas fa-pen-fancy text-emerald-400"></i> illustrative examples
                  </p>
                  <ul className="list-disc list-inside text-sm text-gray-700 dark:text-gray-300 mt-2 space-y-1">
                    {item.examples.map((ex, i) => (
                      <li key={i} className="text-gray-700 dark:text-gray-300">
                        <span className={`mr-1 ${scheme.accent}`}>✦</span> {ex}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Expandable details */}
                <div className="mb-3 mt-3">
                  <button
                    onClick={() => toggleDetails(idx)}
                    className={`text-xs ${scheme.accent} hover:underline flex items-center gap-1`}
                  >
                    <i className={`fas fa-chevron-${isExpanded ? 'up' : 'down'}`}></i>
                    {isExpanded ? 'Hide details' : 'Show study tips'}
                  </button>
                  {isExpanded && (
                    <div className="mt-2 p-2 bg-white/60 dark:bg-gray-800/60 rounded-lg text-xs space-y-2">
                      <div>
                        <span className={`font-semibold ${scheme.accent}`}>
                          <i className="fas fa-user mr-1"></i>Practice:
                        </span>
                        <p className="text-gray-600 dark:text-gray-300 mt-1">{item.practice}</p>
                      </div>
                      <div>
                        <span className={`font-semibold ${scheme.accent}`}>
                          <i className="fas fa-brain mr-1"></i>Learning outcome:
                        </span>
                        <p className="text-gray-600 dark:text-gray-300 mt-1">{item.outcome}</p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Day Planner Section */}
                <div className="mt-2 pt-2 border-t border-gray-200/60 dark:border-gray-700/60">
                  <div className="flex items-center justify-between mb-2">
                    <span className={`text-xs font-semibold ${scheme.accent} flex items-center gap-1`}>
                      <i className="fas fa-pen-alt"></i> Study Planner
                    </span>
                    {editNoteIndex !== idx && (
                      <button
                        onClick={() => setEditNoteIndex(idx)}
                        className="text-xs text-gray-400 hover:text-emerald-500 transition"
                      >
                        {currentNote ? <i className="fas fa-edit"></i> : <i className="fas fa-plus-circle"></i>}
                      </button>
                    )}
                  </div>
                  {editNoteIndex === idx ? (
                    <div>
                      <textarea
                        ref={(el) => (textareaRefs.current[idx] = el)}
                        className="w-full p-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200 focus:ring-2 focus:ring-emerald-400 focus:outline-none"
                        rows="2"
                        defaultValue={currentNote}
                        placeholder="Write your study plan, notes, or practice ideas..."
                        autoFocus
                      />
                      <div className="flex justify-end gap-2 mt-2">
                        <button
                          onClick={() => setEditNoteIndex(null)}
                          className="text-xs px-2 py-1 rounded bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-gray-200"
                        >
                          Cancel
                        </button>
                        <button
                          onClick={() => {
                            const value = textareaRefs.current[idx]?.value || '';
                            updateNote(idx, value);
                          }}
                          className="text-xs px-2 py-1 rounded bg-emerald-500 text-white hover:bg-emerald-600"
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
                      <p className="text-xs text-gray-400 italic">No notes yet. Click + to add study plan.</p>
                    )
                  )}
                </div>

                {/* Mark learned + Off day toggle */}
                <div className="flex items-center justify-between mt-4 pt-1 border-t border-gray-100/80 dark:border-gray-700/80">
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-gray-400 dark:text-gray-500 flex items-center gap-1">
                      <i className="far fa-clock"></i> ~30 min study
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
                    <span
                      className={`text-sm font-medium text-gray-600 dark:text-gray-300 ${
                        !isCompleted ? `${scheme.accent.split(' ')[0]} group-hover:${scheme.accent.split(' ')[0]}` : ''
                      }`}
                    >
                      {isCompleted ? 'Learned ✓' : 'Mark learned'}
                    </span>
                    <input
                      type="checkbox"
                      checked={isCompleted}
                      onChange={() => toggleDay(idx)}
                      className="w-5 h-5 rounded-md border-gray-300 dark:border-gray-600 focus:ring-emerald-400 cursor-pointer accent-emerald-500"
                    />
                  </label>
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}