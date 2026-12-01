import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  X,
  ChevronDown,
  ChevronUp,
  Volume2,
  Check,
  Search,
  Crown
} from 'lucide-react';
import { QuranAudioService, QuranAudioState } from '../services/quranAudioService';
import { SURAH_LIST, RECITERS } from '../constants';
import { useNavigate } from 'react-router-dom';

interface GlobalQuranPlayerBarProps {
  currentViewingSurahNumber?: number | null;
  isInSurahView?: boolean;
  selectedReciter?: number;
  onReciterChange?: (id: number) => void;
  isPremium?: boolean;
  onShowPremium?: () => void;
}

export default function GlobalQuranPlayerBar({
  isInSurahView = false,
  selectedReciter,
  onReciterChange,
  isPremium = true,
  onShowPremium
}: GlobalQuranPlayerBarProps) {
  const [audioState, setAudioState] = useState<QuranAudioState>(QuranAudioService.getState());
  const [hoverProgress, setHoverProgress] = useState<number | null>(null);
  const [isMinimized, setIsMinimized] = useState(false);
  const [showReciterPicker, setShowReciterPicker] = useState(false);
  const [reciterSearch, setReciterSearch] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const unsubscribe = QuranAudioService.subscribe((state) => {
      setAudioState(state);
    });
    return unsubscribe;
  }, []);

  // If no track is loaded, or user is inside SurahDetail (which renders its own compact bar), hide this bar
  if (!audioState.currentTrack || isInSurahView) {
    return null;
  }

  const { currentTrack, isPlaying, isLoading, playbackRate, progress, currentTime, duration } = audioState;
  const surahInfo = SURAH_LIST.find(s => s.number === currentTrack.surahNumber);
  const effectiveReciterId = selectedReciter ?? audioState.reciterId ?? 7;
  const activeReciterObj = RECITERS.find(r => r.id === effectiveReciterId);
  const reciterName = activeReciterObj?.name || audioState.reciterName || 'Mishary Rashid Alafasy';
  const reciterShortName = reciterName.split(' ').slice(-1)[0];
  const progressPercent = Math.max(0, Math.min(100, (progress || 0) * 100));

  const formatTime = (secs: number) => {
    if (!secs || isNaN(secs)) return '0:00';
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const fraction = Math.max(0, Math.min(1, clickX / rect.width));
    QuranAudioService.seekProgress(fraction);
  };

  const cycleSpeed = () => {
    const speeds = [1.0, 1.25, 1.5, 0.75];
    const curIdx = speeds.indexOf(playbackRate);
    const nextSpeed = speeds[(curIdx + 1) % speeds.length];
    QuranAudioService.setPlaybackRate(nextSpeed);
  };

  const handleStopAndClose = (e: React.MouseEvent) => {
    e.stopPropagation();
    setShowReciterPicker(false);
    QuranAudioService.stop();
  };

  const handleSelectReciter = (id: number) => {
    if (id > 2 && !isPremium && onShowPremium) {
      setShowReciterPicker(false);
      onShowPremium();
      return;
    }
    if (onReciterChange) {
      onReciterChange(id);
    } else {
      QuranAudioService.setReciter(id, true);
    }
    setShowReciterPicker(false);
    setReciterSearch('');
  };

  const filteredReciters = RECITERS.filter(
    r =>
      !reciterSearch ||
      r.name.toLowerCase().includes(reciterSearch.toLowerCase()) ||
      r.sub.toLowerCase().includes(reciterSearch.toLowerCase())
  );

  if (isMinimized) {
    return (
      <div className="fixed z-50 right-3 sm:right-5 bottom-[72px] lg:bottom-3 pointer-events-auto">
        <div className="flex items-center gap-1.5 bg-[#090d16]/95 border border-brand-primary/35 rounded-full pl-1.5 pr-2 py-1 shadow-xl backdrop-blur-xl text-white">
          <button
            type="button"
            onClick={() => QuranAudioService.togglePlay()}
            className="w-7 h-7 rounded-full bg-gradient-to-br from-brand-primary to-amber-500 text-brand-depth flex items-center justify-center shrink-0 cursor-pointer"
            title={isPlaying ? 'Pause' : 'Play'}
          >
            {isPlaying ? <Pause size={13} fill="currentColor" /> : <Play size={13} fill="currentColor" className="ml-0.5" />}
          </button>
          <button
            type="button"
            onClick={() => setIsMinimized(false)}
            className="flex items-center gap-1.5 px-1 text-[11px] font-bold cursor-pointer"
            title="Expand Quran Player"
          >
            <span className="tabular-nums text-white">
              {currentTrack.surahNumber}:{currentTrack.numberInSurah}
            </span>
            <span className="text-slate-500">·</span>
            <span className="text-brand-primary max-w-[68px] truncate">{reciterShortName}</span>
            <ChevronUp size={13} className="text-slate-400" />
          </button>
          <button
            type="button"
            onClick={handleStopAndClose}
            className="p-0.5 text-slate-400 hover:text-rose-400 cursor-pointer"
            title="Stop and Close"
          >
            <X size={13} />
          </button>
        </div>
      </div>
    );
  }

  return (
    <AnimatePresence>
      <motion.div
        initial={{ y: 50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 50, opacity: 0 }}
        transition={{ type: 'spring', stiffness: 360, damping: 32 }}
        className="fixed z-50 left-3 right-3 sm:left-auto sm:right-5 sm:w-[340px] bottom-[72px] lg:bottom-3 pointer-events-auto"
      >
        {/* Compact Upward Reciter Switcher Popover */}
        <AnimatePresence>
          {showReciterPicker && (
            <motion.div
              initial={{ opacity: 0, y: 8, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.97 }}
              className="mb-2 rounded-2xl bg-[#0b1322]/98 border border-white/15 shadow-2xl backdrop-blur-2xl overflow-hidden"
            >
              <div className="px-3 py-2 border-b border-white/10 flex items-center justify-between gap-2">
                <span className="text-[10px] font-black uppercase tracking-widest text-brand-primary">
                  Switch Reciter
                </span>
                <button
                  type="button"
                  onClick={() => setShowReciterPicker(false)}
                  className="text-slate-400 hover:text-white cursor-pointer"
                >
                  <X size={13} />
                </button>
              </div>
              <div className="p-2 border-b border-white/5">
                <div className="flex items-center gap-2 bg-black/40 border border-white/10 rounded-lg px-2 py-1">
                  <Search size={12} className="text-slate-400 shrink-0" />
                  <input
                    type="text"
                    value={reciterSearch}
                    onChange={(e) => setReciterSearch(e.target.value)}
                    placeholder="Search reciter..."
                    className="w-full bg-transparent text-[11px] text-white placeholder:text-slate-500 outline-none"
                    autoFocus
                  />
                </div>
              </div>
              <div className="max-h-48 overflow-y-auto no-scrollbar p-1.5 space-y-0.5">
                {filteredReciters.map((r) => {
                  const locked = r.id > 2 && !isPremium;
                  const active = effectiveReciterId === r.id;
                  return (
                    <button
                      type="button"
                      key={r.id}
                      onClick={() => handleSelectReciter(r.id)}
                      className={`w-full flex items-center justify-between px-2.5 py-2 rounded-xl text-left transition-colors cursor-pointer ${
                        active
                          ? 'bg-brand-primary/20 text-brand-primary'
                          : 'hover:bg-white/5 text-slate-300'
                      } ${locked ? 'opacity-60' : ''}`}
                    >
                      <div className="min-w-0 pr-2">
                        <p className="text-[11px] font-bold truncate flex items-center gap-1">
                          {r.name}
                          {locked && <Crown size={11} className="text-amber-400 shrink-0" />}
                        </p>
                      </div>
                      {active && <Check size={13} className="shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="relative rounded-2xl bg-[#090d16]/95 border border-brand-primary/30 backdrop-blur-2xl shadow-2xl overflow-hidden text-white">
          {/* Thin Interactive Progress Scrub Bar */}
          <div
            onClick={handleSeek}
            onMouseMove={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              setHoverProgress(Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width)));
            }}
            onMouseLeave={() => setHoverProgress(null)}
            className="group relative h-1.5 w-full bg-white/10 cursor-pointer select-none"
            title={
              hoverProgress !== null && duration
                ? `Seek to ${formatTime(hoverProgress * duration)}`
                : 'Click to seek'
            }
          >
            {hoverProgress !== null && (
              <div
                className="absolute left-0 top-0 bottom-0 bg-white/20 pointer-events-none"
                style={{ width: `${hoverProgress * 100}%` }}
              />
            )}
            <div
              className="relative h-full bg-gradient-to-r from-amber-400 via-brand-primary to-emerald-400 transition-[width] duration-200"
              style={{ width: `${progressPercent}%` }}
            />
            {isLoading && (
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/25 to-transparent animate-pulse pointer-events-none" />
            )}
          </div>

          {/* Compact Single-Row Content */}
          <div className="px-2.5 py-1.5 flex items-center gap-2">
            {/* Clickable Surah:Ayah Badge -> Open Surah */}
            <button
              type="button"
              onClick={() => {
                if (surahInfo) {
                  navigate('/resources', { state: { activeRes: 'quran', selectedSurah: surahInfo } });
                }
              }}
              className="w-9 h-9 rounded-xl bg-brand-primary/15 border border-brand-primary/35 flex flex-col items-center justify-center shrink-0 hover:bg-brand-primary/25 transition-colors cursor-pointer"
              title="Open Surah"
            >
              <span className="text-[10px] font-black text-brand-primary leading-none tabular-nums">
                {currentTrack.surahNumber}:{currentTrack.numberInSurah}
              </span>
              <span className="text-[8px] text-slate-400 font-mono leading-none mt-0.5 tabular-nums">
                {formatTime(currentTime)}
              </span>
            </button>

            {/* Surah Name + Switchable Reciter */}
            <div className="flex-1 min-w-0 leading-tight">
              <button
                type="button"
                onClick={() => {
                  if (surahInfo) {
                    navigate('/resources', { state: { activeRes: 'quran', selectedSurah: surahInfo } });
                  }
                }}
                className="block w-full text-left text-[11px] font-black text-white truncate hover:text-brand-primary transition-colors cursor-pointer"
              >
                {surahInfo?.englishName || currentTrack.surahEnglishName || `Surah ${currentTrack.surahNumber}`}
              </button>
              <button
                type="button"
                onClick={() => setShowReciterPicker(prev => !prev)}
                className="flex items-center gap-1 text-[10px] text-brand-primary/90 hover:text-brand-primary font-semibold truncate max-w-full cursor-pointer mt-0.5"
                title="Switch Reciter"
              >
                <Volume2 size={10} className="shrink-0" />
                <span className="truncate">{reciterName}</span>
              </button>
            </div>

            {/* Compact Transport Controls */}
            <div className="flex items-center gap-0.5 shrink-0">
              <button
                type="button"
                onClick={() => QuranAudioService.playPrevious()}
                className="p-1 text-slate-400 hover:text-white transition-colors cursor-pointer"
                title="Previous Verse"
              >
                <SkipBack size={14} />
              </button>

              <button
                type="button"
                onClick={() => QuranAudioService.togglePlay()}
                className="w-8 h-8 rounded-full bg-gradient-to-br from-brand-primary to-amber-500 text-brand-depth flex items-center justify-center shadow-md shadow-brand-primary/25 hover:scale-105 active:scale-95 transition-transform cursor-pointer"
                title={isPlaying ? 'Pause' : 'Play'}
              >
                {isPlaying ? <Pause size={14} fill="currentColor" /> : <Play size={14} fill="currentColor" className="ml-0.5" />}
              </button>

              <button
                type="button"
                onClick={() => QuranAudioService.playNext()}
                className="p-1 text-slate-400 hover:text-white transition-colors cursor-pointer"
                title="Next Verse"
              >
                <SkipForward size={14} />
              </button>

              <button
                type="button"
                onClick={cycleSpeed}
                className="px-1 py-0.5 rounded bg-white/5 hover:bg-white/10 text-[9px] font-mono text-slate-300 border border-white/10 transition-colors cursor-pointer ml-0.5 tabular-nums"
                title="Playback Speed"
              >
                {playbackRate}x
              </button>

              <button
                type="button"
                onClick={() => setIsMinimized(true)}
                className="p-1 text-slate-400 hover:text-white transition-colors cursor-pointer"
                title="Minimize"
              >
                <ChevronDown size={14} />
              </button>

              <button
                type="button"
                onClick={handleStopAndClose}
                className="p-1 text-slate-400 hover:text-rose-400 transition-colors cursor-pointer"
                title="Stop and Close"
              >
                <X size={14} />
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
