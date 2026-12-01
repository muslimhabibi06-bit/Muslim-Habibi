import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, 
  Volume2, 
  Pause, 
  Play, 
  FastForward, 
  Rewind, 
  RotateCcw, 
  BookOpen, 
  Heart, 
  Sliders, 
  CheckCircle2, 
  ListOrdered,
  Share2,
  ExternalLink,
  VolumeX,
  Music2,
  Radio,
  Clock,
  Sparkle,
  Check,
  Search,
  X,
  Filter
} from 'lucide-react';
import { ALL_NAMES_OF_ALLAH, NameOfAllah } from '../data/namesOfAllahData';
import { NAMES_OF_ALLAH_AUDIO_MAP, getNameOfAllahAudioUrl } from '../data/namesOfAllahAudio';
import { YoutubeNamesService, YoutubeNamesState, YOUTUBE_NAMES_VIDEO_ID } from '../services/youtubeNamesService';
import { VoiceService } from '../services/voiceService';
import { NativeAudioBridge } from '../services/nativeAudioService';

export default function NamesOfAllahView({ searchQuery = '' }: { searchQuery: string }) {
  const [searchTerm, setSearchTerm] = useState(searchQuery);
  const [activeFilter, setActiveFilter] = useState<'all' | 'learned' | 'unlearned' | 'part1' | 'part2' | 'part3'>('all');

  useEffect(() => {
    if (searchQuery) {
      setSearchTerm(searchQuery);
    }
  }, [searchQuery]);

  const [ytState, setYtState] = useState<YoutubeNamesState>(YoutubeNamesService.getState());
  const [speed, setSpeed] = useState<number>(1.0);
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [playingSingleId, setPlayingSingleId] = useState<number | null>(null);
  const cardRefs = useRef<Record<number, HTMLDivElement | null>>({});
  const singleAudioRef = useRef<HTMLAudioElement | null>(null);

  const [learnedMap, setLearnedMap] = useState<Record<number, boolean>>(() => {
    try {
      return JSON.parse(localStorage.getItem('sanctuary_learned_names') || '{}');
    } catch {
      return {};
    }
  });

  // Subscribe to YouTube Continuous 99 Names Recitation
  useEffect(() => {
    const unsub = YoutubeNamesService.subscribe((state) => {
      setYtState(state);
      // Auto-scroll to active card when continuous recitation is playing
      if (state.isPlaying && cardRefs.current[state.activeNameId]) {
        cardRefs.current[state.activeNameId]?.scrollIntoView({
          behavior: 'smooth',
          block: 'center'
        });
      }
    });

    return () => {
      unsub();
      if (singleAudioRef.current) {
        singleAudioRef.current.pause();
        singleAudioRef.current = null;
      }
      NativeAudioBridge.stopUrlNative();
      VoiceService.stop();
    };
  }, []);

  const toggleLearned = (id: number) => {
    setLearnedMap(prev => {
      const next = { ...prev, [id]: !prev[id] };
      localStorage.setItem('sanctuary_learned_names', JSON.stringify(next));
      return next;
    });
  };

  /**
   * Play single individual name using the authentic dedicated voice (previous voice)
   */
  const handlePlaySingleName = (n: NameOfAllah, e?: React.MouseEvent) => {
    e?.stopPropagation();

    // 1. If currently playing this single name, stop it
    if (playingSingleId === n.id) {
      if (singleAudioRef.current) {
        singleAudioRef.current.pause();
        singleAudioRef.current = null;
      }
      NativeAudioBridge.stopUrlNative();
      VoiceService.stop();
      setPlayingSingleId(null);
      return;
    }

    // 2. Pause global 99 Names audio if running so single name audio is crystal clear
    if (ytState.isPlaying) {
      YoutubeNamesService.pause();
    }

    // 3. Stop any existing single audio instance
    if (singleAudioRef.current) {
      singleAudioRef.current.pause();
      singleAudioRef.current = null;
    }
    NativeAudioBridge.stopUrlNative();
    VoiceService.stop();

    setPlayingSingleId(n.id);

    const speakFallback = () => {
      VoiceService.speakArabic(
        n.arabic || n.transliteration,
        `allah-name-${n.id}`,
        () => setPlayingSingleId(null)
      );
    };

    const primaryUrl = NAMES_OF_ALLAH_AUDIO_MAP[n.id] || getNameOfAllahAudioUrl(n.id);
    const backupUrl = getNameOfAllahAudioUrl(n.id);

    const tryNativeThenTts = () => {
      if (NativeAudioBridge.isAndroidNative()) {
        const started = NativeAudioBridge.playUrlNative(primaryUrl, {
          volume: 1.0,
          onEnd: () => setPlayingSingleId(null),
          onError: speakFallback,
        });
        if (started) return;
      }
      speakFallback();
    };

    const audio = new Audio(primaryUrl);
    audio.setAttribute('playsinline', 'true');
    audio.preload = 'auto';
    singleAudioRef.current = audio;

    audio.onended = () => {
      setPlayingSingleId(null);
    };

    audio.onerror = () => {
      const backupAudio = new Audio(backupUrl);
      backupAudio.setAttribute('playsinline', 'true');
      singleAudioRef.current = backupAudio;

      backupAudio.onended = () => setPlayingSingleId(null);
      backupAudio.onerror = tryNativeThenTts;

      backupAudio.play().catch(tryNativeThenTts);
    };

    audio.play().catch(() => {
      tryNativeThenTts();
    });
  };

  /**
   * Toggle Global 99 Names Recitation Audio (continuous playback with card synchronizer)
   */
  const handleToggleGlobalPlay = () => {
    // Stop any single audio note
    if (singleAudioRef.current) {
      singleAudioRef.current.pause();
      singleAudioRef.current = null;
    }
    setPlayingSingleId(null);

    YoutubeNamesService.togglePlay();
  };

  const handleSpeedChange = (newSpeed: number) => {
    setSpeed(newSpeed);
    YoutubeNamesService.setSpeed(newSpeed);
  };

  const handleCopyName = (n: NameOfAllah, e?: React.MouseEvent) => {
    e?.stopPropagation();
    navigator.clipboard.writeText(`${n.id}. ${n.arabic} - ${n.transliteration} (${n.english}): ${n.meaning}`);
    setCopiedId(n.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const query = searchTerm.toLowerCase().trim();
  const filteredNames = ALL_NAMES_OF_ALLAH.filter(n => {
    // 1. Check Search Term
    const matchesSearch = !query || (
      n.transliteration.toLowerCase().includes(query) ||
      n.english.toLowerCase().includes(query) ||
      n.meaning.toLowerCase().includes(query) ||
      n.arabic.includes(searchTerm.trim()) ||
      n.id.toString() === query
    );
    if (!matchesSearch) return false;

    // 2. Check Active Category Filter
    if (activeFilter === 'learned') return !!learnedMap[n.id];
    if (activeFilter === 'unlearned') return !learnedMap[n.id];
    if (activeFilter === 'part1') return n.id >= 1 && n.id <= 33;
    if (activeFilter === 'part2') return n.id >= 34 && n.id <= 66;
    if (activeFilter === 'part3') return n.id >= 67 && n.id <= 99;
    return true;
  });

  const learnedCount = Object.values(learnedMap).filter(Boolean).length;
  const progressPercent = Math.round((learnedCount / 99) * 100);

  const currentActiveName = ALL_NAMES_OF_ALLAH.find(n => n.id === ytState.activeNameId) || ALL_NAMES_OF_ALLAH[0];

  const formatSecs = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300 pb-28">
      
      {/* Header & Memorization Progress Container */}
      <div className="p-6 sm:p-7 rounded-3xl bg-gradient-to-br from-brand-sidebar/85 via-[#081c28]/80 to-brand-depth/95 border border-white/10 shadow-2xl">
        <div className="flex flex-col md:flex-row items-start md:items-end justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="flex items-center gap-2 text-brand-primary text-xs font-black uppercase tracking-[0.25em]">
              <Sparkles size={14} />
              <span>Divine Attributes · Asmā' Allāh al-Ḥusnā (أسماء الله الحسنى)</span>
            </div>
            <h2 className="text-3xl md:text-5xl font-black text-white italic tracking-tight">
              The 99 Names of Allah
            </h2>
            <p className="text-xs md:text-sm text-slate-300 font-light leading-relaxed">
              "To Allah belong the Most Beautiful Names, so call on Him by them." (Surah Al-A'raf 7:180). Press any name to hear its individual pronunciation, or tap <strong>Play 99 Names Audio</strong> for continuous synchronized recitation.
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-4 text-[11px]">
              <a 
                href={`https://www.youtube.com/watch?v=${YOUTUBE_NAMES_VIDEO_ID}`}
                target="_blank" 
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-red-400 hover:text-red-300 font-black uppercase tracking-wider transition-all"
              >
                <Music2 size={12} />
                <span>Original Recitation Audio</span>
                <ExternalLink size={10} />
              </a>
              <span className="text-white/20">·</span>
              <span className="inline-flex items-center gap-1.5 text-amber-300 font-bold tabular-nums">
                <Radio size={12} />
                <span>Speed Sync Active: {speed}x</span>
              </span>
            </div>
          </div>

          {/* Progress Strip */}
          <div className="min-w-[240px] space-y-2 border-l border-white/10 md:pl-6">
            <div className="flex items-center justify-between text-xs tabular-nums">
              <span className="font-bold text-slate-400">Names Learned</span>
              <span className="font-mono font-black text-brand-primary text-sm">{learnedCount} / 99</span>
            </div>
            <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
              <motion.div 
                className="h-full bg-gradient-to-r from-brand-primary to-emerald-400 rounded-full"
                animate={{ width: `${progressPercent}%` }}
                transition={{ duration: 0.4 }}
              />
            </div>
            <p className="text-[10px] text-slate-400 font-mono text-right tabular-nums">
              {progressPercent}% Memorized
            </p>
          </div>
        </div>
      </div>

      {/* CONTINUOUS 99 NAMES AUDIO CONSOLE */}
      <div className="p-5 sm:p-6 rounded-3xl bg-gradient-to-br from-brand-sidebar/80 via-[#0a1b27]/75 to-brand-depth/90 border border-white/10 shadow-xl space-y-5">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
              ytState.isPlaying
                ? 'bg-amber-400/20 text-amber-300'
                : 'bg-white/5 text-slate-400'
            }`}>
              <Volume2 size={22} />
            </div>

            <div className="space-y-0.5">
              <div className="flex items-center gap-2.5 flex-wrap">
                <span className="text-xs font-black text-white uppercase tracking-wider">
                  Continuous 99 Names Recitation Track
                </span>
                {ytState.isPlaying && (
                  <span className="text-[10px] font-black uppercase tracking-wider text-emerald-400 tabular-nums">
                    · Live Syncing ({speed}x)
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-300 tabular-nums">
                Current Position: <strong className="text-amber-300 font-bold font-mono">#{currentActiveName.id} {currentActiveName.transliteration}</strong> ({currentActiveName.arabic}) · <span className="text-slate-400">{currentActiveName.english}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-stretch sm:self-auto justify-end">
            <select
              value={ytState.activeNameId}
              onChange={(e) => {
                const id = parseInt(e.target.value, 10);
                YoutubeNamesService.seekToName(id);
                if (cardRefs.current[id]) {
                  cardRefs.current[id]?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }
              }}
              aria-label="Select a Name of Allah to jump to"
              className="bg-transparent border-b border-white/20 text-slate-200 text-xs px-2 py-2 font-bold focus:outline-none focus:border-brand-primary"
            >
              {ALL_NAMES_OF_ALLAH.map((n) => (
                <option key={n.id} value={n.id} className="bg-slate-900 text-white">
                  #{n.id} {n.transliteration} - {n.arabic}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Real-time Timeline Progress Bar */}
        <div className="space-y-1.5">
          <div 
            className="relative w-full h-2.5 bg-white/10 rounded-full overflow-hidden cursor-pointer group"
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const clickPct = (e.clientX - rect.left) / rect.width;
              const targetTime = clickPct * (ytState.duration || 240);
              YoutubeNamesService.seekToTime(targetTime);
            }}
          >
            <div 
              className="h-full bg-gradient-to-r from-amber-400 via-emerald-400 to-brand-primary transition-all duration-150"
              style={{ width: `${((ytState.currentTime || 0) / (ytState.duration || 240)) * 100}%` }}
            />
          </div>

          <div className="flex items-center justify-between text-[10px] font-mono text-slate-400 tabular-nums">
            <span>{formatSecs(ytState.currentTime)}</span>
            <span className="text-amber-300 font-bold uppercase tracking-wider">
              Name {ytState.activeNameId} of 99 Active
            </span>
            <span>{formatSecs(ytState.duration || 240)}</span>
          </div>
        </div>

        {/* Master Player Controls */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => YoutubeNamesService.skipSeconds(-10)}
              className="min-h-[40px] px-3 py-2 text-slate-300 hover:text-white text-xs font-bold transition-all active:scale-95 cursor-pointer"
              title="Rewind 10 Seconds"
            >
              -10s
            </button>

            <button
              onClick={() => {
                YoutubeNamesService.prevName();
                const prev = Math.max(1, ytState.activeNameId - 1);
                cardRefs.current[prev]?.scrollIntoView({ behavior: 'smooth', block: 'center' });
              }}
              className="min-h-[40px] p-2.5 text-slate-300 hover:text-white transition-all active:scale-95 cursor-pointer"
              title="Previous Name"
            >
              <Rewind size={16} />
            </button>

            <button
              onClick={handleToggleGlobalPlay}
              className={`min-h-[44px] px-6 py-2.5 rounded-2xl font-black text-xs uppercase tracking-wider flex items-center gap-2 transition-all active:scale-95 cursor-pointer ${
                ytState.isPlaying
                  ? 'bg-amber-400 hover:bg-amber-500 text-black'
                  : 'bg-brand-primary hover:brightness-110 text-brand-depth'
              }`}
            >
              {ytState.isPlaying ? (
                <>
                  <Pause size={15} className="fill-current" />
                  <span>Pause 99 Names Audio</span>
                </>
              ) : (
                <>
                  <Play size={15} className="fill-current" />
                  <span>Play 99 Names Audio</span>
                </>
              )}
            </button>

            <button
              onClick={() => {
                YoutubeNamesService.nextName();
                const next = Math.min(99, ytState.activeNameId + 1);
                cardRefs.current[next]?.scrollIntoView({ behavior: 'smooth', block: 'center' });
              }}
              className="min-h-[40px] p-2.5 text-slate-300 hover:text-white transition-all active:scale-95 cursor-pointer"
              title="Next Name"
            >
              <FastForward size={16} />
            </button>

            <button
              onClick={() => YoutubeNamesService.skipSeconds(10)}
              className="min-h-[40px] px-3 py-2 text-slate-300 hover:text-white text-xs font-bold transition-all active:scale-95 cursor-pointer"
              title="Forward 10 Seconds"
            >
              +10s
            </button>

            {ytState.isPlaying && (
              <button
                onClick={() => YoutubeNamesService.stop()}
                className="min-h-[40px] px-3 py-2 text-red-400 hover:text-red-300 text-xs font-bold transition-all cursor-pointer"
              >
                Stop
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 flex items-center gap-1">
              <Sliders size={12} className="text-amber-400" />
              Speed:
            </span>
            <div className="flex items-center gap-1">
              {[0.75, 1.0, 1.25, 1.5, 2.0].map((s) => (
                <button
                  key={s}
                  onClick={() => handleSpeedChange(s)}
                  className={`px-2 py-1 text-[11px] font-mono font-bold border-b-2 transition-all cursor-pointer tabular-nums ${
                    speed === s
                      ? 'border-amber-400 text-amber-300'
                      : 'border-transparent text-slate-400 hover:text-white'
                  }`}
                  title={`Change playback & sync speed to ${s}x`}
                >
                  {s}x
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* BORDERLESS SEARCH BAR & UNDERLINE FILTERS */}
      <div className="space-y-4">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 border-b border-white/10 pb-3">
          <div className="relative flex-1">
            <div className="absolute inset-y-0 left-0 pl-1 flex items-center pointer-events-none text-slate-400">
              <Search size={18} className="text-amber-400" />
            </div>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by Name (e.g. Ar-Rahman, The Merciful), Arabic (الرحمن), or #ID (e.g. 1)..."
              className="w-full bg-transparent py-2.5 pl-8 pr-10 text-xs sm:text-sm text-white placeholder:text-slate-500 outline-none"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="absolute inset-y-0 right-0 pr-2 flex items-center text-slate-400 hover:text-white transition-colors cursor-pointer"
                title="Clear search"
              >
                <X size={16} />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 self-end md:self-auto shrink-0 tabular-nums">
            <span className="text-xs text-slate-400 font-bold">
              Showing <strong className="text-amber-300 font-mono">{filteredNames.length}</strong> of 99 Names
            </span>
          </div>
        </div>

        {/* Underline Filter Tabs */}
        <div className="flex items-center gap-5 overflow-x-auto border-b border-white/10 no-scrollbar text-xs">
          {[
            { id: 'all', label: 'All 99 Names' },
            { id: 'learned', label: `Memorized (${learnedCount})` },
            { id: 'unlearned', label: `To Learn (${99 - learnedCount})` },
            { id: 'part1', label: 'Part 1 (1–33)' },
            { id: 'part2', label: 'Part 2 (34–66)' },
            { id: 'part3', label: 'Part 3 (67–99)' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveFilter(tab.id as any)}
              className={`py-2.5 font-bold whitespace-nowrap transition-all cursor-pointer border-b-2 min-h-[40px] ${
                activeFilter === tab.id
                  ? 'border-amber-400 text-amber-300 font-black'
                  : 'border-transparent text-slate-400 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* 99 NAMES OPEN HAIRLINE GRID */}
      {filteredNames.length === 0 ? (
        <div className="py-16 text-center space-y-4 border-t border-white/10">
          <Search size={28} className="mx-auto text-amber-400 opacity-80" />
          <div>
            <h3 className="text-base font-black text-white">No Divine Names match "{searchTerm}"</h3>
            <p className="text-xs text-slate-400 max-w-sm mx-auto mt-1">
              Try searching by transliteration (e.g. Al-Malik), Arabic (الملك), English meaning (The King), or number (#3).
            </p>
          </div>
          <button
            onClick={() => {
              setSearchTerm('');
              setActiveFilter('all');
            }}
            className="px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-black font-black text-xs uppercase tracking-wider transition-all cursor-pointer"
          >
            Reset Search & Filters
          </button>
        </div>
      ) : (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredNames.map((n) => {
          const isLearned = !!learnedMap[n.id];
          const isCurrentActiveInGlobal = ytState.activeNameId === n.id;
          const isGlobalPlayingThis = isCurrentActiveInGlobal && ytState.isPlaying;
          const isSinglePlayingThis = playingSingleId === n.id;

          return (
            <div
              key={n.id}
              ref={(el) => { cardRefs.current[n.id] = el; }}
              onClick={(e) => handlePlaySingleName(n, e)}
              className={`p-5 rounded-2xl border transition-all duration-300 flex flex-col justify-between group cursor-pointer shadow-lg ${
                isGlobalPlayingThis
                  ? 'border-amber-400 bg-gradient-to-br from-amber-500/15 via-brand-sidebar/90 to-brand-depth/95 shadow-amber-500/15'
                  : isSinglePlayingThis
                  ? 'border-emerald-400 bg-gradient-to-br from-emerald-500/15 via-brand-sidebar/90 to-brand-depth/95 shadow-emerald-500/15'
                  : isCurrentActiveInGlobal
                  ? 'border-amber-400/50 bg-brand-sidebar/80'
                  : isLearned
                  ? 'border-emerald-500/35 bg-gradient-to-br from-emerald-950/35 via-brand-sidebar/75 to-brand-depth/90'
                  : 'border-white/10 bg-gradient-to-br from-brand-sidebar/75 via-[#071a26]/70 to-brand-depth/90 hover:border-brand-primary/40'
              }`}
            >
              {/* Top Row: Number, Active Indicator, Actions */}
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 tabular-nums">
                  <span className={`font-mono font-black text-sm ${
                    isGlobalPlayingThis
                      ? 'text-amber-300'
                      : isSinglePlayingThis
                      ? 'text-emerald-300'
                      : 'text-slate-400'
                  }`}>
                    #{n.id}
                  </span>

                  {isGlobalPlayingThis && (
                    <span className="text-amber-300 text-[10px] font-black uppercase tracking-wider">
                      · Reciting ({speed}x)
                    </span>
                  )}

                  {isSinglePlayingThis && (
                    <span className="text-emerald-300 text-[10px] font-black uppercase tracking-wider">
                      · Speaking Voice
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                  <button
                    onClick={(e) => handleCopyName(n, e)}
                    className="p-2 text-slate-400 hover:text-white transition-colors cursor-pointer"
                    title="Copy Name"
                  >
                    {copiedId === n.id ? <Check size={14} className="text-emerald-400" /> : <Share2 size={14} />}
                  </button>

                  <button
                    onClick={() => toggleLearned(n.id)}
                    className={`p-2 transition-colors cursor-pointer ${
                      isLearned
                        ? 'text-emerald-400'
                        : 'text-slate-400 hover:text-white'
                    }`}
                    title={isLearned ? 'Mark as Not Learned' : 'Mark as Learned'}
                  >
                    <CheckCircle2 size={15} />
                  </button>
                </div>
              </div>

              {/* Center: Arabic Calligraphy */}
              <div className="py-5 text-center space-y-2">
                <p className={`arabic-text text-4xl sm:text-5xl font-arabic font-bold transition-all ${
                  isGlobalPlayingThis
                    ? 'text-amber-300'
                    : isSinglePlayingThis
                    ? 'text-emerald-300'
                    : 'text-white group-hover:text-amber-200'
                }`}>
                  {n.arabic}
                </p>

                <div className="space-y-1">
                  <h3 className="text-lg font-black text-white tracking-tight group-hover:text-brand-primary transition-colors">
                    {n.transliteration}
                  </h3>
                  <p className="text-xs font-bold text-amber-400/90 uppercase tracking-wider">
                    {n.english}
                  </p>
                </div>
              </div>

              {/* Bottom: Meaning & Play Button */}
              <div className="space-y-3 pt-2">
                <p className="text-xs text-slate-300 font-normal leading-relaxed line-clamp-2">
                  {n.meaning}
                </p>

                <div className="flex items-center justify-between gap-2 pt-1">
                  <span className="text-[10px] text-slate-400 font-mono">
                    {isLearned ? 'Learned ✓' : 'Tap to hear voice'}
                  </span>

                  <button
                    onClick={(e) => handlePlaySingleName(n, e)}
                    className={`py-1.5 text-xs font-black uppercase tracking-wider flex items-center gap-1.5 transition-colors cursor-pointer ${
                      isSinglePlayingThis
                        ? 'text-emerald-300'
                        : isGlobalPlayingThis
                        ? 'text-amber-300'
                        : 'text-slate-300 group-hover:text-amber-300'
                    }`}
                    title={`Listen to voice for ${n.transliteration}`}
                  >
                    {isSinglePlayingThis ? (
                      <>
                        <Pause size={12} className="fill-current" />
                        <span>Speaking</span>
                      </>
                    ) : isGlobalPlayingThis ? (
                      <>
                        <Volume2 size={12} />
                        <span>Reciting</span>
                      </>
                    ) : (
                      <>
                        <Play size={12} className="fill-current" />
                        <span>Play Voice</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
      )}
    </div>
  );
}
