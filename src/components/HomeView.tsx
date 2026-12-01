import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import moment from 'moment-hijri';
import { 
  Sunrise, 
  Sun, 
  Sunset, 
  Moon, 
  Quote,
  Bell,
  ArrowRight,
  BookOpen,
  Sparkles,
  CloudSun,
  MapPin,
  Flame,
  Heart,
  Star,
  Check,
  Activity,
  RotateCcw,
  Plus,
  Volume2,
  Pause,
  Play,
  Share2,
  ZoomIn,
  ChevronLeft,
  ChevronRight,
  VolumeX,
  GraduationCap,
  Clock,
  Calendar,
  MessageCircle,
  Send,
  Trash2,
  Users,
  X
} from 'lucide-react';
import { IslamicWisdomService, IslamicTeachingItem, WisdomComment } from '../services/islamicWisdomService.ts';
import { ALL_NAMES_OF_ALLAH, NameOfAllah } from '../data/namesOfAllahData.ts';
import { getDailyHadith } from '../data/hadiths.ts';
import { getDailyQuoteForDate, DailyQuoteItem } from '../data/dailyQuotesData.ts';
import { dailyWisdomService, WisdomMode, DailyWisdomSummary } from '../services/dailyWisdomService.ts';
import {
  DailyWisdomSocialService,
  DailyWisdomEngagement,
  DailyWisdomComment,
  WisdomReactionType,
  getDailyWisdomDocId
} from '../services/dailyWisdomSocialService.ts';
import { AdminConfigService } from '../services/adminConfigService.ts';
import { shareService } from '../services/shareService.ts';
import { getPrayerTimes, formatTime, PrayerTimeData } from '../services/prayerService.ts';
import { VoiceService } from '../services/voiceService.ts';
import RamadanHub from './RamadanHub.tsx';
import RamadanGoldenParticles from './RamadanGoldenParticles.tsx';
import RamadanCountdownWidget from './RamadanCountdownWidget.tsx';
import WhiteDaysWidget from './WhiteDaysWidget.tsx';
import { getRamadanStatus, getUpcomingWhiteDays } from '../services/islamicScheduleService.ts';
import { 
  fetchDailyBanner, 
  getSynchronousDailyBannerFallback, 
  DailyBannerData 
} from '../services/dailyBannerService.ts';
import { MediaLightboxModal } from './MediaLightboxModal.tsx';
import MindEasingHopeBeacon from './MindEasingHopeBeacon.tsx';
import QuickSanctuaryExplorer from './QuickSanctuaryExplorer.tsx';
import sanctuaryClockBg from '../assets/images/sanctuary_clock_bg_1795771954680.jpg';

// Comprehensive Hijri Month metadata with English transliteration, meaning, and sacred status
const HIJRI_MONTHS_MAP: Record<number, { en: string; ar: string; meaning: string; sacred: boolean }> = {
  1: { en: 'Muharram', ar: 'مُحَرَّم', meaning: 'The Sacred Month of Peace', sacred: true },
  2: { en: 'Safar', ar: 'صَفَر', meaning: 'The Month of Journey', sacred: false },
  3: { en: 'Rabi\' al-Awwal', ar: 'رَبِيع ٱلْأَوَّل', meaning: 'Birth of Prophet Muhammad ﷺ', sacred: false },
  4: { en: 'Rabi\' al-Thani', ar: 'رَبِيع ٱلثَّانِي', meaning: 'The Second Spring of Barakah', sacred: false },
  5: { en: 'Jumada al-Ula', ar: 'جُمَادَىٰ ٱلْأُولَىٰ', meaning: 'The First Land of Resilience', sacred: false },
  6: { en: 'Jumada al-Akhirah', ar: 'جُمَادَىٰ ٱلْآخِرَة', meaning: 'The Final Land of Reflection', sacred: false },
  7: { en: 'Rajab', ar: 'رَجَب', meaning: 'The Sacred Month of Isra & Mi\'raj', sacred: true },
  8: { en: 'Sha\'ban', ar: 'شَعْبَان', meaning: 'The Month of Preparation for Fasting', sacred: false },
  9: { en: 'Ramadan', ar: 'رَمَضَان', meaning: 'The Holy Month of Fasting & Quran', sacred: true },
  10: { en: 'Shawwal', ar: 'شَوَّال', meaning: 'The Month of Eid ul-Fitr & Rejoicing', sacred: false },
  11: { en: 'Dhu al-Qi\'dah', ar: 'ذُو ٱلْقَعْدَة', meaning: 'The Sacred Month of Rest', sacred: true },
  12: { en: 'Dhu al-Hijjah', ar: 'ذُو ٱلْحِجَّة', meaning: 'The Sacred Month of Hajj & Eid al-Adha', sacred: true }
};

const ISLAMIC_WEEKDAYS: Record<number, { en: string; ar: string; title: string }> = {
  0: { en: 'Sunday', ar: 'الأَحَد', title: 'Yawm al-Ahad (The First Day)' },
  1: { en: 'Monday', ar: 'الاِثْنَيْن', title: 'Yawm al-Ithnayn (Sunnah Fasting Day)' },
  2: { en: 'Tuesday', ar: 'الثُّلَاثَاء', title: 'Yawm ath-Thulatha' },
  3: { en: 'Wednesday', ar: 'الأَرْبِعَاء', title: 'Yawm al-Arbi\'a' },
  4: { en: 'Thursday', ar: 'الخَمِيس', title: 'Yawm al-Khamis (Eve of Jummah)' },
  5: { en: 'Friday', ar: 'الجُمُعَة', title: 'Yawm al-Jumu\'ah (Blessed Master of Days)' },
  6: { en: 'Saturday', ar: 'السَّبْت', title: 'Yawm as-Sabt' }
};

interface HomeViewProps {
  onNavigate: (tab: string, extra?: any) => void;
  hasanat?: number;
  level?: number;
  rank?: string;
  levelProgress?: number;
  versesRead: number;
  duaCount: number;
  streak: number;
  topUserId?: string | null;
  currentUser?: any;
  updateStreak?: () => void;
  lastInteractionAt?: number;
  addHasanat?: (amount: number) => void;
  isPremium?: boolean;
  onShowPremium?: () => void;
}

export default function HomeView({ 
  onNavigate,
  hasanat = 0,
  level = 1,
  rank = 'Seeker',
  levelProgress = 0,
  versesRead = 0,
  duaCount = 0,
  streak = 0,
  topUserId = null,
  currentUser = null,
  updateStreak,
  lastInteractionAt,
  addHasanat,
  isPremium = false,
  onShowPremium
}: HomeViewProps) {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [location, setLocation] = useState<{lat: number, lng: number} | null>(null);
  const [prayerData, setPrayerData] = useState<PrayerTimeData | null>(null);
  const [lastRead, setLastRead] = useState<any>(null);

  // 🖼️ Media Lightbox Modal State
  const [isBannerLightboxOpen, setIsBannerLightboxOpen] = useState(false);
  
  // 📜 Realtime Firestore Informational Cards & Islamic Wisdom State
  const [liveTeachings, setLiveTeachings] = useState<IslamicTeachingItem[]>(() => 
    IslamicWisdomService.getLocalTeachings().filter(t => t.isVisible !== false)
  );
  const [activeTeachingIdx, setActiveTeachingIdx] = useState<number>(0);
  const [copiedTeachingId, setCopiedTeachingId] = useState<string | null>(null);
  const [isPlayingTeachingVoice, setIsPlayingTeachingVoice] = useState<boolean>(false);
  const [teachingLightboxUrl, setTeachingLightboxUrl] = useState<string | null>(null);
  const [showTeachingComments, setShowTeachingComments] = useState<boolean>(false);
  const [teachingComments, setTeachingComments] = useState<WisdomComment[]>([]);
  const [teachingCommentText, setTeachingCommentText] = useState<string>('');
  const [replyingToTeachingComment, setReplyingToTeachingComment] = useState<WisdomComment | null>(null);
  const [isSubmittingTeachingComment, setIsSubmittingTeachingComment] = useState<boolean>(false);

  // Realtime Firestore Listener for Informational Cards & Islamic Wisdom
  useEffect(() => {
    const unsubscribe = IslamicWisdomService.subscribeToTeachings((items) => {
      const visible = items.filter(t => t.isVisible !== false);
      setLiveTeachings(visible);
    });

    const handleTeachingEvent = () => {
      const local = IslamicWisdomService.getLocalTeachings().filter(t => t.isVisible !== false);
      setLiveTeachings(local);
    };
    window.addEventListener('islamic_teachings_updated', handleTeachingEvent);
    window.addEventListener('sanctuary_teachings_synced', handleTeachingEvent);

    return () => {
      unsubscribe();
      window.removeEventListener('islamic_teachings_updated', handleTeachingEvent);
      window.removeEventListener('sanctuary_teachings_synced', handleTeachingEvent);
    };
  }, []);

  const currentTeaching = liveTeachings.length > 0
    ? liveTeachings[Math.min(activeTeachingIdx, liveTeachings.length - 1)]
    : null;

  useEffect(() => {
    const id = currentTeaching?.id;
    setReplyingToTeachingComment(null);
    if (!id) {
      setTeachingComments([]);
      return;
    }
    const unsub = IslamicWisdomService.subscribeToComments(id, setTeachingComments);
    return () => unsub();
  }, [currentTeaching?.id]);

  const handleNextTeaching = () => {
    if (liveTeachings.length <= 1) return;
    setActiveTeachingIdx((prev) => (prev + 1) % liveTeachings.length);
  };

  const handlePrevTeaching = () => {
    if (liveTeachings.length <= 1) return;
    setActiveTeachingIdx((prev) => (prev - 1 + liveTeachings.length) % liveTeachings.length);
  };

  const handleToggleLikeTeaching = async (id: string) => {
    playTactileChime('like');
    const res = await IslamicWisdomService.toggleLikeTeaching(id, currentUser);
    if (res.liked && addHasanat) {
      addHasanat(2);
    }
  };

  const handleSubmitTeachingComment = async (e?: React.FormEvent, preset?: string) => {
    if (e) e.preventDefault();
    if (!currentTeaching) return;
    const textVal = (preset !== undefined ? preset : teachingCommentText).trim();
    if (!textVal || isSubmittingTeachingComment) return;
    setIsSubmittingTeachingComment(true);
    try {
      const created = await IslamicWisdomService.addComment(currentTeaching.id, {
        text: textVal,
        user: currentUser,
        parentCommentId: replyingToTeachingComment
          ? (replyingToTeachingComment.parentCommentId || replyingToTeachingComment.id)
          : undefined,
        replyToUser: replyingToTeachingComment?.userName
      });
      if (created) {
        setTeachingComments(prev => [...prev.filter(c => c.id !== created.id), created]);
        setTeachingCommentText('');
        setReplyingToTeachingComment(null);
        if (addHasanat) addHasanat(5);
      }
    } finally {
      setIsSubmittingTeachingComment(false);
    }
  };

  const handleCopyTeaching = (teaching: IslamicTeachingItem) => {
    const textToCopy = `📜 ${teaching.title}\n\n${teaching.arabicText || teaching.arabic ? (teaching.arabicText || teaching.arabic) + '\n\n' : ''}${teaching.content}\n\n— Source: ${teaching.scholarOrSource || teaching.scholar || 'Islamic Classical Tradition'}\nShared via Firdaws Sanctuary`;
    navigator.clipboard.writeText(textToCopy);
    setCopiedTeachingId(teaching.id);
    setTimeout(() => setCopiedTeachingId(null), 2500);
  };

  const handleShareTeaching = async (teaching: IslamicTeachingItem) => {
    const text = `📜 ${teaching.title}\n\n${teaching.arabicText || teaching.arabic ? (teaching.arabicText || teaching.arabic) + '\n\n' : ''}${teaching.content}\n\n— Source: ${teaching.scholarOrSource || teaching.scholar || 'Islamic Classical Tradition'}`;
    shareService.open({
      title: teaching.title,
      badge: teaching.categoryLabel || 'Prophetic Wisdom',
      text,
      arabic: teaching.arabicText || teaching.arabic,
      source: teaching.scholarOrSource || teaching.scholar,
      imageUrl: teaching.imageUrl || undefined,
      onShared: () => {
        IslamicWisdomService.recordShare(teaching.id);
      },
      onShareToNoor: (note) => IslamicWisdomService.shareTeachingToNoor(teaching, currentUser, note)
    });
  };

  const handlePlayTeachingVoice = (teaching: IslamicTeachingItem) => {
    if (isPlayingTeachingVoice) {
      VoiceService.stop();
      setIsPlayingTeachingVoice(false);
      return;
    }
    const textToSpeak = `${teaching.title}. ${teaching.content}. Source: ${teaching.scholarOrSource || teaching.scholar || 'Sacred Tradition'}`;
    setIsPlayingTeachingVoice(true);
    setIsPlayingQuoteVoice(false);
    VoiceService.speak(textToSpeak, 'en', `teaching-${teaching.id}`, () => {
      setIsPlayingTeachingVoice(false);
    });
  };
  // 🕊️ 15-Second Heart-at-Ease Spotlight State (Appears only once on daily login for 15s)
  const [showHeartAtEase, setShowHeartAtEase] = useState<boolean>(() => {
    try {
      const todayStr = new Date().toISOString().split('T')[0];
      const userKey = currentUser?.uid ? `sanctuary_heart_at_ease_${currentUser.uid}` : 'sanctuary_heart_at_ease_guest';
      const lastShown = localStorage.getItem(userKey);
      if (lastShown === todayStr) {
        return false; // Already shown on login today
      }
      // First login of the day: mark it and show spotlight
      localStorage.setItem(userKey, todayStr);
      return true;
    } catch {
      return false;
    }
  });

  // Re-check once per day on user login or auth state change
  useEffect(() => {
    if (!currentUser?.uid) return;
    try {
      const todayStr = new Date().toISOString().split('T')[0];
      const userKey = `sanctuary_heart_at_ease_${currentUser.uid}`;
      const lastShown = localStorage.getItem(userKey);
      if (lastShown !== todayStr) {
        localStorage.setItem(userKey, todayStr);
        setShowHeartAtEase(true);
      }
    } catch (e) {
      console.warn("Heart at Ease daily check error:", e);
    }
  }, [currentUser?.uid]);

  // Force Ramadan Mode State & Listener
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

  useEffect(() => {
    const saved = localStorage.getItem('last-read-quran');
    if (saved) {
      try {
        setLastRead(JSON.parse(saved));
      } catch (e) {
        console.error(e);
      }
    }
  }, []);

  const handleContinue = () => {
    if (lastRead) {
      if (lastRead.type === 'surah') {
        onNavigate('quran', { surahNumber: lastRead.number });
      } else {
        onNavigate('juz', { juzIndex: lastRead.index });
      }
    } else {
      onNavigate('quran');
    }
  };

  // Daily Vigor Trackers State (Persisted per calendar day)
  const todayKey = new Date().toDateString();

  const [prayersCompleted, setPrayersCompleted] = useState<Record<string, boolean>>(() => {
    try {
      const saved = localStorage.getItem(`daily_vigor_prayers_${todayKey}`);
      return saved ? JSON.parse(saved) : { Fajr: false, Dhuhr: false, Asr: false, Maghrib: false, Isha: false };
    } catch {
      return { Fajr: false, Dhuhr: false, Asr: false, Maghrib: false, Isha: false };
    }
  });

  const [hadithReflected, setHadithReflected] = useState<boolean>(() => {
    return localStorage.getItem(`daily_vigor_hadith_${todayKey}`) === 'true';
  });

  const [quranAyahsRead, setQuranAyahsRead] = useState<number>(() => {
    return parseInt(localStorage.getItem(`daily_vigor_quran_${todayKey}`) || '0', 10);
  });

  const [dhikrCount, setDhikrCount] = useState<number>(() => {
    return parseInt(localStorage.getItem(`daily_vigor_dhikr_${todayKey}`) || '33', 10);
  });

  const [dhikrPhraseIdx, setDhikrPhraseIdx] = useState<number>(0);
  const dhikrPhrases = [
    { ar: 'سُبْحَانَ اللَّهِ', en: 'SubhanAllah', tr: 'Glory be to Allah' },
    { ar: 'الْحَمْدُ لِلَّهِ', en: 'Alhamdulillah', tr: 'Praise be to Allah' },
    { ar: 'اللَّهُ أَكْبَرُ', en: 'Allahu Akbar', tr: 'Allah is the Greatest' },
    { ar: 'أَسْتَغْفِرُ اللَّهَ', en: 'Astaghfirullah', tr: 'I seek Allah\'s forgiveness' },
    { ar: 'لَا إِلَهَ إِلَّا اللَّهُ', en: 'La ilaha illallah', tr: 'None worthy of worship but Allah' }
  ];

  const togglePrayerCompleted = (name: string) => {
    setPrayersCompleted(prev => {
      const updated = { ...prev, [name]: !prev[name] };
      localStorage.setItem(`daily_vigor_prayers_${todayKey}`, JSON.stringify(updated));
      return updated;
    });

    if (!prayersCompleted[name] && addHasanat) {
      addHasanat(2);
    }
  };

  const toggleHadithReflected = () => {
    const next = !hadithReflected;
    setHadithReflected(next);
    localStorage.setItem(`daily_vigor_hadith_${todayKey}`, String(next));
    if (next && addHasanat) {
      addHasanat(2);
    }
  };

  const incrementQuranAyahs = (amount: number) => {
    const next = quranAyahsRead + amount;
    setQuranAyahsRead(next);
    localStorage.setItem(`daily_vigor_quran_${todayKey}`, String(next));
    if (addHasanat) {
      addHasanat(amount * 1);
    }
  };

  const incrementDhikr = () => {
    const next = dhikrCount + 1;
    setDhikrCount(next);
    localStorage.setItem(`daily_vigor_dhikr_${todayKey}`, String(next));
    if (next % 33 === 0 && addHasanat) {
      addHasanat(2);
    } else if (addHasanat) {
      addHasanat(1);
    }
  };

  const completedPrayersCount = Object.values(prayersCompleted).filter(Boolean).length;
  
  const totalCompletedPillars = 
    (completedPrayersCount === 5 ? 1 : completedPrayersCount > 0 ? 0.5 : 0) +
    (hadithReflected ? 1 : 0) +
    (quranAyahsRead >= 5 ? 1 : quranAyahsRead > 0 ? 0.5 : 0);
  
  const vigorPercentage = Math.min(100, Math.round((totalCompletedPillars / 3) * 100));

  const handleHadithClick = () => {
    onNavigate('resources', { resId: 'hadith' });
    const lastStreakUpdate = localStorage.getItem('last-hadith-streak-update');
    const today = new Date().toDateString();
    if (lastStreakUpdate !== today && updateStreak) {
      updateStreak();
      localStorage.setItem('last-hadith-streak-update', today);
    }
  };

  // Hijri Date Calculation with English Transliteration and Calligraphy
  const mHijri = moment(currentTime);
  const hMonthNum = mHijri.iMonth() + 1; // 1 - 12
  const hDayNum = mHijri.iDate();
  const hYearNum = mHijri.iYear();
  const hMonthMeta = HIJRI_MONTHS_MAP[hMonthNum] || { en: "Rabi' al-Awwal", ar: "رَبِيع ٱلْأَوَّل", meaning: "Sacred Month", sacred: false };
  
  // Format English Hijri String e.g. "8 Rabi' al-Awwal 1448 AH"
  const hijriEnglishString = `${hDayNum} ${hMonthMeta.en} ${hYearNum} AH`;
  // Format Arabic Hijri String
  const arabicNumerals = (n: number) => n.toString().replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[parseInt(d, 10)]);
  const hijriArabicString = `${arabicNumerals(hDayNum)} ${hMonthMeta.ar} ${arabicNumerals(hYearNum)} هـ`;
  
  // Gregorian companion string
  const gregorianDateString = currentTime.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });

  const weekdayMeta = ISLAMIC_WEEKDAYS[currentTime.getDay()];

  // Moon Phase Art Calculation based on Hijri Day
  const getMoonPhaseArt = (day: number) => {
    if (day === 1 || day === 30) return { name: 'Hilal (New Crescent)', icon: '🌙', desc: 'Birth of Lunar Month' };
    if (day >= 2 && day <= 6) return { name: 'Waxing Crescent', icon: '🌒', desc: 'Growing Radiance' };
    if (day >= 7 && day <= 9) return { name: 'First Quarter', icon: '🌓', desc: 'Half Illuminated' };
    if (day >= 10 && day <= 12) return { name: 'Waxing Gibbous', icon: '🌔', desc: 'Nearing Completion' };
    if (day >= 13 && day <= 15) return { name: 'Badr (Full Moon)', icon: '🌕', desc: 'White Sunnah Fasting Days (13, 14, 15)' };
    if (day >= 16 && day <= 19) return { name: 'Waning Gibbous', icon: '🌖', desc: 'Luminous Descent' };
    if (day >= 20 && day <= 23) return { name: 'Last Quarter', icon: '🌗', desc: 'Night Vigil Awakening' };
    return { name: 'Waning Crescent', icon: '🌘', desc: 'Concluding Cycle' };
  };

  const moonPhase = getMoonPhaseArt(hDayNum);
  const isWhiteDays = hDayNum >= 13 && hDayNum <= 15;
  const isFriday = currentTime.getDay() === 5;
  const ramadanStatus = useMemo(() => getRamadanStatus(currentTime), [currentTime, forceRamadan]);
  const isRamadanActive = ramadanStatus.isRamadanActive;
  const isWhiteDaysWindow = useMemo(() => getUpcomingWhiteDays().isWithin3DaysOrActive, [currentTime.toDateString()]);
  const [shawwalFastDays, setShawwalFastDays] = useState<boolean[]>(() => {
    try {
      const saved = localStorage.getItem('sanctuary_shawwal_six_days');
      const parsed = saved ? JSON.parse(saved) : null;
      return Array.isArray(parsed) && parsed.length === 6 ? parsed : [false, false, false, false, false, false];
    } catch {
      return [false, false, false, false, false, false];
    }
  });
  const [previewRamadanCountdown, setPreviewRamadanCountdown] = useState(false);
  const shouldShowRamadanCountdown = (ramadanStatus.daysUntilRamadan <= 3 && !isRamadanActive) || previewRamadanCountdown;

  const dailyHadith = getDailyHadith();

  // Calculate Day of the Year
  const dayOfYear = useMemo(() => {
    const start = new Date(currentTime.getFullYear(), 0, 0);
    const diff = currentTime.getTime() - start.getTime();
    const oneDay = 1000 * 60 * 60 * 24;
    return Math.floor(diff / oneDay);
  }, [currentTime.toDateString()]);

  const dailyQuote: DailyQuoteItem = useMemo(() => {
    return getDailyQuoteForDate(currentTime);
  }, [currentTime.toDateString()]);

  // Auto-Rotating Daily Wisdom Mode (Automatically switches each new day: Ayah -> Hadith -> Quote)
  const [wisdomMode, setWisdomMode] = useState<WisdomMode>(() => {
    return dailyWisdomService.getDailyRotatingWisdomMode(new Date());
  });

  // Automatically update wisdom mode on every new day
  useEffect(() => {
    setWisdomMode(dailyWisdomService.getDailyRotatingWisdomMode(currentTime));
  }, [currentTime.toDateString()]);

  const handleNextWisdomMode = () => {
    const modes: WisdomMode[] = ['ayah', 'hadith', 'quote'];
    const nextIndex = (modes.indexOf(wisdomMode) + 1) % modes.length;
    setWisdomMode(modes[nextIndex]);
  };

  const currentWisdom: DailyWisdomSummary = useMemo(() => {
    return dailyWisdomService.getWisdomSummary(wisdomMode, currentTime);
  }, [wisdomMode, currentTime.toDateString()]);

  // Daily Wisdom Notification State
  const [isWisdomNotifEnabled, setIsWisdomNotifEnabled] = useState<boolean>(() => {
    return dailyWisdomService.isNotificationEnabled(wisdomMode);
  });
  const [wisdomNotifToast, setWisdomNotifToast] = useState<string | null>(null);

  useEffect(() => {
    setIsWisdomNotifEnabled(dailyWisdomService.isNotificationEnabled(wisdomMode));
  }, [wisdomMode]);

  const handleToggleWisdomNotif = async (e: React.MouseEvent) => {
    e.stopPropagation();
    const current = isWisdomNotifEnabled;
    if (!current) {
      const ok = await dailyWisdomService.requestPermissionAndEnable(wisdomMode);
      if (ok) {
        setIsWisdomNotifEnabled(true);
        setWisdomNotifToast(`🔔 Push alerts active for ${wisdomMode.toUpperCase()} of the Day! Sent a test preview.`);
      } else {
        setWisdomNotifToast(`⚠️ Please allow notification permission in your browser to receive daily reminders.`);
      }
    } else {
      dailyWisdomService.setNotificationEnabled(wisdomMode, false);
      setIsWisdomNotifEnabled(false);
      setWisdomNotifToast(`🔕 Muted daily notifications for ${wisdomMode.toUpperCase()} of the Day.`);
    }
    setTimeout(() => setWisdomNotifToast(null), 4500);
  };

  const dailyAttribute: NameOfAllah = useMemo(() => {
    const idx = dayOfYear % ALL_NAMES_OF_ALLAH.length;
    return ALL_NAMES_OF_ALLAH[idx] || ALL_NAMES_OF_ALLAH[0];
  }, [dayOfYear]);

  // Quote / Wisdom audio & copy state
  const [isPlayingQuoteVoice, setIsPlayingQuoteVoice] = useState(false);
  const [copiedQuote, setCopiedQuote] = useState(false);

  // Shared Daily Wisdom (Ayah / Hadith / Quote) Engagement, Likes by Fellow Users, Shares & Comments
  const wisdomDocId = useMemo(
    () => getDailyWisdomDocId(wisdomMode, currentTime),
    [wisdomMode, currentTime.toDateString()]
  );

  const [wisdomEngagement, setWisdomEngagement] = useState<DailyWisdomEngagement>(() =>
    DailyWisdomSocialService.getCachedEngagement(getDailyWisdomDocId(wisdomMode, currentTime))
  );
  const [wisdomComments, setWisdomComments] = useState<DailyWisdomComment[]>([]);
  const [showWisdomComments, setShowWisdomComments] = useState<boolean>(false);
  const [showWisdomReactionMenu, setShowWisdomReactionMenu] = useState<boolean>(false);
  const [showWisdomLikersList, setShowWisdomLikersList] = useState<boolean>(false);
  const [wisdomCommentText, setWisdomCommentText] = useState<string>('');
  const [replyingToWisdomComment, setReplyingToWisdomComment] = useState<DailyWisdomComment | null>(null);
  const [isSubmittingWisdomComment, setIsSubmittingWisdomComment] = useState<boolean>(false);
  const [showHeartPop, setShowHeartPop] = useState(false);

  const activeUserUid = currentUser?.uid || (typeof localStorage !== 'undefined' ? localStorage.getItem('guest_user_id') : null) || 'guest_seeker';
  const myWisdomReaction = wisdomEngagement.userReactions[activeUserUid];
  const isWisdomLiked = !!myWisdomReaction || wisdomEngagement.likedBy.includes(activeUserUid);
  const wisdomLikesCount = wisdomEngagement.likesCount;
  const wisdomCommentsCount = Math.max(wisdomEngagement.commentsCount || 0, wisdomComments.length);

  useEffect(() => {
    setShowWisdomReactionMenu(false);
    setShowWisdomLikersList(false);
    setReplyingToWisdomComment(null);
    const unsubEng = DailyWisdomSocialService.subscribeToEngagement(wisdomDocId, setWisdomEngagement);
    const unsubComments = DailyWisdomSocialService.subscribeToComments(wisdomDocId, setWisdomComments);
    return () => {
      unsubEng();
      unsubComments();
    };
  }, [wisdomDocId, currentUser?.uid]);

  // Soothing crystal sound chime for Likes and Dhikr clicks
  const playTactileChime = (type: 'like' | 'dhikr' | 'streak') => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      const now = ctx.currentTime;

      if (type === 'like') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(587.33, now); // D5
        osc.frequency.exponentialRampToValueAtTime(880, now + 0.14); // A5
        gain.gain.setValueAtTime(0.18, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
        osc.start(now);
        osc.stop(now + 0.28);
      } else if (type === 'dhikr') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(523.25, now); // C5
        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
        osc.start(now);
        osc.stop(now + 0.09);
      } else if (type === 'streak') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(440, now);
        osc.frequency.setValueAtTime(554.37, now + 0.08);
        osc.frequency.setValueAtTime(659.25, now + 0.16);
        gain.gain.setValueAtTime(0.2, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
        osc.start(now);
        osc.stop(now + 0.35);
      }
    } catch {}
  };

  const handleReactWisdom = async (
    reactionType: WisdomReactionType = 'heart',
    e?: React.MouseEvent
  ) => {
    e?.stopPropagation();
    playTactileChime('like');
    setShowWisdomReactionMenu(false);

    const res = await DailyWisdomSocialService.reactToWisdom(
      wisdomDocId,
      currentWisdom,
      reactionType,
      currentUser,
      currentTime
    );
    setWisdomEngagement(res.engagement);

    if (res.added) {
      setShowHeartPop(true);
      if (addHasanat) addHasanat(2);
      setTimeout(() => setShowHeartPop(false), 900);
    }
  };

  const handleToggleLikeWisdom = (e: React.MouseEvent) => {
    return handleReactWisdom(myWisdomReaction || 'heart', e);
  };

  const handleSubmitWisdomComment = async (e?: React.FormEvent, preset?: string) => {
    if (e) e.preventDefault();
    const textVal = (preset !== undefined ? preset : wisdomCommentText).trim();
    if (!textVal || isSubmittingWisdomComment) return;
    setIsSubmittingWisdomComment(true);
    try {
      const created = await DailyWisdomSocialService.addComment(
        wisdomDocId,
        currentWisdom,
        {
          text: textVal,
          user: currentUser,
          parentCommentId: replyingToWisdomComment
            ? (replyingToWisdomComment.parentCommentId || replyingToWisdomComment.id)
            : undefined,
          replyToUser: replyingToWisdomComment?.userName,
          replyToUserId: replyingToWisdomComment?.userId
        },
        currentTime
      );
      if (created) {
        setWisdomComments(prev => [...prev.filter(c => c.id !== created.id), created]);
        setWisdomCommentText('');
        setReplyingToWisdomComment(null);
        setShowWisdomComments(true);
        if (addHasanat) addHasanat(5);
      }
    } finally {
      setIsSubmittingWisdomComment(false);
    }
  };

  // Daily AI Banner Image & Spiritual Atmosphere State
  const [bannerVariation] = useState<number>(() => {
    const saved = localStorage.getItem('sanctuary_banner_variation');
    return saved ? parseInt(saved, 10) : 0;
  });

  const [dailyBanner, setDailyBanner] = useState<DailyBannerData>(() => {
    return getSynchronousDailyBannerFallback(dailyAttribute, currentTime, bannerVariation);
  });

  useEffect(() => {
    let isMounted = true;
    fetchDailyBanner(dailyAttribute, currentTime, bannerVariation).then((banner) => {
      if (isMounted) {
        setDailyBanner(banner);
      }
    });
    return () => {
      isMounted = false;
    };
  }, [dailyAttribute.id, currentTime.toDateString(), bannerVariation]);

  const handlePlayQuoteVoice = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isPlayingQuoteVoice) {
      VoiceService.stop();
      setIsPlayingQuoteVoice(false);
      return;
    }
    setIsPlayingQuoteVoice(true);
    setIsPlayingTeachingVoice(false);
    const englishPart = `${currentWisdom.mainText}. ${currentWisdom.source}.`;
    if (currentWisdom.arabic) {
      VoiceService.speakBoth(currentWisdom.arabic, englishPart, `wisdom-${wisdomMode}`, () => {
        setIsPlayingQuoteVoice(false);
      });
    } else {
      VoiceService.speakEnglish(englishPart, `wisdom-${wisdomMode}`, () => {
        setIsPlayingQuoteVoice(false);
      });
    }
  };

  const handleCopyQuote = (e: React.MouseEvent) => {
    e.stopPropagation();
    const textToCopy = `✨ ${currentWisdom.badge}\n${currentWisdom.arabic ? currentWisdom.arabic + '\n' : ''}"${currentWisdom.mainText}"\n— ${currentWisdom.source}\n\n💡 Reflection: ${currentWisdom.reflection}\n📲 Shared via Aloha Sanctuary`;
    navigator.clipboard.writeText(textToCopy);
    setCopiedQuote(true);
    setTimeout(() => setCopiedQuote(false), 2200);
  };

  const handleShareQuote = (e: React.MouseEvent) => {
    e.stopPropagation();
    shareService.open({
      title: currentWisdom.badge,
      badge: currentWisdom.mode === 'ayah' ? 'Ayah of the Day' : currentWisdom.mode === 'hadith' ? 'Hadith of the Day' : 'Quote of the Day',
      text: currentWisdom.mainText,
      arabic: currentWisdom.arabic,
      source: currentWisdom.source,
      author: currentWisdom.author,
      url: window.location.href,
      onShared: () => {
        DailyWisdomSocialService.recordShare(wisdomDocId, currentWisdom, currentTime);
      },
      onShareToNoor: (note) =>
        DailyWisdomSocialService.shareWisdomToNoor(
          wisdomDocId,
          currentWisdom,
          currentUser,
          note,
          currentTime
        )
    });
  };

  // Get User Location
  useEffect(() => {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => setLocation({ lat: position.coords.latitude, lng: position.coords.longitude }),
        () => setLocation({ lat: 21.4225, lng: 39.8262 }) // Fallback Makkah
      );
    } else {
      setLocation({ lat: 21.4225, lng: 39.8262 });
    }
  }, []);

  // Prayer times computation
  useEffect(() => {
    if (location) {
      const methodId = localStorage.getItem('prayer-method') || 'MuslimWorldLeague';
      const savedOffsets = localStorage.getItem('prayer-offsets');
      const offsets = savedOffsets ? JSON.parse(savedOffsets) : {};
      
      setPrayerData(getPrayerTimes(location.lat, location.lng, methodId, offsets));
    }
  }, [location, currentTime.getMinutes()]);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const requestNotificationPermission = () => {
    if ('Notification' in window) Notification.requestPermission();
  };

  const prayerTimes = prayerData ? [
    { name: 'Fajr', time: formatTime(prayerData.fajr), icon: Sunrise, active: prayerData.currentPrayer === 'Fajr' },
    { name: 'Sunrise', time: formatTime(prayerData.sunrise), icon: CloudSun, active: false },
    { name: 'Dhuhr', time: formatTime(prayerData.dhuhr), icon: Sun, active: prayerData.currentPrayer === 'Dhuhr' },
    { name: 'Asr', time: formatTime(prayerData.asr), icon: CloudSun, active: prayerData.currentPrayer === 'Asr' },
    { name: 'Maghrib', time: formatTime(prayerData.maghrib), icon: Sunset, active: prayerData.currentPrayer === 'Maghrib' },
    { name: 'Isha', time: formatTime(prayerData.isha), icon: Moon, active: prayerData.currentPrayer === 'Isha' },
  ] : [];

  return (
    <div className="relative space-y-8 md:space-y-10 pb-24 max-w-7xl mx-auto">
      <RamadanGoldenParticles active={isRamadanActive} />

      {/* 🌌 Atmospheric Background Animated Ambient Orbs & Celestial Particles */}
      <div className="absolute inset-0 -top-10 overflow-hidden pointer-events-none -z-10 select-none">
        {/* Luminous Gold Celestial Orb */}
        <motion.div 
          animate={{ 
            x: [0, 25, -20, 0], 
            y: [0, -20, 15, 0],
            scale: [1, 1.12, 0.95, 1],
            opacity: [0.12, 0.22, 0.14, 0.12]
          }}
          transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -top-10 left-1/4 w-[380px] h-[380px] rounded-full bg-gradient-to-br from-amber-400/30 to-amber-600/0 blur-[100px]"
        />

        {/* Luminous Emerald Deep Spiritual Orb */}
        <motion.div 
          animate={{ 
            x: [0, -30, 20, 0], 
            y: [0, 25, -15, 0],
            scale: [0.95, 1.15, 1, 0.95],
            opacity: [0.10, 0.20, 0.12, 0.10]
          }}
          transition={{ duration: 22, repeat: Infinity, ease: "easeInOut", delay: 2 }}
          className="absolute top-48 right-10 w-[420px] h-[420px] rounded-full bg-gradient-to-bl from-emerald-500/25 via-teal-500/10 to-transparent blur-[110px]"
        />

        {/* Luminous Midnight Purple / Sapphire Light */}
        <motion.div 
          animate={{ 
            scale: [1, 1.2, 1],
            opacity: [0.08, 0.16, 0.08]
          }}
          transition={{ duration: 14, repeat: Infinity, ease: "easeInOut", delay: 4 }}
          className="absolute top-1/2 left-10 w-[460px] h-[460px] rounded-full bg-gradient-to-r from-purple-600/15 via-indigo-600/10 to-transparent blur-[120px]"
        />

        {/* Subtle Floating Star Sparkles */}
        <div className="absolute inset-0 opacity-40">
          {[
            { top: '8%', left: '15%', delay: 0, duration: 4 },
            { top: '18%', left: '82%', delay: 1.5, duration: 5 },
            { top: '35%', left: '48%', delay: 0.8, duration: 3.8 },
            { top: '55%', left: '12%', delay: 2.2, duration: 4.5 },
            { top: '72%', left: '88%', delay: 1.1, duration: 4.2 },
            { top: '85%', left: '35%', delay: 2.8, duration: 5.2 }
          ].map((star, sIdx) => (
            <motion.div
              key={`star-${sIdx}`}
              style={{ top: star.top, left: star.left }}
              animate={{ 
                opacity: [0.15, 0.85, 0.15],
                scale: [0.8, 1.3, 0.8]
              }}
              transition={{ 
                duration: star.duration, 
                repeat: Infinity, 
                ease: "easeInOut", 
                delay: star.delay 
              }}
              className="absolute w-1.5 h-1.5 rounded-full bg-amber-200 shadow-[0_0_8px_rgba(251,191,36,0.9)]"
            />
          ))}
        </div>
      </div>
      
      {/* 0. FLOATING HEART-EASING HOPE BEACON (15s Floating Spotlight that floats over screen without displacing page layout) */}
      <AnimatePresence>
        {showHeartAtEase ? (
          <motion.div 
            initial={{ opacity: 0, y: -24, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -24, scale: 0.95 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="fixed top-20 sm:top-24 right-3 sm:right-6 md:right-8 z-50 max-w-xl w-[calc(100vw-1.5rem)] sm:w-[540px] drop-shadow-2xl pointer-events-auto"
          >
            <MindEasingHopeBeacon 
              key="hope-beacon"
              onClose={() => setShowHeartAtEase(false)}
              onNavigate={onNavigate} 
              addHasanat={addHasanat} 
              durationSeconds={15}
            />
          </motion.div>
        ) : null}
      </AnimatePresence>

      {/* 1. SANCTUARY CLOCK & PRAYER CONSOLE (Unboxed Celestial Astrolabe & Mihrab Canvas) */}
      <section id="tour-prayer-console" className="space-y-3">
        {(() => {
          const rawSavedCity = (() => {
            try {
              return (
                localStorage.getItem('prayer-city') ||
                localStorage.getItem('user-city') ||
                ''
              ).trim();
            } catch {
              return '';
            }
          })();

          const savedCity = rawSavedCity.length >= 2 ? rawSavedCity : '';
          const locationLabel =
            savedCity ||
            (location
              ? `${location.lat.toFixed(2)}°N, ${location.lng.toFixed(2)}°E`
              : 'Makkah');

          const activeWindow = (() => {
            if (!prayerData) {
              return {
                label: 'PRAYER',
                start: null as Date | null,
                end: null as Date | null,
                nextName: 'Fajr',
                nextTarget: null as Date | null,
                progressPct: 0,
              };
            }
            const nowMs = currentTime.getTime();
            const fajrMs = prayerData.fajr.getTime();
            const ishaMs = prayerData.isha.getTime();
            const tomorrowFajr = new Date(fajrMs + 24 * 60 * 60 * 1000);
            const yesterdayIsha = new Date(ishaMs - 24 * 60 * 60 * 1000);

            let label = prayerData.currentPrayer.toUpperCase();
            let start = prayerData.isha;
            let end = tomorrowFajr;
            let nextName = prayerData.nextPrayer;
            let nextTarget = prayerData.nextTime;

            if (nowMs < fajrMs) {
              label = 'ISHA';
              start = yesterdayIsha;
              end = prayerData.fajr;
              nextName = 'Fajr';
              nextTarget = prayerData.fajr;
            } else if (prayerData.currentPrayer === 'Fajr') {
              label = 'FAJR';
              start = prayerData.fajr;
              end = prayerData.sunrise;
            } else if (prayerData.currentPrayer === 'Sunrise') {
              label = 'DUHA';
              start = prayerData.sunrise;
              end = prayerData.dhuhr;
            } else if (prayerData.currentPrayer === 'Dhuhr') {
              label = isFriday ? 'JUMMAH' : 'DHUHR';
              start = prayerData.dhuhr;
              end = prayerData.asr;
            } else if (prayerData.currentPrayer === 'Asr') {
              label = 'ASR';
              start = prayerData.asr;
              end = prayerData.maghrib;
            } else if (prayerData.currentPrayer === 'Maghrib') {
              label = 'MAGHRIB';
              start = prayerData.maghrib;
              end = prayerData.isha;
            } else {
              label = 'ISHA';
              start = prayerData.isha;
              end = tomorrowFajr;
              if (nextTarget.getTime() <= nowMs) {
                nextName = 'Fajr';
                nextTarget = tomorrowFajr;
              }
            }

            if (nextTarget.getTime() <= nowMs) {
              nextTarget = end;
            }

            const span = Math.max(1, end.getTime() - start.getTime());
            const elapsed = Math.max(0, Math.min(span, nowMs - start.getTime()));
            const progressPct = Math.round((elapsed / span) * 100);

            return { label, start, end, nextName, nextTarget, progressPct };
          })();

          const countdownStr = (() => {
            if (!activeWindow.nextTarget) return '--:--:--';
            const diffMs = Math.max(0, activeWindow.nextTarget.getTime() - currentTime.getTime());
            const hrs = Math.floor(diffMs / (1000 * 60 * 60));
            const mins = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
            const secs = Math.floor((diffMs % (1000 * 60)) / 1000);
            return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
          })();

          const formatWindowParts = (d: Date | null) => {
            if (!d) return { main: '--:--', meridiem: '' };
            const formatted = d.toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
              hour12: true,
            });
            const parts = formatted.split(/\s+/);
            return { main: parts[0] || formatted, meridiem: parts[1] || '' };
          };

          const PRAYER_ARABIC: Record<string, string> = {
            FAJR: 'الفجر',
            DUHA: 'الضحى',
            DHUHR: 'الظهر',
            JUMMAH: 'الجمعة',
            ASR: 'العصر',
            MAGHRIB: 'المغرب',
            ISHA: 'العشاء',
            PRAYER: 'الصلاة',
          };

          const startParts = formatWindowParts(activeWindow.start);
          const endParts = formatWindowParts(activeWindow.end);
          const hijriHeaderDate = `${String(hDayNum).padStart(2, '0')} ${hMonthMeta.en}, ${hYearNum}`;
          const clampedPct = Math.max(3, Math.min(97, activeWindow.progressPct));

          return (
            <div className="relative overflow-hidden pt-3 pb-6 sm:pt-4 sm:pb-7 border-b border-brand-border text-app-text">
              {/* Theme-Reactive Celestial Cosmos & Crescent Aura */}
              <div
                aria-hidden="true"
                className="absolute inset-0 pointer-events-none transition-all duration-500"
                style={{
                  background:
                    'radial-gradient(ellipse 85% 75% at 82% 24%, color-mix(in srgb, var(--color-brand-accent) 26%, transparent), transparent 60%), radial-gradient(ellipse 75% 65% at 18% 28%, color-mix(in srgb, var(--color-brand-primary) 28%, transparent), transparent 66%), radial-gradient(ellipse 68% 58% at 50% 48%, rgba(2, 8, 18, 0.42), transparent 82%)',
                }}
              />

              {/* Luminous Crescent Moon (Hilal), Astrolabe Arc & Constellation Starfield */}
              <svg
                aria-hidden="true"
                viewBox="0 0 800 320"
                preserveAspectRatio="xMidYMid slice"
                className="absolute inset-0 w-full h-full pointer-events-none select-none"
              >
                <defs>
                  <radialGradient id="sanctuaryMoonHalo" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="var(--color-brand-accent)" stopOpacity="0.45" />
                    <stop offset="48%" stopColor="var(--color-brand-primary)" stopOpacity="0.16" />
                    <stop offset="100%" stopColor="var(--color-brand-primary)" stopOpacity="0" />
                  </radialGradient>
                  <linearGradient id="sanctuaryMoonCrescent" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="var(--color-brand-accent)" stopOpacity="0.95" />
                    <stop offset="55%" stopColor="var(--color-brand-primary)" stopOpacity="0.82" />
                    <stop offset="100%" stopColor="var(--color-brand-accent)" stopOpacity="0.55" />
                  </linearGradient>
                  <radialGradient id="sanctuaryStarGlow" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="var(--color-brand-accent)" stopOpacity="0.95" />
                    <stop offset="100%" stopColor="var(--color-brand-accent)" stopOpacity="0" />
                  </radialGradient>
                </defs>

                {/* Subtle Orbital Celestial Rings & Mihrab Horizon Arcs */}
                <circle
                  cx="400"
                  cy="168"
                  r="142"
                  fill="none"
                  stroke="var(--color-brand-primary)"
                  strokeOpacity="0.18"
                  strokeWidth="0.85"
                  strokeDasharray="3 6"
                />
                <circle
                  cx="400"
                  cy="168"
                  r="112"
                  fill="none"
                  stroke="var(--color-brand-accent)"
                  strokeOpacity="0.14"
                  strokeWidth="0.7"
                />
                <ellipse
                  cx="400"
                  cy="176"
                  rx="240"
                  ry="88"
                  transform="rotate(-8 400 176)"
                  fill="none"
                  stroke="var(--color-brand-primary)"
                  strokeOpacity="0.12"
                  strokeWidth="0.75"
                  strokeDasharray="2 8"
                />

                {/* Constellation Star-Lines */}
                <g stroke="var(--color-brand-accent)" strokeOpacity="0.18" strokeWidth="0.7" fill="none">
                  <polyline points="82,66 138,44 198,84 252,58" />
                  <polyline points="546,56 606,38 662,72 726,48" />
                  <polyline points="118,196 176,162 214,206" />
                  <polyline points="586,204 644,174 702,212" />
                </g>

                {/* 4-Point Celestial Sparkle Stars & Firmament Points */}
                <g fill="var(--color-brand-accent)">
                  <path d="M138 35 L140.5 41.5 L147 44 L140.5 46.5 L138 53 L135.5 46.5 L129 44 L135.5 41.5 Z" opacity="0.85" />
                  <path d="M606 30 L608 36 L614 38 L608 40 L606 46 L604 40 L598 38 L604 36 Z" opacity="0.9" />
                  <path d="M252 50 L253.8 55.8 L259.6 58 L253.8 60.2 L252 66 L250.2 60.2 L244.4 58 L250.2 55.8 Z" opacity="0.72" />
                  <path d="M546 49 L547.6 54.4 L553 56 L547.6 57.6 L546 63 L544.4 57.6 L539 56 L544.4 54.4 Z" opacity="0.7" />
                  <path d="M176 156 L177.5 160.5 L182 162 L177.5 163.5 L176 168 L174.5 163.5 L170 162 L174.5 160.5 Z" opacity="0.65" />
                  <path d="M644 168 L645.5 172.5 L650 174 L645.5 175.5 L644 180 L642.5 175.5 L638 174 L642.5 172.5 Z" opacity="0.68" />
                </g>

                <g fill="var(--color-brand-primary)">
                  <circle cx="82" cy="66" r="1.8" opacity="0.75" />
                  <circle cx="198" cy="84" r="1.6" opacity="0.65" />
                  <circle cx="308" cy="34" r="1.4" opacity="0.55" />
                  <circle cx="492" cy="30" r="1.6" opacity="0.6" />
                  <circle cx="726" cy="48" r="1.8" opacity="0.7" />
                  <circle cx="118" cy="196" r="1.5" opacity="0.55" />
                  <circle cx="214" cy="206" r="1.3" opacity="0.5" />
                  <circle cx="586" cy="204" r="1.4" opacity="0.55" />
                  <circle cx="702" cy="212" r="1.6" opacity="0.6" />
                  <circle cx="64" cy="134" r="1.2" opacity="0.45" />
                  <circle cx="748" cy="136" r="1.3" opacity="0.5" />
                  <circle cx="348" cy="62" r="1.2" opacity="0.5" />
                  <circle cx="452" cy="58" r="1.2" opacity="0.5" />
                </g>

                {/* Luminous Sculpted Crescent Moon (Hilal) — Upper Right Celestial Crown */}
                <g transform="translate(658, 78)">
                  <circle cx="0" cy="0" r="56" fill="url(#sanctuaryMoonHalo)" />
                  <path
                    d="M 8,-30 A 30,30 0 1,0 30,18 A 23,23 0 1,1 8,-30 Z"
                    fill="url(#sanctuaryMoonCrescent)"
                    opacity="0.78"
                  />
                  {/* Companion Evening Star Beside Crescent Tips */}
                  <circle cx="20" cy="-6" r="7" fill="url(#sanctuaryStarGlow)" />
                  <path
                    d="M 20,-13 L 21.8,-7.8 L 27,-6 L 21.8,-4.2 L 20,1 L 18.2,-4.2 L 13,-6 L 18.2,-7.8 Z"
                    fill="var(--color-brand-accent)"
                    opacity="0.95"
                  />
                </g>

                {/* Secondary Soft Crescent Accent on Left Astrolabe Horizon */}
                <g transform="translate(132, 108)" opacity="0.28">
                  <path
                    d="M 4,-14 A 14,14 0 1,0 14,8 A 11,11 0 1,1 4,-14 Z"
                    fill="var(--color-brand-primary)"
                  />
                </g>
              </svg>

              {/* Dual-Tone Mosque & Minarets Horizon Silhouette (Theme-Tinted) */}
              <svg
                aria-hidden="true"
                viewBox="0 0 800 130"
                preserveAspectRatio="none"
                className="absolute bottom-0 inset-x-0 w-full h-16 sm:h-20 text-brand-primary/[0.2] pointer-events-none select-none transition-colors duration-300"
              >
                <path
                  fill="currentColor"
                  opacity="0.55"
                  d="M0,122 L0,112 L75,108 L105,88 L135,108 L210,104 C228,84 252,84 270,104 L340,102 C360,72 440,72 460,102 L530,104 C548,84 572,84 590,104 L665,108 L695,88 L725,108 L800,112 L800,130 L0,130 Z"
                />
                <path
                  fill="currentColor"
                  d="M0,118 L0,112 L42,110 L48,101 L54,110 L78,108 L82,72 L85,58 L88,72 L92,106 L112,104 C116,92 128,90 134,104 L154,103 L157,54 L160,36 L163,54 L166,102 L190,101 C202,80 232,80 244,100 L262,100 L265,46 L269,26 L273,46 L276,100 L310,99 C325,82 345,82 356,98 L362,98 C366,62 385,50 398,46 L400,22 L402,46 C415,50 434,62 438,98 L444,98 C455,82 475,82 490,99 L524,100 L527,46 L531,26 L535,46 L538,100 L556,100 C568,80 598,80 610,101 L634,102 L637,54 L640,36 L643,54 L646,103 L666,104 C672,90 684,92 688,104 L708,106 L712,72 L715,58 L718,72 L722,108 L746,110 L752,101 L758,110 L800,112 L800,130 L0,130 Z"
                />
                <path
                  fill="currentColor"
                  d="M401,7 A9,9 0 1,0 409,19 A7,7 0 1,1 401,7 Z"
                />
              </svg>

              {/* Main Unboxed Foreground Content */}
              <div className="relative z-10 px-1 sm:px-2 space-y-4">
                {/* Top Telemetry Strip: Hijri + Ticking Time | GPS Location + Calendar */}
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex items-center gap-1.5 text-xs sm:text-sm font-bold text-app-text tracking-tight">
                      <span className="text-brand-primary" aria-hidden="true">✦</span>
                      <span className="truncate">{hijriHeaderDate}</span>
                      <span aria-hidden="true" className="text-app-text-dim">·</span>
                      <span className="text-app-text-muted font-medium text-[11px] sm:text-xs truncate">
                        {currentTime.toLocaleDateString([], { weekday: 'short', day: 'numeric', month: 'short' })}
                      </span>
                    </div>
                    <div className="flex items-baseline gap-1 font-mono leading-none pl-4">
                      <span className="text-lg sm:text-xl font-black text-app-text tabular-nums tracking-tight">
                        {currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true }).replace(/\s+(AM|PM)$/i, '')}
                      </span>
                      <span className="text-xs font-extrabold text-brand-primary tabular-nums">
                        :{String(currentTime.getSeconds()).padStart(2, '0')}
                      </span>
                      <span className="text-[10px] font-bold uppercase text-brand-accent ml-0.5">
                        {currentTime.getHours() >= 12 ? 'PM' : 'AM'}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => onNavigate('prayers')}
                      className="min-h-[34px] px-3 py-1 rounded-full bg-brand-primary/14 hover:bg-brand-primary/24 border border-brand-border text-xs font-semibold text-app-text inline-flex items-center gap-1.5 transition-all cursor-pointer max-w-[175px] shadow-sm backdrop-blur-sm"
                      title="Open Prayer Times & Location"
                    >
                      <MapPin size={12} className="shrink-0 text-brand-primary" />
                      <span className="truncate tabular-nums">{locationLabel}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onNavigate('resources', { resId: 'calendar' })}
                      className="min-h-[34px] min-w-[34px] rounded-full bg-brand-primary/12 hover:bg-brand-primary/22 border border-brand-border text-brand-primary flex items-center justify-center transition-all cursor-pointer shadow-sm backdrop-blur-sm"
                      title="Open Full Hijri Calendar"
                      aria-label="Open Full Hijri Calendar"
                    >
                      <Calendar size={14} />
                    </button>
                  </div>
                </div>

                {/* Focal Sacred Prayer Crown + Arabic Calligraphy + Live Countdown */}
                <div className="text-center space-y-1.5 pt-1">
                  <div className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.26em] text-brand-accent">
                    <Moon size={11} className="text-brand-accent shrink-0" aria-hidden="true" />
                    <span>Sacred Prayer Window</span>
                  </div>

                  <div className="flex items-baseline justify-center gap-2.5 sm:gap-3">
                    <h2
                      className="text-3xl sm:text-4xl font-black uppercase tracking-[0.12em] text-brand-primary transition-colors duration-300"
                      style={{
                        textShadow: '0 0 28px color-mix(in srgb, var(--color-brand-primary) 42%, transparent)',
                      }}
                    >
                      {prayerData ? activeWindow.label : 'LOADING'}
                    </h2>
                    {prayerData && PRAYER_ARABIC[activeWindow.label] && (
                      <span className="font-arabic text-2xl sm:text-3xl text-brand-accent/90 leading-none select-none">
                        {PRAYER_ARABIC[activeWindow.label]}
                      </span>
                    )}
                  </div>

                  <p className="text-xs sm:text-sm font-medium text-app-text-muted">
                    Next <span className="font-bold text-brand-primary">{activeWindow.nextName}</span>
                    <span aria-hidden="true" className="mx-1.5 text-app-text-dim">in</span>
                    <span className="font-mono font-extrabold text-app-text tabular-nums tracking-wide">
                      {countdownStr}
                    </span>
                  </p>
                </div>

                {/* Precision Start / Celestial Horizon Timeline / End Display */}
                <div className="max-w-lg mx-auto space-y-2.5 pt-0.5">
                  <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 sm:gap-4">
                    <button
                      type="button"
                      onClick={() => onNavigate('prayers')}
                      className="text-left sm:text-center px-2 py-1 transition-opacity hover:opacity-80 cursor-pointer"
                    >
                      <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-brand-primary flex items-center sm:justify-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-brand-primary" />
                        <span>Starts</span>
                      </p>
                      <p className="text-lg sm:text-2xl font-black font-mono text-app-text tabular-nums mt-0.5">
                        {startParts.main}
                        {startParts.meridiem && (
                          <span className="text-[11px] sm:text-xs font-bold text-brand-accent ml-1">
                            {startParts.meridiem}
                          </span>
                        )}
                      </p>
                    </button>

                    {/* Ornamental Mid-Divider Emblem */}
                    <div className="flex flex-col items-center justify-center text-brand-primary/70 select-none">
                      <span className="text-xs sm:text-sm font-mono font-extrabold text-brand-accent tabular-nums">
                        {activeWindow.progressPct}%
                      </span>
                      <span className="text-[9px] uppercase tracking-[0.18em] text-app-text-dim">
                        Elapsed
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => onNavigate('prayers')}
                      className="text-right sm:text-center px-2 py-1 transition-opacity hover:opacity-80 cursor-pointer"
                    >
                      <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-brand-accent flex items-center justify-end sm:justify-center gap-1">
                        <span>Ends</span>
                        <span className="w-1.5 h-1.5 rounded-full bg-brand-accent" />
                      </p>
                      <p className="text-lg sm:text-2xl font-black font-mono text-app-text tabular-nums mt-0.5">
                        {endParts.main}
                        {endParts.meridiem && (
                          <span className="text-[11px] sm:text-xs font-bold text-brand-accent ml-1">
                            {endParts.meridiem}
                          </span>
                        )}
                      </p>
                    </button>
                  </div>

                  {/* Luminous Orbital Progress Track with Traveling Sun/Moon Marker */}
                  {prayerData && (
                    <div className="relative py-1.5 px-1">
                      <div className="h-1.5 w-full rounded-full bg-brand-primary/15 overflow-visible relative">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-brand-primary via-brand-accent to-brand-primary transition-all duration-1000 relative"
                          style={{
                            width: `${clampedPct}%`,
                            boxShadow: '0 0 12px color-mix(in srgb, var(--color-brand-primary) 55%, transparent)',
                          }}
                        />
                        {/* Traveling Luminous Celestial Orb */}
                        <div
                          className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-3.5 h-3.5 rounded-full bg-brand-accent border-2 border-brand-depth transition-all duration-1000"
                          style={{
                            left: `${clampedPct}%`,
                            boxShadow: '0 0 14px var(--color-brand-primary), 0 0 4px var(--color-brand-accent)',
                          }}
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })()}

        {/* Architectural Hairline-Divided Prayer Ribbon (3x2 Mobile / 6-Col Desktop) */}
        <div className="pb-3 border-b border-brand-border space-y-2.5">
          <div className="grid grid-cols-3 sm:grid-cols-6">
            {prayerTimes.map((p, idx) => {
              const Icon = p.icon;
              return (
                <button
                  type="button"
                  key={`home-prayer-ribbon-${p.name}-${idx}`}
                  onClick={() => onNavigate('prayers')}
                  className={`relative px-2 py-2.5 text-center transition-all flex flex-col items-center justify-between gap-1 cursor-pointer border-brand-border ${
                    idx % 3 !== 2 ? 'border-r' : 'sm:border-r'
                  } ${
                    idx === 5 ? 'sm:border-r-0' : ''
                  } ${
                    idx >= 3 ? 'border-t sm:border-t-0' : ''
                  } ${
                    p.active
                      ? 'bg-gradient-to-b from-brand-primary/18 via-brand-primary/[0.06] to-transparent'
                      : 'hover:bg-brand-primary/[0.05]'
                  }`}
                  title={`View ${p.name} prayer details`}
                >
                  {/* Top Luminous Mihrab Accent Beam on Active Prayer */}
                  {p.active && (
                    <span
                      aria-hidden="true"
                      className="absolute top-0 inset-x-3 h-[2px] rounded-full bg-gradient-to-r from-transparent via-brand-primary to-transparent"
                    />
                  )}
                  <div className="flex items-center gap-1">
                    <Icon
                      size={12}
                      className={p.active ? 'text-brand-primary' : 'text-app-text-dim'}
                    />
                    <span
                      className={`text-[10px] font-bold uppercase tracking-wider ${
                        p.active ? 'text-brand-primary' : 'text-app-text-muted'
                      }`}
                    >
                      {p.name}
                    </span>
                  </div>
                  <p
                    className={`text-xs sm:text-sm font-extrabold font-mono tabular-nums ${
                      p.active ? 'text-app-text' : 'text-app-text-muted'
                    }`}
                  >
                    {p.time}
                  </p>
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between gap-2 px-1 text-[11px] text-app-text-muted">
            <span className="truncate flex items-center gap-1.5">
              <span>{moonPhase.icon}</span>
              <span className="font-medium">{moonPhase.name}</span>
              {isWhiteDays && (
                <span className="text-brand-accent font-semibold">· White Fasting Day</span>
              )}
            </span>
            <button
              type="button"
              onClick={() => {
                requestNotificationPermission();
                onNavigate('prayers');
              }}
              className="text-brand-primary hover:opacity-80 font-bold inline-flex items-center gap-1.5 cursor-pointer shrink-0 transition-opacity"
            >
              <Volume2 size={12} className="text-brand-primary" />
              <span>Live Prayer Adhan</span>
            </button>
          </div>
        </div>
      </section>

      {/* 2.1 QUICK SANCTUARY EXPLORER (Breezy light navigation & instant discovery matrix for all features) */}
      <QuickSanctuaryExplorer 
        onNavigate={onNavigate} 
        isPremium={isPremium}
        onShowPremium={onShowPremium}
      />

      {/* 2.2 NOORTALK COMMUNITY REFLECTION & STORIES SHOWCASE (Open Horizontal Reel) */}
      <section className="py-4 border-b border-white/10 space-y-3">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <p className="text-[10px] font-bold text-emerald-400 uppercase tracking-[0.22em]">
              Global Ummah Stream
            </p>
            <h3 className="text-base sm:text-lg font-bold text-white tracking-tight">
              NoorTalk Community
            </h3>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('feed')}
            className="min-h-[38px] px-3.5 py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 font-semibold text-xs transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <span>Open NoorTalk</span>
            <ArrowRight size={13} />
          </button>
        </div>

        {/* Quick Social Stories Avatars Bar */}
        <div className="flex items-center gap-4 overflow-x-auto py-1 no-scrollbar">
          <button
            type="button"
            onClick={() => onNavigate('feed')}
            className="flex flex-col items-center gap-1.5 shrink-0 group cursor-pointer min-w-[56px]"
          >
            <div className="w-12 h-12 rounded-full border border-dashed border-emerald-400/60 bg-emerald-500/10 flex items-center justify-center text-emerald-300 group-hover:bg-emerald-500/20 transition-colors">
              <Plus size={18} />
            </div>
            <span className="text-[11px] font-medium text-slate-300 group-hover:text-emerald-300">Share</span>
          </button>

          {[
            { name: 'Dr. Tariq Al-Baqir', initials: 'TB', gradient: 'from-emerald-500/30 to-teal-600/30 text-emerald-200 ring-emerald-400/50' },
            { name: 'Ustadh Omar', initials: 'UO', gradient: 'from-amber-500/30 to-orange-600/30 text-amber-200 ring-amber-400/50' },
            { name: 'Fatima Zahra', initials: 'FZ', gradient: 'from-teal-500/30 to-cyan-600/30 text-teal-200 ring-teal-400/50' },
            { name: 'Hafiz Bilal', initials: 'HB', gradient: 'from-indigo-500/30 to-sky-600/30 text-indigo-200 ring-indigo-400/50' },
            { name: 'Maryam Noor', initials: 'MN', gradient: 'from-rose-500/30 to-amber-500/30 text-rose-200 ring-rose-400/50' }
          ].map((story, idx) => (
            <button
              type="button"
              key={idx}
              onClick={() => onNavigate('feed')}
              className="flex flex-col items-center gap-1.5 shrink-0 group cursor-pointer min-w-[56px]"
            >
              <div className={`w-12 h-12 rounded-full bg-gradient-to-br ${story.gradient} ring-1 flex items-center justify-center font-bold text-sm group-hover:scale-105 transition-transform`}>
                {story.initials}
              </div>
              <span className="text-[11px] font-medium text-slate-300 truncate max-w-[68px] group-hover:text-white">
                {story.name.split(' ')[0]}
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* 3. OPEN EDITORIAL DAILY HADITH / WISDOM SECTION (Swapped into Sanctuary Clock's previous slot) */}
      <motion.section
        id="tour-salam-soul"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        className="relative py-3 sm:py-4 px-1 border-b border-white/10 space-y-3"
      >
        {/* Minimal Unboxed Header Strip with Ayah / Hadith / Quote Tabs */}
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-2 text-xs text-slate-300 flex-wrap">
            {wisdomMode === 'ayah' && <BookOpen size={14} className="text-emerald-400" />}
            {wisdomMode === 'hadith' && <Sparkles size={14} className="text-amber-400" />}
            {wisdomMode === 'quote' && <Quote size={14} className="text-sky-400" />}
            <span className="font-bold uppercase tracking-wider text-brand-primary">
              {wisdomMode === 'ayah' ? 'Ayah of the Day' : wisdomMode === 'hadith' ? 'Hadith of the Day' : 'Quote of the Day'}
            </span>
            <span aria-hidden="true" className="text-slate-600">·</span>
            <span className="text-slate-400 font-medium">{currentWisdom.author}</span>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            <div className="flex items-center bg-white/[0.04] rounded-lg p-0.5 border border-white/10">
              {(['ayah', 'hadith', 'quote'] as WisdomMode[]).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setWisdomMode(mode)}
                  className={`px-2 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                    wisdomMode === mode
                      ? 'bg-brand-primary text-slate-950'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={handleNextWisdomMode}
              className="h-8 px-2.5 rounded-lg bg-white/[0.04] hover:bg-white/10 text-slate-300 hover:text-white text-[11px] font-medium flex items-center gap-1 transition-colors cursor-pointer"
              title="Switch between Ayah, Hadith, and Quote"
            >
              <RotateCcw size={12} className="text-brand-primary" />
              <span className="hidden sm:inline">Switch</span>
            </button>
            <button
              type="button"
              onClick={() => setShowHeartAtEase(true)}
              className="h-8 px-2.5 rounded-lg bg-white/[0.04] hover:bg-white/10 text-emerald-300 text-[11px] font-medium flex items-center gap-1 transition-colors cursor-pointer"
              title="Open 15-Second Heart at Ease Spotlight"
            >
              <Sparkles size={12} />
              <span>Calm</span>
            </button>
            <button
              type="button"
              onClick={handleToggleWisdomNotif}
              className={`h-8 w-8 rounded-lg flex items-center justify-center transition-colors cursor-pointer ${
                isWisdomNotifEnabled
                  ? 'bg-brand-primary/20 text-brand-primary'
                  : 'bg-white/[0.04] hover:bg-white/10 text-slate-400 hover:text-white'
              }`}
              title={isWisdomNotifEnabled ? 'Daily Alerts ON' : 'Enable Daily Alerts'}
              aria-label={isWisdomNotifEnabled ? 'Daily Alerts ON' : 'Enable Daily Alerts'}
            >
              <Bell size={13} />
            </button>
          </div>
        </div>

        {/* Toast Notification Alert Feedback */}
        <AnimatePresence>
          {wisdomNotifToast && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              className="px-3 py-2 rounded-xl bg-amber-500/15 border border-amber-400/30 text-amber-200 text-xs font-medium flex items-center gap-2"
            >
              <Bell size={13} className="text-amber-400 shrink-0" />
              <span>{wisdomNotifToast}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Open Typography Content (No Inner Boxes or Containers) */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-6 items-center">
          <div className="md:col-span-8 space-y-1.5">
            <h1 className="text-lg sm:text-xl md:text-2xl font-bold text-white tracking-tight leading-snug">
              "{currentWisdom.mainText}"
            </h1>
            <p className="text-xs text-slate-400 font-medium">
              <span>{currentWisdom.source}</span>
              <span aria-hidden="true" className="mx-1.5 text-slate-600">·</span>
              <span className="text-amber-200/80 italic">{currentWisdom.reflection}</span>
            </p>
          </div>

          <div className="md:col-span-4 md:text-right">
            <p className="arabic-text text-lg sm:text-xl font-arabic font-bold text-brand-primary leading-relaxed">
              {currentWisdom.arabic || 'حِكْمَةُ الْيَوْمِ وَنُورُ الْقَلْبِ'}
            </p>
          </div>
        </div>

        {/* Fellow Users Who Liked Preview Strip */}
        {(wisdomLikesCount > 0 || wisdomEngagement.recentLikers.length > 0) && (
          <div className="relative flex items-center justify-between gap-2 flex-wrap pt-0.5">
            <button
              type="button"
              onClick={() => setShowWisdomLikersList(prev => !prev)}
              className="flex items-center gap-2 text-[11px] text-slate-300 hover:text-white transition-colors cursor-pointer group/likers"
            >
              <div className="flex -space-x-1.5">
                {wisdomEngagement.recentLikers.slice(0, 4).map((liker) => (
                  <div
                    key={liker.uid}
                    className="w-5 h-5 rounded-full border border-slate-900 bg-gradient-to-br from-rose-500/80 to-amber-500/80 flex items-center justify-center text-[9px] font-black text-white overflow-hidden"
                    title={liker.name}
                  >
                    {liker.photoURL ? (
                      <img src={liker.photoURL} alt={liker.name} className="w-full h-full object-cover" />
                    ) : (
                      (liker.name || 'S').charAt(0).toUpperCase()
                    )}
                  </div>
                ))}
              </div>
              <span className="text-slate-400 group-hover/likers:text-slate-200">
                {(() => {
                  const names = wisdomEngagement.recentLikers.map(l =>
                    l.uid === activeUserUid ? 'You' : l.name
                  );
                  if (names.length === 0) {
                    return `${wisdomLikesCount} ${wisdomLikesCount === 1 ? 'seeker' : 'fellow seekers'} liked this`;
                  }
                  if (names.length === 1) {
                    return `Liked by ${names[0]}`;
                  }
                  if (names.length === 2 && wisdomLikesCount <= 2) {
                    return `Liked by ${names[0]} and ${names[1]}`;
                  }
                  const others = Math.max(0, wisdomLikesCount - 2);
                  return others > 0
                    ? `Liked by ${names[0]}, ${names[1]} & ${others} fellow ${others === 1 ? 'seeker' : 'seekers'}`
                    : `Liked by ${names.slice(0, 2).join(', ')}`;
                })()}
              </span>
            </button>

            <AnimatePresence>
              {showWisdomLikersList && wisdomEngagement.recentLikers.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 4 }}
                  className="w-full mt-1 p-3 rounded-2xl bg-slate-950/90 border border-white/10 space-y-2"
                >
                  <div className="flex items-center justify-between text-[11px] font-bold text-slate-300">
                    <span className="flex items-center gap-1.5">
                      <Users size={12} className="text-rose-400" />
                      <span>Fellow Seekers Who Liked ({wisdomLikesCount})</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowWisdomLikersList(false)}
                      className="text-slate-500 hover:text-white cursor-pointer"
                    >
                      <X size={13} />
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {wisdomEngagement.recentLikers.map((liker) => {
                      const emoji =
                        liker.reaction === 'dua'
                          ? '🤲'
                          : liker.reaction === 'sparkle'
                          ? '✨'
                          : liker.reaction === 'like'
                          ? '👍'
                          : '❤️';
                      return (
                        <span
                          key={liker.uid}
                          className="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg bg-white/[0.05] border border-white/10 text-[11px] text-slate-200"
                        >
                          <span>{emoji}</span>
                          <span className="font-semibold">
                            {liker.uid === activeUserUid ? 'You' : liker.name}
                          </span>
                        </span>
                      );
                    })}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}

        {/* Interactive Utility Controls (Khatam & Noor Style: Reactions, Comments, Share, Audio, Copy) */}
        <div className="flex flex-wrap items-center gap-1.5 pt-0.5 relative">
          {/* Like + Quick Reactions Picker */}
          <div className="relative flex items-center gap-1">
            <button
              type="button"
              onClick={handleToggleLikeWisdom}
              className={`h-8 px-2.5 rounded-lg text-[11px] font-medium flex items-center gap-1.5 transition-colors cursor-pointer relative ${
                isWisdomLiked
                  ? 'bg-rose-500/15 text-rose-300 border border-rose-500/30'
                  : 'bg-white/[0.04] hover:bg-white/10 text-slate-300'
              }`}
              title={isWisdomLiked ? 'Liked (+2 Hasanat saved)' : 'Like (+2 Hasanat)'}
            >
              {myWisdomReaction === 'dua' ? (
                <span>🤲</span>
              ) : myWisdomReaction === 'sparkle' ? (
                <span>✨</span>
              ) : myWisdomReaction === 'like' ? (
                <span>👍</span>
              ) : (
                <Heart
                  size={13}
                  className={isWisdomLiked ? 'fill-rose-400 text-rose-400' : 'text-slate-400'}
                />
              )}
              <span className="tabular-nums font-semibold">{wisdomLikesCount}</span>
              <AnimatePresence>
                {showHeartPop && (
                  <motion.div
                    initial={{ opacity: 1, scale: 0.5, y: 0 }}
                    animate={{ opacity: 0, scale: 1.6, y: -18 }}
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 flex items-center justify-center pointer-events-none"
                  >
                    <Heart size={20} className="fill-rose-400 text-rose-400" />
                  </motion.div>
                )}
              </AnimatePresence>
            </button>

            <button
              type="button"
              onClick={() => setShowWisdomReactionMenu(prev => !prev)}
              className="h-8 px-2 rounded-lg bg-white/[0.04] hover:bg-white/10 text-slate-300 text-[11px] cursor-pointer"
              title="More spiritual reactions (❤️ 👍 ✨ 🤲)"
            >
              🤲
            </button>

            <AnimatePresence>
              {showWisdomReactionMenu && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9, y: 6 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9, y: 6 }}
                  className="absolute left-0 bottom-10 z-30 flex items-center gap-1 p-1.5 rounded-xl bg-slate-950/95 border border-white/15 shadow-2xl"
                >
                  {(
                    [
                      { type: 'heart', emoji: '❤️', label: 'Love' },
                      { type: 'like', emoji: '👍', label: 'Beneficial' },
                      { type: 'sparkle', emoji: '✨', label: 'MashaAllah' },
                      { type: 'dua', emoji: '🤲', label: 'Ameen' }
                    ] as const
                  ).map((r) => (
                    <button
                      key={r.type}
                      type="button"
                      onClick={(ev) => handleReactWisdom(r.type, ev)}
                      className={`px-2 py-1 rounded-lg text-xs flex items-center gap-1 cursor-pointer transition-colors ${
                        myWisdomReaction === r.type
                          ? 'bg-emerald-500/25 text-emerald-300'
                          : 'hover:bg-white/10 text-slate-200'
                      }`}
                      title={r.label}
                    >
                      <span>{r.emoji}</span>
                      {(wisdomEngagement.reactions[r.type] || 0) > 0 && (
                        <span className="text-[10px] tabular-nums">{wisdomEngagement.reactions[r.type]}</span>
                      )}
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Comments Toggle Button */}
          <button
            type="button"
            onClick={() => setShowWisdomComments(prev => !prev)}
            className={`h-8 px-2.5 rounded-lg text-[11px] font-medium flex items-center gap-1.5 transition-colors cursor-pointer ${
              showWisdomComments
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                : 'bg-white/[0.04] hover:bg-white/10 text-slate-300'
            }`}
            title="View & write community comments and Duas"
          >
            <MessageCircle size={13} className={showWisdomComments ? 'text-emerald-400' : 'text-slate-400'} />
            <span className="tabular-nums font-semibold">{wisdomCommentsCount}</span>
            <span className="hidden sm:inline">Comments</span>
          </button>

          {/* Share Button with Live Shares Count */}
          <button
            type="button"
            onClick={handleShareQuote}
            className="h-8 px-2.5 rounded-lg bg-white/[0.04] hover:bg-white/10 text-slate-300 hover:text-white text-[11px] font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
            title="Share to Noor Talk, WhatsApp, Telegram, or social media"
          >
            <Share2 size={12} className="text-cyan-300" />
            <span>Share</span>
            {(wisdomEngagement.sharesCount || 0) > 0 && (
              <span className="tabular-nums text-[10px] text-cyan-300 font-bold">
                ({wisdomEngagement.sharesCount})
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={handlePlayQuoteVoice}
            className={`h-8 px-2.5 rounded-lg text-[11px] font-medium flex items-center gap-1.5 transition-colors cursor-pointer ${
              isPlayingQuoteVoice
                ? 'bg-amber-400 text-slate-950 font-semibold'
                : 'bg-white/[0.04] hover:bg-white/10 text-slate-300'
            }`}
            title={`Listen to this daily ${wisdomMode}`}
          >
            {isPlayingQuoteVoice ? <Pause size={12} className="fill-current" /> : <Play size={12} className="fill-current" />}
            <span>{isPlayingQuoteVoice ? 'Pause' : 'Audio'}</span>
          </button>

          <button
            type="button"
            onClick={handleCopyQuote}
            className="h-8 px-2.5 rounded-lg bg-white/[0.04] hover:bg-white/10 text-slate-300 hover:text-white text-[11px] font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
            title="Copy text"
          >
            {copiedQuote ? <Check size={12} className="text-emerald-400" /> : <Quote size={12} />}
            <span>{copiedQuote ? 'Copied' : 'Copy'}</span>
          </button>

          <button
            type="button"
            onClick={handleContinue}
            className="h-8 px-2.5 rounded-lg bg-white/[0.04] hover:bg-white/10 text-slate-300 hover:text-white text-[11px] font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
            title={lastRead ? `Resume ${lastRead.title}` : 'Read Quran'}
          >
            <BookOpen size={12} />
            <span>{lastRead ? 'Resume' : 'Quran'}</span>
          </button>

          <button
            type="button"
            onClick={() => setIsBannerLightboxOpen(true)}
            className="h-8 w-8 rounded-lg bg-white/[0.04] hover:bg-white/10 text-slate-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
            title="Expand Sanctuary Artwork"
            aria-label="Expand artwork"
          >
            <ZoomIn size={13} />
          </button>

          <button
            type="button"
            onClick={() =>
              isFriday
                ? onNavigate('resources', { resId: 'quran', surahNumber: 18 })
                : onNavigate('resources', { resId: 'adhkar' })
            }
            className="h-8 px-2.5 rounded-lg bg-white/[0.04] hover:bg-white/10 text-slate-300 hover:text-white text-[11px] font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
            title={isFriday ? 'Read Surah Al-Kahf on Friday' : 'Daily Adhkar & Calm'}
          >
            <Moon size={12} />
            <span>{isFriday ? 'Al-Kahf' : 'Adhkar'}</span>
          </button>
        </div>

        {/* Expandable Ummah Comments & Threaded Replies (Matches Khatam & Noor) */}
        <AnimatePresence>
          {showWisdomComments && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden pt-2"
            >
              <div className="p-3.5 sm:p-4 rounded-2xl bg-white/[0.03] border border-white/10 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="text-xs font-black uppercase tracking-wider text-white flex items-center gap-2">
                    <MessageCircle size={14} className="text-emerald-400" />
                    <span>
                      Ummah Reflections on {wisdomMode === 'ayah' ? 'Ayah' : wisdomMode === 'hadith' ? 'Hadith' : 'Quote'} ({wisdomComments.length})
                    </span>
                  </h4>
                  <button
                    type="button"
                    onClick={() => setShowWisdomComments(false)}
                    className="text-slate-400 hover:text-white cursor-pointer"
                  >
                    <X size={14} />
                  </button>
                </div>

                {/* Quick Dua Chips (Same as Khatam) */}
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
                  {['🤲 Ameen', '✨ MashaAllah', '🌿 SubhanAllah', '💫 JazakAllah Khair', '📖 Allahu Akbar'].map((chip) => (
                    <button
                      key={chip}
                      type="button"
                      onClick={() => handleSubmitWisdomComment(undefined, chip)}
                      className="min-h-[30px] px-2.5 py-1 rounded-full bg-white/5 hover:bg-emerald-500/20 border border-white/10 hover:border-emerald-400/40 text-[11px] font-bold text-slate-200 hover:text-emerald-300 shrink-0 transition-all cursor-pointer"
                    >
                      {chip}
                    </button>
                  ))}
                </div>

                {/* Comment Input Form */}
                <form onSubmit={(e) => handleSubmitWisdomComment(e)} className="space-y-2">
                  {replyingToWisdomComment && (
                    <div className="flex items-center justify-between px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-[11px] text-emerald-300">
                      <span>
                        Replying to <strong>@{replyingToWisdomComment.userName}</strong>
                      </span>
                      <button
                        type="button"
                        onClick={() => setReplyingToWisdomComment(null)}
                        className="text-slate-400 hover:text-white cursor-pointer"
                      >
                        <X size={13} />
                      </button>
                    </div>
                  )}
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={wisdomCommentText}
                      onChange={(e) => setWisdomCommentText(e.target.value)}
                      placeholder={
                        replyingToWisdomComment
                          ? `Write a reply to @${replyingToWisdomComment.userName}...`
                          : `Share your reflection or Dua on today's ${wisdomMode}...`
                      }
                      className="flex-1 min-h-[40px] bg-black/35 border border-white/15 focus:border-emerald-400 rounded-xl px-3.5 py-2 text-xs text-white placeholder-slate-500 outline-none"
                    />
                    <button
                      type="submit"
                      disabled={!wisdomCommentText.trim() || isSubmittingWisdomComment}
                      className="min-h-[40px] px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 text-slate-950 font-black text-xs flex items-center gap-1.5 cursor-pointer shrink-0 transition-all"
                    >
                      <Send size={13} />
                      <span>Post</span>
                    </button>
                  </div>
                </form>

                {/* Threaded Comments List */}
                {wisdomComments.length === 0 ? (
                  <div className="py-5 text-center rounded-xl bg-white/[0.02] border border-white/5 space-y-1">
                    <p className="text-xs font-bold text-slate-300">No reflections yet</p>
                    <p className="text-[11px] text-slate-500">
                      Be the first seeker to share a reflection or say Ameen (+5 Hasanat).
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
                    {wisdomComments
                      .filter(c => !c.parentCommentId)
                      .map((comment) => {
                        const isAdmin = AdminConfigService.isAdminUser(currentUser);
                        const canDelete = isAdmin || (activeUserUid && comment.userId === activeUserUid);
                        const hasLiked = (comment.likedBy || []).includes(activeUserUid);
                        const hasAmeened = (comment.ameenedBy || []).includes(activeUserUid);
                        const replies = wisdomComments.filter(r => r.parentCommentId === comment.id);

                        return (
                          <div key={comment.id} className="p-3 rounded-xl bg-white/[0.04] border border-white/10 space-y-2">
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex items-start gap-2.5 min-w-0">
                                <div className="w-7 h-7 rounded-full bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 flex items-center justify-center font-black text-[11px] shrink-0 overflow-hidden">
                                  {comment.userAvatar ? (
                                    <img src={comment.userAvatar} alt={comment.userName} className="w-full h-full object-cover" />
                                  ) : (
                                    (comment.userName || 'S').charAt(0).toUpperCase()
                                  )}
                                </div>
                                <div className="min-w-0 space-y-1">
                                  <div className="flex items-center gap-2 flex-wrap">
                                    <span className="text-xs font-black text-white">{comment.userName}</span>
                                    {comment.userRole && (
                                      <span className="text-[9px] font-bold uppercase tracking-wider text-amber-300 bg-amber-500/15 px-1.5 py-0.5 rounded">
                                        {comment.userRole}
                                      </span>
                                    )}
                                    <span className="text-[10px] text-slate-500">
                                      {new Date(comment.createdAt).toLocaleDateString()}
                                    </span>
                                  </div>
                                  <p className="text-xs text-slate-200 leading-relaxed break-words">{comment.text}</p>
                                  <div className="flex items-center gap-2 pt-0.5 flex-wrap">
                                    <button
                                      type="button"
                                      onClick={() => DailyWisdomSocialService.reactToComment(wisdomDocId, comment.id, 'ameen', activeUserUid)}
                                      className={`px-2 py-0.5 rounded-lg text-[10px] font-bold flex items-center gap-1 cursor-pointer tabular-nums ${
                                        hasAmeened ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' : 'bg-white/5 text-slate-400 hover:text-emerald-300'
                                      }`}
                                    >
                                      <span>🤲 Ameen</span>
                                      {(comment.ameensCount || 0) > 0 && <span>({comment.ameensCount})</span>}
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => DailyWisdomSocialService.reactToComment(wisdomDocId, comment.id, 'like', activeUserUid)}
                                      className={`px-2 py-0.5 rounded-lg text-[10px] font-bold flex items-center gap-1 cursor-pointer tabular-nums ${
                                        hasLiked ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30' : 'bg-white/5 text-slate-400 hover:text-rose-300'
                                      }`}
                                    >
                                      <Heart size={10} className={hasLiked ? 'fill-rose-400' : ''} />
                                      <span>{comment.likesCount || 0}</span>
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setReplyingToWisdomComment(comment)}
                                      className="px-2 py-0.5 rounded-lg text-[10px] font-bold text-slate-400 hover:text-white bg-white/5 cursor-pointer"
                                    >
                                      Reply
                                    </button>
                                  </div>
                                </div>
                              </div>
                              {canDelete && (
                                <button
                                  type="button"
                                  onClick={() => DailyWisdomSocialService.deleteComment(wisdomDocId, comment.id, currentUser)}
                                  className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 cursor-pointer shrink-0"
                                  title="Delete comment"
                                >
                                  <Trash2 size={12} />
                                </button>
                              )}
                            </div>

                            {/* Nested Replies */}
                            {replies.length > 0 && (
                              <div className="ml-6 pl-3 border-l border-emerald-500/25 space-y-1.5">
                                {replies.map((reply) => {
                                  const canDeleteReply = isAdmin || (activeUserUid && reply.userId === activeUserUid);
                                  const replyHasAmeen = (reply.ameenedBy || []).includes(activeUserUid);
                                  const replyHasLike = (reply.likedBy || []).includes(activeUserUid);
                                  return (
                                    <div key={reply.id} className="p-2 rounded-xl bg-black/25 border border-white/5 flex items-start justify-between gap-2">
                                      <div className="space-y-1 min-w-0">
                                        <div className="flex items-center gap-1.5 flex-wrap">
                                          <span className="text-[11px] font-black text-white">{reply.userName}</span>
                                          {reply.replyToUser && (
                                            <span className="text-[10px] text-emerald-300 font-bold">@{reply.replyToUser}</span>
                                          )}
                                        </div>
                                        <p className="text-xs text-slate-300 leading-relaxed break-words">{reply.text}</p>
                                        <div className="flex items-center gap-2 pt-0.5">
                                          <button
                                            type="button"
                                            onClick={() => DailyWisdomSocialService.reactToComment(wisdomDocId, reply.id, 'ameen', activeUserUid)}
                                            className={`px-2 py-0.5 rounded text-[9px] font-bold cursor-pointer tabular-nums ${
                                              replyHasAmeen ? 'bg-emerald-500/20 text-emerald-300' : 'text-slate-400 hover:text-emerald-300'
                                            }`}
                                          >
                                            🤲 {reply.ameensCount || 0}
                                          </button>
                                          <button
                                            type="button"
                                            onClick={() => DailyWisdomSocialService.reactToComment(wisdomDocId, reply.id, 'like', activeUserUid)}
                                            className={`px-2 py-0.5 rounded text-[9px] font-bold cursor-pointer flex items-center gap-1 tabular-nums ${
                                              replyHasLike ? 'bg-rose-500/20 text-rose-300' : 'text-slate-400 hover:text-rose-300'
                                            }`}
                                          >
                                            <Heart size={9} className={replyHasLike ? 'fill-rose-400' : ''} />
                                            {reply.likesCount || 0}
                                          </button>
                                        </div>
                                      </div>
                                      {canDeleteReply && (
                                        <button
                                          type="button"
                                          onClick={() => DailyWisdomSocialService.deleteComment(wisdomDocId, reply.id, currentUser)}
                                          className="p-1 text-slate-500 hover:text-rose-400 cursor-pointer shrink-0"
                                          title="Delete reply"
                                        >
                                          <Trash2 size={11} />
                                        </button>
                                      )}
                                    </div>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        );
                      })}
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.section>

      {/* 3. RAMADAN HUB / COUNTDOWN / EID SHAWWAL / WHITE DAYS / RAMADAN HORIZON */}
      {isRamadanActive ? (
        <RamadanHub 
          currentTime={currentTime} 
          prayerData={prayerData} 
          addHasanat={addHasanat} 
          showGoldenParticles={false}
          onExitRamadanMode={() => {
            localStorage.setItem('force-ramadan-mode', 'false');
            window.dispatchEvent(new CustomEvent('ramadan_mode_updated'));
            setForceRamadan(false);
            setPreviewRamadanCountdown(false);
          }}
        />
      ) : shouldShowRamadanCountdown ? (
        <RamadanCountdownWidget 
          currentTime={currentTime}
          onNavigate={onNavigate}
          addHasanat={addHasanat}
          onActivateRamadanMode={() => {
            localStorage.setItem('force-ramadan-mode', 'true');
            window.dispatchEvent(new CustomEvent('ramadan_mode_updated'));
            setForceRamadan(true);
          }}
          onClosePreview={() => setPreviewRamadanCountdown(false)}
        />
      ) : ramadanStatus.isEidAlFitr || ramadanStatus.isShawwalSixWindow ? (
        <section className="py-5 border-b border-white/10 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-amber-500/15 flex items-center justify-center text-amber-300 shrink-0">
                <Sparkles size={19} />
              </div>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
                  {ramadanStatus.isEidAlFitr
                    ? `Eid al-Fitr Mubarak · ${ramadanStatus.shawwalDay} Shawwal`
                    : `Shawwal Sunnah Fast Window · ${ramadanStatus.shawwalDay} Shawwal`}
                </p>
                <h3 className="text-lg sm:text-xl font-bold text-white tracking-tight">
                  {ramadanStatus.isEidAlFitr
                    ? 'Taqabbal Allahu Minna Wa Minkum'
                    : 'Six Days of Shawwal Sunnah Tracker'}
                </h3>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                localStorage.setItem('force-ramadan-mode', 'true');
                window.dispatchEvent(new CustomEvent('ramadan_mode_updated'));
                setForceRamadan(true);
              }}
              className="min-h-[40px] px-4 py-2 rounded-xl bg-white/[0.06] hover:bg-white/10 text-amber-200 text-xs font-bold cursor-pointer transition-colors shrink-0"
            >
              Open Ramadan & Eid Guide
            </button>
          </div>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-white/10 pt-4">
            <p className="text-xs text-slate-300 max-w-xl">
              "Whoever fasts Ramadan and follows it with six days of Shawwal, it is as if they fasted the entire year." (Sahih Muslim 1164)
            </p>
            <div className="flex items-center gap-2">
              {shawwalFastDays.map((done, idx) => (
                <button
                  type="button"
                  key={idx}
                  onClick={() => {
                    const next = [...shawwalFastDays];
                    next[idx] = !next[idx];
                    setShawwalFastDays(next);
                    localStorage.setItem('sanctuary_shawwal_six_days', JSON.stringify(next));
                    if (next[idx] && addHasanat) addHasanat(25);
                  }}
                  className={`min-w-[40px] min-h-[40px] rounded-xl border text-xs font-mono font-bold cursor-pointer transition-colors ${
                    done
                      ? 'bg-emerald-500/20 border-emerald-400/45 text-emerald-200'
                      : 'bg-white/[0.04] border-white/10 text-slate-300 hover:border-white/25'
                  }`}
                >
                  {idx + 1}
                </button>
              ))}
            </div>
          </div>
        </section>
      ) : isWhiteDaysWindow ? (
        <WhiteDaysWidget 
          addHasanat={addHasanat} 
          onNavigateToFastTracker={() => onNavigate('resources', { resId: 'tracker' })} 
          daysUntilRamadan={ramadanStatus.daysUntilRamadan}
          onPreviewRamadanCountdown={() => setPreviewRamadanCountdown(true)}
        />
      ) : (
        <section className="py-5 border-b border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-11 h-11 rounded-full bg-amber-500/15 border border-amber-400/25 flex items-center justify-center text-amber-300 shrink-0">
              <Moon size={20} className="fill-amber-300/20" />
            </div>
            <div className="space-y-0.5">
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-amber-300">
                Ramadan Horizon · Auto-Activates 1 Ramadan
              </p>
              <h4 className="text-base sm:text-lg font-bold text-white tracking-tight tabular-nums">
                {ramadanStatus.daysUntilRamadan} Days Until Ramadan{' '}
                <span className="text-slate-400 font-normal text-sm">
                  ({ramadanStatus.nextRamadanStartStr})
                </span>
              </h4>
              <p className="text-xs text-slate-400">
                Automatic Suhoor, Iftar, Khatam &amp; Last 10 Nights sanctuary wakes on crescent moon, or preview anytime.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setPreviewRamadanCountdown(true)}
              className="min-h-[44px] px-3.5 py-2 rounded-xl bg-white/[0.05] hover:bg-white/10 text-slate-200 text-xs font-bold transition-colors cursor-pointer"
            >
              Countdown
            </button>
            <button
              type="button"
              onClick={() => {
                localStorage.setItem('force-ramadan-mode', 'true');
                window.dispatchEvent(new CustomEvent('ramadan_mode_updated'));
                setForceRamadan(true);
              }}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs transition-colors cursor-pointer flex items-center gap-1.5"
            >
              <Sparkles size={14} />
              <span>Preview Ramadan Mode</span>
            </button>
          </div>
        </section>
      )}

      {/* 5. DEVOTION STREAK MILESTONE STRIP */}
      <section
        id="tour-streak-fire"
        className="py-5 border-b border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <div className="flex items-center gap-4">
          <div className={`w-12 h-12 rounded-full flex items-center justify-center shrink-0 ${
            streak >= 7
              ? 'bg-gradient-to-br from-orange-500 to-amber-400 text-slate-950'
              : 'bg-white/[0.06] text-amber-300'
          }`}>
            <Flame size={22} className={streak >= 7 ? 'fill-current' : ''} />
          </div>

          <div className="space-y-0.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-amber-300">
                Spiritual Devotion Streak
              </span>
              {streak >= 7 && (
                <span className="text-[11px] font-semibold text-orange-300">
                  · 7+ Days Active
                </span>
              )}
            </div>
            <h4 className="text-lg sm:text-xl font-bold text-white tracking-tight">
              <span className="tabular-nums">{streak}</span> {streak === 1 ? 'Day' : 'Days'} Istiqamah Streak
            </h4>
            <p className="text-xs text-slate-400 max-w-xl">
              {streak >= 7
                ? `Masha'Allah, you have maintained an unbroken ${streak}-day spiritual streak.`
                : 'Return daily to nurture your spiritual consistency and ignite your 7-Day Istiqamah Flame.'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            if (updateStreak) updateStreak();
            if (addHasanat) addHasanat(5);
          }}
          className={`min-h-[42px] px-5 py-2 rounded-lg font-bold text-xs transition-colors cursor-pointer flex items-center gap-2 shrink-0 ${
            streak >= 7
              ? 'bg-amber-400 hover:bg-amber-300 text-slate-950'
              : 'bg-white/[0.06] hover:bg-white/10 text-white'
          }`}
        >
          <Flame size={14} className={streak >= 7 ? 'fill-current' : ''} />
          <span>{streak >= 7 ? 'Stoke The Flame (+5)' : 'Claim Daily Streak (+5)'}</span>
        </button>
      </section>

      {/* 7. DAILY SPIRITUAL VIGOR & DISCIPLINES (Open Editorial) */}
      <section id="tour-daily-vigor" className="py-5 border-b border-white/10 space-y-6">
        {/* Header & Inline Tabular Summary */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-brand-primary">
              <Sparkles size={13} />
              <span>Daily Spiritual Disciplines</span>
            </div>
            <h3 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
              Daily Vigor &amp; Actions
            </h3>
          </div>

          <div className="flex items-center gap-5 text-xs font-mono tabular-nums flex-wrap">
            <div>
              <span className="text-slate-400 font-sans mr-1.5">Progress</span>
              <span className="font-bold text-emerald-300">{vigorPercentage}%</span>
            </div>
            <div>
              <span className="text-slate-400 font-sans mr-1.5">Prayers</span>
              <span className="font-bold text-white">{completedPrayersCount}/5</span>
            </div>
            <div>
              <span className="text-slate-400 font-sans mr-1.5">Ayahs</span>
              <span className="font-bold text-amber-300">{quranAyahsRead}</span>
            </div>
            <div>
              <span className="text-slate-400 font-sans mr-1.5">Hadith</span>
              <span className="font-bold text-purple-300">{hadithReflected ? '1/1' : '0/1'}</span>
            </div>
          </div>
        </div>

        {/* 5 Obligatory Prayers Checklist (Borderless Row) */}
        <div className="space-y-3 border-y border-white/[0.06] py-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Sunrise size={15} className="text-emerald-400" />
              <span>5 Obligatory Prayers</span>
            </span>
            <button
              type="button"
              onClick={() => onNavigate('resources', { resId: 'five_pillars' })}
              className="text-xs font-semibold text-amber-300 hover:underline cursor-pointer"
            >
              Explore 5 Pillars &rarr;
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            {[
              { name: 'Fajr', icon: Sunrise, time: prayerData ? formatTime(prayerData.fajr) : '05:15 AM' },
              { name: 'Dhuhr', icon: Sun, time: prayerData ? formatTime(prayerData.dhuhr) : '12:30 PM' },
              { name: 'Asr', icon: CloudSun, time: prayerData ? formatTime(prayerData.asr) : '03:45 PM' },
              { name: 'Maghrib', icon: Sunset, time: prayerData ? formatTime(prayerData.maghrib) : '06:40 PM' },
              { name: 'Isha', icon: Moon, time: prayerData ? formatTime(prayerData.isha) : '08:05 PM' }
            ].map((p, idx) => {
              const isDone = !!prayersCompleted[p.name];
              const Icon = p.icon;
              return (
                <button
                  type="button"
                  key={`ramadan-hub-prayer-${p.name}-${idx}`}
                  onClick={() => togglePrayerCompleted(p.name)}
                  className={`min-h-[48px] px-3 py-2.5 rounded-lg transition-colors flex items-center justify-between gap-2 cursor-pointer text-left ${
                    isDone
                      ? 'bg-emerald-500/15 text-white'
                      : 'hover:bg-white/[0.04] text-slate-300'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                      isDone ? 'bg-emerald-400 text-slate-950' : 'border border-slate-600'
                    }`}>
                      {isDone && <Check size={12} />}
                    </div>
                    <div className="min-w-0">
                      <p className="font-bold text-xs sm:text-sm text-white truncate">{p.name}</p>
                      <p className="text-[11px] font-mono text-slate-400 tabular-nums">{p.time}</p>
                    </div>
                  </div>
                  <Icon size={14} className={isDone ? 'text-emerald-400 shrink-0' : 'text-slate-500 shrink-0'} />
                </button>
              );
            })}
          </div>
        </div>

        {/* Tri-Pillar Trackers: Open Hairline-Divided Columns */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-0 md:divide-x md:divide-white/10">
          {/* Hadith Reflection */}
          <div className="md:pr-6 space-y-3 flex flex-col justify-between">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
                  <Sparkles size={14} className="text-purple-400" />
                  <span>Hadith Reflection</span>
                </span>
                {hadithReflected && (
                  <span className="text-[11px] font-semibold text-emerald-300">Reflected ✓</span>
                )}
              </div>
              <p className="text-[11px] font-semibold text-brand-primary">{dailyHadith.narrator}</p>
              <p className="text-xs text-slate-300 leading-relaxed italic line-clamp-3">
                "{dailyHadith.english}"
              </p>
            </div>

            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={toggleHadithReflected}
                className={`min-h-[38px] flex-1 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                  hadithReflected
                    ? 'bg-emerald-500/15 text-emerald-300'
                    : 'bg-brand-primary text-brand-depth hover:brightness-110'
                }`}
              >
                {hadithReflected ? 'Reflected ✓' : 'Mark Reflected (+2)'}
              </button>
              <button
                type="button"
                onClick={handleHadithClick}
                className="min-h-[38px] px-3 py-1.5 bg-white/[0.04] hover:bg-white/10 text-slate-300 hover:text-white rounded-lg text-xs font-medium transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <BookOpen size={13} />
                <span>Library</span>
              </button>
            </div>
          </div>

          {/* Quran Recitation */}
          <div className="md:px-6 space-y-3 flex flex-col justify-between">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
                  <BookOpen size={14} className="text-amber-400" />
                  <span>Quran Recitation</span>
                </span>
                <span className="text-xs font-mono font-bold text-amber-300 tabular-nums">
                  {quranAyahsRead} Ayahs
                </span>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                Log your daily recitation to earn Hasanat and stay connected to the Noble Quran.
              </p>
            </div>

            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => incrementQuranAyahs(1)}
                className="min-h-[38px] flex-1 px-3 py-1.5 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold rounded-lg text-xs transition-colors cursor-pointer"
              >
                +1 Ayah
              </button>
              <button
                type="button"
                onClick={() => incrementQuranAyahs(5)}
                className="min-h-[38px] flex-1 px-3 py-1.5 bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 font-bold rounded-lg text-xs transition-colors cursor-pointer"
              >
                +5 Ayahs
              </button>
              <button
                type="button"
                onClick={() => onNavigate('quran')}
                className="min-h-[38px] px-3 py-1.5 bg-white/[0.04] hover:bg-white/10 text-slate-300 hover:text-white rounded-lg text-xs font-medium transition-colors cursor-pointer flex items-center gap-1.5"
              >
                <BookOpen size={13} />
                <span>Read</span>
              </button>
            </div>
          </div>

          {/* Quick Dhikr Bead */}
          <div className="md:pl-6 space-y-3 flex flex-col justify-between">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
                  <Activity size={14} className="text-emerald-400" />
                  <span>Quick Dhikr</span>
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setDhikrPhraseIdx(prev => (prev + 1) % dhikrPhrases.length);
                      playTactileChime('dhikr');
                    }}
                    className="p-1.5 rounded-lg bg-white/[0.04] hover:bg-white/10 text-slate-400 hover:text-white cursor-pointer"
                    title="Change Dhikr Phrase"
                  >
                    <RotateCcw size={12} />
                  </button>
                  <span className="text-xs font-mono font-bold text-emerald-300 tabular-nums">
                    {dhikrCount} / 33
                  </span>
                </div>
              </div>

              <div>
                <p className="text-base font-bold font-arabic text-emerald-300">
                  {dhikrPhrases[dhikrPhraseIdx]?.ar}
                </p>
                <p className="text-xs text-slate-300">
                  {dhikrPhrases[dhikrPhraseIdx]?.en} · <span className="text-slate-400">{dhikrPhrases[dhikrPhraseIdx]?.tr}</span>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  playTactileChime('dhikr');
                  incrementDhikr();
                }}
                className="min-h-[38px] flex-1 px-3 py-1.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-lg text-xs transition-colors cursor-pointer"
              >
                Tap Dhikr +1
              </button>
              <button
                type="button"
                onClick={() => onNavigate('resources', { resId: 'tasbih' })}
                className="min-h-[38px] px-3 py-1.5 bg-white/[0.04] hover:bg-white/10 text-slate-300 hover:text-white rounded-lg text-xs font-medium transition-colors cursor-pointer"
              >
                Tasbih
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 2.05 REALTIME PROPHETIC WISDOM SPOTLIGHT (Open Editorial) */}
      {currentTeaching && (
        <section className="py-5 space-y-5">
          <div className="flex items-center justify-between flex-wrap gap-3 border-b border-white/[0.06] pb-3">
            <div className="flex items-center gap-2.5 flex-wrap text-xs">
              <GraduationCap size={15} className="text-emerald-400" />
              <span className="font-bold uppercase tracking-wider text-amber-300">
                {currentTeaching.categoryLabel || currentTeaching.category.replace('_', ' ')}
              </span>
              {currentTeaching.featured && (
                <span className="text-amber-300 font-semibold flex items-center gap-1">
                  <Star size={11} className="fill-current" /> Featured Gem
                </span>
              )}
            </div>

            <div className="flex items-center gap-1.5">
              <span className="text-[11px] font-mono text-slate-400 mr-1 tabular-nums">
                {activeTeachingIdx + 1} / {liveTeachings.length}
              </span>

              <button
                type="button"
                onClick={handlePrevTeaching}
                disabled={liveTeachings.length <= 1}
                className="min-h-[36px] min-w-[36px] p-1.5 rounded-lg bg-white/[0.04] hover:bg-white/10 text-slate-300 hover:text-white transition-colors cursor-pointer disabled:opacity-40 flex items-center justify-center"
                title="Previous teaching"
              >
                <ChevronLeft size={16} />
              </button>

              <button
                type="button"
                onClick={handleNextTeaching}
                disabled={liveTeachings.length <= 1}
                className="min-h-[36px] min-w-[36px] p-1.5 rounded-lg bg-white/[0.04] hover:bg-white/10 text-slate-300 hover:text-white transition-colors cursor-pointer disabled:opacity-40 flex items-center justify-center"
                title="Next teaching"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {currentTeaching.imageUrl && (
              <div className="lg:col-span-4">
                <div
                  onClick={() => setTeachingLightboxUrl(currentTeaching.imageUrl)}
                  className="relative aspect-[4/3] rounded-2xl overflow-hidden bg-black/40 cursor-pointer group/img"
                >
                  <img
                    src={currentTeaching.imageUrl}
                    alt={currentTeaching.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover/img:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute bottom-2.5 right-2.5 p-1.5 rounded-lg bg-black/60 text-white/90">
                    <ZoomIn size={14} />
                  </div>
                </div>
              </div>
            )}

            <div className={`${currentTeaching.imageUrl ? 'lg:col-span-8' : 'lg:col-span-12'} space-y-3`}>
              <div className="space-y-1">
                <p className="text-xs text-slate-400">
                  {currentTeaching.scholarOrSource || currentTeaching.scholar || 'Sacred Tradition'}
                </p>
                <h3 className="text-xl sm:text-2xl font-bold text-white tracking-tight leading-snug">
                  {currentTeaching.title}
                </h3>
              </div>

              {(currentTeaching.arabicText || currentTeaching.arabic) && (
                <p className="font-arabic text-amber-200 text-lg sm:text-xl leading-loose text-right">
                  {currentTeaching.arabicText || currentTeaching.arabic}
                </p>
              )}

              <p className="text-sm text-slate-300 leading-relaxed">
                {currentTeaching.content}
              </p>

              <div className="pt-1 flex items-center gap-2 flex-wrap">
                {(() => {
                  const isTeachingLiked = (currentTeaching.likedBy || []).includes(activeUserUid);
                  const teachingLikesCount = currentTeaching.likes || 0;
                  const teachingCommentsCount = Math.max(currentTeaching.commentsCount || 0, teachingComments.length);
                  return (
                    <>
                      <button
                        type="button"
                        onClick={() => handleToggleLikeTeaching(currentTeaching.id)}
                        className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer ${
                          isTeachingLiked
                            ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                            : 'bg-white/[0.04] hover:bg-white/10 text-slate-300'
                        }`}
                      >
                        <Heart size={13} className={isTeachingLiked ? 'fill-current' : ''} />
                        <span className="tabular-nums">{teachingLikesCount}</span>
                        <span>{isTeachingLiked ? 'Liked' : 'Like (+2)'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setShowTeachingComments(prev => !prev)}
                        className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer ${
                          showTeachingComments
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                            : 'bg-white/[0.04] hover:bg-white/10 text-slate-300'
                        }`}
                      >
                        <MessageCircle size={13} />
                        <span className="tabular-nums">{teachingCommentsCount}</span>
                        <span>Comments</span>
                      </button>
                    </>
                  );
                })()}

                <button
                  type="button"
                  onClick={() => handlePlayTeachingVoice(currentTeaching)}
                  className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer ${
                    isPlayingTeachingVoice
                      ? 'bg-amber-400 text-slate-950 font-semibold'
                      : 'bg-white/[0.04] hover:bg-white/10 text-emerald-300'
                  }`}
                >
                  {isPlayingTeachingVoice ? <VolumeX size={13} /> : <Volume2 size={13} />}
                  <span>{isPlayingTeachingVoice ? 'Stop Audio' : 'Listen'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleCopyTeaching(currentTeaching)}
                  className="min-h-[36px] px-3 py-1.5 rounded-lg bg-white/[0.04] hover:bg-white/10 text-slate-300 hover:text-white text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  {copiedTeachingId === currentTeaching.id ? <Check size={13} className="text-emerald-400" /> : <Quote size={13} />}
                  <span>{copiedTeachingId === currentTeaching.id ? 'Copied' : 'Copy'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleShareTeaching(currentTeaching)}
                  className="min-h-[36px] px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Share2 size={13} />
                  <span>Share</span>
                  {(currentTeaching.sharesCount || 0) > 0 && (
                    <span className="tabular-nums">({currentTeaching.sharesCount})</span>
                  )}
                </button>

                {currentUser?.role === 'admin' && (
                  <button
                    type="button"
                    onClick={() => onNavigate('admin')}
                    className="min-h-[36px] px-3 py-1.5 rounded-lg bg-white/[0.04] hover:bg-white/10 text-sky-300 text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer ml-auto"
                  >
                    <Sparkles size={13} />
                    <span>Admin Edit</span>
                  </button>
                )}
              </div>

              {(currentTeaching.recentLikers?.length || 0) > 0 && (
                <p className="text-[11px] text-slate-400">
                  Liked by{' '}
                  {currentTeaching.recentLikers!
                    .slice(0, 2)
                    .map(l => (l.uid === activeUserUid ? 'You' : l.name))
                    .join(', ')}
                  {(currentTeaching.likes || 0) > 2
                    ? ` & ${(currentTeaching.likes || 0) - 2} fellow seekers`
                    : ''}
                </p>
              )}

              {showTeachingComments && (
                <div className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/10 space-y-3 mt-2">
                  <form onSubmit={(e) => handleSubmitTeachingComment(e)} className="space-y-2">
                    {replyingToTeachingComment && (
                      <div className="flex items-center justify-between px-3 py-1 rounded-lg bg-emerald-500/10 text-[11px] text-emerald-300">
                        <span>Replying to @{replyingToTeachingComment.userName}</span>
                        <button type="button" onClick={() => setReplyingToTeachingComment(null)}>
                          <X size={12} />
                        </button>
                      </div>
                    )}
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={teachingCommentText}
                        onChange={(e) => setTeachingCommentText(e.target.value)}
                        placeholder="Share a reflection on this teaching..."
                        className="flex-1 min-h-[38px] bg-black/35 border border-white/15 focus:border-emerald-400 rounded-xl px-3 py-1.5 text-xs text-white placeholder-slate-500 outline-none"
                      />
                      <button
                        type="submit"
                        disabled={!teachingCommentText.trim() || isSubmittingTeachingComment}
                        className="min-h-[38px] px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 text-slate-950 font-black text-xs flex items-center gap-1 cursor-pointer"
                      >
                        <Send size={12} />
                        <span>Post</span>
                      </button>
                    </div>
                  </form>

                  <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                    {teachingComments.filter(c => !c.parentCommentId).map((c) => {
                      const isAdmin = AdminConfigService.isAdminUser(currentUser);
                      const isLiked = (c.likedBy || []).includes(activeUserUid);
                      const canDelete = isAdmin || c.userId === activeUserUid;
                      const replies = teachingComments.filter(r => r.parentCommentId === c.id);
                      return (
                        <div key={c.id} className="p-2.5 rounded-xl bg-white/[0.04] border border-white/10 space-y-1.5">
                          <div className="flex items-start justify-between gap-2">
                            <div className="space-y-0.5 min-w-0">
                              <span className="text-xs font-bold text-white">{c.userName}</span>
                              <p className="text-xs text-slate-200 break-words">{c.text}</p>
                              <div className="flex items-center gap-2 pt-0.5">
                                <button
                                  type="button"
                                  onClick={() => IslamicWisdomService.reactToComment(currentTeaching.id, c.id, activeUserUid)}
                                  className={`px-2 py-0.5 rounded text-[10px] font-bold flex items-center gap-1 cursor-pointer ${
                                    isLiked ? 'bg-rose-500/20 text-rose-300' : 'bg-white/5 text-slate-400'
                                  }`}
                                >
                                  <Heart size={9} className={isLiked ? 'fill-rose-400' : ''} />
                                  {c.likesCount || 0}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setReplyingToTeachingComment(c)}
                                  className="px-2 py-0.5 rounded text-[10px] font-bold bg-white/5 text-slate-400 hover:text-white cursor-pointer"
                                >
                                  Reply
                                </button>
                              </div>
                            </div>
                            {canDelete && (
                              <button
                                type="button"
                                onClick={() => IslamicWisdomService.deleteComment(currentTeaching.id, c.id, currentUser)}
                                className="p-1 text-slate-500 hover:text-rose-400 cursor-pointer"
                              >
                                <Trash2 size={12} />
                              </button>
                            )}
                          </div>
                          {replies.length > 0 && (
                            <div className="ml-4 pl-2.5 border-l border-emerald-500/25 space-y-1">
                              {replies.map((r) => (
                                <div key={r.id} className="p-2 rounded-lg bg-black/25 text-xs flex items-start justify-between gap-2">
                                  <div>
                                    <span className="font-bold text-white mr-1">{r.userName}</span>
                                    {r.replyToUser && <span className="text-emerald-300 mr-1">@{r.replyToUser}</span>}
                                    <p className="text-slate-300">{r.text}</p>
                                  </div>
                                  {(isAdmin || r.userId === activeUserUid) && (
                                    <button
                                      type="button"
                                      onClick={() => IslamicWisdomService.deleteComment(currentTeaching.id, r.id, currentUser)}
                                      className="p-1 text-slate-500 hover:text-rose-400 cursor-pointer"
                                    >
                                      <Trash2 size={11} />
                                    </button>
                                  )}
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>

          {liveTeachings.length > 1 && (
            <div className="flex items-center justify-center gap-1.5 pt-1">
              {liveTeachings.map((t, idx) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveTeachingIdx(idx)}
                  className={`h-1.5 rounded-full transition-all cursor-pointer ${
                    idx === activeTeachingIdx
                      ? 'w-7 bg-emerald-400'
                      : 'w-2 bg-white/20 hover:bg-white/40'
                  }`}
                  title={t.title}
                />
              ))}
            </div>
          )}
        </section>
      )}

      {/* Lightbox for Informational Card Artwork */}
      {teachingLightboxUrl && (
        <MediaLightboxModal
          isOpen={!!teachingLightboxUrl}
          media={{
            url: teachingLightboxUrl,
            type: 'image',
            title: currentTeaching?.title || 'Islamic Wisdom Artwork',
            caption: currentTeaching?.content || ''
          }}
          onClose={() => setTeachingLightboxUrl(null)}
        />
      )}

      {/* Universal Media Lightbox Expansion Modal */}
      <MediaLightboxModal
        isOpen={isBannerLightboxOpen}
        onClose={() => setIsBannerLightboxOpen(false)}
        media={{
          url: dailyBanner.imageUrl || dailyBanner.fallbackImageUrl,
          title: dailyQuote.theme || 'Sanctuary Atmospheric Artwork',
          caption: `${dailyQuote.quote || ''} — ${dailyQuote.source || ''}`,
          author: 'Habibi Sanctuary Sacred Visuals'
        }}
      />

    </div>
  );
}
