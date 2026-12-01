import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useNavigate, useLocation } from 'react-router-dom';
import { 
  Library, 
  BookOpen,
  Users,
  Compass,
  ChevronRight,
  ChevronLeft,
  Sparkles,
  History,
  Calculator,
  Baby,
  Gamepad2,
  Clock,
  Moon,
  Star,
  MapPin,
  GraduationCap,
  Eye,
  Brain,
  ShoppingBag,
  Gem,
  BarChart3,
  CalendarDays,
  MessageCircle,
  Zap,
  Smartphone,
  Activity,
  Share2,
  Terminal,
  Bell,
  WifiOff,
  Mic,
  Search,
  ArrowRight,
  Copy,
  Check,
  Award,
  Heart,
  Sunrise,
  Landmark
} from 'lucide-react';
import QuranView from './QuranView.tsx';
import HadithLibraryView from './HadithLibraryView.tsx';
import FeedView from './FeedView.tsx';
import ToolsView from './ToolsView.tsx';
import AdhkarView from './AdhkarView.tsx';
import MarriageDuasCategoryView from './MarriageDuasCategoryView.tsx';
import ZakatCalculator from './ZakatCalculator.tsx';
import IslamicGuides from './IslamicGuides.tsx';
import NamesOfAllahView from './NamesOfAllahView.tsx';
import BabyNamesView from './BabyNamesView.tsx';
import GamesView from './GamesView.tsx';
import HajjUmrahHub from './HajjUmrahHub.tsx';
import HajjGame3D from './HajjGame3D.tsx';
import PrayerTimesView from './PrayerTimesView.tsx';
import IslamicFinanceView from './IslamicFinanceView.tsx';
import DownloadAppView from './DownloadAppView.tsx';
import NearbyMosquesMap from './NearbyMosquesMap.tsx';
import MadinaLandmarksView from './MadinaLandmarksView.tsx';
import QiblaView from './QiblaView.tsx';
import HijriCalendarView from './HijriCalendarView.tsx';
import HifzMemorizeView from './HifzMemorizeView.tsx';
import KhatamJourneyView from './KhatamJourneyView.tsx';
import IslamicWisdomView from './IslamicWisdomView.tsx';
import FiveDailyPrayersView from './FiveDailyPrayersView.tsx';
import FivePillarsView from './FivePillarsView.tsx';
import TrialExpiredPaywallModal from './TrialExpiredPaywallModal.tsx';
import { Surah, Ayah } from '../types.ts';

import OfflineManagerView from './OfflineManagerView.tsx';
import NotificationsView from './NotificationsView.tsx';
import SanctuaryOSCore from './SanctuaryOSCore.tsx';
import ReadLaterQueueView from './ReadLaterQueueView.tsx';
import CoinShopView from './CoinShopView.tsx';
import FirdausCharityView from './FirdausCharityView.tsx';
import { SanctuaryMedallionButton } from './SanctuaryMedallionIcons.tsx';
import sanctuaryClockBg from '../assets/images/sanctuary_clock_bg_1795771954680.jpg';
import quranMushafBg from '../assets/images/resource_quran_mushaf_1795771954829.jpg';
import kaabaPilgrimageBg from '../assets/images/resource_kaaba_pilgrimage_1795771955872.jpg';
import duaTasbihBg from '../assets/images/resource_dua_tasbih_1795771956284.jpg';
import islamicGeometryBg from '../assets/images/resource_islamic_geometry_1795771957337.jpg';
import salamSoulBg from '../assets/images/salam_soul_bg_1783445291609.jpg';
import habibiFocusBg from '../assets/images/habibi_focus_splash_1786912886877.jpg';
import kaabaDuaBg from '../assets/images/kaaba_dua_theme_bg_1786900551467.jpg';
import splashLanternBg from '../assets/images/splash_lantern_bg_1786900537610.jpg';

interface ResourcesViewProps {
  selectedSurah: Surah | null;
  onSelectSurah: (surah: Surah | null) => void;
  searchQuery: string;
  bookmarks: Ayah[];
  onToggleBookmark: (ayah: Ayah) => void;
  selectedReciter: number;
  onReciterChange: (id: number) => void;
  selectedHadithCollection: string;
  onHadithCollectionChange: (id: string) => void;
  initialResId?: TabType | null;
  addHasanat: (amount: number) => void;
  incrementDua: () => void;
  incrementVerse: () => void;
  language: string;
  setSearchQuery: (q: string) => void;
  isPremium: boolean;
  onShowPremium: () => void;
  currentUser: any;
}

type TabType = 'quran' | 'hadith' | 'feed' | 'noortalk' | 'tools' | 'dua' | 'names' | 'halal' | 'calendar' | 'adhkar' | 'zakat' | 'guides' | 'wisdom' | 'islamic_wisdom' | 'babynames' | 'names_old' | 'games' | 'prayer_times' | 'tasbih' | 'qibla' | 'khatam' | 'khatam_journey' | 'mosques' | 'madina_landmarks' | 'madinah_landmarks' | 'learn' | 'immerse' | 'memorise' | 'coin_shop' | 'firdaus_charity' | 'mirror' | 'finance' | 'library' | 'calendar_view' | 'market' | 'chat' | 'companion' | 'mobile' | 'offline' | 'readlater' | 'read_later' | 'hajj_umrah' | 'hajj_game' | 'anatomy' | 'system' | 'marriage_duas' | 'dua_categories' | 'five_prayers' | 'prayers_guide' | 'prayers' | 'five_pillars' | 'pillars' | 'arkan';

export default function ResourcesView({
  selectedSurah,
  onSelectSurah,
  searchQuery,
  bookmarks,
  onToggleBookmark,
  selectedReciter,
  onReciterChange,
  selectedHadithCollection,
  onHadithCollectionChange,
  initialResId,
  addHasanat,
  incrementDua,
  incrementVerse,
  language,
  setSearchQuery,
  isPremium,
  onShowPremium,
  currentUser
}: ResourcesViewProps) {
  const [activeRes, setActiveRes] = useState<TabType | null>(initialResId || null);
  const [isListening, setIsListening] = useState(false);
  const [selectedAnatomyTab, setSelectedAnatomyTab] = useState<'map' | 'navigation' | 'conservatory' | 'rewards' | 'market' | 'auth'>('map');
  const [copyStatus, setCopyStatus] = useState<string>('Copy Developer Prompt');
  const [lockedFeatureModal, setLockedFeatureModal] = useState<string | null>(null);
  const recognitionRef = useRef<any>(null);
  const navigate = useNavigate();
  const location = useLocation();

  const FREE_RESOURCE_IDS = [
    'qibla',
    'prayer_times',
    'prayers',
    'athan',
    'adhan',
    'prayertimes',
    'prayer-times',
    'five_prayers',
    'prayers_guide',
    'tasbih',
    'tools',
    'calendar',
    'calendar_view',
    'adhkar',
    'marriage_duas',
    'dua_categories',
    'quran',
    'chat',
    'feed',
    'noortalk',
    'offline',
    'readlater',
    'read_later',
    'creators',
    'about-creators',
    'about',
    'activity',
    'notifications',
    'system',
    'mosques',
    'madina_landmarks',
    'madinah_landmarks',
    'games',
    'coin_shop',
    'firdaus_charity',
    'firdaus',
  ];

  useEffect(() => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = false;
      recognitionRef.current.lang = 'en-US';

      recognitionRef.current.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setSearchQuery(transcript);
        setIsListening(false);
      };

      recognitionRef.current.onerror = () => setIsListening(false);
      recognitionRef.current.onend = () => setIsListening(false);
    }
  }, []);

  const toggleListening = () => {
    if (isListening) {
      recognitionRef.current?.stop();
    } else {
      recognitionRef.current?.start();
      setIsListening(true);
    }
  };

  useEffect(() => {
    if (location.state?.resetRes) {
      setActiveRes(null);
      onSelectSurah(null);
      return;
    }
    const rawTarget = initialResId || location.state?.activeRes;
    if (rawTarget) {
      let target = rawTarget;
      if (rawTarget === 'prayers' || rawTarget === 'prayer_times' || rawTarget === 'prayer-times' || rawTarget === 'prayertimes' || rawTarget === 'athan' || rawTarget === 'adhan') {
        target = 'prayer_times';
      }
      if (!isPremium && !FREE_RESOURCE_IDS.includes(target)) {
        setLockedFeatureModal(target);
        setActiveRes(null);
      } else {
        setActiveRes(target as TabType);
        if (target === 'quran' && location.state?.selectedSurah) {
          onSelectSurah(location.state.selectedSurah);
        }
      }
    }
  }, [initialResId, location.state, isPremium]);

  // Mid-session reactive lock: if subscription expires while a premium resource is open, lock immediately
  useEffect(() => {
    if (!isPremium && activeRes && !FREE_RESOURCE_IDS.includes(activeRes)) {
      setLockedFeatureModal(activeRes);
      setActiveRes(null);
      onSelectSurah(null);
    }
  }, [isPremium, activeRes]);

  const categories = [
    {
      title: 'DUA CATEGORIES',
      cards: [
        { 
          id: 'marriage_duas', 
          title: 'Marriage & Spousal Duas',
          arabic: 'أدعية الزواج والأسرة',
          subtitle: 'Spousal Mercy',
          icon: Heart, 
          image: kaabaDuaBg 
        },
        { 
          id: 'adhkar', 
          title: 'Daily Athkar & Duas',
          arabic: 'الأذكار والأدعية',
          subtitle: 'Morning & Evening',
          icon: Moon, 
          image: duaTasbihBg 
        },
        { 
          id: 'wisdom', 
          title: 'Islamic Wisdom & Picture Ilm',
          arabic: 'الحكمة الإسلامية',
          subtitle: 'Visual Reflections',
          icon: GraduationCap, 
          image: splashLanternBg 
        },
      ]
    },
    {
      title: 'DEEN',
      cards: [
        { id: 'five_pillars', title: '5 Pillars of Islam', arabic: 'أركان الإسلام', subtitle: 'Foundations', icon: Landmark, image: kaabaPilgrimageBg },
        { id: 'prayer_times', title: 'Prayer Times', arabic: 'مواقيت الصلاة', subtitle: 'Live Athan', icon: Clock, image: sanctuaryClockBg },
        { id: 'quran', title: 'Quran', arabic: 'القرآن الكريم', subtitle: '114 Surahs', icon: BookOpen, image: quranMushafBg },
        { id: 'tasbih', title: 'Tasbih', arabic: 'المسبحة الذكية', subtitle: 'Dhikr Counter', icon: History, image: duaTasbihBg },
        { id: 'qibla', title: 'Qibla', arabic: 'اتجاه القبلة', subtitle: '3D Compass', icon: Compass, image: kaabaDuaBg },
        { id: 'khatam', title: 'Khatam Journey', arabic: 'رحلة الختمة', subtitle: 'Completion Plan', icon: Star, image: salamSoulBg },
        { id: 'mosques', title: 'Sanctuaries Near You', arabic: 'المساجد القريبة', subtitle: 'Masjid Finder', icon: MapPin, image: kaabaPilgrimageBg },
        { id: 'immerse', title: 'Immersion', arabic: 'الخلوة الروحية', subtitle: 'Sanctuary Focus', icon: Eye, image: habibiFocusBg },
        { id: 'memorise', title: 'Aliyah Memorise', arabic: 'التحفيظ بالذكاء', subtitle: 'Tarteel Hifz', icon: Brain, image: quranMushafBg },
        { id: 'market', title: 'Halal Market', arabic: 'السوق المبارك', subtitle: 'Suq Bazaar', icon: ShoppingBag, image: islamicGeometryBg },
        { id: 'coin_shop', title: 'Coin Shop', arabic: 'متجر النور', subtitle: 'Noor Treasury', icon: Gem, image: splashLanternBg },
        { id: 'names', title: '99 Names', arabic: 'أسماء الله الحسنى', subtitle: 'Divine Attributes', icon: Sparkles, image: splashLanternBg },
        { id: 'zakat', title: 'Zakat Calculator', arabic: 'حاسبة الزكاة', subtitle: 'Nisab & Charity', icon: Calculator, image: islamicGeometryBg },
        { id: 'babynames', title: 'Baby Names', arabic: 'أسماء المواليد', subtitle: 'Islamic Origins', icon: Baby, image: salamSoulBg },
        { id: 'games', title: 'Ilm Games', arabic: 'ألعاب العلم', subtitle: 'Faith Quests', icon: Gamepad2, image: habibiFocusBg },
      ]
    },
    {
      title: 'PILGRIMAGE',
      cards: [
        { id: 'hajj_umrah', title: 'Hajj & Umrah', arabic: 'دليل الحج والعمرة', subtitle: 'Sacred Steps', icon: MapPin, image: kaabaPilgrimageBg },
        { id: 'madina_landmarks', title: 'Madina Landmarks', arabic: 'معالم المدينة المنورة', subtitle: 'Ziyarah & Duas', icon: Landmark, image: kaabaDuaBg },
        { id: 'hajj_game', title: 'Pilgrimage Quest', arabic: 'رحلة الحج', subtitle: 'Interactive Map', icon: Gamepad2, image: kaabaDuaBg },
        { id: 'wisdom', title: 'Islamic Wisdom & Teachings', arabic: 'الحكمة والتعليم', subtitle: 'Scholars & Ilm', icon: GraduationCap, image: quranMushafBg },
      ]
    },
    {
      title: 'PREMIUM',
      cards: [
        { id: 'companion', title: 'Habibi Aliyah AI', arabic: 'الرفيق الذكي', subtitle: 'Talk & Journal', icon: Sparkles, image: habibiFocusBg, premium: true },
        { id: 'finance', title: 'Islamic Finance', arabic: 'التمويل الإسلامي', subtitle: 'Halal Wealth', icon: BarChart3, image: islamicGeometryBg, premium: true },
        { id: 'hadith', title: 'Hadith Library', arabic: 'مكتبة الحديث', subtitle: 'Authentic Sunnah', icon: Library, image: quranMushafBg, premium: true },
        { id: 'calendar', title: 'Hijri Calendar', arabic: 'التقويم الهجري', subtitle: 'Sacred Months', icon: CalendarDays, image: sanctuaryClockBg, premium: false },
      ]
    },
    {
      title: 'COMMUNITY',
      cards: [
        { id: 'firdaus_charity', title: 'Firdaus Charity Hub', arabic: 'جمعية الفردوس الخيرية', subtitle: 'Humanitarian Relief', icon: Heart, image: kaabaPilgrimageBg, premium: false },
        { id: 'readlater', title: 'Read Later Queue', arabic: 'قائمة القراءة', subtitle: 'Saved Study', icon: Clock, image: salamSoulBg, premium: false },
        { id: 'creators', title: 'About App Creators', arabic: 'عن المطورين', subtitle: 'Vision & Team', icon: Heart, image: splashLanternBg, premium: false },
        { id: 'chat', title: 'Community Chat', arabic: 'مجتمع المحبين', subtitle: 'Live Circles', icon: Users, image: kaabaPilgrimageBg, premium: false },
        { id: 'feed', title: 'NoorTalk Feed', arabic: 'مجتمع نور توك', subtitle: 'Reflections', icon: Compass, image: duaTasbihBg, premium: false },
        { id: 'offline', title: 'Offline Sanctuary', arabic: 'الوضع دون إنترنت', subtitle: 'Saved Audio', icon: WifiOff, image: islamicGeometryBg, premium: false }
      ]
    },
    {
      title: 'SYSTEM ARCHITECTURE',
      cards: [
        { id: 'activity', title: 'Activity', arabic: 'النشاط والتنبيهات', subtitle: 'Notifications', icon: Activity, image: sanctuaryClockBg, premium: false },
        { id: 'system', title: 'Sanctuary OS Core', arabic: 'نواة النظام', subtitle: 'Architecture', icon: Terminal, image: islamicGeometryBg, premium: false }
      ]
    }
  ];

  const handleCardClick = (id: string, title?: string) => {
    const isFree = FREE_RESOURCE_IDS.includes(id);
    if (!isPremium && !isFree) {
      setLockedFeatureModal(title || id);
      return;
    }
    if (id === 'chat') {
      navigate('/chat');
    } else if (id === 'companion') {
      navigate('/companion');
    } else if (id === 'creators' || id === 'about-creators') {
      navigate('/about-creators');
    } else if (id === 'market') {
      navigate('/market');
    } else if (id === 'coin_shop') {
      navigate('/coin-shop');
    } else if (id === 'firdaus_charity') {
      navigate('/firdaus-charity');
    } else if (id === 'feed' || id === 'noortalk') {
      setActiveRes('feed');
    } else if (id === 'wisdom' || id === 'islamic_wisdom' || id === 'islamic-wisdom' || id === 'guides') {
      setActiveRes('wisdom');
    } else if (id === 'khatam' || id === 'khatam_journey' || id === 'khatam-journey') {
      setActiveRes('khatam');
    } else if (id === 'five_pillars' || id === 'pillars') {
      navigate('/pillars');
    } else if (id === 'five_prayers' || id === 'prayers_guide') {
      setActiveRes('five_prayers');
    } else if (id === 'prayer_times' || id === 'prayers' || id === 'athan' || id === 'adhan' || id === 'prayer-times') {
      setActiveRes('prayer_times');
    } else if (id === 'activity' || id === 'notifications') {
      setActiveRes('activity' as any);
    } else if (id === 'tasbih') {
      setActiveRes('tools');
    } else {
      setActiveRes(id as TabType);
    }
  };

  const MEDALLION_DEEN_IDS = new Set([
    'khatam',
    'mosques',
    'immerse',
    'memorise',
    'market',
    'names',
    'zakat',
    'babynames',
    'games',
  ]);

  return (
    <div className="space-y-8 min-h-screen pb-32">
      {/* Header Container (Unboxed when browsing Quran) */}
      {!selectedSurah && (
        <div
          className={
            activeRes === 'quran'
              ? 'py-1 flex flex-col sm:flex-row sm:items-center justify-between gap-4'
              : 'rounded-3xl bg-gradient-to-br from-brand-sidebar/90 via-[#081b28]/85 to-brand-depth/95 border border-white/10 p-5 sm:p-7 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4'
          }
        >
          <div className="flex flex-col gap-1 min-w-0">
            <div className="flex items-center gap-3 sm:gap-4">
              {activeRes && (
                <button 
                  onClick={() => { setActiveRes(null); onSelectSurah(null); }}
                  className="min-w-[44px] min-h-[44px] w-11 h-11 bg-white/[0.06] hover:bg-white/15 border border-white/10 text-white rounded-full flex items-center justify-center transition-all group shrink-0 cursor-pointer"
                >
                  <ChevronLeft size={22} className="group-hover:-translate-x-0.5 transition-transform" />
                </button>
              )}
              <div className="space-y-0.5 min-w-0">
                <h1 className="text-2xl sm:text-4xl font-black text-white tracking-tight break-words">
                  {activeRes === 'feed' ? 'NoorTalk Community Feed' : activeRes === 'madina_landmarks' || (activeRes as string) === 'madinah_landmarks' ? 'Madina Landmarks' : (activeRes ? activeRes.charAt(0).toUpperCase() + activeRes.slice(1).replace(/_/g, ' ') : 'The Conservatory')}
                </h1>
                <p className="text-slate-400 font-medium text-xs sm:text-sm tracking-wide">
                  {activeRes === 'feed' ? 'Share how you feel, life stories, reflections & connect with the Ummah' : activeRes === 'madina_landmarks' || (activeRes as string) === 'madinah_landmarks' ? 'Interactive Ziyarah map with historical context & authentic Duas' : (activeRes ? 'Exploring sacred knowledge' : 'Curated spiritual instruments & knowledge')}
                </p>
              </div>
            </div>
          </div>
          {!activeRes && (
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 relative w-full sm:w-64 md:w-72">
                 <Search className="absolute left-3.5 text-brand-primary/60" size={16} />
                 <input 
                   type="text" 
                   placeholder="Search library..."
                   className="w-full min-h-[44px] bg-black/30 border border-white/10 rounded-xl pl-10 pr-11 py-2.5 text-xs focus:outline-none focus:border-brand-primary transition-colors text-slate-200 placeholder:text-slate-500"
                   value={searchQuery}
                   onChange={(e) => setSearchQuery(e.target.value)}
                 />
                 <button 
                   onClick={toggleListening}
                   className={`absolute right-2.5 p-1.5 rounded-lg transition-all cursor-pointer ${isListening ? 'text-brand-primary bg-brand-primary/15 animate-pulse' : 'text-slate-400 hover:text-white'}`}
                   title="Voice Search"
                 >
                   <Mic size={16} />
                 </button>
              </div>
              <div className="hidden md:flex items-center gap-3 text-right shrink-0">
                 <div>
                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Aura</p>
                    <p className="text-sm font-black text-brand-primary">Radiant</p>
                 </div>
                 <div className="w-10 h-10 rounded-full overflow-hidden border border-brand-primary/30">
                   <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Sanctuary" alt="Profile" className="w-full h-full object-cover" />
                 </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Main Content Area */}
      <div className="px-0 sm:px-1 min-h-[70vh]">
         <AnimatePresence mode="popLayout" initial={false}>
            {!activeRes ? (
              <motion.div 
                key="dashboard-view"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                className="space-y-12"
              >
                {categories.map((category) => {
                  const filteredCards = category.cards.filter(c => 
                    c.title.toLowerCase().includes(searchQuery.toLowerCase())
                  );
                  if (filteredCards.length === 0) return null;

                  const photoCards = category.title === 'DEEN'
                    ? filteredCards.filter(c => !MEDALLION_DEEN_IDS.has(c.id))
                    : filteredCards;
                  const medallionCards = category.title === 'DEEN'
                    ? filteredCards.filter(c => MEDALLION_DEEN_IDS.has(c.id))
                    : [];

                  const heroCard = photoCards[0];
                  const secondaryCards = photoCards.slice(1);
                  const HeroIcon = heroCard?.icon;
                  const isHeroLocked = heroCard ? (!isPremium && !FREE_RESOURCE_IDS.includes(heroCard.id)) : false;

                  return (
                  <section key={category.title} className="space-y-6">
                    {/* Centered Pill Category Header with Horizontal Dividers (Photos 2 & 3) */}
                    <div className="flex items-center gap-4">
                      <div className="h-[1px] flex-1 bg-white/10" />
                      <h3 className="px-5 py-1.5 rounded-full bg-white/[0.04] border border-white/10 text-[10px] font-black text-brand-primary uppercase tracking-[0.35em] shrink-0">
                        {category.title}
                      </h3>
                      <div className="h-[1px] flex-1 bg-white/10" />
                    </div>

                    {/* Featured Left Hero Card + Right Small Square Photo Cards (Photos 2 & 3) */}
                    {heroCard && HeroIcon && (
                      <div className="flex flex-col lg:flex-row gap-5 lg:gap-6 items-start">
                        {/* Left Featured Hero Module Card */}
                        <button
                          id={`tour-resource-${heroCard.id}`}
                          type="button"
                          onClick={() => handleCardClick(heroCard.id, heroCard.title)}
                          className={`group relative ${
                            secondaryCards.length > 0 ? 'w-full lg:w-[58%]' : 'w-full'
                          } min-h-[240px] sm:min-h-[290px] rounded-[28px] bg-black/70 border border-white/15 hover:border-brand-primary/50 p-7 sm:p-9 text-left transition-all duration-300 shadow-2xl cursor-pointer flex flex-col justify-between overflow-hidden`}
                        >
                          <img
                            src={heroCard.image}
                            alt={heroCard.title}
                            referrerPolicy="no-referrer"
                            className="absolute inset-0 w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700 opacity-65 group-hover:opacity-80"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/55 to-black/35" />

                          <div className="relative z-10 flex items-center justify-between gap-3 w-full">
                            <div className="w-14 h-14 rounded-full bg-[#00D676] text-slate-950 flex items-center justify-center shadow-lg shadow-emerald-500/25 group-hover:scale-105 transition-transform">
                              <HeroIcon size={24} strokeWidth={2.2} />
                            </div>
                            {isHeroLocked && (
                              <span className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-amber-400">
                                <Star size={14} className="fill-amber-400 text-amber-400" /> Elite
                              </span>
                            )}
                          </div>

                          <div className="relative z-10 flex flex-col sm:flex-row sm:items-end justify-between gap-5 pt-6">
                            <div className="min-w-0">
                              <h4 className="text-2xl sm:text-4xl font-black italic tracking-tight text-white leading-[1.08] group-hover:text-brand-primary transition-colors drop-shadow-sm">
                                {heroCard.title}
                              </h4>
                              <p className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.2em] text-slate-200 mt-2">
                                EXPLORE THE {heroCard.title.toUpperCase()}
                              </p>
                            </div>

                            <span className="inline-flex items-center gap-2.5 bg-white text-slate-950 group-hover:bg-slate-100 rounded-full px-6 py-3 text-[11px] font-black uppercase tracking-[0.18em] shadow-lg shrink-0 w-fit transition-transform group-hover:translate-x-0.5">
                              <span>Open Module</span>
                              <ArrowRight size={14} />
                            </span>
                          </div>
                        </button>

                        {/* Right Compact Square Photo-Backed Cards */}
                        {secondaryCards.length > 0 && (
                          <div className="w-full lg:w-[42%] grid grid-cols-2 gap-3.5 sm:gap-4">
                            {secondaryCards.map((card, cardIdx) => {
                              const CardIcon = card.icon;
                              const isCardLocked = !isPremium && !FREE_RESOURCE_IDS.includes(card.id);
                              const showStar = Boolean((card as any).premium) || isCardLocked;

                              return (
                                <button
                                  id={`tour-resource-${card.id}`}
                                  key={`${category.title}-${card.id}-${cardIdx}`}
                                  type="button"
                                  onClick={() => handleCardClick(card.id, card.title)}
                                  className="group relative aspect-square rounded-[22px] overflow-hidden border border-white/10 hover:border-brand-primary/50 bg-black/50 text-center transition-all duration-300 shadow-lg hover:shadow-2xl cursor-pointer flex flex-col items-center justify-center p-3.5 sm:p-4"
                                >
                                  <img
                                    src={card.image}
                                    alt={card.title}
                                    referrerPolicy="no-referrer"
                                    className="absolute inset-0 w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700 opacity-70 group-hover:opacity-85"
                                  />
                                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/45 to-black/35" />

                                  {showStar && (
                                    <div className="absolute top-3 right-3 z-10 text-amber-400">
                                      <Star size={14} className="fill-amber-400" />
                                    </div>
                                  )}

                                  <div className="relative z-10 w-10 h-10 rounded-xl bg-white/20 backdrop-blur-md border border-white/25 text-white flex items-center justify-center mb-2.5 group-hover:bg-brand-primary group-hover:text-brand-depth group-hover:border-brand-primary transition-colors">
                                    <CardIcon size={18} />
                                  </div>

                                  <h4 className="relative z-10 text-[10px] sm:text-[11px] font-black uppercase tracking-[0.12em] text-white leading-snug line-clamp-2 drop-shadow-sm">
                                    {card.title}
                                  </h4>
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    )}

                    {/* Home-Matched Circular Medallion Icons (Khatam Journey through Ilm Games) */}
                    {medallionCards.length > 0 && (
                      <div className="grid grid-cols-4 sm:grid-cols-5 lg:grid-cols-9 gap-x-2 gap-y-5 sm:gap-x-4 sm:gap-y-6 pt-2">
                        {medallionCards.map((card) => {
                          const isCardLocked = !isPremium && !FREE_RESOURCE_IDS.includes(card.id);
                          return (
                            <SanctuaryMedallionButton
                              key={`medallion-${card.id}`}
                              domId={`tour-resource-${card.id}`}
                              id={card.id}
                              label={card.title}
                              locked={isCardLocked}
                              onClick={() => handleCardClick(card.id, card.title)}
                            />
                          );
                        })}
                      </div>
                    )}
                  </section>
                  );
                })}
              </motion.div>
            ) : (
              <motion.div
                key={activeRes + (selectedSurah ? '-surah' : '')}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3 }}
              >
                 {(activeRes as any) === 'system' && (
                    <SanctuaryOSCore 
                      currentUser={currentUser} 
                      onBack={() => setActiveRes(null)} 
                    />
                 )}
                 {activeRes === 'quran' && (
                   <QuranView 
                      selectedSurah={selectedSurah}
                      onSelectSurah={onSelectSurah}
                      searchQuery={searchQuery}
                      bookmarks={bookmarks}
                      onToggleBookmark={onToggleBookmark}
                      selectedReciter={selectedReciter}
                      onReciterChange={onReciterChange} isPremium={isPremium} onShowPremium={onShowPremium}
                      addHasanat={addHasanat}
                      incrementVerse={incrementVerse}
                      language={language}
                   />
                 )}
                 {activeRes === 'hadith' && (
                   <HadithLibraryView 
                      initialCollection={selectedHadithCollection}
                      onCollectionChange={onHadithCollectionChange}
                      searchQuery={searchQuery}
                      setSearchQuery={setSearchQuery}
                      addHasanat={addHasanat}
                   />
                 )}
                 {(activeRes as any) === 'anatomy' && (
                    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-1000">
                       <div className="bg-brand-sidebar/75 border border-white/10 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-8">
                          <div className="flex flex-col md:flex-row items-center justify-between gap-6 pb-6 border-b border-white/10">
                             <div className="flex flex-col md:flex-row items-center gap-5">
                                <div className="w-12 h-12 rounded-xl flex items-center justify-center text-brand-primary">
                                   <Terminal size={28} />
                                </div>
                                <div className="text-center md:text-left">
                                   <h2 className="text-3xl font-black text-white italic uppercase tracking-tighter">Grand Architect Map</h2>
                                   <p className="text-slate-500 font-bold uppercase text-[10px] tracking-widest font-sans">Sanctuary Application Layout & Specs</p>
                                </div>
                             </div>

                             <button 
                               onClick={() => {
                                 const ARCH_PROMPT = `=== THE SANCTUARY APP SYSTEM BLUEPRINT ===\n\n1. APP EMBEDDED SHELL & INTERACTION LAYERS\n- Bottom Menu Bar: Navigates persistent hubs featuring high-contrast active icons and premium haptic visual indicators:\n  * Library / Conservatory (Sacred knowledge hubs, Quran, Prayer Times, Ilm widgets)\n  * Faith Feed (Social dynamic feed, posts, reflection notes, likes)\n  * Chat sanctuary (User channels, automated messaging limits to real people, search directory)\n  * Aliyah Companion (Advanced GPT/Gemini-fueled personal counselor)\n  * Halal Market (Artifact list, peer-to-peer item exchange with Hasanat badge purchases)\n  * Profiles Profile (Onboarding gateway, stats, achievements, historical streaks)\n- Header Shell: UTC realtime indicator, Aura indicator, dynamic notification alert centers, and smart search integrations.\n\n2. SACRED RESOURCES HUB (CONSERVATORY)\n- Logical categorisation:\n  * DEEN: Quran Audio/text reader, prayer counters, digital tasbih string, offline tools.\n  * PILGRIMAGE: Hajj & Umrah Interactive Compass planner.\n  * PREMIUM: Islamic Finance monitors, Hadith comprehensive databases.\n  * COMMUNITY: Global chat networks, real-time feedback systems.\n  * SYSTEMS: Realtime background notification logs, event engines.\n\n3. HALAL BAZAAR & MERCHANTS\n- Custom peer listings utilizing secure local transactional models and virtual hasanat tokens.\n- Dynamic profile listings displaying seller trust, verification tags, and artifact properties.\n\n4. USER PROFILE & AUTHENTICATION PROTOCOLS\n- Real-time pre-onboarding adopting placeholder emails during organic guest navigation.\n- Safe local profile migrations executing one-way cryptographic transfer of user Hasanat & statistics.\n\n5. DATABASE SCHEMA (RELATIONAL SQL — POSTGRESQL / SQLITE WAL)\n- users: { uid, email, displayName, photoURL, hasanat, streak, onboardingCompleted }\n- rooms: { id, title, createdBy, updatedAt }\n- Server-verified Bearer sessions and parameterized SQL queries guarding personal records against unauthorized modifications.\n\n6. LEADERBOARDS & HARMONIC POINTS\n- Hall of Fame stream loading current user tallies.\n- Rewards calculated per-action (Verses read, Duas said, Prayers checked, Marketplace purchases).`;
                                 navigator.clipboard.writeText(ARCH_PROMPT);
                                 setCopyStatus('Copied Spec Prompt!');
                                 setTimeout(() => setCopyStatus('Copy Developer Prompt'), 2000);
                               }}
                               className="flex items-center gap-3 bg-brand-primary text-brand-text-dark px-6 py-3 rounded-xl font-black text-[10px] uppercase tracking-widest hover:opacity-90 active:scale-95 transition-all w-full md:w-auto justify-center font-sans"
                             >
                               {copyStatus === 'Copied Spec Prompt!' ? <Check size={14} /> : <Copy size={16} />}
                               {copyStatus}
                             </button>
                          </div>

                          {/* Anatomy Nav Segments */}
                          <div className="flex flex-wrap gap-5 border-b border-white/10 font-sans overflow-x-auto no-scrollbar">
                             {[
                               { id: 'map', label: 'Grand Blueprint' },
                               { id: 'navigation', label: 'Menu & Shell' },
                               { id: 'conservatory', label: 'Spiritual Hub' },
                               { id: 'rewards', label: 'Hasanat Engine' },
                               { id: 'market', label: 'Halal Bazaar' },
                               { id: 'auth', label: 'Auth & Database' }
                             ].map((tab) => (
                               <button
                                 key={tab.id}
                                 onClick={() => setSelectedAnatomyTab(tab.id as any)}
                                 className={`py-3 text-[11px] font-black uppercase tracking-wider border-b-2 -mb-[1px] transition-colors whitespace-nowrap ${selectedAnatomyTab === tab.id ? 'border-brand-primary text-brand-primary' : 'border-transparent text-slate-400 hover:text-white'}`}
                               >
                                 {tab.label}
                               </button>
                             ))}
                          </div>

                          {/* Selected Segment Spec Details */}
                          <div className="py-4 space-y-6 text-slate-200">
                             {selectedAnatomyTab === 'map' && (
                               <div className="space-y-6">
                                  <div className="flex items-center gap-3">
                                     <Sparkles size={18} className="text-brand-primary" />
                                     <h3 className="text-lg font-black text-white uppercase tracking-tight italic font-sans">Sanctuary Application Topology</h3>
                                  </div>
                                  <p className="text-slate-400 text-xs leading-relaxed font-sans">
                                    The architectural schema is built with persistent modular sections inside a high-contrast visual design framework. Below is the workflow pipeline mapping:
                                  </p>
                                  <div className="grid grid-cols-1 md:grid-cols-4 gap-6 pt-4 border-t border-white/10">
                                     {[
                                       { step: '01', title: 'Interactive Shell', desc: 'Secure state trackers holding user authentication status and real-time offline synchronization buffers.' },
                                       { step: '02', title: 'Global Context', desc: 'Dynamic React Context managing user streaks, reward points, active rooms, and UI tab selectors.' },
                                       { step: '03', title: 'Core Engines', desc: 'Islamic calculators, Quranic recitation loaders, Local system alerts dispatchers, and Gemini API proxy.' },
                                       { step: '04', title: 'Persistent Ledger', desc: 'Authenticated SQL pathways synchronizing user progress, active chat boards, and leaderboard records.' }
                                     ].map((item, id) => (
                                       <div key={id} className="py-3 border-b border-white/10 md:border-b-0 md:border-r md:last:border-r-0 md:pr-5 font-sans">
                                          <div className="text-[10px] font-black text-brand-primary mb-2 tabular-nums">0{id + 1}. STEP {item.step}</div>
                                          <h4 className="text-white font-black text-xs uppercase tracking-wider mb-2">{item.title}</h4>
                                          <p className="text-slate-400 text-[11px] leading-relaxed">{item.desc}</p>
                                       </div>
                                     ))}
                                  </div>
                               </div>
                             )}

                             {selectedAnatomyTab === 'navigation' && (
                               <div className="space-y-6">
                                  <div className="flex items-center gap-3">
                                     <Clock size={20} className="text-brand-primary" />
                                     <h3 className="text-lg font-black text-white uppercase tracking-tight italic font-sans">Global Menu Bar & Shell Layout</h3>
                                  </div>
                                  <p className="text-slate-400 text-xs leading-relaxed font-sans">
                                     The navigation layout ensures direct accessibility across complex interactive views while retaining a minimal header:
                                  </p>
                                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4 border-t border-white/10 font-sans md:divide-x md:divide-white/10">
                                     <div className="py-2 md:pr-4">
                                        <h4 className="text-white font-black text-xs uppercase tracking-wider mb-3">Top Header Control Panel</h4>
                                        <ul className="space-y-2 text-[11px] text-slate-400 list-disc list-inside">
                                           <li>Real-time UTC digital clock.</li>
                                           <li>Aura level score computed from total Hasanat.</li>
                                           <li>Hasanat counters (Global reward indicators).</li>
                                           <li>Dynamic notification indicators.</li>
                                        </ul>
                                     </div>
                                     <div className="py-2 md:px-4">
                                        <h4 className="text-white font-black text-xs uppercase tracking-wider mb-3">Bottom Persistent Navigation</h4>
                                        <ul className="space-y-2 text-[11px] text-slate-400 list-disc list-inside">
                                           <li>Library: The main Conservatory.</li>
                                           <li>Faith Feed: User reflection boards.</li>
                                           <li>Chat: Multi-user instant chatting room.</li>
                                           <li>Companion: Personal smart AI counselor.</li>
                                           <li>Bazaar: Halal commercial listings.</li>
                                        </ul>
                                     </div>
                                     <div className="py-2 md:pl-4 font-sans">
                                        <h4 className="text-white font-black text-xs uppercase tracking-wider mb-3">Unified Voice Search Control</h4>
                                        <ul className="space-y-2 text-[11px] text-slate-400 list-disc list-inside">
                                           <li>Clickable Microphone activating native Web Speech API.</li>
                                           <li>Search criteria matching across cards, guides, surahs, or baby names.</li>
                                        </ul>
                                     </div>
                                  </div>
                               </div>
                             )}

                             {selectedAnatomyTab === 'conservatory' && (
                               <div className="space-y-6">
                                  <div className="flex items-center gap-3">
                                     <BookOpen size={20} className="text-brand-primary" />
                                     <h3 className="text-lg font-black text-white uppercase tracking-tight italic">The Spiritual Resources Library</h3>
                                  </div>
                                  <p className="text-slate-400 text-xs leading-relaxed font-sans">
                                     The main entry point of the app, dividing resources into high-fidelity interaction groups:
                                  </p>
                                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-white/10 md:divide-x md:divide-white/10">
                                     <div className="py-2 md:pr-5">
                                        <span className="text-[10px] font-black text-brand-primary uppercase tracking-widest font-sans">Deen Category</span>
                                        <p className="text-slate-200 font-bold uppercase text-[11px] mt-2 mb-3 font-sans">Foundational Instruments</p>
                                        <p className="text-[11px] text-slate-400 leading-relaxed font-sans">
                                          Quran audio player with translations, Khatam goal tracking, daily tracker with subtle feedback, compass calculations, digital daily tasbih, halal baby names, and islamic games.
                                        </p>
                                     </div>
                                     <div className="py-2 md:pl-5">
                                        <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest font-sans">Premium and Pilgrimage</span>
                                        <p className="text-slate-200 font-bold uppercase text-[11px] mt-2 mb-3">Specialist Knowledge Layers</p>
                                        <p className="text-[11px] text-slate-400 leading-relaxed">
                                          Islamic wisdom guidelines, comprehensive Hadith libraries with authentic search filtering, Halal personal finance portfolios, and Hajj interactive step-planners.
                                        </p>
                                     </div>
                                  </div>
                               </div>
                             )}

                             {selectedAnatomyTab === 'rewards' && (
                               <div className="space-y-6">
                                  <div className="flex items-center gap-3">
                                     <Award size={20} className="text-brand-primary" fill="currentColor" />
                                     <h3 className="text-lg font-black text-white uppercase tracking-tight italic">Hasanat Points Engine & Leaderboard</h3>
                                  </div>
                                  <p className="text-slate-400 text-xs leading-relaxed">
                                     Hasanat rewards act as the spiritual gas powering user advancement and leveling:
                                  </p>
                                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4 border-t border-white/10 md:divide-x md:divide-white/10">
                                     {[
                                       { title: 'The Hasanat Economy', points: '+10 to +100', text: 'Earn points dynamically by reading Quranic Surahs, completing daily tasbih cycles, finishing Dua sessions, or correctly answering islamic trivia.' },
                                       { title: 'Streak Integration', points: '1.5x Multiplier', text: 'Consecutive daily check-ins trigger streak calculations, updating global status levels (Novice, Devoted, Steadfast, Radiant, Luminary).' },
                                       { title: 'Hall of Fame', points: 'Global Ranking', text: 'Display rankings in the scoreboard. Seekers compete in real-time based on verified database accumulation profiles.' }
                                     ].map((box, idx) => (
                                       <div key={idx} className="py-2 md:px-4 first:md:pl-0 last:md:pr-0">
                                          <div className="flex items-center justify-between gap-2 mb-2">
                                             <h4 className="text-white font-black text-xs uppercase tracking-wider">{box.title}</h4>
                                             <span className="text-[10px] font-black text-brand-primary uppercase tracking-widest tabular-nums">{box.points}</span>
                                          </div>
                                          <p className="text-slate-400 text-[11px] leading-relaxed">{box.text}</p>
                                       </div>
                                     ))}
                                  </div>
                               </div>
                             )}

                             {selectedAnatomyTab === 'market' && (
                               <div className="space-y-6">
                                  <div className="flex items-center gap-3">
                                     <ShoppingBag size={20} className="text-brand-primary" />
                                     <h3 className="text-lg font-black text-white uppercase tracking-tight italic">Halal Marketplace & Exchange</h3>
                                  </div>
                                  <p className="text-slate-400 text-xs leading-relaxed">
                                     An interactive exchange board connecting buyers and sellers for peer-to-peer halal transactions and coin shops.
                                  </p>
                                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-white/10 md:divide-x md:divide-white/10">
                                     <div className="py-2 md:pr-5">
                                        <h4 className="text-white font-black text-xs uppercase tracking-wider mb-2">Peer Listings</h4>
                                        <p className="text-[11px] text-slate-400 leading-relaxed mb-2">
                                           Users can list Islamic instruments (e.g. leather mats, handcrafted oud, premium dates, custom prayer robes) stating terms, price, and location coordinates safely.
                                        </p>
                                        <span className="text-[10px] font-black text-brand-primary uppercase tracking-widest">Buyer Protection Enabled</span>
                                     </div>
                                     <div className="py-2 md:pl-5">
                                        <h4 className="text-white font-black text-xs uppercase tracking-wider mb-2">Hasanat Coin Shop</h4>
                                        <p className="text-[11px] text-slate-400 leading-relaxed mb-2">
                                           A reward catalog where users trade earned Hasanat points for aesthetic app design layouts, customized Quran reciter audio files, and exclusive profile badges.
                                        </p>
                                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Virtual Economy</span>
                                     </div>
                                  </div>
                               </div>
                             )}

                             {selectedAnatomyTab === 'auth' && (
                               <div className="space-y-6">
                                  <div className="flex items-center gap-3">
                                     <Users size={20} className="text-brand-primary" />
                                     <h3 className="text-lg font-black text-white uppercase tracking-tight italic font-sans">Profile Gateway & SQL Schemas</h3>
                                  </div>
                                  <p className="text-slate-400 text-xs leading-relaxed font-sans">
                                     Secure onboarding mappings bind temporal local cache properties into permanent relational SQL tables:
                                  </p>
                                  <div className="py-4 border-y border-white/10 space-y-2">
                                     <span className="text-[10px] font-black text-brand-primary uppercase tracking-wider block">Onboarding Pathway</span>
                                     <p className="text-[11px] text-slate-400 leading-relaxed">
                                        Unauthenticated guests participate organically, with scores accumulating locally under a <code className="text-brand-primary font-mono">local_*</code> placeholder UID index. Upon authentic email registration/sign-in, the system triggers profile migration, adopting preloaded data, transferring local credentials, cleaning up ghost references, and validating user data via server-side SQL session checks.
                                     </p>
                                  </div>
                                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 font-mono pt-2">
                                     <div className="space-y-2">
                                        <h4 className="text-xs font-black text-brand-primary uppercase font-sans">Users Collection</h4>
                                        <pre className="text-[10px] text-slate-400 leading-relaxed border-t border-white/10 pt-3 overflow-x-auto">
{`{
  uid: string,
  email: string,
  displayName: string,
  photoURL: string,
  hasanat: number,
  streak: number,
  onboardingCompleted: boolean,
  lastSeen: Timestamp
}`}
                                        </pre>
                                     </div>
                                     <div className="space-y-2">
                                        <h4 className="text-xs font-black text-brand-primary uppercase font-sans">Chat Sub-collections</h4>
                                        <pre className="text-[10px] text-slate-400 leading-relaxed border-t border-white/10 pt-3 overflow-x-auto">
{`{
  id: string,
  title: string,
  createdBy: string,
  description: string,
  messages: SubCollection[{
    senderId: string,
    text: string,
    timestamp: Timestamp
  }]
}`}
                                        </pre>
                                     </div>
                                  </div>
                               </div>
                             )}
                          </div>
                       </div>
                    </div>
                  )}
                  {(activeRes === 'feed' || (activeRes as string) === 'noortalk') && (
                   <FeedView addHasanat={addHasanat} isPremium={isPremium} onShowPremium={onShowPremium} />
                 )}
                 {((activeRes as string) === 'five_pillars' || (activeRes as string) === 'pillars' || (activeRes as string) === 'arkan') && (
                   <FivePillarsView onBack={() => setActiveRes(null)} addHasanat={addHasanat} />
                 )}
                 {((activeRes as string) === 'five_prayers' || (activeRes as string) === 'prayers_guide' || (activeRes as string) === 'prayers') && (
                   <FiveDailyPrayersView onBack={() => setActiveRes(null)} addHasanat={addHasanat} />
                 )}
                 {(activeRes === 'prayer_times' || (activeRes as string) === 'prayers' || (activeRes as string) === 'athan' || (activeRes as string) === 'adhan' || (activeRes as string) === 'prayer-times') && <PrayerTimesView />}
                 {activeRes === 'mosques' && <NearbyMosquesMap />}
                 {(activeRes === 'madina_landmarks' || (activeRes as string) === 'madinah_landmarks') && (
                   <MadinaLandmarksView addHasanat={addHasanat} incrementDua={incrementDua} />
                 )}
                  {activeRes === 'qibla' && <QiblaView addHasanat={addHasanat} incrementDua={incrementDua} />}
                  {(activeRes === 'tools' || activeRes === 'tasbih') && <ToolsView addHasanat={addHasanat} />}
                 {activeRes === 'adhkar' && <AdhkarView addHasanat={addHasanat} incrementDua={incrementDua} searchQuery={searchQuery} />}
                 {activeRes === 'names' && <NamesOfAllahView searchQuery={searchQuery} />}
                 {(activeRes === 'marriage_duas' || activeRes === 'dua_categories') && (
                   <MarriageDuasCategoryView 
                     addHasanat={addHasanat} 
                     incrementDua={incrementDua} 
                     searchQuery={searchQuery} 
                   />
                 )}
                 {activeRes === 'zakat' && <ZakatCalculator />}
                 {activeRes === 'finance' && <IslamicFinanceView isPremium={isPremium} onShowPremium={onShowPremium} />}
                 {(activeRes === 'wisdom' || (activeRes as string) === 'islamic_wisdom' || activeRes === 'guides') && (
                   <IslamicWisdomView 
                     onBack={() => setActiveRes(null)} 
                     addHasanat={addHasanat} 
                     currentUser={currentUser} 
                     isPremium={isPremium} 
                     onShowPremium={onShowPremium} 
                     onOpenAdmin={() => navigate('/admin')} 
                     searchQuery={searchQuery} 
                   />
                 )}
                 {activeRes === 'hajj_umrah' && <HajjUmrahHub onNavigate={(view) => setActiveRes(view as TabType)} addHasanat={addHasanat} incrementDua={incrementDua} />}
                  {activeRes === 'hajj_game' && <HajjGame3D onClose={() => setActiveRes(null)} addHasanat={addHasanat} />}
                 {activeRes === 'babynames' && <BabyNamesView onBack={() => setActiveRes(null)} addHasanat={addHasanat} />}
                 {activeRes === 'games' && <GamesView addHasanat={addHasanat} />}
                 {activeRes === 'memorise' && (
                   <HifzMemorizeView
                     onBack={() => setActiveRes(null)}
                     addHasanat={addHasanat}
                     isPremium={isPremium}
                     onShowPremium={onShowPremium}
                   />
                 )}
                 {(activeRes === 'khatam' || (activeRes as string) === 'khatam_journey') && (
                   <KhatamJourneyView
                     onBack={() => setActiveRes(null)}
                     addHasanat={addHasanat}
                     currentUser={currentUser}
                     onOpenAdmin={() => navigate('/admin')}
                   />
                 )}
                 {activeRes === 'offline' && <OfflineManagerView selectedReciter={selectedReciter} currentUser={currentUser} />}
                 {(activeRes === 'readlater' || (activeRes as string) === 'read_later') && (
                   <ReadLaterQueueView 
                     onNavigate={(tab, extra) => {
                       if (tab === 'resources') {
                         setActiveRes(extra?.resId || null);
                       } else {
                         navigate(`/${tab}`);
                       }
                     }} 
                   />
                 )}
                 {((activeRes as string) === 'activity' || (activeRes as string) === 'notifications') && (
                   <div className="space-y-6">
                     <NotificationsView />
                   </div>
                 )}
                 {(activeRes === 'calendar' || (activeRes as string) === 'calendar_view') && (
                   <HijriCalendarView onNavigate={(tab, extra) => {
                     if (tab === 'resources') {
                       setActiveRes(extra?.resId || null);
                     } else {
                       navigate(`/${tab}`);
                     }
                   }} />
                 )}
                 {activeRes === 'coin_shop' && (
                   <CoinShopView
                     currentUser={currentUser}
                     addHasanat={addHasanat}
                     onBack={() => setActiveRes(null)}
                   />
                 )}
                 {activeRes === 'firdaus_charity' && (
                   <FirdausCharityView
                     currentUser={currentUser}
                     addHasanat={addHasanat}
                     onBack={() => setActiveRes(null)}
                   />
                 )}
                 {['mirror', 'immerse', 'learn', 'names_old'].includes(activeRes as string) && (
                   <div className="rounded-3xl bg-gradient-to-br from-brand-sidebar/90 via-[#081b28]/85 to-brand-depth/95 border border-white/10 shadow-xl flex flex-col items-center justify-center py-20 md:py-24 text-center space-y-6 mx-auto max-w-2xl px-6">
                      <Sparkles size={32} className="text-brand-primary" />
                      <div className="space-y-3">
                        <h3 className="text-2xl font-black text-white uppercase tracking-tighter italic">
                          <span className="text-brand-primary">Module</span> Under Craft
                        </h3>
                        <p className="text-slate-400 max-w-sm mx-auto font-medium text-sm leading-relaxed">We are carefully polishing this sacred interface. Each instrument in the Sanctuary is built with intention. Check back shortly for the update.</p>
                      </div>
                      <button 
                        onClick={() => setActiveRes(null)}
                        className="bg-brand-primary text-brand-depth px-10 py-3.5 rounded-xl font-black text-[10px] uppercase tracking-[0.2em] hover:opacity-90 active:scale-95 transition-all cursor-pointer"
                      >
                         Return to Library
                      </button>
                   </div>
                 )}
              </motion.div>
            )}
         </AnimatePresence>
      </div>

      {lockedFeatureModal && (
        <TrialExpiredPaywallModal
          currentUser={currentUser}
          featureName={lockedFeatureModal}
          onUnlocked={() => {
            setLockedFeatureModal(null);
            if (onShowPremium) onShowPremium();
          }}
          onOpenFullGateway={onShowPremium}
          onContinueFree={() => {
            setLockedFeatureModal(null);
            setActiveRes(null);
          }}
          onClose={() => {
            setLockedFeatureModal(null);
            setActiveRes(null);
          }}
        />
      )}
    </div>
  );
}
