import React, { useState, useEffect, useRef } from 'react';

const daysData = [
  {
    day: 1,
    title: 'Functions – Part 1',
    topics: [
      'Function declarations & expressions',
      'Parameters & arguments',
      'Return values',
    ],
  },
  {
    day: 2,
    title: 'Functions – Part 2 (Advanced)',
    topics: [
      'Higher‑order functions',
      'Callback functions',
    ],
  },
  {
    day: 3,
    title: 'Arrays – Core Methods',
    topics: [
      'Creating arrays, accessing elements',
      '`push`, `pop`, `shift`, `unshift`',
      '`slice`, `splice`',
      'Looping: `for`, `for...of`, `forEach`',
    ],
  },
  {
    day: 4,
    title: 'Arrays – Functional Methods',
    topics: [
      '`map`',
      '`filter`',
      '`reduce`',
      '`find`, `some`, `every`',
    ],
  },
  {
    day: 5,
    title: 'Objects & JSON',
    topics: [
      'Object literals, properties & methods',
      'Accessing properties (dot vs bracket)',
      '`this` keyword in objects',
      'JSON: `JSON.stringify` & `JSON.parse`',
    ],
  },
  {
    day: 6,
    title: 'Loops & Iteration',
    topics: [
      '`for` loop, `while`, `do...while`',
      '`for...in` (objects)',
      '`for...of` (iterables)',
      '`break` & `continue`',
    ],
  },
  {
    day: 7,
    title: 'DOM Manipulation',
    topics: [
      'Selecting elements: `getElementById`, `querySelector`',
      'Changing content: `textContent`, `innerHTML`',
      'Modifying classes & attributes',
      'Creating & appending elements',
    ],
  },
  {
    day: 8,
    title: 'Events & Event Handling',
    topics: [
      'Adding event listeners',
      'Common events: click, submit, input',
      'Event object & bubbling',
      'Event delegation',
    ],
  },
  {
    day: 9,
    title: 'Error Handling & Debugging',
    topics: [
      '`try...catch...finally`',
      'Throwing custom errors',
      'Browser DevTools (breakpoints, console)',
      'Understanding stack traces',
    ],
  },
  {
    day: 10,
    title: 'ES6+ Features – Part 1',
    topics: [
      'Template literals',
      'Destructuring (arrays & objects)',
      'Spread operator (`...`)',
      'Rest parameters',
    ],
  },
  {
    day: 11,
    title: 'ES6+ Features – Part 2',
    topics: [
      'Modules: `import` / `export`',
      'Optional chaining (`?.`)',
      'Nullish coalescing (`??`)',
      'Logical assignment operators',
    ],
  },
  {
    day: 12,
    title: 'Asynchronous JavaScript – Callbacks',
    topics: [
      'What is async programming?',
      'Callback functions',
      'Callback hell & pyramid of doom',
      'Introduction to `setTimeout` / `setInterval`',
    ],
  },
  {
    day: 13,
    title: 'Promises',
    topics: [
      'Creating a Promise',
      '`then`, `catch`, `finally`',
      'Chaining promises',
      '`Promise.all`, `Promise.race`',
    ],
  },
  {
    day: 14,
    title: 'Async / Await',
    topics: [
      '`async` functions',
      '`await` keyword',
      'Error handling with `try...catch`',
      'Combining `async/await` with promises',
    ],
  },
  {
    day: 15,
    title: 'Working with APIs',
    topics: [
      '`fetch()` API',
      'Handling responses & errors',
      'Making GET / POST requests',
      'Using `async/await` with `fetch`',
    ],
  },
  {
    day: 16,
    title: 'Browser Storage',
    topics: [
      '`localStorage` – set, get, remove, clear',
      '`sessionStorage`',
      'Storing & retrieving objects',
      'When to use each',
    ],
  },
  {
    day: 17,
    title: 'Closures & Scope',
    topics: [
      'Global vs local scope',
      'Block scope with `let`/`const`',
      'Closures: definition & practical uses',
      'Private variables via closures',
    ],
  },
  {
    day: 18,
    title: '`this` Keyword & Context',
    topics: [
      '`this` in global, function, method context',
      'Explicit binding: `call`, `apply`, `bind`',
      'Arrow functions & lexical `this`',
      'Common pitfalls',
    ],
  },
  {
    day: 19,
    title: 'Prototypes & Inheritance',
    topics: [
      'Prototype chain',
      '`__proto__` vs `prototype`',
      'Constructor functions',
      'Classes (syntactic sugar)',
    ],
  },
  {
    day: 20,
    title: 'Classes (ES6)',
    topics: [
      'Class syntax',
      'Constructor, methods, static methods',
      'Extends & super',
      'Private fields (ES2022)',
    ],
  },
  {
    day: 21,
    title: 'Regular Expressions',
    topics: [
      'Pattern syntax',
      '`test()`, `exec()`',
      'String methods: `match`, `replace`, `split`',
      'Flags: `g`, `i`, `m`',
    ],
  },
  {
    day: 22,
    title: 'Date & Time',
    topics: [
      '`Date` object',
      'Formatting dates',
      'Timestamps & time zones',
      '`Intl.DateTimeFormat`',
    ],
  },
  {
    day: 23,
    title: 'Web APIs & Browser Features',
    topics: [
      '`window` & `document` objects',
      'Geolocation API',
      '`IntersectionObserver`',
      '`requestAnimationFrame`',
    ],
  },
  {
    day: 24,
    title: 'JavaScript Modules & Bundling',
    topics: [
      'ES modules vs CommonJS',
      'Dynamic imports',
      'Introduction to Webpack / Vite',
      'Tree shaking basics',
    ],
  },
  {
    day: 25,
    title: 'Performance & Optimization',
    topics: [
      'Debouncing & throttling',
      'Memory leaks & garbage collection',
      'Lazy loading scripts',
      'Measuring performance (Lighthouse)',
    ],
  },
  {
    day: 26,
    title: 'Testing & Debugging Tools',
    topics: [
      'Unit testing with Jest',
      'Writing test cases',
      'Using React Testing Library (if applicable)',
      'Chrome DevTools for performance',
    ],
  },
  {
    day: 27,
    title: 'Final Project – Build a Real App',
    topics: [
      'Build a small app (e.g., todo list, weather app)',
      'Combine all concepts: API, storage, DOM, async',
      'Write clean code (naming, modularisation)',
      'Deploy with GitHub Pages / Netlify',
    ],
  },
  {
    day: 28,
    title: 'Review, Polish & Next Steps',
    topics: [
      'Review all completed topics',
      'Refine your final project (add features, fix bugs)',
      'Explore advanced topics: TypeScript, Node.js basics',
      'Plan your next learning journey (React, Vue, etc.)',
    ],
  },
];

const STORAGE_KEY = 'js_detailed_roadmap_progress';

const weeks = [
  { name: 'Week 1', days: daysData.slice(0, 7) },
  { name: 'Week 2', days: daysData.slice(7, 14) },
  { name: 'Week 3', days: daysData.slice(14, 21) },
  { name: 'Week 4', days: daysData.slice(21, 28) },
];

const ThirtyDayPlanner = () => {
  const [checkedItems, setCheckedItems] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return {};
      }
    }
    return {};
  });

  const [activeWeek, setActiveWeek] = useState(0);
  const [confetti, setConfetti] = useState({ day: null, active: false });
  const dayRefs = useRef({});

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(checkedItems));
  }, [checkedItems]);

  const isDayCompleted = (dayIndex) => {
    const day = daysData[dayIndex];
    return day.topics.every((_, topicIdx) => checkedItems[`${dayIndex}-${topicIdx}`]);
  };

  const isDayUnlocked = (dayIndex) => {
    if (dayIndex === 0) return true;
    return isDayCompleted(dayIndex - 1);
  };

  const toggleTopic = (dayIndex, topicIndex) => {
    if (!isDayUnlocked(dayIndex)) return;
    const key = `${dayIndex}-${topicIndex}`;
    setCheckedItems((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  useEffect(() => {
    daysData.forEach((_, idx) => {
      if (isDayCompleted(idx) && !confetti.active && confetti.day !== idx) {
        setConfetti({ day: idx, active: true });
        setTimeout(() => setConfetti({ day: null, active: false }), 2000);
      }
    });
  }, [checkedItems, confetti]);

  const resetProgress = () => {
    if (window.confirm('Are you sure you want to reset all progress?')) {
      setCheckedItems({});
      localStorage.removeItem(STORAGE_KEY);
    }
  };

  const totalTopics = daysData.reduce((sum, day) => sum + day.topics.length, 0);
  const completedTopics = Object.values(checkedItems).filter(Boolean).length;
  const completionPercent = Math.round((completedTopics / totalTopics) * 100);

  const currentWeekDays = weeks[activeWeek].days;
  const weekTotalTopics = currentWeekDays.reduce((sum, day) => sum + day.topics.length, 0);
  const weekCompletedTopics = currentWeekDays.reduce((sum, day) => {
    const globalDayIndex = daysData.findIndex(d => d.day === day.day);
    const dayCompletedCount = day.topics.filter(
      (_, topicIdx) => checkedItems[`${globalDayIndex}-${topicIdx}`]
    ).length;
    return sum + dayCompletedCount;
  }, 0);
  const weekCompletionPercent = Math.round((weekCompletedTopics / weekTotalTopics) * 100);

  useEffect(() => {
    const firstUnlocked = currentWeekDays.find(day => {
      const globalDayIndex = daysData.findIndex(d => d.day === day.day);
      return isDayUnlocked(globalDayIndex);
    });
    if (firstUnlocked && dayRefs.current[firstUnlocked.day]) {
      dayRefs.current[firstUnlocked.day].scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [activeWeek, currentWeekDays]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-indigo-50 dark:from-gray-900 dark:via-purple-900 dark:to-indigo-900 relative overflow-x-hidden">
      {/* Safe background pattern – radial gradient dots */}
      <div
        className="absolute inset-0 opacity-10 pointer-events-none"
        style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, #9C92AC 1px, transparent 1px)', backgroundSize: '24px 24px' }}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 relative z-10">
        {/* Header */}
        <div className="mb-8 bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-2xl p-6 border border-white/50 dark:border-gray-700/50 shadow-2xl transition-all duration-300 hover:shadow-3xl">
          <div className="flex flex-wrap justify-between items-center gap-4">
            <div>
              <h1 className="text-4xl font-extrabold bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 dark:from-indigo-400 dark:via-purple-400 dark:to-pink-400 bg-clip-text text-transparent">
                📘 28‑Day JavaScript Mastery
              </h1>
              <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">
                Sequential learning: complete each day to unlock the next.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <div className="text-right">
                <div className="text-3xl font-mono font-bold text-indigo-600 dark:text-indigo-400">
                  {completionPercent}%
                </div>
                <div className="text-xs text-gray-500 dark:text-gray-400">
                  {completedTopics} / {totalTopics} topics
                </div>
              </div>
              <button
                onClick={resetProgress}
                className="px-4 py-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-600 dark:text-red-400 border border-red-500/20 transition-all duration-200 hover:scale-105 hover:shadow-md"
              >
                Reset All
              </button>
            </div>
          </div>
          <div className="mt-4 h-3 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 transition-all duration-500 ease-out"
              style={{ width: `${completionPercent}%` }}
            />
          </div>
        </div>

        {/* Tabs */}
        <div className="mb-8 flex flex-wrap gap-2 border-b border-gray-200 dark:border-gray-700">
          {weeks.map((week, idx) => (
            <button
              key={idx}
              onClick={() => setActiveWeek(idx)}
              className={`px-5 py-2.5 text-sm font-medium rounded-t-xl transition-all duration-200 ${
                activeWeek === idx
                  ? 'bg-white dark:bg-gray-800 text-indigo-600 dark:text-indigo-400 border-b-2 border-indigo-500 shadow-sm'
                  : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-white/30 dark:hover:bg-gray-800/30'
              }`}
            >
              {week.name}
            </button>
          ))}
        </div>

        {/* Week progress */}
        <div className="mb-6 flex flex-wrap justify-between items-center gap-3 bg-white/30 dark:bg-gray-800/30 backdrop-blur-sm rounded-xl p-3 transition-all duration-300 hover:bg-white/40 dark:hover:bg-gray-800/40">
          <div className="text-sm font-semibold text-gray-700 dark:text-gray-300">
            📍 {weeks[activeWeek].name} progress
          </div>
          <div className="flex items-center gap-2">
            <div className="text-sm font-mono font-bold text-indigo-600 dark:text-indigo-400">
              {weekCompletionPercent}%
            </div>
            <div className="w-32 h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-indigo-500 to-emerald-500 transition-all duration-300"
                style={{ width: `${weekCompletionPercent}%` }}
              />
            </div>
            <div className="text-xs text-gray-500 dark:text-gray-400">
              {weekCompletedTopics}/{weekTotalTopics}
            </div>
          </div>
        </div>

        {/* Days grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {currentWeekDays.map((day) => {
            const globalDayIndex = daysData.findIndex(d => d.day === day.day);
            const dayCompleted = isDayCompleted(globalDayIndex);
            const dayUnlocked = isDayUnlocked(globalDayIndex);
            const dayProgress = day.topics.filter(
              (_, topicIdx) => checkedItems[`${globalDayIndex}-${topicIdx}`]
            ).length;

            return (
              <div
                key={globalDayIndex}
                ref={el => (dayRefs.current[day.day] = el)}
                className={`group relative overflow-hidden rounded-2xl transition-all duration-500 ${
                  !dayUnlocked ? 'opacity-60 filter grayscale-[0.2]' : 'hover:scale-[1.02] hover:shadow-2xl'
                } ${
                  dayCompleted
                    ? 'bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-900/30 dark:to-teal-900/30 border border-emerald-200 dark:border-emerald-800'
                    : 'bg-white/70 dark:bg-gray-800/70 backdrop-blur-md border border-white/50 dark:border-gray-700/50'
                }`}
              >
                {dayUnlocked && (
                  <div className="absolute inset-0 rounded-2xl p-[1px] bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
                )}
                
                <div className="relative p-5">
                  <div className="flex justify-between items-start mb-4">
                    <h3 className="text-lg font-bold flex items-center gap-2">
                      <span className={`${
                        dayCompleted
                          ? 'bg-gradient-to-r from-emerald-500 to-teal-500'
                          : 'bg-gradient-to-r from-indigo-500 to-purple-500'
                      } text-white w-8 h-8 rounded-full inline-flex items-center justify-center text-sm font-mono shadow-md transition-all duration-300 group-hover:scale-110`}>
                        {day.day}
                      </span>
                      <span className="text-gray-800 dark:text-gray-200">{day.title}</span>
                      {!dayUnlocked && (
                        <span className="ml-2 text-gray-400 dark:text-gray-500 animate-pulse" title="Complete previous day to unlock">
                          🔒
                        </span>
                      )}
                    </h3>
                    <div className="text-xs font-mono font-semibold text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-700/50 px-2 py-1 rounded-full transition-all duration-200 group-hover:bg-gray-200 dark:group-hover:bg-gray-700">
                      {dayProgress}/{day.topics.length}
                    </div>
                  </div>

                  <ul className="space-y-2.5">
                    {day.topics.map((topic, topicIdx) => {
                      const isChecked = !!checkedItems[`${globalDayIndex}-${topicIdx}`];
                      const disabled = !dayUnlocked;
                      return (
                        <li key={topicIdx} className="flex items-start gap-2 text-sm transition-all duration-200 hover:translate-x-1">
                          <label className={`relative inline-flex items-center ${disabled ? 'cursor-not-allowed' : 'cursor-pointer'}`}>
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={() => toggleTopic(globalDayIndex, topicIdx)}
                              disabled={disabled}
                              className="sr-only peer"
                            />
                            <div className={`w-4 h-4 rounded border-2 flex items-center justify-center transition-all duration-200 ${
                              disabled
                                ? 'border-gray-300 dark:border-gray-600 bg-gray-100 dark:bg-gray-700'
                                : 'border-gray-300 dark:border-gray-600 peer-checked:border-indigo-500 peer-checked:bg-indigo-500 hover:scale-110'
                            }`}>
                              {isChecked && !disabled && (
                                <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
                                </svg>
                              )}
                            </div>
                          </label>
                          <span
                            className={`flex-1 ${
                              isChecked && !disabled
                                ? 'line-through text-gray-400 dark:text-gray-500'
                                : 'text-gray-700 dark:text-gray-300'
                            } ${disabled ? 'text-gray-400 dark:text-gray-500' : ''}`}
                          >
                            {topic}
                          </span>
                        </li>
                      );
                    })}
                  </ul>

                  {dayCompleted && dayUnlocked && (
                    <div className="mt-4 pt-3 border-t border-emerald-200 dark:border-emerald-800/50 text-emerald-600 dark:text-emerald-400 text-xs flex items-center gap-1 font-medium animate-bounce">
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      Day completed!
                    </div>
                  )}
                  {!dayUnlocked && (
                    <div className="mt-4 pt-3 border-t border-gray-200 dark:border-gray-700 text-amber-600 dark:text-amber-400 text-xs flex items-center gap-1 animate-pulse">
                      <span>🔒</span> Complete day {day.day - 1} first to unlock
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Confetti celebration */}
        {confetti.active && (
          <div className="fixed inset-0 pointer-events-none z-50 flex items-center justify-center">
            <div className="absolute inset-0 bg-gradient-to-r from-yellow-400 via-orange-500 to-red-500 opacity-20 animate-pulse" />
            <div className="text-4xl animate-bounce">🎉✨🎊</div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ThirtyDayPlanner;