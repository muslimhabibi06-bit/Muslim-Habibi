import React, { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { auth } from '../lib/sanctuaryAuth.ts';
import { db, doc, updateDoc, serverTimestamp, getDoc } from '../lib/sanctuaryStore.ts';
import { handleFirestoreError, OperationType } from '../lib/utils';
import { 
  Sparkles, 
  Check, 
  CreditCard, 
  Smartphone, 
  Zap, 
  ShieldCheck, 
  Users, 
  ArrowRight,
  WifiOff,
  Map,
  TrendingUp,
  Library,
  Layout,
  Crown,
  Volume2,
  VolumeX,
  Play,
  Pause,
  Video,
  Flame,
  Radio,
  BookOpen,
  Compass,
  Star,
  CheckCircle2,
  HeartHandshake,
  Award,
  Clock,
  Sparkle,
  Lock,
  X,
  ExternalLink,
  Globe
} from 'lucide-react';
import { notificationService } from '../services/notificationService';
import { trialService } from '../services/trialService';
import { DuaAudioService } from '../services/duaAudioService';
import { NativeAudioBridge } from '../services/nativeAudioService';
import { isVipPlanTier, redirectToPayTrust } from '../config/paymentLinks';
import { AdminConfigService } from '../services/adminConfigService';
import HaramainLiveSection from './HaramainLiveSection';
import kaabaPilgrimageBg from '../assets/images/resource_kaaba_pilgrimage_1795771955872.jpg';

interface SoundscapeTrack {
  id: string;
  name: string;
  arabicName: string;
  subtitle: string;
  audioUrl: string;
  coverImage: string;
  tag: string;
}

const SACRED_SOUNDSCAPES: SoundscapeTrack[] = [
  {
    id: 'makkah_rain',
    name: 'Gentle Rain over Kaaba',
    arabicName: 'مطر الكعبة المشرفة',
    subtitle: 'Sacred raindrops falling gently onto Mataf marble',
    audioUrl: 'https://cdn.freesound.org/previews/531/531947_11861866-lq.mp3',
    coverImage: 'https://images.unsplash.com/photo-1542385151-efd9000785a0?auto=format&fit=crop&q=80&w=800',
    tag: 'Focus & Tahajjud'
  },
  {
    id: 'madinah_courtyard',
    name: 'Dawn Courtyard of Al-Nabawi',
    arabicName: 'فجر الروضة الشريفة',
    subtitle: 'Quiet morning breeze with gentle birds of the Prophet\'s Mosque',
    audioUrl: 'https://cdn.freesound.org/previews/612/612610_11861866-lq.mp3',
    coverImage: 'https://images.unsplash.com/photo-1584551246679-0daf3d275d0f?auto=format&fit=crop&q=80&w=800',
    tag: 'Peace & Serenity'
  },
  {
    id: 'tawaf_echoes',
    name: 'Midnight Tawaf Whispers',
    arabicName: 'همسات الطواف والذكر',
    subtitle: 'Calm ambient murmurs of pilgrims reciting SubhanAllah around the Bayt',
    audioUrl: 'https://cdn.freesound.org/previews/415/415951_5121236-lq.mp3',
    coverImage: 'https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?auto=format&fit=crop&q=80&w=800',
    tag: 'Deep Contemplation'
  }
];

export default function PremiumView({
  currentUser,
  addHasanat,
}: {
  currentUser?: any;
  addHasanat?: (amount: number) => void;
} = {}) {
  const navigate = useNavigate();
  const [user, setUser] = useState<any>(currentUser || null);
  const [isSubscribed, setIsSubscribed] = useState<boolean>(false);
  const [currentTier, setCurrentTier] = useState<string>('free');
  const [activatedAtDate, setActivatedAtDate] = useState<Date | null>(null);
  const [selectedPlan, setSelectedPlan] = useState<'standard' | 'vip'>('vip');
  const [loading, setLoading] = useState<boolean>(false);
  const [activeSoundId, setActiveSoundId] = useState<string | null>(null);
  const [isPlayingSound, setIsPlayingSound] = useState<boolean>(false);
  const [soundVolume, setSoundVolume] = useState<number>(0.75);
  const location = useLocation();
  const requestedTab = (location.state as any)?.tab;
  const [activeTab, setActiveTab] = useState<'overview' | 'streams' | 'soundscapes' | 'ai_tools' | 'plans'>(
    requestedTab === 'streams' || requestedTab === 'soundscapes' || requestedTab === 'plans' || requestedTab === 'overview'
      ? requestedTab
      : 'overview'
  );
  const [showCelebration, setShowCelebration] = useState<boolean>(false);
  const [showCancelModal, setShowCancelModal] = useState<boolean>(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    const nextTab = (location.state as any)?.tab;
    if (nextTab === 'streams' || nextTab === 'soundscapes' || nextTab === 'plans' || nextTab === 'overview') {
      setActiveTab(nextTab);
    }
  }, [location.state]);

  const [subscriptionExpiredNotice, setSubscriptionExpiredNotice] = useState<boolean>(false);

  // Sync Current User Status with strict period expiration lock
  useEffect(() => {
    const checkUser = async () => {
      if (auth.currentUser) {
        let candidateUser: any = { uid: auth.currentUser.uid, email: auth.currentUser.email, displayName: auth.currentUser.displayName };
        try {
          const userDoc = await getDoc(doc(db, 'users', auth.currentUser.uid));
          if (userDoc.exists()) {
            candidateUser = { ...candidateUser, ...userDoc.data() };
          }
        } catch (e) {
          console.warn("User status check offline:", e);
        }

        const status = await trialService.syncExpiration(candidateUser);
        const isActivePaid = status.isPremium || (!!candidateUser.isHabibiKing && !status.subscriptionExpired);

        setUser(candidateUser);
        setIsSubscribed(isActivePaid);
        setSubscriptionExpiredNotice(!isActivePaid && status.subscriptionExpired);
        setCurrentTier(isActivePaid ? (candidateUser.subscriptionTier || status.tier || 'standard_monthly') : 'free');
        if (isActivePaid && candidateUser.premiumActivatedAt) {
          setActivatedAtDate(candidateUser.premiumActivatedAt.toDate ? candidateUser.premiumActivatedAt.toDate() : new Date(candidateUser.premiumActivatedAt));
        } else {
          setActivatedAtDate(null);
        }
        if (!isActivePaid && audioRef.current) {
          audioRef.current.pause();
          setIsPlayingSound(false);
        }
      } else {
        const local = localStorage.getItem('sanctuary_local_user');
        const parsed = local ? JSON.parse(local) : null;
        const status = trialService.getStatus(parsed);
        const isActivePaid = status.isPremium || (!!parsed?.isHabibiKing && !status.subscriptionExpired);

        setUser(parsed);
        setIsSubscribed(isActivePaid);
        setSubscriptionExpiredNotice(!isActivePaid && status.subscriptionExpired);
        setCurrentTier(isActivePaid ? (parsed?.subscriptionTier || status.tier || 'standard_monthly') : 'free');
        if (isActivePaid && parsed?.premiumActivatedAt) {
          setActivatedAtDate(new Date(parsed.premiumActivatedAt));
        } else {
          setActivatedAtDate(null);
        }
        if (!isActivePaid && audioRef.current) {
          audioRef.current.pause();
          setIsPlayingSound(false);
        }
      }
    };

    void checkUser();
    const interval = setInterval(() => { void checkUser(); }, 30000);
    const handleRefresh = () => { void checkUser(); };
    window.addEventListener('sanctuary_user_updated', handleRefresh);
    window.addEventListener('sanctuary_premium_activated', handleRefresh);

    return () => {
      clearInterval(interval);
      window.removeEventListener('sanctuary_user_updated', handleRefresh);
      window.removeEventListener('sanctuary_premium_activated', handleRefresh);
    };
  }, []);

  // Audio Ambient Player handler
  const handleToggleSoundscape = (track: SoundscapeTrack) => {
    if (!isSubscribed) {
      notificationService.notify(
        'Sanctuary Elite Feature 🔒',
        'Sacred Soundscapes are exclusive to Sanctuary Elite members. Select a plan to unlock immersive audio.',
        'system'
      );
      setActiveTab('plans');
      return;
    }

    if (activeSoundId === track.id && isPlayingSound) {
      if (audioRef.current) {
        audioRef.current.pause();
      }
      NativeAudioBridge.stopUrlNative();
      DuaAudioService.stopAmbient();
      setIsPlayingSound(false);
    } else {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
      NativeAudioBridge.stopUrlNative();
      DuaAudioService.stopAmbient();

      const synthFallback = () => {
        DuaAudioService.playAmbient(track.id, soundVolume);
      };

      const audio = new Audio(track.audioUrl);
      audio.setAttribute('playsinline', 'true');
      audio.loop = true;
      audio.volume = soundVolume;
      audio.onerror = () => {
        if (NativeAudioBridge.isAndroidNative()) {
          const started = NativeAudioBridge.playUrlNative(track.audioUrl, {
            volume: soundVolume,
            loop: true,
            onError: synthFallback,
          });
          if (started) return;
        }
        synthFallback();
      };
      audio.play().catch(e => {
        console.warn("Soundscape HTMLAudio fallback triggered:", e);
        if (NativeAudioBridge.isAndroidNative()) {
          const started = NativeAudioBridge.playUrlNative(track.audioUrl, {
            volume: soundVolume,
            loop: true,
            onError: synthFallback,
          });
          if (started) return;
        }
        synthFallback();
      });
      audioRef.current = audio;
      setActiveSoundId(track.id);
      setIsPlayingSound(true);
    }
  };

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = soundVolume;
    }
    NativeAudioBridge.setNativeUrlVolume(soundVolume);
    if (DuaAudioService.isAmbientPlaying()) {
      DuaAudioService.setAmbientVolume(soundVolume);
    }
  }, [soundVolume]);

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
      NativeAudioBridge.stopUrlNative();
      DuaAudioService.stopAmbient();
    };
  }, []);

  // Note: Paid activations are handled automatically upon confirmed PayTrust redirect or verified Gate Pass redemption.

  // Handle Cancel Subscription & Return to Free Plan
  const handleCancelSubscription = async () => {
    setLoading(true);
    try {
      if (auth.currentUser) {
        const userRef = doc(db, 'users', auth.currentUser.uid);
        await updateDoc(userRef, {
          isPremium: false,
          isHabibiKing: false,
          subscriptionTier: 'free',
          cancelledAt: serverTimestamp()
        });
      }

      // Update local storage
      localStorage.removeItem('sanctuary_is_premium');
      localStorage.removeItem('sanctuary_premium_tier');
      localStorage.removeItem('sanctuary_premium_expires_at');
      localStorage.removeItem('sanctuary_premium_started_at');
      localStorage.removeItem('sanctuary_paid_amount');
      localStorage.removeItem('sanctuary_confirmed_payment_sync');
      const local = localStorage.getItem('sanctuary_local_user');
      if (local) {
        const parsed = JSON.parse(local);
        parsed.isPremium = false;
        parsed.isHabibiKing = false;
        parsed.subscriptionTier = 'free';
        delete parsed.paidAmount;
        localStorage.setItem('sanctuary_local_user', JSON.stringify(parsed));
      }

      setIsSubscribed(false);
      setCurrentTier('free');
      setShowCancelModal(false);

      // Notify global state
      window.dispatchEvent(new CustomEvent('sanctuary_user_updated', {
        detail: {
          uid: auth.currentUser?.uid || user?.uid,
          isPremium: false
        }
      }));

      notificationService.notify(
        'Subscription Cancelled',
        'Your membership has been reverted to the Free Plan. You can rejoin Sanctuary Elite at any time.',
        'system'
      );
    } catch (e) {
      console.warn("Cancel subscription error:", e);
      setIsSubscribed(false);
      setCurrentTier('free');
      setShowCancelModal(false);
    } finally {
      setLoading(false);
    }
  };

  // Calculate Expiration Text with strict end-of-period locking
  const getExpirationDisplay = () => {
    if (!isSubscribed) return 'Subscription Expired — Plan Locked';
    if (String(currentTier).toLowerCase().includes('lifetime')) return 'Lifetime Access (Never expires)';
    const exp = user?.premiumExpiresAt || localStorage.getItem('sanctuary_premium_expires_at');
    if (exp) {
      const diff = new Date(exp).getTime() - Date.now();
      if (diff <= 0) return 'Subscription Expired — Plan Locked';
      const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
      return `${Math.min(365, Math.max(1, days))} Days Remaining (Active Access)`;
    }
    if (activatedAtDate) {
      const lowerTier = String(currentTier).toLowerCase();
      const isVipUser = isVipPlanTier(currentTier, user?.paidAmount ?? localStorage.getItem('sanctuary_paid_amount'));
      const planDays = isVipUser || (!lowerTier.includes('standard') && !lowerTier.includes('monthly') && (lowerTier.includes('annual') || lowerTier.includes('yearly') || lowerTier.includes('365'))) ? 365 : 30;
      const expiryDate = new Date(activatedAtDate.getTime() + planDays * 24 * 60 * 60 * 1000);
      const diff = expiryDate.getTime() - Date.now();
      if (diff <= 0) return 'Subscription Expired — Plan Locked';
      const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
      return `${Math.min(planDays, Math.max(1, days))} Days Remaining (Expires ${expiryDate.toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })})`;
    }
    return isVipPlanTier(currentTier, user?.paidAmount ?? localStorage.getItem('sanctuary_paid_amount'))
      ? '365 Days Remaining (Active VIP Access)'
      : '30 Days Remaining (Active Standard Access)';
  };

  const VIP_PERKS = [
    {
      title: "24/7 Haramain 4K Live Streams",
      desc: "Instant ultra-low latency live broadcast streams from Makkah Al-Mukarramah & Madinah Al-Munawwarah.",
      icon: Video,
      badge: "LIVE 4K"
    },
    {
      title: "Sacred Ambient Soundscapes",
      desc: "Immersive 3D audio of Kaaba rain, Tawaf murmurs, and dawn breezes over the Prophet's Mosque for Khatmah meditation.",
      icon: Volume2,
      badge: "AUDIO 3D"
    },
    {
      title: "2X Hasanat Spiritual Velocity Booster",
      desc: "Earn double Hasanat points across all Quran recitations, daily Adhkar completions, and Ummah interactions.",
      icon: Zap,
      badge: "2X REWARD"
    },
    {
      title: "Word-by-Word Quranic Linguistic Analyzer",
      desc: "Arabic root words, morphological parsing, lexical definitions, and deep Ibn Kathir / Jalalayn Tafseer commentaries.",
      icon: BookOpen,
      badge: "SCHOLARLY"
    },
    {
      title: "10 Authentic Golden Adhans & Soundboard",
      desc: "Adhan calls from Al-Aqsa, Cairo Minshawi, Toubar Fajr, Brunei, and Dubai with custom desktop scheduling.",
      icon: Radio,
      badge: "10 VOICES"
    },
    {
      title: "Comprehensive Ruqyah Shariah Audio Vault",
      desc: "Complete protective verses against anxiety, evil eye, and distress with continuous playback loops.",
      icon: ShieldCheck,
      badge: "PROTECTION"
    }
  ];

  return (
    <div className="space-y-10 pb-28 max-w-6xl mx-auto px-4 sm:px-6">
      
      {/* Celebration Banner */}
      <AnimatePresence>
        {showCelebration && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            className="p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-amber-500/20 via-[#081b28]/90 to-brand-depth/95 border border-amber-500/35 text-center space-y-4 shadow-2xl"
          >
            <div className="w-14 h-14 rounded-2xl bg-amber-500/20 border border-amber-400/30 flex items-center justify-center mx-auto text-amber-400">
              <Crown size={30} />
            </div>
            <div className="space-y-1 text-white">
              <span className="text-[10px] font-black uppercase tracking-[0.3em] text-amber-400">Sacred Ascension</span>
              <h2 className="text-3xl sm:text-4xl font-black italic tracking-tight">
                Welcome to Sanctuary Elite VIP
              </h2>
              <p className="text-sm max-w-lg mx-auto text-slate-300 font-medium">
                Your account now has Sanctuary Elite VIP access to 4K Haramain live streams, Sacred Soundscapes, 2X Hasanat booster, and scholarly Tafseer tools for your selected plan period!
              </p>
            </div>
            <button
              onClick={() => setShowCelebration(false)}
              className="px-8 py-3 rounded-xl bg-amber-400 text-brand-depth font-black text-xs uppercase tracking-widest hover:brightness-110 active:scale-95 transition-all cursor-pointer"
            >
              Enter Sacred Experience
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hero Header */}
      <header className="text-center space-y-4 relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-sidebar/90 via-[#081b28]/85 to-brand-depth/95 border border-white/10 p-6 sm:p-10 shadow-2xl">
        <img
          src={kaabaPilgrimageBg}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover opacity-15 pointer-events-none"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-brand-depth/60 via-[#081b28]/80 to-brand-depth/95 pointer-events-none" />

        <div className="relative z-10 space-y-4">
          <div className="inline-flex items-center gap-2 text-amber-400 text-[11px] font-black uppercase tracking-[0.25em]">
            <Crown size={14} />
            <span>Sanctuary Elite VIP Club</span>
          </div>
          
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-white tracking-tighter italic">
            Elevate Your <span className="bg-gradient-to-r from-amber-300 via-amber-400 to-orange-400 bg-clip-text text-transparent">Spiritual Journey</span>
          </h1>
          
          <p className="text-slate-300 max-w-2xl mx-auto text-sm md:text-base font-normal leading-relaxed">
            Unlock 24/7 Haramain live streaming, soothing Kaaba ambient soundscapes, 2X Hasanat velocity, and deep word-by-word Quranic insight.
          </p>

          {/* Tab Switcher */}
          <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6 pt-3">
            {[
              { id: 'overview', label: 'VIP Perks', icon: Sparkles },
              { id: 'streams', label: 'Haramain 4K Live', icon: Video },
              { id: 'soundscapes', label: 'Sacred Soundscapes', icon: Volume2 },
              { id: 'plans', label: isSubscribed ? 'Active Status' : 'Membership Plans', icon: Crown }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`pb-2.5 text-xs font-black uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer border-b-2 ${
                  activeTab === tab.id
                    ? 'border-amber-400 text-amber-300'
                    : 'border-transparent text-slate-400 hover:text-white'
                }`}
              >
                <tab.icon size={14} />
                <span>{tab.label}</span>
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* TAB 1: VIP PERKS OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {VIP_PERKS.map((perk, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="p-6 rounded-2xl bg-gradient-to-br from-brand-sidebar/85 via-[#081b28]/80 to-brand-depth/95 border border-white/10 hover:border-amber-400/35 shadow-xl group transition-all space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-400/20 flex items-center justify-center text-amber-400 group-hover:scale-110 transition-transform">
                    <perk.icon size={20} />
                  </div>
                  <span className="text-[10px] font-black text-amber-300/80 uppercase tracking-widest font-mono">
                    {perk.badge}
                  </span>
                </div>

                <div className="space-y-1.5">
                  <h3 className="text-lg font-black text-white group-hover:text-amber-300 transition-colors">
                    {perk.title}
                  </h3>
                  <p className="text-xs text-slate-400 leading-relaxed font-normal">
                    {perk.desc}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Quick Call to Action Strip */}
          {!isSubscribed && (
            <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-amber-500/15 via-brand-sidebar/90 to-brand-depth/95 border border-amber-500/30 shadow-2xl flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="space-y-2 text-center md:text-left">
                <div className="flex items-center justify-center md:justify-start gap-2 text-amber-400 text-xs font-black uppercase tracking-widest">
                  <Flame size={16} />
                  <span>Exclusive Introductory Blessing</span>
                </div>
                <h3 className="text-2xl sm:text-3xl font-black text-white italic">
                  Ascend to Sanctuary Elite Today
                </h3>
                <p className="text-xs text-slate-300 max-w-md">
                  Join thousands of dedicated believers deepening their Quran memorization, prayer focus, and daily Dhikr.
                </p>
              </div>

              <button
                onClick={() => setActiveTab('plans')}
                className="px-8 py-4 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 text-brand-depth font-black text-xs uppercase tracking-widest hover:brightness-110 active:scale-95 transition-all cursor-pointer whitespace-nowrap"
              >
                View VIP Plans ($3.00 / 30d)
              </button>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: HARAMAIN 4K LIVE STREAMS (Khatam-style Interactive Video Hub) */}
      {activeTab === 'streams' && (
        <HaramainLiveSection
          currentUser={currentUser || user}
          isAdmin={AdminConfigService.isAdminUser(currentUser || user)}
          isSubscribed={isSubscribed}
          addHasanat={addHasanat}
          onUpgradeClick={() => setActiveTab('plans')}
          onOpenAdmin={() => navigate('/admin')}
        />
      )}

      {/* TAB 3: SACRED SOUNDSCAPES */}
      {activeTab === 'soundscapes' && (
        <div className="space-y-8">
          <div className="text-center space-y-2">
            <span className="text-[10px] font-black uppercase tracking-[0.3em] text-amber-400 flex items-center justify-center gap-2">
              <Sparkles size={12} /> Ambient Spiritual Meditation
            </span>
            <h2 className="text-2xl sm:text-4xl font-black text-white italic">
              Sacred Atmosphere & Focus Loops
            </h2>
            <p className="text-xs text-slate-400 max-w-lg mx-auto">
              Play sacred background acoustics while reading the Quran, reciting evening Adhkar, or engaging in Tahajjud prayer.
            </p>
          </div>

          {!isSubscribed && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-5 sm:p-6 rounded-3xl bg-gradient-to-r from-purple-500/15 via-[#081b28]/90 to-brand-depth/95 border border-purple-500/30 shadow-xl flex flex-col sm:flex-row items-center justify-between gap-4 max-w-4xl mx-auto"
            >
              <div className="flex items-center gap-3.5 text-center sm:text-left">
                <div className="w-11 h-11 rounded-2xl bg-purple-500/20 text-purple-400 flex items-center justify-center shrink-0">
                  <Lock size={20} />
                </div>
                <div>
                  <h4 className="text-sm font-black text-white">Sacred Soundscapes Vault (VIP Feature)</h4>
                  <p className="text-xs text-slate-400">Unlock endless high-definition 3D spatial acoustics from Makkah, Madinah, and the desert night.</p>
                </div>
              </div>
              <button
                onClick={() => setActiveTab('plans')}
                className="px-6 py-3 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 text-brand-depth font-black text-xs uppercase tracking-widest hover:brightness-110 active:scale-95 transition-all shrink-0 cursor-pointer"
              >
                Unlock Soundscapes
              </button>
            </motion.div>
          )}

          {/* Volume Control Bar */}
          <div className="p-4 rounded-2xl bg-gradient-to-br from-brand-sidebar/85 via-[#081b28]/80 to-brand-depth/95 border border-white/10 max-w-md mx-auto flex items-center gap-4 shadow-lg">
            <Volume2 size={18} className="text-amber-400 shrink-0" />
            <div className="flex-1 space-y-1">
              <div className="flex justify-between text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                <span>Soundscape Volume</span>
                <span className="font-mono tabular-nums">{Math.round(soundVolume * 100)}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={soundVolume}
                onChange={(e) => setSoundVolume(parseFloat(e.target.value))}
                className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer accent-amber-400"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {SACRED_SOUNDSCAPES.map((sound) => {
              const isPlaying = activeSoundId === sound.id && isPlayingSound;
              return (
                <div
                  key={sound.id}
                  className={`p-4 rounded-3xl bg-gradient-to-br from-brand-sidebar/85 via-[#081b28]/80 to-brand-depth/95 border transition-all space-y-4 relative overflow-hidden shadow-xl ${
                    isPlaying 
                      ? 'border-amber-400/60' 
                      : 'border-white/10 hover:border-white/25'
                  }`}
                >
                  <div className="relative h-44 rounded-2xl overflow-hidden group">
                    <img 
                      src={sound.coverImage} 
                      alt={sound.name} 
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" 
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                    
                    <span className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-black/75 backdrop-blur-md text-[9px] font-black text-amber-300 uppercase tracking-wider flex items-center gap-1">
                      {!isSubscribed && <Lock size={10} />}
                      {sound.tag}
                    </span>

                    <button
                      onClick={() => handleToggleSoundscape(sound)}
                      className={`absolute bottom-3 right-3 w-12 h-12 rounded-full flex items-center justify-center transition-all cursor-pointer shadow-xl ${
                        isPlaying 
                          ? 'bg-amber-400 text-brand-depth scale-110' 
                          : !isSubscribed
                          ? 'bg-black/60 text-amber-400 hover:bg-amber-400 hover:text-brand-depth backdrop-blur-md'
                          : 'bg-white/20 hover:bg-amber-400 hover:text-brand-depth text-white backdrop-blur-md'
                      }`}
                    >
                      {!isSubscribed ? <Lock size={18} /> : isPlaying ? <Pause size={20} /> : <Play size={20} className="ml-0.5" />}
                    </button>
                  </div>

                  <div className="space-y-1">
                    <p className="text-right text-xs font-arabic text-amber-300 font-bold">{sound.arabicName}</p>
                    <h3 className="text-base font-black text-white">{sound.name}</h3>
                    <p className="text-xs text-slate-400 leading-relaxed font-normal">{sound.subtitle}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 4: PRICING & MEMBERSHIP PLANS */}
      {activeTab === 'plans' && (
        <div className="space-y-10">
          <div className="text-center space-y-2">
            <span className="text-[10px] font-black uppercase tracking-[0.3em] text-amber-400">
              Honest & Sacred Monetization
            </span>
            <h2 className="text-3xl sm:text-5xl font-black text-white italic">
              {isSubscribed ? 'Your Active Sanctum Plan' : 'Choose Your Sanctum Tier'}
            </h2>
            <p className="text-xs text-slate-400 max-w-md mx-auto">
              {isSubscribed 
                ? 'Manage your sacred subscription or switch tiers anytime.' 
                : 'Choose the Free Plan for essential tools, or upgrade to Elite to unlock unlimited AI, 4K streams, and master reciters.'}
            </p>
          </div>

          {/* Expired Subscription Lock Notice */}
          {!isSubscribed && subscriptionExpiredNotice && (
            <div className="p-5 rounded-3xl bg-rose-500/10 border border-rose-500/35 max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xl">
              <div className="flex items-center gap-3.5 text-center sm:text-left">
                <div className="w-11 h-11 rounded-2xl bg-rose-500/20 text-rose-400 flex items-center justify-center shrink-0 border border-rose-500/30">
                  <Lock size={20} />
                </div>
                <div>
                  <h4 className="text-sm font-black text-white">Your Previous Subscription Period Has Ended</h4>
                  <p className="text-xs text-rose-200/90">All Sanctuary Elite VIP plans and modules are now locked. Select a plan below to renew access.</p>
                </div>
              </div>
              <span className="px-3 py-1 rounded-full bg-rose-500/20 border border-rose-500/30 text-rose-300 text-[10px] font-black uppercase tracking-widest shrink-0">
                Locked
              </span>
            </div>
          )}

          {/* Active Subscription Management Card */}
          {isSubscribed && (
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-6 rounded-3xl bg-gradient-to-br from-amber-500/15 via-[#081b28]/90 to-brand-depth/95 border border-amber-500/35 max-w-4xl mx-auto space-y-6 shadow-2xl"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <div className="w-11 h-11 rounded-2xl bg-amber-500/20 text-amber-400 flex items-center justify-center font-black">
                    <Crown size={22} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-amber-300 font-black text-[10px] uppercase tracking-wider">
                        {isVipPlanTier(currentTier, user?.paidAmount ?? localStorage.getItem('sanctuary_paid_amount'))
                          ? 'VIP ALL-ACCESS ($21.00 USD)'
                          : 'STANDARD PASS ($3.00 USD)'}
                      </span>
                      <span className="text-xs text-emerald-400 font-bold flex items-center gap-1">
                        • <CheckCircle2 size={13} /> Active
                      </span>
                    </div>
                    <p className="text-sm font-black text-white mt-1">
                      {isVipPlanTier(currentTier, user?.paidAmount ?? localStorage.getItem('sanctuary_paid_amount'))
                        ? 'VIP All-Access Sanctuary Pass (365 Days)'
                        : 'Standard Sanctuary Pass (30 Days)'}
                    </p>
                    <p className="text-xs text-amber-300/90 font-medium flex items-center gap-1.5 mt-0.5 tabular-nums">
                      <Clock size={12} />
                      <span>{getExpirationDisplay()}</span>
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => setShowCancelModal(true)}
                  disabled={loading}
                  className="px-4 py-2.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 text-xs font-black transition-all cursor-pointer"
                >
                  Cancel & Revert to Free Plan
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 border-t border-white/10 text-xs text-slate-300">
                <div className="flex items-center gap-2">
                  <Check size={14} className="text-amber-400 shrink-0" />
                  <span>24/7 Haramain 4K Streams</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check size={14} className="text-amber-400 shrink-0" />
                  <span>2X Hasanat Multiplier</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check size={14} className="text-amber-400 shrink-0" />
                  <span>Sacred Soundscapes Vault</span>
                </div>
              </div>
            </motion.div>
          )}

          {/* Complete 3-Tier Pricing Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 max-w-6xl mx-auto items-stretch">
            {/* 1. FREE PLAN */}
            <div 
              className={`p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-brand-sidebar/85 via-[#081b28]/80 to-brand-depth/95 border border-white/10 shadow-xl transition-all relative space-y-6 flex flex-col justify-between ${
                !isSubscribed
                  ? 'opacity-100'
                  : 'opacity-80 hover:opacity-100'
              }`}
            >
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-black uppercase tracking-wider text-slate-300">Free Seeker</span>
                  {!isSubscribed ? (
                    <span className="text-emerald-300 text-[10px] font-black uppercase font-mono">
                      Current Plan
                    </span>
                  ) : (
                    <span className="text-slate-400 text-[10px] font-bold uppercase">
                      Default Tier
                    </span>
                  )}
                </div>

                <div className="space-y-1">
                  <div className="flex items-baseline gap-1">
                    <span className="text-4xl font-black text-white font-mono tabular-nums">$0.00</span>
                    <span className="text-xs text-slate-400 font-bold">/forever</span>
                  </div>
                  <p className="text-xs text-slate-400">Essential instruments for your foundational daily devotion.</p>
                </div>

                {/* Included in Free */}
                <div className="space-y-2 pt-3 border-t border-white/10 text-xs text-slate-300">
                  <p className="text-[10px] font-black uppercase text-emerald-400 tracking-wider">Included in Free:</p>
                  <div className="flex items-center gap-2"><Check size={14} className="text-emerald-400 shrink-0" /> <span>Standard Quran & Reciters</span></div>
                  <div className="flex items-center gap-2"><Check size={14} className="text-emerald-400 shrink-0" /> <span>5 Daily Prayer Times & Qibla</span></div>
                  <div className="flex items-center gap-2"><Check size={14} className="text-emerald-400 shrink-0" /> <span>Digital Tasbih & Adhkar Library</span></div>
                  <div className="flex items-center gap-2"><Check size={14} className="text-emerald-400 shrink-0" /> <span>Community Chat & Faith Feed</span></div>
                  <div className="flex items-center gap-2"><Check size={14} className="text-emerald-400 shrink-0" /> <span>1X Standard Hasanat Velocity</span></div>
                </div>

                {/* Locked in Free */}
                <div className="space-y-1.5 pt-2 border-t border-white/5 text-[11px] text-slate-400/80">
                  <p className="text-[9px] font-black uppercase text-amber-400/80 tracking-wider">Requires Elite Pass:</p>
                  <div className="flex items-center gap-1.5 text-slate-500 line-through"><Lock size={11} className="text-amber-500/70 shrink-0" /> <span>Haramain 4K Live Streams</span></div>
                  <div className="flex items-center gap-1.5 text-slate-500 line-through"><Lock size={11} className="text-amber-500/70 shrink-0" /> <span>Sacred Soundscapes Vault</span></div>
                  <div className="flex items-center gap-1.5 text-slate-500 line-through"><Lock size={11} className="text-amber-500/70 shrink-0" /> <span>Habibi Aliyah AI Companion</span></div>
                  <div className="flex items-center gap-1.5 text-slate-500 line-through"><Lock size={11} className="text-amber-500/70 shrink-0" /> <span>2X Hasanat Multiplier Booster</span></div>
                </div>
              </div>

              {!isSubscribed ? (
                <div className="w-full py-3 border-t border-emerald-500/30 text-emerald-300 font-black text-center text-xs uppercase tracking-wider">
                  Active Free Plan
                </div>
              ) : (
                <button
                  onClick={() => setShowCancelModal(true)}
                  disabled={loading}
                  className="w-full py-3.5 rounded-xl bg-white/5 hover:bg-rose-500/10 text-slate-400 hover:text-rose-300 font-bold text-xs uppercase tracking-wider transition-all cursor-pointer"
                >
                  Downgrade to Free
                </button>
              )}
            </div>

            {/* 2. STANDARD ANNUAL TIER ($3.00 USD) */}
            <div 
              onClick={() => setSelectedPlan('standard')}
              className={`p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-brand-sidebar/90 via-[#081b28]/85 to-brand-depth/95 border transition-all cursor-pointer relative space-y-6 flex flex-col justify-between shadow-xl ${
                selectedPlan === 'standard'
                  ? 'border-amber-400/60'
                  : 'border-white/10 opacity-90 hover:opacity-100'
              }`}
            >
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-black uppercase tracking-wider text-slate-300">Standard Sanctuary Pass</span>
                  <div className={`w-5 h-5 rounded-full border flex items-center justify-center ${selectedPlan === 'standard' ? 'border-amber-400 bg-amber-400 text-brand-depth' : 'border-white/20'}`}>
                    {selectedPlan === 'standard' && <Check size={12} />}
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="flex items-baseline gap-1">
                    <span className="text-4xl font-black text-white font-mono tabular-nums">$3.00</span>
                    <span className="text-xs text-amber-400 font-bold">/ 30 days</span>
                  </div>
                  <p className="text-xs text-slate-400">Standard 30-day spiritual access across all devices. Activates immediately after PayTrust confirmation.</p>
                </div>

                <div className="space-y-2.5 pt-3 border-t border-white/10 text-xs text-slate-300">
                  <div className="flex items-center gap-2"><Check size={14} className="text-amber-400 shrink-0" /> <span>24/7 Haramain 4K Streams</span></div>
                  <div className="flex items-center gap-2"><Check size={14} className="text-amber-400 shrink-0" /> <span>Sacred Soundscapes Audio</span></div>
                  <div className="flex items-center gap-2"><Check size={14} className="text-amber-400 shrink-0" /> <span>Habibi Aliyah Voice AI</span></div>
                  <div className="flex items-center gap-2"><Check size={14} className="text-amber-400 shrink-0" /> <span>+1,000 Hasanat Welcome Bonus</span></div>
                  <div className="flex items-center gap-2"><Check size={14} className="text-amber-400 shrink-0" /> <span>30 Days Uninterrupted Focus</span></div>
                </div>
              </div>

              <div className="space-y-2">
                {isSubscribed && !isVipPlanTier(currentTier, user?.paidAmount ?? localStorage.getItem('sanctuary_paid_amount')) && (
                  <div className="w-full py-2 rounded-xl bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 font-black text-[10px] uppercase tracking-widest text-center">
                    Current Plan • Standard $3.00 (30 Days)
                  </div>
                )}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedPlan('standard');
                    void redirectToPayTrust('standard', user);
                  }}
                  className="w-full py-3.5 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-brand-depth font-black text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-95"
                >
                  <ExternalLink size={14} />
                  <span>{isSubscribed ? 'Renew $3.00 Standard via PayTrust' : 'Pay $3.00 via PayTrust'}</span>
                  <ArrowRight size={14} />
                </button>
              </div>
            </div>

            {/* 3. VIP ALL-ACCESS 365-DAY TIER ($21.00 USD) */}
            <div 
              onClick={() => setSelectedPlan('vip')}
              className={`p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-amber-500/15 via-[#081b28]/90 to-brand-depth/95 border transition-all cursor-pointer relative space-y-6 flex flex-col justify-between shadow-2xl ${
                selectedPlan === 'vip'
                  ? 'border-amber-400/70'
                  : 'border-amber-500/30 opacity-95 hover:opacity-100'
              }`}
            >
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-black uppercase tracking-wider text-amber-400">VIP All-Access Pass · Recommended</span>
                  <div className={`w-5 h-5 rounded-full border flex items-center justify-center ${selectedPlan === 'vip' ? 'border-amber-400 bg-amber-400 text-brand-depth' : 'border-white/20'}`}>
                    {selectedPlan === 'vip' && <Check size={12} />}
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="flex items-baseline gap-1">
                    <span className="text-4xl font-black text-amber-400 font-mono tabular-nums">$21.00</span>
                    <span className="text-xs text-amber-300 font-black font-mono">/ 365 days</span>
                  </div>
                  <p className="text-xs text-amber-300 font-bold">Comprehensive spiritual power suite · Auto-activates immediately when PayTrust confirms $21.00 USD</p>
                </div>

                <div className="space-y-2.5 pt-3 border-t border-white/10 text-xs text-slate-300">
                  <div className="flex items-center gap-2"><Check size={14} className="text-amber-400 shrink-0" /> <span>All Standard Features (365 Days)</span></div>
                  <div className="flex items-center gap-2"><Check size={14} className="text-amber-400 shrink-0" /> <span>2X Hasanat Spiritual Velocity Booster</span></div>
                  <div className="flex items-center gap-2"><Check size={14} className="text-amber-400 shrink-0" /> <span>Full AI Tajweed Mastery & Slow Murattal</span></div>
                  <div className="flex items-center gap-2"><Check size={14} className="text-amber-400 shrink-0" /> <span>3D Pilgrimage Tour & Zakat Wealth Suite</span></div>
                  <div className="flex items-center gap-2"><Check size={14} className="text-amber-400 shrink-0" /> <span className="font-bold text-amber-300">+7,500 Hasanat Treasury Bonus</span></div>
                  <div className="flex items-center gap-2"><Check size={14} className="text-emerald-400 shrink-0" /> <span className="font-bold text-emerald-300">365 Days VIP Access Count</span></div>
                </div>
              </div>

              <div className="space-y-2">
                {isSubscribed && isVipPlanTier(currentTier, user?.paidAmount ?? localStorage.getItem('sanctuary_paid_amount')) && (
                  <div className="w-full py-2 rounded-xl bg-amber-400/20 border border-amber-400/40 text-amber-300 font-black text-[10px] uppercase tracking-widest text-center">
                    Current Plan • VIP $21.00 (365 Days)
                  </div>
                )}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedPlan('vip');
                    void redirectToPayTrust('vip', user);
                  }}
                  className="w-full py-4 rounded-xl bg-gradient-to-r from-amber-400 via-amber-300 to-orange-500 hover:brightness-110 text-brand-depth font-black text-xs uppercase tracking-widest transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <ExternalLink size={15} />
                  <span>{isSubscribed && isVipPlanTier(currentTier, user?.paidAmount ?? localStorage.getItem('sanctuary_paid_amount')) ? 'Renew $21.00 VIP via PayTrust' : 'Pay $21.00 via PayTrust'}</span>
                  <ArrowRight size={15} />
                </button>
              </div>
            </div>
          </div>

          {/* Secure Payment Guarantee & Official Auto-Confirm Links */}
          <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-brand-sidebar/85 via-[#081b28]/80 to-brand-depth/95 border border-white/10 max-w-xl mx-auto space-y-4 text-center shadow-xl">
            <div className="flex items-center justify-center gap-2 text-amber-400 text-xs font-black uppercase tracking-wider">
              <ShieldCheck size={16} className="text-emerald-400" />
              <span>Official PayTrust Gateway (Auto-Confirmed Redirect)</span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Once PayTrust confirms your $3.00 (30-day) or $21.00 (365-day) payment and returns you to Sanctuary, your matching pass connects and unlocks automatically.
            </p>

            {/* Direct PayTrust Links Quick Access */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-left pt-2">
              <button
                type="button"
                onClick={() => { void redirectToPayTrust('vip', user); }}
                className="p-3.5 rounded-2xl bg-black/30 hover:bg-black/45 flex items-center justify-between text-xs transition-all group cursor-pointer text-left"
              >
                <div>
                  <span className="font-bold text-amber-300 block text-[11px]">VIP Pass ($21.00 USD)</span>
                  <span className="text-[9px] text-slate-400 font-mono">paytrust.wrst.app/pay/5YLT0YCVWC</span>
                </div>
                <ExternalLink size={13} className="text-amber-400 group-hover:translate-x-0.5 transition-transform" />
              </button>

              <button
                type="button"
                onClick={() => { void redirectToPayTrust('standard', user); }}
                className="p-3.5 rounded-2xl bg-black/30 hover:bg-black/45 flex items-center justify-between text-xs transition-all group cursor-pointer text-left"
              >
                <div>
                  <span className="font-bold text-white block text-[11px]">Standard Pass ($3.00 USD)</span>
                  <span className="text-[9px] text-slate-400 font-mono">paytrust.wrst.app/pay/7K07ITTQV3</span>
                </div>
                <ExternalLink size={13} className="text-slate-300 group-hover:translate-x-0.5 transition-transform" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 🌟 Cancel Subscription Confirmation Modal */}
      <AnimatePresence>
        {showCancelModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-slate-900 border border-white/15 rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl space-y-5 text-center"
            >
              <div className="w-14 h-14 rounded-2xl bg-rose-500/20 text-rose-400 flex items-center justify-center mx-auto border border-rose-500/30">
                <Clock size={28} />
              </div>
              <div className="space-y-2">
                <h3 className="text-lg font-black text-white">Cancel Sanctuary Elite?</h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Are you sure you want to cancel and revert back to the <strong className="text-amber-400">Free Plan</strong>? You will lose 4K Haramain live streaming, Sacred Soundscapes, and the 2X Hasanat multiplier.
                </p>
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  onClick={() => setShowCancelModal(false)}
                  className="flex-1 py-3 rounded-xl bg-white/10 hover:bg-white/15 text-white font-bold text-xs cursor-pointer transition-colors"
                >
                  Keep Subscription
                </button>
                <button
                  onClick={handleCancelSubscription}
                  disabled={loading}
                  className="flex-1 py-3 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-black text-xs shadow-lg shadow-rose-600/30 cursor-pointer transition-all"
                >
                  {loading ? 'Cancelling...' : 'Confirm Cancel'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
