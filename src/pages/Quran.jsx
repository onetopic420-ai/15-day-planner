import { useState, useEffect, useRef } from 'react';
import axios from 'axios';

const Quran = () => {
  // ========== Quran state ==========
  const [surahs, setSurahs] = useState([]);
  const [selectedSurah, setSelectedSurah] = useState(null);
  const [ayahs, setAyahs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [showBangla, setShowBangla] = useState(true);
  const [showArabic, setShowArabic] = useState(true);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [completedAyahs, setCompletedAyahs] = useState([]);
  const [bookmarkedAyahs, setBookmarkedAyahs] = useState([]);
  const [ayahNotes, setAyahNotes] = useState({});
  const [currentPlaying, setCurrentPlaying] = useState(null);
  const [jumpToAyah, setJumpToAyah] = useState('');

  // তাফসিরের জন্য স্টেট
  const [tafsirModal, setTafsirModal] = useState({
    open: false,
    ayahNumber: null,
    tafsirText: '',
    loading: false,
  });

  // নোট মডালের জন্য স্টেট
  const [noteModal, setNoteModal] = useState({
    open: false,
    ayahNumber: null,
    note: '',
  });

  const topRef = useRef(null);
  const audioRef = useRef(null);

  // ========== নামাজ বিভাগ (এপিআই ছাড়া) ==========
  // রাকাতের তথ্য: প্রতিটি ওয়াক্তের জন্য সুন্নত, ফরজ, বিতর
  const prayerRakats = {
    Fajr: [
      { name: 'সুন্নত', rakats: 2, key: 'sunnah' },
      { name: 'ফরজ', rakats: 2, key: 'farz' }
    ],
    Dhuhr: [
      { name: 'সুন্নত', rakats: 4, key: 'sunnah1' },
      { name: 'ফরজ', rakats: 4, key: 'farz' },
      { name: 'সুন্নত', rakats: 2, key: 'sunnah2' }
    ],
    Asr: [
      { name: 'ফরজ', rakats: 4, key: 'farz' }
    ],
    Maghrib: [
      { name: 'ফরজ', rakats: 3, key: 'farz' },
      { name: 'সুন্নত', rakats: 2, key: 'sunnah' }
    ],
    Isha: [
      { name: 'সুন্নত', rakats: 4, key: 'sunnah1' },
      { name: 'ফরজ', rakats: 4, key: 'farz' },
      { name: 'বিতর', rakats: 3, key: 'witr' }
    ]
  };

  // নামাজের দোয়া সমূহ (বাংলা)
  const duas = {
    sana: 'সুবহানাকা আল্লাহুম্মা ওয়া বিহামদিকা ওয়া তাবারাকাসমুকা ওয়া তা\'আলা জাদ্দুকা ওয়া লা ইলাহা গাইরুক।',
    attahiyat: 'আত্তাহিয়্যাতু লিল্লাহি ওয়াসসালাওয়াতু ওয়াত্তাইয়িবাতু। আসসালামু আলাইকা আইয়ুহান্নাবিয়্যু ওয়া রাহমাতুল্লাহি ওয়া বারাকাতুহু। আসসালামু আলাইনা ওয়া আলা ইবাদিল্লাহিস সালিহীন। আশহাদু আল্লা ইলাহা ইল্লাল্লাহু ওয়া আশহাদু আন্না মুহাম্মাদান আবদুহু ওয়া রাসূলুহ।',
    durood: 'আল্লাহুম্মা সাল্লি আলা মুহাম্মাদিও ওয়া আলা আলি মুহাম্মাদ, কামা সাল্লাইতা আলা ইবরাহিমা ওয়া আলা আলি ইবরাহিমা ইন্নাকা হামিদুম মাজিদ। আল্লাহুম্মা বারিক আলা মুহাম্মাদিও ওয়া আলা আলি মুহাম্মাদ, কামা বারাকতা আলা ইবরাহিমা ওয়া আলা আলি ইবরাহিমা ইন্নাকা হামিদুম মাজিদ।',
    rabbana: 'রব্বানা আতিনা ফিদ্দুনিয়া হাসানাতাও ওয়া ফিল আখিরাতি হাসানাতাও ওয়া কিনা আযাবান নার।',
    qunoot: 'আল্লাহুম্মা ইন্না নাস্তাইনুকা ওয়া নাস্তাগফিরুকা ওয়া নু\'মিনু বিকা ওয়া নাতাওয়াক্কালু আলাইকা ওয়া নুছনি আলাইকাল খাইর। আশকুরুকা ওয়া লা নাকফুরুকা ওয়া নাখলাউ ওয়া নাতরুকু মাই ইয়াফজুরুক। আল্লাহুম্মা ইয়াকা না\'বুদু ওয়া লাকা নুছল্লি ওয়া নাসজুদু ওয়া ইলাইকা নাসআ ওয়া নাহফিদু। নারজু রাহমাতাকা ওয়া নাখশা আজাবাকা ইন্না আজাবাকা বিল কুফফারি মুলহিক।',
  };

  // নামাজের অগ্রগতি ট্র্যাক করার স্টেট (ডায়নামিক কী)
  const [completedNamaz, setCompletedNamaz] = useState(() => {
    const saved = localStorage.getItem('namazProgress');
    if (saved) {
      return JSON.parse(saved);
    } else {
      // প্রাথমিক স্ট্রাকচার তৈরি
      const initial = {};
      Object.keys(prayerRakats).forEach(prayer => {
        prayerRakats[prayer].forEach(part => {
          initial[`${prayer}_${part.key}`] = false;
        });
      });
      return initial;
    }
  });

  // লোকাল স্টোরেজে সংরক্ষণ
  useEffect(() => {
    localStorage.setItem('namazProgress', JSON.stringify(completedNamaz));
  }, [completedNamaz]);

  // অংশ টগল করার ফাংশন
  const toggleNamazPart = (partId) => {
    setCompletedNamaz(prev => ({
      ...prev,
      [partId]: !prev[partId]
    }));
  };

  // বাংলা ওয়াক্তের নাম
  const prayerNamesBN = {
    Fajr: 'ফজর',
    Dhuhr: 'যোহর',
    Asr: 'আসর',
    Maghrib: 'মাগরিব',
    Isha: 'ইশা',
  };

  // মোট অংশের সংখ্যা গণনা
  const totalParts = Object.keys(prayerRakats).reduce((acc, prayer) => {
    return acc + prayerRakats[prayer].length;
  }, 0);

  // সম্পন্ন অংশের সংখ্যা
  const completedParts = Object.values(completedNamaz).filter(Boolean).length;

  // ========== Quran useEffect hooks ==========
  // সূরার তালিকা লোড করুন
  useEffect(() => {
    const fetchSurahs = async () => {
      try {
        const response = await axios.get('https://api.alquran.cloud/v1/surah');
        setSurahs(response.data.data);
      } catch (error) {
        console.error('Error fetching surahs:', error);
      }
    };
    fetchSurahs();
  }, []);

  // লোকাল স্টোরেজ থেকে ডাটা লোড করা
  useEffect(() => {
    if (selectedSurah) {
      const progressKey = `quranProgress_${selectedSurah.number}`;
      try {
        const savedProgress = localStorage.getItem(progressKey);
        setCompletedAyahs(savedProgress ? JSON.parse(savedProgress) : []);
      } catch {
        setCompletedAyahs([]);
      }

      const bookmarkKey = `quranBookmarks_${selectedSurah.number}`;
      try {
        const savedBookmarks = localStorage.getItem(bookmarkKey);
        setBookmarkedAyahs(savedBookmarks ? JSON.parse(savedBookmarks) : []);
      } catch {
        setBookmarkedAyahs([]);
      }

      const notesKey = `quranNotes_${selectedSurah.number}`;
      try {
        const savedNotes = localStorage.getItem(notesKey);
        setAyahNotes(savedNotes ? JSON.parse(savedNotes) : {});
      } catch {
        setAyahNotes({});
      }
    }
  }, [selectedSurah]);

  // লোকাল স্টোরেজে ডাটা সংরক্ষণ
  useEffect(() => {
    if (selectedSurah) {
      const progressKey = `quranProgress_${selectedSurah.number}`;
      if (completedAyahs.length > 0) {
        localStorage.setItem(progressKey, JSON.stringify(completedAyahs));
      } else {
        localStorage.removeItem(progressKey);
      }

      const bookmarkKey = `quranBookmarks_${selectedSurah.number}`;
      if (bookmarkedAyahs.length > 0) {
        localStorage.setItem(bookmarkKey, JSON.stringify(bookmarkedAyahs));
      } else {
        localStorage.removeItem(bookmarkKey);
      }

      const notesKey = `quranNotes_${selectedSurah.number}`;
      if (Object.keys(ayahNotes).length > 0) {
        localStorage.setItem(notesKey, JSON.stringify(ayahNotes));
      } else {
        localStorage.removeItem(notesKey);
      }
    }
  }, [completedAyahs, bookmarkedAyahs, ayahNotes, selectedSurah]);

  // স্ক্রল ইভেন্ট হ্যান্ডলার (স্ক্রল টু টপের জন্য)
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 300) {
        setShowScrollTop(true);
      } else {
        setShowScrollTop(false);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // ========== Quran functions ==========
  // সিলেক্টেড সূরার আয়াত লোড করুন
  const fetchSurahDetails = async (surahNumber) => {
    setLoading(true);
    try {
      // আরবি আয়াত
      const arabicResponse = await axios.get(`https://api.alquran.cloud/v1/surah/${surahNumber}`);
      
      // বাংলা অনুবাদ (quran.com API v4, translation_id 161)
      const banglaResponse = await axios.get(`https://api.quran.com/api/v4/quran/translations/161?chapter_number=${surahNumber}`);
      
      const ayahsData = arabicResponse.data.data.ayahs.map((ayah, index) => ({
        number: ayah.numberInSurah,
        arabic: ayah.text,
        bangla: banglaResponse.data.translations?.[index]?.text || 'অনুবাদ পাওয়া যায়নি',
        juz: ayah.juz,
        page: ayah.page,
        audio: `https://cdn.islamic.network/quran/audio/128/ar.alafasy/${ayah.number}.mp3`
      }));
      
      setAyahs(ayahsData);
    } catch (error) {
      console.error('Error fetching surah details:', error);
    }
    setLoading(false);
  };

  const handleSurahSelect = (surah) => {
    setSelectedSurah(surah);
    fetchSurahDetails(surah.number);
    if (topRef.current) {
      topRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // আয়াত টগল করার ফাংশন
  const toggleAyahCompletion = (ayahNumber) => {
    setCompletedAyahs(prev => {
      if (prev.includes(ayahNumber)) {
        return prev.filter(num => num !== ayahNumber);
      } else {
        return [...prev, ayahNumber].sort((a, b) => a - b);
      }
    });
  };

  // বুকমার্ক টগল
  const toggleBookmark = (ayahNumber) => {
    setBookmarkedAyahs(prev => {
      if (prev.includes(ayahNumber)) {
        return prev.filter(num => num !== ayahNumber);
      } else {
        return [...prev, ayahNumber].sort((a, b) => a - b);
      }
    });
  };

  // অডিও প্লে/পজ
  const playAudio = (ayahNumber, audioUrl) => {
    if (currentPlaying === ayahNumber) {
      audioRef.current.pause();
      setCurrentPlaying(null);
    } else {
      if (audioRef.current) {
        audioRef.current.pause();
      }
      audioRef.current = new Audio(audioUrl);
      audioRef.current.play();
      setCurrentPlaying(ayahNumber);
      
      audioRef.current.onended = () => {
        setCurrentPlaying(null);
      };
    }
  };

  // তাফসির ফেচ করার ফাংশন
  const fetchTafsir = async (surahNumber, ayahNumber) => {
    setTafsirModal({
      open: true,
      ayahNumber,
      tafsirText: '',
      loading: true
    });

    try {
      const response = await axios.get(
        `https://quranenc.com/api/v1/translation/tafseer/bn/ibn-kathir/${surahNumber}/${ayahNumber}`
      );

      if (response.data && response.data.result) {
        setTafsirModal({
          open: true,
          ayahNumber,
          tafsirText: response.data.result.text,
          loading: false
        });
      } else {
        setTafsirModal({
          open: true,
          ayahNumber,
          tafsirText: "এই আয়াতের তাফসির পাওয়া যায়নি",
          loading: false
        });
      }
    } catch (error) {
      console.error(error);
      setTafsirModal({
        open: true,
        ayahNumber,
        tafsirText: "তাফসির লোড করতে সমস্যা হয়েছে",
        loading: false
      });
    }
  };

  // তাফসির মডাল বন্ধ
  const closeTafsirModal = () => {
    setTafsirModal({ open: false, ayahNumber: null, tafsirText: '', loading: false });
  };

  // নোট মডাল ওপেন
  const openNoteModal = (ayahNumber, currentNote = '') => {
    setNoteModal({
      open: true,
      ayahNumber,
      note: currentNote,
    });
  };

  // নোট সেভ
  const saveNote = () => {
    if (noteModal.ayahNumber && noteModal.note.trim()) {
      setAyahNotes(prev => ({
        ...prev,
        [noteModal.ayahNumber]: noteModal.note.trim()
      }));
    }
    setNoteModal({ open: false, ayahNumber: null, note: '' });
  };

  // নোট মডাল বন্ধ
  const closeNoteModal = () => {
    setNoteModal({ open: false, ayahNumber: null, note: '' });
  };

  // আয়াত কপি
  const copyAyah = (text, type) => {
    navigator.clipboard.writeText(text);
    alert(`${type} কপি হয়েছে!`);
  };

  // আয়াত শেয়ার
  const shareAyah = (surahName, ayahNumber, arabic, bangla) => {
    const shareText = `${surahName} - আয়াত ${ayahNumber}\n\n${arabic}\n\n${bangla}`;
    if (navigator.share) {
      navigator.share({
        title: 'কুরআন আয়াত',
        text: shareText,
      });
    } else {
      copyAyah(shareText, 'আয়াত');
    }
  };

  // নির্দিষ্ট আয়াতে যাওয়া
  const scrollToAyah = (ayahNumber) => {
    const element = document.getElementById(`ayah-${ayahNumber}`);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // স্ক্রল টু টপ ফাংশন
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // ফিল্টার করা সূরা
  const filteredSurahs = surahs.filter(surah =>
    surah.englishName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    surah.name.includes(searchTerm) ||
    surah.number.toString().includes(searchTerm)
  );

  return (
    <div className="space-y-6" ref={topRef}>
      <h1 className="text-3xl font-bold text-center mb-8 text-gray-800 dark:text-white">
        আল-কুরআন
      </h1>

      {/* ========== নামাজ বিভাগ (এপিআই ছাড়া) ========== */}
      <div className="bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-gray-800 dark:to-gray-700 p-6 rounded-2xl shadow-lg border border-emerald-200 dark:border-gray-600 mb-8">
        <h2 className="text-2xl font-bold text-center mb-6 text-gray-800 dark:text-white flex items-center justify-center">
          <span className="mr-2">🕌</span> নামাজের রাকাত ও দোয়া
        </h2>

        {/* প্রতিটি ওয়াক্তের জন্য কার্ড */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6 mb-8">
          {Object.entries(prayerRakats).map(([prayer, parts]) => (
            <div
              key={prayer}
              className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden border border-gray-200 dark:border-gray-700 hover:shadow-xl transition-shadow"
            >
              <div className="bg-emerald-600 dark:bg-emerald-700 py-2 px-4 text-center">
                <h3 className="text-xl font-bold text-white">{prayerNamesBN[prayer]}</h3>
              </div>
              <div className="p-4 space-y-3">
                {parts.map((part, index) => {
                  const partId = `${prayer}_${part.key}`;
                  return (
                    <div key={index} className="flex items-center justify-between">
                      <span className="text-gray-700 dark:text-gray-300">
                        {part.name} ({part.rakats})
                      </span>
                      <input
                        type="checkbox"
                        checked={completedNamaz[partId] || false}
                        onChange={() => toggleNamazPart(partId)}
                        className="w-5 h-5 rounded border-gray-300 text-emerald-600 focus:ring-emerald-500 cursor-pointer"
                      />
                    </div>
                  );
                })}
                {/* মোট রাকাত দেখানো */}
                <div className="mt-2 pt-2 border-t border-gray-200 dark:border-gray-700 text-xs text-gray-500 dark:text-gray-400 text-center">
                  মোট: {parts.reduce((sum, part) => sum + part.rakats, 0)} রাকাত
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* দোয়া সমূহ */}
        <div className="space-y-4">
          <h3 className="text-xl font-semibold text-gray-800 dark:text-white mb-3 text-center">নামাজের দোয়া</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
              <p className="font-medium text-emerald-700 dark:text-emerald-400 mb-2">ছানা</p>
              <p className="text-gray-700 dark:text-gray-300 text-sm">{duas.sana}</p>
            </div>

            <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
              <p className="font-medium text-emerald-700 dark:text-emerald-400 mb-2">আত্তাহিয়্যাতু</p>
              <p className="text-gray-700 dark:text-gray-300 text-sm">{duas.attahiyat}</p>
            </div>

            <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
              <p className="font-medium text-emerald-700 dark:text-emerald-400 mb-2">দরুদ শরীফ</p>
              <p className="text-gray-700 dark:text-gray-300 text-sm">{duas.durood}</p>
            </div>

            <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
              <p className="font-medium text-emerald-700 dark:text-emerald-400 mb-2">রব্বানা আতিনা</p>
              <p className="text-gray-700 dark:text-gray-300 text-sm">{duas.rabbana}</p>
            </div>

            <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 md:col-span-2">
              <p className="font-medium text-emerald-700 dark:text-emerald-400 mb-2">কুনুত</p>
              <p className="text-gray-700 dark:text-gray-300 text-sm">{duas.qunoot}</p>
            </div>
          </div>
        </div>

        {/* অগ্রগতি */}
        <div className="mt-6 p-4 bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between mb-2">
            <span className="text-gray-700 dark:text-gray-300 font-medium">আজকের অগ্রগতি:</span>
            <span className="text-xl font-bold text-emerald-600 dark:text-emerald-400">
              {completedParts} / {totalParts}
            </span>
          </div>
          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3">
            <div
              className="bg-emerald-600 h-3 rounded-full transition-all duration-300"
              style={{ width: `${(completedParts / totalParts) * 100}%` }}
            ></div>
          </div>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-2 text-center">
            মোট {totalParts} টি অংশ (সুন্নত, ফরজ, বিতর)
          </p>
        </div>
      </div>

      {/* ========== কুরআনের মূল অংশ ========== */}
      {!selectedSurah ? (
        // সূরার তালিকা
        <div>
          <div className="mb-6">
            <input
              type="text"
              placeholder="সূরা খুঁজুন (নাম বা নম্বর)..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full p-3 border rounded-lg dark:bg-gray-800 dark:border-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
            />
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredSurahs.map((surah) => {
              const progressKey = `quranProgress_${surah.number}`;
              let completedCount = 0;
              try {
                const saved = localStorage.getItem(progressKey);
                completedCount = saved ? JSON.parse(saved).length : 0;
              } catch {
                completedCount = 0;
              }
              
              return (
                <button
                  key={surah.number}
                  onClick={() => handleSurahSelect(surah)}
                  className="p-5 bg-white dark:bg-gray-800 rounded-xl shadow-md hover:shadow-xl transition-all duration-300 text-left border border-gray-200 dark:border-gray-700 hover:scale-[1.02] focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-2xl font-arabic text-gray-800 dark:text-gray-200">{surah.name}</span>
                    <span className="text-xs font-medium bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 px-2 py-1 rounded-full">
                      #{surah.number}
                    </span>
                  </div>
                  <p className="text-gray-700 dark:text-gray-300 font-medium">{surah.englishName}</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400 italic">{surah.englishNameTranslation}</p>
                  <div className="flex justify-between items-center mt-3 text-xs text-gray-500 dark:text-gray-400">
                    <span>আয়াত: {surah.numberOfAyahs}</span>
                    <span className={`px-2 py-1 rounded-full ${
                      surah.revelationType === 'Meccan' 
                        ? 'bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200' 
                        : 'bg-amber-100 dark:bg-amber-900 text-amber-800 dark:text-amber-200'
                    }`}>
                      {surah.revelationType === 'Meccan' ? 'মাক্কী' : 'মাদানী'}
                    </span>
                  </div>
                  {completedCount > 0 && (
                    <div className="mt-3 w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                      <div 
                        className="bg-emerald-600 h-2 rounded-full" 
                        style={{ width: `${(completedCount / surah.numberOfAyahs) * 100}%` }}
                      ></div>
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        // নির্দিষ্ট সূরার আয়াত
        <div>
          {/* হেডার */}
          <div className="bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-gray-800 dark:to-gray-700 p-6 rounded-2xl shadow-lg mb-8 border border-emerald-200 dark:border-gray-600">
            <button
              onClick={() => {
                setSelectedSurah(null);
                setAyahs([]);
                setCurrentPlaying(null);
                if (audioRef.current) {
                  audioRef.current.pause();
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
                <span className="px-3 py-1 bg-white dark:bg-gray-900 rounded-full shadow-sm">
                  আয়াত: <strong>{selectedSurah.numberOfAyahs}</strong>
                </span>
                <span className="px-3 py-1 bg-white dark:bg-gray-900 rounded-full shadow-sm">
                  পারা: {selectedSurah.ayahs?.[0]?.juz || 1} - {selectedSurah.ayahs?.[selectedSurah.numberOfAyahs-1]?.juz || 30}
                </span>
                <span className="px-3 py-1 bg-white dark:bg-gray-900 rounded-full shadow-sm">
                  নাযিল: {selectedSurah.revelationType === 'Meccan' ? 'মাক্কী' : 'মাদানী'}
                </span>
              </div>

              {/* অগ্রগতি দেখানো */}
              {ayahs.length > 0 && (
                <div className="mt-4">
                  <div className="flex items-center justify-between text-sm text-gray-700 dark:text-gray-300 mb-1">
                    <span>অগ্রগতি:</span>
                    <span>{completedAyahs.length} / {ayahs.length} আয়াত সম্পন্ন</span>
                  </div>
                  <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2.5">
                    <div 
                      className="bg-emerald-600 h-2.5 rounded-full" 
                      style={{ width: `${(completedAyahs.length / ayahs.length) * 100}%` }}
                    ></div>
                  </div>
                </div>
              )}
            </div>

            {/* ডিসপ্লে অপশন ও জাম্প টু */}
            <div className="flex flex-wrap justify-between items-center gap-4 mt-6">
              <div className="flex gap-2">
                <label className="flex items-center space-x-2 cursor-pointer bg-white dark:bg-gray-900 px-4 py-2 rounded-full shadow-sm">
                  <input
                    type="checkbox"
                    checked={showArabic}
                    onChange={(e) => setShowArabic(e.target.checked)}
                    className="rounded text-emerald-600 focus:ring-emerald-500"
                  />
                  <span className="text-gray-700 dark:text-gray-300">আরবি</span>
                </label>
                <label className="flex items-center space-x-2 cursor-pointer bg-white dark:bg-gray-900 px-4 py-2 rounded-full shadow-sm">
                  <input
                    type="checkbox"
                    checked={showBangla}
                    onChange={(e) => setShowBangla(e.target.checked)}
                    className="rounded text-emerald-600 focus:ring-emerald-500"
                  />
                  <span className="text-gray-700 dark:text-gray-300">বাংলা</span>
                </label>
              </div>

              {/* জাম্প টু আয়াত */}
              <div className="flex gap-2">
                <input
                  type="number"
                  min="1"
                  max={ayahs.length}
                  value={jumpToAyah}
                  onChange={(e) => setJumpToAyah(e.target.value)}
                  placeholder="আয়াত নং"
                  className="w-20 px-2 py-1 border rounded dark:bg-gray-900 dark:border-gray-700"
                />
                <button
                  onClick={() => {
                    if (jumpToAyah && Number(jumpToAyah) >= 1 && Number(jumpToAyah) <= ayahs.length) {
                      scrollToAyah(Number(jumpToAyah));
                    }
                  }}
                  className="px-3 py-1 bg-emerald-600 text-white rounded hover:bg-emerald-700"
                >
                  যান
                </button>
              </div>
            </div>
          </div>

          {/* আয়াতের সংখ্যা ও অগ্রগতি */}
          {!loading && ayahs.length > 0 && (
            <div className="mb-4 text-center text-gray-600 dark:text-gray-400">
              মোট {ayahs.length} টি আয়াত। আপনি সম্পন্ন করেছেন {completedAyahs.length} টি।
              {bookmarkedAyahs.length > 0 && ` | বুকমার্ক: ${bookmarkedAyahs.length} টি`}
            </div>
          )}

          {/* আয়াতের তালিকা */}
          {loading ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-16 w-16 border-4 border-emerald-600 border-t-transparent mx-auto"></div>
              <p className="mt-4 text-gray-600 dark:text-gray-400">আয়াত লোড হচ্ছে...</p>
            </div>
          ) : (
            <div className="space-y-4">
              {ayahs.map((ayah) => (
                <div
                  key={ayah.number}
                  id={`ayah-${ayah.number}`}
                  className={`group p-6 bg-white dark:bg-gray-800 rounded-xl shadow-md hover:shadow-xl transition-all duration-300 border ${
                    completedAyahs.includes(ayah.number)
                      ? 'border-emerald-400 dark:border-emerald-600 bg-emerald-50 dark:bg-emerald-900/20'
                      : 'border-gray-200 dark:border-gray-700'
                  } ${bookmarkedAyahs.includes(ayah.number) ? 'ring-2 ring-yellow-400' : ''}`}
                >
                  <div className="flex items-start gap-3">
                    {/* চেকবক্স */}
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
                          <span className="text-xs text-gray-500 dark:text-gray-400">
                            পারা {ayah.juz} | পৃষ্ঠা {ayah.page}
                          </span>
                        </div>
                        
                        {/* অ্যাকশন বাটন */}
                        <div className="flex flex-wrap gap-2">
                          {/* অডিও বাটন */}
                          <button
                            onClick={() => playAudio(ayah.number, ayah.audio)}
                            className={`text-xs px-2 py-1 rounded-full transition ${
                              currentPlaying === ayah.number
                                ? 'bg-red-500 text-white'
                                : 'bg-purple-100 hover:bg-purple-200 dark:bg-purple-900 dark:hover:bg-purple-800 text-purple-800 dark:text-purple-200'
                            }`}
                          >
                            {currentPlaying === ayah.number ? 'স্টপ' : 'তেলাওয়াত'}
                          </button>

                          {/* বুকমার্ক বাটন */}
                          <button
                            onClick={() => toggleBookmark(ayah.number)}
                            className={`text-xs px-2 py-1 rounded-full transition ${
                              bookmarkedAyahs.includes(ayah.number)
                                ? 'bg-yellow-500 text-white'
                                : 'bg-yellow-100 hover:bg-yellow-200 dark:bg-yellow-900 dark:hover:bg-yellow-800 text-yellow-800 dark:text-yellow-200'
                            }`}
                          >
                            {bookmarkedAyahs.includes(ayah.number) ? '★ বুকমার্ক' : '☆ বুকমার্ক'}
                          </button>

                          {/* তাফসির বাটন */}
                          <button
                            onClick={() => fetchTafsir(selectedSurah.number, ayah.number)}
                            className="text-xs bg-blue-100 hover:bg-blue-200 dark:bg-blue-900 dark:hover:bg-blue-800 text-blue-800 dark:text-blue-200 px-2 py-1 rounded-full transition"
                          >
                            তাফসির
                          </button>

                          {/* নোট বাটন */}
                          <button
                            onClick={() => openNoteModal(ayah.number, ayahNotes[ayah.number] || '')}
                            className={`text-xs px-2 py-1 rounded-full transition ${
                              ayahNotes[ayah.number]
                                ? 'bg-green-500 text-white'
                                : 'bg-green-100 hover:bg-green-200 dark:bg-green-900 dark:hover:bg-green-800 text-green-800 dark:text-green-200'
                            }`}
                          >
                            {ayahNotes[ayah.number] ? 'নোট 📝' : 'নোট +'}
                          </button>

                          {/* কপি বাটন */}
                          <button
                            onClick={() => copyAyah(ayah.arabic, 'আরবি')}
                            className="text-xs bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-800 dark:text-gray-200 px-2 py-1 rounded-full transition"
                            title="আরবি কপি"
                          >
                            📋 আরবি
                          </button>

                          {/* শেয়ার বাটন */}
                          <button
                            onClick={() => shareAyah(selectedSurah.englishName, ayah.number, ayah.arabic, ayah.bangla)}
                            className="text-xs bg-indigo-100 hover:bg-indigo-200 dark:bg-indigo-900 dark:hover:bg-indigo-800 text-indigo-800 dark:text-indigo-200 px-2 py-1 rounded-full transition"
                          >
                            ↪️ শেয়ার
                          </button>
                        </div>
                      </div>
                      
                      {showArabic && (
                        <p className="text-2xl md:text-3xl text-right font-arabic leading-loose mb-4 text-gray-800 dark:text-gray-200">
                          {ayah.arabic}
                        </p>
                      )}
                      
                      {showBangla && showArabic && <hr className="my-3 border-gray-200 dark:border-gray-700" />}
                      
                      {showBangla && (
                        <p className="text-gray-700 dark:text-gray-300 text-base md:text-lg leading-relaxed">
                          {ayah.bangla}
                        </p>
                      )}

                      {/* নোট দেখানো (যদি থাকে) */}
                      {ayahNotes[ayah.number] && (
                        <div className="mt-3 p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg border border-yellow-200 dark:border-yellow-800">
                          <p className="text-sm text-gray-700 dark:text-gray-300">
                            <span className="font-bold">📝 নোট:</span> {ayahNotes[ayah.number]}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* বটমে ফিরে যাওয়ার বাটন */}
          <div className="text-center mt-8">
            <button
              onClick={() => {
                setSelectedSurah(null);
                setAyahs([]);
                setCurrentPlaying(null);
                if (audioRef.current) {
                  audioRef.current.pause();
                }
              }}
              className="px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-full shadow-lg transition-colors font-medium"
            >
              সূরা তালিকায় ফিরুন
            </button>
          </div>
        </div>
      )}

      {/* তাফসির মডাল */}
      {tafsirModal.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50" onClick={closeTafsirModal}>
          <div className="bg-white dark:bg-gray-800 rounded-2xl max-w-2xl w-full max-h-[80vh] overflow-y-auto p-6 shadow-xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold text-gray-800 dark:text-white">
                তাফসির - আয়াত {tafsirModal.ayahNumber}
              </h3>
              <button onClick={closeTafsirModal} className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            {tafsirModal.loading ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-12 w-12 border-4 border-emerald-600 border-t-transparent mx-auto"></div>
                <p className="mt-4 text-gray-600 dark:text-gray-400">তাফসির লোড হচ্ছে...</p>
              </div>
            ) : (
              <div className="prose dark:prose-invert max-w-none">
                <div style={{ whiteSpace: 'pre-wrap' }}>{tafsirModal.tafsirText}</div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* নোট মডাল */}
      {noteModal.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50" onClick={closeNoteModal}>
          <div className="bg-white dark:bg-gray-800 rounded-2xl max-w-lg w-full p-6 shadow-xl" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-xl font-bold mb-4 text-gray-800 dark:text-white">
              আয়াত {noteModal.ayahNumber} - নোট
            </h3>
            <textarea
              value={noteModal.note}
              onChange={(e) => setNoteModal({ ...noteModal, note: e.target.value })}
              placeholder="আপনার নোট লিখুন..."
              rows="5"
              className="w-full p-3 border rounded-lg dark:bg-gray-900 dark:border-gray-700 focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition"
            />
            <div className="flex justify-end gap-2 mt-4">
              <button
                onClick={closeNoteModal}
                className="px-4 py-2 text-gray-600 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200"
              >
                বাতিল
              </button>
              <button
                onClick={saveNote}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg"
              >
                সংরক্ষণ
              </button>
            </div>
          </div>
        </div>
      )}

      {/* স্ক্রল টু টপ বাটন */}
      {showScrollTop && (
        <button
          onClick={scrollToTop}
          className="fixed bottom-6 right-6 p-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-full shadow-lg transition-all duration-300 hover:scale-110 focus:outline-none focus:ring-2 focus:ring-emerald-500 z-50"
          aria-label="উপরে যান"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
          </svg>
        </button>
      )}
    </div>
  );
};

export default Quran;