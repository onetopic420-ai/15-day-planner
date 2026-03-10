import { useState, useEffect, useRef, useCallback } from 'react';
import axios from 'axios';

// ========== Constants (outside component) ==========
const DAILY_DEEDS = [
  { id: 1, name: 'Reciting Surah Al-Fatiha', category: 'Quran' },
  { id: 2, name: 'Reciting Ayatul Kursi', category: 'Quran' },
  { id: 3, name: 'Reciting Surah Al-Ikhlas (3 times)', category: 'Quran' },
  { id: 4, name: 'Reciting Surah Al-Falaq and An-Nas (3 times)', category: 'Quran' },
  { id: 5, name: 'Reciting morning and evening duas', category: 'Dua' },
  { id: 6, name: 'Reciting dua before sleeping', category: 'Dua' },
  { id: 7, name: 'Dua for entering the bathroom', category: 'Dua' },
  { id: 8, name: 'Dua for leaving the bathroom', category: 'Dua' },
  { id: 9, name: 'Dua for starting and finishing meals', category: 'Dua' },
  { id: 10, name: 'Dua for wearing new clothes', category: 'Dua' },
  { id: 11, name: 'Dua for going to the mosque', category: 'Dua' },
  { id: 12, name: 'Responding to the Adhan', category: 'Dua' },
  { id: 13, name: 'Istighfar (Astaghfirullah) 100 times', category: 'Dhikr' },
  { id: 14, name: 'Subhanallah 33 times', category: 'Dhikr' },
  { id: 15, name: 'Alhamdulillah 33 times', category: 'Dhikr' },
  { id: 16, name: 'Allahu Akbar 34 times', category: 'Dhikr' },
  { id: 17, name: 'La ilaha illallah 100 times', category: 'Dhikr' },
  { id: 18, name: 'Durood Sharif 10 times', category: 'Durood' },
  { id: 19, name: '10 times Durood in the morning', category: 'Durood' },
  { id: 20, name: '10 times Durood in the evening', category: 'Durood' },
  { id: 21, name: 'Praying Fajr prayer in congregation', category: 'Salah' },
  { id: 22, name: 'Praying Dhuhr prayer in congregation', category: 'Salah' },
  { id: 23, name: 'Praying Asr prayer in congregation', category: 'Salah' },
  { id: 24, name: 'Praying Maghrib prayer in congregation', category: 'Salah' },
  { id: 25, name: 'Praying Isha prayer in congregation', category: 'Salah' },
  { id: 26, name: 'Praying Sunnah prayer (Sunnah of Fajr)', category: 'Salah' },
  { id: 27, name: 'Praying Witr prayer', category: 'Salah' },
  { id: 28, name: 'Praying Tahajjud prayer', category: 'Salah' },
  { id: 29, name: 'Giving charity', category: 'Charity' },
  { id: 30, name: 'Making dua for parents', category: 'Dua' },
];

const NAMAZ_DUAS = {
  sana: 'Subhanaka Allahumma wa bihamdika wa tabarakasmuka wa ta\'ala jadduka wa la ilaha ghairuk.',
  attahiyat: 'Attahiyyatu lillahi wassalawatu wattayyibatu. Assalamu \'alaika ayyuhan nabiyyu wa rahmatullahi wa barakatuhu. Assalamu \'alaina wa \'ala \'ibadillahis salihin. Ashhadu alla ilaha illallah wa ashhadu anna Muhammadan \'abduhu wa rasuluh.',
  durood: 'Allahumma salli \'ala Muhammadin wa \'ala ali Muhammad, kama sallaita \'ala Ibrahima wa \'ala ali Ibrahima innaka Hamidun Majid. Allahumma barik \'ala Muhammadin wa \'ala ali Muhammad, kama barakta \'ala Ibrahima wa \'ala ali Ibrahima innaka Hamidun Majid.',
  rabbana: 'Rabbana atina fid-dunya hasanatan wa fil-akhirati hasanatan wa qina \'adhaban-nar.',
  qunoot: 'Allahumma inna nasta\'inuka wa nastaghfiruka wa nu\'minu bika wa natawakkalu \'alaika wa nuthni \'alaikal khair. Nashkuruka wa la nakfuruka wa nakhla\'u wa natruku man yafjuruk. Allahumma iyyaka na\'budu wa laka nusalli wa nasjudu wa ilaika nas\'a wa nahfid. Narju rahmataka wa nakhsha \'adhabaka inna \'adhabaka bil kuffari mulhiq.',
};

// ========== Helper function (safe JSON parse) ==========
const safeJSONParse = (value, fallback) => {
  try {
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
};

// ========== Main Component ==========
const Quran = () => {
  // ---------- Toast state ----------
  const [toast, setToast] = useState({ show: false, message: '', type: 'success' });
  const toastTimeoutRef = useRef(null);

  const showToast = useCallback((message, type = 'success') => {
    if (toastTimeoutRef.current) clearTimeout(toastTimeoutRef.current);
    setToast({ show: true, message, type });
    toastTimeoutRef.current = setTimeout(() => setToast({ show: false, message: '', type: 'success' }), 3000);
  }, []);

  // ---------- Clipboard copy (with fallback) ----------
  const copyToClipboard = async (text, successMessage) => {
    try {
      await navigator.clipboard.writeText(text);
      showToast(successMessage || 'Copied!', 'success');
    } catch {
      const textArea = document.createElement('textarea');
      textArea.value = text;
      document.body.appendChild(textArea);
      textArea.select();
      try {
        document.execCommand('copy');
        showToast(successMessage || 'Copied!', 'success');
      } catch {
        showToast('Could not copy', 'error');
      }
      document.body.removeChild(textArea);
    }
  };

  // ---------- Quran state ----------
  const [surahs, setSurahs] = useState([]);
  const [selectedSurah, setSelectedSurah] = useState(null);
  const [ayahs, setAyahs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [showBangla, setShowBangla] = useState(true);
  const [showArabic, setShowArabic] = useState(true);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [completedAyahs, setCompletedAyahs] = useState([]);
  const [bookmarkedAyahs, setBookmarkedAyahs] = useState([]);
  const [ayahNotes, setAyahNotes] = useState({});
  const [currentPlaying, setCurrentPlaying] = useState(null);
  const [jumpToAyah, setJumpToAyah] = useState('');

  // ---------- Collapsible section state (initially hidden) ----------
  const [showDeedsSection, setShowDeedsSection] = useState(false); // Daily 30 deeds collapsed
  const [showDuaSection, setShowDuaSection] = useState(false);     // Salah duas collapsed

  // ---------- Daily deeds note ----------
  const [deedNote, setDeedNote] = useState(() => {
    return localStorage.getItem('dailyDeedsNote') || '';
  });

  // ---------- Surah progress note ----------
  const [surahProgressNote, setSurahProgressNote] = useState(() => {
    return localStorage.getItem('surahProgressNote') || '';
  });

  // Save notes
  useEffect(() => {
    localStorage.setItem('dailyDeedsNote', deedNote);
  }, [deedNote]);

  useEffect(() => {
    localStorage.setItem('surahProgressNote', surahProgressNote);
  }, [surahProgressNote]);

  // Tafsir modal
  const [tafsirModal, setTafsirModal] = useState({
    open: false,
    ayahNumber: null,
    tafsirText: '',
    loading: false,
    error: false,
  });

  // Note modal
  const [noteModal, setNoteModal] = useState({
    open: false,
    ayahNumber: null,
    note: '',
    initialNote: '',
  });

  // ---------- Daily deeds state ----------
  const [completedDeeds, setCompletedDeeds] = useState(() => {
    const saved = localStorage.getItem('dailyDeedsProgress');
    if (saved) {
      const parsed = safeJSONParse(saved, {});
      const initial = {};
      DAILY_DEEDS.forEach(deed => { initial[deed.id] = parsed[deed.id] || false; });
      return initial;
    } else {
      const initial = {};
      DAILY_DEEDS.forEach(deed => { initial[deed.id] = false; });
      return initial;
    }
  });

  // Save deeds
  useEffect(() => {
    localStorage.setItem('dailyDeedsProgress', JSON.stringify(completedDeeds));
  }, [completedDeeds]);

  const toggleDeed = (deedId) => {
    setCompletedDeeds(prev => ({ ...prev, [deedId]: !prev[deedId] }));
  };

  const resetDailyDeeds = () => {
    if (window.confirm('Reset all today\'s deeds? Previously completed ones will be unchecked.')) {
      const reset = {};
      DAILY_DEEDS.forEach(deed => { reset[deed.id] = false; });
      setCompletedDeeds(reset);
    }
  };

  const completedDeedsCount = Object.values(completedDeeds).filter(Boolean).length;

  // ---------- Refs ----------
  const topRef = useRef(null);
  const audioRef = useRef(null);
  const currentSurahRef = useRef(null); // to avoid localStorage race conditions

  // ---------- Load surah list ----------
  useEffect(() => {
    const fetchSurahs = async () => {
      try {
        const response = await axios.get('https://api.alquran.cloud/v1/surah');
        setSurahs(response.data.data);
      } catch (error) {
        console.error('Error fetching surahs:', error);
        showToast('Failed to load surah list', 'error');
      }
    };
    fetchSurahs();
  }, [showToast]);

  // ---------- Load progress for selected surah ----------
  useEffect(() => {
    if (selectedSurah) {
      currentSurahRef.current = selectedSurah.number;
      setCompletedAyahs(safeJSONParse(localStorage.getItem(`quranProgress_${selectedSurah.number}`), []));
      setBookmarkedAyahs(safeJSONParse(localStorage.getItem(`quranBookmarks_${selectedSurah.number}`), []));
      setAyahNotes(safeJSONParse(localStorage.getItem(`quranNotes_${selectedSurah.number}`), {}));
    } else {
      setCompletedAyahs([]);
      setBookmarkedAyahs([]);
      setAyahNotes({});
      currentSurahRef.current = null;
    }
  }, [selectedSurah]);

  // Save progress (only for current surah)
  useEffect(() => {
    if (currentSurahRef.current) {
      const key = `quranProgress_${currentSurahRef.current}`;
      if (completedAyahs.length > 0) localStorage.setItem(key, JSON.stringify(completedAyahs));
      else localStorage.removeItem(key);
    }
  }, [completedAyahs]);

  useEffect(() => {
    if (currentSurahRef.current) {
      const key = `quranBookmarks_${currentSurahRef.current}`;
      if (bookmarkedAyahs.length > 0) localStorage.setItem(key, JSON.stringify(bookmarkedAyahs));
      else localStorage.removeItem(key);
    }
  }, [bookmarkedAyahs]);

  useEffect(() => {
    if (currentSurahRef.current) {
      const key = `quranNotes_${currentSurahRef.current}`;
      if (Object.keys(ayahNotes).length > 0) localStorage.setItem(key, JSON.stringify(ayahNotes));
      else localStorage.removeItem(key);
    }
  }, [ayahNotes]);

  // ---------- Scroll to top button ----------
  useEffect(() => {
    const handleScroll = () => setShowScrollTop(window.scrollY > 300);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // ---------- Audio cleanup ----------
  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  // ---------- Fetch surah ayahs (Arabic + Bengali) ----------
  const fetchSurahDetails = async (surahNumber) => {
    setLoading(true);
    setError(null);
    try {
      const arabicRes = await axios.get(`https://api.alquran.cloud/v1/surah/${surahNumber}`);
      const banglaRes = await axios.get(`https://api.alquran.cloud/v1/surah/${surahNumber}/bn.bengali`);

      const arabicAyahs = arabicRes.data.data.ayahs;
      const banglaAyahs = banglaRes.data.data.ayahs;

      if (arabicAyahs.length !== banglaAyahs.length) {
        throw new Error('Mismatch in number of Arabic and Bengali ayahs');
      }

      const combined = arabicAyahs.map((ayah, index) => ({
        number: ayah.numberInSurah,
        arabic: ayah.text,
        bangla: banglaAyahs[index].text || 'Translation not available',
        juz: ayah.juz,
        page: ayah.page,
        audio: `https://cdn.islamic.network/quran/audio/128/ar.alafasy/${ayah.number}.mp3`,
      }));

      setAyahs(combined);
    } catch (error) {
      console.error('Error fetching surah details:', error);
      setError('Failed to load ayahs. Please try again later.');
      showToast('Failed to load ayahs', 'error');
    } finally {
      setLoading(false);
    }
  };

  // ---------- Surah selection handler ----------
  const handleSurahSelect = (surah) => {
    if (selectedSurah?.number === surah.number) return;
    setSelectedSurah(surah);
    fetchSurahDetails(surah.number);
  };

  const toggleAyahCompletion = (ayahNumber) => {
    setCompletedAyahs(prev =>
      prev.includes(ayahNumber) ? prev.filter(num => num !== ayahNumber) : [...prev, ayahNumber].sort((a, b) => a - b)
    );
  };

  const toggleBookmark = (ayahNumber) => {
    setBookmarkedAyahs(prev =>
      prev.includes(ayahNumber) ? prev.filter(num => num !== ayahNumber) : [...prev, ayahNumber].sort((a, b) => a - b)
    );
  };

  const playAudio = (ayahNumber, audioUrl) => {
    if (currentPlaying === ayahNumber) {
      audioRef.current.pause();
      setCurrentPlaying(null);
    } else {
      if (audioRef.current) audioRef.current.pause();
      const audio = new Audio(audioUrl);
      audioRef.current = audio;
      audio.play().catch(() => showToast('Could not play audio', 'error'));
      setCurrentPlaying(ayahNumber);

      audio.onended = () => {
        setCurrentPlaying(null);
        audioRef.current = null;
      };
      audio.onerror = () => {
        showToast('Could not play audio', 'error');
        setCurrentPlaying(null);
        audioRef.current = null;
      };
    }
  };

  const fetchTafsir = async (surahNumber, ayahNumber) => {
    setTafsirModal({ open: true, ayahNumber, tafsirText: '', loading: true, error: false });
    try {
      const response = await axios.get(
        `https://quranenc.com/api/v1/translation/tafseer/bn/ibn-kathir/${surahNumber}/${ayahNumber}`
      );
      const tafsir = response.data?.result?.text;
      if (!tafsir) throw new Error('No tafsir');
      setTafsirModal({ open: true, ayahNumber, tafsirText: tafsir, loading: false, error: false });
    } catch {
      setTafsirModal({ open: true, ayahNumber, tafsirText: '', loading: false, error: true });
    }
  };

  const closeTafsirModal = () => {
    setTafsirModal({ open: false, ayahNumber: null, tafsirText: '', loading: false, error: false });
  };

  const openNoteModal = (ayahNumber, currentNote = '') => {
    setNoteModal({ open: true, ayahNumber, note: currentNote, initialNote: currentNote });
  };

  const saveNote = () => {
    if (noteModal.ayahNumber && noteModal.note.trim()) {
      setAyahNotes(prev => ({ ...prev, [noteModal.ayahNumber]: noteModal.note.trim() }));
      showToast('Note saved');
    } else if (noteModal.ayahNumber && noteModal.note.trim() === '' && noteModal.initialNote) {
      setAyahNotes(prev => {
        const newNotes = { ...prev };
        delete newNotes[noteModal.ayahNumber];
        return newNotes;
      });
      showToast('Note removed');
    }
    setNoteModal({ open: false, ayahNumber: null, note: '', initialNote: '' });
  };

  const closeNoteModal = () => {
    if (noteModal.note !== noteModal.initialNote && !window.confirm('Your note is not saved. Do you still want to close?')) {
      return;
    }
    setNoteModal({ open: false, ayahNumber: null, note: '', initialNote: '' });
  };

  const copyAyah = (text, type) => copyToClipboard(text, `${type} copied!`);

  const shareAyah = (surahName, ayahNumber, arabic, bangla) => {
    const shareText = `${surahName} - Ayah ${ayahNumber}\n\n${arabic}\n\n${bangla}`;
    if (navigator.share) {
      navigator.share({ title: 'Quran Ayah', text: shareText }).catch(() => {});
    } else {
      copyToClipboard(shareText, 'Ayah copied!');
    }
  };

  const scrollToAyah = (ayahNumber) => {
    const element = document.getElementById(`ayah-${ayahNumber}`);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    } else {
      showToast('Invalid ayah number', 'error');
    }
  };

  const handleJumpChange = (e) => {
    const value = e.target.value;
    if (value === '' || /^[1-9]\d*$/.test(value)) setJumpToAyah(value);
  };

  const handleJumpClick = () => {
    if (!jumpToAyah) return;
    const num = parseInt(jumpToAyah, 10);
    if (num >= 1 && num <= ayahs.length) {
      scrollToAyah(num);
    } else {
      showToast(`Ayah number must be between 1 and ${ayahs.length}`, 'error');
    }
  };

  const scrollToTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });

  // ---------- Filtered surah list ----------
  const filteredSurahs = surahs.filter(surah =>
    surah.englishName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    surah.name.includes(searchTerm) ||
    surah.number.toString().includes(searchTerm)
  );

  // ---------- Juz range (after ayahs load) ----------
  const juzRange = ayahs.length > 0 ? `${ayahs[0].juz} - ${ayahs[ayahs.length - 1].juz}` : '1 - 30';

  // ---------- Render ----------
  return (
    <div className="space-y-6" ref={topRef}>
      {/* Toast */}
      {toast.show && (
        <div className={`fixed top-4 right-4 z-50 px-4 py-2 rounded-lg shadow-lg text-white ${
          toast.type === 'success' ? 'bg-green-600' : 'bg-red-600'
        }`}>
          {toast.message}
        </div>
      )}

      <h1 className="text-3xl font-bold text-center mb-8 text-gray-800 dark:text-white">
        Al-Quran & Daily Deeds
      </h1>

      {/* ---------- Surah Progress Note (new) ---------- */}
      <section className="bg-gradient-to-r from-purple-50 to-pink-50 dark:from-gray-800 dark:to-gray-700 p-6 rounded-2xl shadow-lg border border-purple-200 dark:border-gray-600 mb-8">
        <h2 className="text-2xl font-bold text-center mb-4 text-gray-800 dark:text-white flex items-center justify-center">
          <span className="mr-2">📋</span> Surah Progress Note
        </h2>
        <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
          <label htmlFor="surahProgressNote" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            How many Surahs have you completed? Write here (e.g., Completed 25 Surahs)
          </label>
          <textarea
            id="surahProgressNote"
            rows="2"
            value={surahProgressNote}
            onChange={(e) => setSurahProgressNote(e.target.value)}
            placeholder="E.g., I have completed 5 Surahs today. Total 30 Surahs completed."
            className="w-full p-3 border rounded-lg dark:bg-gray-900 dark:border-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition"
          />
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
            This note will be saved in your browser.
          </p>
        </div>
      </section>

      {/* ---------- Daily 30 Deeds (Collapsible - initially hidden) ---------- */}
      <section className="bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-gray-800 dark:to-gray-700 p-6 rounded-2xl shadow-lg border border-emerald-200 dark:border-gray-600 mb-8">
        <h2
          onClick={() => setShowDeedsSection(!showDeedsSection)}
          className="text-2xl font-bold text-center mb-6 text-gray-800 dark:text-white flex items-center justify-center cursor-pointer select-none"
        >
          <span className="mr-2">📿</span> Daily 30 Deeds
          <svg
            className={`w-6 h-6 ml-2 transform transition-transform duration-200 ${showDeedsSection ? 'rotate-180' : ''}`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </h2>

        {showDeedsSection && (
          <>
            <div className="mb-6 p-4 bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-between mb-2">
                <span className="text-gray-700 dark:text-gray-300 font-medium">Today's Progress:</span>
                <span className="text-xl font-bold text-emerald-600 dark:text-emerald-400">
                  {completedDeedsCount} / {DAILY_DEEDS.length}
                </span>
                <button
                  onClick={resetDailyDeeds}
                  className="px-3 py-1 text-sm bg-red-500 hover:bg-red-600 text-white rounded-full shadow transition"
                >
                  ↻ Reset
                </button>
              </div>
              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3">
                <div
                  className="bg-emerald-600 h-3 rounded-full transition-all duration-300"
                  style={{ width: `${(completedDeedsCount / DAILY_DEEDS.length) * 100}%` }}
                ></div>
              </div>
            </div>

            {/* Daily deeds note box */}
            <div className="mb-4 p-3 bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
              <label htmlFor="deedNote" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Your note (e.g., how much I did today, special comments)
              </label>
              <textarea
                id="deedNote"
                rows="2"
                value={deedNote}
                onChange={(e) => setDeedNote(e.target.value)}
                placeholder="Write here..."
                className="w-full p-2 border rounded-lg dark:bg-gray-900 dark:border-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition"
              />
            </div>

            <div className="max-h-96 overflow-y-auto pr-2 space-y-2">
              {DAILY_DEEDS.map((deed) => (
                <div
                  key={deed.id}
                  className={`flex items-start p-3 bg-white dark:bg-gray-800 rounded-lg shadow-sm border ${
                    completedDeeds[deed.id] ? 'border-emerald-400 bg-emerald-50 dark:bg-emerald-900/20' : 'border-gray-200 dark:border-gray-700'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={completedDeeds[deed.id] || false}
                    onChange={() => toggleDeed(deed.id)}
                    className="mt-1 w-4 h-4 rounded border-gray-300 text-emerald-600 focus:ring-emerald-500 cursor-pointer flex-shrink-0"
                  />
                  <div className="ml-3">
                    <p className="text-sm font-medium text-gray-800 dark:text-gray-200">{deed.name}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">{deed.category}</p>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </section>

      {/* ---------- Salah Duas (Collapsible - initially hidden) ---------- */}
      <section className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-gray-800 dark:to-gray-700 p-6 rounded-2xl shadow-lg border border-blue-200 dark:border-gray-600 mb-8">
        <h2
          onClick={() => setShowDuaSection(!showDuaSection)}
          className="text-2xl font-bold text-center mb-6 text-gray-800 dark:text-white flex items-center justify-center cursor-pointer select-none"
        >
          <span className="mr-2">🕌</span> Salah Duas
          <svg
            className={`w-6 h-6 ml-2 transform transition-transform duration-200 ${showDuaSection ? 'rotate-180' : ''}`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </h2>

        {showDuaSection && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
              <p className="font-medium text-emerald-700 dark:text-emerald-400 mb-2">Sana</p>
              <p className="text-gray-700 dark:text-gray-300 text-sm">{NAMAZ_DUAS.sana}</p>
            </div>
            <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
              <p className="font-medium text-emerald-700 dark:text-emerald-400 mb-2">Attahiyyat</p>
              <p className="text-gray-700 dark:text-gray-300 text-sm">{NAMAZ_DUAS.attahiyat}</p>
            </div>
            <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
              <p className="font-medium text-emerald-700 dark:text-emerald-400 mb-2">Durood Sharif</p>
              <p className="text-gray-700 dark:text-gray-300 text-sm">{NAMAZ_DUAS.durood}</p>
            </div>
            <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
              <p className="font-medium text-emerald-700 dark:text-emerald-400 mb-2">Rabbana Atina</p>
              <p className="text-gray-700 dark:text-gray-300 text-sm">{NAMAZ_DUAS.rabbana}</p>
            </div>
            <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 md:col-span-2">
              <p className="font-medium text-emerald-700 dark:text-emerald-400 mb-2">Qunoot</p>
              <p className="text-gray-700 dark:text-gray-300 text-sm">{NAMAZ_DUAS.qunoot}</p>
            </div>
          </div>
        )}
      </section>

      {/* Quran */}
      {!selectedSurah ? (
        // Surah list
        <section>
          <div className="mb-6">
            <input
              type="text"
              placeholder="Search Surah (name or number)..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full p-3 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredSurahs.map((surah) => {
              const completedCount = safeJSONParse(localStorage.getItem(`quranProgress_${surah.number}`), []).length;
              return (
                <button
                  key={surah.number}
                  onClick={() => handleSurahSelect(surah)}
                  className="p-5 bg-white dark:bg-gray-800 rounded-xl shadow-md hover:shadow-xl transition-all duration-300 text-left border border-gray-200 dark:border-gray-700 hover:scale-[1.02] focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-2xl font-arabic text-gray-800 dark:text-gray-200">{surah.name}</span>
                    <span className="text-xs font-medium bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 px-2 py-1 rounded-full">#{surah.number}</span>
                  </div>
                  <p className="text-gray-700 dark:text-gray-300 font-medium">{surah.englishName}</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400 italic">{surah.englishNameTranslation}</p>
                  <div className="flex justify-between items-center mt-3 text-xs text-gray-500 dark:text-gray-400">
                    <span>Ayahs: {surah.numberOfAyahs}</span>
                    <span className={`px-2 py-1 rounded-full ${surah.revelationType === 'Meccan' ? 'bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200' : 'bg-amber-100 dark:bg-amber-900 text-amber-800 dark:text-amber-200'}`}>
                      {surah.revelationType === 'Meccan' ? 'Meccan' : 'Madinan'}
                    </span>
                  </div>
                  {completedCount > 0 && (
                    <div className="mt-3 w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                      <div className="bg-emerald-600 h-2 rounded-full" style={{ width: `${(completedCount / surah.numberOfAyahs) * 100}%` }}></div>
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </section>
      ) : (
        // Specific surah ayahs
        <section key={selectedSurah.number}>
          {/* Header */}
          <div className="bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-gray-800 dark:to-gray-700 p-6 rounded-2xl shadow-lg mb-8 border border-emerald-200 dark:border-gray-600">
            <button
              onClick={() => {
                setSelectedSurah(null);
                setAyahs([]);
                setCurrentPlaying(null);
                if (audioRef.current) {
                  audioRef.current.pause();
                  audioRef.current = null;
                }
              }}
              className="mb-4 inline-flex items-center text-emerald-600 hover:text-emerald-700 dark:text-emerald-400 dark:hover:text-emerald-300 font-medium transition-colors"
            >
              <svg className="w-5 h-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              Back to Surah List
            </button>
            <div className="text-center md:text-left">
              <h2 className="text-3xl font-bold mb-2 text-gray-800 dark:text-white">
                {selectedSurah.englishName} <span className="font-arabic text-4xl text-emerald-600 dark:text-emerald-400">({selectedSurah.name})</span>
              </h2>
              <p className="text-lg text-gray-600 dark:text-gray-300 italic mb-4">{selectedSurah.englishNameTranslation}</p>
              <div className="flex flex-wrap justify-center md:justify-start gap-3 text-sm">
                <span className="px-3 py-1 bg-white dark:bg-gray-900 rounded-full shadow-sm">Ayahs: <strong>{selectedSurah.numberOfAyahs}</strong></span>
                <span className="px-3 py-1 bg-white dark:bg-gray-900 rounded-full shadow-sm">Juz: {juzRange}</span>
                <span className="px-3 py-1 bg-white dark:bg-gray-900 rounded-full shadow-sm">Revelation: {selectedSurah.revelationType === 'Meccan' ? 'Meccan' : 'Madinan'}</span>
              </div>
              {ayahs.length > 0 && (
                <div className="mt-4">
                  <div className="flex items-center justify-between text-sm text-gray-700 dark:text-gray-300 mb-1">
                    <span>Progress:</span>
                    <span>{completedAyahs.length} / {ayahs.length} ayahs completed</span>
                  </div>
                  <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2.5">
                    <div className="bg-emerald-600 h-2.5 rounded-full" style={{ width: `${(completedAyahs.length / ayahs.length) * 100}%` }}></div>
                  </div>
                </div>
              )}
            </div>
            <div className="flex flex-wrap justify-between items-center gap-4 mt-6">
              <div className="flex gap-2">
                <label className="flex items-center space-x-2 cursor-pointer bg-white dark:bg-gray-900 px-4 py-2 rounded-full shadow-sm">
                  <input type="checkbox" checked={showArabic} onChange={(e) => setShowArabic(e.target.checked)} className="rounded text-emerald-600 focus:ring-emerald-500" />
                  <span className="text-gray-700 dark:text-gray-300">Arabic</span>
                </label>
                <label className="flex items-center space-x-2 cursor-pointer bg-white dark:bg-gray-900 px-4 py-2 rounded-full shadow-sm">
                  <input type="checkbox" checked={showBangla} onChange={(e) => setShowBangla(e.target.checked)} className="rounded text-emerald-600 focus:ring-emerald-500" />
                  <span className="text-gray-700 dark:text-gray-300">Bengali</span>
                </label>
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  inputMode="numeric"
                  pattern="\d*"
                  value={jumpToAyah}
                  onChange={handleJumpChange}
                  placeholder="Ayah No."
                  className="w-20 px-2 py-1 border rounded dark:bg-gray-900 dark:border-gray-700 text-gray-900 dark:text-white"
                />
                <button onClick={handleJumpClick} className="px-3 py-1 bg-emerald-600 text-white rounded hover:bg-emerald-700 disabled:opacity-50" disabled={!jumpToAyah}>Go</button>
              </div>
            </div>
          </div>

          {error && <div className="text-center py-12 text-red-600 dark:text-red-400">{error}</div>}
          {loading && !error && (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-16 w-16 border-4 border-emerald-600 border-t-transparent mx-auto"></div>
              <p className="mt-4 text-gray-600 dark:text-gray-400">Loading Ayahs...</p>
            </div>
          )}
          {!loading && !error && ayahs.length > 0 && (
            <>
              <div className="mb-4 text-center text-gray-600 dark:text-gray-400">
                Total {ayahs.length} ayahs. You have completed {completedAyahs.length}.
                {bookmarkedAyahs.length > 0 && ` | Bookmarks: ${bookmarkedAyahs.length}`}
              </div>
              <div className="space-y-4">
                {ayahs.map((ayah) => (
                  <div
                    key={ayah.number}
                    id={`ayah-${ayah.number}`}
                    className={`group p-6 bg-white dark:bg-gray-800 rounded-xl shadow-md hover:shadow-xl transition-all duration-300 border ${
                      completedAyahs.includes(ayah.number) ? 'border-emerald-400 dark:border-emerald-600 bg-emerald-50 dark:bg-emerald-900/20' : 'border-gray-200 dark:border-gray-700'
                    } ${bookmarkedAyahs.includes(ayah.number) ? 'ring-2 ring-yellow-400' : ''}`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="flex-shrink-0 mt-1">
                        <input
                          type="checkbox"
                          checked={completedAyahs.includes(ayah.number)}
                          onChange={() => toggleAyahCompletion(ayah.number)}
                          className="w-5 h-5 rounded border-gray-300 text-emerald-600 focus:ring-emerald-500 cursor-pointer"
                        />
                      </div>
                      <div className="flex-1">
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                          <div className="flex items-center gap-2">
                            <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-emerald-100 dark:bg-emerald-900 text-emerald-800 dark:text-emerald-200 text-sm font-semibold">
                              {ayah.number}
                            </span>
                            <span className="text-xs text-gray-500 dark:text-gray-400">Juz {ayah.juz} | Page {ayah.page}</span>
                          </div>
                          <div className="flex flex-wrap gap-2">
                            <button onClick={() => playAudio(ayah.number, ayah.audio)} className={`text-xs px-2 py-1 rounded-full transition ${currentPlaying === ayah.number ? 'bg-red-500 text-white' : 'bg-purple-100 hover:bg-purple-200 dark:bg-purple-900 dark:hover:bg-purple-800 text-purple-800 dark:text-purple-200'}`}>
                              {currentPlaying === ayah.number ? 'Stop' : 'Recite'}
                            </button>
                            <button onClick={() => toggleBookmark(ayah.number)} className={`text-xs px-2 py-1 rounded-full transition ${bookmarkedAyahs.includes(ayah.number) ? 'bg-yellow-500 text-white' : 'bg-yellow-100 hover:bg-yellow-200 dark:bg-yellow-900 dark:hover:bg-yellow-800 text-yellow-800 dark:text-yellow-200'}`}>
                              {bookmarkedAyahs.includes(ayah.number) ? '★ Bookmark' : '☆ Bookmark'}
                            </button>
                            <button onClick={() => fetchTafsir(selectedSurah.number, ayah.number)} className="text-xs bg-blue-100 hover:bg-blue-200 dark:bg-blue-900 dark:hover:bg-blue-800 text-blue-800 dark:text-blue-200 px-2 py-1 rounded-full transition">Tafsir</button>
                            <button onClick={() => openNoteModal(ayah.number, ayahNotes[ayah.number] || '')} className={`text-xs px-2 py-1 rounded-full transition ${ayahNotes[ayah.number] ? 'bg-green-500 text-white' : 'bg-green-100 hover:bg-green-200 dark:bg-green-900 dark:hover:bg-green-800 text-green-800 dark:text-green-200'}`}>
                              {ayahNotes[ayah.number] ? 'Note 📝' : 'Note +'}
                            </button>
                            <button onClick={() => copyAyah(ayah.arabic, 'Arabic')} className="text-xs bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-800 dark:text-gray-200 px-2 py-1 rounded-full transition" title="Copy Arabic">📋 Arabic</button>
                            <button onClick={() => shareAyah(selectedSurah.englishName, ayah.number, ayah.arabic, ayah.bangla)} className="text-xs bg-indigo-100 hover:bg-indigo-200 dark:bg-indigo-900 dark:hover:bg-indigo-800 text-indigo-800 dark:text-indigo-200 px-2 py-1 rounded-full transition">↪️ Share</button>
                          </div>
                        </div>
                        {showArabic && <p className="text-2xl md:text-3xl text-right font-arabic leading-loose mb-4 text-gray-800 dark:text-gray-200">{ayah.arabic}</p>}
                        {showBangla && showArabic && <hr className="my-3 border-gray-200 dark:border-gray-700" />}
                        {showBangla && <p className="text-gray-700 dark:text-gray-300 text-base md:text-lg leading-relaxed">{ayah.bangla}</p>}
                        {ayahNotes[ayah.number] && (
                          <div className="mt-3 p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg border border-yellow-200 dark:border-yellow-800">
                            <p className="text-sm text-gray-700 dark:text-gray-300"><span className="font-bold">📝 Note:</span> {ayahNotes[ayah.number]}</p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
          {!loading && !error && ayahs.length === 0 && <div className="text-center py-12 text-gray-600 dark:text-gray-400">No ayahs found.</div>}
          <div className="text-center mt-8">
            <button
              onClick={() => {
                setSelectedSurah(null);
                setAyahs([]);
                setCurrentPlaying(null);
                if (audioRef.current) {
                  audioRef.current.pause();
                  audioRef.current = null;
                }
              }}
              className="px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-full shadow-lg transition-colors font-medium"
            >
              Back to Surah List
            </button>
          </div>
        </section>
      )}

      {/* Tafsir Modal */}
      {tafsirModal.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50" onClick={closeTafsirModal} role="dialog" aria-modal="true" aria-labelledby="tafsir-title">
          <div className="bg-white dark:bg-gray-800 rounded-2xl max-w-2xl w-full max-h-[80vh] overflow-y-auto p-6 shadow-xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-4">
              <h3 id="tafsir-title" className="text-xl font-bold text-gray-800 dark:text-white">Tafsir - Ayah {tafsirModal.ayahNumber}</h3>
              <button onClick={closeTafsirModal} className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200" aria-label="Close">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
            {tafsirModal.loading ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-12 w-12 border-4 border-emerald-600 border-t-transparent mx-auto"></div>
                <p className="mt-4 text-gray-600 dark:text-gray-400">Loading Tafsir...</p>
              </div>
            ) : tafsirModal.error ? (
              <div className="text-center py-8 text-red-600 dark:text-red-400">Failed to load Tafsir. Please try again later.</div>
            ) : (
              <div className="prose dark:prose-invert max-w-none" style={{ whiteSpace: 'pre-wrap' }}>{tafsirModal.tafsirText}</div>
            )}
          </div>
        </div>
      )}

      {/* Note Modal */}
      {noteModal.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50" onClick={closeNoteModal} role="dialog" aria-modal="true" aria-labelledby="note-title">
          <div className="bg-white dark:bg-gray-800 rounded-2xl max-w-lg w-full p-6 shadow-xl" onClick={(e) => e.stopPropagation()}>
            <h3 id="note-title" className="text-xl font-bold mb-4 text-gray-800 dark:text-white">Ayah {noteModal.ayahNumber} - Note</h3>
            <textarea
              value={noteModal.note}
              onChange={(e) => setNoteModal({ ...noteModal, note: e.target.value })}
              placeholder="Write your note..."
              rows="5"
              className="w-full p-3 border rounded-lg dark:bg-gray-900 dark:border-gray-700 focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition text-gray-900 dark:text-white"
            />
            <div className="flex justify-end gap-2 mt-4">
              <button onClick={closeNoteModal} className="px-4 py-2 text-gray-600 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200">Cancel</button>
              <button onClick={saveNote} className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg">Save</button>
            </div>
          </div>
        </div>
      )}

      {/* Scroll to Top */}
      {showScrollTop && (
        <button onClick={scrollToTop} className="fixed bottom-6 right-6 p-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-full shadow-lg transition-all duration-300 hover:scale-110 focus:outline-none focus:ring-2 focus:ring-emerald-500 z-50" aria-label="Go to top">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" /></svg>
        </button>
      )}
    </div>
  );
};

export default Quran;