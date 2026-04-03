import React, { useState, useEffect } from 'react';

const NotesContainer = () => {
  const [notes, setNotes] = useState('');
  const [saved, setSaved] = useState(false);
  const [characterCount, setCharacterCount] = useState(0);

  // Load notes from localStorage on mount
  useEffect(() => {
    const storedNotes = localStorage.getItem('userNotes');
    if (storedNotes) {
      setNotes(storedNotes);
      setCharacterCount(storedNotes.length);
    }
  }, []);

  // Auto-save to localStorage whenever notes change
  useEffect(() => {
    localStorage.setItem('userNotes', notes);
    setCharacterCount(notes.length);
    setSaved(true);
    const timer = setTimeout(() => setSaved(false), 1500);
    return () => clearTimeout(timer);
  }, [notes]);

  const handleClear = () => {
    if (window.confirm('Are you sure you want to clear all notes?')) {
      setNotes('');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div className="relative bg-white/40 dark:bg-gray-800/40 backdrop-blur-lg rounded-2xl shadow-xl border border-white/40 dark:border-gray-700/40 p-6 md:p-8 transition-all">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
          <div>
            <h2 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-indigo-500 to-purple-600 dark:from-indigo-400 dark:to-purple-400 bg-clip-text text-transparent flex items-center gap-2">
              <i className="fas fa-book-open"></i>
              My Notes
            </h2>
            <p className="text-gray-600 dark:text-gray-400 text-sm mt-1">
              Write down ideas, reminders, or code snippets — everything is saved automatically.
            </p>
          </div>
          <div className="flex gap-3">
            <div className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1">
              <i className="fas fa-keyboard"></i>
              {characterCount} characters
            </div>
            <button
              onClick={handleClear}
              className="bg-white/60 dark:bg-gray-700/60 hover:bg-red-100 dark:hover:bg-red-900/30 text-gray-700 dark:text-gray-300 hover:text-red-600 dark:hover:text-red-400 px-3 py-1.5 rounded-xl text-sm font-medium transition-all border border-white/30 dark:border-gray-600/30"
            >
              <i className="fas fa-trash-alt mr-1"></i>
              Clear
            </button>
          </div>
        </div>

        {/* Save indicator */}
        {saved && (
          <div className="absolute top-4 right-4 bg-emerald-100 dark:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300 text-xs px-2 py-1 rounded-full flex items-center gap-1 animate-pulse">
            <i className="fas fa-check-circle"></i>
            Saved
          </div>
        )}

        {/* Textarea */}
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Start writing your notes here... ✍️"
          className="w-full h-96 p-4 bg-white/60 dark:bg-gray-900/60 backdrop-blur-sm border border-white/50 dark:border-gray-700/50 rounded-xl text-gray-800 dark:text-gray-200 placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-400 dark:focus:ring-indigo-500 focus:border-transparent resize-y font-mono text-sm leading-relaxed"
        />

        {/* Footer tips */}
        <div className="mt-4 flex flex-wrap justify-between items-center text-xs text-gray-500 dark:text-gray-400 gap-2">
          <div className="flex items-center gap-2">
            <i className="fas fa-database text-emerald-500"></i>
            <span>Auto‑saved in your browser (localStorage)</span>
          </div>
          <div className="flex items-center gap-2">
            <i className="fas fa-moon"></i>
            <span>Notes persist across tabs and sessions</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NotesContainer;