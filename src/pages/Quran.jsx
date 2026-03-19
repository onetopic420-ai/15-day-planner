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

  // ---------- Refs to avoid race conditions ----------
  const currentFetchSurah = useRef(null);   // for fetch cancellation
  const audioRef = useRef(null);            // current audio element
  const currentSurahRef = useRef(null);     // for localStorage

  // ---------- Collapsible section state (initially hidden) ----------
  const [showDeedsSection, setShowDeedsSection] = useState(false);
  const [showDuaSection, setShowDuaSection] = useState(false);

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

  // ---------- Audio cleanup on unmount ----------
  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.onended = null;
        audioRef.current.onerror = null;
        audioRef.current = null;
      }
    };
  }, []);

  // ---------- Fetch surah ayahs (Arabic + Bengali) ----------
  const fetchSurahDetails = async (surahNumber) => {
    setLoading(true);
    setError(null);
    currentFetchSurah.current = surahNumber; // mark current request

    try {
      const arabicRes = await axios.get(`https://api.alquran.cloud/v1/surah/${surahNumber}`);
      const banglaRes = await axios.get(`https://api.alquran.cloud/v1/surah/${surahNumber}/bn.bengali`);

      // If this request is no longer the latest, ignore it
      if (currentFetchSurah.current !== surahNumber) return;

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
      if (currentFetchSurah.current === surahNumber) {
        setError('Failed to load ayahs. Please try again later.');
        showToast('Failed to load ayahs', 'error');
      }
    } finally {
      if (currentFetchSurah.current === surahNumber) {
        setLoading(false);
      }
    }
  };

  // ---------- Surah selection handler ----------
  const handleSurahSelect = (surah) => {
    if (selectedSurah?.number === surah.number) return;

    // Stop any playing audio
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.onended = null;
      audioRef.current.onerror = null;
      audioRef.current = null;
      setCurrentPlaying(null);
    }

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
      // Stop current audio
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.onended = null;
        audioRef.current.onerror = null;
        audioRef.current = null;
      }
      setCurrentPlaying(null);
    } else {
      // Stop previous audio if any
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.onended = null;
        audioRef.current.onerror = null;
        audioRef.current = null;
      }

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

      <h1 className="mb-8 text-3xl font-bold text-center text-gray-800 dark:text-white">
        Al-Quran & Daily Deeds
      </h1>

      {/* ---------- Surah Progress Note ---------- */}
      <section className="p-6 mb-8 border border-purple-200 shadow-lg bg-gradient-to-r from-purple-50 to-pink-50 dark:from-gray-800 dark:to-gray-700 rounded-2xl dark:border-gray-600">
        <h2 className="flex items-center justify-center mb-4 text-2xl font-bold text-center text-gray-800 dark:text-white">
          <span className="mr-2">📋</span> Surah Progress Note
        </h2>
        <div className="p-4 bg-white border border-gray-200 shadow-sm dark:bg-gray-800 rounded-xl dark:border-gray-700">
          <label htmlFor="surahProgressNote" className="block mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">
            How many Surahs have you completed? Write here (e.g., Completed 25 Surahs)
          </label>
          <textarea
            id="surahProgressNote"
            rows="2"
            value={surahProgressNote}
            onChange={(e) => setSurahProgressNote(e.target.value)}
            placeholder="E.g., I have completed 5 Surahs today. Total 30 Surahs completed."
            className="w-full p-3 text-gray-900 placeholder-gray-500 transition border rounded-lg outline-none dark:bg-gray-900 dark:border-gray-700 dark:text-white dark:placeholder-gray-400 focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          />
          <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
            This note will be saved in your browser.
          </p>
        </div>
      </section>

      {/* ---------- Daily 30 Deeds (Collapsible) ---------- */}
      <section className="p-6 mb-8 border shadow-lg bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-gray-800 dark:to-gray-700 rounded-2xl border-emerald-200 dark:border-gray-600">
        <h2
          onClick={() => setShowDeedsSection(!showDeedsSection)}
          className="flex items-center justify-center mb-6 text-2xl font-bold text-center text-gray-800 cursor-pointer select-none dark:text-white"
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
            <div className="p-4 mb-6 bg-white border border-gray-200 shadow-sm dark:bg-gray-800 rounded-xl dark:border-gray-700">
              <div className="flex items-center justify-between mb-2">
                <span className="font-medium text-gray-700 dark:text-gray-300">Today's Progress:</span>
                <span className="text-xl font-bold text-emerald-600 dark:text-emerald-400">
                  {completedDeedsCount} / {DAILY_DEEDS.length}
                </span>
                <button
                  onClick={resetDailyDeeds}
                  className="px-3 py-1 text-sm text-white transition bg-red-500 rounded-full shadow hover:bg-red-600"
                >
                  ↻ Reset
                </button>
              </div>
              <div className="w-full h-3 bg-gray-200 rounded-full dark:bg-gray-700">
                <div
                  className="h-3 transition-all duration-300 rounded-full bg-emerald-600"
                  style={{ width: `${(completedDeedsCount / DAILY_DEEDS.length) * 100}%` }}
                ></div>
              </div>
            </div>

            {/* Daily deeds note box */}
            <div className="p-3 mb-4 bg-white border border-gray-200 shadow-sm dark:bg-gray-800 rounded-xl dark:border-gray-700">
              <label htmlFor="deedNote" className="block mb-1 text-sm font-medium text-gray-700 dark:text-gray-300">
                Your note (e.g., how much I did today, special comments)
              </label>
              <textarea
                id="deedNote"
                rows="2"
                value={deedNote}
                onChange={(e) => setDeedNote(e.target.value)}
                placeholder="Write here..."
                className="w-full p-2 text-gray-900 placeholder-gray-500 transition border rounded-lg outline-none dark:bg-gray-900 dark:border-gray-700 dark:text-white dark:placeholder-gray-400 focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
              />
            </div>

            <div className="pr-2 space-y-2 overflow-y-auto max-h-96">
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
                    className="flex-shrink-0 w-4 h-4 mt-1 border-gray-300 rounded cursor-pointer text-emerald-600 focus:ring-emerald-500"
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

      {/* ---------- Salah Duas (Collapsible) ---------- */}
      <section className="p-6 mb-8 border border-blue-200 shadow-lg bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-gray-800 dark:to-gray-700 rounded-2xl dark:border-gray-600">
        <h2
          onClick={() => setShowDuaSection(!showDuaSection)}
          className="flex items-center justify-center mb-6 text-2xl font-bold text-center text-gray-800 cursor-pointer select-none dark:text-white"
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
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="p-4 bg-white border border-gray-200 shadow-sm dark:bg-gray-800 rounded-xl dark:border-gray-700">
              <p className="mb-2 font-medium text-emerald-700 dark:text-emerald-400">Sana</p>
              <p className="text-sm text-gray-700 dark:text-gray-300">{NAMAZ_DUAS.sana}</p>
            </div>
            <div className="p-4 bg-white border border-gray-200 shadow-sm dark:bg-gray-800 rounded-xl dark:border-gray-700">
              <p className="mb-2 font-medium text-emerald-700 dark:text-emerald-400">Attahiyyat</p>
              <p className="text-sm text-gray-700 dark:text-gray-300">{NAMAZ_DUAS.attahiyat}</p>
            </div>
            <div className="p-4 bg-white border border-gray-200 shadow-sm dark:bg-gray-800 rounded-xl dark:border-gray-700">
              <p className="mb-2 font-medium text-emerald-700 dark:text-emerald-400">Durood Sharif</p>
              <p className="text-sm text-gray-700 dark:text-gray-300">{NAMAZ_DUAS.durood}</p>
            </div>
            <div className="p-4 bg-white border border-gray-200 shadow-sm dark:bg-gray-800 rounded-xl dark:border-gray-700">
              <p className="mb-2 font-medium text-emerald-700 dark:text-emerald-400">Rabbana Atina</p>
              <p className="text-sm text-gray-700 dark:text-gray-300">{NAMAZ_DUAS.rabbana}</p>
            </div>
            <div className="p-4 bg-white border border-gray-200 shadow-sm dark:bg-gray-800 rounded-xl dark:border-gray-700 md:col-span-2">
              <p className="mb-2 font-medium text-emerald-700 dark:text-emerald-400">Qunoot</p>
              <p className="text-sm text-gray-700 dark:text-gray-300">{NAMAZ_DUAS.qunoot}</p>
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
              className="w-full p-3 text-gray-900 placeholder-gray-500 transition bg-white border border-gray-300 rounded-lg outline-none dark:bg-gray-800 dark:border-gray-600 dark:text-white dark:placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredSurahs.map((surah) => {
              const completedCount = safeJSONParse(localStorage.getItem(`quranProgress_${surah.number}`), []).length;
              return (
                <button
                  key={surah.number}
                  onClick={() => handleSurahSelect(surah)}
                  className="p-5 bg-white dark:bg-gray-800 rounded-xl shadow-md hover:shadow-xl transition-all duration-300 text-left border border-gray-200 dark:border-gray-700 hover:scale-[1.02] focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-2xl text-gray-800 font-arabic dark:text-gray-200">{surah.name}</span>
                    <span className="px-2 py-1 text-xs font-medium text-blue-800 bg-blue-100 rounded-full dark:bg-blue-900 dark:text-blue-200">#{surah.number}</span>
                  </div>
                  <p className="font-medium text-gray-700 dark:text-gray-300">{surah.englishName}</p>
                  <p className="text-sm italic text-gray-500 dark:text-gray-400">{surah.englishNameTranslation}</p>
                  <div className="flex items-center justify-between mt-3 text-xs text-gray-500 dark:text-gray-400">
                    <span>Ayahs: {surah.numberOfAyahs}</span>
                    <span className={`px-2 py-1 rounded-full ${surah.revelationType === 'Meccan' ? 'bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200' : 'bg-amber-100 dark:bg-amber-900 text-amber-800 dark:text-amber-200'}`}>
                      {surah.revelationType === 'Meccan' ? 'Meccan' : 'Madinan'}
                    </span>
                  </div>
                  {completedCount > 0 && (
                    <div className="w-full h-2 mt-3 bg-gray-200 rounded-full dark:bg-gray-700">
                      <div className="h-2 rounded-full bg-emerald-600" style={{ width: `${(completedCount / surah.numberOfAyahs) * 100}%` }}></div>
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
          <div className="p-6 mb-8 border shadow-lg bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-gray-800 dark:to-gray-700 rounded-2xl border-emerald-200 dark:border-gray-600">
            <button
              onClick={() => {
                setSelectedSurah(null);
                setAyahs([]);
                setCurrentPlaying(null);
                if (audioRef.current) {
                  audioRef.current.pause();
                  audioRef.current.onended = null;
                  audioRef.current.onerror = null;
                  audioRef.current = null;
                }
              }}
              className="inline-flex items-center mb-4 font-medium transition-colors text-emerald-600 hover:text-emerald-700 dark:text-emerald-400 dark:hover:text-emerald-300"
            >
              <svg className="w-5 h-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              Back to Surah List
            </button>
            <div className="text-center md:text-left">
              <h2 className="mb-2 text-3xl font-bold text-gray-800 dark:text-white">
                {selectedSurah.englishName} <span className="text-4xl font-arabic text-emerald-600 dark:text-emerald-400">({selectedSurah.name})</span>
              </h2>
              <p className="mb-4 text-lg italic text-gray-600 dark:text-gray-300">{selectedSurah.englishNameTranslation}</p>
              <div className="flex flex-wrap justify-center gap-3 text-sm md:justify-start">
                <span className="px-3 py-1 bg-white rounded-full shadow-sm dark:bg-gray-900">Ayahs: <strong>{selectedSurah.numberOfAyahs}</strong></span>
                <span className="px-3 py-1 bg-white rounded-full shadow-sm dark:bg-gray-900">Juz: {juzRange}</span>
                <span className="px-3 py-1 bg-white rounded-full shadow-sm dark:bg-gray-900">Revelation: {selectedSurah.revelationType === 'Meccan' ? 'Meccan' : 'Madinan'}</span>
              </div>
              {ayahs.length > 0 && (
                <div className="mt-4">
                  <div className="flex items-center justify-between mb-1 text-sm text-gray-700 dark:text-gray-300">
                    <span>Progress:</span>
                    <span>{completedAyahs.length} / {ayahs.length} ayahs completed</span>
                  </div>
                  <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2.5">
                    <div className="bg-emerald-600 h-2.5 rounded-full" style={{ width: `${(completedAyahs.length / ayahs.length) * 100}%` }}></div>
                  </div>
                </div>
              )}
            </div>

            {/* New: Complete All / Reset All buttons */}
            <div className="flex flex-wrap items-center justify-between gap-4 mt-6">
              <div className="flex gap-2">
                <button
                  onClick={() => setCompletedAyahs(ayahs.map(a => a.number))}
                  disabled={!ayahs.length}
                  className="px-3 py-1 text-sm text-white rounded bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50"
                >
                  ✅ Complete All
                </button>
                <button
                  onClick={() => setCompletedAyahs([])}
                  disabled={!ayahs.length}
                  className="px-3 py-1 text-sm text-white bg-red-600 rounded hover:bg-red-700 disabled:opacity-50"
                >
                  🔄 Reset All
                </button>
              </div>
              <div className="flex gap-2">
                <label className="flex items-center px-4 py-2 space-x-2 bg-white rounded-full shadow-sm cursor-pointer dark:bg-gray-900">
                  <input type="checkbox" checked={showArabic} onChange={(e) => setShowArabic(e.target.checked)} className="rounded text-emerald-600 focus:ring-emerald-500" />
                  <span className="text-gray-700 dark:text-gray-300">Arabic</span>
                </label>
                <label className="flex items-center px-4 py-2 space-x-2 bg-white rounded-full shadow-sm cursor-pointer dark:bg-gray-900">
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
                  className="w-20 px-2 py-1 text-gray-900 border rounded dark:bg-gray-900 dark:border-gray-700 dark:text-white"
                />
                <button onClick={handleJumpClick} className="px-3 py-1 text-white rounded bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50" disabled={!jumpToAyah}>Go</button>
              </div>
            </div>
          </div>

          {error && <div className="py-12 text-center text-red-600 dark:text-red-400">{error}</div>}
          {loading && !error && (
            <div className="py-12 text-center">
              <div className="w-16 h-16 mx-auto border-4 rounded-full animate-spin border-emerald-600 border-t-transparent"></div>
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
                          className="w-5 h-5 border-gray-300 rounded cursor-pointer text-emerald-600 focus:ring-emerald-500"
                        />
                      </div>
                      <div className="flex-1">
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                          <div className="flex items-center gap-2">
                            <span className="inline-flex items-center justify-center w-8 h-8 text-sm font-semibold rounded-full bg-emerald-100 dark:bg-emerald-900 text-emerald-800 dark:text-emerald-200">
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
                            <button onClick={() => fetchTafsir(selectedSurah.number, ayah.number)} className="px-2 py-1 text-xs text-blue-800 transition bg-blue-100 rounded-full hover:bg-blue-200 dark:bg-blue-900 dark:hover:bg-blue-800 dark:text-blue-200">Tafsir</button>
                            <button onClick={() => openNoteModal(ayah.number, ayahNotes[ayah.number] || '')} className={`text-xs px-2 py-1 rounded-full transition ${ayahNotes[ayah.number] ? 'bg-green-500 text-white' : 'bg-green-100 hover:bg-green-200 dark:bg-green-900 dark:hover:bg-green-800 text-green-800 dark:text-green-200'}`}>
                              {ayahNotes[ayah.number] ? 'Note 📝' : 'Note +'}
                            </button>
                            <button onClick={() => copyAyah(ayah.arabic, 'Arabic')} className="px-2 py-1 text-xs text-gray-800 transition bg-gray-100 rounded-full hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 dark:text-gray-200" title="Copy Arabic">📋 Arabic</button>
                            <button onClick={() => shareAyah(selectedSurah.englishName, ayah.number, ayah.arabic, ayah.bangla)} className="px-2 py-1 text-xs text-indigo-800 transition bg-indigo-100 rounded-full hover:bg-indigo-200 dark:bg-indigo-900 dark:hover:bg-indigo-800 dark:text-indigo-200">↪️ Share</button>
                          </div>
                        </div>
                        {showArabic && <p className="mb-4 text-2xl leading-loose text-right text-gray-800 md:text-3xl font-arabic dark:text-gray-200">{ayah.arabic}</p>}
                        {showBangla && showArabic && <hr className="my-3 border-gray-200 dark:border-gray-700" />}
                        {showBangla && <p className="text-base leading-relaxed text-gray-700 dark:text-gray-300 md:text-lg">{ayah.bangla}</p>}
                        {ayahNotes[ayah.number] && (
                          <div className="p-3 mt-3 border border-yellow-200 rounded-lg bg-yellow-50 dark:bg-yellow-900/20 dark:border-yellow-800">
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
          {!loading && !error && ayahs.length === 0 && <div className="py-12 text-center text-gray-600 dark:text-gray-400">No ayahs found.</div>}
          <div className="mt-8 text-center">
            <button
              onClick={() => {
                setSelectedSurah(null);
                setAyahs([]);
                setCurrentPlaying(null);
                if (audioRef.current) {
                  audioRef.current.pause();
                  audioRef.current.onended = null;
                  audioRef.current.onerror = null;
                  audioRef.current = null;
                }
              }}
              className="px-6 py-3 font-medium text-white transition-colors rounded-full shadow-lg bg-emerald-600 hover:bg-emerald-700"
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
            <div className="flex items-center justify-between mb-4">
              <h3 id="tafsir-title" className="text-xl font-bold text-gray-800 dark:text-white">Tafsir - Ayah {tafsirModal.ayahNumber}</h3>
              <button onClick={closeTafsirModal} className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200" aria-label="Close">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
            {tafsirModal.loading ? (
              <div className="py-8 text-center">
                <div className="w-12 h-12 mx-auto border-4 rounded-full animate-spin border-emerald-600 border-t-transparent"></div>
                <p className="mt-4 text-gray-600 dark:text-gray-400">Loading Tafsir...</p>
              </div>
            ) : tafsirModal.error ? (
              <div className="py-8 text-center text-red-600 dark:text-red-400">Failed to load Tafsir. Please try again later.</div>
            ) : (
              <div className="prose dark:prose-invert max-w-none" style={{ whiteSpace: 'pre-wrap' }}>{tafsirModal.tafsirText}</div>
            )}
          </div>
        </div>
      )}

      {/* Note Modal */}
      {noteModal.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50" onClick={closeNoteModal} role="dialog" aria-modal="true" aria-labelledby="note-title">
          <div className="w-full max-w-lg p-6 bg-white shadow-xl dark:bg-gray-800 rounded-2xl" onClick={(e) => e.stopPropagation()}>
            <h3 id="note-title" className="mb-4 text-xl font-bold text-gray-800 dark:text-white">Ayah {noteModal.ayahNumber} - Note</h3>
            <textarea
              value={noteModal.note}
              onChange={(e) => setNoteModal({ ...noteModal, note: e.target.value })}
              placeholder="Write your note..."
              rows="5"
              className="w-full p-3 text-gray-900 transition border rounded-lg outline-none dark:bg-gray-900 dark:border-gray-700 focus:ring-2 focus:ring-emerald-500 focus:border-transparent dark:text-white"
            />
            <div className="flex justify-end gap-2 mt-4">
              <button onClick={closeNoteModal} className="px-4 py-2 text-gray-600 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200">Cancel</button>
              <button onClick={saveNote} className="px-4 py-2 text-white rounded-lg bg-emerald-600 hover:bg-emerald-700">Save</button>
            </div>
          </div>
        </div>
      )}

      {/* Scroll to Top */}
      {showScrollTop && (
        <button onClick={scrollToTop} className="fixed z-50 p-3 text-white transition-all duration-300 rounded-full shadow-lg bottom-6 right-6 bg-emerald-600 hover:bg-emerald-700 hover:scale-110 focus:outline-none focus:ring-2 focus:ring-emerald-500" aria-label="Go to top">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" /></svg>
        </button>
      )}
    </div>
  );
};

export default Quran;