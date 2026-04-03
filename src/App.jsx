import React, { useState, useEffect } from 'react';

// Import your roadmaps
import JavaScriptRoadmap from './components/JavaScriptRoadmap';   // original JS roadmap
import ThirtyDayPlanner from './components/ThirtyDayPlanner';     // 30‑day detailed planner
import ReactRoadmap from './components/ReactRoadmap';             // React roadmap
import EnglishRoadmap from './components/EnglishRoadmap';         // English roadmap
import NotesContainer from './components/NotesContainer';         // Notes component (now active)

function App() {
  const [activeTab, setActiveTab] = useState(() => {
    // Read from localStorage if you want to remember the last tab
    const saved = localStorage.getItem('activeTab');
    // Include 'notes' in the allowed tabs
    return saved && ['js', '30day', 'react', 'eng', 'notes'].includes(saved) ? saved : 'js';
  });
  
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem('theme');
    // If saved, use it; else use system preference
    return saved === 'dark' || (!saved && window.matchMedia('(prefers-color-scheme: dark)').matches);
  });

  // Apply dark mode class and save preference
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [darkMode]);

  // Save active tab when it changes
  useEffect(() => {
    localStorage.setItem('activeTab', activeTab);
  }, [activeTab]);

  const toggleDarkMode = () => setDarkMode(prev => !prev);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-gray-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 transition-colors duration-300">
      {/* Hero Section */}
      <div className="relative overflow-hidden bg-gradient-to-r from-indigo-50/40 via-white to-emerald-50/40 dark:from-gray-800/40 dark:via-gray-700/40 dark:to-gray-800/40 border-b border-white/40 dark:border-gray-700/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 md:py-10 relative z-2">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-5">
            <div>
              <div className="flex items-center gap-3 flex-wrap">
                <div className="bg-white/50 dark:bg-gray-700/50 backdrop-blur-md p-2 rounded-2xl shadow-sm border border-white dark:border-gray-600">
                  <i className="fas fa-bolt text-3xl text-indigo-500"></i>
                </div>
                <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight bg-gradient-to-r from-slate-800 via-indigo-700 to-emerald-700 dark:from-gray-100 dark:via-indigo-300 dark:to-emerald-300 bg-clip-text text-transparent">
                  15-Day <span className="underline decoration-indigo-300/50">Renaissance</span> Dashboard
                </h1>
              </div>
              <p className="text-gray-500 dark:text-gray-400 mt-3 max-w-2xl text-sm md:text-base flex items-center gap-2">
                <i className="fas fa-cloud-moon text-indigo-300 dark:text-indigo-400"></i> 
                Build JS & React projects + absorb English grammar — progress auto-saved with magical persistence ✨
              </p>
            </div>
            <div className="flex gap-3">
              <div className="flex gap-2 bg-white/40 dark:bg-gray-800/40 backdrop-blur-sm px-4 py-2 rounded-2xl border border-white/50 dark:border-gray-700/50 shadow-sm">
                <i className="fas fa-database text-emerald-500"></i>
                <span className="text-xs font-mono font-medium text-gray-600 dark:text-gray-300">localStorage sync</span>
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
              </div>
              <button
                onClick={toggleDarkMode}
                className="bg-white/40 dark:bg-gray-800/40 backdrop-blur-sm px-3 py-2 rounded-2xl border border-white/50 dark:border-gray-700/50 shadow-sm hover:bg-white/60 dark:hover:bg-gray-700/60 transition-all"
                aria-label="Toggle dark mode"
              >
                {darkMode ? (
                  <i className="fas fa-sun text-yellow-500 text-xl"></i>
                ) : (
                  <i className="fas fa-moon text-indigo-500 text-xl"></i>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs – now includes the Notes tab */}
      <div className="sticky top-0 z-20 backdrop-blur-xl bg-white/70 dark:bg-gray-800/70 border-b border-white/40 dark:border-gray-700/40 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex justify-center sm:justify-start space-x-3 py-3 overflow-x-auto scrollbar-thin">
            <button
              onClick={() => setActiveTab('js')}
              className={`px-6 py-2.5 rounded-2xl text-sm md:text-base font-semibold transition-all duration-300 flex items-center gap-2 whitespace-nowrap backdrop-blur-sm ${
                activeTab === 'js'
                  ? 'bg-gradient-to-r from-indigo-500 to-indigo-600 text-white shadow-lg shadow-indigo-200/50 dark:shadow-indigo-900/30 scale-[1.02]'
                  : 'bg-white/40 dark:bg-gray-700/40 text-gray-600 dark:text-gray-300 hover:bg-white/80 dark:hover:bg-gray-600/80 hover:text-indigo-600 dark:hover:text-indigo-400 border border-gray-200/30 dark:border-gray-600/30'
              }`}
            >
              <i className="fab fa-js text-sm"></i>
              <span>JavaScript</span>
            </button>
            <button
              onClick={() => setActiveTab('30day')}
              className={`px-6 py-2.5 rounded-2xl text-sm md:text-base font-semibold transition-all duration-300 flex items-center gap-2 whitespace-nowrap backdrop-blur-sm ${
                activeTab === '30day'
                  ? 'bg-gradient-to-r from-purple-500 to-indigo-600 text-white shadow-lg shadow-purple-200/50 dark:shadow-purple-900/30 scale-[1.02]'
                  : 'bg-white/40 dark:bg-gray-700/40 text-gray-600 dark:text-gray-300 hover:bg-white/80 dark:hover:bg-gray-600/80 hover:text-purple-600 dark:hover:text-purple-400 border border-gray-200/30 dark:border-gray-600/30'
              }`}
            >
              <i className="fas fa-calendar-alt text-sm"></i>
              <span>30‑Day Planner</span>
            </button>
            <button
              onClick={() => setActiveTab('react')}
              className={`px-6 py-2.5 rounded-2xl text-sm md:text-base font-semibold transition-all duration-300 flex items-center gap-2 whitespace-nowrap backdrop-blur-sm ${
                activeTab === 'react'
                  ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-lg shadow-cyan-200/50 dark:shadow-cyan-900/30 scale-[1.02]'
                  : 'bg-white/40 dark:bg-gray-700/40 text-gray-600 dark:text-gray-300 hover:bg-white/80 dark:hover:bg-gray-600/80 hover:text-cyan-600 dark:hover:text-cyan-400 border border-gray-200/30 dark:border-gray-600/30'
              }`}
            >
              <i className="fab fa-react text-sm"></i>
              <span>React</span>
            </button>
            <button
              onClick={() => setActiveTab('eng')}
              className={`px-6 py-2.5 rounded-2xl text-sm md:text-base font-semibold transition-all duration-300 flex items-center gap-2 whitespace-nowrap backdrop-blur-sm ${
                activeTab === 'eng'
                  ? 'bg-gradient-to-r from-emerald-500 to-emerald-600 text-white shadow-lg shadow-emerald-200/50 dark:shadow-emerald-900/30 scale-[1.02]'
                  : 'bg-white/40 dark:bg-gray-700/40 text-gray-600 dark:text-gray-300 hover:bg-white/80 dark:hover:bg-gray-600/80 hover:text-emerald-600 dark:hover:text-emerald-400 border border-gray-200/30 dark:border-gray-600/30'
              }`}
            >
              <i className="fas fa-language text-sm"></i>
              <span>English Grammar</span>
            </button>

            {/* Notes tab – now active */}
            <button
              onClick={() => setActiveTab('notes')}
              className={`px-6 py-2.5 rounded-2xl text-sm md:text-base font-semibold transition-all duration-300 flex items-center gap-2 whitespace-nowrap backdrop-blur-sm ${
                activeTab === 'notes'
                  ? 'bg-gradient-to-r from-orange-500 to-amber-600 text-white shadow-lg shadow-orange-200/50 dark:shadow-orange-900/30 scale-[1.02]'
                  : 'bg-white/40 dark:bg-gray-700/40 text-gray-600 dark:text-gray-300 hover:bg-white/80 dark:hover:bg-gray-600/80 hover:text-orange-600 dark:hover:text-orange-400 border border-gray-200/30 dark:border-gray-600/30'
              }`}
            >
              <i className="fas fa-book-open text-sm"></i>
              <span>My Notes</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main content */}
      <main>
        {activeTab === 'js' && <JavaScriptRoadmap />}
        {activeTab === '30day' && <ThirtyDayPlanner />}
        {activeTab === 'react' && <ReactRoadmap />}
        {activeTab === 'eng' && <EnglishRoadmap />}
        {activeTab === 'notes' && <NotesContainer />}
      </main>

      {/* Footer */}
      <footer className="border-t border-white/40 dark:border-gray-700/40 bg-white/40 dark:bg-gray-800/40 backdrop-blur-sm mt-16 py-8 text-center text-gray-500 dark:text-gray-400 text-sm">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex flex-wrap justify-center gap-6 items-center">
            <p><i className="fas fa-rocket text-indigo-400 mr-1"></i> Consistency over intensity — check days as you conquer</p>
            <p className="text-xs flex gap-1"><i className="fas fa-palette"></i> Designed with modern glassmorphism & motion</p>
          </div>
          <p className="text-xs mt-3 opacity-70">⚡ Every checkmark stays in your browser — revisit anytime, celebrate your growth.</p>
        </div>
      </footer>
    </div>
  );
}

export default App;