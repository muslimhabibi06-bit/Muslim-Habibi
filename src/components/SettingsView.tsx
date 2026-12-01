import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Moon, Sun, Globe, Bell, Shield, Info, Database, LogOut, ArrowRight, ChevronRight, Sparkles, MessageSquare, RefreshCw, CheckCircle2, AlertCircle, Zap, Waves, Tent, Trash2, WifiOff, Compass, Heart, Flame, Palette, Sliders, Type, BookOpen, Volume2, VolumeX, CloudRain, Wind, Radio, Play, Pause, Music, Mic } from 'lucide-react';
import { LANGUAGES } from '../constants.ts';
import { notificationService } from '../services/notificationService';
import { offlineService, SyncProgress } from '../services/offlineService';
import { CURATED_THEMES, ThemeService, FONT_STYLE_PRESETS, ARABIC_FONT_OPTIONS, FONT_SIZE_OPTIONS } from '../services/themeService';
import { DuaAudioService, DUA_RECITERS, DUA_AMBIENT_SOUNDS, DuaReciter, DuaAmbientSound } from '../services/duaAudioService';
import { VoiceService } from '../services/voiceService';
import { NativeAudioBridge } from '../services/nativeAudioService';
import { motion, AnimatePresence } from 'motion/react';

interface SettingsViewProps {
  theme: string;
  setTheme: (val: string) => void;
  darkMode: boolean;
  setDarkMode: (val: boolean) => void;
  onLogout: () => void;
  language: string;
  setLanguage: (val: string) => void;
}

export default function SettingsView({ theme, setTheme, darkMode, setDarkMode, onLogout, language, setLanguage }: SettingsViewProps) {
  const navigate = useNavigate();

  // Typography & Font Style State
  const [fontStyle, setFontStyle] = useState<string>(() => {
    return ThemeService.getActiveFontStyle();
  });
  const [arabicFont, setArabicFont] = useState<string>(() => {
    return ThemeService.getActiveArabicFont();
  });
  const [fontSize, setFontSize] = useState<'compact' | 'standard' | 'comfort' | 'grand'>(() => {
    return ThemeService.getActiveFontSize();
  });

  const handleFontStyleChange = (id: string) => {
    setFontStyle(id);
    ThemeService.applyFontStyle(id);
  };

  const handleArabicFontChange = (id: string) => {
    setArabicFont(id);
    ThemeService.applyArabicFont(id);
  };

  const handleFontSizeChange = (size: 'compact' | 'standard' | 'comfort' | 'grand') => {
    setFontSize(size);
    ThemeService.applyFontSize(size);
  };

  // Sacred Supplications (Dua) Audio Preferences
  const [duaReciter, setDuaReciter] = useState<string>(() => DuaAudioService.getPreferences().reciterId);
  const [duaAmbient, setDuaAmbient] = useState<string>(() => DuaAudioService.getPreferences().ambientSoundId);
  const [duaAmbientVol, setDuaAmbientVol] = useState<number>(() => DuaAudioService.getPreferences().ambientVolume);
  const [duaAmbientEnabled, setDuaAmbientEnabled] = useState<boolean>(() => DuaAudioService.getPreferences().isAmbientEnabled);
  const [isPlayingDuaPreview, setIsPlayingDuaPreview] = useState<boolean>(false);
  const previewAudioRef = useRef<HTMLAudioElement | null>(null);

  const handleSelectDuaReciter = (reciterId: string) => {
    setDuaReciter(reciterId);
    DuaAudioService.setReciter(reciterId);
    if (isPlayingDuaPreview) {
      stopDuaPreview();
    }
  };

  const handleSelectDuaAmbient = (ambientId: string) => {
    setDuaAmbient(ambientId);
    DuaAudioService.setAmbientSound(ambientId);
    if (isPlayingDuaPreview) {
      DuaAudioService.playAmbient(ambientId, duaAmbientVol);
    }
  };

  const handleDuaAmbientVolChange = (vol: number) => {
    setDuaAmbientVol(vol);
    DuaAudioService.setAmbientVolume(vol);
  };

  const handleToggleDuaAmbientEnabled = () => {
    const next = !duaAmbientEnabled;
    setDuaAmbientEnabled(next);
    DuaAudioService.setAmbientEnabled(next);
    if (!next && isPlayingDuaPreview) {
      DuaAudioService.stopAmbient();
    } else if (next && isPlayingDuaPreview) {
      DuaAudioService.playAmbient(duaAmbient, duaAmbientVol);
    }
  };

  const toggleDuaPreview = () => {
    if (isPlayingDuaPreview) {
      stopDuaPreview();
      return;
    }

    setIsPlayingDuaPreview(true);
    const activeRec = DUA_RECITERS.find(r => r.id === duaReciter) || DUA_RECITERS[0];
    
    // Play selected ambient sound if enabled
    if (duaAmbientEnabled && duaAmbient !== 'none') {
      DuaAudioService.playAmbient(duaAmbient, duaAmbientVol);
    }

    // Play reciter sample or TTS with native Android fallback
    const arabicPreview = 'اللَّهُمَّ إِنِّي أَسْأَلُكَ الْهُدَى وَالتُّقَى وَالْعَفَافَ وَالْغِنَى';
    const speakTtsFallback = () => {
      VoiceService.speakArabic(arabicPreview, 'settings-dua-preview', () => {
        setIsPlayingDuaPreview(false);
        DuaAudioService.stopAmbient();
      });
    };

    if (activeRec.sampleAudio) {
      if (previewAudioRef.current) {
        previewAudioRef.current.pause();
      }
      NativeAudioBridge.stopUrlNative();
      const audio = new Audio(activeRec.sampleAudio);
      audio.setAttribute('playsinline', 'true');
      audio.volume = 0.95;
      previewAudioRef.current = audio;
      audio.onended = () => {
        setIsPlayingDuaPreview(false);
        DuaAudioService.stopAmbient();
      };
      const tryNativeOrTts = () => {
        if (NativeAudioBridge.isAndroidNative() && activeRec.sampleAudio) {
          const started = NativeAudioBridge.playUrlNative(activeRec.sampleAudio, {
            volume: 0.95,
            onEnd: () => {
              setIsPlayingDuaPreview(false);
              DuaAudioService.stopAmbient();
            },
            onError: speakTtsFallback,
          });
          if (started) return;
        }
        speakTtsFallback();
      };
      audio.onerror = tryNativeOrTts;
      audio.play().catch(tryNativeOrTts);
    } else {
      speakTtsFallback();
    }
  };

  const stopDuaPreview = () => {
    setIsPlayingDuaPreview(false);
    if (previewAudioRef.current) {
      previewAudioRef.current.pause();
      previewAudioRef.current = null;
    }
    NativeAudioBridge.stopUrlNative();
    VoiceService.stop();
    DuaAudioService.stopAmbient();
  };

  useEffect(() => {
    return () => {
      stopDuaPreview();
    };
  }, []);

  // Force Ramadan Mode State & Toggle
  const [forceRamadan, setForceRamadan] = useState(() => {
    return localStorage.getItem('force-ramadan-mode') === 'true';
  });

  useEffect(() => {
    const handleRamadanUpdate = () => {
      setForceRamadan(localStorage.getItem('force-ramadan-mode') === 'true');
    };
    window.addEventListener('ramadan_mode_updated', handleRamadanUpdate);
    return () => window.removeEventListener('ramadan_mode_updated', handleRamadanUpdate);
  }, []);

  const toggleForceRamadan = () => {
    const newValue = !forceRamadan;
    setForceRamadan(newValue);
    localStorage.setItem('force-ramadan-mode', String(newValue));
    window.dispatchEvent(new CustomEvent('ramadan_mode_updated'));
  };

  // Offline Mode Setting
  const [offlineMode, setOfflineMode] = useState(() => {
    return localStorage.getItem('offline-mode') === 'true';
  });

  const [syncProgress, setSyncProgress] = useState<SyncProgress | null>(null);
  const [cacheSize, setCacheSize] = useState<string | null>(null);
  const [lastSyncTime, setLastSyncTime] = useState<string | null>(() => {
    return localStorage.getItem('last-sync-time');
  });

  useEffect(() => {
    if (offlineMode) {
      offlineService.getCacheSize().then(setCacheSize);
    } else {
      setCacheSize(null);
    }
  }, [offlineMode]);

  const startSync = async () => {
    await offlineService.syncFullQuran(async (progress) => {
      setSyncProgress(progress);
      
      // Update cache size display every 10 suras during sync
      if (progress.current % 10 === 0 || progress.status === 'completed') {
        const size = await offlineService.getCacheSize();
        setCacheSize(size);
      }

      if (progress.status === 'completed') {
        const now = new Date().toLocaleString();
        localStorage.setItem('last-sync-time', now);
        setLastSyncTime(now);
        setOfflineMode(true);
        setTimeout(() => setSyncProgress(null), 3000);
      }
    });
  };

  const toggleOfflineMode = async () => {
    if (!offlineMode) {
      if (confirm('Enable Offline Sanctuary? This will download the entire Quran text and basic audio references (~50MB) for disconnected access.')) {
        startSync();
      }
    } else {
      if (confirm('Disable Offline Mode and clear cache?')) {
        await offlineService.clearCache();
        setOfflineMode(false);
        setCacheSize(null);
        localStorage.removeItem('last-sync-time');
        setLastSyncTime(null);
      }
    }
  };

  const clearCacheManual = async () => {
    if (confirm('Are you sure you want to clear the Quran data cache? You will need to re-download for offline access.')) {
      await offlineService.clearCache();
      const size = await offlineService.getCacheSize();
      setCacheSize(size);
      localStorage.removeItem('last-sync-time');
      setLastSyncTime(null);
      if (offlineMode) setOfflineMode(false);
    }
  };

  // Prayer Notifications & Reminders
  const [reminders, setReminders] = useState(() => {
    const saved = localStorage.getItem('prayer-reminders');
    if (saved) {
      return JSON.parse(saved);
    }
    return {
      Fajr: true, Dhuhr: true, Asr: true, Maghrib: true, Isha: true, Adhan: true, Global: true
    };
  });

  const [downloadedSuras, setDownloadedSuras] = useState<Record<string, any>>({});
  const [surahList, setSurahList] = useState<any[]>([]);
  const [isOfflineManagerExpanded, setIsOfflineManagerExpanded] = useState(false);

  useEffect(() => {
    const loadOfflineData = async () => {
      const meta = await offlineService.getAllDownloadedSurahs();
      setDownloadedSuras(meta);
      const list = await offlineService.getSurahs();
      if (list) setSurahList(list);
    };
    loadOfflineData();
  }, [offlineMode, syncProgress]);

  const removeSura = async (metaKey: string) => {
    const [num, reciter] = metaKey.split('_');
    if (confirm(`Remove Sura ${num} from your offline cache?`)) {
      await offlineService.removeDownloadedSurah(parseInt(num), reciter === 'default' ? undefined : parseInt(reciter));
      const meta = await offlineService.getAllDownloadedSurahs();
      setDownloadedSuras(meta);
      const size = await offlineService.getCacheSize();
      setCacheSize(size);
    }
  };

  const [isRemindersExpanded, setIsRemindersExpanded] = useState(false);

  // Tahajjud & White Days Settings State
  const [tahajjudSettings, setTahajjudSettings] = useState(() => {
    const saved = localStorage.getItem('tahajjud-reminder-settings');
    return saved ? JSON.parse(saved) : { enabled: true, offset: 'last_third' };
  });

  const [whiteDaysSettings, setWhiteDaysSettings] = useState(() => {
    const saved = localStorage.getItem('whitedays-reminder-settings');
    return saved ? JSON.parse(saved) : { enabled: true, eveningBefore: true, suhoorMorning: true };
  });

  const toggleTahajjudSetting = (enabled: boolean) => {
    const updated = { ...tahajjudSettings, enabled };
    setTahajjudSettings(updated);
    localStorage.setItem('tahajjud-reminder-settings', JSON.stringify(updated));
    window.dispatchEvent(new CustomEvent('prayer_times_updated'));
  };

  const setTahajjudOffsetSetting = (offset: string) => {
    const updated = { ...tahajjudSettings, offset };
    setTahajjudSettings(updated);
    localStorage.setItem('tahajjud-reminder-settings', JSON.stringify(updated));
    window.dispatchEvent(new CustomEvent('prayer_times_updated'));
  };

  const toggleWhiteDaysSetting = (enabled: boolean) => {
    const updated = { ...whiteDaysSettings, enabled };
    setWhiteDaysSettings(updated);
    localStorage.setItem('whitedays-reminder-settings', JSON.stringify(updated));
    window.dispatchEvent(new CustomEvent('prayer_times_updated'));
  };

  useEffect(() => {
    localStorage.setItem('prayer-reminders', JSON.stringify(reminders));
    window.dispatchEvent(new CustomEvent('prayer_times_updated'));
  }, [reminders]);

  const toggleGlobalReminders = async () => {
    const newVal = !reminders.Global;
    
    if (newVal) {
      const granted = await notificationService.requestPermission();
      if (!granted) {
        alert('Please enable notifications in your browser settings to receive alerts.');
        return;
      }
      
      notificationService.notify(
        'Notifications Active',
        'You will now receive alerts for prayers and community updates.',
        'system'
      );
    }

    setReminders(prev => ({ ...prev, Global: newVal }));
  };

  const toggleIndividualReminder = (key: string) => {
    setReminders(prev => ({ ...prev, [key]: !prev[key] }));
  };

  useEffect(() => {
    localStorage.setItem('offline-mode', offlineMode.toString());
    window.dispatchEvent(new Event('offline_mode_toggled'));
  }, [offlineMode]);

  const [communityNotifs, setCommunityNotifs] = useState(() => {
    return localStorage.getItem('community-notifs') !== 'false';
  });

  const toggleCommunity = (val: boolean) => {
    setCommunityNotifs(val);
    localStorage.setItem('community-notifs', val.toString());
  };

  return (
    <div className="max-w-2xl mx-auto space-y-12 pb-20">
      <header>
        <h2 className="text-4xl font-bold text-white tracking-tight">App Settings</h2>
        <p className="text-brand-primary font-medium tracking-wide">Personalize your digital sanctuary</p>
      </header>

      {/* Quick Stats Row */}
      <div className="grid grid-cols-2 divide-x divide-white/10 border-y border-white/10 py-4">
        <div className="pr-4 space-y-1">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Active Alerts</p>
          <div className="flex items-center gap-2">
            <Bell size={16} className="text-brand-primary" />
            <span className="text-2xl font-black text-white tabular-nums">{Object.values(reminders).filter(Boolean).length}</span>
          </div>
        </div>
        <button
          onClick={() => {
            notificationService.notify('Test Signal', 'Testing notification sound and vibration...', 'system');
          }}
          className="pl-6 space-y-1 text-left group cursor-pointer"
        >
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Test Audio</p>
          <div className="flex items-center gap-2 text-brand-primary group-hover:translate-x-1 transition-transform">
            <Zap size={16} />
            <span className="text-xs font-black uppercase tracking-widest italic">Signal Sound</span>
          </div>
        </button>
      </div>

      {/* Appearance & Theme Previewer Section */}
      <section className="space-y-6 pb-8 border-b border-white/10">
        <div className="flex items-center justify-between">
          <h3 className="text-[11px] font-bold uppercase tracking-[0.25em] text-brand-primary/80 flex items-center gap-2.5">
            <Moon size={14} /> Global Appearance & Spiritual Atmosphere
          </h3>
          <button
            type="button"
            onClick={() => navigate('/settings/theme')}
            className="text-xs font-bold text-brand-primary hover:text-white flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <span>Advanced Studio</span>
            <ChevronRight size={14} />
          </button>
        </div>

        {/* Open Spiritual Studio Launch Strip */}
        <div
          onClick={() => navigate('/settings/theme')}
          className="py-4 border-y border-white/10 cursor-pointer group flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-full bg-brand-primary text-black flex items-center justify-center shrink-0">
              <Palette size={19} />
            </div>
            <div className="space-y-0.5">
              <h4 className="text-base font-black text-white group-hover:text-brand-primary transition-colors">
                Customize Sanctuary Theme Colors
              </h4>
              <p className="text-xs text-slate-400 max-w-lg leading-relaxed">
                Tailor primary brand colors, midnight depth tones, ambient glow, and match colors to your mood.
              </p>
            </div>
          </div>

          <button
            type="button"
            className="px-4 py-2.5 bg-brand-primary text-black font-black text-xs uppercase tracking-wider rounded-xl flex items-center justify-center gap-2 shrink-0 cursor-pointer min-h-[40px]"
          >
            <Sliders size={14} />
            <span>Customize Colors</span>
            <ArrowRight size={14} />
          </button>
        </div>

        <div className="space-y-6">
          {/* Theme Selector with Swatches */}
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <p className="text-[10px] font-black text-brand-primary uppercase tracking-[0.25em]">Sanctuary Essence</p>
                <h4 className="text-lg font-black text-white">Quick Color Palette Swatches</h4>
              </div>
              <button
                onClick={() => navigate('/settings/theme')}
                className="text-[11px] font-mono text-brand-primary hover:underline w-fit flex items-center gap-1 cursor-pointer"
              >
                <Sliders size={11} /> Full Theme Customizer
              </button>
            </div>

            {/* Interactive Color Swatches Grid (Circular Medallions, no outer boxes) */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-2">
              {CURATED_THEMES.slice(0, 8).map((t) => {
                const isSelected = theme === t.id;
                return (
                  <button
                    key={t.id}
                    onClick={() => {
                      setTheme(t.id);
                      ThemeService.applyTheme(t.id);
                    }}
                    className={`py-2 flex flex-col items-center text-center gap-2 group cursor-pointer transition-opacity ${
                      isSelected ? 'opacity-100' : 'opacity-80 hover:opacity-100'
                    }`}
                  >
                    <div
                      className={`w-12 h-12 rounded-full flex items-center justify-center text-black transition-transform group-hover:scale-110 relative ${
                        isSelected ? 'ring-2 ring-white ring-offset-2 ring-offset-transparent' : ''
                      }`}
                      style={{ backgroundColor: t.colors.primary }}
                    >
                      <Sparkles size={18} />
                      {isSelected && (
                        <div className="absolute -top-1 -right-1 w-4 h-4 bg-white text-black rounded-full flex items-center justify-center">
                          <CheckCircle2 size={12} />
                        </div>
                      )}
                    </div>
                    <div>
                      <p className="font-black text-white text-xs whitespace-nowrap">{t.name}</p>
                      <p className="text-[10px] text-brand-primary font-bold uppercase tracking-wider">{t.mood}</p>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Live Theme Canvas Preview Strip */}
            <div className="py-4 border-y border-white/10 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-black uppercase tracking-[0.2em] text-brand-primary flex items-center gap-1.5">
                  <Sparkles size={12} /> Live Theme Canvas Preview
                </span>
                <span className="text-[11px] font-mono text-slate-400 capitalize">
                  Active: <span className="text-white font-bold">{theme}</span>
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-white/10">
                <div className="py-2 sm:pr-6 space-y-0.5">
                  <div className="flex items-center justify-between text-brand-primary text-[10px] font-black uppercase">
                    <span>Next Prayer: Maghrib</span>
                    <Sun size={12} />
                  </div>
                  <p className="text-lg font-black text-white font-mono tabular-nums">06:42 PM</p>
                  <p className="text-[10px] text-slate-400">Time remaining: 42 mins</p>
                </div>

                <div className="py-2 sm:pl-6 space-y-0.5">
                  <div className="flex items-center justify-between text-amber-400 text-[10px] font-black uppercase">
                    <span>Daily Hasanat</span>
                    <Sparkles size={12} />
                  </div>
                  <p className="text-lg font-black text-amber-300 font-mono tabular-nums">+1,250 Barakah</p>
                  <p className="text-[10px] text-slate-400">Level 4 · Seeker of Light</p>
                </div>
              </div>
            </div>
          </div>

          <div className="py-3 border-b border-white/10 flex items-center justify-between">
            <div className="flex items-center gap-3.5">
              <Globe size={20} className="text-brand-primary" />
              <div>
                <p className="font-bold text-slate-200">Primary Translation</p>
                <p className="text-xs text-slate-400">Language for meaning and context</p>
              </div>
            </div>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="bg-transparent border-b border-white/20 text-xs font-bold uppercase tracking-widest py-2 px-2 outline-none text-brand-primary focus:border-brand-primary cursor-pointer"
            >
              {LANGUAGES.map(lang => (
                <option key={lang.code} value={lang.code} className="bg-slate-900 text-white">{lang.name}</option>
              ))}
            </select>
          </div>

          <div className="py-3 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <Moon size={20} className="text-amber-400" />
              <div>
                <p className="font-bold text-slate-200">Simulate Ramadan Mode</p>
                <p className="text-xs text-slate-400">Enable fasting dashboard, countdowns, and tracking instantly</p>
              </div>
            </div>
            <button
              onClick={toggleForceRamadan}
              className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all cursor-pointer min-h-[38px] ${
                forceRamadan ? 'bg-amber-500 text-brand-depth' : 'border border-white/15 text-slate-300 hover:text-white'
              }`}
            >
              {forceRamadan ? 'Active' : 'Disabled'}
            </button>
          </div>
        </div>
      </section>

      {/* Typography & Font Aesthetics Section */}
      <section className="space-y-6 pb-8 border-b border-white/10">
        <div className="flex items-center justify-between">
          <h3 className="text-[11px] font-bold uppercase tracking-[0.25em] text-brand-primary/80 flex items-center gap-2.5">
            <Type size={14} /> Typography & Script Aesthetics
          </h3>
          <span className="text-[11px] font-mono text-slate-400">
            Active: <span className="text-brand-primary font-bold">{FONT_STYLE_PRESETS.find(f => f.id === fontStyle)?.name || 'Modern Sanctum'}</span>
          </span>
        </div>

        <div className="space-y-8">
          
          {/* Section 1: English & Global App Font Styles */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-1.5 h-5 bg-brand-primary rounded-full" />
              <div>
                <h4 className="text-base font-black text-white">App-Wide Font Style</h4>
                <p className="text-xs text-slate-400">Choose the typographic persona for headings, body text, and menus</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {FONT_STYLE_PRESETS.map((preset) => {
                const isSelected = fontStyle === preset.id;
                return (
                  <button
                    key={preset.id}
                    onClick={() => handleFontStyleChange(preset.id)}
                    className={`py-4 px-2 border-b text-left transition-all relative group cursor-pointer ${
                      isSelected
                        ? 'border-brand-primary'
                        : 'border-white/10 hover:border-white/30'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div>
                        <span className="text-xs font-black text-white block">{preset.name}</span>
                        <span className="text-[9px] text-brand-primary font-bold uppercase tracking-wider">{preset.tag}</span>
                      </div>
                      <div className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${
                        isSelected ? 'bg-brand-primary text-black font-bold' : 'border border-white/20'
                      }`}>
                        {isSelected && <CheckCircle2 size={13} />}
                      </div>
                    </div>

                    <p className="text-[11px] text-slate-300 leading-relaxed mb-2.5">
                      {preset.description}
                    </p>

                    {/* Interactive Font Preview Snippet */}
                    <div className="pt-2 border-t border-white/10 space-y-1">
                      <p className="text-xs font-semibold text-slate-200" style={{ fontFamily: preset.fontSans }}>
                        "{preset.sampleEn}"
                      </p>
                      <p className="text-sm text-brand-primary text-right font-arabic leading-relaxed" style={{ fontFamily: preset.fontArabic }}>
                        {preset.sampleAr}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <hr className="border-white/5" />

          {/* Section 2: Quran & Hadith Arabic Calligraphy Font */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-1.5 h-5 bg-amber-400 rounded-full" />
              <div>
                <h4 className="text-base font-black text-white">Quran & Hadith Arabic Calligraphy Script</h4>
                <p className="text-xs text-slate-400">Select the Arabic font family for sacred Ayahs, Duas, and Adhkar</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {ARABIC_FONT_OPTIONS.map((arOption) => {
                const isSelected = arabicFont === arOption.id;
                return (
                  <button
                    key={arOption.id}
                    onClick={() => handleArabicFontChange(arOption.id)}
                    className={`py-3 px-1 border-b text-left transition-all cursor-pointer ${
                      isSelected
                        ? 'border-amber-400'
                        : 'border-white/10 hover:border-white/30'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-xs font-black text-white">{arOption.name}</span>
                      <span className="text-[9px] text-amber-400 font-bold uppercase">{arOption.style}</span>
                    </div>
                    <p className="text-base sm:text-lg text-amber-200 text-right leading-loose pt-1" style={{ fontFamily: arOption.fontFamily }}>
                      {arOption.sample}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          <hr className="border-white/5" />

          {/* Section 3: Interface Font Scale / Size */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-1.5 h-5 bg-sky-400 rounded-full" />
              <div>
                <h4 className="text-base font-black text-white">Interface Text Scaling</h4>
                <p className="text-xs text-slate-400">Adjust text size across the entire application for comfort and legibility</p>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {FONT_SIZE_OPTIONS.map((sizeOpt) => {
                const isSelected = fontSize === sizeOpt.id;
                return (
                  <button
                    key={sizeOpt.id}
                    onClick={() => handleFontSizeChange(sizeOpt.id)}
                    className={`py-3 px-2 border-b-2 text-center transition-all cursor-pointer ${
                      isSelected
                        ? 'border-sky-400 text-white font-black'
                        : 'border-white/10 text-slate-300 hover:text-white'
                    }`}
                  >
                    <p className="text-sm font-black">{sizeOpt.label}</p>
                    <p className="text-[10px] text-sky-300 font-mono mt-0.5 tabular-nums">{sizeOpt.scale}</p>
                    <p className="text-[9px] text-slate-400 mt-1">{sizeOpt.description}</p>
                  </button>
                );
              })}
            </div>
          </div>

        </div>
      </section>

      {/* Sacred Supplications (Dua) Audio Studio Section */}
      <section className="space-y-6 pb-8 border-b border-white/10">
        <div className="flex items-center justify-between">
          <h3 className="text-[11px] font-bold uppercase tracking-[0.25em] text-amber-400 flex items-center gap-2.5">
            <Radio size={14} /> Sacred Supplications (Dua) Audio Studio
          </h3>
          <span className="text-[11px] font-mono text-slate-400">
            Reciter: <span className="text-amber-400 font-bold">{DUA_RECITERS.find(r => r.id === duaReciter)?.name.split(' ')[1] || 'Alafasy'}</span>
          </span>
        </div>

        <div className="space-y-8">
          <div className="py-4 border-y border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <Volume2 size={22} className="text-amber-400 shrink-0 mt-0.5" />
              <div className="space-y-0.5">
                <h4 className="text-base font-black text-white">
                  Voice Recitation & Ambient Soundscape Engine
                </h4>
                <p className="text-xs text-slate-400 max-w-xl leading-relaxed">
                  Select your preferred Qari and mix soothing background soundscapes into your prayer moments.
                </p>
              </div>
            </div>

            <button
              onClick={toggleDuaPreview}
              className={`px-5 py-3 rounded-xl font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all shrink-0 cursor-pointer min-h-[44px] ${
                isPlayingDuaPreview
                  ? 'bg-red-500 hover:bg-red-600 text-white'
                  : 'bg-gradient-to-r from-amber-400 to-amber-500 text-brand-depth'
              }`}
            >
              {isPlayingDuaPreview ? (
                <>
                  <Pause size={15} className="fill-current" />
                  <span>Stop Soundcheck</span>
                </>
              ) : (
                <>
                  <Play size={15} className="fill-current" />
                  <span>Test Voice & Ambience</span>
                </>
              )}
            </button>
          </div>

          {/* 1. Voice Reciter Selector */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-1.5 h-5 bg-amber-400 rounded-full" />
                <div>
                  <h4 className="text-base font-black text-white">1. Select Dua Voice Reciter</h4>
                  <p className="text-xs text-slate-400">Authentic recitation style applied to all Sacred Supplications</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {DUA_RECITERS.map((rec) => {
                const isSelected = duaReciter === rec.id;
                return (
                  <button
                    key={rec.id}
                    onClick={() => handleSelectDuaReciter(rec.id)}
                    className={`py-4 px-1 border-b text-left transition-all relative group cursor-pointer ${
                      isSelected
                        ? 'border-amber-400'
                        : 'border-white/10 hover:border-white/30'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2 mb-1.5">
                      <div>
                        <span className="text-xs font-black text-white block">{rec.name}</span>
                        <span className="text-xs font-arabic text-amber-300 font-bold block mt-0.5">{rec.arabicName}</span>
                      </div>
                      <div className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${
                        isSelected ? 'bg-amber-400 text-black font-bold' : 'border border-white/20'
                      }`}>
                        {isSelected && <CheckCircle2 size={13} />}
                      </div>
                    </div>

                    <span className="inline-block text-[9px] text-amber-300 font-bold uppercase tracking-wider mb-1.5">
                      {rec.style}
                    </span>

                    <p className="text-[11px] text-slate-300 leading-relaxed">
                      {rec.description}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          <hr className="border-white/5" />

          {/* 2. Ambient Background Soundscapes */}
          <div className="space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-1.5 h-5 bg-emerald-400 rounded-full" />
                <div>
                  <h4 className="text-base font-black text-white">2. Ambient Background Soundscape</h4>
                  <p className="text-xs text-slate-400">Atmospheric natural acoustics played softly behind supplications</p>
                </div>
              </div>

              {/* Ambient On/Off Toggle */}
              <div className="flex items-center gap-3 w-fit">
                <span className="text-xs font-bold text-slate-300">Enable Ambient Sound</span>
                <button
                  onClick={handleToggleDuaAmbientEnabled}
                  className={`w-12 h-6 rounded-full transition-all relative cursor-pointer ${duaAmbientEnabled ? 'bg-emerald-500' : 'bg-slate-800'}`}
                >
                  <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${duaAmbientEnabled ? 'left-7' : 'left-1'} shadow-md`} />
                </button>
              </div>
            </div>

            {/* Ambient Sound List */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {DUA_AMBIENT_SOUNDS.map((snd) => {
                const isSelected = duaAmbient === snd.id;
                return (
                  <button
                    key={snd.id}
                    onClick={() => handleSelectDuaAmbient(snd.id)}
                    className={`py-4 px-1 border-b text-left transition-all relative group cursor-pointer ${
                      isSelected
                        ? 'border-emerald-400'
                        : 'border-white/10 hover:border-white/30'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2 mb-1.5">
                      <div>
                        <span className="text-xs font-black text-white block">{snd.name}</span>
                        <span className="text-xs font-arabic text-emerald-300 font-bold block mt-0.5">{snd.arabicName}</span>
                      </div>
                      <div className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${
                        isSelected ? 'bg-emerald-400 text-black font-bold' : 'border border-white/20'
                      }`}>
                        {isSelected && <CheckCircle2 size={13} />}
                      </div>
                    </div>

                    <p className="text-[11px] text-slate-300 leading-relaxed">
                      {snd.description}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Volume Control Slider */}
            {duaAmbientEnabled && duaAmbient !== 'none' && (
              <div className="py-3 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <Waves size={18} className="text-emerald-400 shrink-0" />
                  <div>
                    <span className="text-xs font-bold text-white block">Ambient Blend Volume</span>
                    <p className="text-[10px] text-slate-400">Balance between spoken voice and ambient atmosphere</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 w-full sm:w-64">
                  <VolumeX size={14} className="text-slate-500" />
                  <input
                    type="range"
                    min="0.05"
                    max="1.0"
                    step="0.05"
                    value={duaAmbientVol}
                    onChange={(e) => handleDuaAmbientVolChange(parseFloat(e.target.value))}
                    className="w-full accent-emerald-400 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
                  />
                  <Volume2 size={14} className="text-emerald-400" />
                  <span className="text-xs font-mono font-bold text-emerald-400 w-10 text-right tabular-nums">
                    {Math.round(duaAmbientVol * 100)}%
                  </span>
                </div>
              </div>
            )}
          </div>

        </div>
      </section>

      {/* Notifications Section */}
      <section className="space-y-4 pb-8 border-b border-white/10">
        <h3 className="text-[11px] font-bold uppercase tracking-[0.25em] text-brand-primary/80 flex items-center gap-2.5">
          <Bell size={14} /> Notification Preferences
        </h3>
        <div className="divide-y divide-white/10 border-t border-white/10">
          <div className="py-5 flex flex-col md:flex-row items-center gap-4">
            <Bell size={24} className="text-brand-primary shrink-0" />
            <div className="flex-1 text-center md:text-left space-y-0.5">
              <h4 className="text-base font-black text-white uppercase tracking-tight">Stay Connected</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                Grant notification access to receive Adhan and Community updates on mobile.
              </p>
            </div>
            <button
              onClick={async () => {
                const granted = await notificationService.requestPermission();
                if (granted) {
                  notificationService.notify('Access Granted', 'Your sanctuary is now connected for background and lock-screen alerts.', 'system');
                  const readiness = await notificationService.getNativeBackgroundReadiness();
                  if (readiness.isNative && !readiness.exactAlarmsGranted) {
                    await notificationService.openExactAlarmSettings();
                  }
                  if (readiness.isNative && !readiness.batteryOptimizationIgnored) {
                    notificationService.requestBatteryOptimizationExemption();
                  }
                } else {
                  alert("Notifications are blocked. Please allow alerts in your device or browser settings.");
                }
              }}
              className="w-full md:w-auto bg-brand-primary text-brand-depth px-6 py-3 rounded-xl font-black text-xs uppercase tracking-widest hover:opacity-90 transition-all cursor-pointer min-h-[44px]"
            >
              Grant Permission
            </button>
          </div>

          {/* Prayer Notifications */}
          <div>
            <div className="flex items-center justify-between py-4 cursor-pointer" onClick={() => setIsRemindersExpanded(!isRemindersExpanded)}>
              <div className="flex items-center gap-4">
                <Bell size={20} className="text-slate-400" />
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-bold text-slate-200">Prayer Alerts</p>
                    <ChevronRight size={14} className={`text-slate-400 transition-transform ${isRemindersExpanded ? 'rotate-90' : ''}`} />
                  </div>
                  <p className="text-xs text-slate-400">Adhan & Iqamah reminders</p>
                </div>
              </div>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  toggleGlobalReminders();
                }}
                className={`w-14 h-8 rounded-full transition-all relative cursor-pointer ${reminders.Global ? 'bg-brand-primary' : 'bg-slate-800'}`}
              >
                <div className={`absolute top-1 w-6 h-6 bg-white rounded-full transition-all ${reminders.Global ? 'left-7' : 'left-1'} shadow-md`} />
              </button>
            </div>

            <AnimatePresence>
              {isRemindersExpanded && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden"
                >
                  <div className="pb-5 pl-9 space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-bold text-slate-300">Adhan Audio</p>
                        <p className="text-[11px] text-slate-400">Play full audio call to prayer</p>
                      </div>
                      <button
                        onClick={() => toggleIndividualReminder('Adhan')}
                        className={`w-12 h-7 rounded-full transition-all relative cursor-pointer ${reminders.Adhan ? 'bg-brand-primary/60' : 'bg-slate-800'}`}
                      >
                        <div className={`absolute top-1 w-5 h-5 bg-white rounded-full transition-all ${reminders.Adhan ? 'left-6' : 'left-1'} shadow-md`} />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 gap-3 border-t border-white/10 pt-3">
                      {['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'].map((prayer) => (
                        <div key={prayer} className="flex items-center justify-between">
                          <p className="text-sm font-medium text-slate-300">{prayer}</p>
                          <button
                            onClick={() => toggleIndividualReminder(prayer)}
                            className={`w-10 h-6 rounded-full transition-all relative cursor-pointer ${reminders[prayer] ? 'bg-brand-primary/50' : 'bg-slate-800'}`}
                          >
                            <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${reminders[prayer] ? 'left-5' : 'left-1'}`} />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Tahajjud (Night Vigil) Alarms */}
          <div className="py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <Moon size={20} className="text-purple-400" />
                <div>
                  <p className="font-bold text-slate-200">Tahajjud & Qiyam Al-Layl Alarm</p>
                  <p className="text-xs text-slate-400">Wake up for the blessed Last Third of the Night</p>
                </div>
              </div>
              <button
                onClick={() => toggleTahajjudSetting(!tahajjudSettings.enabled)}
                className={`w-14 h-8 rounded-full transition-all relative cursor-pointer ${tahajjudSettings.enabled ? 'bg-purple-500' : 'bg-slate-800'}`}
              >
                <div className={`absolute top-1 w-6 h-6 bg-white rounded-full transition-all ${tahajjudSettings.enabled ? 'left-7' : 'left-1'} shadow-md`} />
              </button>
            </div>

            {tahajjudSettings.enabled && (
              <div className="mt-4 pl-9 space-y-2">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Alarm Offset</p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {[
                    { id: 'last_third', label: 'Last 1/3 Start' },
                    { id: '60_min_before_fajr', label: '60m pre-Fajr' },
                    { id: '45_min_before_fajr', label: '45m pre-Fajr' },
                    { id: '30_min_before_fajr', label: '30m pre-Fajr' }
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      onClick={() => setTahajjudOffsetSetting(opt.id)}
                      className={`py-2 px-2 text-[11px] font-bold text-center transition-all border-b-2 cursor-pointer ${
                        tahajjudSettings.offset === opt.id
                          ? 'border-purple-400 text-purple-200'
                          : 'border-white/10 text-slate-400 hover:text-white'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* White Days */}
          <div className="flex items-center justify-between py-4">
            <div className="flex items-center gap-4">
              <Flame size={20} className="text-amber-400" />
              <div>
                <p className="font-bold text-slate-200">White Days (Ayyam al-Beed) Alarms</p>
                <p className="text-xs text-slate-400">Sunnah fasting reminders on 13th, 14th, 15th</p>
              </div>
            </div>
            <button
              onClick={() => toggleWhiteDaysSetting(!whiteDaysSettings.enabled)}
              className={`w-14 h-8 rounded-full transition-all relative cursor-pointer ${whiteDaysSettings.enabled ? 'bg-amber-500' : 'bg-slate-800'}`}
            >
              <div className={`absolute top-1 w-6 h-6 bg-white rounded-full transition-all ${whiteDaysSettings.enabled ? 'left-7' : 'left-1'} shadow-md`} />
            </button>
          </div>

          {/* Community Notifications */}
          <div className="flex items-center justify-between py-4">
            <div className="flex items-center gap-4">
              <MessageSquare size={20} className="text-slate-400" />
              <div>
                <p className="font-bold text-slate-200">Community & Chat</p>
                <p className="text-xs text-slate-400">Mentions, new messages, and social updates</p>
              </div>
            </div>
            <button
              onClick={() => toggleCommunity(!communityNotifs)}
              className={`w-14 h-8 rounded-full transition-all relative cursor-pointer ${communityNotifs ? 'bg-brand-primary' : 'bg-slate-800'}`}
            >
              <div className={`absolute top-1 w-6 h-6 bg-white rounded-full transition-all ${communityNotifs ? 'left-7' : 'left-1'} shadow-md`} />
            </button>
          </div>

          {/* Daily Inspiration */}
          <div className="flex items-center justify-between py-4">
            <div className="flex items-center gap-4">
              <Sparkles size={20} className="text-brand-primary" />
              <div>
                <p className="font-bold text-slate-200">Daily Hadith & Verses</p>
                <p className="text-xs text-slate-400">Receive one spiritual gem every morning</p>
              </div>
            </div>
            <span className="text-[11px] font-black text-brand-primary uppercase tracking-wider">Active</span>
          </div>
        </div>
      </section>

      {/* Data & Reliability */}
      <section className="space-y-4 pb-8 border-b border-white/10">
        <h3 className="text-[11px] font-bold uppercase tracking-[0.25em] text-brand-primary/80 flex items-center gap-2.5">
          <Shield size={14} /> Data & Reliability
        </h3>
        <div className="divide-y divide-white/10 border-t border-white/10">
          <div className="flex flex-col py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <Database size={20} className="text-slate-400" />
                <div>
                  <p className="font-bold text-slate-200">Offline Sanctuary</p>
                  <p className="text-xs text-slate-400">Cache revelations for disconnected study</p>
                  <div className="flex flex-wrap gap-x-4 gap-y-1 mt-1">
                    {cacheSize && (
                      <p className="text-[10px] text-brand-primary font-black uppercase tracking-widest">
                        Stored: {cacheSize}
                      </p>
                    )}
                    {lastSyncTime && (
                      <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest">
                        Synced: {lastSyncTime}
                      </p>
                    )}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                {offlineMode && !syncProgress && (
                  <>
                    <button
                      onClick={() => setIsOfflineManagerExpanded(!isOfflineManagerExpanded)}
                      className={`p-2 transition-all cursor-pointer ${isOfflineManagerExpanded ? 'text-brand-primary' : 'text-slate-400 hover:text-white'}`}
                      title="Manage Downloads"
                    >
                      <Database size={18} />
                    </button>
                    <button
                      onClick={clearCacheManual}
                      className="p-2 text-slate-400 hover:text-red-400 transition-colors cursor-pointer"
                      title="Clear All Cache"
                    >
                      <RefreshCw size={16} />
                    </button>
                  </>
                )}
                <button
                  onClick={toggleOfflineMode}
                  disabled={syncProgress?.status === 'syncing'}
                  className={`w-14 h-8 rounded-full transition-all relative cursor-pointer ${offlineMode ? 'bg-brand-primary' : 'bg-slate-800'} ${syncProgress?.status === 'syncing' ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  <div className={`absolute top-1 w-6 h-6 bg-white rounded-full transition-all ${offlineMode ? 'left-7' : 'left-1'} shadow-md`} />
                </button>
              </div>
            </div>

            <AnimatePresence>
              {syncProgress && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="mt-4 space-y-2 overflow-hidden"
                >
                  <div className="flex items-center justify-between text-[11px] font-black uppercase tracking-widest tabular-nums">
                    <span className="text-brand-primary">
                      {syncProgress.status} ({syncProgress.current}/{syncProgress.total} Suras)
                    </span>
                    <span className="text-brand-primary font-mono">
                      {Math.round((syncProgress.current / syncProgress.total) * 100)}%
                    </span>
                  </div>
                  <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${(syncProgress.current / syncProgress.total) * 100}%` }}
                      className="h-full bg-brand-primary rounded-full"
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <AnimatePresence>
              {isOfflineManagerExpanded && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden pt-4"
                >
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="text-[10px] font-black text-brand-primary uppercase tracking-[0.2em]">Offline Manager</h4>
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{Object.keys(downloadedSuras).length} Cached</p>
                  </div>
                  <div className="divide-y divide-white/[0.06] max-h-[260px] overflow-y-auto no-scrollbar">
                    {Object.entries(downloadedSuras).map(([key, data]) => {
                      const [num] = key.split('_');
                      const sura = surahList.find(s => s.number === parseInt(num));
                      return (
                        <div key={key} className="flex items-center justify-between py-2.5 group">
                          <div className="flex items-center gap-3">
                            <span className="text-brand-primary font-black text-sm font-mono w-7">{num}</span>
                            <div>
                              <p className="text-sm font-bold text-white">{sura?.englishName || `Sura ${num}`}</p>
                              <p className="text-[10px] text-slate-400">
                                {data.ayahCount} Ayahs · {new Date(data.timestamp).toLocaleDateString()}
                              </p>
                            </div>
                          </div>
                          <button
                            onClick={() => removeSura(key)}
                            className="p-2 text-slate-400 hover:text-red-400 transition-colors cursor-pointer"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      );
                    })}
                    {Object.keys(downloadedSuras).length === 0 && (
                      <div className="text-center py-6 space-y-2 opacity-40">
                        <WifiOff size={28} className="mx-auto" />
                        <p className="text-xs font-black uppercase tracking-widest">No Offline Data</p>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="flex items-center justify-between py-4">
            <div className="flex items-center gap-4">
              <Info size={20} className="text-slate-400" />
              <div>
                <p className="font-bold text-slate-200">Sanctuary Version</p>
                <p className="text-xs text-slate-400">v1.5.0 · Sanctuary Release</p>
              </div>
            </div>
            <span className="text-[10px] font-black text-brand-primary uppercase tracking-widest">Stable</span>
          </div>
        </div>
      </section>

      {/* Sanctuary Elite Subscription & Plan Section */}
      <section className="space-y-3 pb-8 border-b border-white/10">
        <h3 className="text-[11px] font-bold uppercase tracking-[0.25em] text-amber-400/80 flex items-center gap-2.5">
          <Sparkles size={14} /> Sanctuary Elite & Membership
        </h3>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <h4 className="text-base font-black text-white uppercase tracking-tight">Sanctuary Elite VIP</h4>
            <p className="text-xs text-slate-300">
              Manage your subscription, 4K Haramain Live streams, 30-day or 365-day passes, and cancel or downgrade anytime.
            </p>
          </div>
          <button
            onClick={() => navigate('/premium')}
            className="px-6 py-3 bg-gradient-to-r from-amber-400 to-orange-500 hover:brightness-110 text-brand-depth rounded-xl font-black text-xs uppercase tracking-widest flex items-center gap-2 active:scale-95 transition-all cursor-pointer whitespace-nowrap min-h-[44px]"
          >
            Manage Subscription <ArrowRight size={14} />
          </button>
        </div>
      </section>

      {/* About App Creators & Mobile Hub Section */}
      <section className="space-y-4 pb-8 border-b border-white/10">
        <h3 className="text-[11px] font-bold uppercase tracking-[0.25em] text-amber-400/80 flex items-center gap-2.5">
          <Heart size={14} className="text-amber-400 fill-amber-400" /> Creators & Mobile Build Hub
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:divide-x md:divide-white/10">
          <div className="flex flex-col justify-between gap-3">
            <div className="space-y-1">
              <span className="text-[10px] font-black text-amber-400 uppercase tracking-widest">Ummah Service</span>
              <h4 className="text-base font-black text-white">About App Creators</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                Meet the builders, spiritual vision, and architectural pillars behind Muslim Deen Habibi.
              </p>
            </div>
            <button
              onClick={() => navigate('/about-creators')}
              className="px-5 py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 text-brand-depth font-black text-xs rounded-xl flex items-center justify-between transition-all cursor-pointer w-fit gap-3 min-h-[40px]"
            >
              <span>View Creators Page</span>
              <ArrowRight size={14} />
            </button>
          </div>

          <div className="md:pl-8 flex flex-col justify-between gap-3">
            <div className="space-y-1">
              <span className="text-[10px] font-black text-emerald-400 uppercase tracking-widest">Capacitor 8.x</span>
              <h4 className="text-base font-black text-white">APK & AAB Mobile Studio</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                Compile standalone Android APKs and Google Play AAB bundles with ready scripts.
              </p>
            </div>
            <button
              onClick={() => navigate('/resources', { state: { initialTab: 'mobile' } })}
              className="px-5 py-2.5 border border-white/15 hover:bg-white/5 text-white font-bold text-xs rounded-xl flex items-center justify-between transition-all cursor-pointer w-fit gap-3 min-h-[40px]"
            >
              <span>Mobile Build Guide</span>
              <ArrowRight size={14} />
            </button>
          </div>
        </div>
      </section>

      {/* Admin Command Console Section */}
      <section className="space-y-3 pb-8 border-b border-white/10">
        <h3 className="text-[11px] font-bold uppercase tracking-[0.25em] text-amber-400/80 flex items-center gap-2.5">
          <Shield size={14} /> Sanctuary Super Admin Console
        </h3>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <h4 className="text-base font-black text-white uppercase tracking-tight">Admin & Governance Hub</h4>
            <p className="text-xs text-slate-400">Manage pilgrim deeds, grant Hasanat, broadcast Ummah announcements, and inspect Firestore entities.</p>
          </div>
          <button
            onClick={() => window.dispatchEvent(new CustomEvent('app_navigate', { detail: { tab: 'admin' } }))}
            className="px-6 py-3 bg-amber-500 hover:bg-amber-400 text-amber-950 rounded-xl font-black text-xs uppercase tracking-widest flex items-center gap-2 active:scale-95 transition-all cursor-pointer whitespace-nowrap min-h-[44px]"
          >
            Launch Admin Hub <ArrowRight size={14} />
          </button>
        </div>
      </section>

      {/* Logout Section */}
      <section className="space-y-3">
        <h3 className="text-[11px] font-bold uppercase tracking-[0.25em] text-red-400/80 flex items-center gap-2.5">
          <LogOut size={14} /> Critical Actions
        </h3>
        <button
          onClick={onLogout}
          className="w-full flex items-center justify-between py-4 border-b border-red-500/20 hover:border-red-500/50 transition-all group cursor-pointer"
        >
          <div className="flex items-center gap-4 text-left">
            <LogOut size={22} className="text-red-400" />
            <div>
              <p className="font-black text-slate-100">Sign Out of Sanctuary</p>
              <p className="text-xs text-red-400/70 font-medium">Safe departure from your digital session</p>
            </div>
          </div>
          <ArrowRight size={18} className="text-red-400 group-hover:translate-x-1 transition-transform" />
        </button>
      </section>

      <div className="pt-12 text-center space-y-4">
        <p className="text-sm text-slate-500 italic max-w-xs mx-auto">&quot;Invite to the way of your Lord with wisdom and good instruction.&quot; (16:125)</p>
        <div className="h-[1px] w-12 bg-brand-primary/20 mx-auto" />
        <p className="text-[10px] text-brand-primary/30 font-mono uppercase tracking-[0.4em]">Digital Sanctuary © 2026</p>
      </div>
    </div>
  );
}
