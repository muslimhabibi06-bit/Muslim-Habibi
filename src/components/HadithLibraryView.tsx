import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Search, 
  ChevronRight, 
  Book, 
  Quote, 
  Filter,
  ArrowLeft,
  Bookmark,
  Share2,
  X,
  Volume2,
  Pause,
  Mic,
  Copy,
  Check,
  Sparkles,
  Play,
  RotateCcw,
  Languages,
  Clock
} from 'lucide-react';
import { HADITH_DATABASE, HadithEntry } from '../data/hadiths.ts';
import { VoiceService, VoicePlaybackState } from '../services/voiceService.ts';
import { shareService } from '../services/shareService.ts';
import { readLaterService } from '../services/readLaterService.ts';

const KNOWN_COLLECTION_KEYS = [
  { id: 'all', name: 'All Collections' },
  { id: 'Sahih Bukhari', name: 'Sahih al-Bukhari' },
  { id: 'Sahih Muslim', name: 'Sahih Muslim' },
  { id: 'Tirmidhi', name: 'Jami` at-Tirmidhi' },
  { id: 'Abi Dawud', name: 'Sunan Abi Dawud' },
  { id: 'Nasa', name: 'Sunan an-Nasa\'i' },
  { id: 'Ibn Majah', name: 'Sunan Ibn Majah' },
  { id: 'Riyad', name: 'Riyad as-Salihin' },
  { id: 'Nawawi', name: '40 Hadith Nawawi' },
  { id: 'Qudsi', name: 'Hadith Qudsi' },
  { id: 'Al-Adab Al-Mufrad', name: 'Al-Adab Al-Mufrad' },
  { id: 'Muwatta', name: 'Muwatta Malik' }
];

const COLLECTIONS = KNOWN_COLLECTION_KEYS.map(c => {
  if (c.id === 'all') {
    return { ...c, count: HADITH_DATABASE.length };
  }
  const count = HADITH_DATABASE.filter(h => 
    h.collection.toLowerCase().includes(c.id.toLowerCase())
  ).length;
  return { ...c, count };
}).filter(c => c.id === 'all' || c.count > 0);

export default function HadithLibraryView({ 
  initialCollection, 
  onCollectionChange, 
  searchQuery, 
  setSearchQuery,
  addHasanat
}: { 
  initialCollection?: string, 
  onCollectionChange?: (id: string) => void, 
  searchQuery: string, 
  setSearchQuery: (q: string) => void,
  addHasanat: (amount: number) => void
}) {
  const [selectedCollection, setSelectedCollectionState] = useState(initialCollection || 'all');
  const [selectedTopic, setSelectedTopic] = useState('all');
  const [selectedHadith, setSelectedHadith] = useState<HadithEntry | null>(null);
  const [isListening, setIsListening] = useState(false);
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [playbackState, setPlaybackState] = useState<VoicePlaybackState>(VoiceService.getState());
  const [audioSpeed, setAudioSpeed] = useState<number>(1.0);
  const [bookmarkedIds, setBookmarkedIds] = useState<number[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('bookmarked-hadiths') || '[]');
    } catch {
      return [];
    }
  });
  const [readLaterIds, setReadLaterIds] = useState<string[]>(() => {
    return readLaterService.getItems().map(i => i.id);
  });

  useEffect(() => {
    return readLaterService.subscribe((items) => {
      setReadLaterIds(items.map(i => i.id));
    });
  }, []);

  const isHadithInReadLater = (h: HadithEntry) => {
    return readLaterIds.includes(`hadith-${h.id}`);
  };

  const handleToggleReadLater = (h: HadithEntry, e?: React.MouseEvent) => {
    e?.stopPropagation();
    readLaterService.toggleHadith({
      id: h.id,
      collection: h.collection,
      narrator: h.narrator,
      arabic: h.arabic,
      english: h.english,
      topic: h.topic
    });
  };

  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    const unsub = VoiceService.subscribe(setPlaybackState);
    return () => {
      unsub();
      VoiceService.stop();
    };
  }, []);

  const setSelectedCollection = (id: string) => {
    setSelectedCollectionState(id);
    onCollectionChange?.(id);
  };

  useEffect(() => {
    if (initialCollection && initialCollection !== selectedCollection) {
      setSelectedCollectionState(initialCollection);
    }
  }, [initialCollection]);

  // Voice Search Setup
  useEffect(() => {
    if (typeof window !== 'undefined' && ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window)) {
      const SpeechRec = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
      const rec = new SpeechRec();
      rec.continuous = false;
      rec.interimResults = false;
      rec.lang = 'en-US';

      rec.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setSearchQuery(transcript);
        setIsListening(false);
      };

      rec.onerror = () => setIsListening(false);
      rec.onend = () => setIsListening(false);
      recognitionRef.current = rec;
    }
  }, [setSearchQuery]);

  const toggleListening = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
    } else {
      try {
        recognitionRef.current?.start();
        setIsListening(true);
      } catch (e) {
        console.warn("Speech recognition error:", e);
      }
    }
  };

  const handleSelectHadith = (h: HadithEntry) => {
    setSelectedHadith(h);
    const viewedKey = `viewed-hadith-${h.id}`;
    if (!localStorage.getItem(viewedKey)) {
      addHasanat(3);
      localStorage.setItem(viewedKey, 'true');
    }
  };

  // Audio Playback Triggers
  const handlePlayArabic = (h: HadithEntry, e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (playbackState.isPlaying && playbackState.activeId === h.id && playbackState.mode === 'arabic') {
      VoiceService.stop();
    } else {
      VoiceService.speakArabic(h.arabic, h.id);
    }
  };

  const handlePlayEnglish = (h: HadithEntry, e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (playbackState.isPlaying && playbackState.activeId === h.id && playbackState.mode === 'english') {
      VoiceService.stop();
    } else {
      VoiceService.speakEnglish(h.english, h.id);
    }
  };

  const handlePlayBoth = (h: HadithEntry, e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (playbackState.isPlaying && playbackState.activeId === h.id && playbackState.mode === 'both') {
      VoiceService.stop();
    } else {
      VoiceService.speakBoth(h.arabic, h.english, h.id);
    }
  };

  const handleToggleSpeed = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    const nextSpeed = audioSpeed === 1.0 ? 1.25 : audioSpeed === 1.25 ? 0.8 : 1.0;
    setAudioSpeed(nextSpeed);
    VoiceService.setRate(nextSpeed);
  };

  const handleCopy = (h: HadithEntry, e?: React.MouseEvent) => {
    e?.stopPropagation();
    const textToCopy = `"${h.arabic}"\n\n"${h.english}"\n\n— Reported by ${h.narrator} (${h.collection})`;
    navigator.clipboard.writeText(textToCopy);
    setCopiedId(h.id);
    setTimeout(() => setCopiedId(null), 2500);
  };

  const handleToggleBookmark = (h: HadithEntry, e?: React.MouseEvent) => {
    e?.stopPropagation();
    setBookmarkedIds(prev => {
      const exists = prev.includes(h.id);
      const updated = exists ? prev.filter(id => id !== h.id) : [...prev, h.id];
      localStorage.setItem('bookmarked-hadiths', JSON.stringify(updated));
      return updated;
    });
  };

  const handleShare = (h: HadithEntry, e?: React.MouseEvent) => {
    e?.stopPropagation();
    shareService.open({
      title: `Hadith on ${h.topic}`,
      badge: h.collection,
      text: h.english,
      arabic: h.arabic,
      source: h.collection,
      author: `Narrated by ${h.narrator}`,
      category: h.topic,
      url: window.location.href
    });
  };

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedTopic('all');
    setSelectedCollection('all');
  };

  const TOPICS = ['all', ...Array.from(new Set(HADITH_DATABASE.map(h => h.topic)))].sort();

  const filteredHadith = HADITH_DATABASE.filter(h => {
    const matchesCollection = selectedCollection === 'all' || 
      h.collection === selectedCollection || 
      h.collection.toLowerCase().includes(selectedCollection.toLowerCase());
    const matchesTopic = selectedTopic === 'all' || h.topic === selectedTopic;
    const searchLower = searchQuery.toLowerCase();
    const matchesSearch = !searchQuery || 
                          h.english.toLowerCase().includes(searchLower) || 
                          h.topic.toLowerCase().includes(searchLower) ||
                          h.narrator.toLowerCase().includes(searchLower) ||
                          h.arabic.includes(searchQuery);
    return matchesCollection && matchesTopic && matchesSearch;
  });

  const HighlightText = ({ text, highlight }: { text: string, highlight: string }) => {
    if (!highlight.trim()) return <span>{text}</span>;
    const regex = new RegExp(`(${highlight})`, 'gi');
    const parts = text.split(regex);
    return (
      <span>
        {parts.map((part, i) => 
          regex.test(part) ? (
            <span key={i} className="bg-brand-primary/25 text-brand-accent font-bold rounded px-1">
              {part}
            </span>
          ) : (
            <span key={i}>{part}</span>
          )
        )}
      </span>
    );
  };

  return (
    <div className="space-y-6 sm:space-y-8 animate-in fade-in duration-300 pb-16">
      <AnimatePresence mode="wait">
        {!selectedHadith ? (
          <motion.div
            key="list"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="space-y-6"
          >
            {/* Search & Collection Container */}
            <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-brand-sidebar/85 via-[#071924]/80 to-brand-depth/90 border border-white/10 shadow-xl space-y-4">
              <div className="relative w-full group">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-brand-primary transition-colors" size={18} />
                <input
                  type="text"
                  placeholder="Search wisdom by keyword, narrator, or topic..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-black/30 border border-white/10 rounded-xl py-3 pl-10 pr-24 outline-none focus:border-brand-primary transition-colors text-sm sm:text-base text-app-text placeholder:text-slate-500"
                />
                <div className="absolute right-0 top-1/2 -translate-y-1/2 flex items-center gap-1">
                  <button
                    type="button"
                    onClick={toggleListening}
                    className={`p-2 rounded-lg transition-colors cursor-pointer ${isListening ? 'text-white bg-red-500' : 'text-slate-400 hover:text-white hover:bg-white/[0.06]'}`}
                    title="Voice Search"
                    aria-label="Voice Search"
                  >
                    <Mic size={16} />
                  </button>
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      className="p-1.5 hover:bg-white/[0.06] rounded-full text-slate-400 hover:text-white transition-colors cursor-pointer"
                      aria-label="Clear Search"
                    >
                      <X size={16} />
                    </button>
                  )}
                </div>
              </div>

              {/* Collections Horizontal Scroll Bar */}
              <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
                {COLLECTIONS.map(c => (
                  <button
                    type="button"
                    key={c.id}
                    onClick={() => setSelectedCollection(c.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors shrink-0 flex items-center gap-1.5 cursor-pointer ${
                      selectedCollection === c.id
                        ? 'bg-brand-primary text-brand-depth'
                        : 'text-slate-400 hover:bg-white/[0.05] hover:text-white'
                    }`}
                  >
                    <span>{c.name}</span>
                    <span className={`text-[10px] tabular-nums ${selectedCollection === c.id ? 'opacity-80' : 'text-slate-500'}`}>
                      ({c.count})
                    </span>
                  </button>
                ))}
              </div>

              {/* Topic Filters */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
                <span className="flex items-center gap-1 pr-2 text-slate-500 text-[10px] font-bold uppercase tracking-wider shrink-0">
                  <Filter size={12} className="text-brand-primary" /> Topic
                </span>
                {TOPICS.map(topic => (
                  <button
                    type="button"
                    key={topic}
                    onClick={() => setSelectedTopic(topic)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition-colors shrink-0 cursor-pointer ${
                      selectedTopic === topic
                        ? 'bg-emerald-500/20 text-emerald-300 font-semibold'
                        : 'text-slate-400 hover:text-slate-200 hover:bg-white/[0.05]'
                    }`}
                  >
                    {topic === 'all' ? 'All Topics' : topic}
                  </button>
                ))}

                {(searchQuery || selectedTopic !== 'all' || selectedCollection !== 'all') && (
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="text-[11px] font-semibold text-amber-400 hover:text-amber-300 px-2.5 py-1 shrink-0 cursor-pointer"
                  >
                    Reset
                  </button>
                )}
              </div>

              {/* Continuous Hadith Narration Console (Unboxed strip) */}
              <div className="pt-2 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-t border-white/[0.06]">
                <div className="flex items-center gap-3">
                  <Volume2 size={18} className={playbackState.isContinuous && playbackState.isPlaying ? 'text-brand-primary' : 'text-slate-400'} />
                  <div>
                    <p className="text-xs font-bold text-white flex items-center gap-2">
                      <span>Continuous Hadith Narrator</span>
                      {playbackState.isContinuous && (
                        <span className="text-[10px] text-emerald-400 font-medium tabular-nums">
                          · Active ({filteredHadith.length})
                        </span>
                      )}
                    </p>
                    <p className="text-[11px] text-slate-400">
                      Auto-play through current collection with Arabic &amp; English recitation
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-stretch sm:self-auto justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      if (playbackState.isContinuous) {
                        VoiceService.togglePauseContinuous();
                      } else {
                        const items = filteredHadith.map(h => ({
                          id: h.id,
                          arabic: h.arabic,
                          english: `${h.english} — Narrated by ${h.narrator} in ${h.collection}`,
                          title: h.topic
                        }));
                        VoiceService.startContinuousPlay(items, {
                          mode: 'both',
                          intervalMs: 800,
                          loop: true
                        });
                      }
                    }}
                    className={`min-h-[38px] px-4 py-1.5 rounded-lg text-xs font-bold flex items-center gap-2 transition-colors cursor-pointer ${
                      playbackState.isContinuous && playbackState.isPlaying && !playbackState.isPaused
                        ? 'bg-amber-400 text-slate-950'
                        : 'bg-brand-primary hover:brightness-110 text-brand-depth'
                    }`}
                  >
                    {playbackState.isContinuous && playbackState.isPlaying && !playbackState.isPaused ? (
                      <>
                        <Pause size={13} className="fill-current" />
                        <span>Pause Playlist</span>
                      </>
                    ) : (
                      <>
                        <Play size={13} className="fill-current" />
                        <span>{playbackState.isContinuous ? 'Resume Playlist' : 'Play All Hadiths'}</span>
                      </>
                    )}
                  </button>

                  {playbackState.isContinuous && (
                    <button
                      type="button"
                      onClick={() => VoiceService.stop()}
                      className="min-h-[38px] px-3 py-1.5 rounded-lg bg-red-500/15 hover:bg-red-500/25 text-red-300 text-xs font-semibold transition-colors cursor-pointer"
                    >
                      Stop
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Hadith Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredHadith.map((h) => {
                const isThisPlaying = playbackState.isPlaying && playbackState.activeId === h.id;
                const isBookmarked = bookmarkedIds.includes(h.id);

                return (
                  <article
                    key={h.id}
                    onClick={() => handleSelectHadith(h)}
                    className={`p-5 rounded-2xl border text-left cursor-pointer transition-all flex flex-col justify-between gap-3.5 shadow-lg ${
                      isThisPlaying
                        ? 'bg-gradient-to-br from-brand-primary/15 via-brand-sidebar/90 to-brand-depth/95 border-brand-primary/50'
                        : 'bg-gradient-to-br from-brand-sidebar/80 via-[#081b28]/75 to-brand-depth/90 border-white/10 hover:border-brand-primary/35'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2.5">
                        <div className="flex items-center gap-2 flex-wrap text-xs">
                          <span className="text-brand-primary font-bold">
                            <HighlightText text={h.topic} highlight={searchQuery} />
                          </span>
                          <span className="text-slate-600">·</span>
                          <span className="text-slate-400 font-medium">{h.collection}</span>
                        </div>

                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={(e) => handleToggleBookmark(h, e)}
                            className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                              isBookmarked ? 'text-amber-400' : 'text-slate-500 hover:text-slate-200'
                            }`}
                            title={isBookmarked ? 'Remove Bookmark' : 'Bookmark Hadith'}
                            aria-label="Bookmark Hadith"
                          >
                            <Bookmark size={15} className={isBookmarked ? 'fill-current' : ''} />
                          </button>

                          <button
                            type="button"
                            onClick={(e) => handleToggleReadLater(h, e)}
                            className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                              isHadithInReadLater(h) ? 'text-amber-400' : 'text-slate-500 hover:text-slate-200'
                            }`}
                            title={isHadithInReadLater(h) ? 'In Read Later Queue' : 'Save to Read Later'}
                            aria-label="Read Later Queue"
                          >
                            <Clock size={15} className={isHadithInReadLater(h) ? 'fill-current' : ''} />
                          </button>

                          <button
                            type="button"
                            onClick={(e) => handleCopy(h, e)}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-200 transition-colors cursor-pointer"
                            title="Copy text"
                            aria-label="Copy Hadith"
                          >
                            {copiedId === h.id ? <Check size={15} className="text-emerald-400" /> : <Copy size={15} />}
                          </button>
                        </div>
                      </div>

                      <p className="font-arabic text-right text-lg sm:text-xl leading-relaxed text-amber-200/90 font-medium py-1 mb-2 line-clamp-2" dir="rtl">
                        {h.arabic}
                      </p>

                      <p className="text-slate-300 text-xs sm:text-sm leading-relaxed italic line-clamp-3">
                        "<HighlightText text={h.english} highlight={searchQuery} />"
                      </p>
                    </div>

                    <div className="pt-1 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <button
                          type="button"
                          onClick={(e) => handlePlayArabic(h, e)}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-medium flex items-center gap-1 transition-colors cursor-pointer ${
                            isThisPlaying && playbackState.mode === 'arabic'
                              ? 'bg-brand-primary text-brand-depth font-bold'
                              : 'bg-white/[0.04] hover:bg-white/10 text-slate-300'
                          }`}
                        >
                          {isThisPlaying && playbackState.mode === 'arabic' ? <Pause size={11} className="fill-current" /> : <Volume2 size={11} />}
                          <span>Arabic</span>
                        </button>

                        <button
                          type="button"
                          onClick={(e) => handlePlayEnglish(h, e)}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-medium flex items-center gap-1 transition-colors cursor-pointer ${
                            isThisPlaying && playbackState.mode === 'english'
                              ? 'bg-amber-400 text-slate-950 font-bold'
                              : 'bg-white/[0.04] hover:bg-white/10 text-slate-300'
                          }`}
                        >
                          {isThisPlaying && playbackState.mode === 'english' ? <Pause size={11} className="fill-current" /> : <Play size={11} />}
                          <span>English</span>
                        </button>

                        <button
                          type="button"
                          onClick={(e) => handlePlayBoth(h, e)}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-medium items-center gap-1 transition-colors hidden sm:flex cursor-pointer ${
                            isThisPlaying && playbackState.mode === 'both'
                              ? 'bg-emerald-500 text-slate-950 font-bold'
                              : 'bg-white/[0.04] hover:bg-white/10 text-slate-400'
                          }`}
                        >
                          <Languages size={11} />
                          <span>Full</span>
                        </button>
                      </div>

                      <span className="text-[11px] font-medium text-slate-400 truncate max-w-[140px] text-right">
                        <HighlightText text={h.narrator} highlight={searchQuery} />
                      </span>
                    </div>
                  </article>
                );
              })}
            </div>

            {filteredHadith.length === 0 && (
              <div className="text-center py-14 space-y-3">
                <Quote className="w-9 h-9 text-slate-500 mx-auto opacity-50" />
                <p className="text-slate-300 font-semibold text-sm">No Hadith matches found</p>
                <p className="text-xs text-slate-500">Try searching for keywords like "Charity", "Prayer", "Brotherhood", or "Sincerity".</p>
                <button
                  type="button"
                  onClick={clearFilters}
                  className="px-4 py-2 rounded-lg bg-brand-primary text-brand-depth text-xs font-bold cursor-pointer"
                >
                  View All Hadith
                </button>
              </div>
            )}
          </motion.div>
        ) : (
          /* Open Editorial Detail View */
          <motion.div
            key="detail"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="max-w-3xl mx-auto space-y-6"
          >
            <button
              type="button"
              onClick={() => {
                VoiceService.stop();
                setSelectedHadith(null);
              }}
              className="flex items-center gap-2 text-slate-400 hover:text-brand-primary transition-colors text-xs font-bold uppercase tracking-wider py-2 group cursor-pointer"
            >
              <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
              Back to Hadith Library
            </button>

            <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-brand-sidebar/85 via-[#071926]/80 to-brand-depth/95 border border-white/10 shadow-2xl space-y-7">
              <div className="flex items-center justify-between flex-wrap gap-4 border-b border-white/10 pb-5">
                <div className="flex items-center gap-3">
                  <Book className="w-6 h-6 text-brand-primary shrink-0" />
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">
                      Authentic Wisdom
                    </span>
                    <h3 className="text-base sm:text-lg font-bold text-white">
                      {selectedHadith.collection}
                    </h3>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleToggleSpeed}
                    className="px-2.5 py-2 rounded-lg bg-white/[0.04] hover:bg-white/10 text-xs font-mono font-bold text-slate-300 transition-colors cursor-pointer"
                    title="Change recitation speed"
                  >
                    {audioSpeed}x
                  </button>

                  <button
                    type="button"
                    onClick={(e) => handleToggleBookmark(selectedHadith, e)}
                    className={`p-2 rounded-lg transition-colors cursor-pointer ${
                      bookmarkedIds.includes(selectedHadith.id)
                        ? 'bg-amber-400/15 text-amber-300'
                        : 'bg-white/[0.04] text-slate-400 hover:text-white'
                    }`}
                  >
                    <Bookmark size={17} className={bookmarkedIds.includes(selectedHadith.id) ? 'fill-current' : ''} />
                  </button>

                  <button
                    type="button"
                    onClick={(e) => handleToggleReadLater(selectedHadith, e)}
                    className={`p-2 rounded-lg transition-colors cursor-pointer ${
                      isHadithInReadLater(selectedHadith)
                        ? 'bg-amber-400/15 text-amber-300'
                        : 'bg-white/[0.04] text-slate-400 hover:text-white'
                    }`}
                  >
                    <Clock size={17} className={isHadithInReadLater(selectedHadith) ? 'fill-current' : ''} />
                  </button>

                  <button
                    type="button"
                    onClick={(e) => handleCopy(selectedHadith, e)}
                    className="p-2 rounded-lg bg-white/[0.04] hover:bg-white/10 text-slate-400 hover:text-white transition-colors cursor-pointer"
                  >
                    {copiedId === selectedHadith.id ? <Check size={17} className="text-emerald-400" /> : <Copy size={17} />}
                  </button>

                  <button
                    type="button"
                    onClick={(e) => handleShare(selectedHadith, e)}
                    className="p-2 rounded-lg bg-white/[0.04] hover:bg-white/10 text-slate-400 hover:text-white transition-colors cursor-pointer"
                  >
                    <Share2 size={17} />
                  </button>
                </div>
              </div>

              <div className="space-y-6 text-center py-2">
                <p
                  className="font-arabic text-2xl sm:text-4xl md:text-5xl text-amber-200 leading-[2] sm:leading-[2.2] text-center font-medium"
                  dir="rtl"
                >
                  {selectedHadith.arabic}
                </p>

                <div className="w-20 h-0.5 bg-brand-primary/50 mx-auto" />

                <p className="text-base sm:text-xl md:text-2xl text-slate-200 italic font-light leading-relaxed max-w-2xl mx-auto">
                  "{selectedHadith.english}"
                </p>
              </div>

              {/* Voice Recitation Strip */}
              <div className="py-4 border-y border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3">
                <span className="text-xs font-semibold text-slate-400 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-brand-primary" />
                  <span>Recitation &amp; Audio Voice</span>
                </span>

                <div className="flex items-center gap-2 w-full sm:w-auto justify-center">
                  <button
                    type="button"
                    onClick={() => handlePlayArabic(selectedHadith)}
                    className={`flex-1 sm:flex-none px-4 py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                      playbackState.isPlaying && playbackState.activeId === selectedHadith.id && playbackState.mode === 'arabic'
                        ? 'bg-brand-primary text-brand-depth'
                        : 'bg-white/[0.06] hover:bg-white/10 text-slate-200'
                    }`}
                  >
                    {playbackState.isPlaying && playbackState.activeId === selectedHadith.id && playbackState.mode === 'arabic' ? <Pause size={14} className="fill-current" /> : <Volume2 size={14} />}
                    <span>Recite Arabic</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handlePlayEnglish(selectedHadith)}
                    className={`flex-1 sm:flex-none px-4 py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                      playbackState.isPlaying && playbackState.activeId === selectedHadith.id && playbackState.mode === 'english'
                        ? 'bg-amber-400 text-slate-950'
                        : 'bg-white/[0.06] hover:bg-white/10 text-slate-200'
                    }`}
                  >
                    {playbackState.isPlaying && playbackState.activeId === selectedHadith.id && playbackState.mode === 'english' ? <Pause size={14} className="fill-current" /> : <Play size={14} />}
                    <span>Narrate English</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handlePlayBoth(selectedHadith)}
                    className={`flex-1 sm:flex-none px-4 py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                      playbackState.isPlaying && playbackState.activeId === selectedHadith.id && playbackState.mode === 'both'
                        ? 'bg-emerald-500 text-slate-950'
                        : 'bg-white/[0.06] hover:bg-white/10 text-slate-200'
                    }`}
                  >
                    <Languages size={14} />
                    <span>Play Both</span>
                  </button>
                </div>
              </div>

              {/* Narrator & Topic Open Columns */}
              <div className="grid grid-cols-2 divide-x divide-white/10 text-center">
                <div className="pr-4">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-1">
                    Theme &amp; Topic
                  </span>
                  <span className="text-xs sm:text-sm font-bold text-brand-primary">
                    {selectedHadith.topic}
                  </span>
                </div>

                <div className="pl-4">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-1">
                    Narrated By
                  </span>
                  <span className="text-xs sm:text-sm font-bold text-slate-200">
                    {selectedHadith.narrator}
                  </span>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
