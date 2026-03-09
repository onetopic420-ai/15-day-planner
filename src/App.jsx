import { BrowserRouter, Routes, Route, NavLink } from "react-router-dom";
import { useState, useEffect } from "react";
import { Toaster } from "react-hot-toast";
import Home from "./pages/Home";
import JavaScriptRoadmap from "./pages/JavaScriptRoadmap";
import History from "./pages/History";
import Quran from "./pages/Quran";
import DailyActivity from "./pages/DailyActivity";
import DailyRoutine from "./pages/DailyRoutine";
import RoadmapGuide from "./pages/RoadmapGuide";
import LearningRoadmap from "./pages/LearningRoadmap";
import LifeProgress from "./pages/LifeProgress"; // ✅ renamed from LifeTimer
import {
  HomeIcon,
  BookOpenIcon,
  ClockIcon,
  SunIcon,
  MoonIcon,
  ClipboardDocumentCheckIcon,
  CheckCircleIcon,
  MapIcon,
  AcademicCapIcon,
} from "@heroicons/react/24/outline";

function App() {
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem("darkMode");
    return saved ? JSON.parse(saved) : window.matchMedia("(prefers-color-scheme: dark)").matches;
  });

  const [customBgColor, setCustomBgColor] = useState(() => {
    return localStorage.getItem("customBgColor") || "";
  });

  const [showColorPicker, setShowColorPicker] = useState(false);

  const presetColors = [
    { name: "Default Light", value: "#f9fafb" },
    { name: "Default Dark", value: "#111827" },
    { name: "Soft Blue", value: "#e6f0fa" },
    { name: "Warm Beige", value: "#faf0e6" },
    { name: "Mint Green", value: "#e6f7e6" },
    { name: "Lavender", value: "#f0e6f7" },
    { name: "Peach", value: "#ffe6d5" },
    { name: "Islamic Green", value: "#2e7d32" },
  ];

  const toggleDarkMode = () => {
    setDarkMode(prev => !prev);
  };

  useEffect(() => {
    localStorage.setItem("darkMode", JSON.stringify(darkMode));
    if (darkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [darkMode]);

  useEffect(() => {
    localStorage.setItem("customBgColor", customBgColor);
  }, [customBgColor]);

  const handleColorSelect = (color) => {
    setCustomBgColor(color);
    setShowColorPicker(false);
  };

  const clearCustomColor = () => {
    setCustomBgColor("");
    setShowColorPicker(false);
  };

  const isDarkBackground = (color) => {
    if (!color) return darkMode;
    const hex = color.replace('#', '');
    const r = parseInt(hex.substring(0, 2), 16);
    const g = parseInt(hex.substring(2, 4), 16);
    const b = parseInt(hex.substring(4, 6), 16);
    const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    return luminance < 0.5;
  };

  const mainBgStyle = customBgColor
    ? { backgroundColor: customBgColor }
    : {};

  const navLinkClass = ({ isActive }) => {
    const base = "flex items-center space-x-1 px-3 py-2 rounded-md transition-all duration-200";
    const active = "text-blue-600 bg-blue-50 dark:text-blue-400 dark:bg-blue-900/30";
    const inactive = "text-gray-600 hover:text-blue-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:text-blue-400 dark:hover:bg-gray-800";
    return `${base} ${isActive ? active : inactive}`;
  };

  const QuranIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.042A8.967 8.967 0 0 0 6 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 0 1 6 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 0 1 6-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0 0 18 18a8.967 8.967 0 0 0-6 2.292m0-14.25v14.25" />
    </svg>
  );

  return (
    <BrowserRouter>
      <Toaster position="top-right" reverseOrder={false} />

      <div
        className={`min-h-screen transition-colors duration-300 ${
          !customBgColor ? (darkMode ? 'bg-gray-900' : 'bg-gray-50') : ''
        }`}
        style={mainBgStyle}
      >
        <nav className="bg-white dark:bg-gray-800 shadow-sm sticky top-0 z-10 transition-colors duration-300">
          <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
            <h1 className="text-xl font-bold text-blue-600 dark:text-blue-400">StudyFlow</h1>

            <div className="flex items-center space-x-2">
              <NavLink to="/" className={navLinkClass}>
                <HomeIcon className="w-5 h-5" />
                <span className="hidden sm:inline">Home</span>
              </NavLink>
              <NavLink to="/javascript" className={navLinkClass}>
                <BookOpenIcon className="w-5 h-5" />
                <span className="hidden sm:inline">JavaScript</span>
              </NavLink>
              <NavLink to="/history" className={navLinkClass}>
                <ClockIcon className="w-5 h-5" />
                <span className="hidden sm:inline">History</span>
              </NavLink>
              <NavLink to="/quran" className={navLinkClass}>
                <QuranIcon />
                <span className="hidden sm:inline">কুরআন</span>
              </NavLink>
              <NavLink to="/activity" className={navLinkClass}>
                <ClipboardDocumentCheckIcon className="w-5 h-5" />
                <span className="hidden sm:inline">কার্যকলাপ</span>
              </NavLink>
              <NavLink to="/routine" className={navLinkClass}>
                <CheckCircleIcon className="w-5 h-5" />
                <span className="hidden sm:inline">রুটিন</span>
              </NavLink>
              <NavLink to="/roadmap" className={navLinkClass}>
                <MapIcon className="w-5 h-5" />
                <span className="hidden sm:inline">রোডম্যাপ</span>
              </NavLink>
              <NavLink to="/learning" className={navLinkClass}>
                <AcademicCapIcon className="w-5 h-5" />
                <span className="hidden sm:inline">লার্নিং হাব</span>
              </NavLink>
              {/* Life Progress link – icon kept as clock */}
              <NavLink to="/life" className={navLinkClass}>
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
                </svg>
                <span className="hidden sm:inline">লাইফ টাইম</span>
              </NavLink>

              <div className="relative">
                <button
                  onClick={() => setShowColorPicker(!showColorPicker)}
                  className="p-2 rounded-md text-gray-600 hover:text-blue-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:text-blue-400 dark:hover:bg-gray-700 transition-colors duration-200"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9.53 16.122a3 3 0 0 0-5.78 1.128 2.25 2.25 0 0 1-2.4 2.245 4.5 4.5 0 0 0 8.4-2.245c0-.399-.078-.78-.22-1.128Zm0 0a15.998 15.998 0 0 0 3.388-1.62m-5.043-.025a15.994 15.994 0 0 1 1.622-3.395m3.42 3.42a15.995 15.995 0 0 0 4.764-4.648l3.876-5.814a1.151 1.151 0 0 0-1.597-1.597L14.146 6.32a15.996 15.996 0 0 0-4.649 4.763m3.42 3.42a6.776 6.776 0 0 0-3.42-3.42" />
                  </svg>
                </button>

                {showColorPicker && (
                  <div className="absolute right-0 mt-2 w-64 bg-white dark:bg-gray-800 rounded-lg shadow-lg p-4 border border-gray-200 dark:border-gray-700 z-20">
                    <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                      ব্যাকগ্রাউন্ড রঙ নির্বাচন করুন
                    </h3>
                    <div className="grid grid-cols-4 gap-2 mb-3">
                      {presetColors.map((preset) => (
                        <button
                          key={preset.value}
                          className="w-8 h-8 rounded-full border-2 border-transparent hover:border-blue-500 focus:outline-none focus:border-blue-500"
                          style={{ backgroundColor: preset.value }}
                          onClick={() => handleColorSelect(preset.value)}
                          title={preset.name}
                        />
                      ))}
                    </div>
                    <div className="mb-3">
                      <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">
                        কাস্টম রঙ
                      </label>
                      <input
                        type="color"
                        value={customBgColor || "#f9fafb"}
                        onChange={(e) => setCustomBgColor(e.target.value)}
                        className="w-full h-8 cursor-pointer"
                      />
                    </div>
                    {customBgColor && (
                      <button
                        onClick={clearCustomColor}
                        className="w-full text-sm text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300"
                      >
                        ডিফল্টে রিসেট করুন
                      </button>
                    )}
                  </div>
                )}
              </div>

              <button
                onClick={toggleDarkMode}
                className="p-2 rounded-md text-gray-600 hover:text-blue-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:text-blue-400 dark:hover:bg-gray-700 transition-colors duration-200"
              >
                {darkMode ? (
                  <SunIcon className="w-5 h-5" />
                ) : (
                  <MoonIcon className="w-5 h-5" />
                )}
              </button>
            </div>
          </div>
        </nav>

        <main className={`max-w-7xl mx-auto px-4 py-8 animate-fadeIn ${
          customBgColor && isDarkBackground(customBgColor) ? 'text-white' : 'text-gray-900'
        }`}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/javascript" element={<JavaScriptRoadmap />} />
            <Route path="/history" element={<History />} />
            <Route path="/quran" element={<Quran />} />
            <Route path="/activity" element={<DailyActivity />} />
            <Route path="/routine" element={<DailyRoutine />} />
            <Route path="/roadmap" element={<RoadmapGuide />} />
            <Route path="/learning" element={<LearningRoadmap />} />
            <Route path="/life" element={<LifeProgress />} /> {/* ✅ updated component */}
          </Routes>
        </main>

        <footer className={`text-center py-6 text-sm border-t transition-colors duration-300 ${
          customBgColor
            ? (isDarkBackground(customBgColor)
                ? 'text-gray-300 border-gray-700'
                : 'text-gray-500 border-gray-200')
            : 'text-gray-500 dark:text-gray-400 border-gray-200 dark:border-gray-700'
        }`}>
          <p>© {new Date().getFullYear()} StudyFlow. শিখুন স্মার্টলি।</p>
        </footer>
      </div>
    </BrowserRouter>
  );
}

export default App;