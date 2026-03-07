import { useState, useEffect } from "react";
import { TrashIcon } from "@heroicons/react/24/outline";

// ডেট ফরম্যাট করার ফাংশন (আলাদা ফাইল ছাড়া)
const formatDateTime = (isoString) => {
  const date = new Date(isoString);
  return date.toLocaleString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

export default function History() {
  // লোকালস্টোরেজ থেকে হিস্টোরি লোড
  const [history, setHistory] = useState(() => {
    try {
      const saved = localStorage.getItem("history");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // হিস্টোরি পরিবর্তন হলে localStorage আপডেট
  useEffect(() => {
    localStorage.setItem("history", JSON.stringify(history));
  }, [history]);

  const clearHistory = () => setHistory([]);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-3xl font-bold text-gray-800">History</h2>
        <button
          onClick={clearHistory}
          className="flex items-center gap-2 bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg"
        >
          <TrashIcon className="w-5 h-5" /> Clear History
        </button>
      </div>

      {history.length === 0 ? (
        <div className="bg-white rounded-xl shadow-md p-6 text-center text-gray-500">
          No history yet. Complete a Pomodoro session or a task to see it here.
        </div>
      ) : (
        <div className="space-y-3">
          {history.map((entry) => (
            <div
              key={entry.id}
              className="bg-white rounded-xl shadow-md p-4 flex items-center justify-between"
            >
              <div>
                <p className="font-medium">
                  {entry.type === "pomodoro" ? "🍅 Pomodoro completed" : "✅ Task completed"}
                  {entry.type === "task" && `: ${entry.taskText}`}
                </p>
                <p className="text-sm text-gray-500">{formatDateTime(entry.completedAt)}</p>
              </div>
              {entry.type === "pomodoro" && (
                <span className="bg-blue-100 text-blue-800 text-sm px-3 py-1 rounded-full">
                  {entry.duration} min
                </span>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}