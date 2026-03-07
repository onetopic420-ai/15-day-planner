import React, { useState, useEffect, useMemo, useCallback } from 'react';

const ITEMS_PER_PAGE = 20;

const Hadith = () => {
  const [allHadiths, setAllHadiths] = useState([]);
  const [displayedHadiths, setDisplayedHadiths] = useState([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [randomHadith, setRandomHadith] = useState(null);

  useEffect(() => {
    const loadHadiths = async () => {
      try {
        const response = await fetch('/important-hadiths.json'); // আপনার JSON ফাইলের পাথ
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        const data = await response.json();
        // JSON ফাইলের ভিতরে hadiths অ্যারে আছে বলে ধরে নিচ্ছি
        const hadithArray = data.hadiths || data;
        if (!Array.isArray(hadithArray)) {
          throw new Error('JSON ফাইলের ভিতরে হাদিসের অ্যারে পাওয়া যায়নি');
        }
        setAllHadiths(hadithArray);
        setDisplayedHadiths(hadithArray.slice(0, ITEMS_PER_PAGE));
        if (hadithArray.length > 0) {
          const randomIndex = Math.floor(Math.random() * hadithArray.length);
          setRandomHadith(hadithArray[randomIndex]);
        }
        setLoading(false);
      } catch (err) {
        setError(err.message);
        setLoading(false);
      }
    };
    loadHadiths();
  }, []);

  // আরও লোড (পেজিনেশন)
  const loadMore = useCallback(() => {
    const nextPage = page + 1;
    const newDisplayed = allHadiths.slice(0, nextPage * ITEMS_PER_PAGE);
    setDisplayedHadiths(newDisplayed);
    setPage(nextPage);
  }, [page, allHadiths]);

  // র্যান্ডম হাদিস
  const getRandomHadith = useCallback(() => {
    if (allHadiths.length > 0) {
      const randomIndex = Math.floor(Math.random() * allHadiths.length);
      setRandomHadith(allHadiths[randomIndex]);
    }
  }, [allHadiths]);

  // সার্চ হ্যান্ডলার
  const handleSearch = useCallback((e) => {
    const term = e.target.value.toLowerCase();
    setSearchTerm(term);
    if (term === '') {
      setDisplayedHadiths(allHadiths.slice(0, page * ITEMS_PER_PAGE));
      setPage(1); // সার্চ রিসেট করলে পেজ ১ থেকে শুরু
    } else {
      const filtered = allHadiths.filter(h => 
        (h.text && h.text.toLowerCase().includes(term)) ||
        (h.narrator && h.narrator.toLowerCase().includes(term)) ||
        (h.reference && h.reference.toLowerCase().includes(term))
      );
      setDisplayedHadiths(filtered);
    }
  }, [allHadiths, page]);

  // মেমোইজড কাউন্ট
  const totalDisplayed = displayedHadiths.length;
  const totalAll = allHadiths.length;

  if (loading) return <div className="text-center p-8 text-xl">⏳ লোড হচ্ছে...</div>;
  if (error) return <div className="text-center p-8 text-red-500">❌ {error}</div>;

  return (
    <div className="max-w-4xl mx-auto p-4 bg-gray-50 dark:bg-gray-900 min-h-screen">
      <h1 className="text-3xl font-bold text-center mb-8 text-gray-800 dark:text-white">
        📚 গুরুত্বপূর্ণ ৫০০ হাদিস
      </h1>

      {/* র‍্যান্ডম হাদিস কার্ড */}
      {randomHadith && (
        <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl p-6 mb-8 shadow-md">
          <h2 className="text-xl font-semibold mb-3 text-green-800 dark:text-green-300">🕌 আজকের হাদিস</h2>
          <p className="text-gray-800 dark:text-gray-200 text-lg mb-3 leading-relaxed">{randomHadith.text}</p>
          <div className="flex flex-wrap justify-between items-center gap-4">
            <div>
              <p className="text-gray-600 dark:text-gray-400">বর্ণনাকারী: {randomHadith.narrator}</p>
              <p className="text-gray-500 dark:text-gray-500 text-sm">{randomHadith.reference}</p>
            </div>
            <button
              onClick={getRandomHadith}
              className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg transition shadow"
            >
              আরেকটি হাদিস
            </button>
          </div>
        </div>
      )}

      {/* সার্চ ইনপুট */}
      <input
        type="text"
        placeholder="🔍 হাদিস খুঁজুন (টেক্সট, বর্ণনাকারী বা রেফারেন্স)..."
        value={searchTerm}
        onChange={handleSearch}
        className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg mb-6 bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-200 focus:ring-2 focus:ring-green-500 focus:border-transparent"
      />

      {/* হাদিস তালিকা */}
      <div className="space-y-4">
        {displayedHadiths.map((hadith, index) => (
          <div key={index} className="bg-white dark:bg-gray-800 p-5 rounded-xl shadow border border-gray-200 dark:border-gray-700 hover:shadow-lg transition">
            <p className="text-gray-800 dark:text-gray-200 text-lg mb-2 leading-relaxed">{hadith.text}</p>
            <div className="flex flex-wrap justify-between text-sm gap-2">
              <span className="text-gray-600 dark:text-gray-400">বর্ণনাকারী: {hadith.narrator}</span>
              <span className="text-gray-500 dark:text-gray-500">{hadith.reference}</span>
            </div>
          </div>
        ))}
      </div>

      {/* আরও দেখুন বাটন (শুধু যদি সার্চ না করা হয় এবং আরও ডেটা থাকে) */}
      {searchTerm === '' && totalDisplayed < totalAll && (
        <div className="text-center mt-6">
          <button
            onClick={loadMore}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg transition shadow"
          >
            আরও দেখুন ({totalAll - totalDisplayed} টি বাকি)
          </button>
        </div>
      )}

      {/* সংখ্যার তথ্য */}
      <div className="mt-6 text-center text-gray-500 dark:text-gray-400 text-sm">
        {searchTerm === '' ? (
          <>মোট {totalDisplayed}টি হাদিস দেখানো হচ্ছে (সর্বমোট {totalAll}টির মধ্যে)</>
        ) : (
          <>সার্চ ফলাফল: {totalDisplayed}টি হাদিস পাওয়া গেছে</>
        )}
      </div>
    </div>
  );
};

export default Hadith;