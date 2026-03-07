import { useState, useEffect } from 'react';

const DailyRoutine = () => {
  // ডিফল্ট টাস্ক – ক্যাটাগরি ও নোটসহ
  const defaultTasks = [
    { 
      id: 'water', 
      labelBn: '🥤 পানি পান (৮ গ্লাস)', 
      labelEn: 'Drink water (8 glasses)', 
      time: 'দিনে ৮ বার',
      category: 'health',
      notes: '',
      details: ['সকালে ২ গ্লাস', 'দুপুরে ২ গ্লাস', 'বিকালে ২ গ্লাস', 'রাতে ২ গ্লাস'] 
    },
    { 
      id: 'exercise', 
      labelBn: '🏋️ ব্যায়াম', 
      labelEn: 'Exercise', 
      time: 'সকাল ৭:০০',
      category: 'health',
      notes: '',
      details: ['পুশ-আপ (১২টি)', 'স্কোয়াট (১৫টি)', 'প্ল্যাঙ্ক (৩০ সেকেন্ড)', 'লাঞ্জ (১০টি)', 'ক্রাঞ্চ (১৫টি)'] 
    },
    { 
      id: 'book', 
      labelBn: '📚 বই পড়া', 
      labelEn: 'Read book', 
      time: 'রাত ৮:০০',
      category: 'learning',
      notes: '',
      details: ['১০ পৃষ্ঠা', '২০ পৃষ্ঠা', '৩০ পৃষ্ঠা', 'নোট নেওয়া'] 
    },
    { 
      id: 'quran', 
      labelBn: '📖 কুরআন তিলাওয়াত', 
      labelEn: 'Quran recitation', 
      time: 'সকাল ৬:৩০',
      category: 'worship',
      notes: '',
      details: ['১ পারা', '২ পারা', 'অর্থ সহ পড়া', 'তাফসির দেখা'] 
    },
    { 
      id: 'coding', 
      labelBn: '💻 কোডিং প্র্যাকটিস', 
      labelEn: 'Coding practice', 
      time: 'দুপুর ২:০০',
      category: 'learning',
      notes: '',
      details: ['১ ঘন্টা', 'প্রোজেক্ট কাজ', 'অ্যালগরিদম', 'ডিবাগিং'] 
    },
    { 
      id: 'meditation', 
      labelBn: '🧘 মেডিটেশন', 
      labelEn: 'Meditation', 
      time: 'সকাল ৬:০০',
      category: 'health',
      notes: '',
      details: ['৫ মিনিট', '১০ মিনিট', '১৫ মিনিট', 'গভীর শ্বাস'] 
    },
    { 
      id: 'walk', 
      labelBn: '🚶 হাঁটা', 
      labelEn: 'Walking', 
      time: 'বিকাল ৫:০০',
      category: 'health',
      notes: '',
      details: ['১০ মিনিট', '২০ মিনিট', '৩০ মিনিট', 'দ্রুত হাঁটা'] 
    },
    { 
      id: 'vitamin', 
      labelBn: '💊 ভিটামিন/ওষুধ', 
      labelEn: 'Vitamins/Medicine', 
      time: 'সকাল ৮:০০',
      category: 'health',
      notes: '',
      details: ['ভিটামিন ডি', 'মাল্টিভিটামিন', 'আয়রন', 'ক্যালসিয়াম'] 
    },
  ];

  // টাস্ক লিস্ট (ডিফল্ট + কাস্টম)
  const [tasks, setTasks] = useState(() => {
    const saved = localStorage.getItem('dailyRoutineTasks');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return defaultTasks;
      }
    }
    return defaultTasks;
  });

  // রুটিন ডাটা (প্রতিদিনের টাস্ক ও সাব-টাস্কের অবস্থা)
  const [routines, setRoutines] = useState({});
  const today = new Date().toISOString().split('T')[0];

  // UI স্টেট
  const [showAddForm, setShowAddForm] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [expandedTasks, setExpandedTasks] = useState({}); // টাস্ক ডিটেলস খোলা
  const [expandedNotes, setExpandedNotes] = useState({}); // নোট ফিল্ড খোলা
  const [filterCategory, setFilterCategory] = useState('all'); // ফিল্টার: all, health, learning, worship, other
  const [showStats, setShowStats] = useState(false); // স্ট্যাটিস্টিক্স টগল

  // নতুন টাস্ক ফর্ম
  const [newTask, setNewTask] = useState({
    labelBn: '',
    labelEn: '',
    time: '',
    category: 'other',
    details: '',
    notes: '',
  });

  // ক্যাটাগরির জন্য রঙ
  const categoryColors = {
    health: 'border-green-500 bg-green-50 dark:bg-green-900/20',
    learning: 'border-blue-500 bg-blue-50 dark:bg-blue-900/20',
    worship: 'border-yellow-500 bg-yellow-50 dark:bg-yellow-900/20',
    other: 'border-gray-500 bg-gray-50 dark:bg-gray-800',
  };

  // লোকাল স্টোরেজ থেকে লোড
  useEffect(() => {
    const stored = localStorage.getItem('dailyRoutines');
    if (stored) {
      try {
        setRoutines(JSON.parse(stored));
      } catch (error) {
        console.error('Failed to load routines', error);
      }
    }
  }, []);

  // লোকাল স্টোরেজে সংরক্ষণ
  useEffect(() => {
    localStorage.setItem('dailyRoutines', JSON.stringify(routines));
  }, [routines]);

  useEffect(() => {
    localStorage.setItem('dailyRoutineTasks', JSON.stringify(tasks));
  }, [tasks]);

  // তারিখ ফরম্যাট
  const formatDate = (dateStr) => {
    const options = { weekday: 'long', year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateStr).toLocaleDateString('bn-BD', options);
  };

  // গত ৭ দিন
  const getLast7Days = () => {
    const dates = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      dates.push(d.toISOString().split('T')[0]);
    }
    return dates;
  };
  const last7Days = getLast7Days();

  // নির্দিষ্ট দিনের রুটিন পাওয়া
  const getRoutineForDate = (date) => {
    return routines[date] || {};
  };

  // টাস্কের জন্য ডিফল্ট স্টেট তৈরি (সাব-টাস্ক থাকলে)
  const getDefaultTaskState = (task) => {
    if (task.details && task.details.length > 0) {
      return {
        main: false,
        subs: new Array(task.details.length).fill(false)
      };
    }
    return false;
  };

  // মূল টাস্ক টগল
  const toggleMainTask = (taskId, task) => {
    setRoutines(prev => {
      const todayRoutine = prev[today] || {};
      const currentState = todayRoutine[taskId] !== undefined ? todayRoutine[taskId] : getDefaultTaskState(task);
      
      let newState;
      if (task.details && task.details.length > 0) {
        const newMain = !(currentState.main || false);
        newState = {
          main: newMain,
          subs: new Array(task.details.length).fill(newMain)
        };
      } else {
        newState = !currentState;
      }

      return {
        ...prev,
        [today]: {
          ...todayRoutine,
          [taskId]: newState
        }
      };
    });
  };

  // সাব-টাস্ক টগল
  const toggleSubTask = (taskId, task, subIndex) => {
    setRoutines(prev => {
      const todayRoutine = prev[today] || {};
      const currentState = todayRoutine[taskId] !== undefined ? todayRoutine[taskId] : getDefaultTaskState(task);
      
      if (!task.details) return prev;

      const newSubs = [...currentState.subs];
      newSubs[subIndex] = !newSubs[subIndex];
      const newMain = newSubs.every(v => v === true);

      return {
        ...prev,
        [today]: {
          ...todayRoutine,
          [taskId]: {
            main: newMain,
            subs: newSubs
          }
        }
      };
    });
  };

  // টাস্ক এক্সপান্ড টগল
  const toggleExpand = (taskId) => {
    setExpandedTasks(prev => ({
      ...prev,
      [taskId]: !prev[taskId]
    }));
  };

  // নোট এক্সপান্ড টগল
  const toggleNote = (taskId) => {
    setExpandedNotes(prev => ({
      ...prev,
      [taskId]: !prev[taskId]
    }));
  };

  // নোট আপডেট
  const updateNote = (taskId, noteText) => {
    setTasks(prev => 
      prev.map(task => 
        task.id === taskId ? { ...task, notes: noteText } : task
      )
    );
  };

  // নতুন টাস্ক যোগ
  const handleAddTask = () => {
    if (!newTask.labelBn.trim() || !newTask.labelEn.trim() || !newTask.time.trim()) {
      alert('দয়া করে বাংলা নাম, ইংরেজি নাম এবং সময় দিন');
      return;
    }

    const taskId = `custom_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const detailsArray = newTask.details
      ? newTask.details.split(',').map(item => item.trim()).filter(item => item)
      : undefined;

    const task = {
      id: taskId,
      labelBn: newTask.labelBn,
      labelEn: newTask.labelEn,
      time: newTask.time,
      category: newTask.category,
      notes: newTask.notes || '',
      ...(detailsArray && detailsArray.length > 0 && { details: detailsArray }),
    };

    setTasks(prev => [...prev, task]);
    setNewTask({ labelBn: '', labelEn: '', time: '', category: 'other', details: '', notes: '' });
    setShowAddForm(false);
  };

  // টাস্ক ডিলিট
  const handleDeleteTask = (taskId) => {
    if (window.confirm('নিশ্চিতভাবে টাস্কটি ডিলিট করতে চান?')) {
      setTasks(prev => prev.filter(task => task.id !== taskId));

      // রুটিন ডাটা থেকেও মুছে ফেলা
      setRoutines(prev => {
        const updated = { ...prev };
        Object.keys(updated).forEach(date => {
          if (updated[date][taskId] !== undefined) {
            delete updated[date][taskId];
          }
        });
        return updated;
      });
    }
  };

  // ডিফল্ট টাস্কে রিসেট
  const resetToDefault = () => {
    if (window.confirm('সব কাস্টম টাস্ক মুছে ডিফল্ট টাস্কে ফিরে যেতে চান?')) {
      setTasks(defaultTasks);
    }
  };

  // আজকের টাস্কের জন্য স্টেট হেল্পার
  const getTaskState = (task) => {
    const todayRoutine = routines[today] || {};
    return todayRoutine[task.id] !== undefined ? todayRoutine[task.id] : getDefaultTaskState(task);
  };

  // ফিল্টার করা টাস্ক
  const filteredTasks = filterCategory === 'all' 
    ? tasks 
    : tasks.filter(task => task.category === filterCategory);

  // স্ট্যাটিস্টিক্স হিসাব
  const calculateStats = () => {
    let totalCompleted = 0;
    let bestDay = { date: '', count: 0 };
    const dailyCounts = [];

    last7Days.forEach(date => {
      const routine = routines[date] || {};
      const completed = tasks.filter(task => {
        const state = routine[task.id];
        if (!state) return false;
        if (task.details && task.details.length > 0) {
          return state.main || false;
        }
        return state === true;
      }).length;

      dailyCounts.push({ date, completed });
      totalCompleted += completed;

      if (completed > bestDay.count) {
        bestDay = { date, count: completed };
      }
    });

    return { totalCompleted, bestDay, dailyCounts };
  };

  const stats = calculateStats();

  return (
    <div className="max-w-4xl mx-auto p-4 md:p-6 bg-gray-50 dark:bg-gray-900 min-h-screen">
      <h1 className="text-3xl md:text-4xl font-bold text-center text-gray-800 dark:text-white mb-8">
        📋 দৈনিক রুটিন / Daily Routine
      </h1>

      {/* স্ট্যাটিস্টিক্স টগল বাটন */}
      <div className="flex justify-end mb-4">
        <button
          onClick={() => setShowStats(!showStats)}
          className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg shadow-md transition"
        >
          {showStats ? 'স্ট্যাটিস্টিক্স লুকান' : 'স্ট্যাটিস্টিক্স দেখুন'}
        </button>
      </div>

      {/* স্ট্যাটিস্টিক্স ড্যাশবোর্ড */}
      {showStats && (
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-6 mb-8 border border-gray-200 dark:border-gray-700">
          <h2 className="text-xl font-semibold text-gray-700 dark:text-gray-200 mb-4">📊 সাপ্তাহিক পরিসংখ্যান</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            <div className="bg-purple-100 dark:bg-purple-900/30 p-4 rounded-lg text-center">
              <p className="text-sm text-gray-600 dark:text-gray-400">মোট সম্পন্ন</p>
              <p className="text-3xl font-bold text-purple-700 dark:text-purple-300">{stats.totalCompleted}</p>
            </div>
            <div className="bg-green-100 dark:bg-green-900/30 p-4 rounded-lg text-center">
              <p className="text-sm text-gray-600 dark:text-gray-400">সেরা দিন</p>
              <p className="text-lg font-bold text-green-700 dark:text-green-300">
                {stats.bestDay.date ? formatDate(stats.bestDay.date) : 'নেই'}
              </p>
              <p className="text-sm">{stats.bestDay.count} টি সম্পন্ন</p>
            </div>
            <div className="bg-blue-100 dark:bg-blue-900/30 p-4 rounded-lg text-center">
              <p className="text-sm text-gray-600 dark:text-gray-400">গড় (প্রতিদিন)</p>
              <p className="text-3xl font-bold text-blue-700 dark:text-blue-300">
                {(stats.totalCompleted / 7).toFixed(1)}
              </p>
            </div>
          </div>

          {/* সিম্পল বার চার্ট */}
          <div className="mt-4">
            <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">গত ৭ দিনের অগ্রগতি</h3>
            <div className="flex items-end h-32 gap-1">
              {stats.dailyCounts.map((day, idx) => {
                const percent = (day.completed / tasks.length) * 100;
                return (
                  <div key={idx} className="flex-1 flex flex-col items-center">
                    <div 
                      className="w-full bg-purple-500 rounded-t"
                      style={{ height: `${percent * 0.8}px` }} // 0.8 scaling factor
                    ></div>
                    <span className="text-xs mt-1 text-gray-600 dark:text-gray-400">
                      {new Date(day.date).getDate()}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* আজকের রুটিন */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-6 mb-8 border border-gray-200 dark:border-gray-700">
        <div className="flex flex-wrap items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-gray-700 dark:text-gray-200 flex items-center">
            <span className="bg-purple-100 dark:bg-purple-900 text-purple-800 dark:text-purple-200 rounded-full px-3 py-1 text-sm mr-2">
              আজ
            </span>
            {formatDate(today)}
          </h2>
          <div className="flex gap-2 flex-wrap">
            {/* ক্যাটাগরি ফিল্টার */}
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="text-sm px-3 py-1 rounded-full border dark:bg-gray-700 dark:border-gray-600"
            >
              <option value="all">সব ক্যাটাগরি</option>
              <option value="health">স্বাস্থ্য</option>
              <option value="learning">শিক্ষা</option>
              <option value="worship">ইবাদত</option>
              <option value="other">অন্যান্য</option>
            </select>

            <button
              onClick={() => setEditMode(!editMode)}
              className={`text-sm px-3 py-1 rounded-full transition ${
                editMode ? 'bg-purple-600 text-white' : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
              }`}
            >
              {editMode ? 'সম্পাদনা মোড বন্ধ' : 'সম্পাদনা মোড'}
            </button>
            <button
              onClick={() => setShowAddForm(!showAddForm)}
              className="text-sm bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded-full"
            >
              + নতুন টাস্ক
            </button>
            <button
              onClick={resetToDefault}
              className="text-sm bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded-full"
              title="ডিফল্ট টাস্কে রিসেট করুন"
            >
              রিসেট
            </button>
          </div>
        </div>

        {/* নতুন টাস্ক ফর্ম */}
        {showAddForm && (
          <div className="mb-4 p-4 bg-gray-100 dark:bg-gray-700 rounded-lg">
            <h3 className="font-medium mb-2">নতুন টাস্ক যোগ করুন</h3>
            <div className="space-y-2">
              <input
                type="text"
                placeholder="বাংলা নাম (যেমন: 🏃 জগিং)"
                value={newTask.labelBn}
                onChange={(e) => setNewTask({ ...newTask, labelBn: e.target.value })}
                className="w-full p-2 border rounded dark:bg-gray-800 dark:border-gray-600"
              />
              <input
                type="text"
                placeholder="English name (e.g., Jogging)"
                value={newTask.labelEn}
                onChange={(e) => setNewTask({ ...newTask, labelEn: e.target.value })}
                className="w-full p-2 border rounded dark:bg-gray-800 dark:border-gray-600"
              />
              <input
                type="text"
                placeholder="সময় (যেমন: সকাল ৭:৩০)"
                value={newTask.time}
                onChange={(e) => setNewTask({ ...newTask, time: e.target.value })}
                className="w-full p-2 border rounded dark:bg-gray-800 dark:border-gray-600"
              />
              <select
                value={newTask.category}
                onChange={(e) => setNewTask({ ...newTask, category: e.target.value })}
                className="w-full p-2 border rounded dark:bg-gray-800 dark:border-gray-600"
              >
                <option value="health">স্বাস্থ্য</option>
                <option value="learning">শিক্ষা</option>
                <option value="worship">ইবাদত</option>
                <option value="other">অন্যান্য</option>
              </select>
              <textarea
                placeholder="বিস্তারিত (কমা দিয়ে আলাদা করুন, যেমন: ১০ মিনিট, ২০ বার) – অপশনাল"
                value={newTask.details}
                onChange={(e) => setNewTask({ ...newTask, details: e.target.value })}
                className="w-full p-2 border rounded dark:bg-gray-800 dark:border-gray-600"
                rows="2"
              />
              <textarea
                placeholder="নোট (অপশনাল)"
                value={newTask.notes}
                onChange={(e) => setNewTask({ ...newTask, notes: e.target.value })}
                className="w-full p-2 border rounded dark:bg-gray-800 dark:border-gray-600"
                rows="2"
              />
              <div className="flex gap-2 justify-end">
                <button
                  onClick={() => setShowAddForm(false)}
                  className="px-3 py-1 bg-gray-400 hover:bg-gray-500 text-white rounded"
                >
                  বাতিল
                </button>
                <button
                  onClick={handleAddTask}
                  className="px-3 py-1 bg-green-600 hover:bg-green-700 text-white rounded"
                >
                  সংরক্ষণ
                </button>
              </div>
            </div>
          </div>
        )}

        {/* টাস্ক তালিকা */}
        <div className="space-y-4">
          {filteredTasks.map((task) => {
            const taskState = getTaskState(task);
            const hasDetails = task.details && task.details.length > 0;
            const isExpanded = expandedTasks[task.id] || false;
            const isNoteExpanded = expandedNotes[task.id] || false;

            // সাব-টাস্ক সম্পূর্ণ সংখ্যা
            const subCompleted = hasDetails ? taskState.subs.filter(Boolean).length : 0;
            const subTotal = hasDetails ? task.details.length : 0;

            // ক্যাটাগরি রঙ
            const categoryColor = categoryColors[task.category] || categoryColors.other;

            return (
              <div key={task.id} className={`border-l-4 ${categoryColor} rounded-lg p-3 shadow-sm`}>
                <div className="flex items-center">
                  {/* এক্সপান্ড বাটন (সব টাস্কের জন্যই) */}
                  {hasDetails && (
                    <button
                      onClick={() => toggleExpand(task.id)}
                      className="mr-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                    >
                      <svg
                        className={`w-5 h-5 transform transition-transform ${isExpanded ? 'rotate-90' : ''}`}
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </button>
                  )}
                  {/* মূল চেকবক্স */}
                  <label className="flex items-center flex-1 p-2 bg-gray-50 dark:bg-gray-700/50 rounded-lg cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700 transition">
                    <input
                      type="checkbox"
                      checked={hasDetails ? taskState.main : taskState}
                      onChange={() => toggleMainTask(task.id, task)}
                      className="w-5 h-5 text-purple-600 bg-gray-100 border-gray-300 rounded focus:ring-purple-500 dark:focus:ring-purple-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
                    />
                    <span className="ml-3 text-gray-800 dark:text-gray-200 flex-1">
                      <span className="block md:hidden">
                        <span className="font-medium">{task.labelBn}</span>
                        <span className="text-xs text-gray-500 dark:text-gray-400 block">
                          ⏰ {task.time} • {task.category === 'health' ? 'স্বাস্থ্য' : task.category === 'learning' ? 'শিক্ষা' : task.category === 'worship' ? 'ইবাদত' : 'অন্যান্য'}
                        </span>
                      </span>
                      <span className="hidden md:flex items-center gap-2">
                        <span>{task.labelEn}</span>
                        <span className="text-xs bg-gray-200 dark:bg-gray-600 px-2 py-0.5 rounded-full">
                          {task.time}
                        </span>
                        <span className={`text-xs px-2 py-0.5 rounded-full ${
                          task.category === 'health' ? 'bg-green-200 text-green-800' :
                          task.category === 'learning' ? 'bg-blue-200 text-blue-800' :
                          task.category === 'worship' ? 'bg-yellow-200 text-yellow-800' :
                          'bg-gray-200 text-gray-800'
                        }`}>
                          {task.category === 'health' ? 'স্বাস্থ্য' : task.category === 'learning' ? 'শিক্ষা' : task.category === 'worship' ? 'ইবাদত' : 'অন্যান্য'}
                        </span>
                      </span>
                    </span>
                  </label>

                  {/* সাব-টাস্ক সংখ্যা */}
                  {hasDetails && (
                    <span className="ml-2 text-xs text-gray-500 dark:text-gray-400">
                      {subCompleted}/{subTotal}
                    </span>
                  )}

                  {/* নোট বাটন */}
                  <button
                    onClick={() => toggleNote(task.id)}
                    className="ml-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                    title="নোট"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                    </svg>
                  </button>

                  {/* ডিলিট বাটন (সম্পাদনা মোডে) */}
                  {editMode && (
                    <button
                      onClick={() => handleDeleteTask(task.id)}
                      className="ml-2 text-red-500 hover:text-red-700"
                      title="ডিলিট"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  )}
                </div>

                {/* সাব-টাস্ক ডিটেলস (এক্সপান্ডেড) */}
                {hasDetails && isExpanded && (
                  <div className="mt-2 ml-8 pl-2 border-l-2 border-purple-200 dark:border-purple-800 space-y-2">
                    {task.details.map((detail, idx) => (
                      <label key={idx} className="flex items-center p-1 text-sm text-gray-700 dark:text-gray-300 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700 rounded">
                        <input
                          type="checkbox"
                          checked={taskState.subs[idx] || false}
                          onChange={() => toggleSubTask(task.id, task, idx)}
                          className="w-4 h-4 text-purple-500 bg-gray-100 border-gray-300 rounded focus:ring-purple-400 dark:focus:ring-purple-500 dark:bg-gray-700 dark:border-gray-600"
                        />
                        <span className="ml-2">{detail}</span>
                      </label>
                    ))}
                  </div>
                )}

                {/* নোট সেকশন (এক্সপান্ডেড) */}
                {isNoteExpanded && (
                  <div className="mt-2 ml-8">
                    <textarea
                      placeholder="আপনার নোট লিখুন..."
                      value={task.notes || ''}
                      onChange={(e) => updateNote(task.id, e.target.value)}
                      className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600 text-sm"
                      rows="2"
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* আজকের অগ্রগতি */}
        {tasks.length > 0 && (
          <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
            <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400 mb-1">
              <span>অগ্রগতি:</span>
              <span>
                {
                  tasks.filter(task => {
                    const state = getTaskState(task);
                    if (task.details && task.details.length > 0) {
                      return state.main;
                    }
                    return state;
                  }).length
                } / {tasks.length} সম্পন্ন
              </span>
            </div>
            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2.5">
              <div
                className="bg-purple-600 h-2.5 rounded-full"
                style={{
                  width: `${(tasks.filter(task => {
                    const state = getTaskState(task);
                    if (task.details && task.details.length > 0) return state.main;
                    return state;
                  }).length / tasks.length) * 100}%`
                }}
              ></div>
            </div>
          </div>
        )}
      </div>

      {/* গত ৭ দিনের ইতিহাস */}
      <div>
        <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-4">
          📜 ইতিহাস / History (গত ৭ দিন)
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {last7Days.map((date) => {
            const routine = routines[date] || {};
            const totalTasks = tasks.length;
            const completedCount = tasks.filter(task => {
              const state = routine[task.id];
              if (!state) return false;
              if (task.details && task.details.length > 0) {
                return state.main || false;
              }
              return state === true;
            }).length;
            const percent = totalTasks > 0 ? (completedCount / totalTasks) * 100 : 0;

            return (
              <div
                key={date}
                className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-5 border border-gray-200 dark:border-gray-700"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-purple-600 dark:text-purple-400 bg-purple-50 dark:bg-purple-900/30 px-3 py-1 rounded-full">
                    {formatDate(date)}
                  </span>
                  <span className="text-xs text-gray-500 dark:text-gray-400">
                    {completedCount}/{totalTasks}
                  </span>
                </div>

                {/* টাস্ক লিস্ট সংক্ষেপে */}
                <div className="space-y-1 mt-2">
                  {tasks.slice(0, 4).map((task) => {
                    const state = routine[task.id];
                    const isDone = task.details && task.details.length > 0 ? (state?.main || false) : (state === true);
                    return (
                      <div key={task.id} className="flex items-center text-sm">
                        <span className="mr-2">
                          {isDone ? (
                            <span className="text-green-600">✅</span>
                          ) : (
                            <span className="text-gray-300">⬜</span>
                          )}
                        </span>
                        <span className="text-gray-700 dark:text-gray-300 truncate">
                          {task.labelBn} {!isDone && `(${task.time})`}
                        </span>
                      </div>
                    );
                  })}
                  {tasks.length > 4 && (
                    <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                      + আরও {tasks.length - 4} টি
                    </p>
                  )}
                </div>

                {/* অগ্রগতি বার */}
                <div className="mt-3 w-full bg-gray-200 dark:bg-gray-700 rounded-full h-1.5">
                  <div
                    className="bg-purple-600 h-1.5 rounded-full"
                    style={{ width: `${percent}%` }}
                  ></div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default DailyRoutine;