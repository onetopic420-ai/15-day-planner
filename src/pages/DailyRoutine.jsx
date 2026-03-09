import { useState, useEffect, useMemo, useCallback } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, PieChart, Pie, Cell, LineChart, Line, ResponsiveContainer } from 'recharts';

// ------------------- কাস্টম হুক -------------------
const useLocalStorage = (key, initialValue) => {
  const [storedValue, setStoredValue] = useState(() => {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.error(error);
      return initialValue;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(storedValue));
    } catch (error) {
      console.error(error);
    }
  }, [key, storedValue]);
  return [storedValue, setStoredValue];
};

// ফিক্সড: টাইমজোন ইস্যু ছাড়াই আজকের তারিখ বের করা
const useTodayDate = () => {
  const getToday = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };
  const [today] = useState(getToday);
  return today;
};

// ------------------- টাইম স্লট কম্পোনেন্ট -------------------
const TimeSlot = ({ slot, index, onChange, onDelete, showDelete }) => {
  return (
    <div className="bg-gray-50 dark:bg-gray-800/50 rounded-xl p-4 border border-gray-200 dark:border-gray-700 relative">
      {showDelete && (
        <button
          onClick={() => onDelete(index)}
          className="absolute top-2 right-2 text-gray-400 hover:text-red-500 transition"
          title="স্লট মুছুন"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
        </button>
      )}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
        <div className="md:col-span-2">
          <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">নাম</label>
          <input
            type="text"
            value={slot.name || ''}
            onChange={(e) => onChange(index, 'name', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200 text-sm"
            placeholder="যেমন: সকাল"
          />
        </div>
        <div className="md:col-span-2">
          <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">শুরু</label>
          <input
            type="time"
            value={slot.start || ''}
            onChange={(e) => onChange(index, 'start', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200 text-sm"
          />
        </div>
        <div className="md:col-span-2">
          <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">শেষ</label>
          <input
            type="time"
            value={slot.end || ''}
            onChange={(e) => onChange(index, 'end', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200 text-sm"
          />
        </div>
        <div className="md:col-span-3">
          <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">কাজ (বাংলা)</label>
          <input
            type="text"
            value={slot.taskBn || ''}
            onChange={(e) => onChange(index, 'taskBn', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200 text-sm"
            placeholder="যা করবেন"
          />
        </div>
        <div className="md:col-span-3">
          <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Task (English)</label>
          <input
            type="text"
            value={slot.taskEn || ''}
            onChange={(e) => onChange(index, 'taskEn', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200 text-sm"
            placeholder="What to do"
          />
        </div>
      </div>
      <div className="mt-3 flex items-center">
        <input
          type="checkbox"
          id={`slot-${index}-done`}
          checked={slot.completed || false}
          onChange={(e) => onChange(index, 'completed', e.target.checked)}
          className="w-4 h-4 text-green-600 rounded border-gray-300 focus:ring-green-500"
        />
        <label htmlFor={`slot-${index}-done`} className="ml-2 text-sm text-gray-700 dark:text-gray-300">
          সম্পন্ন হয়েছে
        </label>
      </div>
    </div>
  );
};

// ------------------- নামাজের সময় ইনপুট কম্পোনেন্ট -------------------
const SalahTimesCard = ({ times, onChange }) => {
  const prayers = [
    { key: 'fajr', label: 'ফজর', default: '05:00' },
    { key: 'dhuhr', label: 'যোহর', default: '12:30' },
    { key: 'asr', label: 'আসর', default: '16:00' },
    { key: 'maghrib', label: 'মাগরিব', default: '18:45' },
    { key: 'isha', label: 'ইশা', default: '20:15' },
  ];
  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-6 mb-6 border border-gray-200 dark:border-gray-700">
      <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-200 mb-4 flex items-center">
        <span className="mr-2">🕌</span> নামাজের সময় / Salah Times
      </h3>
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {prayers.map(prayer => (
          <div key={prayer.key}>
            <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">
              {prayer.label}
            </label>
            <input
              type="time"
              value={times[prayer.key] || prayer.default}
              onChange={(e) => onChange(prayer.key, e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200 text-sm"
            />
          </div>
        ))}
      </div>
    </div>
  );
};

// ------------------- টাস্ক টেমপ্লেট ম্যানেজার -------------------
const TaskTemplateManager = ({ templates, onAdd, onUpdate, onDelete }) => {
  const [newTemplate, setNewTemplate] = useState({
    name: '',
    start: '00:00',
    end: '01:00',
    taskBn: '',
    taskEn: '',
  });
  const [editingIndex, setEditingIndex] = useState(null);
  const handleInputChange = (field, value) => {
    setNewTemplate(prev => ({ ...prev, [field]: value }));
  };
  const handleSave = () => {
    if (!newTemplate.name.trim()) {
      alert('টেমপ্লেটের নাম দিন');
      return;
    }
    if (editingIndex !== null) {
      onUpdate(editingIndex, newTemplate);
      setEditingIndex(null);
    } else {
      onAdd(newTemplate);
    }
    setNewTemplate({ name: '', start: '00:00', end: '01:00', taskBn: '', taskEn: '' });
  };
  const handleEdit = (index) => {
    setNewTemplate(templates[index]);
    setEditingIndex(index);
  };
  const handleCancel = () => {
    setNewTemplate({ name: '', start: '00:00', end: '01:00', taskBn: '', taskEn: '' });
    setEditingIndex(null);
  };
  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-6 mb-8 border border-gray-200 dark:border-gray-700">
      <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-200 mb-4 flex items-center">
        <span className="mr-2">📋</span> টাস্ক টেমপ্লেট / Task Templates
        <span className="text-xs font-normal text-gray-500 dark:text-gray-400 ml-2">
          (একবার তৈরি করুন, প্রতিদিন ব্যবহার করুন)
        </span>
      </h3>
      {/* টেমপ্লেট তালিকা */}
      {templates.length > 0 && (
        <div className="mb-6 space-y-2">
          {templates.map((tmpl, idx) => (
            <div key={idx} className="flex items-center justify-between bg-gray-50 dark:bg-gray-700/50 p-3 rounded-lg">
              <div>
                <span className="font-medium text-gray-800 dark:text-gray-200">{tmpl.name}</span>
                <span className="text-xs text-gray-500 dark:text-gray-400 ml-2">
                  {tmpl.start} - {tmpl.end}
                </span>
                {tmpl.taskBn && <span className="text-xs text-gray-600 dark:text-gray-400 ml-2">| {tmpl.taskBn}</span>}
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => handleEdit(idx)}
                  className="text-blue-600 hover:text-blue-700 dark:text-blue-400 text-sm"
                >
                  এডিট
                </button>
                <button
                  onClick={() => onDelete(idx)}
                  className="text-red-600 hover:text-red-700 dark:text-red-400 text-sm"
                >
                  ডিলিট
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
      {/* নতুন টেমপ্লেট ফর্ম */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-3 items-end">
        <div>
          <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">নাম *</label>
          <input
            type="text"
            value={newTemplate.name}
            onChange={(e) => handleInputChange('name', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-sm"
            placeholder="যেমন: ফজর নামাজ"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">শুরু</label>
          <input
            type="time"
            value={newTemplate.start}
            onChange={(e) => handleInputChange('start', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">শেষ</label>
          <input
            type="time"
            value={newTemplate.end}
            onChange={(e) => handleInputChange('end', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">বিবরণ (বাংলা)</label>
          <input
            type="text"
            value={newTemplate.taskBn}
            onChange={(e) => handleInputChange('taskBn', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-sm"
            placeholder="যা করবেন"
          />
        </div>
        <div className="flex gap-2">
          <button
            onClick={handleSave}
            className="flex-1 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm"
          >
            {editingIndex !== null ? 'আপডেট' : 'টেমপ্লেট যোগ করুন'}
          </button>
          {editingIndex !== null && (
            <button
              onClick={handleCancel}
              className="px-4 py-2 bg-gray-500 hover:bg-gray-600 text-white rounded-lg text-sm"
            >
              বাতিল
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

// ------------------- পরিসংখ্যান ও চার্ট কম্পোনেন্ট -------------------
const StatisticsCharts = ({ routines, formatDate, loadRoutine }) => {
  const [viewType, setViewType] = useState('weekly'); // weekly, monthly, calendar
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  // সাপ্তাহিক ডাটা
  const weeklyData = useMemo(() => {
    const dates = Object.keys(routines).sort().reverse().slice(0, 7);
    return dates.map(date => {
      const slots = routines[date]?.slots || [];
      const total = slots.length;
      const completed = slots.filter(s => s.completed).length;
      const percent = total ? Math.round((completed / total) * 100) : 0;
      return {
        date: formatDate(date).slice(0, 6), // সংক্ষিপ্ত তারিখ
        fullDate: date,
        percent,
        completed,
        total
      };
    }).reverse(); // ক্রমানুসারে
  }, [routines, formatDate]);
  // মাসিক ডাটা
  const monthlyData = useMemo(() => {
    const daysInMonth = new Date(selectedYear, selectedMonth + 1, 0).getDate();
    const data = [];
   
    for (let day = 1; day <= daysInMonth; day++) {
      const dateStr = `${selectedYear}-${String(selectedMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const slots = routines[dateStr]?.slots || [];
      const total = slots.length;
      const completed = slots.filter(s => s.completed).length;
      const percent = total ? Math.round((completed / total) * 100) : 0;
     
      data.push({
        day: day,
        percent,
        completed,
        total,
        date: dateStr
      });
    }
    return data;
  }, [routines, selectedMonth, selectedYear]);
  // বাদ পড়া কাজের পরিসংখ্যান
  const missedTasksStats = useMemo(() => {
    const taskMissCount = {};
   
    Object.entries(routines).forEach(([date, routine]) => {
      (routine.slots || []).forEach(slot => {
        if (!slot.completed) {
          const taskName = slot.name || 'নামবিহীন';
          taskMissCount[taskName] = (taskMissCount[taskName] || 0) + 1;
        }
      });
    });
    // সাজানো (সর্বোচ্চ থেকে নিম্ন)
    const sorted = Object.entries(taskMissCount)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([name, count]) => ({ name, count }));
    return sorted;
  }, [routines]);
  // ক্যালেন্ডার ভিউ
  const CalendarView = () => {
    const daysInMonth = new Date(selectedYear, selectedMonth + 1, 0).getDate();
    const firstDayOfMonth = new Date(selectedYear, selectedMonth, 1).getDay(); // 0 = রবিবার
   
    const weeks = [];
    let week = [];
   
    // প্রথম সপ্তাহের ফাঁকা দিন
    for (let i = 0; i < firstDayOfMonth; i++) {
      week.push(null);
    }
   
    // মাসের দিনগুলো
    for (let day = 1; day <= daysInMonth; day++) {
      const dateStr = `${selectedYear}-${String(selectedMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const slots = routines[dateStr]?.slots || [];
      const total = slots.length;
      const completed = slots.filter(s => s.completed).length;
      const percent = total ? Math.round((completed / total) * 100) : 0;
     
      let bgColor = 'bg-gray-100 dark:bg-gray-700';
      if (total > 0) {
        if (percent >= 80) bgColor = 'bg-green-100 dark:bg-green-900';
        else if (percent >= 50) bgColor = 'bg-yellow-100 dark:bg-yellow-900';
        else bgColor = 'bg-red-100 dark:bg-red-900';
      }
     
      week.push({ day, date: dateStr, percent, total, completed, bgColor });
     
      if (week.length === 7) {
        weeks.push(week);
        week = [];
      }
    }
   
    // শেষ সপ্তাহ বাকি থাকলে যোগ
    if (week.length > 0) {
      while (week.length < 7) {
        week.push(null);
      }
      weeks.push(week);
    }
    const weekDays = ['রবি', 'সোম', 'মঙ্গল', 'বুধ', 'বৃহঃ', 'শুক্র', 'শনি'];
    return (
      <div>
        <div className="flex justify-between items-center mb-4">
          <button
            onClick={() => {
              if (selectedMonth === 0) {
                setSelectedMonth(11);
                setSelectedYear(prev => prev - 1);
              } else {
                setSelectedMonth(prev => prev - 1);
              }
            }}
            className="px-3 py-1 bg-gray-200 dark:bg-gray-700 rounded"
          >
            ← পূর্ববর্তী
          </button>
          <h3 className="text-lg font-semibold">
            {new Date(selectedYear, selectedMonth).toLocaleDateString('bn-BD', { year: 'numeric', month: 'long' })}
          </h3>
          <button
            onClick={() => {
              if (selectedMonth === 11) {
                setSelectedMonth(0);
                setSelectedYear(prev => prev + 1);
              } else {
                setSelectedMonth(prev => prev + 1);
              }
            }}
            className="px-3 py-1 bg-gray-200 dark:bg-gray-700 rounded"
          >
            পরবর্তী →
          </button>
        </div>
        <div className="grid grid-cols-7 gap-1">
          {weekDays.map(day => (
            <div key={day} className="text-center text-xs font-medium py-2">
              {day}
            </div>
          ))}
         
          {weeks.map((week, weekIdx) => (
            week.map((day, dayIdx) => (
              <div
                key={`${weekIdx}-${dayIdx}`}
                className={`aspect-square p-1 text-xs rounded ${day?.bgColor || ''} ${
                  day ? 'cursor-pointer hover:ring-2 hover:ring-blue-500' : ''
                }`}
                onClick={() => day && loadRoutine(day.date)}
              >
                {day ? (
                  <>
                    <div className="font-medium">{day.day}</div>
                    <div className="text-[10px]">{day.percent}%</div>
                  </>
                ) : (
                  <div>&nbsp;</div>
                )}
              </div>
            ))
          ))}
        </div>
      </div>
    );
  };
  // চার্টের রঙ
  const COLORS = ['#22c55e', '#eab308', '#ef4444', '#3b82f6', '#a855f7', '#ec4899'];
  // ফিক্সড: চার্টগুলোকে রেস্পন্সিভ করা হয়েছে
  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-6 mb-8 border border-gray-200 dark:border-gray-700">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-200 flex items-center">
          <span className="mr-2">📊</span> পরিসংখ্যান ও চার্ট
        </h3>
        <div className="flex gap-2">
          <button
            onClick={() => setViewType('weekly')}
            className={`px-3 py-1 rounded text-sm ${viewType === 'weekly' ? 'bg-blue-600 text-white' : 'bg-gray-200 dark:bg-gray-700'}`}
          >
            সাপ্তাহিক
          </button>
          <button
            onClick={() => setViewType('monthly')}
            className={`px-3 py-1 rounded text-sm ${viewType === 'monthly' ? 'bg-blue-600 text-white' : 'bg-gray-200 dark:bg-gray-700'}`}
          >
            মাসিক
          </button>
          <button
            onClick={() => setViewType('calendar')}
            className={`px-3 py-1 rounded text-sm ${viewType === 'calendar' ? 'bg-blue-600 text-white' : 'bg-gray-200 dark:bg-gray-700'}`}
          >
            ক্যালেন্ডার
          </button>
          <button
            onClick={() => setViewType('missed')}
            className={`px-3 py-1 rounded text-sm ${viewType === 'missed' ? 'bg-blue-600 text-white' : 'bg-gray-200 dark:bg-gray-700'}`}
          >
            বাদ পড়া কাজ
          </button>
        </div>
      </div>
      {viewType === 'weekly' && (
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={weeklyData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis domain={[0, 100]} />
            <Tooltip />
            <Legend />
            <Bar dataKey="percent" fill="#22c55e" name="সম্পন্নের হার (%)" />
          </BarChart>
        </ResponsiveContainer>
      )}
      {viewType === 'monthly' && (
        <div>
          <div className="flex justify-between items-center mb-4">
            <button
              onClick={() => {
                if (selectedMonth === 0) {
                  setSelectedMonth(11);
                  setSelectedYear(prev => prev - 1);
                } else {
                  setSelectedMonth(prev => prev - 1);
                }
              }}
              className="px-2 py-1 bg-gray-200 dark:bg-gray-700 rounded"
            >
              ←
            </button>
            <span>{new Date(selectedYear, selectedMonth).toLocaleDateString('bn-BD', { year: 'numeric', month: 'long' })}</span>
            <button
              onClick={() => {
                if (selectedMonth === 11) {
                  setSelectedMonth(0);
                  setSelectedYear(prev => prev + 1);
                } else {
                  setSelectedMonth(prev => prev + 1);
                }
              }}
              className="px-2 py-1 bg-gray-200 dark:bg-gray-700 rounded"
            >
              →
            </button>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={monthlyData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="day" label={{ value: 'দিন', position: 'insideBottom', offset: -5 }} />
              <YAxis domain={[0, 100]} />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="percent" stroke="#22c55e" name="সম্পন্নের হার (%)" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
      {viewType === 'calendar' && <CalendarView />}
      {viewType === 'missed' && (
        <div>
          <h4 className="text-md font-medium mb-4">সর্বোচ্চ বাদ পড়া কাজ</h4>
          {missedTasksStats.length === 0 ? (
            <p className="text-gray-500 dark:text-gray-400">কোনো তথ্য নেই</p>
          ) : (
            <>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={missedTasksStats}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                    outerRadius={100}
                    dataKey="count"
                  >
                    {missedTasksStats.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <div className="mt-4 grid grid-cols-2 gap-2">
                {missedTasksStats.map((task, idx) => (
                  <div key={idx} className="flex justify-between text-sm">
                    <span>{task.name}</span>
                    <span className="font-bold text-red-500">{task.count} বার</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
};

// ------------------- নোটিফিকেশন ম্যানেজার -------------------
const NotificationManager = ({ slotList, salahTimes, today }) => {
  const [permission, setPermission] = useState(Notification.permission);
  const [notificationsEnabled, setNotificationsEnabled] = useState(
    localStorage.getItem('notificationsEnabled') === 'true'
  );
  // নোটিফিকেশন পারমিশন চাওয়া
  const requestPermission = () => {
    if (!('Notification' in window)) {
      alert('এই ব্রাউজার নোটিফিকেশন সাপোর্ট করে না');
      return;
    }
    Notification.requestPermission().then(perm => {
      setPermission(perm);
      if (perm === 'granted') {
        setNotificationsEnabled(true);
        localStorage.setItem('notificationsEnabled', 'true');
      }
    });
  };
  const toggleNotifications = () => {
    if (permission !== 'granted') {
      requestPermission();
    } else {
      setNotificationsEnabled(prev => {
        const newVal = !prev;
        localStorage.setItem('notificationsEnabled', newVal);
        return newVal;
      });
    }
  };
  // নোটিফিকেশন পাঠানোর ফাংশন
  const sendNotification = (title, body) => {
    if (notificationsEnabled && permission === 'granted') {
      new Notification(title, { body, icon: '/favicon.ico' });
    }
  };
  // প্রতি মিনিটে চেক করা
  useEffect(() => {
    if (!notificationsEnabled || permission !== 'granted') return;
    const checkTimes = () => {
      const now = new Date();
      const currentTimeMs = now.getTime();
      // নামাজের সময় চেক
      Object.entries(salahTimes).forEach(([prayer, time]) => {
        if (time) {
          const [hour, minute] = time.split(':').map(Number);
          const prayerTime = new Date();
          prayerTime.setHours(hour, minute, 0, 0);
          const prayerTimeMs = prayerTime.getTime();
          if (currentTimeMs >= prayerTimeMs && currentTimeMs < prayerTimeMs + 60000) {
            const prayerNames = { fajr: 'ফজর', dhuhr: 'যোহর', asr: 'আসর', maghrib: 'মাগরিব', isha: 'ইশা' };
            sendNotification(`🕌 ${prayerNames[prayer]} এর সময়`, `${prayerNames[prayer]} নামাজের সময় হয়েছে`);
          }
        }
      });
      // স্লটের সময় চেক (৫ মিনিট আগে)
      slotList.forEach(slot => {
        // ফিক্সড: স্লটের start আছে কিনা চেক করা হয়েছে
        if (!slot.completed && slot.start && slot.start.includes(':')) {
          const [hour, minute] = slot.start.split(':').map(Number);
          const slotTime = new Date();
          slotTime.setHours(hour, minute, 0, 0);
          const slotTimeMs = slotTime.getTime();
          const fiveMinBeforeMs = slotTimeMs - 5 * 60000;
          if (currentTimeMs >= fiveMinBeforeMs && currentTimeMs < fiveMinBeforeMs + 60000) {
            sendNotification(`⏰ ${slot.name} শুরু হতে ৫ মিনিট বাকি`, slot.taskBn || 'আপনার নির্ধারিত কাজ');
          }
        }
      });
    };
    // প্রথমবার চেক
    checkTimes();
    // প্রতি মিনিটে চেক
    const interval = setInterval(checkTimes, 60000);
    return () => clearInterval(interval);
  }, [notificationsEnabled, permission, salahTimes, slotList]);
  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-6 mb-6 border border-gray-200 dark:border-gray-700">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-200 flex items-center">
          <span className="mr-2">🔔</span> নোটিফিকেশন সেটিংস
        </h3>
        <button
          onClick={toggleNotifications}
          className={`px-4 py-2 rounded-lg transition ${
            notificationsEnabled && permission === 'granted'
              ? 'bg-green-600 hover:bg-green-700 text-white'
              : 'bg-gray-600 hover:bg-gray-700 text-white'
          }`}
        >
          {notificationsEnabled && permission === 'granted' ? 'নোটিফিকেশন চালু' : 'নোটিফিকেশন চালু করুন'}
        </button>
      </div>
      {permission !== 'granted' && (
        <p className="text-sm text-yellow-600 dark:text-yellow-400 mt-2">
          ⚠️ নোটিফিকেশন পেতে অনুমতি দিন
        </p>
      )}
      {permission === 'denied' && (
        <p className="text-sm text-red-600 dark:text-red-400 mt-2">
          ⚠️ নোটিফিকেশন অনুমতি প্রত্যাহার করা হয়েছে। ব্রাউজার সেটিংস থেকে চেক করুন।
        </p>
      )}
    </div>
  );
};

// ------------------- মেইন ডেইলি রুটিন কম্পোনেন্ট -------------------
const DailyRoutine = () => {
  const today = useTodayDate();
  // স্টেট
  const [routines, setRoutines] = useLocalStorage('dailyRoutines', {});
  const [templates, setTemplates] = useLocalStorage('taskTemplates', []);
  const [selectedDate, setSelectedDate] = useState(today);
  // ডিফল্ট স্লট
  const defaultSlots = [
    { name: 'সকাল', start: '05:00', end: '13:00', taskBn: '', taskEn: '', completed: false },
    { name: 'দুপুর', start: '14:30', end: '16:30', taskBn: '', taskEn: '', completed: false },
    { name: 'সন্ধ্যা', start: '18:30', end: '19:30', taskBn: '', taskEn: '', completed: false },
  ];
  // ডিফল্ট নামাজের সময়
  const defaultSalahTimes = {
    fajr: '05:00',
    dhuhr: '12:30',
    asr: '16:00',
    maghrib: '18:45',
    isha: '20:15',
  };
  const [slotList, setSlotList] = useState(defaultSlots);
  const [salahTimes, setSalahTimes] = useState(defaultSalahTimes);
  const [darkMode, setDarkMode] = useState(
    localStorage.getItem('darkMode') === 'true' ||
    (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches)
  );
  // ফিক্সড: টেমপ্লেট সিলেক্টের জন্য state
  const [selectedTemplate, setSelectedTemplate] = useState('');
  // ডার্ক মোড ইফেক্ট
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('darkMode', darkMode);
  }, [darkMode]);
  // তারিখ পরিবর্তন হলে লোড
  useEffect(() => {
    const dayRoutine = routines[selectedDate];
    if (dayRoutine) {
      if (dayRoutine.slots) setSlotList(dayRoutine.slots);
      if (dayRoutine.salahTimes) setSalahTimes(dayRoutine.salahTimes);
      else setSalahTimes(defaultSalahTimes);
    } else {
      setSlotList(defaultSlots);
      setSalahTimes(defaultSalahTimes);
    }
  }, [selectedDate, routines]);
  // স্লট হ্যান্ডলার
  const handleSlotChange = useCallback((index, field, value) => {
    setSlotList(prev => {
      const newSlots = prev.map((slot, i) => i === index ? { ...slot, [field]: value } : slot);
      if (field === 'end' && value && newSlots[index].start && value < newSlots[index].start) {
        alert('শেষ সময় শুরুর পর হতে হবে');
        return prev; // পরিবর্তন না করে ফিরিয়ে দিন
      }
      return newSlots;
    });
  }, []);
  // নামাজের সময় হ্যান্ডলার
  const handleSalahChange = useCallback((prayerKey, value) => {
    setSalahTimes(prev => ({ ...prev, [prayerKey]: value }));
  }, []);
  // নতুন স্লট যোগ
  const addNewSlot = () => {
    setSlotList(prev => [
      ...prev,
      { name: 'নতুন', start: '00:00', end: '01:00', taskBn: '', taskEn: '', completed: false }
    ].sort((a, b) => a.start.localeCompare(b.start)));
  };
  // স্লট মুছে ফেলা
  const deleteSlot = (index) => {
    if (slotList.length <= 1) {
      alert('কমপক্ষে একটি স্লট থাকতে হবে।');
      return;
    }
    setSlotList(prev => prev.filter((_, i) => i !== index));
  };
  // টেমপ্লেট থেকে স্লট যোগ করা
  const addTemplateToRoutine = (template) => {
    setSlotList(prev => [
      ...prev,
      {
        name: template.name,
        start: template.start,
        end: template.end,
        taskBn: template.taskBn,
        taskEn: template.taskEn,
        completed: false
      }
    ].sort((a, b) => a.start.localeCompare(b.start)));
  };
  // টেমপ্লেট ম্যানেজমেন্ট
  const addTemplate = (newTemplate) => {
    setTemplates(prev => [...prev, newTemplate]);
  };
  const updateTemplate = (index, updatedTemplate) => {
    setTemplates(prev => prev.map((t, i) => i === index ? updatedTemplate : t));
  };
  const deleteTemplate = (index) => {
    if (window.confirm('টেমপ্লেটটি মুছবেন?')) {
      setTemplates(prev => prev.filter((_, i) => i !== index));
    }
  };
  // সংরক্ষণ
  const handleSave = useCallback(() => {
    const updatedRoutines = {
      ...routines,
      [selectedDate]: {
        slots: slotList,
        salahTimes: salahTimes,
        lastUpdated: new Date().toISOString()
      }
    };
    setRoutines(updatedRoutines);
    alert('রুটিন ও নামাজের সময় সংরক্ষিত হয়েছে!');
  }, [selectedDate, slotList, salahTimes, routines, setRoutines]);
  // তারিখ ফরম্যাট
  const formatDate = useCallback((dateStr) => {
    const options = { weekday: 'long', year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateStr).toLocaleDateString('bn-BD', options);
  }, []);
  // ইতিহাস (সব তারিখ)
  const historyDates = useMemo(() => {
    return Object.keys(routines).sort().reverse();
  }, [routines]);
  // পূর্বের দিন লোড
  const loadRoutine = (date) => {
    setSelectedDate(date);
  };
  // অগ্রগতি
  const progress = useMemo(() => {
    const total = slotList.length;
    const completed = slotList.filter(s => s.completed).length;
    return { total, completed, percent: total ? Math.round((completed / total) * 100) : 0 };
  }, [slotList]);
  // ডার্ক মোড টগল
  const toggleDarkMode = () => setDarkMode(prev => !prev);
  // ফিক্সড: আজকের রুটিন বের করা
  const todayRoutine = routines[today] || { slots: defaultSlots, salahTimes: defaultSalahTimes };
  return (
    <div className="max-w-4xl mx-auto p-4 md:p-6 bg-gray-50 dark:bg-gray-900 min-h-screen transition-colors">
      {/* হেডার */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl md:text-4xl font-bold text-gray-800 dark:text-white">
          ⏰ দৈনিক রুটিন
          <span className="text-sm block text-gray-500 dark:text-gray-400 font-normal mt-1">Daily Routine</span>
        </h1>
        <button
          onClick={toggleDarkMode}
          className="p-2 bg-gray-200 dark:bg-gray-700 rounded-full text-gray-800 dark:text-gray-200 hover:bg-gray-300 dark:hover:bg-gray-600 transition"
          aria-label="টগল ডার্ক মোড"
        >
          {darkMode ? '☀️' : '🌙'}
        </button>
      </div>
      {/* তারিখ নির্বাচন ও অগ্রগতি */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-6 mb-6 border border-gray-200 dark:border-gray-700">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <label htmlFor="date-picker" className="text-sm font-medium text-gray-700 dark:text-gray-300">
              তারিখ:
            </label>
            <input
              type="date"
              id="date-picker"
              value={selectedDate}
              onChange={(e) => {
                const newDate = e.target.value;
                if (newDate) {
                  setSelectedDate(newDate);
                } else {
                  setSelectedDate(today);
                }
              }}
              className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200"
            />
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-600 dark:text-gray-400">
              অগ্রগতি: {progress.completed}/{progress.total} ({progress.percent}%)
            </span>
            <div className="w-32 h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
              <div
                className="h-full bg-green-500 transition-all duration-300"
                style={{ width: `${progress.percent}%` }}
              ></div>
            </div>
          </div>
        </div>
      </div>
      {/* নোটিফিকেশন ম্যানেজার - ফিক্সড: আজকের ডাটা পাঠানো হচ্ছে */}
      <NotificationManager
        slotList={todayRoutine.slots}
        salahTimes={todayRoutine.salahTimes}
        today={today}
      />
      {/* নামাজের সময় */}
      <SalahTimesCard times={salahTimes} onChange={handleSalahChange} />
      {/* টাস্ক টেমপ্লেট ম্যানেজার */}
      <TaskTemplateManager
        templates={templates}
        onAdd={addTemplate}
        onUpdate={updateTemplate}
        onDelete={deleteTemplate}
      />
      {/* পরিসংখ্যান ও চার্ট - ফিক্সড: loadRoutine প্রপ পাঠানো হয়েছে */}
      <StatisticsCharts
        routines={routines}
        formatDate={formatDate}
        loadRoutine={loadRoutine}
      />
      {/* টাইম স্লট ফর্ম */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-6 mb-8 border border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-gray-700 dark:text-gray-200">
            {formatDate(selectedDate)} এর রুটিন
          </h2>
          <div className="flex gap-2">
            {/* টেমপ্লেট থেকে যোগ করার ড্রপডাউন - ফিক্সড: controlled */}
            {templates.length > 0 && (
              <select
                value={selectedTemplate}
                onChange={(e) => {
                  const idx = parseInt(e.target.value);
                  if (!isNaN(idx)) {
                    addTemplateToRoutine(templates[idx]);
                    setSelectedTemplate('');
                  }
                }}
                className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-sm"
              >
                <option value="" disabled>টেমপ্লেট থেকে যোগ করুন</option>
                {templates.map((tmpl, idx) => (
                  <option key={idx} value={idx}>{tmpl.name}</option>
                ))}
              </select>
            )}
            <button
              onClick={addNewSlot}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm flex items-center gap-1"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 5a1 1 0 011 1v3h3a1 1 0 110 2h-3v3a1 1 0 11-2 0v-3H6a1 1 0 110-2h3V6a1 1 0 011-1z" clipRule="evenodd" />
              </svg>
              নতুন স্লট
            </button>
          </div>
        </div>
        <div className="space-y-4">
          {slotList.map((slot, index) => (
            <TimeSlot
              key={index}
              slot={slot}
              index={index}
              onChange={handleSlotChange}
              onDelete={deleteSlot}
              showDelete={slotList.length > 1}
            />
          ))}
        </div>
        <div className="flex justify-end mt-6">
          <button
            onClick={handleSave}
            className="px-6 py-2 bg-green-600 hover:bg-green-700 text-white font-medium rounded-lg shadow-md transition flex items-center"
          >
            <span className="mr-1">💾</span> রুটিন সংরক্ষণ
          </button>
        </div>
      </div>
      {/* ইতিহাস - সর্বশেষ ৩ দিন */}
      <div>
        <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-4 flex items-center">
          <span className="mr-2">📜</span> সাম্প্রতিক রুটিন (সর্বশেষ ৩ দিন)
        </h2>
        {historyDates.length === 0 ? (
          <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-2xl shadow-md border border-gray-200 dark:border-gray-700">
            <p className="text-gray-500 dark:text-gray-400">কোনো সংরক্ষিত রুটিন নেই</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {historyDates.slice(0, 3).map(date => {
              const isToday = date === today;
              const routine = routines[date];
              const slots = routine?.slots || [];
              const total = slots.length;
              const completed = slots.filter(s => s.completed).length;
              const percent = total ? Math.round((completed / total) * 100) : 0;
              // রঙ নির্ধারণ
              let bgColorClass = '';
              let textColorClass = 'text-gray-800 dark:text-gray-200';
              if (percent >= 80) {
                bgColorClass = 'bg-green-100 dark:bg-green-900 border-green-300 dark:border-green-700';
                textColorClass = 'text-green-800 dark:text-green-200';
              } else if (percent >= 50) {
                bgColorClass = 'bg-yellow-100 dark:bg-yellow-900 border-yellow-300 dark:border-yellow-700';
                textColorClass = 'text-yellow-800 dark:text-yellow-200';
              } else {
                bgColorClass = 'bg-red-100 dark:bg-red-900 border-red-300 dark:border-red-700';
                textColorClass = 'text-red-800 dark:text-red-200';
              }
              return (
                <button
                  key={date}
                  onClick={() => loadRoutine(date)}
                  className={`p-4 rounded-xl border-2 text-left transition ${bgColorClass} ${
                    date === selectedDate ? 'ring-2 ring-blue-500' : ''
                  }`}
                >
                  <div className={`text-sm font-medium ${textColorClass}`}>
                    {formatDate(date).slice(0, 12)}
                  </div>
                  <div className={`text-xs mt-1 flex justify-between items-center ${textColorClass}`}>
                    <span>{completed}/{total}</span>
                    <span className="font-bold">{percent}%</span>
                  </div>
                  {isToday && <span className="text-xs text-green-600 dark:text-green-400">(আজ)</span>}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
export default DailyRoutine;