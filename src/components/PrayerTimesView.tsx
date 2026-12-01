import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Clock, 
  MapPin, 
  Volume2, 
  Play, 
  Pause, 
  Calendar, 
  ChevronRight, 
  ChevronLeft,
  Loader2,
  BellRing,
  Globe,
  Download,
  CheckCircle2,
  BookOpen,
  Sparkles,
  Star,
  Quote,
  Smartphone,
  ShieldCheck,
  Zap,
  Info,
  Moon,
  Flame,
  Bell,
  Check,
  Award,
  Upload
} from 'lucide-react';
import { JUMMAH_HADITHS } from '../data/jummahData.ts';
import { notificationService } from '../services/notificationService.ts';
import { getAudioStreamUrl } from '../lib/api.ts';
import { GLOBAL_ADHAN_LIST } from '../constants.ts';
import WaveformVisualizer from './WaveformVisualizer.tsx';
import { calculateTahajjudTimings, getUpcomingWhiteDays, TahajjudTiming, WhiteDayInfo } from '../services/islamicScheduleService.ts';
import { TahajjudAlarmService, TahajjudAlarmSettings } from '../services/tahajjudAlarmService.ts';
import sanctuaryClockBg from '../assets/images/sanctuary_clock_bg_1795771954680.jpg';

interface PrayerTime {
  name: string;
  time: string;
  id: string;
}

interface AdhanSound {
  id: string;
  title: string;
  location: string;
  audioUrl: string;
  image: string;
}

const ADHAN_SOUNDS: AdhanSound[] = GLOBAL_ADHAN_LIST;

export default function PrayerTimesView() {
  const [loading, setLoading] = useState(true);
  const [prayerData, setPrayerData] = useState<PrayerTime[]>([]);
  const [nextPrayer, setNextPrayer] = useState<PrayerTime | null>(null);
  const [prevPrayer, setPrevPrayer] = useState<PrayerTime | null>(null);
  const [timeLeft, setTimeLeft] = useState('');
  const [progressPercent, setProgressPercent] = useState<number>(0);
  const [detailedCountdown, setDetailedCountdown] = useState<{ hours: number; mins: number; secs: number }>({ hours: 0, mins: 0, secs: 0 });
  const [location, setLocation] = useState('London, UK'); // Default
  const [playingAdhan, setPlayingAdhan] = useState<string | null>(null);
  const [selectedAdhanId, setSelectedAdhanId] = useState<string>(() => {
    return localStorage.getItem('preferred-adhan-id') || 'makkah';
  });
  const [errorStatus, setErrorStatus] = useState<string | null>(null);

  const [locationMode, setLocationMode] = useState<'auto' | 'manual'>(() => {
    return (localStorage.getItem('prayer-location-mode') as 'auto' | 'manual') || 'auto';
  });
  const [inputCity, setInputCity] = useState(() => {
    return localStorage.getItem('prayer-city') || 'London';
  });
  const [inputCountry, setInputCountry] = useState(() => {
    return localStorage.getItem('prayer-country') || 'UK';
  });
  const [testingAdhan, setTestingAdhan] = useState(false);
  const [testCountdown, setTestCountdown] = useState<number | null>(null);
  const [showClosedAppGuide, setShowClosedAppGuide] = useState(false);
  const [notificationPerm, setNotificationPerm] = useState<NotificationPermission>(() => {
    return typeof window !== 'undefined' && 'Notification' in window ? Notification.permission : 'default';
  });

  useEffect(() => {
    if (errorStatus) {
      const timer = setTimeout(() => setErrorStatus(null), 5000);
      return () => clearTimeout(timer);
    }
  }, [errorStatus]);
  const [customUrl, setCustomUrl] = useState(() => {
    return localStorage.getItem('preferred-adhan-custom-url') || '';
  });
  const [isCustomValid, setIsCustomValid] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Tahajjud & Night Vigil State
  const [tahajjudSettings, setTahajjudSettings] = useState<TahajjudAlarmSettings>(() => TahajjudAlarmService.getSettings());
  const [tahajjudAlarmEnabled, setTahajjudAlarmEnabled] = useState<boolean>(() => TahajjudAlarmService.getSettings().enabled);
  const [tahajjudOffset, setTahajjudOffset] = useState<string>(() => TahajjudAlarmService.getSettings().offset);
  const [tahajjudSound, setTahajjudSound] = useState<string>(() => TahajjudAlarmService.getSettings().sound);
  const [tahajjudCustomUrl, setTahajjudCustomUrl] = useState<string>(() => TahajjudAlarmService.getSettings().customSoundUrl || '');
  const [tahajjudCustomName, setTahajjudCustomName] = useState<string>(() => TahajjudAlarmService.getSettings().customSoundName || '');
  const [testingTahajjud, setTestingTahajjud] = useState(false);
  const [isPlayingChimePreview, setIsPlayingChimePreview] = useState(false);

  // White Days (Ayyam al-Beed) State
  const [whiteDaysAlarmEnabled, setWhiteDaysAlarmEnabled] = useState<boolean>(() => {
    const saved = localStorage.getItem('whitedays-reminder-settings');
    return saved ? JSON.parse(saved).enabled !== false : true;
  });
  const [whiteDaysAdvanceAlerts, setWhiteDaysAdvanceAlerts] = useState<boolean>(() => {
    const saved = localStorage.getItem('whitedays-reminder-settings');
    return saved ? JSON.parse(saved).advanceAlerts !== false : true;
  });
  const [testingWhiteDays, setTestingWhiteDays] = useState(false);
  const [whiteDaysData, setWhiteDaysData] = useState(() => getUpcomingWhiteDays());

  useEffect(() => {
    fetchPrayerTimes();
  }, []);

  const fetchPrayerTimes = async (forceMode?: 'auto' | 'manual', forceCity?: string, forceCountry?: string) => {
    try {
      setLoading(true);
      const activeMode = forceMode || locationMode;
      const city = forceCity !== undefined ? forceCity : inputCity;
      const country = forceCountry !== undefined ? forceCountry : inputCountry;
      
      let lat = 51.5074;
      let lng = -0.1278;
      let dispName = 'London, UK';

      if (activeMode === 'auto') {
        try {
          const pos = await new Promise<GeolocationPosition>((res, rej) => {
            navigator.geolocation.getCurrentPosition(res, rej, { timeout: 5000 });
          });
          lat = pos.coords.latitude;
          lng = pos.coords.longitude;
          dispName = `GPS (${lat.toFixed(2)}, ${lng.toFixed(2)})`;
          localStorage.setItem('prayer-lat', lat.toString());
          localStorage.setItem('prayer-lng', lng.toString());
          localStorage.setItem('prayer-display-name', dispName);
        } catch (e) {
          console.warn("Geolocation failed, trying previously saved coordinates", e);
          const savedLat = localStorage.getItem('prayer-lat');
          const savedLng = localStorage.getItem('prayer-lng');
          const savedDisp = localStorage.getItem('prayer-display-name');
          if (savedLat && savedLng) {
            lat = parseFloat(savedLat);
            lng = parseFloat(savedLng);
            dispName = savedDisp || `GPS (${lat.toFixed(2)}, ${lng.toFixed(2)})`;
          } else {
            dispName = 'London, UK';
          }
        }
      } else {
        dispName = `${city}, ${country}`;
      }

      setLocation(dispName);
      localStorage.setItem('prayer-location-mode', activeMode);
      localStorage.setItem('prayer-city', city);
      localStorage.setItem('prayer-country', country);

      const endpoint = activeMode === 'auto'
        ? `/api/proxy/aladhan/timings?latitude=${lat}&longitude=${lng}&method=2`
        : `/api/proxy/aladhan/timingsByCity?city=${encodeURIComponent(city)}&country=${encodeURIComponent(country)}&method=2`;

      const res = await fetch(endpoint);
      const data = await res.json();
      
      if (!data.data || !data.data.timings) {
        throw new Error("Invalid response from prayer times service. Please check City and Country values.");
      }

      const timings = data.data.timings;
      const isFriday = new Date().getDay() === 5;
      
      const formatted: PrayerTime[] = [
        { id: 'fajr', name: 'Fajr', time: timings.Fajr },
        { id: 'sunrise', name: 'Sunrise', time: timings.Sunrise },
      ];

      if (isFriday) {
        formatted.push({ id: 'jummah', name: 'Jummah', time: timings.Dhuhr });
      } else {
        formatted.push({ id: 'dhuhr', name: 'Dhuhr', time: timings.Dhuhr });
      }

      formatted.push(
        { id: 'asr', name: 'Asr', time: timings.Asr },
        { id: 'maghrib', name: 'Maghrib', time: timings.Maghrib },
        { id: 'isha', name: 'Isha', time: timings.Isha }
      );
      
      setPrayerData(formatted);
      calculateNextPrayer(formatted);
      setLoading(false);

      // Trigger global synchronization across open components
      window.dispatchEvent(new CustomEvent('prayer_times_updated'));
    } catch (e: any) {
      console.error(e);
      setErrorStatus(e.message || "Failed to fetch prayer times. Check inputs or connection.");
      setLoading(false);
    }
  };

  const calculateNextPrayer = (prayers: PrayerTime[]) => {
    if (!prayers || prayers.length === 0) return;
    const now = new Date();
    const currentMinutes = now.getHours() * 60 + now.getMinutes() + now.getSeconds() / 60;
    
    let nextIdx = prayers.findIndex(p => {
      const [h, m] = p.time.split(':').map(Number);
      return (h * 60 + m) > currentMinutes;
    });

    if (nextIdx === -1) {
      nextIdx = 0; // Wraps to tomorrow Fajr
    }

    const prevIdx = (nextIdx - 1 + prayers.length) % prayers.length;
    const foundNext = prayers[nextIdx];
    const foundPrev = prayers[prevIdx];

    setNextPrayer(foundNext);
    setPrevPrayer(foundPrev);
    
    updateLiveProgress(foundNext, foundPrev);
  };

  const updateLiveProgress = (next: PrayerTime, prev: PrayerTime | null) => {
    const now = new Date();
    const [nh, nm] = next.time.split(':').map(Number);
    const targetNext = new Date(now.getFullYear(), now.getMonth(), now.getDate(), nh, nm, 0, 0);
    
    if (targetNext.getTime() <= now.getTime()) {
      targetNext.setDate(targetNext.getDate() + 1);
    }
    
    const diff = targetNext.getTime() - now.getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const secs = Math.floor((diff % (1000 * 60)) / 1000);
    
    setDetailedCountdown({ hours, mins, secs });
    setTimeLeft(`${hours}h ${mins}m ${secs}s`);

    // Calculate percentage between previous prayer and next prayer
    if (prev) {
      const [ph, pm] = prev.time.split(':').map(Number);
      const targetPrev = new Date(now.getFullYear(), now.getMonth(), now.getDate(), ph, pm, 0, 0);
      if (targetPrev.getTime() > targetNext.getTime()) {
        targetPrev.setDate(targetPrev.getDate() - 1);
      }
      if (targetPrev.getTime() > now.getTime()) {
        targetPrev.setDate(targetPrev.getDate() - 1);
      }
      
      const totalInterval = targetNext.getTime() - targetPrev.getTime();
      const elapsed = now.getTime() - targetPrev.getTime();
      const pct = Math.max(0, Math.min(100, (elapsed / (totalInterval || 1)) * 100));
      setProgressPercent(pct);
    } else {
      setProgressPercent(Math.min(100, Math.max(0, 100 - (diff / (6 * 3600 * 1000)) * 100)));
    }
  };

  // Live real-time tick every second
  useEffect(() => {
    if (!prayerData.length) return;
    const ticker = setInterval(() => {
      calculateNextPrayer(prayerData);
    }, 1000);
    return () => clearInterval(ticker);
  }, [prayerData]);

  const testAdhanNotification = async () => {
    if (testingAdhan) return;
    try {
      setTestingAdhan(true);
      
      await notificationService.requestPermission().catch(() => {});
      
      const preferredId = selectedAdhanId || 'makkah';
      let audioUrl = ADHAN_SOUNDS[0]?.audioUrl || '';
      
      if (preferredId === 'custom' && customUrl) {
        audioUrl = customUrl;
      } else {
        const found = ADHAN_SOUNDS.find(a => a.id === preferredId);
        if (found) audioUrl = found.audioUrl;
      }

      const streamAudioUrl = getAudioStreamUrl(audioUrl);

      notificationService.notify(
        "Adhan Voice Test Signal",
        `Your preferred Adhan voice is playing. Come to success!`,
        'prayer',
        '/resources'
      );

      // Trigger rich Adhan modal screen
      window.dispatchEvent(new CustomEvent('trigger_test_adhan', {
        detail: {
          prayerName: nextPrayer?.name || 'Dhuhr',
          prayerTime: nextPrayer?.time || '12:45',
          adhanId: preferredId
        }
      }));

      setTestingAdhan(false);
      
    } catch (err: any) {
      console.warn("Adhan test notification error:", err);
      setTestingAdhan(false);
    }
  };

  const startClosedAppTest = async () => {
    const granted = await notificationService.requestPermission();
    if (!granted) {
      setErrorStatus("Please enable notifications in your browser/device permissions.");
      return;
    }
    setNotificationPerm('granted');
    
    // 5-second countdown to allow user to lock or minimize
    setTestCountdown(5);
    let count = 5;
    const interval = setInterval(() => {
      count -= 1;
      if (count <= 0) {
        clearInterval(interval);
        setTestCountdown(null);
        notificationService.triggerTestClosedAppAthan(1, nextPrayer?.name || 'Asr');
      } else {
        setTestCountdown(count);
      }
    }, 1000);
  };

  const handleToggleTahajjudAlarm = async () => {
    const nextState = !tahajjudAlarmEnabled;
    setTahajjudAlarmEnabled(nextState);
    TahajjudAlarmService.saveSettings({ enabled: nextState, offset: tahajjudOffset as any, sound: tahajjudSound as any });
    
    if (nextState) {
      await notificationService.requestPermission();
      const maghrib = prayerData.find(p => p.id === 'Maghrib')?.time || '18:40';
      const fajr = prayerData.find(p => p.id === 'Fajr')?.time || '05:15';
      notificationService.scheduleTahajjudNotifications({ Maghrib: maghrib, Fajr: fajr });
    }
  };

  const handleChangeTahajjudOffset = (offset: string) => {
    setTahajjudOffset(offset);
    TahajjudAlarmService.saveSettings({ enabled: tahajjudAlarmEnabled, offset: offset as any });
    const maghrib = prayerData.find(p => p.id === 'Maghrib')?.time || '18:40';
    const fajr = prayerData.find(p => p.id === 'Fajr')?.time || '05:15';
    notificationService.scheduleTahajjudNotifications({ Maghrib: maghrib, Fajr: fajr });
  };

  const handleChangeTahajjudSound = (sound: string) => {
    setTahajjudSound(sound);
    TahajjudAlarmService.saveSettings({ sound: sound as any });
  };

  const handleCustomAudioFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      if (dataUrl) {
        setTahajjudCustomUrl(dataUrl);
        setTahajjudCustomName(file.name);
        setTahajjudSound('custom');
        TahajjudAlarmService.saveSettings({
          sound: 'custom',
          customSoundUrl: dataUrl,
          customSoundName: file.name
        });
      }
    };
    reader.readAsDataURL(file);
  };

  const handleCustomAudioUrlSave = (url: string) => {
    setTahajjudCustomUrl(url);
    setTahajjudSound('custom');
    TahajjudAlarmService.saveSettings({
      sound: 'custom',
      customSoundUrl: url,
      customSoundName: 'Custom Web Audio Link'
    });
  };

  const handlePreviewTahajjudSound = (sound: string) => {
    if (isPlayingChimePreview) {
      TahajjudAlarmService.stopPreview();
      setIsPlayingChimePreview(false);
      return;
    }
    setIsPlayingChimePreview(true);
    TahajjudAlarmService.playAlarmChime(sound as any, 0.9, tahajjudCustomUrl);
    setTimeout(() => setIsPlayingChimePreview(false), 3000);
  };

  const handleTestTahajjud = async () => {
    setTestingTahajjud(true);
    await notificationService.triggerTestTahajjudAlarm(1);
    
    // Also trigger audio alarm and full wake modal via TahajjudAlarmService
    const maghrib = prayerData.find(p => p.id === 'Maghrib')?.time || '18:40';
    const fajr = prayerData.find(p => p.id === 'Fajr')?.time || '05:15';
    const target = TahajjudAlarmService.getNextAlarmTarget(maghrib, fajr);

    setTimeout(() => {
      TahajjudAlarmService.triggerAlarm({
        timeStr: target.displayTime,
        label: target.label,
        message: "Test Nocturnal Alarm: The Lord descends to the lowest heaven in the last third of the night."
      });
      setTestingTahajjud(false);
    }, 1200);
  };

  const handleToggleWhiteDaysAlarm = async () => {
    const nextState = !whiteDaysAlarmEnabled;
    setWhiteDaysAlarmEnabled(nextState);
    const newSettings = { enabled: nextState, advanceAlerts: whiteDaysAdvanceAlerts, eveningBefore: true, suhoorMorning: true };
    localStorage.setItem('whitedays-reminder-settings', JSON.stringify(newSettings));

    if (nextState) {
      await notificationService.requestPermission();
      notificationService.scheduleWhiteDaysNotifications();
    }
  };

  const handleToggleWhiteDaysAdvance = async () => {
    const nextAdv = !whiteDaysAdvanceAlerts;
    setWhiteDaysAdvanceAlerts(nextAdv);
    const newSettings = { enabled: whiteDaysAlarmEnabled, advanceAlerts: nextAdv, eveningBefore: true, suhoorMorning: true };
    localStorage.setItem('whitedays-reminder-settings', JSON.stringify(newSettings));
    if (whiteDaysAlarmEnabled) {
      notificationService.scheduleWhiteDaysNotifications();
    }
  };

  const handleTestWhiteDays = async () => {
    setTestingWhiteDays(true);
    await notificationService.triggerTestWhiteDaysAlarm(2);
    setTimeout(() => setTestingWhiteDays(false), 3000);
  };

  useEffect(() => {
    const isValid = (url: string) => {
      try {
        new URL(url);
        return true;
      } catch {
        return false;
      }
    };
    setIsCustomValid(isValid(customUrl));
  }, [customUrl]);

  useEffect(() => {
    localStorage.setItem('preferred-adhan-id', selectedAdhanId);
    if (selectedAdhanId === 'custom') {
      localStorage.setItem('preferred-adhan-custom-url', customUrl);
    }
  }, [selectedAdhanId, customUrl]);

  const toggleAdhan = (id: string, url: string) => {
    if (playingAdhan === id) {
      if (audioRef.current) {
        try {
          audioRef.current.pause();
          audioRef.current.src = "";
        } catch (e) {}
      }
      setPlayingAdhan(null);
    } else {
      if (audioRef.current) {
        try {
          audioRef.current.pause();
          audioRef.current.src = "";
        } catch (e) {}
      }
      
      const streamUrl = getAudioStreamUrl(url);
      const audio = new Audio(streamUrl);
      audio.preload = 'auto';
      audioRef.current = audio;
      
      const playPromise = audio.play();
      if (playPromise !== undefined) {
        playPromise.catch((e) => {
          if (e.name === 'AbortError' || e.message?.includes('interrupted')) return;
          console.warn("Playback interrupted or blocked:", e);
          setErrorStatus("Playback waiting for user interaction. Tap anywhere to play.");
          setPlayingAdhan(null);
        });
      }
      setPlayingAdhan(id);
      audio.onended = () => setPlayingAdhan(null);
    }
  };

  const handleSelect = (id: string) => {
    setSelectedAdhanId(id);
  };

  const handleDownload = async (adhan: AdhanSound | { id: string, title: string, audioUrl: string }) => {
    try {
      const streamUrl = getAudioStreamUrl(adhan.audioUrl);
      const response = await fetch(streamUrl);
      if (!response.ok) throw new Error("Network response was not ok");
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${adhan.title.replace(/\s+/g, '_')}_Adhan.mp3`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (e) {
      console.warn("Direct download fallback to stream URL:", e);
      const streamUrl = getAudioStreamUrl(adhan.audioUrl);
      window.open(streamUrl, '_blank');
    }
  };

  return (
    <div className="space-y-12 pb-32 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Error Feedback */}
      <AnimatePresence>
        {errorStatus && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-24 left-1/2 -translate-x-1/2 z-[60] bg-red-600 text-white px-5 py-3 rounded-xl shadow-2xl font-bold text-xs tracking-wide flex items-center gap-2.5"
          >
            {errorStatus}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top Editorial Header & Step-by-Step Guide Link */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/10">
        <div className="flex items-center gap-2.5">
          <Clock size={16} className="text-brand-primary shrink-0" />
          <span className="text-xs font-black uppercase tracking-[0.2em] text-brand-primary">
            Prayer Times & Live Athan
          </span>
          <span className="text-xs text-slate-400 hidden md:inline">
            · Real-time countdown & GPS horizon
          </span>
        </div>

        <button
          onClick={() => {
            window.dispatchEvent(new CustomEvent('app_navigate', { detail: { tab: 'prayers-guide' } }));
          }}
          className="inline-flex items-center gap-2 text-xs font-bold text-emerald-400 hover:text-emerald-300 transition-colors cursor-pointer min-h-[40px]"
          title="Open step-by-step 5 daily prayers breakdown and rak'ahs"
        >
          <BookOpen size={15} />
          <span>5 Daily Prayers Step-by-Step Guide &rarr;</span>
        </button>
      </div>

      {/* Jummah Special Section */}
      {new Date().getDay() === 5 && (
        <section className="p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-emerald-950/70 via-brand-sidebar/90 to-brand-depth/95 border border-emerald-400/25 shadow-2xl animate-in fade-in duration-700">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-start">
            <div className="space-y-6">
              <div className="flex items-center gap-3">
                <span className="text-[11px] font-black text-brand-primary uppercase tracking-[0.28em]">
                  Friday Focus
                </span>
                <div className="h-px flex-1 bg-white/10" />
              </div>

              <div className="space-y-3">
                <h3 className="text-3xl sm:text-5xl font-black text-white tracking-tight leading-none">
                  The Sacred <span className="text-brand-primary">Jummah</span>
                </h3>
                <p className="text-slate-300 font-medium text-base max-w-md">
                  Today is the master of all days. A day of congregation, purification, and divine mercy.
                </p>
              </div>

              <div className="grid grid-cols-2 divide-x divide-white/10 border-y border-white/10 py-4">
                <div className="pr-4 space-y-1">
                  <p className="text-[11px] font-black text-brand-primary uppercase tracking-widest">Main Prayer</p>
                  <p className="text-xl sm:text-2xl font-black text-white">Jummah Salat</p>
                  <p className="text-xs font-semibold text-slate-400">Replaces Dhuhr</p>
                </div>
                <div className="pl-4 sm:pl-6 space-y-1">
                  <p className="text-[11px] font-black text-brand-primary uppercase tracking-widest">Timing</p>
                  <p className="text-xl sm:text-2xl font-black text-white font-mono tabular-nums">
                    {prayerData.find(p => p.id === 'jummah')?.time || prayerData.find(p => p.id === 'dhuhr')?.time || '--:--'}
                  </p>
                  <p className="text-xs font-semibold text-slate-400">Sermon & Prayer</p>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center gap-2.5 text-white">
                <Star size={18} className="text-brand-primary" fill="currentColor" />
                <h4 className="text-sm font-black uppercase tracking-[0.2em]">Friday Virtues</h4>
              </div>

              <div className="divide-y divide-white/[0.08]">
                {JUMMAH_HADITHS.slice(0, 3).map((hadith: any, i: number) => (
                  <div key={i} className="py-4 first:pt-1 last:pb-0 space-y-2">
                    <p className="text-sm font-medium text-slate-200 italic leading-relaxed">
                      "{hadith.text}"
                    </p>
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="font-bold text-brand-primary uppercase tracking-wider">— {hadith.source}</span>
                      <span className="font-semibold text-slate-400">{hadith.benefit}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Hero Stage with Sanctuary Celestial Backdrop & Circular Progress Ring */}
      <section className="relative rounded-3xl overflow-hidden border border-amber-400/25 shadow-2xl py-8 sm:py-10 px-4 flex flex-col items-center justify-center text-center space-y-5">
        <img
          src={sanctuaryClockBg}
          alt="Prayer sanctuary backdrop"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-[#05101b]/85 via-[#071828]/75 to-[#0b2019]/85 backdrop-blur-[1px]" />
        <div className="relative z-10 flex flex-col items-center justify-center space-y-5 w-full">
        <div className="relative flex items-center justify-center">
          <svg className="w-60 h-60 sm:w-72 sm:h-72 -rotate-90 transform" viewBox="0 0 300 300">
            <defs>
              <linearGradient id="prayerDynamicRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#10b981" />
                <stop offset="50%" stopColor="#f59e0b" />
                <stop offset="100%" stopColor="#ec4899" />
              </linearGradient>
            </defs>

            <circle
              cx="150"
              cy="150"
              r="125"
              className="stroke-white/10"
              strokeWidth="8"
              fill="none"
            />
            <circle
              cx="150"
              cy="150"
              r="112"
              className="stroke-white/[0.06]"
              strokeWidth="1"
              strokeDasharray="4 8"
              fill="none"
            />
            <motion.circle
              cx="150"
              cy="150"
              r="125"
              stroke="url(#prayerDynamicRingGrad)"
              strokeWidth="10"
              strokeLinecap="round"
              fill="none"
              strokeDasharray={785.4}
              strokeDashoffset={785.4 - (785.4 * Math.min(100, Math.max(2, progressPercent))) / 100}
              className="transition-all duration-1000 ease-out"
            />
            {(() => {
              const angle = (Math.min(100, Math.max(0, progressPercent)) / 100) * 360;
              const rad = (angle * Math.PI) / 180;
              const dotX = 150 + 125 * Math.cos(rad);
              const dotY = 150 + 125 * Math.sin(rad);
              return (
                <circle
                  cx={dotX}
                  cy={dotY}
                  r="6"
                  className="fill-amber-300"
                />
              );
            })()}
          </svg>

          <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-4">
            <span className="text-[10px] font-black uppercase tracking-[0.26em] text-amber-300 mb-1">
              Next Prayer
            </span>

            <h2 className="text-4xl md:text-5xl font-black text-white tracking-tight uppercase">
              {nextPrayer?.name || 'Loading...'}
            </h2>

            <div className="mt-1 font-mono font-black text-2xl md:text-3xl text-white tracking-tight tabular-nums">
              {String(detailedCountdown.hours).padStart(2, '0')}:{String(detailedCountdown.mins).padStart(2, '0')}:{String(detailedCountdown.secs).padStart(2, '0')}
            </div>

            <p className="text-xs font-bold text-slate-400 mt-1 uppercase tracking-wider tabular-nums">
              at {nextPrayer?.time} · {Math.round(100 - progressPercent)}% left
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-slate-200 font-bold uppercase tracking-widest text-[11px]">
          <MapPin size={14} className="text-emerald-400 shrink-0" />
          <span>{location}</span>
          {timeLeft && <span className="text-amber-300/80 hidden sm:inline">· {timeLeft} remaining</span>}
        </div>
        </div>
      </section>

      {/* Daily Schedule Cards */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg sm:text-xl font-black text-white flex items-center gap-2.5">
            <Calendar size={20} className="text-brand-primary shrink-0" />
            <span>Daily Schedule</span>
          </h3>
          <span className="text-[11px] font-black text-slate-400 uppercase tracking-widest">
            Today&apos;s Timings
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
          {loading ? (
            Array(6).fill(0).map((_, i) => (
              <div key={i} className="h-24 rounded-2xl bg-brand-sidebar/60 border border-white/10 px-4 py-5" />
            ))
          ) : (
            prayerData.map((prayer) => {
              const isNext = nextPrayer?.id === prayer.id;
              return (
                <div
                  key={prayer.id}
                  className={`py-5 px-3 rounded-2xl border text-center transition-all shadow-lg ${
                    isNext
                      ? 'bg-gradient-to-br from-amber-500/20 via-brand-sidebar/90 to-brand-depth/95 border-amber-400/50'
                      : 'bg-gradient-to-br from-brand-sidebar/80 via-[#081b28]/75 to-brand-depth/90 border-white/10'
                  }`}
                >
                  <p className={`text-[11px] font-black uppercase tracking-widest mb-1.5 ${
                    isNext ? 'text-amber-300' : 'text-slate-400'
                  }`}>
                    {prayer.name}
                  </p>
                  <p className={`text-xl sm:text-2xl font-black font-mono tabular-nums ${
                    isNext ? 'text-amber-300' : 'text-white'
                  }`}>
                    {prayer.time}
                  </p>
                  {isNext && (
                    <div className="mt-2 flex items-center justify-center gap-1.5">
                      <span className="text-[10px] font-black uppercase tracking-widest text-emerald-400 tabular-nums">
                        Next · {Math.round(100 - progressPercent)}%
                      </span>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </section>

      {/* Closed-App Athan Calls Container */}
      <section className="p-6 sm:p-7 rounded-3xl bg-gradient-to-br from-brand-sidebar/85 via-[#071926]/80 to-brand-depth/95 border border-white/10 shadow-2xl space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2.5 flex-wrap">
              <ShieldCheck size={20} className="text-brand-primary shrink-0" />
              <h3 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                Closed-App Athan Calls
              </h3>
              <span className="text-[10px] font-black tracking-wider uppercase text-emerald-400">
                · Lockscreen Active
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-300 font-medium max-w-xl">
              Receive the sacred Call to Prayer with real audio alerts on your lockscreen even when Sanctuary is closed or your device is asleep.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => setShowClosedAppGuide(!showClosedAppGuide)}
              className="px-4 py-2.5 text-slate-300 hover:text-white border border-white/15 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer min-h-[40px]"
            >
              <Info size={14} className="text-brand-primary" />
              <span>{showClosedAppGuide ? 'Hide Guide' : 'Setup Guide'}</span>
            </button>

            <button
              onClick={startClosedAppTest}
              disabled={testCountdown !== null}
              className={`px-5 py-2.5 rounded-xl text-xs font-black flex items-center gap-2 transition-all cursor-pointer min-h-[40px] ${
                testCountdown !== null
                  ? 'bg-amber-500 text-black'
                  : 'bg-brand-primary hover:opacity-90 text-brand-depth active:scale-95'
              }`}
            >
              <Smartphone size={15} />
              <span>
                {testCountdown !== null
                  ? `Lock Screen Now (${testCountdown}s)`
                  : 'Test Closed-App Call'}
              </span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-white/10 pt-2">
          <div className="py-3 md:py-0 md:pr-6 flex items-start gap-3">
            <Sparkles size={16} className="text-amber-400 shrink-0 mt-0.5" />
            <div className="space-y-0.5">
              <h4 className="text-xs font-bold text-white">Instant Lockscreen Actions</h4>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                Tap directly into the Adhan player, Qibla compass, or fast prayer log without searching through apps.
              </p>
            </div>
          </div>

          <div className="py-3 md:py-0 md:px-6 flex items-start gap-3">
            <Zap size={16} className="text-emerald-400 shrink-0 mt-0.5" />
            <div className="space-y-0.5">
              <h4 className="text-xs font-bold text-white">+50 Hasanat on Every Swalah</h4>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                Recite the authentic Sunnah Du&apos;a after Adhan with voice assistance to claim Hasanat & boost your spiritual streak.
              </p>
            </div>
          </div>

          <div className="py-3 md:py-0 md:pl-6 flex items-start gap-3">
            <Volume2 size={16} className="text-purple-400 shrink-0 mt-0.5" />
            <div className="space-y-0.5">
              <h4 className="text-xs font-bold text-white">Offline Service Worker Audio</h4>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                Scheduled in your browser&apos;s persistent Service Worker daemon to sound even when internet drops.
              </p>
            </div>
          </div>
        </div>

        <AnimatePresence>
          {showClosedAppGuide && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="pt-4 border-t border-white/10 space-y-3 text-xs text-slate-300 overflow-hidden"
            >
              <h4 className="text-xs font-black text-amber-300 uppercase tracking-wider flex items-center gap-2">
                <Smartphone size={14} /> How to Ensure Reliable Closed-App Calls ({notificationPerm === 'granted' ? 'Permitted' : 'Tap Test to Enable'})
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-1">
                  <p className="font-bold text-white">For iPhone & iPad (iOS)</p>
                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    1. Tap the <strong>Share button</strong> in Safari.<br />
                    2. Choose <strong>&quot;Add to Home Screen&quot;</strong>.<br />
                    3. Open Sanctuary from your Home Screen for lockscreen Athan alerts.
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="font-bold text-white">For Android & Chrome</p>
                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    1. Allow <strong>Notification & Sound</strong> permissions when prompted.<br />
                    2. Set Battery to <strong>&quot;Unrestricted&quot;</strong> in Android App settings.<br />
                    3. Install the app to your Home Screen for instant lockscreen wake.
                  </p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      {/* Tahajjud (Night Vigil) & White Days (Ayyam al-Beed) Alarms Hub */}
      {(() => {
        const maghribTime = prayerData.find(p => p.id === 'Maghrib')?.time || '18:30';
        const fajrTime = prayerData.find(p => p.id === 'Fajr')?.time || '05:15';
        const tahajjudInfo = calculateTahajjudTimings(maghribTime, fajrTime);

        return (
          <section className="space-y-8 pb-10 border-b border-white/10">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
              <div>
                <h3 className="text-2xl md:text-3xl font-black text-white tracking-tight flex items-center gap-2.5">
                  <Moon className="text-purple-400 shrink-0" size={24} />
                  <span>Sacred Alarms & Voluntary Devotions</span>
                </h3>
                <p className="text-slate-400 text-sm font-medium mt-1">
                  Automatic lockscreen wake alerts for Tahajjud & Sunnah White Days fasts
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Column 1: Tahajjud (Night Vigil & Last Third of Night) */}
              <div id="tour-tahajjud-hub" className="p-6 sm:p-7 rounded-3xl bg-gradient-to-br from-purple-950/60 via-brand-sidebar/85 to-brand-depth/95 border border-purple-400/25 shadow-2xl space-y-6">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <Moon size={22} className="text-purple-300 shrink-0" />
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className="text-xl font-black text-white tracking-tight">Tahajjud Vigil</h4>
                        {tahajjudInfo.isLastThirdNow && (
                          <span className="text-[10px] font-black uppercase tracking-wider text-emerald-400">
                            · Active Right Now
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-purple-200/70 font-medium">Last 1/3 of the Night & Qiyam</p>
                    </div>
                  </div>

                  <button
                    onClick={handleToggleTahajjudAlarm}
                    className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all flex items-center gap-2 border cursor-pointer min-h-[40px] ${
                      tahajjudAlarmEnabled
                        ? 'bg-purple-500 text-white border-purple-400'
                        : 'text-slate-300 border-white/15 hover:text-white'
                    }`}
                  >
                    <Bell size={14} />
                    {tahajjudAlarmEnabled ? 'Alarm ON' : 'Alarm OFF'}
                  </button>
                </div>

                {/* Live Tahajjud Countdown */}
                {(() => {
                  const now = new Date();
                  const targetTime = tahajjudInfo.startTime;
                  const isDuringNight = tahajjudInfo.isLastThirdNow;
                  let diffMs = 0;

                  if (isDuringNight) {
                    const [fH, fM] = fajrTime.split(':').map(Number);
                    const fajrD = new Date(now);
                    fajrD.setHours(fH, fM, 0, 0);
                    if (fajrD <= now) fajrD.setDate(fajrD.getDate() + 1);
                    diffMs = Math.max(0, fajrD.getTime() - now.getTime());
                  } else {
                    if (targetTime.getTime() <= now.getTime()) {
                      const nextTarget = new Date(targetTime);
                      nextTarget.setDate(nextTarget.getDate() + 1);
                      diffMs = Math.max(0, nextTarget.getTime() - now.getTime());
                    } else {
                      diffMs = Math.max(0, targetTime.getTime() - now.getTime());
                    }
                  }

                  const cdHours = Math.floor(diffMs / (1000 * 60 * 60));
                  const cdMins = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
                  const cdSecs = Math.floor((diffMs % (1000 * 60)) / 1000);
                  const snoozeInfo = TahajjudAlarmService.getSnoozeInfo();

                  return (
                    <div className="py-4 border-y border-white/10 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-black uppercase tracking-widest text-purple-300 flex items-center gap-1.5">
                          <Clock size={12} className="text-amber-400" />
                          {isDuringNight ? 'Active Tahajjud Window' : 'Countdown to Next Tahajjud'}
                        </span>
                        {snoozeInfo.isSnoozed && (
                          <span className="text-[10px] font-bold text-amber-300 flex items-center gap-1">
                            <Clock size={10} /> Snoozed ({snoozeInfo.minutes}m)
                          </span>
                        )}
                      </div>

                      <div className="flex items-baseline justify-between flex-wrap gap-2">
                        <div className="flex items-baseline gap-1 font-mono tabular-nums">
                          <span className="text-3xl font-black text-white">{String(cdHours).padStart(2, '0')}</span>
                          <span className="text-xs font-bold text-purple-300 mr-1">h</span>
                          <span className="text-3xl font-black text-white">{String(cdMins).padStart(2, '0')}</span>
                          <span className="text-xs font-bold text-purple-300 mr-1">m</span>
                          <span className="text-2xl font-bold text-purple-300/80">{String(cdSecs).padStart(2, '0')}</span>
                          <span className="text-xs font-bold text-purple-300/80">s</span>
                        </div>
                        <span className="text-xs font-medium text-purple-200/75">
                          {isDuringNight ? `Until Fajr at ${fajrTime}` : `Begins at ${tahajjudInfo.startTimeStr}`}
                        </span>
                      </div>
                    </div>
                  );
                })()}

                <div className="grid grid-cols-2 divide-x divide-white/10">
                  <div className="pr-4 space-y-0.5">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Tahajjud Begins</span>
                    <p className="text-2xl font-black text-purple-300 font-mono tabular-nums">{tahajjudInfo.startTimeStr}</p>
                    <p className="text-[10px] text-slate-500">Optimal prayer window</p>
                  </div>
                  <div className="pl-4 space-y-0.5">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Islamic Midnight</span>
                    <p className="text-2xl font-black text-slate-200 font-mono tabular-nums">{tahajjudInfo.midnightTimeStr}</p>
                    <p className="text-[10px] text-slate-500">Halfway point of night</p>
                  </div>
                </div>

                {/* Alarm Timing Trigger Picker */}
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                    Alarm Wake-up Window
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {[
                      { id: 'last_third', label: 'Last 1/3 Start' },
                      { id: '60_min_before_fajr', label: '60m pre-Fajr' },
                      { id: '45_min_before_fajr', label: '45m pre-Fajr' },
                      { id: '30_min_before_fajr', label: '30m pre-Fajr' }
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        onClick={() => handleChangeTahajjudOffset(opt.id)}
                        className={`py-2 px-2.5 text-[11px] font-bold text-center transition-all border-b-2 cursor-pointer min-h-[38px] ${
                          tahajjudOffset === opt.id
                            ? 'border-purple-400 text-purple-200 font-black'
                            : 'border-white/10 text-slate-400 hover:text-white'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Alarm Tone Sound Selector */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                      Wake Sound Tone
                    </label>
                    <button
                      onClick={() => handlePreviewTahajjudSound(tahajjudSound)}
                      className="text-xs text-purple-300 hover:text-purple-200 font-bold flex items-center gap-1.5 transition-colors cursor-pointer min-h-[36px]"
                    >
                      <Volume2 size={13} />
                      <span>{isPlayingChimePreview ? 'Stop Preview' : 'Preview Tone'}</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {[
                      { id: 'noor_chime', label: 'Noor Chime' },
                      { id: 'madinah_melody', label: 'Madinah Dawn' },
                      { id: 'makkah_dawn', label: 'Makkah Subh' },
                      { id: 'gentle_breeze', label: 'Serene Breeze' },
                      { id: 'golden_adhan', label: 'Golden Adhan' },
                      { id: 'tranquil_ney', label: 'Sufi Ney' },
                      { id: 'desert_dawn', label: 'Desert Birds' },
                      { id: 'custom', label: 'Custom Audio' }
                    ].map((tone) => (
                      <button
                        key={tone.id}
                        onClick={() => {
                          handleChangeTahajjudSound(tone.id);
                          if (tone.id !== 'custom') {
                            handlePreviewTahajjudSound(tone.id);
                          }
                        }}
                        className={`py-2 px-2 text-[11px] font-bold text-center transition-all border-b-2 cursor-pointer min-h-[38px] ${
                          tahajjudSound === tone.id
                            ? 'border-purple-400 text-white font-black'
                            : 'border-white/10 text-slate-400 hover:text-white'
                        }`}
                      >
                        {tone.label}
                      </button>
                    ))}
                  </div>

                  {tahajjudSound === 'custom' && (
                    <div className="pt-2 space-y-2.5 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-purple-200">Custom Alarm Audio File / URL</span>
                        {tahajjudCustomName && (
                          <span className="text-[11px] text-purple-300 truncate max-w-[160px]">
                            {tahajjudCustomName}
                          </span>
                        )}
                      </div>

                      <div className="flex flex-col sm:flex-row gap-2">
                        <label className="flex-1 px-3 py-2 border border-purple-500/30 rounded-xl cursor-pointer flex items-center justify-center gap-2 text-[11px] font-semibold text-purple-200 hover:bg-purple-500/10 transition-colors min-h-[40px]">
                          <Upload size={13} />
                          <span>{tahajjudCustomName ? 'Change File' : 'Upload Audio'}</span>
                          <input
                            type="file"
                            accept="audio/*"
                            onChange={handleCustomAudioFileUpload}
                            className="hidden"
                          />
                        </label>

                        <input
                          type="url"
                          placeholder="Or paste direct audio URL..."
                          value={tahajjudCustomUrl.startsWith('data:') ? '' : tahajjudCustomUrl}
                          onChange={(e) => handleCustomAudioUrlSave(e.target.value)}
                          className="flex-[1.5] bg-transparent border-b border-white/20 px-2 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-purple-400"
                        />
                      </div>
                    </div>
                  )}
                </div>

                <p className="text-xs text-purple-200/80 italic leading-relaxed flex items-start gap-2.5 pt-1">
                  <Quote size={14} className="text-purple-400 shrink-0 mt-0.5" />
                  <span>
                    &quot;Our Lord descends every night to the lowest heaven when the last third of the night remains, saying: &apos;Who is calling upon Me that I may answer him?&apos;&quot; (Sahih Bukhari)
                  </span>
                </p>

                <div className="flex items-center justify-between flex-wrap gap-2 pt-1">
                  <button
                    onClick={handleTestTahajjud}
                    disabled={testingTahajjud}
                    className="px-4 py-2.5 border border-purple-500/40 text-purple-200 hover:bg-purple-500/15 rounded-xl text-xs font-bold transition-all flex items-center gap-2 active:scale-95 disabled:opacity-50 cursor-pointer min-h-[40px]"
                  >
                    {testingTahajjud ? <Loader2 size={13} className="animate-spin" /> : <Smartphone size={13} />}
                    {testingTahajjud ? 'Triggering Alarm...' : 'Test Tahajjud Wake Alarm'}
                  </button>
                  <span className="text-[11px] text-emerald-400 font-bold flex items-center gap-1">
                    <Sparkles size={12} /> Armed
                  </span>
                </div>
              </div>

              {/* Column 2: White Days (Ayyam al-Beed) Sunnah Fasting Hub */}
              <div className="p-6 sm:p-7 rounded-3xl bg-gradient-to-br from-amber-950/45 via-brand-sidebar/85 to-brand-depth/95 border border-amber-400/25 shadow-2xl space-y-6">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <Flame size={22} className="text-amber-400 shrink-0" />
                    <div>
                      <h4 className="text-xl font-black text-white tracking-tight">White Days Fasting</h4>
                      <p className="text-xs text-amber-200/70 font-medium">
                        Ayyam al-Beed (13th, 14th, 15th {whiteDaysData.currentHijriMonthName})
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={handleToggleWhiteDaysAlarm}
                    className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all flex items-center gap-2 border cursor-pointer min-h-[40px] ${
                      whiteDaysAlarmEnabled
                        ? 'bg-amber-500 text-black border-amber-400'
                        : 'text-slate-300 border-white/15 hover:text-white'
                    }`}
                  >
                    <Bell size={14} />
                    {whiteDaysAlarmEnabled ? 'Alarms ON' : 'Alarms OFF'}
                  </button>
                </div>

                {/* 3-Day Early Alert Toggle Row */}
                <div className="py-3 border-y border-white/10 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <Calendar size={15} className="text-amber-400 shrink-0" />
                    <div>
                      <p className="text-xs font-bold text-white">3-Day Advance Early Alerts</p>
                      <p className="text-[11px] text-slate-400">Reminders 3d, 2d, and 1d before White Days arrive</p>
                    </div>
                  </div>
                  <button
                    onClick={handleToggleWhiteDaysAdvance}
                    className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all border cursor-pointer min-h-[36px] ${
                      whiteDaysAdvanceAlerts
                        ? 'bg-amber-400/20 text-amber-300 border-amber-400/40'
                        : 'text-slate-400 border-white/15'
                    }`}
                  >
                    {whiteDaysAdvanceAlerts ? 'Active (T-3)' : 'Off'}
                  </button>
                </div>

                {/* 3 White Days Strip */}
                <div className="grid grid-cols-3 divide-x divide-white/10 border-b border-white/10 pb-4">
                  {whiteDaysData.currentMonthDays.map((day, idx) => (
                    <div
                      key={`whiteday-${day.hijriDay}-${day.dateStr || idx}`}
                      className={`px-2 py-2 text-center ${
                        day.isToday ? 'border-b-2 border-amber-400' : ''
                      }`}
                    >
                      <span className="text-[10px] font-black uppercase tracking-wider text-amber-300 block mb-1">
                        {day.hijriDay}th Hijri
                      </span>
                      <p className="text-xs font-bold text-white leading-snug">{day.dateStr.split(',')[0]}</p>
                      <p className="text-[10px] text-slate-400">{day.dateStr.split(',')[1]}</p>
                      <span className={`mt-1.5 inline-block text-[10px] font-black uppercase ${
                        day.isToday
                          ? 'text-amber-400'
                          : day.isTomorrow
                          ? 'text-amber-300'
                          : day.daysRemaining > 0
                          ? 'text-slate-400'
                          : 'text-slate-600'
                      }`}>
                        {day.isToday ? 'Today!' : day.isTomorrow ? 'Tomorrow' : day.daysRemaining > 0 ? `In ${day.daysRemaining}d` : 'Passed'}
                      </span>
                    </div>
                  ))}
                </div>

                <p className="text-xs text-amber-200/80 italic leading-relaxed flex items-start gap-2.5">
                  <Award size={15} className="text-amber-400 shrink-0 mt-0.5" />
                  <span>
                    &quot;Fasting three days of each month (13th, 14th, and 15th) is equivalent to fasting the entire lifetime.&quot; (Sunan an-Nasa&apos;i)
                  </span>
                </p>

                <div className="flex items-center justify-between flex-wrap gap-2 pt-1">
                  <button
                    onClick={handleTestWhiteDays}
                    disabled={testingWhiteDays}
                    className="px-4 py-2.5 border border-amber-500/35 text-amber-300 hover:bg-amber-500/10 rounded-xl text-xs font-bold transition-all flex items-center gap-2 active:scale-95 disabled:opacity-50 cursor-pointer min-h-[40px]"
                  >
                    {testingWhiteDays ? <Loader2 size={13} className="animate-spin" /> : <Smartphone size={13} />}
                    {testingWhiteDays ? 'Testing Alarm...' : 'Test White Days Lockscreen Alert'}
                  </button>
                  <span className="text-[11px] text-emerald-400 font-bold flex items-center gap-1">
                    <Sparkles size={12} /> 3-Day Countdown
                  </span>
                </div>
              </div>
            </div>
          </section>
        );
      })()}

      {/* Adhan Gallery */}
      <section className="space-y-8 pb-10 border-b border-white/10">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-2xl sm:text-3xl font-black text-white tracking-tight">The Infinite Echo</h3>
            <p className="text-slate-400 text-sm font-medium">Sacred calls to prayer from the world&apos;s epicenters</p>
          </div>
          <Globe size={26} className="text-brand-primary/50 shrink-0" />
        </div>

        {/* Custom Adhan Open Strip */}
        <div className="pb-6 border-b border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex-1 space-y-2">
            <p className="text-[10px] font-black text-brand-primary uppercase tracking-[0.25em]">
              Personal Channel · Custom Adhan URL
            </p>
            <input
              type="url"
              placeholder="Paste Adhan audio URL (mp3 / wav)..."
              value={customUrl || ''}
              onChange={(e) => setCustomUrl(e.target.value)}
              className="w-full max-w-lg bg-transparent border-b border-white/20 py-2 text-sm text-white placeholder:text-slate-500 outline-none focus:border-brand-primary transition-colors"
            />
            {!isCustomValid && customUrl && (
              <p className="text-[10px] text-red-400 font-bold uppercase tracking-wider">Invalid audio link</p>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              disabled={!isCustomValid}
              onClick={() => handleSelect('custom')}
              className={`w-10 h-10 rounded-full flex items-center justify-center transition-all border cursor-pointer ${
                selectedAdhanId === 'custom'
                  ? 'bg-brand-primary text-brand-depth border-brand-primary'
                  : 'text-slate-400 hover:text-white border-white/15'
              } ${!isCustomValid && 'opacity-30 cursor-not-allowed'}`}
              title="Select as Primary Adhan"
            >
              <CheckCircle2 size={18} />
            </button>
            <button
              disabled={!isCustomValid}
              onClick={() => handleDownload({ id: 'custom', title: 'Custom', audioUrl: customUrl })}
              className={`w-10 h-10 rounded-full flex items-center justify-center transition-all text-slate-400 hover:text-white border border-white/15 cursor-pointer ${!isCustomValid && 'opacity-30 cursor-not-allowed'}`}
              title="Download Custom Adhan"
            >
              <Download size={18} />
            </button>
            <button
              disabled={!isCustomValid}
              onClick={() => toggleAdhan('custom', customUrl)}
              className={`w-11 h-11 rounded-full flex items-center justify-center transition-all cursor-pointer ${
                isCustomValid
                  ? 'bg-brand-primary text-brand-depth hover:opacity-90'
                  : 'text-slate-600 border border-white/10 cursor-not-allowed'
              }`}
              title="Play Custom Adhan"
            >
              {playingAdhan === 'custom' ? <Pause size={20} fill="currentColor" /> : <Play size={20} fill="currentColor" />}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {ADHAN_SOUNDS.map((adhan) => (
            <div
              key={adhan.id}
              className="group relative h-60 rounded-2xl overflow-hidden"
            >
              <img src={adhan.image} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" alt="" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-black/15" />

              <div className="absolute inset-0 p-5 flex flex-col justify-between">
                <div className="flex justify-end items-start gap-2">
                  <button
                    onClick={() => handleSelect(adhan.id)}
                    className={`w-10 h-10 rounded-full flex items-center justify-center transition-all border cursor-pointer ${
                      selectedAdhanId === adhan.id
                        ? 'bg-brand-primary text-brand-depth border-brand-primary'
                        : 'bg-black/40 text-white border-white/25 hover:bg-black/60'
                    }`}
                    title="Select as Primary Adhan"
                  >
                    <CheckCircle2 size={17} />
                  </button>
                  <button
                    onClick={() => handleDownload(adhan)}
                    className="w-10 h-10 bg-black/40 text-white border border-white/25 rounded-full flex items-center justify-center hover:bg-black/60 transition-all cursor-pointer"
                    title="Download Adhan"
                  >
                    <Download size={17} />
                  </button>
                  <button
                    onClick={() => toggleAdhan(adhan.id, adhan.audioUrl)}
                    className="w-11 h-11 bg-brand-primary text-brand-depth rounded-full flex items-center justify-center shadow-lg transition-transform active:scale-95 cursor-pointer"
                    title="Play Adhan"
                  >
                    {playingAdhan === adhan.id ? <Pause size={20} fill="currentColor" /> : <Play size={20} fill="currentColor" />}
                  </button>
                </div>

                <div className="space-y-1.5">
                  <p className="text-[10px] font-black text-brand-primary uppercase tracking-[0.25em]">{adhan.location}</p>
                  <h4 className="text-xl font-black text-white tracking-tight">{adhan.title}</h4>
                  {playingAdhan === adhan.id && (
                    <div className="pt-1.5">
                      <WaveformVisualizer
                        audioElement={audioRef.current}
                        isPlaying={playingAdhan === adhan.id && !audioRef.current?.paused}
                        theme="adhan"
                        height={24}
                      />
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Precision Location Sync & Test Center */}
      <section className="pt-2">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Location Configuration Panel */}
          <div className="p-6 sm:p-7 rounded-3xl bg-gradient-to-br from-brand-sidebar/85 via-[#071926]/80 to-brand-depth/95 border border-white/10 shadow-xl space-y-6">
            <div className="flex items-center gap-3">
              <MapPin size={22} className="text-brand-primary shrink-0" />
              <div>
                <h4 className="text-xl font-black text-white">Precision Location Sync</h4>
                <p className="text-xs text-slate-400">Align your sanctuary timings with your local horizon</p>
              </div>
            </div>

            <div className="grid grid-cols-2 border-b border-white/10">
              <button
                onClick={() => {
                  setLocationMode('auto');
                  fetchPrayerTimes('auto');
                }}
                className={`py-3 text-xs font-black uppercase tracking-wider transition-all border-b-2 cursor-pointer ${
                  locationMode === 'auto'
                    ? 'border-brand-primary text-brand-primary'
                    : 'border-transparent text-slate-400 hover:text-white'
                }`}
              >
                Automatic GPS
              </button>
              <button
                onClick={() => {
                  setLocationMode('manual');
                  localStorage.setItem('prayer-location-mode', 'manual');
                }}
                className={`py-3 text-xs font-black uppercase tracking-wider transition-all border-b-2 cursor-pointer ${
                  locationMode === 'manual'
                    ? 'border-brand-primary text-brand-primary'
                    : 'border-transparent text-slate-400 hover:text-white'
                }`}
              >
                Custom City
              </button>
            </div>

            <AnimatePresence mode="wait">
              {locationMode === 'manual' ? (
                <motion.div
                  key="manual-panel"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-4"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">City Name</label>
                      <input
                        type="text"
                        placeholder="e.g. Chicago"
                        value={inputCity || ''}
                        onChange={(e) => setInputCity(e.target.value)}
                        className="w-full bg-transparent border-b border-white/20 py-2.5 text-sm text-white placeholder:text-slate-600 outline-none focus:border-brand-primary transition-all font-semibold"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Country Name</label>
                      <input
                        type="text"
                        placeholder="e.g. USA"
                        value={inputCountry || ''}
                        onChange={(e) => setInputCountry(e.target.value)}
                        className="w-full bg-transparent border-b border-white/20 py-2.5 text-sm text-white placeholder:text-slate-600 outline-none focus:border-brand-primary transition-all font-semibold"
                      />
                    </div>
                  </div>

                  <button
                    onClick={() => fetchPrayerTimes('manual', inputCity, inputCountry)}
                    className="w-full py-3.5 bg-brand-primary text-brand-depth rounded-xl font-black text-xs uppercase tracking-[0.2em] hover:opacity-90 active:scale-[0.98] transition-all cursor-pointer min-h-[44px]"
                  >
                    Sync Manual City Timings
                  </button>
                </motion.div>
              ) : (
                <motion.div
                  key="auto-panel"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="py-4 space-y-4"
                >
                  <p className="text-xs text-slate-400 font-medium leading-relaxed">
                    Sanctuary is currently fetching timings using GPS sensors to discover local horizons.
                  </p>
                  <div className="flex items-center gap-2 text-brand-primary font-black text-xs uppercase tracking-widest">
                    <MapPin size={14} />
                    <span>Active Location: {location}</span>
                  </div>
                  <button
                    onClick={() => fetchPrayerTimes('auto')}
                    className="px-6 py-2.5 border border-white/15 text-white rounded-xl text-xs font-black uppercase tracking-wider hover:bg-white/5 active:scale-95 transition-all cursor-pointer min-h-[40px]"
                  >
                    Recalibrate GPS
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Adhan Voice Alert Testing Center */}
          <div className="p-6 sm:p-7 rounded-3xl bg-gradient-to-br from-brand-sidebar/85 via-[#071926]/80 to-brand-depth/95 border border-white/10 shadow-xl space-y-6 flex flex-col justify-between">
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <BellRing size={22} className="text-brand-primary shrink-0" />
                <div>
                  <h4 className="text-xl font-black text-white">Adhan Voice Testing Center</h4>
                  <p className="text-xs text-slate-400">Ensure background voice alerts work perfectly</p>
                </div>
              </div>

              <p className="text-xs text-slate-400 leading-relaxed font-medium">
                Tap below to verify that your selected Adhan voice plays properly and that browser permissions are enabled.
              </p>
            </div>

            <div className="space-y-3 pt-2">
              <button
                onClick={testAdhanNotification}
                disabled={testingAdhan}
                className={`w-full py-3.5 rounded-xl text-xs font-black uppercase tracking-[0.2em] transition-all flex items-center justify-center gap-2.5 cursor-pointer min-h-[44px] ${
                  testingAdhan
                    ? 'bg-brand-primary/20 text-brand-primary cursor-not-allowed border border-brand-primary/20'
                    : 'bg-brand-primary text-brand-depth hover:opacity-90 active:scale-[0.98]'
                }`}
              >
                {testingAdhan ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    Playing Test Adhan...
                  </>
                ) : (
                  <>
                    <Volume2 size={16} />
                    Test Voice Alerts & Notifications
                  </>
                )}
              </button>

              {testingAdhan && (
                <div className="py-2">
                  <WaveformVisualizer
                    audioElement={audioRef.current}
                    isPlaying={testingAdhan && !audioRef.current?.paused}
                    theme="adhan"
                    height={30}
                  />
                </div>
              )}

              <div className="text-[11px] text-slate-400 font-bold uppercase tracking-widest text-center flex items-center justify-center gap-2">
                <span>Reminders Status:</span>
                <span className="text-brand-primary font-black">Active & Ready</span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
