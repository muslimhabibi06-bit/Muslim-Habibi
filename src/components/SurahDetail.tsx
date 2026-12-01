import { useState, useEffect, useRef } from 'react';
import { SURAH_LIST, RECITERS, TRANSLATIONS, getAyahAudioUrl } from '../constants.ts';
import { Surah, Ayah } from '../types.ts';
import { 
  ChevronLeft, 
  Share2, 
  Play, 
  Bookmark, 
  Info, 
  Loader2,
  Volume2,
  Settings,
  X,
  Check,
  Pause,
  SkipForward,
  SkipBack,
  Repeat,
  Repeat1,
  BookOpen,
  WifiOff,
  Languages,
  ArrowRight,
  Download,
  Clock,
  Search,
  ChevronDown,
  ChevronUp,
  Crosshair
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { offlineService } from '../services/offlineService';
import { notificationService } from '../services/notificationService';
import { readLaterService } from '../services/readLaterService.ts';
import { getAudioStreamUrl } from '../lib/api';
import VerseShareModal from './VerseShareModal.tsx';
import { QuranAudioService, QuranTrack, QuranAudioState } from '../services/quranAudioService.ts';

interface SurahDetailProps {
  surah: Surah;
  onBack: () => void;
  bookmarks: Ayah[];
  onToggleBookmark: (ayah: Ayah) => void;
  selectedReciter: number;
  onReciterChange: (id: number) => void;
  addHasanat: (amount: number) => void;
  incrementVerse: () => void;
  language: string;
}

export default function SurahDetail({ 
  surah, 
  onBack, 
  bookmarks, 
  onToggleBookmark,
  selectedReciter,
  onReciterChange,
  addHasanat,
  incrementVerse,
  language
}: SurahDetailProps) {
  const [ayahs, setAyahs] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showTafsir, setShowTafsir] = useState<number | null>(null);
  const [playingAyah, setPlayingAyah] = useState<number | null>(null);
  const [autoPlay, setAutoPlay] = useState(true);
  const [showReciters, setShowReciters] = useState(false);
  const [reciterSearch, setReciterSearch] = useState('');
  const [showTranslations, setShowTranslations] = useState(false);
  const [shareAyah, setShareAyah] = useState<any | null>(null);
  const [isPlayerMinimized, setIsPlayerMinimized] = useState(false);
  const loadedSurahKeyRef = useRef<string>('');
  
  const getTranslationForLang = (lang: string) => {
    switch(lang) {
      case 'tr': return 'tr.ozturk';
      case 'id': return 'id.indonesian';
      case 'fr': return 'fr.hamidullah';
      case 'ur': return 'ur.maududi';
      default: return 'en.sahih';
    }
  };

  const [selectedTranslation, setSelectedTranslation] = useState(() => getTranslationForLang(language));

  useEffect(() => {
    setSelectedTranslation(getTranslationForLang(language));
  }, [language]);
  const [readAyahs, setReadAyahs] = useState<Set<number>>(new Set());
  const [scrollPercentage, setScrollPercentage] = useState(0);
  const [hasanatRewarded, setHasanatRewarded] = useState(false);
  const [readLaterIds, setReadLaterIds] = useState<string[]>(() => {
    return readLaterService.getItems().map(i => i.id);
  });

  useEffect(() => {
    return readLaterService.subscribe((items) => {
      setReadLaterIds(items.map(i => i.id));
    });
  }, []);

  const isAyahInReadLater = (ayah: Ayah) => {
    const id = `ayah-${surah.number}-${ayah.numberInSurah || ayah.number}`;
    return readLaterIds.includes(id);
  };

  const handleToggleReadLater = (ayah: Ayah) => {
    const isCurrentlyIn = isAyahInReadLater(ayah);
    readLaterService.toggleAyah(
      surah.number,
      surah.name,
      {
        number: ayah.number,
        numberInSurah: ayah.numberInSurah,
        text: ayah.text,
        translation: (ayah as any).translation
      },
      surah.englishName
    );
    notificationService.notify(
      !isCurrentlyIn ? 'Saved to Read Later' : 'Removed from Read Later',
      !isCurrentlyIn ? `${surah.englishName} ${surah.number}:${ayah.numberInSurah} added to offline study queue.` : 'Removed from queue.',
      'system'
    );
  };

  useEffect(() => {
    setHasanatRewarded(false);
    setScrollPercentage(0);
  }, [surah.number]);

  useEffect(() => {
    const handleScroll = () => {
      const scrolled = window.scrollY;
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      if (maxScroll > 0) {
        const pct = Math.min(100, Math.max(0, Math.round((scrolled / maxScroll) * 100)));
        setScrollPercentage(pct);
      } else {
        setScrollPercentage(0);
      }
    };

    window.addEventListener('scroll', handleScroll);
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, [ayahs, isLoading]);

  useEffect(() => {
    if (scrollPercentage >= 95 && !hasanatRewarded && ayahs.length > 0 && !isLoading) {
      setHasanatRewarded(true);
      const rewardAmount = 150;
      addHasanat(rewardAmount);
      notificationService.notify(
        'Surah Completed! 🌟',
        `Ma sha Allah! You've completed reading Surah ${surah.englishName}. You earned +${rewardAmount} extra Hasanat!`,
        'hadith'
      );
    }
  }, [scrollPercentage, hasanatRewarded, ayahs, isLoading, surah.englishName, addHasanat]);
  const [isAudioLoading, setIsAudioLoading] = useState<number | null>(null);
  const [bufferingProgress, setBufferingProgress] = useState(0);
  const [downloadingAyah, setDownloadingAyah] = useState<number | null>(null);
  const [downloadingAyahProgress, setDownloadingAyahProgress] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const prefetchedAyahsRef = useRef<Set<number>>(new Set());
  const ayahsRef = useRef<any[]>(ayahs);
  const preloadedAudioElementsRef = useRef<Map<number, HTMLAudioElement>>(new Map());

  useEffect(() => {
    ayahsRef.current = ayahs;
  }, [ayahs]);

  const prefetchSingleAyah = (nextAyah: any) => {
    if (!nextAyah || nextAyah.audioBlob || prefetchedAyahsRef.current.has(nextAyah.number)) return;
    
    prefetchedAyahsRef.current.add(nextAyah.number);
    const streamUrl = getAudioStreamUrl(nextAyah.audio);
    if (!streamUrl) return;

    // Use browser native prefetching without forcing React state re-renders (prevents UI freezing)
    if (!preloadedAudioElementsRef.current.has(nextAyah.number)) {
      try {
        const preloadAudio = new Audio();
        preloadAudio.preload = 'auto';
        preloadAudio.src = streamUrl;
        preloadedAudioElementsRef.current.set(nextAyah.number, preloadAudio);
      } catch (e) {
        // ignore
      }
    }
  };

  const prefetchNextAyahs = (currentAyahNumber: number) => {
    const currentAyahs = ayahsRef.current;
    if (!Array.isArray(currentAyahs)) return;
    const currentIndex = currentAyahs.findIndex(a => a && a.number === currentAyahNumber);
    if (currentIndex === -1) return;

    // Prefetch next 2 verses ahead lightly
    const nextIndices = [currentIndex + 1, currentIndex + 2];
    
    for (const idx of nextIndices) {
      if (idx < currentAyahs.length) {
        const nextAyah = currentAyahs[idx];
        if (nextAyah && nextAyah.audio && !nextAyah.audioBlob && downloadingAyah !== nextAyah.number) {
          prefetchSingleAyah(nextAyah);
        }
      }
    }
  };

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = "";
        audioRef.current = null;
      }
      preloadedAudioElementsRef.current.forEach(audio => {
        try {
          audio.pause();
          audio.src = "";
        } catch (e) {}
      });
      preloadedAudioElementsRef.current.clear();
    };
  }, []);

  const handleRead = (num: number) => {
    if (!readAyahs.has(num)) {
      incrementVerse();
      setReadAyahs(prev => new Set(prev).add(num));
    }
  };

  const isBookmarked = (ayahNumber: number) => bookmarks.some(b => b.number === ayahNumber);

  useEffect(() => {
    if (playingAyah && autoPlay) {
      const timer = setTimeout(() => {
        const activeElement = document.getElementById(`ayah-${playingAyah}`);
        if (activeElement) {
          activeElement.scrollIntoView({ 
            behavior: 'smooth', 
            block: 'center' 
          });
        }
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [playingAyah, autoPlay]);

  useEffect(() => {
    if (surah.number) {
      localStorage.setItem('last-read-quran', JSON.stringify({
        type: 'surah',
        number: surah.number,
        title: surah.englishName,
        timestamp: Date.now()
      }));
    }
  }, [surah]);

  useEffect(() => {
    const controller = new AbortController();
    const surahTransKey = `${surah.number}_${selectedTranslation}`;

    const fetchData = async () => {
      const isReciterOnlyUpdate =
        loadedSurahKeyRef.current === surahTransKey && ayahsRef.current.length > 0;

      if (isReciterOnlyUpdate) {
        const cachedAyahs = await offlineService.getAyahs(surah.number, selectedReciter);
        if (controller.signal.aborted) return;
        setAyahs(prev =>
          prev.map((a) => {
            const ayahAudio = getAyahAudioUrl(selectedReciter, surah.number, a.numberInSurah, a.number);
            const cached = Array.isArray(cachedAyahs) ? cachedAyahs.find(ca => ca && ca.number === a?.number) : undefined;
            return {
              ...a,
              audio: ayahAudio,
              audioBlob: cached?.audioBlob ? cached.audioBlob : undefined
            };
          })
        );
        return;
      }

      setIsLoading(true);
      const isOfflineMode = localStorage.getItem('offline-mode') === 'true';
      const cachedAyahs = await offlineService.getAyahs(surah.number, selectedReciter);
      
      if (isOfflineMode && cachedAyahs) {
        setAyahs(cachedAyahs);
        loadedSurahKeyRef.current = surahTransKey;
        setIsLoading(false);
        return;
      }

      try {
        // Fetch Authentic Arabic text (Uthmani)
        const resArabic = await fetch(`/api/proxy/alquran/surah/${surah.number}/quran-uthmani`, { signal: controller.signal });
        const dataArabic = await resArabic.json();
        
        // Fetch translation
        const resTrans = await fetch(`/api/proxy/alquran/surah/${surah.number}/${selectedTranslation}`, { signal: controller.signal });
        const dataTrans = await resTrans.json();

        if (dataArabic?.data?.ayahs && Array.isArray(dataArabic.data.ayahs) && dataTrans?.data) {
          const combined = dataArabic.data.ayahs.map((a: any, idx: number) => {
            const ayahAudio = getAyahAudioUrl(selectedReciter, surah.number, a.numberInSurah, a.number);
            const cached = Array.isArray(cachedAyahs) ? cachedAyahs.find(ca => ca && ca.number === a?.number) : undefined;
            return {
              ...a,
              audio: ayahAudio,
              translation: dataTrans.data?.ayahs?.[idx]?.text || "",
              audioBlob: (cached && cached.audioBlob) ? cached.audioBlob : undefined
            };
          });
          setAyahs(combined);
          loadedSurahKeyRef.current = surahTransKey;
        }
      } catch (err: any) {
        if (err.name === 'AbortError' || controller.signal.aborted) {
          return;
        }
        console.error("Failed to fetch surah data", err);
        if (cachedAyahs) {
          setAyahs(cachedAyahs);
          loadedSurahKeyRef.current = surahTransKey;
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    };

    fetchData();
    return () => controller.abort();
  }, [surah.number, selectedReciter, selectedTranslation]);

  const [audioState, setAudioState] = useState<QuranAudioState>(QuranAudioService.getState());

  useEffect(() => {
    const unsub = QuranAudioService.subscribe((s) => {
      setAudioState(s);
      if (s.currentTrack && s.currentTrack.surahNumber === surah.number) {
        setPlayingAyah(s.isPlaying ? s.currentTrack.number : null);
      } else if (!s.isPlaying) {
        setPlayingAyah(null);
      }
    });
    return unsub;
  }, [surah.number]);

  const togglePlay = (ayah: any) => {
    if (audioState.isPlaying && audioState.currentTrack?.number === ayah.number) {
      QuranAudioService.pause();
      setPlayingAyah(null);
    } else if (!audioState.isPlaying && audioState.currentTrack?.number === ayah.number) {
      QuranAudioService.resume();
      setPlayingAyah(ayah.number);
    } else {
      playAyah(ayah);
    }
  };

  const playAyah = async (ayah: any) => {
    if (!ayahs || ayahs.length === 0) return;

    const tracks: QuranTrack[] = ayahs.map(a => ({
      number: a.number,
      numberInSurah: a.numberInSurah,
      surahNumber: surah.number,
      surahName: surah.name,
      surahEnglishName: surah.englishName,
      textArabic: a.text,
      textTranslation: a.translation,
      audioUrl: a.audioBlob ? URL.createObjectURL(a.audioBlob) : getAudioStreamUrl(a.audio)
    }));

    const startIndex = ayahs.findIndex(a => a.number === ayah.number);
    QuranAudioService.setPlaylist(
      tracks,
      surah,
      selectedReciter,
      Math.max(0, startIndex),
      true
    );

    setPlayingAyah(ayah.number);
    handleRead(ayah.number);
  };

  const [isDownloadingAll, setIsDownloadingAll] = useState(false);
  const [downloadProgress, setDownloadProgress] = useState(0);

  const downloadFullSurah = async () => {
    if (isDownloadingAll) return;
    setIsDownloadingAll(true);
    setDownloadProgress(0);

    try {
      const updatedAyahs = [...ayahs];
      for (let i = 0; i < updatedAyahs.length; i++) {
        const ayah = updatedAyahs[i];
        if (ayah.audio && !ayah.audioBlob) {
          try {
            const streamUrl = getAudioStreamUrl(ayah.audio);
            const res = await fetch(streamUrl);
            if (!res.ok) throw new Error("Network response was not ok");
            const blob = await res.blob();
            updatedAyahs[i] = {
              ...ayah,
              audioBlob: blob
            };
          } catch (e) {
            console.warn(`Failed to cache audio for ayah ${ayah.number}, will stream normally`, e);
          }
        }
        setDownloadProgress(Math.round(((i + 1) / updatedAyahs.length) * 100));
      }
      setAyahs(updatedAyahs);
      await offlineService.saveAyahs(surah.number, updatedAyahs, selectedReciter);
      localStorage.setItem('offline-mode', 'true');
      notificationService.notify('Surah Downloaded', `${surah.englishName} is now fully available offline.`, 'system');
    } catch (error) {
      console.error("Download failed", error);
    } finally {
      setIsDownloadingAll(false);
    }
  };

  const downloadSingleAyah = async (ayah: any) => {
    if (downloadingAyah || ayah.audioBlob) return;
    setDownloadingAyah(ayah.number);
    setDownloadingAyahProgress(0);

    try {
      const streamUrl = getAudioStreamUrl(ayah.audio);
      if (!streamUrl) throw new Error("No audio URL found for this verse.");

      const res = await fetch(streamUrl);
      if (!res.ok) throw new Error("Audio download failed");
      
      const contentLength = res.headers.get('content-length');
      const total = contentLength ? parseInt(contentLength, 10) : 0;
      let loaded = 0;

      const reader = res.body?.getReader();
      if (!reader) {
        const blob = await res.blob();
        const updatedAyahs = ayahs.map(a => 
          a.number === ayah.number ? { ...a, audioBlob: blob } : a
        );
        setAyahs(updatedAyahs);
        await offlineService.saveAyahs(surah.number, updatedAyahs, selectedReciter);
        notificationService.notify('Ayah Synchronized', `Ayah ${ayah.numberInSurah} is now available offline.`, 'system');
        return;
      }

      const chunks: Uint8Array[] = [];
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        if (value) {
          chunks.push(value);
          loaded += value.length;
          if (total > 0) {
            setDownloadingAyahProgress(Math.round((loaded / total) * 100));
          }
        }
      }

      const blob = new Blob(chunks, { type: res.headers.get('content-type') || 'audio/mpeg' });
      
      const updatedAyahs = ayahs.map(a => 
        a.number === ayah.number ? { ...a, audioBlob: blob } : a
      );
      
      setAyahs(updatedAyahs);
      await offlineService.saveAyahs(surah.number, updatedAyahs, selectedReciter);
      notificationService.notify('Ayah Synchronized', `Ayah ${ayah.numberInSurah} is now available offline.`, 'system');
      console.log(`Saved Ayah ${ayah.number} offline.`);
    } catch (error) {
      console.error("Failed to download individual ayah", error);
      alert("Offline storage failed for this verse. Please try again.");
    } finally {
      setDownloadingAyah(null);
      setDownloadingAyahProgress(0);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-12 pb-32 animate-pulse">
        {/* Skeleton Header */}
        <div className="py-3 flex items-center justify-between relative z-40">
          <div className="flex items-center gap-6">
            <div className="w-12 h-12 bg-white/5 rounded-2xl" />
            <div className="space-y-2">
              <div className="w-32 h-6 bg-white/5 rounded-lg" />
              <div className="w-24 h-3 bg-white/5 rounded-lg" />
            </div>
          </div>
          <div className="w-24 h-10 bg-white/5 rounded-xl hidden sm:block" />
        </div>

        {/* Skeleton Bismillah */}
        <div className="flex flex-col items-center py-10 md:py-16 gap-6">
          <div className="w-48 h-4 bg-white/5 rounded-full" />
          <div className="w-64 h-12 bg-white/5 rounded-2xl" />
        </div>

        {/* Skeleton Verses */}
        <div className="space-y-24">
          {[1, 2, 3].map((i) => (
            <div key={i} className="space-y-8">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-white/5" />
                <div className="h-[1px] flex-1 bg-white/5" />
                <div className="flex gap-2">
                   {[1,2,3].map(j => <div key={j} className="w-8 h-8 rounded-full bg-white/5" />)}
                </div>
              </div>
              <div className="space-y-4 flex flex-col items-center">
                <div className="w-3/4 h-16 bg-white/5 rounded-2xl" />
                <div className="w-1/2 h-4 bg-white/5 rounded-full mt-8" />
                <div className="w-1/3 h-4 bg-white/5 rounded-full" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-10 pb-32">
      {/* Surah Header (Unboxed, directly over sanctuary canvas) */}
      <div className="py-2 pb-4 flex items-center justify-between relative z-40">
        <div className="flex items-center gap-3 md:gap-5">
          <button onClick={onBack} className="w-10 h-10 md:w-11 md:h-11 rounded-full flex items-center justify-center text-brand-primary hover:bg-white/5 transition-all cursor-pointer">
            <ChevronLeft className="w-5 h-5 md:w-6 md:h-6" />
          </button>
          <div>
            <h2 className="text-lg md:text-2xl font-bold text-white tracking-tight drop-shadow-sm">{surah.englishName}</h2>
            <div className="flex items-center flex-wrap gap-2">
               <span className="text-[11px] sm:text-xs text-brand-primary font-bold uppercase tracking-wider">{surah.revelationType} • {surah.numberOfAyahs} Ayahs</span>
               <span className="text-white/25">·</span>
               <span className="text-[11px] sm:text-xs text-emerald-400 font-bold uppercase tracking-wider tabular-nums">
                 {scrollPercentage}% Read
               </span>
               <span className="text-white/25">·</span>
               <button 
                 onClick={downloadFullSurah}
                 disabled={isDownloadingAll}
                 className={`min-h-[32px] py-1 text-[11px] sm:text-xs font-bold uppercase tracking-wider flex items-center gap-1 transition-colors ${isDownloadingAll ? 'text-brand-primary' : 'text-slate-200 hover:text-brand-primary'}`}
               >
                 {isDownloadingAll ? (
                   <>
                     <Loader2 size={12} className="animate-spin" /> {downloadProgress}%
                   </>
                 ) : (
                   <>
                     <ArrowRight size={12} className="rotate-90" /> Download
                   </>
                 )}
               </button>
               <div className="w-1 h-1 bg-slate-600 rounded-full" />
               <button 
                 onClick={() => setShowReciters(!showReciters)}
                 className="min-h-[32px] py-1 text-[11px] sm:text-xs text-slate-200 hover:text-brand-primary font-bold uppercase tracking-wider flex items-center gap-1 transition-colors"
               >
                 <Volume2 className="w-3.5 h-3.5" /> {RECITERS.find(r => r.id === selectedReciter)?.name.split(' ').pop()}
               </button>
               <div className="w-1 h-1 bg-slate-600 rounded-full" />
               <button 
                 onClick={() => setShowTranslations(!showTranslations)}
                 className="min-h-[32px] py-1 text-[11px] sm:text-xs text-slate-200 hover:text-brand-primary font-bold uppercase tracking-wider flex items-center gap-1 transition-colors"
               >
                 <Languages className="w-3.5 h-3.5" /> {TRANSLATIONS.find(t => t.id === selectedTranslation)?.name}
               </button>
               {localStorage.getItem('offline-mode') === 'true' && (
                 <>
                   <div className="w-1 h-1 bg-slate-600 rounded-full" />
                   <div className="flex items-center gap-1 text-[11px] sm:text-xs text-emerald-500 font-bold uppercase tracking-wider">
                     <WifiOff size={12} /> Offline Sanctuary
                   </div>
                 </>
               )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-6">
          <div className="text-right hidden sm:block">
            <p className="arabic-text text-3xl md:text-4xl font-bold text-brand-primary leading-tight drop-shadow-[0_0_15px_rgba(212,175,55,0.3)]">{surah.name}</p>
          </div>
        </div>

        {/* Global Download Progress Bar */}
        {isDownloadingAll && (
          <div className="absolute bottom-0 left-0 w-full h-[2px] bg-brand-primary/10 overflow-hidden">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${downloadProgress}%` }}
              className="h-full bg-brand-primary shadow-[0_0_10px_rgba(168,85,247,0.5)]"
            />
          </div>
        )}

        {/* Scroll Progress Bar */}
        {!isDownloadingAll && (
          <div className="absolute bottom-0 left-0 w-full h-[2px] bg-white/5 overflow-hidden">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${scrollPercentage}%` }}
              className="h-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]"
              transition={{ ease: "easeOut", duration: 0.1 }}
            />
          </div>
        )}

        {/* Reciter Dropdown */}
        <AnimatePresence>
          {showReciters && (
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.95 }}
              className="absolute top-full mt-4 right-0 w-[calc(100vw-2rem)] max-w-xs sm:w-80 bg-brand-sidebar border border-brand-border rounded-2xl p-2 shadow-2xl z-50"
            >
              <div className="p-3 border-b border-white/5 flex items-center justify-between">
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Select Reciter</p>
                <button onClick={() => setShowReciters(false)}><X size={14} className="text-slate-500 hover:text-white" /></button>
              </div>
              <div className="p-2 border-b border-white/5">
                <div className="flex items-center gap-2 bg-black/40 border border-white/10 rounded-xl px-2.5 py-1.5">
                  <Search size={13} className="text-slate-400 shrink-0" />
                  <input
                    type="text"
                    value={reciterSearch}
                    onChange={(e) => setReciterSearch(e.target.value)}
                    placeholder="Search reciters (e.g. Ibn Bashiir)..."
                    className="w-full bg-transparent text-xs text-white placeholder:text-slate-500 outline-none"
                    autoFocus
                  />
                  {reciterSearch && (
                    <button onClick={() => setReciterSearch('')} className="text-slate-400 hover:text-white">
                      <X size={12} />
                    </button>
                  )}
                </div>
              </div>
              <div className="py-2 max-h-64 overflow-y-auto no-scrollbar space-y-1">
                {RECITERS.filter(r => 
                  !reciterSearch ||
                  r.name.toLowerCase().includes(reciterSearch.toLowerCase()) ||
                  r.sub.toLowerCase().includes(reciterSearch.toLowerCase())
                ).map(r => (
                  <button
                    key={r.id}
                    onClick={() => {
                      onReciterChange(r.id);
                      setShowReciters(false);
                    }}
                    className={`w-full flex items-center justify-between p-3 rounded-xl transition-all cursor-pointer ${selectedReciter === r.id ? 'bg-brand-primary/10 text-brand-primary' : 'hover:bg-white/5 text-slate-400'}`}
                  >
                    <div className="text-left min-w-0">
                      <div className="flex items-center gap-1.5">
                        <p className="text-sm font-bold truncate">{r.name}</p>
                        {r.id === 34 && (
                          <span className="px-1.5 py-0.5 rounded text-[8px] font-black bg-amber-400/20 text-amber-400 border border-amber-400/30 uppercase tracking-wider">New</span>
                        )}
                      </div>
                      <p className="text-[9px] uppercase tracking-tighter opacity-60 truncate">{r.sub}</p>
                    </div>
                    {selectedReciter === r.id && <Check size={16} className="shrink-0" />}
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Translation Dropdown */}
        <AnimatePresence>
          {showTranslations && (
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.95 }}
              className="absolute top-full mt-4 right-0 w-[calc(100vw-2rem)] max-w-xs sm:w-72 bg-brand-sidebar border border-brand-border rounded-2xl p-2 shadow-2xl z-50"
            >
              <div className="p-4 border-b border-white/5 flex items-center justify-between">
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Select Translation</p>
                <button onClick={() => setShowTranslations(false)}><X size={14} className="text-slate-500" /></button>
              </div>
              <div className="py-2 max-h-80 overflow-y-auto no-scrollbar">
                {TRANSLATIONS.map(t => (
                  <button
                    key={t.id}
                    onClick={() => {
                      setSelectedTranslation(t.id);
                      setShowTranslations(false);
                    }}
                    className={`w-full flex items-center justify-between p-3 rounded-xl transition-all ${selectedTranslation === t.id ? 'bg-brand-primary/10 text-brand-primary' : 'hover:bg-white/5 text-slate-400'}`}
                  >
                    <div className="text-left">
                      <p className="text-sm font-bold">{t.name}</p>
                      <p className="text-[9px] uppercase tracking-tighter opacity-60">Language: {t.lang.toUpperCase()}</p>
                    </div>
                    {selectedTranslation === t.id && <Check size={16} />}
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Bismillah */}
      {surah.number !== 1 && surah.number !== 9 && (
        <div className="flex flex-col items-center py-10 md:py-16 gap-3 md:gap-4">
          <div className="text-brand-primary/40 text-base md:text-xl font-serif italic mb-2 tracking-widest text-center">Bismillahir Rahmanir Raheem</div>
          <p className="arabic-text text-4xl md:text-5xl text-brand-primary/90 tracking-wide drop-shadow-[0_0_20px_rgba(212,175,55,0.2)] text-center px-4">
            بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
          </p>
        </div>
      )}

      {/* Verses */}
      <div className="divide-y divide-white/[0.07]">
        {ayahs.map((ayah) => (
          <motion.div 
            key={ayah.number}
            id={`ayah-${ayah.number}`}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-100px' }}
            className="group relative py-8 sm:py-10 px-1 sm:px-2 transition-colors duration-500"
          >
            {/* Verse Number & Actions */}
            <div className="flex items-center gap-3 md:gap-4 mb-6 md:mb-8 relative z-10">
               <div className={`w-8 h-8 md:w-10 md:h-10 border rounded-full flex items-center justify-center text-[10px] md:text-xs font-bold font-mono tabular-nums transition-colors ${playingAyah === ayah.number ? 'bg-brand-primary border-brand-primary text-brand-depth' : 'border-brand-primary/30 text-brand-primary'}`}>
                  {ayah.numberInSurah}
               </div>
               <div className="h-[1px] flex-1 bg-gradient-to-r from-brand-primary/20 to-transparent" />
               <div className="flex items-center gap-1 md:gap-3">
                  <button 
                    onClick={() => togglePlay(ayah)}
                    className={`p-2 transition-all relative ${playingAyah === ayah.number ? 'text-brand-primary scale-110' : 'text-slate-500 hover:text-brand-primary'}`}
                  >
                    {isAudioLoading === ayah.number ? (
                      <div className="relative">
                        <Loader2 size={16} className="animate-spin text-brand-primary" />
                        <span className="absolute -top-4 -right-4 text-[7px] font-black">{bufferingProgress}%</span>
                      </div>
                    ) : playingAyah === ayah.number ? (
                      <Pause size={16} fill="currentColor" />
                    ) : (
                      <Play size={16} fill="currentColor" />
                    )}
                  </button>
                  <button 
                    onClick={() => downloadSingleAyah(ayah)}
                    disabled={!!ayah.audioBlob || downloadingAyah === ayah.number}
                    className={`p-2 transition-all relative ${ayah.audioBlob ? 'text-emerald-500' : downloadingAyah === ayah.number ? 'text-brand-primary' : 'text-slate-500 hover:text-brand-primary'}`}
                    title={ayah.audioBlob ? "Saved Offline" : "Download Verse"}
                  >
                    {downloadingAyah === ayah.number ? (
                       <div className="relative flex items-center justify-center w-5 h-5">
                          <svg className="absolute inset-0 w-full h-full -rotate-90">
                            <circle
                              cx="10"
                              cy="10"
                              r="8"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                              className="opacity-20"
                            />
                            <motion.circle
                              cx="10"
                              cy="10"
                              r="8"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeDasharray="50.24"
                              initial={{ strokeDashoffset: 50.24 }}
                              animate={{ strokeDashoffset: 50.24 - (50.24 * downloadingAyahProgress) / 100 }}
                              strokeLinecap="round"
                            />
                          </svg>
                          <span className="text-[6px] font-black">{downloadingAyahProgress}%</span>
                       </div>
                    ) : ayah.audioBlob ? (
                       <Check size={16} />
                    ) : (
                       <Download size={16} />
                    )}
                  </button>
                  <button 
                    onClick={() => onToggleBookmark(ayah)}
                    className={`p-2 transition-colors ${isBookmarked(ayah.number) ? 'text-brand-primary' : 'text-slate-500 hover:text-brand-primary'}`}
                    title={isBookmarked(ayah.number) ? "Bookmarked (Permanent)" : "Bookmark Verse"}
                  >
                    <Bookmark size={16} fill={isBookmarked(ayah.number) ? "currentColor" : "none"} />
                  </button>
                  <button 
                    onClick={() => handleToggleReadLater(ayah)}
                    className={`p-2 transition-colors ${isAyahInReadLater(ayah) ? 'text-amber-400' : 'text-slate-500 hover:text-amber-400'}`}
                    title={isAyahInReadLater(ayah) ? "Saved in Read Later Queue (Offline)" : "Add to Read Later Queue"}
                  >
                    <Clock size={16} className={isAyahInReadLater(ayah) ? "fill-amber-400/20" : ""} />
                  </button>
                  <button 
                    onClick={() => setShareAyah({ ...ayah, surahName: surah.englishName })}
                    className="text-slate-500 hover:text-brand-primary p-2 transition-colors hidden xs:block"
                    title="Share Verse"
                  >
                    <Share2 size={16} />
                  </button>
                  <button 
                    onClick={() => setShowTafsir(showTafsir === ayah.number ? null : ayah.number)}
                    className={`p-2 transition-colors ${showTafsir === ayah.number ? 'text-brand-primary bg-brand-primary/10 rounded-full' : 'text-slate-500 hover:text-brand-primary'}`}
                  >
                    <Info size={16} />
                  </button>
               </div>
            </div>

            {/* Arabic Text Display */}
            <div 
              className="mb-8 md:mb-10 text-center cursor-pointer select-none"
              onClick={() => handleRead(ayah.number)}
            >
              <p className={`arabic-text text-3xl sm:text-4xl md:text-6xl leading-[2] md:leading-[1.8] drop-shadow-[0_0_15px_rgba(212,175,55,0.15)] group-hover:drop-shadow-[0_0_20px_rgba(212,175,55,0.25)] transition-all px-2 ${readAyahs.has(ayah.number) ? 'text-brand-primary' : 'text-white hover:text-brand-primary/80'}`}>
                {ayah.text}
              </p>
            </div>

            {/* Translation Display */}
            <div className="max-w-3xl mx-auto text-center px-4">
              <p className="text-lg md:text-2xl font-light text-slate-300 italic tracking-tight leading-relaxed">
                "{ayah.translation || "Loading translation..."}"
              </p>
            </div>

            {/* Tafsir Editorial Extract */}
            {showTafsir === ayah.number && (
              <motion.div 
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-8 border-t border-brand-primary/20 pt-6 relative"
              >
                <h4 className="text-[10px] uppercase font-bold text-brand-primary tracking-[0.2em] mb-3">Deep Insight • Tafsir Extract</h4>
                <p className="text-slate-300 leading-relaxed text-sm md:text-base font-medium">
                  This realization highlights the depth of the sacred message. In this context, it serves as a divine reassurance for the heart, emphasizing clarity and guidance.
                </p>
                <button className="mt-4 text-brand-primary text-xs font-bold uppercase tracking-widest hover:underline">Read Complete Tafsir →</button>
              </motion.div>
            )}
          </motion.div>
        ))}
      </div>

      <AnimatePresence>
        {shareAyah && (
          <VerseShareModal 
            ayah={shareAyah} 
            onClose={() => setShareAyah(null)} 
          />
        )}
      </AnimatePresence>

      {/* Compact Sleek Audio Player Bar (Unobstructive) */}
      {(() => {
        const isPlayingThisSurah = audioState.currentTrack?.surahNumber === surah.number;
        const activeReciterObj = RECITERS.find(r => r.id === selectedReciter) || RECITERS[0];
        const activeReciterShort = activeReciterObj.name.split(' ').slice(-1)[0];
        const progressPct = isPlayingThisSurah ? Math.max(0, Math.min(100, (audioState.progress || 0) * 100)) : 0;
        const trackLabel = isPlayingThisSurah && audioState.currentTrack
          ? `Ayah ${audioState.currentTrack.numberInSurah}`
          : audioState.currentTrack
            ? `S${audioState.currentTrack.surahNumber}:A${audioState.currentTrack.numberInSurah}`
            : `Ayah 1`;

        if (isPlayerMinimized) {
          return (
            <div className="fixed bottom-[72px] lg:bottom-3 right-3 sm:right-5 z-50">
              <div className="flex items-center gap-1.5 bg-brand-depth/95 border border-brand-primary/35 rounded-full pl-2 pr-1.5 py-1 shadow-xl backdrop-blur-xl">
                <button
                  type="button"
                  onClick={() => {
                    if (isPlayingThisSurah && audioState.currentTrack) {
                      QuranAudioService.togglePlay();
                    } else {
                      const toPlay = playingAyah ? ayahs.find(a => a.number === playingAyah) : ayahs[0];
                      if (toPlay) playAyah(toPlay);
                    }
                  }}
                  className="w-7 h-7 bg-brand-primary text-brand-depth rounded-full flex items-center justify-center cursor-pointer shrink-0"
                  title={audioState.isPlaying && isPlayingThisSurah ? 'Pause' : 'Play'}
                >
                  {audioState.isLoading && isPlayingThisSurah ? (
                    <Loader2 size={13} className="animate-spin" />
                  ) : (audioState.isPlaying && isPlayingThisSurah) ? (
                    <Pause fill="currentColor" size={13} />
                  ) : (
                    <Play fill="currentColor" size={13} className="ml-0.5" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setIsPlayerMinimized(false)}
                  className="flex items-center gap-1.5 px-1.5 py-0.5 text-[11px] font-bold text-white cursor-pointer"
                  title="Expand player"
                >
                  <span className="tabular-nums">{trackLabel}</span>
                  <span className="text-slate-400">·</span>
                  <span className="text-brand-primary max-w-[72px] truncate">{activeReciterShort}</span>
                  <ChevronUp size={13} className="text-slate-400" />
                </button>
              </div>
            </div>
          );
        }

        return (
          <div className="fixed bottom-[72px] lg:bottom-3 left-1/2 -translate-x-1/2 z-50 w-[92%] max-w-md">
            <motion.div
              initial={{ y: 40, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              className="bg-brand-depth/95 border border-white/15 rounded-2xl shadow-2xl backdrop-blur-2xl overflow-hidden"
            >
              {/* Crisp 2px Interactive Progress Bar */}
              <div
                onClick={(e) => {
                  if (!isPlayingThisSurah) return;
                  const rect = e.currentTarget.getBoundingClientRect();
                  const frac = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
                  QuranAudioService.seekProgress(frac);
                }}
                className="relative h-1.5 w-full bg-white/10 cursor-pointer"
                title="Click to seek"
              >
                <div
                  className="h-full bg-gradient-to-r from-amber-400 to-brand-primary transition-[width] duration-200"
                  style={{ width: `${progressPct}%` }}
                />
              </div>

              {/* Single Compact Row */}
              <div className="px-3 py-1.5 flex items-center justify-between gap-2">
                {/* Status + Active Reciter Selector Trigger */}
                <button
                  type="button"
                  onClick={() => {
                    setShowReciters(!showReciters);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="min-w-0 flex items-center gap-2 text-left hover:bg-white/5 rounded-lg px-1.5 py-1 transition-colors cursor-pointer"
                  title="Change Reciter"
                >
                  <Volume2 size={14} className={`shrink-0 ${audioState.isPlaying && isPlayingThisSurah ? 'text-brand-primary' : 'text-slate-400'}`} />
                  <div className="min-w-0 leading-tight">
                    <p className="text-[11px] font-bold text-white truncate tabular-nums">
                      {trackLabel}
                    </p>
                    <p className="text-[10px] text-brand-primary/90 font-semibold truncate max-w-[100px] sm:max-w-[130px]">
                      {activeReciterObj.name}
                    </p>
                  </div>
                </button>

                {/* Compact Playback Controls */}
                <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => QuranAudioService.playPrevious()}
                    className="p-1.5 text-slate-400 hover:text-white transition-colors cursor-pointer"
                    title="Previous Ayah"
                  >
                    <SkipBack size={15} fill="currentColor" />
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      if (audioState.currentTrack && isPlayingThisSurah) {
                        QuranAudioService.togglePlay();
                      } else {
                        const toPlay = playingAyah ? ayahs.find(a => a.number === playingAyah) : ayahs[0];
                        if (toPlay) playAyah(toPlay);
                      }
                    }}
                    className="w-8 h-8 bg-brand-primary text-brand-depth rounded-full flex items-center justify-center hover:scale-105 active:scale-95 transition-transform shadow-md shadow-brand-primary/25 cursor-pointer"
                    title={audioState.isPlaying && isPlayingThisSurah ? 'Pause' : 'Play'}
                  >
                    {audioState.isLoading && isPlayingThisSurah ? (
                      <Loader2 size={15} className="animate-spin" />
                    ) : (audioState.isPlaying && isPlayingThisSurah) ? (
                      <Pause fill="currentColor" size={15} />
                    ) : (
                      <Play fill="currentColor" size={15} className="ml-0.5" />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => QuranAudioService.playNext()}
                    className="p-1.5 text-slate-400 hover:text-white transition-colors cursor-pointer"
                    title="Next Ayah"
                  >
                    <SkipForward size={15} fill="currentColor" />
                  </button>
                </div>

                {/* Compact Utility Actions */}
                <div className="flex items-center gap-0.5 shrink-0 border-l border-white/10 pl-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      const next = !autoPlay;
                      setAutoPlay(next);
                      QuranAudioService.setAutoPlayNext(next);
                    }}
                    className={`p-1.5 rounded-lg transition-colors cursor-pointer ${autoPlay ? 'bg-brand-primary/20 text-brand-primary' : 'text-slate-500 hover:text-white'}`}
                    title={autoPlay ? 'Continuous Auto-Play: On' : 'Continuous Auto-Play: Off'}
                  >
                    <Repeat size={14} />
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      const targetId = (isPlayingThisSurah && audioState.currentTrack?.number) || playingAyah || ayahs[0]?.number;
                      if (targetId) {
                        document.getElementById(`ayah-${targetId}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                      }
                    }}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-brand-primary hover:bg-white/5 transition-colors cursor-pointer"
                    title="Scroll to Active Ayah"
                  >
                    <Crosshair size={14} />
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsPlayerMinimized(true)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
                    title="Minimize Player"
                  >
                    <ChevronDown size={14} />
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        );
      })()}
    </div>
  );
}
