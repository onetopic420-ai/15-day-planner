import { useState, useEffect, useRef, useCallback } from 'react';
import axios from 'axios';

// ========== ধ্রুবক (কম্পোনেন্টের বাইরে) ==========
const DAILY_DEEDS = [
  { id: 1, name: 'সূরা ফাতিহা পাঠ করা', category: 'কুরআন' },
  { id: 2, name: 'আয়াতুল কুরসি পাঠ করা', category: 'কুরআন' },
  { id: 3, name: 'সূরা ইখলাস (৩ বার) পাঠ করা', category: 'কুরআন' },
  { id: 4, name: 'সূরা ফালাক ও নাস (৩ বার) পাঠ করা', category: 'কুরআন' },
  { id: 5, name: 'সকাল-সন্ধ্যার দুয়া পাঠ করা', category: 'দুয়া' },
  { id: 6, name: 'ঘুমানোর আগে দুয়া পাঠ করা', category: 'দুয়া' },
  { id: 7, name: 'বাথরুমে প্রবেশের দুয়া', category: 'দুয়া' },
  { id: 8, name: 'বাথরুম থেকে বের হওয়ার দুয়া', category: 'দুয়া' },
  { id: 9, name: 'খাওয়া শুরু ও শেষের দুয়া', category: 'দুয়া' },
  { id: 10, name: 'নতুন জামা পরার দুয়া', category: 'দুয়া' },
  { id: 11, name: 'মসজিদে যাওয়ার দুয়া', category: 'দুয়া' },
  { id: 12, name: 'আযানের জবাব দেওয়া', category: 'দুয়া' },
  { id: 13, name: 'ইস্তিগফার (আস্তাগফিরুল্লাহ) ১০০ বার', category: 'জিকির' },
  { id: 14, name: 'সুবহানাল্লাহ ৩৩ বার', category: 'জিকির' },
  { id: 15, name: 'আলহামদুলিল্লাহ ৩৩ বার', category: 'জিকির' },
  { id: 16, name: 'আল্লাহু আকবার ৩৪ বার', category: 'জিকির' },
  { id: 17, name: 'লা ইলাহা ইল্লাল্লাহ ১০০ বার', category: 'জিকির' },
  { id: 18, name: 'দরুদ শরীফ ১০ বার', category: 'দরুদ' },
  { id: 19, name: 'সকালে ১০ বার দরুদ', category: 'দরুদ' },
  { id: 20, name: 'সন্ধ্যায় ১০ বার দরুদ', category: 'দরুদ' },
  { id: 21, name: 'ফজরের নামাজ জামাতের সাথে পড়া', category: 'নামাজ' },
  { id: 22, name: 'যোহরের নামাজ জামাতের সাথে পড়া', category: 'নামাজ' },
  { id: 23, name: 'আসরের নামাজ জামাতের সাথে পড়া', category: 'নামাজ' },
  { id: 24, name: 'মাগরিবের নামাজ জামাতের সাথে পড়া', category: 'নামাজ' },
  { id: 25, name: 'ইশার নামাজ জামাতের সাথে পড়া', category: 'নামাজ' },
  { id: 26, name: 'সুন্নত নামাজ (ফজরের সুন্নত) পড়া', category: 'নামাজ' },
  { id: 27, name: 'বিতর নামাজ পড়া', category: 'নামাজ' },
  { id: 28, name: 'তাহাজ্জুদ নামাজ পড়া', category: 'নামাজ' },
  { id: 29, name: 'দান-সদকা করা', category: 'সদকা' },
  { id: 30, name: 'মাতা-পিতার জন্য দুয়া করা', category: 'দুয়া' },
];

const NAMAZ_DUAS = {
  sana: 'সুবহানাকা আল্লাহুম্মা ওয়া বিহামদিকা ওয়া তাবারাকাসমুকা ওয়া তা\'আলা জাদ্দুকা ওয়া লা ইলাহা গাইরুক।',
  attahiyat: 'আত্তাহিয়্যাতু লিল্লাহি ওয়াসসালাওয়াতু ওয়াত্তাইয়িবাতু। আসসালামু আলাইকা আইয়ুহান্নাবিয়্যু ওয়া রাহমাতুল্লাহি ওয়া বারাকাতুহু। আসসালামু আলাইনা ওয়া আলা ইবাদিল্লাহিস সালিহীন। আশহাদু আল্লা ইলাহা ইল্লাল্লাহু ওয়া আশহাদু আন্না মুহাম্মাদান আবদুহু ওয়া রাসূলুহ।',
  durood: 'আল্লাহুম্মা সাল্লি আলা মুহাম্মাদিও ওয়া আলা আলি মুহাম্মাদ, কামা সাল্লাইতা আলা ইবরাহিমা ওয়া আলা আলি ইবরাহিমা ইন্নাকা হামিদুম মাজিদ। আল্লাহুম্মা বারিক আলা মুহাম্মাদিও ওয়া আলা আলি মুহাম্মাদ, কামা বারাকতা আলা ইবরাহিমা ওয়া আলা আলি ইবরাহিমা ইন্নাকা হামিদুম মাজিদ।',
  rabbana: 'রব্বানা আতিনা ফিদ্দুনিয়া হাসানাতাও ওয়া ফিল আখিরাতি হাসানাতাও ওয়া কিনা আযাবান নার।',
  qunoot: 'আল্লাহুম্মা ইন্না নাস্তাইনুকা ওয়া নাস্তাগফিরুকা ওয়া নু\'মিনু বিকা ওয়া নাতাওয়াক্কালু আলাইকা ওয়া নুছনি আলাইকাল খাইর। আশকুরুকা ওয়া লা নাকফুরুকা ওয়া নাখলাউ ওয়া নাতরুকু মাই ইয়াফজুরুক। আল্লাহুম্মা ইয়াকা না\'বুদু ওয়া লাকা নুছল্লি ওয়া নাসজুদু ওয়া ইলাইকা নাসআ ওয়া নাহফিদু। নারজু রাহমাতাকা ওয়া নাখশা আজাবাকা ইন্না আজাবাকা বিল কুফফারি মুলহিক।',
};

// ========== হেল্পার ফাংশন (নিরাপদ JSON পার্স) ==========
const safeJSONParse = (value, fallback) => {
  try {
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
};

// ========== প্রধান কম্পোনেন্ট ==========
const Quran = () => {
  // ---------- টোস্ট স্টেট ----------
  const [toast, setToast] = useState({ show: false, message: '', type: 'success' });
  const toastTimeoutRef = useRef(null);

  const showToast = useCallback((message, type = 'success') => {
    if (toastTimeoutRef.current) clearTimeout(toastTimeoutRef.current);
    setToast({ show: true, message, type });
    toastTimeoutRef.current = setTimeout(() => setToast({ show: false, message: '', type: 'success' }), 3000);
  }, []);

  // ---------- ক্লিপবোর্ড কপি (ফলব্যাক সহ) ----------
  const copyToClipboard = async (text, successMessage) => {
    try {
      await navigator.clipboard.writeText(text);
      showToast(successMessage || 'কপি হয়েছে!', 'success');
    } catch {
      const textArea = document.createElement('textarea');
      textArea.value = text;
      document.body.appendChild(textArea);
      textArea.select();
      try {
        document.execCommand('copy');
        showToast(successMessage || 'কপি হয়েছে!', 'success');
      } catch {
        showToast('কপি করা সম্ভব হয়নি', 'error');
      }
      document.body.removeChild(textArea);
    }
  };

  // ---------- কুরআন স্টেট ----------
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

  // ---------- Collapsible সেকশনের জন্য স্টেট (প্রথমে হাইড) ----------
  const [showDeedsSection, setShowDeedsSection] = useState(false); // দৈনিক ৩০ আমল বন্ধ
  const [showDuaSection, setShowDuaSection] = useState(false);     // নামাজের দোয়া বন্ধ

  // ---------- দৈনিক আমলের জন্য নোট ----------
  const [deedNote, setDeedNote] = useState(() => {
    return localStorage.getItem('dailyDeedsNote') || '';
  });

  // ---------- সূরা অগ্রগতি নোট ----------
  const [surahProgressNote, setSurahProgressNote] = useState(() => {
    return localStorage.getItem('surahProgressNote') || '';
  });

  // নোট সংরক্ষণ
  useEffect(() => {
    localStorage.setItem('dailyDeedsNote', deedNote);
  }, [deedNote]);

  useEffect(() => {
    localStorage.setItem('surahProgressNote', surahProgressNote);
  }, [surahProgressNote]);

  // তাফসির মডাল
  const [tafsirModal, setTafsirModal] = useState({
    open: false,
    ayahNumber: null,
    tafsirText: '',
    loading: false,
    error: false,
  });

  // নোট মডাল
  const [noteModal, setNoteModal] = useState({
    open: false,
    ayahNumber: null,
    note: '',
    initialNote: '',
  });

  // ---------- দৈনিক আমল স্টেট ----------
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

  // আমল সংরক্ষণ
  useEffect(() => {
    localStorage.setItem('dailyDeedsProgress', JSON.stringify(completedDeeds));
  }, [completedDeeds]);

  const toggleDeed = (deedId) => {
    setCompletedDeeds(prev => ({ ...prev, [deedId]: !prev[deedId] }));
  };

  const resetDailyDeeds = () => {
    if (window.confirm('আজকের সব আমল কি রিসেট করবেন? আগের সম্পন্ন করা গুলো আনচেক হবে।')) {
      const reset = {};
      DAILY_DEEDS.forEach(deed => { reset[deed.id] = false; });
      setCompletedDeeds(reset);
    }
  };

  const completedDeedsCount = Object.values(completedDeeds).filter(Boolean).length;

  // ---------- রেফ ----------
  const topRef = useRef(null);
  const audioRef = useRef(null);
  const currentSurahRef = useRef(null); // লোকালস্টোরেজ রেস কন্ডিশন এড়াতে

  // ---------- সূরা তালিকা লোড ----------
  useEffect(() => {
    const fetchSurahs = async () => {
      try {
        const response = await axios.get('https://api.alquran.cloud/v1/surah');
        setSurahs(response.data.data);
      } catch (error) {
        console.error('Error fetching surahs:', error);
        showToast('সূরা তালিকা লোড করতে সমস্যা হয়েছে', 'error');
      }
    };
    fetchSurahs();
  }, [showToast]);

  // ---------- সিলেক্টেড সূরার প্রগতি লোড ----------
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

  // প্রগতি সংরক্ষণ (শুধু বর্তমান সূরার জন্য)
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

  // ---------- স্ক্রল টু টপ বাটন ----------
  useEffect(() => {
    const handleScroll = () => setShowScrollTop(window.scrollY > 300);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // ---------- অডিও ক্লিনআপ ----------
  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  // ---------- সূরার আয়াত লোড (আরবি + বাংলা) ----------
  const fetchSurahDetails = async (surahNumber) => {
    setLoading(true);
    setError(null);
    try {
      const arabicRes = await axios.get(`https://api.alquran.cloud/v1/surah/${surahNumber}`);
      const banglaRes = await axios.get(`https://api.alquran.cloud/v1/surah/${surahNumber}/bn.bengali`);

      const arabicAyahs = arabicRes.data.data.ayahs;
      const banglaAyahs = banglaRes.data.data.ayahs;

      if (arabicAyahs.length !== banglaAyahs.length) {
        throw new Error('আরবি ও বাংলা আয়াতের সংখ্যা মেলেনি');
      }

      const combined = arabicAyahs.map((ayah, index) => ({
        number: ayah.numberInSurah,
        arabic: ayah.text,
        bangla: banglaAyahs[index].text || 'অনুবাদ পাওয়া যায়নি',
        juz: ayah.juz,
        page: ayah.page,
        audio: `https://cdn.islamic.network/quran/audio/128/ar.alafasy/${ayah.number}.mp3`,
      }));

      setAyahs(combined);
    } catch (error) {
      console.error('Error fetching surah details:', error);
      setError('আয়াত লোড করতে সমস্যা হয়েছে। পরে আবার চেষ্টা করুন।');
      showToast('আয়াত লোড করতে সমস্যা হয়েছে', 'error');
    } finally {
      setLoading(false);
    }
  };

  // ---------- সূরা নির্বাচন হ্যান্ডলার ----------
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
      audio.play().catch(() => showToast('অডিও চালানো সম্ভব হয়নি', 'error'));
      setCurrentPlaying(ayahNumber);

      audio.onended = () => {
        setCurrentPlaying(null);
        audioRef.current = null;
      };
      audio.onerror = () => {
        showToast('অডিও চালানো সম্ভব হয়নি', 'error');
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
      showToast('নোট সংরক্ষিত হয়েছে');
    } else if (noteModal.ayahNumber && noteModal.note.trim() === '' && noteModal.initialNote) {
      setAyahNotes(prev => {
        const newNotes = { ...prev };
        delete newNotes[noteModal.ayahNumber];
        return newNotes;
      });
      showToast('নোট সরানো হয়েছে');
    }
    setNoteModal({ open: false, ayahNumber: null, note: '', initialNote: '' });
  };

  const closeNoteModal = () => {
    if (noteModal.note !== noteModal.initialNote && !window.confirm('আপনার লেখা নোট সংরক্ষণ হয়নি। কি তবুও বন্ধ করবেন?')) {
      return;
    }
    setNoteModal({ open: false, ayahNumber: null, note: '', initialNote: '' });
  };

  const copyAyah = (text, type) => copyToClipboard(text, `${type} কপি হয়েছে!`);

  const shareAyah = (surahName, ayahNumber, arabic, bangla) => {
    const shareText = `${surahName} - আয়াত ${ayahNumber}\n\n${arabic}\n\n${bangla}`;
    if (navigator.share) {
      navigator.share({ title: 'কুরআন আয়াত', text: shareText }).catch(() => {});
    } else {
      copyToClipboard(shareText, 'আয়াত কপি হয়েছে!');
    }
  };

  const scrollToAyah = (ayahNumber) => {
    const element = document.getElementById(`ayah-${ayahNumber}`);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    } else {
      showToast('আয়াত নম্বর সঠিক নয়', 'error');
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
      showToast(`আয়াত নম্বর ১ থেকে ${ayahs.length} এর মধ্যে হতে হবে`, 'error');
    }
  };

  const scrollToTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });

  // ---------- ফিল্টার করা সূরা তালিকা ----------
  const filteredSurahs = surahs.filter(surah =>
    surah.englishName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    surah.name.includes(searchTerm) ||
    surah.number.toString().includes(searchTerm)
  );

  // ---------- পারা রেঞ্জ (আয়াত লোড হওয়ার পর) ----------
  const juzRange = ayahs.length > 0 ? `${ayahs[0].juz} - ${ayahs[ayahs.length - 1].juz}` : '১ - ৩০';

  // ---------- রেন্ডার ----------
  return (
    <div className="space-y-6" ref={topRef}>
      {/* টোস্ট */}
      {toast.show && (
        <div className={`fixed top-4 right-4 z-50 px-4 py-2 rounded-lg shadow-lg text-white ${
          toast.type === 'success' ? 'bg-green-600' : 'bg-red-600'
        }`}>
          {toast.message}
        </div>
      )}

      <h1 className="text-3xl font-bold text-center mb-8 text-gray-800 dark:text-white">
        আল-কুরআন ও দৈনিক আমল
      </h1>

      {/* ---------- সূরা অগ্রগতি নোট (নতুন) ---------- */}
      <section className="bg-gradient-to-r from-purple-50 to-pink-50 dark:from-gray-800 dark:to-gray-700 p-6 rounded-2xl shadow-lg border border-purple-200 dark:border-gray-600 mb-8">
        <h2 className="text-2xl font-bold text-center mb-4 text-gray-800 dark:text-white flex items-center justify-center">
          <span className="mr-2">📋</span> সূরা অগ্রগতি নোট
        </h2>
        <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
          <label htmlFor="surahProgressNote" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            আপনি কতগুলি সূরা শেষ করেছেন? এখানে লিখুন (যেমন: ২৫টি সূরা সম্পন্ন)
          </label>
          <textarea
            id="surahProgressNote"
            rows="2"
            value={surahProgressNote}
            onChange={(e) => setSurahProgressNote(e.target.value)}
            placeholder="যেমন: আমি আজ ৫টি সূরা শেষ করেছি। মোট ৩০টি সূরা সম্পন্ন।"
            className="w-full p-3 border rounded-lg dark:bg-gray-900 dark:border-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition"
          />
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
            এই নোট আপনার ব্রাউজারে সংরক্ষিত থাকবে।
          </p>
        </div>
      </section>

      {/* ---------- দৈনিক ৩০ আমল (Collapsible - প্রথমে বন্ধ) ---------- */}
      <section className="bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-gray-800 dark:to-gray-700 p-6 rounded-2xl shadow-lg border border-emerald-200 dark:border-gray-600 mb-8">
        <h2
          onClick={() => setShowDeedsSection(!showDeedsSection)}
          className="text-2xl font-bold text-center mb-6 text-gray-800 dark:text-white flex items-center justify-center cursor-pointer select-none"
        >
          <span className="mr-2">📿</span> দৈনিক ৩০ আমল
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
                <span className="text-gray-700 dark:text-gray-300 font-medium">আজকের অগ্রগতি:</span>
                <span className="text-xl font-bold text-emerald-600 dark:text-emerald-400">
                  {completedDeedsCount} / {DAILY_DEEDS.length}
                </span>
                <button
                  onClick={resetDailyDeeds}
                  className="px-3 py-1 text-sm bg-red-500 hover:bg-red-600 text-white rounded-full shadow transition"
                >
                  ↻ রিসেট
                </button>
              </div>
              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3">
                <div
                  className="bg-emerald-600 h-3 rounded-full transition-all duration-300"
                  style={{ width: `${(completedDeedsCount / DAILY_DEEDS.length) * 100}%` }}
                ></div>
              </div>
            </div>

            {/* দৈনিক আমলের জন্য নোট বক্স */}
            <div className="mb-4 p-3 bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
              <label htmlFor="deedNote" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                আপনার নোট (যেমন: আজ কতটুকু করলাম, বিশেষ মন্তব্য)
              </label>
              <textarea
                id="deedNote"
                rows="2"
                value={deedNote}
                onChange={(e) => setDeedNote(e.target.value)}
                placeholder="এখানে লিখুন..."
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

      {/* ---------- নামাজের দোয়া (Collapsible - প্রথমে বন্ধ) ---------- */}
      <section className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-gray-800 dark:to-gray-700 p-6 rounded-2xl shadow-lg border border-blue-200 dark:border-gray-600 mb-8">
        <h2
          onClick={() => setShowDuaSection(!showDuaSection)}
          className="text-2xl font-bold text-center mb-6 text-gray-800 dark:text-white flex items-center justify-center cursor-pointer select-none"
        >
          <span className="mr-2">🕌</span> নামাজের দোয়া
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
              <p className="font-medium text-emerald-700 dark:text-emerald-400 mb-2">ছানা</p>
              <p className="text-gray-700 dark:text-gray-300 text-sm">{NAMAZ_DUAS.sana}</p>
            </div>
            <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
              <p className="font-medium text-emerald-700 dark:text-emerald-400 mb-2">আত্তাহিয়্যাতু</p>
              <p className="text-gray-700 dark:text-gray-300 text-sm">{NAMAZ_DUAS.attahiyat}</p>
            </div>
            <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
              <p className="font-medium text-emerald-700 dark:text-emerald-400 mb-2">দরুদ শরীফ</p>
              <p className="text-gray-700 dark:text-gray-300 text-sm">{NAMAZ_DUAS.durood}</p>
            </div>
            <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
              <p className="font-medium text-emerald-700 dark:text-emerald-400 mb-2">রব্বানা আতিনা</p>
              <p className="text-gray-700 dark:text-gray-300 text-sm">{NAMAZ_DUAS.rabbana}</p>
            </div>
            <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 md:col-span-2">
              <p className="font-medium text-emerald-700 dark:text-emerald-400 mb-2">কুনুত</p>
              <p className="text-gray-700 dark:text-gray-300 text-sm">{NAMAZ_DUAS.qunoot}</p>
            </div>
          </div>
        )}
      </section>

      {/* কুরআন */}
      {!selectedSurah ? (
        // সূরা তালিকা
        <section>
          <div className="mb-6">
            <input
              type="text"
              placeholder="সূরা খুঁজুন (নাম বা নম্বর)..."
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
                    <span>আয়াত: {surah.numberOfAyahs}</span>
                    <span className={`px-2 py-1 rounded-full ${surah.revelationType === 'Meccan' ? 'bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200' : 'bg-amber-100 dark:bg-amber-900 text-amber-800 dark:text-amber-200'}`}>
                      {surah.revelationType === 'Meccan' ? 'মাক্কী' : 'মাদানী'}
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
        // নির্দিষ্ট সূরার আয়াত
        <section key={selectedSurah.number}>
          {/* হেডার */}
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
              সূরা তালিকায় ফিরুন
            </button>
            <div className="text-center md:text-left">
              <h2 className="text-3xl font-bold mb-2 text-gray-800 dark:text-white">
                {selectedSurah.englishName} <span className="font-arabic text-4xl text-emerald-600 dark:text-emerald-400">({selectedSurah.name})</span>
              </h2>
              <p className="text-lg text-gray-600 dark:text-gray-300 italic mb-4">{selectedSurah.englishNameTranslation}</p>
              <div className="flex flex-wrap justify-center md:justify-start gap-3 text-sm">
                <span className="px-3 py-1 bg-white dark:bg-gray-900 rounded-full shadow-sm">আয়াত: <strong>{selectedSurah.numberOfAyahs}</strong></span>
                <span className="px-3 py-1 bg-white dark:bg-gray-900 rounded-full shadow-sm">পারা: {juzRange}</span>
                <span className="px-3 py-1 bg-white dark:bg-gray-900 rounded-full shadow-sm">নাযিল: {selectedSurah.revelationType === 'Meccan' ? 'মাক্কী' : 'মাদানী'}</span>
              </div>
              {ayahs.length > 0 && (
                <div className="mt-4">
                  <div className="flex items-center justify-between text-sm text-gray-700 dark:text-gray-300 mb-1">
                    <span>অগ্রগতি:</span>
                    <span>{completedAyahs.length} / {ayahs.length} আয়াত সম্পন্ন</span>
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
                  <span className="text-gray-700 dark:text-gray-300">আরবি</span>
                </label>
                <label className="flex items-center space-x-2 cursor-pointer bg-white dark:bg-gray-900 px-4 py-2 rounded-full shadow-sm">
                  <input type="checkbox" checked={showBangla} onChange={(e) => setShowBangla(e.target.checked)} className="rounded text-emerald-600 focus:ring-emerald-500" />
                  <span className="text-gray-700 dark:text-gray-300">বাংলা</span>
                </label>
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  inputMode="numeric"
                  pattern="\d*"
                  value={jumpToAyah}
                  onChange={handleJumpChange}
                  placeholder="আয়াত নং"
                  className="w-20 px-2 py-1 border rounded dark:bg-gray-900 dark:border-gray-700 text-gray-900 dark:text-white"
                />
                <button onClick={handleJumpClick} className="px-3 py-1 bg-emerald-600 text-white rounded hover:bg-emerald-700 disabled:opacity-50" disabled={!jumpToAyah}>যান</button>
              </div>
            </div>
          </div>

          {error && <div className="text-center py-12 text-red-600 dark:text-red-400">{error}</div>}
          {loading && !error && (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-16 w-16 border-4 border-emerald-600 border-t-transparent mx-auto"></div>
              <p className="mt-4 text-gray-600 dark:text-gray-400">আয়াত লোড হচ্ছে...</p>
            </div>
          )}
          {!loading && !error && ayahs.length > 0 && (
            <>
              <div className="mb-4 text-center text-gray-600 dark:text-gray-400">
                মোট {ayahs.length} টি আয়াত। আপনি সম্পন্ন করেছেন {completedAyahs.length} টি।
                {bookmarkedAyahs.length > 0 && ` | বুকমার্ক: ${bookmarkedAyahs.length} টি`}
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
                            <span className="text-xs text-gray-500 dark:text-gray-400">পারা {ayah.juz} | পৃষ্ঠা {ayah.page}</span>
                          </div>
                          <div className="flex flex-wrap gap-2">
                            <button onClick={() => playAudio(ayah.number, ayah.audio)} className={`text-xs px-2 py-1 rounded-full transition ${currentPlaying === ayah.number ? 'bg-red-500 text-white' : 'bg-purple-100 hover:bg-purple-200 dark:bg-purple-900 dark:hover:bg-purple-800 text-purple-800 dark:text-purple-200'}`}>
                              {currentPlaying === ayah.number ? 'স্টপ' : 'তেলাওয়াত'}
                            </button>
                            <button onClick={() => toggleBookmark(ayah.number)} className={`text-xs px-2 py-1 rounded-full transition ${bookmarkedAyahs.includes(ayah.number) ? 'bg-yellow-500 text-white' : 'bg-yellow-100 hover:bg-yellow-200 dark:bg-yellow-900 dark:hover:bg-yellow-800 text-yellow-800 dark:text-yellow-200'}`}>
                              {bookmarkedAyahs.includes(ayah.number) ? '★ বুকমার্ক' : '☆ বুকমার্ক'}
                            </button>
                            <button onClick={() => fetchTafsir(selectedSurah.number, ayah.number)} className="text-xs bg-blue-100 hover:bg-blue-200 dark:bg-blue-900 dark:hover:bg-blue-800 text-blue-800 dark:text-blue-200 px-2 py-1 rounded-full transition">তাফসির</button>
                            <button onClick={() => openNoteModal(ayah.number, ayahNotes[ayah.number] || '')} className={`text-xs px-2 py-1 rounded-full transition ${ayahNotes[ayah.number] ? 'bg-green-500 text-white' : 'bg-green-100 hover:bg-green-200 dark:bg-green-900 dark:hover:bg-green-800 text-green-800 dark:text-green-200'}`}>
                              {ayahNotes[ayah.number] ? 'নোট 📝' : 'নোট +'}
                            </button>
                            <button onClick={() => copyAyah(ayah.arabic, 'আরবি')} className="text-xs bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-800 dark:text-gray-200 px-2 py-1 rounded-full transition" title="আরবি কপি">📋 আরবি</button>
                            <button onClick={() => shareAyah(selectedSurah.englishName, ayah.number, ayah.arabic, ayah.bangla)} className="text-xs bg-indigo-100 hover:bg-indigo-200 dark:bg-indigo-900 dark:hover:bg-indigo-800 text-indigo-800 dark:text-indigo-200 px-2 py-1 rounded-full transition">↪️ শেয়ার</button>
                          </div>
                        </div>
                        {showArabic && <p className="text-2xl md:text-3xl text-right font-arabic leading-loose mb-4 text-gray-800 dark:text-gray-200">{ayah.arabic}</p>}
                        {showBangla && showArabic && <hr className="my-3 border-gray-200 dark:border-gray-700" />}
                        {showBangla && <p className="text-gray-700 dark:text-gray-300 text-base md:text-lg leading-relaxed">{ayah.bangla}</p>}
                        {ayahNotes[ayah.number] && (
                          <div className="mt-3 p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg border border-yellow-200 dark:border-yellow-800">
                            <p className="text-sm text-gray-700 dark:text-gray-300"><span className="font-bold">📝 নোট:</span> {ayahNotes[ayah.number]}</p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
          {!loading && !error && ayahs.length === 0 && <div className="text-center py-12 text-gray-600 dark:text-gray-400">কোনো আয়াত পাওয়া যায়নি।</div>}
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
              সূরা তালিকায় ফিরুন
            </button>
          </div>
        </section>
      )}

      {/* তাফসির মডাল */}
      {tafsirModal.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50" onClick={closeTafsirModal} role="dialog" aria-modal="true" aria-labelledby="tafsir-title">
          <div className="bg-white dark:bg-gray-800 rounded-2xl max-w-2xl w-full max-h-[80vh] overflow-y-auto p-6 shadow-xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-4">
              <h3 id="tafsir-title" className="text-xl font-bold text-gray-800 dark:text-white">তাফসির - আয়াত {tafsirModal.ayahNumber}</h3>
              <button onClick={closeTafsirModal} className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200" aria-label="বন্ধ করুন">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
            {tafsirModal.loading ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-12 w-12 border-4 border-emerald-600 border-t-transparent mx-auto"></div>
                <p className="mt-4 text-gray-600 dark:text-gray-400">তাফসির লোড হচ্ছে...</p>
              </div>
            ) : tafsirModal.error ? (
              <div className="text-center py-8 text-red-600 dark:text-red-400">তাফসির লোড করতে সমস্যা হয়েছে। পরে আবার চেষ্টা করুন।</div>
            ) : (
              <div className="prose dark:prose-invert max-w-none" style={{ whiteSpace: 'pre-wrap' }}>{tafsirModal.tafsirText}</div>
            )}
          </div>
        </div>
      )}

      {/* নোট মডাল */}
      {noteModal.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50" onClick={closeNoteModal} role="dialog" aria-modal="true" aria-labelledby="note-title">
          <div className="bg-white dark:bg-gray-800 rounded-2xl max-w-lg w-full p-6 shadow-xl" onClick={(e) => e.stopPropagation()}>
            <h3 id="note-title" className="text-xl font-bold mb-4 text-gray-800 dark:text-white">আয়াত {noteModal.ayahNumber} - নোট</h3>
            <textarea
              value={noteModal.note}
              onChange={(e) => setNoteModal({ ...noteModal, note: e.target.value })}
              placeholder="আপনার নোট লিখুন..."
              rows="5"
              className="w-full p-3 border rounded-lg dark:bg-gray-900 dark:border-gray-700 focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition text-gray-900 dark:text-white"
            />
            <div className="flex justify-end gap-2 mt-4">
              <button onClick={closeNoteModal} className="px-4 py-2 text-gray-600 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200">বাতিল</button>
              <button onClick={saveNote} className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg">সংরক্ষণ</button>
            </div>
          </div>
        </div>
      )}

      {/* স্ক্রল টু টপ */}
      {showScrollTop && (
        <button onClick={scrollToTop} className="fixed bottom-6 right-6 p-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-full shadow-lg transition-all duration-300 hover:scale-110 focus:outline-none focus:ring-2 focus:ring-emerald-500 z-50" aria-label="উপরে যান">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" /></svg>
        </button>
      )}
    </div>
  );
};

export default Quran;