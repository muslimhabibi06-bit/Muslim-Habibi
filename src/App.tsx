import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useNavigate, useLocation, Routes, Route, Navigate } from 'react-router-dom';
import { Capacitor } from '@capacitor/core';
import { 
  BookOpen, 
  Users, 
  Bookmark, 
  Settings as SettingsIcon, 
  Search, 
  Mic,
  ChevronRight, 
  Menu, 
  X,
  Moon,
  LayoutGrid,
  List,
  Home,
  MessageSquare,
  MessageCircle,
  Compass,
  ShoppingBag,
  LogOut,
  User as UserIcon,
  Sparkles,
  Bell,
  Trophy,
  Medal,
  Crown,
  Terminal,
  Volume2,
  Clock,
  HelpCircle,
  ShieldCheck,
  Heart,
  CheckCircle2
} from 'lucide-react';
import { NAVIGATION_TABS, SURAH_LIST, JUZ_LIST, GLOBAL_ADHAN_LIST } from './constants.ts';
import { getAudioStreamUrl } from './lib/api.ts';
import { Surah, Ayah } from './types.ts';
import { auth, onAuthStateChanged, signOut, User as FirebaseUser } from './lib/sanctuaryAuth.ts';
import { authStatePersistence } from './lib/authStatePersistence.ts';
import { restDbClient } from './lib/restDbClient.ts';
import {
  db,
  doc,
  setDoc,
  serverTimestamp,
  getDoc,
  getDocs,
  updateDoc,
  collection,
  query,
  or,
  where,
  onSnapshot,
  orderBy,
  deleteDoc,
  increment,
  arrayUnion,
  addDoc,
  limit
} from './lib/sanctuaryStore.ts';
import { handleFirestoreError, OperationType } from './lib/utils.ts';
import UniversalShareModal from './components/UniversalShareModal.tsx';

// Components
import HomeView from './components/HomeView.tsx';
import QuranView from './components/QuranView.tsx';
import HadithLibraryView from './components/HadithLibraryView.tsx';
import BookmarksView from './components/BookmarksView.tsx';
import SettingsView from './components/SettingsView.tsx';
import CompanionView from './components/CompanionView.tsx';
import MarketView from './components/MarketView.tsx';
import ResourcesView from './components/ResourcesView.tsx';
import ChatView from './components/ChatView.tsx';
import AuthView from './components/AuthView.tsx';
import PremiumGateway, { PremiumActivationDetails } from './components/PremiumGateway.tsx';
import {
  resolvePlanConfig,
  PENDING_CHECKOUT_KEY,
  PendingCheckoutMetadata,
  checkServerCheckoutStatus,
  verifyCheckoutWithReference,
} from './config/paymentLinks';
import { NativeAudioBridge } from './services/nativeAudioService.ts';
import NotificationCenter from './components/NotificationCenter.tsx';
import NotificationsView from './components/NotificationsView.tsx';
import PremiumView from './components/PremiumView.tsx';
import QiblaView from './components/QiblaView.tsx';
import LeaderboardView from './components/LeaderboardView.tsx';
import ProfileView from './components/ProfileView.tsx';
import OnboardingView from './components/OnboardingView.tsx';
import SplashScreen from './components/SplashScreen.tsx';
import UmmahHubView from './components/UmmahHubView.tsx';
import HeadsUpNotification from './components/HeadsUpNotification.tsx';
import { notificationService } from './services/notificationService.ts';
import { navigateToNotificationTarget } from './services/notificationNavigation.ts';
import WalkthroughTour from './components/WalkthroughTour.tsx';
import AdminView from './components/AdminView.tsx';
import SponsorsDrawerSection from './components/SponsorsDrawerSection.tsx';
import AdminRouteGuard from './components/AdminRouteGuard.tsx';
import { AdminConfigService } from './services/adminConfigService.ts';
import AdhanCallerModal from './components/AdhanCallerModal.tsx';
import TahajjudAlarmModal from './components/TahajjudAlarmModal.tsx';
import UniversalSearchModal from './components/UniversalSearchModal.tsx';
import { TahajjudAlarmService } from './services/tahajjudAlarmService.ts';
import GlobalQuranPlayerBar from './components/GlobalQuranPlayerBar.tsx';
import { QuranAudioService } from './services/quranAudioService.ts';
import BabyNamesView from './components/BabyNamesView.tsx';
import OfflineStatusIndicator from './components/OfflineStatusIndicator.tsx';
import ThemeCustomizerView from './components/ThemeCustomizerView.tsx';
import KhatamJourneyView from './components/KhatamJourneyView.tsx';
import IslamicWisdomView from './components/IslamicWisdomView.tsx';
import FeedView from './components/FeedView.tsx';
import AliyahMemoriseView from './components/AliyahMemoriseView.tsx';
import FiveDailyPrayersView from './components/FiveDailyPrayersView.tsx';
import FivePillarsView from './components/FivePillarsView.tsx';
import AboutCreatorsView from './components/AboutCreatorsView.tsx';
import CoinShopView from './components/CoinShopView.tsx';
import FirdausCharityView from './components/FirdausCharityView.tsx';
import GlobalNavigationControls from './components/GlobalNavigationControls.tsx';
import { ThemeService, FONT_SIZE_OPTIONS } from './services/themeService.ts';
import { trialService, TrialStatus } from './services/trialService.ts';
import TrialExpiredPaywallModal from './components/TrialExpiredPaywallModal.tsx';
import { getRamadanStatus, RamadanStatus, calculateFastingProgress, FastingProgress } from './services/islamicScheduleService.ts';
import RamadanHub from './components/RamadanHub.tsx';
import HabibiVoiceAssistantModal from './components/HabibiVoiceAssistantModal.tsx';
import { VoiceCommandService, ParsedVoiceCommand } from './services/voiceCommandService.ts';
import { getPrayerTimes as computeLocalPrayerTimes, PrayerTimeData } from './services/prayerService.ts';
import kaabaDuaThemeBg from './assets/images/kaaba_dua_theme_bg_1786900551467.jpg';

function RamadanRouteView({
  prayerTimes,
  addHasanat,
  onExitRamadanMode
}: {
  prayerTimes: Record<string, string>;
  addHasanat: (amt: number) => void;
  onExitRamadanMode: () => void;
}) {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const prayerData = useMemo<PrayerTimeData>(() => {
    const lat = Number(localStorage.getItem('prayer-lat') || '51.5074');
    const lng = Number(localStorage.getItem('prayer-lng') || '-0.1278');
    const methodId = localStorage.getItem('prayer-method') || 'MuslimWorldLeague';
    const base = computeLocalPrayerTimes(lat, lng, methodId, {}, now);

    const applyOverride = (fallback: Date, raw?: string): Date => {
      if (!raw) return fallback;
      const m = String(raw).match(/(\d{1,2}):(\d{2})/);
      if (!m) return fallback;
      const d = new Date(now);
      d.setHours(Number(m[1]), Number(m[2]), 0, 0);
      return d;
    };

    return {
      ...base,
      fajr: applyOverride(base.fajr, prayerTimes.Fajr || prayerTimes.fajr),
      maghrib: applyOverride(base.maghrib, prayerTimes.Maghrib || prayerTimes.maghrib),
      isha: applyOverride(base.isha, prayerTimes.Isha || prayerTimes.isha)
    };
  }, [prayerTimes, now.toDateString()]);

  return (
    <div className="py-2 md:py-4 max-w-7xl mx-auto">
      <RamadanHub
        currentTime={now}
        prayerData={prayerData}
        addHasanat={addHasanat}
        onExitRamadanMode={onExitRamadanMode}
      />
    </div>
  );
}

export default function App() {
  const navigate = useNavigate();
  const location = useLocation();
  const activeTab = location.pathname.substring(1) || 'home';
  
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [showUniversalSearch, setShowUniversalSearch] = useState(false);
  const [showSplash, setShowSplash] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeAdhanAlert, setActiveAdhanAlert] = useState<{ prayerName: string; prayerTime?: string; preferredAdhanId?: string } | null>(null);
  const [activeTahajjudAlert, setActiveTahajjudAlert] = useState<{ timeStr?: string; label?: string; message?: string } | null>(null);

  // Subscribe to Tahajjud Alarm Service
  useEffect(() => {
    const unsubscribe = TahajjudAlarmService.subscribe((ringing, info) => {
      if (ringing) {
        setActiveTahajjudAlert(info || { timeStr: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) });
      } else {
        setActiveTahajjudAlert(null);
      }
    });
    return () => {
      unsubscribe();
    };
  }, []);
  const [showTrial, setShowTrial] = useState(true);
  const [showRamadanPill, setShowRamadanPill] = useState(true);
  const [topUserId, setTopUserId] = useState<string | null>(null);
  const [currentUser, setCurrentUser] = useState<any | null>(() => {
    try {
      if (restDbClient.isLoggedIn()) {
        const u = restDbClient.getUser();
        if (u?.uid) {
          return {
            uid: u.uid,
            email: u.email,
            displayName: u.displayName,
            photoURL: `https://api.dicebear.com/7.x/avataaars/svg?seed=${u.uid}`
          };
        }
      }
      const rawLocal = localStorage.getItem('sanctuary_local_user');
      if (rawLocal) {
        const parsed = JSON.parse(rawLocal);
        if (parsed && parsed.uid) return parsed;
      }
      if (localStorage.getItem('local-session-active') === 'true') {
        const savedEmail = localStorage.getItem('saved-auth-email');
        if (savedEmail) {
          const uid = 'local_' + btoa(savedEmail).replace(/[^a-zA-Z0-9]/g, '').substring(0, 12);
          return {
            uid,
            email: savedEmail,
            displayName: savedEmail.split('@')[0],
            photoURL: `https://api.dicebear.com/7.x/avataaars/svg?seed=${uid}`,
            isAnonymous: false
          };
        }
      }
    } catch {}
    return null;
  });
  const [needsOnboarding, setNeedsOnboarding] = useState(false);
  const [showTour, setShowTour] = useState(false);
  const [authLoading, setAuthLoading] = useState(() => !restDbClient.isLoggedIn() && !localStorage.getItem('sanctuary_local_user'));
  const [isPremium, setIsPremium] = useState(() => trialService.getStatus().isPremium);
  const [premiumActivatedAt, setPremiumActivatedAt] = useState<Date | null>(null);
  const [subscriptionTier, setSubscriptionTier] = useState<string>(() => {
    return localStorage.getItem('sanctuary_premium_tier') || 'monthly';
  });
  const [premiumExpiresAt, setPremiumExpiresAt] = useState<Date | null>(() => {
    const exp = localStorage.getItem('sanctuary_premium_expires_at');
    return exp ? new Date(exp) : null;
  });
  const [showPremiumGateway, setShowPremiumGateway] = useState(false);
  const [premiumGatewayFeature, setPremiumGatewayFeature] = useState<string | undefined>(undefined);
  const [userJoinedAt, setUserJoinedAt] = useState<Date | null>(null);
  const [trialState, setTrialState] = useState<TrialStatus>(() => trialService.getStatus());
  const [ramadanStatus, setRamadanStatus] = useState<RamadanStatus>(() => getRamadanStatus());

  // Reactive listener for trial & premium updates + strict end-of-period expiration lock
  useEffect(() => {
    const update = () => {
      const status = trialService.getStatus(currentUser);
      setTrialState(status);
      if (currentUser?.isPremium && !status.isPremium) {
        void trialService.syncExpiration(currentUser);
        setCurrentUser((prev: any) =>
          prev
            ? {
                ...prev,
                isPremium: false,
                subscriptionTier: 'free',
                subscriptionExpired: true,
              }
            : prev
        );
      }
      if (status.isPremium !== isPremium) {
        setIsPremium(status.isPremium);
      }

      if (status.isPremium) {
        const storedTier = localStorage.getItem('sanctuary_premium_tier') || currentUser?.subscriptionTier || status.tier || 'standard_monthly';
        setSubscriptionTier(storedTier);
        const storedExp = localStorage.getItem('sanctuary_premium_expires_at') || currentUser?.premiumExpiresAt;
        if (storedExp) {
          setPremiumExpiresAt(new Date(storedExp));
        } else if (status.premiumExpiresAtMs) {
          setPremiumExpiresAt(new Date(status.premiumExpiresAtMs));
        }
      } else {
        setSubscriptionTier('free');
        setPremiumExpiresAt(null);
      }
    };
    update();
    const interval = setInterval(update, 10000);
    const handleUserUpdated = (e: any) => {
      if (e.detail?.subscriptionTier && e.detail?.isPremium) {
        setSubscriptionTier(e.detail.subscriptionTier);
      }
      if (e.detail?.premiumExpiresAt && e.detail?.isPremium) {
        setPremiumExpiresAt(new Date(e.detail.premiumExpiresAt));
      }
      update();
      if (e.detail?.isPremium) {
        const checked = trialService.getStatus({ ...currentUser, ...e.detail }).isPremium;
        if (checked) setShowTrial(true);
      }
    };
    const handlePremiumActivated = (e: any) => {
      update();
      if (e.detail?.tier) setSubscriptionTier(e.detail.tier);
      if (e.detail?.expiresAt) setPremiumExpiresAt(new Date(e.detail.expiresAt));
      setPremiumActivatedAt(new Date());
      setShowTrial(true);
    };
    const handleGatePassRedeemed = () => {
      update();
      setShowTrial(true);
    };
    window.addEventListener('sanctuary_user_updated', handleUserUpdated);
    window.addEventListener('sanctuary_premium_activated', handlePremiumActivated);
    window.addEventListener('sanctuary_gatepass_redeemed', handleGatePassRedeemed);
    return () => {
      clearInterval(interval);
      window.removeEventListener('sanctuary_user_updated', handleUserUpdated);
      window.removeEventListener('sanctuary_premium_activated', handlePremiumActivated);
      window.removeEventListener('sanctuary_gatepass_redeemed', handleGatePassRedeemed);
    };
  }, [currentUser, isPremium, location.pathname]);

  // Reactive listener for Ramadan status & auto-welcome
  useEffect(() => {
    const update = () => {
      const nextStatus = getRamadanStatus();
      setRamadanStatus(nextStatus);
      void notificationService.triggerRamadanWelcomeIfDue(nextStatus);
    };
    update();
    const interval = setInterval(update, 60000);
    window.addEventListener('ramadan_mode_updated', update);
    return () => {
      clearInterval(interval);
      window.removeEventListener('ramadan_mode_updated', update);
    };
  }, []);

  const trialExpired = (trialState.isTrialExpired || trialState.subscriptionExpired) && !isPremium;
  const isRamadanActive = ramadanStatus.isRamadanActive;
  const lifecycleMsg = useMemo(
    () => trialService.getLifecycleMessage(currentUser),
    [trialState, isPremium, subscriptionTier, premiumExpiresAt, currentUser]
  );

  // Keep showTrial reference valid while using notification delivery instead of floating Home banners
  void showTrial;

  // Trigger subscription & trial lifecycle alerts as real notifications (Pay Premium, Soon Getting Done, Half Used, Active Pass)
  useEffect(() => {
    if (!currentUser) return;
    if (lifecycleMsg.phase === 'lifetime') return;

    const todayKey = new Date().toDateString();
    const storageKey = `sanctuary_sub_notice_${lifecycleMsg.phase}_${todayKey}`;
    if (localStorage.getItem(storageKey)) return;

    const delayMs =
      lifecycleMsg.phase === 'expired' || lifecycleMsg.phase === 'soon_done'
        ? 1800
        : 3200;

    const timer = setTimeout(() => {
      notificationService.notify(
        lifecycleMsg.headline,
        lifecycleMsg.message,
        'system',
        '/premium'
      );
      localStorage.setItem(storageKey, 'shown');
    }, delayMs);

    return () => clearTimeout(timer);
  }, [currentUser, lifecycleMsg.phase, lifecycleMsg.headline, lifecycleMsg.message]);

  const [pendingCheckoutPrompt, setPendingCheckoutPrompt] = useState<PendingCheckoutMetadata | null>(null);
  const [checkoutRefInput, setCheckoutRefInput] = useState('');
  const [checkoutCheckLoading, setCheckoutCheckLoading] = useState(false);
  const [checkoutFeedback, setCheckoutFeedback] = useState<string | null>(null);

  const applyConfirmedPayment = useCallback(
    (params: {
      txRef: string;
      amount?: number | string | null;
      planId?: string | null;
      tier?: string | null;
      linkId?: string | null;
      expiresAt?: string | null;
      activatedAt?: string | null;
    }) => {
      const planConfig = resolvePlanConfig({
        amount: params.amount,
        plan: params.planId,
        tier: params.tier,
        linkId: params.linkId,
        defaultPlan: 'standard',
      });

      let processedRefs: string[] = [];
      try {
        const rawRefs = localStorage.getItem('sanctuary_processed_payment_refs');
        processedRefs = rawRefs ? JSON.parse(rawRefs) : [];
        if (Array.isArray(processedRefs) && processedRefs.includes(params.txRef)) {
          return false;
        }
      } catch {
        processedRefs = [];
      }

      const nextRefs = [...processedRefs.slice(-24), params.txRef];
      localStorage.setItem('sanctuary_processed_payment_refs', JSON.stringify(nextRefs));

      const now = params.activatedAt ? new Date(params.activatedAt) : new Date();
      const nowIso = now.toISOString();
      const expiry = params.expiresAt
        ? new Date(params.expiresAt)
        : new Date(now.getTime() + planConfig.daysGranted * 86400000);
      const expiryIso = expiry.toISOString();

      localStorage.setItem(
        'sanctuary_confirmed_payment_sync',
        JSON.stringify({
          tier: planConfig.tier,
          planId: planConfig.id,
          paidAmount: planConfig.amount,
          hasanatBonus: planConfig.hasanatBonus,
          daysGranted: planConfig.daysGranted,
          expiresAt: expiryIso,
          transactionId: params.txRef,
          gateway: 'paytrust',
          activatedAt: nowIso,
        })
      );
      localStorage.removeItem(PENDING_CHECKOUT_KEY);
      setPendingCheckoutPrompt(null);
      setCheckoutRefInput('');
      setCheckoutFeedback(null);

      trialService.applyPremium(planConfig.tier, planConfig.daysGranted, planConfig.amount);

      if (auth.currentUser && !auth.currentUser.uid.startsWith('local_') && !auth.currentUser.uid.startsWith('guest_')) {
        setDoc(
          doc(db, 'users', auth.currentUser.uid),
          {
            uid: auth.currentUser.uid,
            isPremium: true,
            subscriptionExpired: false,
            subscriptionTier: planConfig.tier,
            paidAmount: planConfig.amount,
            premiumActivatedAt: serverTimestamp(),
            premiumExpiresAt: expiryIso
          },
          { merge: true }
        ).catch((err) => console.warn('Firestore PayTrust premium sync warning:', err));
      }

      setIsPremium(true);
      setSubscriptionTier(planConfig.tier);
      setPremiumActivatedAt(now);
      setPremiumExpiresAt(expiry);
      setShowTrial(true);
      setShowPremiumGateway(false);
      setPremiumGatewayFeature(undefined);
      setCurrentUser((prev: any) =>
        prev
          ? {
              ...prev,
              isPremium: true,
              subscriptionExpired: false,
              subscriptionTier: planConfig.tier,
              paidAmount: planConfig.amount,
              premiumActivatedAt: nowIso,
              premiumExpiresAt: expiryIso,
            }
          : prev
      );

      addHasanat(Math.round(planConfig.hasanatBonus / 10));

      notificationService.notify(
        `${planConfig.id === 'vip' ? 'VIP All-Access Pass ($21.00 USD)' : 'Standard Sanctuary Pass ($3.00 USD)'} Activated!`,
        `Alhamdulillah! Your ${planConfig.title} is now active for ${planConfig.daysGranted} days. +${planConfig.hasanatBonus.toLocaleString()} Hasanat added.`,
        'system',
        '/premium'
      );
      return true;
    },
    []
  );

  const verifyPendingCheckoutSession = useCallback(
    async (token: string, opts?: { showPendingPrompt?: boolean }) => {
      if (!token) return;
      setCheckoutCheckLoading(true);
      try {
        const statusRes = await checkServerCheckoutStatus(token);
        if (statusRes?.status === 'paid') {
          applyConfirmedPayment({
            txRef: statusRes.transactionId || `PT-${token.slice(-10).toUpperCase()}`,
            amount: statusRes.amount,
            planId: statusRes.planId,
            tier: statusRes.tier,
            expiresAt: statusRes.expiresAt,
            activatedAt: statusRes.activatedAt,
          });
          return;
        }
        if (statusRes?.status === 'cancelled' || statusRes?.status === 'failed') {
          localStorage.removeItem(PENDING_CHECKOUT_KEY);
          setPendingCheckoutPrompt(null);
          notificationService.notify(
            'Checkout Not Completed',
            'Your PayTrust payment was cancelled or did not complete. Premium access remains unchanged.',
            'system',
            '/premium'
          );
          return;
        }

        if (opts?.showPendingPrompt) {
          try {
            const raw = localStorage.getItem(PENDING_CHECKOUT_KEY);
            if (raw) {
              const parsed = JSON.parse(raw) as PendingCheckoutMetadata;
              if (parsed?.checkoutToken === token) {
                setPendingCheckoutPrompt(parsed);
              }
            }
          } catch {}
        }
      } finally {
        setCheckoutCheckLoading(false);
      }
    },
    [applyConfirmedPayment]
  );

  // Automatic Web PayTrust redirect confirmation & backend session verification
  useEffect(() => {
    let cancelled = false;
    const run = async () => {
      try {
        const searchParams = new URLSearchParams(location.search);
        const paymentParam = (searchParams.get('payment') || '').toLowerCase();
        const paytrustParam = (searchParams.get('paytrust') || '').toLowerCase();
        const statusParam = (searchParams.get('status') || '').toLowerCase();
        const paidParam = (searchParams.get('paid') || '').toLowerCase();
        const callbackFlag = searchParams.get('payment_callback') === '1';
        const checkoutTokenParam =
          searchParams.get('checkout_token') ||
          searchParams.get('reference') ||
          searchParams.get('tx_ref') ||
          searchParams.get('checkout_id') ||
          searchParams.get('session_id') ||
          '';

        const isPaymentSuccessRoute =
          location.pathname === '/payment-success' ||
          location.pathname === '/payment/success' ||
          location.pathname === '/paytrust/success';

        const isCancelledOrFailed =
          paymentParam === 'cancelled' ||
          paymentParam === 'canceled' ||
          paymentParam === 'failed' ||
          statusParam === 'cancelled' ||
          statusParam === 'canceled' ||
          statusParam === 'failed' ||
          statusParam === 'error' ||
          paidParam === 'false';

        const cleanParams = new URLSearchParams(location.search);
        [
          'payment_callback',
          'payment',
          'paytrust',
          'status',
          'paid',
          'plan',
          'tier',
          'amount',
          'total',
          'link',
          'pay_link',
          'link_id',
          'payment_id',
          'reference',
          'tx_ref',
          'transaction_id',
          'checkout_token',
          'checkout_id',
          'session_id',
          'event',
        ].forEach((k) => cleanParams.delete(k));
        const cleanQuery = cleanParams.toString();
        const cleanDest = isPaymentSuccessRoute
          ? '/home'
          : `${location.pathname}${cleanQuery ? `?${cleanQuery}` : ''}`;

        if (isCancelledOrFailed) {
          localStorage.removeItem(PENDING_CHECKOUT_KEY);
          setPendingCheckoutPrompt(null);
          notificationService.notify(
            'Checkout Not Completed',
            'Your PayTrust payment was cancelled or did not complete. Premium access remains unchanged.',
            'system',
            '/premium'
          );
          navigate(isPaymentSuccessRoute ? '/premium' : cleanDest, { replace: true });
          return;
        }

        const hasExplicitGatewayConfirm =
          callbackFlag ||
          isPaymentSuccessRoute ||
          paymentParam === 'success' ||
          paytrustParam === 'success' ||
          statusParam === 'success' ||
          statusParam === 'completed' ||
          statusParam === 'paid' ||
          statusParam === 'succeeded' ||
          paidParam === 'true' ||
          searchParams.has('payment_id') ||
          searchParams.has('transaction_id');

        if (!hasExplicitGatewayConfirm && !checkoutTokenParam) return;

        let pendingObj: PendingCheckoutMetadata | null = null;
        try {
          const pendingRaw = localStorage.getItem(PENDING_CHECKOUT_KEY);
          if (pendingRaw) pendingObj = JSON.parse(pendingRaw);
        } catch {
          pendingObj = null;
        }

        const resolvedToken = checkoutTokenParam || pendingObj?.checkoutToken || '';

        // Always verify with backend checkout session first so unpaid returns never unlock premium
        if (resolvedToken) {
          const serverStatus = await checkServerCheckoutStatus(resolvedToken);
          if (cancelled) return;

          if (serverStatus?.status === 'paid') {
            applyConfirmedPayment({
              txRef: serverStatus.transactionId || resolvedToken,
              amount: serverStatus.amount ?? searchParams.get('amount') ?? pendingObj?.amount,
              planId: serverStatus.planId ?? searchParams.get('plan') ?? pendingObj?.planId,
              tier: serverStatus.tier ?? searchParams.get('tier') ?? pendingObj?.tier,
              expiresAt: serverStatus.expiresAt,
              activatedAt: serverStatus.activatedAt,
            });
            navigate(cleanDest, { replace: true });
            return;
          }

          if (serverStatus?.status === 'cancelled' || serverStatus?.status === 'failed') {
            localStorage.removeItem(PENDING_CHECKOUT_KEY);
            setPendingCheckoutPrompt(null);
            notificationService.notify(
              'Checkout Cancelled',
              'Your PayTrust payment was not completed.',
              'system',
              '/premium'
            );
            navigate(isPaymentSuccessRoute ? '/premium' : cleanDest, { replace: true });
            return;
          }

          // If PayTrust returned directly with payment_id/transaction_id even before webhook arrived, confirm on backend
          const directGatewayTxn = searchParams.get('payment_id') || searchParams.get('transaction_id');
          if (directGatewayTxn) {
            const confirmed = await verifyCheckoutWithReference(resolvedToken, directGatewayTxn);
            if (!cancelled && confirmed?.success && confirmed.status === 'paid') {
              applyConfirmedPayment({
                txRef: confirmed.transactionId || directGatewayTxn,
                amount: confirmed.amount,
                planId: confirmed.planId,
                tier: confirmed.tier,
                expiresAt: confirmed.expiresAt,
                activatedAt: confirmed.activatedAt,
              });
              navigate(cleanDest, { replace: true });
              return;
            }
          }

          if (pendingObj) {
            setPendingCheckoutPrompt(pendingObj);
          }
          navigate(cleanDest, { replace: true });
          return;
        }

        // Legacy URL confirmation fallback only when explicit transaction reference is supplied
        const legacyTxn = searchParams.get('payment_id') || searchParams.get('transaction_id');
        if (legacyTxn) {
          applyConfirmedPayment({
            txRef: legacyTxn,
            amount: searchParams.get('amount') ?? searchParams.get('total') ?? pendingObj?.amount,
            planId: searchParams.get('plan') ?? pendingObj?.planId,
            tier: searchParams.get('tier') ?? pendingObj?.tier,
            linkId: searchParams.get('link') || searchParams.get('pay_link') || searchParams.get('link_id'),
          });
        }
        navigate(cleanDest, { replace: true });
      } catch (err) {
        console.warn('Automatic payment confirmation error:', err);
      }
    };
    void run();
    return () => {
      cancelled = true;
    };
  }, [location.search, location.pathname, applyConfirmedPayment, navigate]);

  // Android APK Deep-Link (`sanctuary://payment-return?...`) & App-Resume Payment Verification
  useEffect(() => {
    const handleDeepLinkUrl = async (rawUrl: string) => {
      if (!rawUrl || !rawUrl.startsWith('sanctuary://')) return;
      try {
        const parsed = new URL(rawUrl.replace('sanctuary://', 'https://sanctuary.local/'));
        const status = (parsed.searchParams.get('status') || '').toLowerCase();
        const checkoutToken = parsed.searchParams.get('checkout_token') || '';
        const plan = parsed.searchParams.get('plan') || undefined;
        const amount = parsed.searchParams.get('amount') || undefined;
        const txnId = parsed.searchParams.get('transaction_id') || '';

        if (status === 'cancelled' || status === 'canceled' || status === 'failed') {
          localStorage.removeItem(PENDING_CHECKOUT_KEY);
          setPendingCheckoutPrompt(null);
          notificationService.notify(
            'Checkout Cancelled',
            'Your PayTrust payment was cancelled before completion.',
            'system',
            '/premium'
          );
          navigate('/premium');
          return;
        }

        if (checkoutToken) {
          const serverStatus = await checkServerCheckoutStatus(checkoutToken);
          if (serverStatus?.status === 'paid') {
            applyConfirmedPayment({
              txRef: serverStatus.transactionId || txnId || checkoutToken,
              amount: serverStatus.amount ?? amount,
              planId: serverStatus.planId ?? plan,
              tier: serverStatus.tier,
              expiresAt: serverStatus.expiresAt,
              activatedAt: serverStatus.activatedAt,
            });
            navigate('/home');
            return;
          }
          await verifyPendingCheckoutSession(checkoutToken, { showPendingPrompt: true });
          return;
        }
      } catch (e) {
        console.warn('Deep link parse error:', e);
      }
    };

    const unsubDeepLink = NativeAudioBridge.onDeepLink((url) => {
      void handleDeepLinkUrl(url);
    });

    const handleResumeCheck = () => {
      if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
      try {
        const raw = localStorage.getItem(PENDING_CHECKOUT_KEY);
        if (!raw) return;
        const pending = JSON.parse(raw) as PendingCheckoutMetadata;
        if (!pending?.checkoutToken) return;
        // Ignore stale checkouts older than 60 minutes
        if (Date.now() - pending.initiatedAt > 60 * 60 * 1000) {
          localStorage.removeItem(PENDING_CHECKOUT_KEY);
          setPendingCheckoutPrompt(null);
          return;
        }
        void verifyPendingCheckoutSession(pending.checkoutToken, { showPendingPrompt: true });
      } catch {}
    };

    const handleInitiated = (e: any) => {
      if (e?.detail?.checkoutToken) {
        setCheckoutFeedback(null);
        setPendingCheckoutPrompt(e.detail as PendingCheckoutMetadata);
      }
    };

    window.addEventListener('focus', handleResumeCheck);
    document.addEventListener('visibilitychange', handleResumeCheck);
    window.addEventListener('sanctuary_checkout_initiated', handleInitiated);

    return () => {
      unsubDeepLink();
      window.removeEventListener('focus', handleResumeCheck);
      document.removeEventListener('visibilitychange', handleResumeCheck);
      window.removeEventListener('sanctuary_checkout_initiated', handleInitiated);
    };
  }, [applyConfirmedPayment, navigate, verifyPendingCheckoutSession]);

  // Flush confirmed redirect payment to Firestore/local profile as soon as currentUser is ready
  useEffect(() => {
    if (!currentUser?.uid) return;
    try {
      const rawSync = localStorage.getItem('sanctuary_confirmed_payment_sync');
      if (!rawSync) return;
      const syncObj = JSON.parse(rawSync);
      const expMs = new Date(syncObj?.expiresAt).getTime();
      if (!syncObj || !Number.isFinite(expMs) || expMs <= Date.now()) {
        localStorage.removeItem('sanctuary_confirmed_payment_sync');
        return;
      }

      if (currentUser.uid.startsWith('local_')) {
        const key = `sanctuary_profile_${currentUser.uid}`;
        const existingRaw = localStorage.getItem(key);
        const existing = existingRaw ? JSON.parse(existingRaw) : {};
        existing.isPremium = true;
        existing.subscriptionExpired = false;
        existing.subscriptionTier = syncObj.tier;
        existing.paidAmount = syncObj.paidAmount;
        existing.premiumActivatedAt = syncObj.activatedAt;
        existing.premiumExpiresAt = syncObj.expiresAt;
        existing.paymentGateway = 'paytrust';
        localStorage.setItem(key, JSON.stringify(existing));
        localStorage.removeItem('sanctuary_confirmed_payment_sync');
      } else if (!currentUser.uid.startsWith('rest_') && !currentUser.uid.startsWith('guest_')) {
        updateDoc(doc(db, 'users', currentUser.uid), {
          isPremium: true,
          subscriptionExpired: false,
          subscriptionTier: syncObj.tier,
          paidAmount: syncObj.paidAmount,
          premiumActivatedAt: serverTimestamp(),
          premiumExpiresAt: syncObj.expiresAt,
          paymentGateway: 'paytrust',
          lastTransactionId: syncObj.transactionId,
        })
          .then(() => {
            localStorage.removeItem('sanctuary_confirmed_payment_sync');
          })
          .catch((err) => {
            console.warn('Confirmed payment Firestore sync retry pending:', err);
          });
      }
    } catch {
      // ignore sync parse error
    }
  }, [currentUser?.uid]);
  const [hasanat, setHasanat] = useState(0);
  const [rank, setRank] = useState('Seeker');
  const [versesRead, setVersesRead] = useState(0);
  const [duaCount, setDuaCount] = useState(0);
  const [streak, setStreak] = useState(0);
  const [selectedSurah, setSelectedSurah] = useState<Surah | null>(null);
  const [bookmarks, setBookmarks] = useState<Ayah[]>([]);
  const [initialResId, setInitialResId] = useState<any>(null);
  const [language, setLanguage] = useState(() => {
    return localStorage.getItem('app-language') || 'en';
  });
  const [isListening, setIsListening] = useState(false);
  const [showHabibiVoiceModal, setShowHabibiVoiceModal] = useState(false);
  const recognitionRef = useRef<any>(null);

  // Global Voice Command Executor
  const handleExecuteVoiceCommand = (command: ParsedVoiceCommand) => {
    if (command.type === 'NAVIGATE_QIBLA') {
      navigate('/qibla');
      notificationService.notify('🧭 Qibla Compass', 'Navigating to live Qibla direction.', 'system');
    } else if (command.type === 'NAVIGATE_TASBIH' || command.type === 'VOICE_TASBIH') {
      navigate('/resources', { state: { resId: 'tasbih', autoVoice: command.type === 'VOICE_TASBIH' } });
      setInitialResId('tasbih');
      notificationService.notify('📿 Electronic Tasbih', 'Opening Tasbih counter. Ready for dhikr.', 'system');
    } else if (command.type === 'NAVIGATE_SUPPLICATIONS') {
      navigate('/resources', { state: { resId: 'adhkar' } });
      setInitialResId('adhkar');
      notificationService.notify('🤲 Sacred Supplications', 'Opening daily duas and sacred adhkar.', 'system');
    } else if (command.type === 'EXIT_RAMADAN') {
      localStorage.setItem('force-ramadan-mode', 'false');
      localStorage.setItem('sanctuary_user_exited_ramadan', 'true');
      window.dispatchEvent(new CustomEvent('ramadan_mode_updated'));
      notificationService.notify('🌙 Exited Ramadan Mode', 'Standard dashboard has been restored.', 'system');
    } else if (command.type === 'NAVIGATE_QURAN') {
      navigate('/resources', { state: { resId: 'quran' } });
      setInitialResId('quran');
    } else if (command.type === 'NAVIGATE_PRAYER_TIMES') {
      navigate('/resources', { state: { resId: 'prayer_times' } });
      setInitialResId('prayer_times');
    } else if (command.type === 'NAVIGATE_COMPANION') {
      navigate('/companion');
    } else if (command.type === 'NAVIGATE_MARKET') {
      navigate('/market');
    } else if (command.type === 'NAVIGATE_NAMES_OF_ALLAH') {
      navigate('/resources', { state: { resId: 'names' } });
      setInitialResId('names');
    } else if (command.type === 'SEARCH') {
      setSearchQuery(command.query || '');
      setShowUniversalSearch(true);
    }
  };

  // Keyboard shortcut listener for Habibi Voice Assistant (Alt+V or Ctrl+Shift+V)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.altKey && (e.key === 'v' || e.key === 'V')) || (e.ctrlKey && e.shiftKey && (e.key === 'v' || e.key === 'V'))) {
        e.preventDefault();
        setShowHabibiVoiceModal(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const toggleListening = () => {
    setShowHabibiVoiceModal(true);
  };

  // Prayer Scheduler State
  const [prayerTimes, setPrayerTimes] = useState<Record<string, string>>({});
  const [fastingProgress, setFastingProgress] = useState<FastingProgress>(() => calculateFastingProgress(prayerTimes));

  // Live ticking updater for Fasting Progress + Ramadan background alarm sync
  useEffect(() => {
    const updateFasting = () => {
      setFastingProgress(calculateFastingProgress(prayerTimes));
    };
    updateFasting();
    if (Object.keys(prayerTimes).length > 0) {
      void notificationService.scheduleRamadanNotifications(prayerTimes, ramadanStatus.isRamadanActive);
    }
    const interval = setInterval(updateFasting, 3000);
    return () => clearInterval(interval);
  }, [prayerTimes, ramadanStatus.isRamadanActive]);

  const lastPlayedRef = useRef<string | null>(null);
  const audioUnlockedRef = useRef<boolean>(false);

  // Audio Unlocking helper for browser autoplay restrictions
  useEffect(() => {
    const unlockAudio = () => {
      if (audioUnlockedRef.current) return;
      try {
        const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
        if (AudioContextClass) {
          const ctx = new AudioContextClass();
          if (ctx.state === 'suspended') {
            ctx.resume();
          }
        }
        // Play silent 0.1s audio to completely satisfy browser autoplay policy
        const silentAudio = new Audio('data:audio/wav;base64,UklGRigAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQQAAAAAAAAD');
        silentAudio.play().then(() => {
          audioUnlockedRef.current = true;
          console.log("Audio Context unlocked for Adhan notifications.");
          window.removeEventListener('click', unlockAudio);
          window.removeEventListener('touchstart', unlockAudio);
        }).catch(e => {
          console.warn("Silent play failed, waiting for direct gesture...", e);
        });
      } catch (err) {
        console.warn("Audio unlock failed", err);
      }
    };

    window.addEventListener('click', unlockAudio, { passive: true });
    window.addEventListener('touchstart', unlockAudio, { passive: true });

    return () => {
      window.removeEventListener('click', unlockAudio);
      window.removeEventListener('touchstart', unlockAudio);
    };
  }, []);

  useEffect(() => {
    const scheduleAll = (timings: Record<string, string>) => {
      setPrayerTimes(timings);
      const currentRamadan = getRamadanStatus();
      notificationService.schedulePrayerNotifications(timings);
      notificationService.scheduleDailyAdhkarAndDuaReminders();
      notificationService.scheduleTahajjudNotifications(timings);
      notificationService.scheduleWhiteDaysNotifications();
      void notificationService.scheduleRamadanNotifications(timings, currentRamadan.isRamadanActive);
      void notificationService.triggerRamadanWelcomeIfDue(currentRamadan);
    };

    const fetchTimings = async () => {
      try {
        const mode = localStorage.getItem('prayer-location-mode') || 'auto';
        let endpoint = '';
        const lat = Number(localStorage.getItem('prayer-lat') || '51.5074');
        const lng = Number(localStorage.getItem('prayer-lng') || '-0.1278');
        
        if (mode === 'auto') {
          endpoint = `/api/proxy/aladhan/timings?latitude=${lat}&longitude=${lng}&method=2`;
        } else {
          const city = localStorage.getItem('prayer-city') || 'London';
          const country = localStorage.getItem('prayer-country') || 'UK';
          endpoint = `/api/proxy/aladhan/timingsByCity?city=${encodeURIComponent(city)}&country=${encodeURIComponent(country)}&method=2`;
        }

        const res = await fetch(endpoint);
        const data = await res.json();
        if (data.data && data.data.timings) {
          scheduleAll(data.data.timings);
          return;
        }
      } catch (e) {
        console.warn("Global prayer sync failed, falling back to local calculation:", e);
      }

      // Offline / fallback Adhan computation so notifications never silently drop
      try {
        const lat = Number(localStorage.getItem('prayer-lat') || '51.5074');
        const lng = Number(localStorage.getItem('prayer-lng') || '-0.1278');
        const methodId = localStorage.getItem('prayer-method') || 'MuslimWorldLeague';
        const localData = computeLocalPrayerTimes(lat, lng, methodId);
        const fmt = (d: Date) => `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
        scheduleAll({
          Fajr: fmt(localData.fajr),
          Sunrise: fmt(localData.sunrise),
          Dhuhr: fmt(localData.dhuhr),
          Asr: fmt(localData.asr),
          Maghrib: fmt(localData.maghrib),
          Isha: fmt(localData.isha)
        });
      } catch {}
    };

    fetchTimings();
    if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
      void notificationService.ensurePushSubscription(currentUser?.uid);
    }

    const handleUpdate = () => {
      fetchTimings();
    };
    window.addEventListener('prayer_times_updated', handleUpdate);

    const interval = setInterval(fetchTimings, 60 * 60 * 1000); // Refetch hourly
    return () => {
      clearInterval(interval);
      window.removeEventListener('prayer_times_updated', handleUpdate);
    };
  }, [currentUser?.uid]);

  useEffect(() => {
    const lastNextNotifiedRef = { key: '' };

    const checkPrayerTimes = () => {
      const now = new Date();
      const currentTotalMinutes = now.getHours() * 60 + now.getMinutes();
      const prayersToCheck = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];
      const savedReminders = localStorage.getItem('prayer-reminders');
      const settings = savedReminders ? JSON.parse(savedReminders) : { 
        Global: true, Fajr: true, Dhuhr: true, Asr: true, Maghrib: true, Isha: true 
      };

      if (settings.Global === false) return;

      for (const prayer of prayersToCheck) {
        if (settings[prayer] === false) continue;
        const rawTime = prayerTimes[prayer];
        const match = rawTime ? String(rawTime).match(/(\d{1,2}):(\d{2})/) : null;
        if (!match) continue;
        const pH = Number(match[1]);
        const pM = Number(match[2]);
        const prayerMinutes = pH * 60 + pM;
        const cleanTime = `${String(pH).padStart(2, '0')}:${String(pM).padStart(2, '0')}`;

        // Trigger exact Adhan time (3-minute catch-up window resists background tab timer throttling)
        const athanDayKey = `${prayer}-${now.toDateString()}`;
        if (
          currentTotalMinutes >= prayerMinutes &&
          currentTotalMinutes <= prayerMinutes + 3 &&
          lastPlayedRef.current !== `${prayer}-${cleanTime}` &&
          !localStorage.getItem(`sanctuary_athan_fired_${athanDayKey}`)
        ) {
          lastPlayedRef.current = `${prayer}-${cleanTime}`;
          localStorage.setItem(`sanctuary_athan_fired_${athanDayKey}`, '1');
          triggerAdhan(prayer, cleanTime);
          break;
        }

        // Trigger 15-minute upcoming Next Prayer alert (resilient 5-minute window for throttled background tabs)
        const minsUntil = prayerMinutes - currentTotalMinutes;
        if (minsUntil <= 15 && minsUntil >= 10) {
          const nextKey = `${prayer}-${now.toDateString()}`;
          if (lastNextNotifiedRef.key !== nextKey && !localStorage.getItem(`sanctuary_next_15_${nextKey}`)) {
            lastNextNotifiedRef.key = nextKey;
            localStorage.setItem(`sanctuary_next_15_${nextKey}`, '1');
            notificationService.notify(
              `⏳ Next Prayer: ${prayer} in ${minsUntil} min (${cleanTime})`,
              `Prepare Wudu & serenity. ${prayer} enters at ${cleanTime}.`,
              'prayers',
              '/#/prayers'
            );
          }
        }
      }
    };

    const triggerAdhan = (prayer: string, cleanTime?: string) => {
      const preferredId = localStorage.getItem('preferred-adhan-id') || 'makkah';

      notificationService.notify(
        `🕌 Time for ${prayer} (${cleanTime || prayerTimes[prayer] || ''})`,
        `The call to prayer for ${prayer} has begun. Come to prayer, come to success.`,
        'prayer',
        '/#/prayers'
      );

      // Open rich interactive Adhan modal
      setActiveAdhanAlert({
        prayerName: prayer,
        prayerTime: cleanTime || prayerTimes[prayer] || '',
        preferredAdhanId: preferredId
      });
    };

    const handleTestAdhan = (e: any) => {
      const detail = e.detail || {};
      setActiveAdhanAlert({
        prayerName: detail.prayerName || 'Dhuhr',
        prayerTime: detail.prayerTime || '13:05',
        preferredAdhanId: detail.adhanId || localStorage.getItem('preferred-adhan-id') || 'makkah'
      });
    };

    window.addEventListener('trigger_test_adhan', handleTestAdhan);

    // Deep link and service worker message listener for closed-app notification clicks
    const checkUrlDeepLinks = () => {
      try {
        const searchParams = new URLSearchParams(window.location.search);
        const athanParam = searchParams.get('athan');
        const timeParam = searchParams.get('time');
        const claimedPrayer = searchParams.get('claimed_prayer');
        const hash = window.location.hash;

        if (athanParam || hash === '#adhan') {
          const prayer = athanParam || 'Adhan';
          const preferredId = localStorage.getItem('preferred-adhan-id') || 'makkah';
          setActiveAdhanAlert({
            prayerName: prayer,
            prayerTime: timeParam || prayerTimes[prayer] || '',
            preferredAdhanId: preferredId
          });
          window.history.replaceState({}, document.title, window.location.pathname);
        }

        if (claimedPrayer) {
          addHasanat(5);
          notificationService.notify('Prayer Claimed', `Masha'Allah! You earned +50 Hasanat for completing ${claimedPrayer} prayer on time.`, 'system');
          window.history.replaceState({}, document.title, window.location.pathname);
        }
      } catch (e) {
        console.warn("Deep link parse error:", e);
      }
    };

    checkUrlDeepLinks();

    // Listen for Service Worker postMessage when app is active/woken
    const handleSwMessage = (event: MessageEvent) => {
      if (event.data?.type === 'ATHAN_NOTIFICATION_CLICKED') {
        const { prayerName, action, targetPath, data } = event.data;
        const preferredId = localStorage.getItem('preferred-adhan-id') || 'makkah';
        
        if (action === 'open_qibla') {
          navigate('/qibla');
        } else if (action === 'mark_prayed') {
          addHasanat(5);
          notificationService.notify('Prayer Claimed', `Masha'Allah! You earned +50 Hasanat for completing ${prayerName} prayer.`, 'system', '/prayers');
        } else if (action === 'listen_athan' || (targetPath && String(targetPath).includes('athan=')) || (targetPath && String(targetPath).includes('#adhan'))) {
          setActiveAdhanAlert({
            prayerName: prayerName || 'Prayer',
            prayerTime: prayerTimes[prayerName] || '',
            preferredAdhanId: preferredId
          });
          navigate('/prayers');
        } else {
          navigateToNotificationTarget(navigate, {
            ...(data || {}),
            actionUrl: targetPath || data?.actionUrl,
            prayerName,
          });
        }
      }
    };

    const handleNotificationClickEvent = (e: Event) => {
      const detail = (e as CustomEvent)?.detail;
      if (!detail) return;
      navigateToNotificationTarget(navigate, detail);
    };

    const handleClaimPrayerEvent = (e: Event) => {
      const prayerName = (e as CustomEvent)?.detail?.prayerName || 'Prayer';
      addHasanat(5);
      notificationService.notify('Prayer Claimed', `Masha'Allah! You earned +50 Hasanat for completing ${prayerName} prayer on time.`, 'system', '/prayers');
    };

    window.addEventListener('sanctuary_notification_click', handleNotificationClickEvent);
    window.addEventListener('sanctuary_claim_prayer', handleClaimPrayerEvent);

    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.addEventListener('message', handleSwMessage);
    }

    const handleWakeCatchup = () => {
      if (document.visibilityState === 'visible') {
        checkPrayerTimes();
        void notificationService.checkMissedOrDueNotifications();
      }
    };

    document.addEventListener('visibilitychange', handleWakeCatchup);
    window.addEventListener('focus', handleWakeCatchup);
    window.addEventListener('online', handleWakeCatchup);

    checkPrayerTimes();
    const interval = setInterval(checkPrayerTimes, 30000); // Check every 30s
    return () => {
      clearInterval(interval);
      document.removeEventListener('visibilitychange', handleWakeCatchup);
      window.removeEventListener('focus', handleWakeCatchup);
      window.removeEventListener('online', handleWakeCatchup);
      window.removeEventListener('trigger_test_adhan', handleTestAdhan);
      window.removeEventListener('sanctuary_notification_click', handleNotificationClickEvent);
      window.removeEventListener('sanctuary_claim_prayer', handleClaimPrayerEvent);
      if ('serviceWorker' in navigator) {
        navigator.serviceWorker.removeEventListener('message', handleSwMessage);
      }
    };
  }, [prayerTimes, navigate]);

  useEffect(() => {
    localStorage.setItem('app-language', language);
  }, [language]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setIsSidebarOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    // 8-second Splash Screen immersion experience with safety fallback
    const timer = setTimeout(() => {
      setShowSplash(false);
    }, 8400);

    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    // 5 mins visible, 30 mins hidden cycle
    let timeoutId: any;
    
    const startCycle = (visible: boolean) => {
      setShowTrial(visible);
      const duration = visible ? 5 * 60 * 1000 : 30 * 60 * 1000;
      timeoutId = setTimeout(() => {
        startCycle(!visible);
      }, duration);
    };

    startCycle(true); 

    return () => {
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, []);

  useEffect(() => {
    if (!currentUser || currentUser.uid.startsWith('local_')) return;

    // Leaderboard listener to find top user (Habibi Crown)
    const q = query(
      collection(db, 'users'),
      orderBy('hasanat', 'desc'),
      where('hasanat', '>', 0)
    );
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      if (!snapshot.empty) {
        const topUser = snapshot.docs[0];
        setTopUserId(topUser.id);

        // Habibi King Reward: If I am the top user, grant premium!
        if (currentUser && topUser.id === currentUser.uid) {
          const userRef = doc(db, 'users', currentUser.uid);
          const topUserData = topUser.data();
          
          // Only update if not already handled to avoid infinite loops
          if (!topUserData.isPremium || !topUserData.isHabibiKing) {
            updateDoc(userRef, { 
              isPremium: true,
              isHabibiKing: true,
              habibiKingAwardedAt: serverTimestamp()
            }).then(() => {
              if (!isPremium) {
                setIsPremium(true);
                notificationService.notify(
                  'Sacred Ascension',
                  'You have been crowned the Habibi King! Premium Sanctuary access is yours.',
                  'system',
                  '/leaderboard'
                );
              }
            }).catch(e => console.error("Failed to award Habibi King status", e));
          }
        }
      }
    }, (e) => {
      handleFirestoreError(e, OperationType.GET, 'users');
    });

    return () => unsubscribe();
  }, [currentUser]);

  const lastSeenDirectAlertRef = useRef<string | null>(null);

  // Real-time Current User Profile Sync (Updates immediately when Admin modifies user)
  useEffect(() => {
    if (!currentUser || !currentUser.uid) return;

    let unsubFirestore: (() => void) | null = null;

    if (!currentUser.uid.startsWith('local_')) {
      const userRef = doc(db, 'users', currentUser.uid);
      unsubFirestore = onSnapshot(userRef, (snap) => {
        if (snap.exists()) {
          const data = snap.data();
          if (data.hasanat !== undefined) setHasanat(Number(data.hasanat) || 0);
          if (data.streak !== undefined) setStreak(Number(data.streak) || 0);
          if (data.versesRead !== undefined) setVersesRead(Number(data.versesRead) || 0);
          if (data.duaCount !== undefined) setDuaCount(Number(data.duaCount) || 0);
          if (data.isPremium !== undefined || data.premiumExpiresAt || data.premiumActivatedAt) {
            let pendingSync: any = null;
            try {
              const rawSync = localStorage.getItem('sanctuary_confirmed_payment_sync');
              if (rawSync) {
                const parsed = JSON.parse(rawSync);
                if (parsed?.expiresAt && new Date(parsed.expiresAt).getTime() > Date.now()) {
                  pendingSync = parsed;
                }
              }
            } catch {}

            if (pendingSync) {
              setIsPremium(true);
              setSubscriptionTier(pendingSync.tier);
              setPremiumExpiresAt(new Date(pendingSync.expiresAt));
              setPremiumActivatedAt(pendingSync.activatedAt ? new Date(pendingSync.activatedAt) : new Date());
            } else {
              const snapStatus = trialService.getStatus({ ...currentUser, ...data, uid: currentUser.uid });
              if (data.isPremium && !snapStatus.isPremium) {
                trialService.clearExpiredLocalPremium(currentUser.uid);
                updateDoc(userRef, { isPremium: false, subscriptionTier: 'free', subscriptionExpired: true }).catch((err) => {
                  console.warn('Firestore snapshot auto-expire warning:', err);
                });
                setIsPremium(false);
                setSubscriptionTier('free');
                setPremiumExpiresAt(null);
                setPremiumActivatedAt(null);
              } else {
                setIsPremium(snapStatus.isPremium);
                setSubscriptionTier(snapStatus.isPremium ? (data.subscriptionTier || snapStatus.tier || 'standard_monthly') : 'free');
                if (snapStatus.isPremium && data.premiumExpiresAt) setPremiumExpiresAt(new Date(data.premiumExpiresAt));
                else if (!snapStatus.isPremium) setPremiumExpiresAt(null);
                if (snapStatus.isPremium && data.premiumActivatedAt) {
                  setPremiumActivatedAt(data.premiumActivatedAt.toDate ? data.premiumActivatedAt.toDate() : new Date(data.premiumActivatedAt));
                } else if (!snapStatus.isPremium) {
                  setPremiumActivatedAt(null);
                }
              }
            }
          }
          if (data.rank) setRank(data.rank);

          if (data.directAlert && data.directAlert !== lastSeenDirectAlertRef.current) {
            lastSeenDirectAlertRef.current = data.directAlert;
            notificationService.notify(
              'Message from Sanctuary Admin',
              data.directAlert,
              'system',
              '/home'
            );
          }
        }
      }, (e) => {
        console.warn("User live sync stream warning:", e);
      });
    }

    // Local window event listener for instantaneous UI reactivity
    const handleLocalUserUpdate = (e: any) => {
      const { uid, hasanat: newH, streak: newS, versesRead: newV, duaCount: newD, isPremium: newP, rank: newR, subscriptionTier: newTier, premiumExpiresAt: newExp, premiumActivatedAt: newAct } = e.detail || {};
      if (uid === currentUser.uid || !uid) {
        if (newH !== undefined) setHasanat(newH);
        if (newS !== undefined) setStreak(newS);
        if (newV !== undefined) setVersesRead(newV);
        if (newD !== undefined) setDuaCount(newD);
        if (newP !== undefined) {
          const validPremium = newP
            ? trialService.getStatus({
                ...currentUser,
                isPremium: newP,
                subscriptionTier: newTier || subscriptionTier,
                premiumExpiresAt: newExp || premiumExpiresAt,
                premiumActivatedAt: newAct || premiumActivatedAt
              }).isPremium
            : false;
          setIsPremium(validPremium);
          if (validPremium) setShowTrial(true);
        }
        if (newR !== undefined) setRank(newR);
        if (newTier) setSubscriptionTier(newTier);
        if (newExp) setPremiumExpiresAt(new Date(newExp));
        if (newAct) setPremiumActivatedAt(new Date(newAct));
      }
    };

    const handleDirectAlertEvent = (e: any) => {
      const { uid, message } = e.detail || {};
      if (uid === currentUser.uid && message) {
        notificationService.notify(
          'Message from Sanctuary Admin',
          message,
          'system',
          '/home'
        );
      }
    };

    window.addEventListener('sanctuary_user_updated', handleLocalUserUpdate);
    window.addEventListener('sanctuary_direct_alert', handleDirectAlertEvent);

    return () => {
      if (unsubFirestore) unsubFirestore();
      window.removeEventListener('sanctuary_user_updated', handleLocalUserUpdate);
      window.removeEventListener('sanctuary_direct_alert', handleDirectAlertEvent);
    };
  }, [currentUser]);

  // Note: Announcement notifications are handled solely by notificationService.initAnnouncementWatcher()
  // so every broadcast includes its exact deep-link target without duplicate alerts.

  // Daily login reward: Triggered strictly once per calendar day on entering the app
  useEffect(() => {
    if (!currentUser) return;
    const todayStr = new Date().toDateString();
    const lastDailyLoginKey = `last_daily_login_bonus_${currentUser.uid}`;
    const lastBonusDate = localStorage.getItem(lastDailyLoginKey);

    if (lastBonusDate !== todayStr) {
      localStorage.setItem(lastDailyLoginKey, todayStr);
      addHasanat(3);
      setTimeout(() => {
        notificationService.notify(
          'Daily Sanctuary Barakah 🌿',
          'Assalamu Alaikum! +25 Daily Login Hasanat awarded for returning to your Sanctuary.',
          'system'
        );
      }, 1500);
    }
  }, [currentUser]);

  // App State - Default to Aloha Oceanic Gold theme
  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem('app-theme') || 'aloha';
    if (saved === 'blue' || saved === 'light') return 'sapphire';
    if (saved === 'green' || saved === 'light-green') return 'emerald';
    return saved;
  });

  const [appFontSize, setAppFontSize] = useState<'compact' | 'standard' | 'comfort' | 'grand'>(() => {
    return ThemeService.getActiveFontSize();
  });

  useEffect(() => {
    const customConfig = theme === 'custom' ? ThemeService.getActiveCustomThemeData() : undefined;
    ThemeService.applyTheme(theme, customConfig);
    ThemeService.applyFontStyle(ThemeService.getActiveFontStyle());
    ThemeService.applyFontSize(ThemeService.getActiveFontSize());
    ThemeService.applyArabicFont(ThemeService.getActiveArabicFont());
  }, [theme]);

  useEffect(() => {
    const handleFontSizeEvent = (e: any) => {
      if (e.detail?.fontSize) setAppFontSize(e.detail.fontSize);
    };
    window.addEventListener('font_size_changed', handleFontSizeEvent);
    return () => window.removeEventListener('font_size_changed', handleFontSizeEvent);
  }, []);

  // Derived for components that still expect boolean
  const darkMode = true;
  const setDarkMode = (isDark: boolean) => setTheme(isDark ? 'dark' : 'emerald');

  const parseTimestampMs = (ts: any): number => {
    if (!ts) return 0;
    if (typeof ts?.toMillis === 'function') return ts.toMillis();
    if (typeof ts?.toDate === 'function') return ts.toDate().getTime();
    if (typeof ts?.seconds === 'number') return ts.seconds * 1000;
    if (typeof ts === 'number') return ts;
    const parsed = Date.parse(String(ts));
    return Number.isNaN(parsed) ? 0 : parsed;
  };

  const lastInteractionRef = useRef<Record<string, any>>({});

  // Global Chat Listener for Notifications
  useEffect(() => {
    if (!currentUser || currentUser.uid.startsWith('local_')) return;

    let isInitialChatLoad = true;
    lastInteractionRef.current = {};

    const q = query(
      collection(db, 'rooms'),
      or(
        where('type', '==', 'group'),
        where('participants', 'array-contains', currentUser.uid)
      )
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      if (isInitialChatLoad) {
        // Just capture initial states
        snapshot.docs.forEach(doc => {
          const data = doc.data();
          const tsMs = parseTimestampMs(data.updatedAt || data.timestamp);
          if (tsMs > 0) {
            lastInteractionRef.current[doc.id] = tsMs;
          }
        });
        isInitialChatLoad = false;
        return;
      }

      snapshot.docChanges().forEach((change) => {
        const communityNotifs = localStorage.getItem('community-notifs') !== 'false';
        if (!communityNotifs) return;

        if (change.type === 'modified') {
          const room = { id: change.doc.id, ...change.doc.data() } as any;
          const lastTime = lastInteractionRef.current[room.id] || 0;
          const newTime = parseTimestampMs(room.updatedAt || room.timestamp);

          // If message is newer AND not from me
          if (newTime > lastTime && room.lastSenderId !== currentUser.uid) {
            const getRoomNotifName = (r: any) => {
              if (r.type === 'group') return r.name;
              if (r.participantNames && currentUser) {
                const otherId = r.participants?.find((uid: string) => uid !== currentUser.uid);
                if (otherId && r.participantNames[otherId]) {
                  return r.participantNames[otherId];
                }
              }
              return r.name || r.title || 'Sanctuary Chat';
            };

            notificationService.notify(
              getRoomNotifName(room),
              room.lastMessage || 'New message received',
              'community',
              '/chat'
            );
          }
          if (newTime > 0) {
            lastInteractionRef.current[room.id] = newTime;
          }
        } else if (change.type === 'added') {
          const data = change.doc.data() as any;
          const tsMs = parseTimestampMs(data.updatedAt || data.timestamp);
          if (tsMs > 0) {
            lastInteractionRef.current[change.doc.id] = tsMs;
          }
        }
      });
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'rooms');
    });

    return () => unsubscribe();
  }, [currentUser]);

  // Friend Request Listener for Notifications (avoids composite index requirement)
  useEffect(() => {
    if (!currentUser || currentUser.uid.startsWith('local_')) return;

    let isFirstReqSnap = true;
    const seenReqIds = new Set<string>();

    const q = query(
      collection(db, 'friend_requests'),
      where('toId', '==', currentUser.uid),
      where('status', '==', 'pending')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const communityNotifs = localStorage.getItem('community-notifs') !== 'false';

      if (isFirstReqSnap) {
        snapshot.docs.forEach((d) => seenReqIds.add(d.id));
        isFirstReqSnap = false;
        return;
      }

      snapshot.docChanges().forEach((change) => {
        if (change.type === 'added') {
          if (seenReqIds.has(change.doc.id)) return;
          seenReqIds.add(change.doc.id);
          if (communityNotifs) {
            const req = change.doc.data();
            notificationService.notify(
              'New Friendly Request',
              `${req.fromName || 'A Sanctuary member'} wants to connect with you in the Ummah Hub.`,
              'community',
              '/profile'
            );
          }
        }
      });
    }, (error) => {
      console.warn("Friend request notification listener failed", error);
    });

    return () => unsubscribe();
  }, [currentUser]);

  // Friend Request Accepted Listener for Notifications (avoids composite index requirement)
  useEffect(() => {
    if (!currentUser || currentUser.uid.startsWith('local_')) return;

    let isFirstAcceptedSnap = true;
    const seenAcceptedIds = new Set<string>();

    const q = query(
      collection(db, 'friend_requests'),
      where('fromId', '==', currentUser.uid),
      where('status', '==', 'accepted')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const communityNotifs = localStorage.getItem('community-notifs') !== 'false';

      if (isFirstAcceptedSnap) {
        snapshot.docs.forEach((d) => seenAcceptedIds.add(d.id));
        isFirstAcceptedSnap = false;
        return;
      }

      snapshot.docChanges().forEach((change) => {
        if (change.type === 'added' || change.type === 'modified') {
          if (seenAcceptedIds.has(change.doc.id)) return;
          seenAcceptedIds.add(change.doc.id);
          if (communityNotifs) {
            const req = change.doc.data();
            notificationService.notify(
              'Ummah Connection Established',
              `${req.toName || 'Your brother/sister'} accepted your request! You are now connected in Habibi Chat.`,
              'community',
              '/chat'
            );
          }
        }
      });
    }, (error) => {
      console.warn("Accepted request notification listener failed", error);
    });

    return () => unsubscribe();
  }, [currentUser]);

  // Bookmarks Listener
  useEffect(() => {
    if (!currentUser || currentUser.uid.startsWith('local_')) {
      if (!currentUser || currentUser.uid.startsWith('local_')) {
        setBookmarks([]);
      }
      return;
    }

    const q = query(
      collection(db, 'users', currentUser.uid, 'ayahBookmarks'),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const bks: Ayah[] = snapshot.docs.map(doc => ({
        ...doc.data(),
        number: Number(doc.id) // Ayah number is the doc ID
      } as any));
      setBookmarks(bks);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, `users/${currentUser.uid}/ayahBookmarks`);
    });

    return () => unsubscribe();
  }, [currentUser]);

  
  useEffect(() => {
    const handleGlobalKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setShowUniversalSearch(prev => !prev);
      }
    };
    window.addEventListener("keydown", handleGlobalKey);
    return () => window.removeEventListener("keydown", handleGlobalKey);
  }, []);

  const [pointPopups, setPointPopups] = useState<{id: number, amount: number}[]>([]);
  const popupId = useRef(0);

  const addHasanat = (amount: number) => {
    setHasanat(prev => prev + amount);

    if (currentUser) {
      if (currentUser.uid.startsWith('local_')) {
        const key = `sanctuary_profile_${currentUser.uid}`;
        const existingRaw = localStorage.getItem(key);
        if (existingRaw) {
          const existing = JSON.parse(existingRaw);
          existing.hasanat = (existing.hasanat || 0) + amount;
          localStorage.setItem(key, JSON.stringify(existing));
        }
      } else {
        const userRef = doc(db, 'users', currentUser.uid);
        updateDoc(userRef, { 
          hasanat: increment(amount)
        }).catch(e => {
          console.warn("Firestore hasanat integration offline. Storing in cache...", e);
          const cacheKey = `sanctuary_cache_profile_${currentUser.uid}`;
          const existingRaw = localStorage.getItem(cacheKey);
          const existing = existingRaw ? JSON.parse(existingRaw) : {};
          existing.hasanat = (existing.hasanat || 0) + amount;
          localStorage.setItem(cacheKey, JSON.stringify(existing));
        });
      }
    }

    const id = popupId.current++;
    setPointPopups(prev => [...prev, { id, amount }]);
    setTimeout(() => {
      setPointPopups(prev => prev.filter(p => p.id !== id));
    }, 2000);
  };

  const incrementDua = () => {
    setDuaCount(prev => prev + 1);
    addHasanat(2);
  };

  const updateStreak = () => {
    setStreak(prev => prev + 1);
    addHasanat(1);
    if (currentUser) {
      if (currentUser.uid.startsWith('local_')) {
        const key = `sanctuary_profile_${currentUser.uid}`;
        const existingRaw = localStorage.getItem(key);
        if (existingRaw) {
          const existing = JSON.parse(existingRaw);
          existing.streak = (existing.streak || 0) + 1;
          localStorage.setItem(key, JSON.stringify(existing));
        }
      } else {
        updateDoc(doc(db, 'users', currentUser.uid), {
          streak: increment(1)
        }).catch(e => {
          console.warn("Firestore streak update offline, storing in cache...", e);
          const cacheKey = `sanctuary_cache_profile_${currentUser.uid}`;
          const existingRaw = localStorage.getItem(cacheKey);
          const existing = existingRaw ? JSON.parse(existingRaw) : {};
          existing.streak = (existing.streak || 0) + 1;
          localStorage.setItem(cacheKey, JSON.stringify(existing));
        });
      }
    }
  };

  const incrementVerse = () => {
    setVersesRead(prev => prev + 1);
    addHasanat(10);
  };

  const level = Math.floor(hasanat / 500) + 1;
  const levelProgress = ((hasanat % 500) / 500) * 100;
  const prevLevel = useRef(level);

  useEffect(() => {
    if (level > prevLevel.current) {
      notificationService.notify(
        'Spiritual Ascension',
        `SubhanAllah! You have ascended to Level ${level}. Your aura glows brighter!`,
        'system',
        '/profile'
      );
      prevLevel.current = level;
    }
  }, [level]);

  useEffect(() => {
    // Update rank based on level
    if (level > 20) setRank('Legacy of Light');
    else if (level > 15) setRank('Gnostic');
    else if (level > 10) setRank('Devotee');
    else if (level > 5) setRank('Vanguard');
    else setRank('Seeker');
  }, [level]);

  // Persistent Auth Lifecycle — never trigger unsolicited sign-outs or profile resets

  useEffect(() => {
    let unsubscribe: (() => void) | null = null;
    let isCancelled = false;

    const initializeAuth = async () => {
      setAuthLoading(true);

      // 1. Confirm auth persistence layer readiness immediately (SQL/local auth)
      authStatePersistence.markAsProcessed();

      if (isCancelled) return;

      // 2. Intercept with secure custom REST Cloud Sync Account (SQL / PostgreSQL backend)
      if (restDbClient.isLoggedIn()) {
        const u = restDbClient.getUser();
        if (u) {
          const simulatedUser = {
            uid: u.uid,
            email: u.email,
            displayName: u.displayName,
            photoURL: u.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${u.uid}`
          };
          setCurrentUser(simulatedUser);
          setAuthLoading(false);
          setHasanat(u.hasanat || 0);
          setStreak(u.streak || 0);
          if (typeof u.versesRead === 'number') setVersesRead(u.versesRead);
          if (typeof u.duaCount === 'number') setDuaCount(u.duaCount);
          if (Array.isArray(u.bookmarks)) setBookmarks(u.bookmarks);
          if (u.isPremium) {
            setIsPremium(true);
            if (u.subscriptionTier) setSubscriptionTier(u.subscriptionTier);
            if (u.premiumExpiresAt) setPremiumExpiresAt(new Date(u.premiumExpiresAt));
          }
          setNeedsOnboarding(false);

          // Fetch fresh copy from server SQL database in the background
          restDbClient.getProfile().then(latestUser => {
            if (isCancelled) return;
            setHasanat(latestUser.hasanat || 0);
            setStreak(latestUser.streak || 0);
            if (typeof latestUser.versesRead === 'number') setVersesRead(latestUser.versesRead);
            if (typeof latestUser.duaCount === 'number') setDuaCount(latestUser.duaCount);
            if (Array.isArray(latestUser.bookmarks)) {
              setBookmarks(latestUser.bookmarks);
            }
            if (latestUser.isPremium) {
              setIsPremium(true);
              if (latestUser.subscriptionTier) setSubscriptionTier(latestUser.subscriptionTier);
              if (latestUser.premiumExpiresAt) setPremiumExpiresAt(new Date(latestUser.premiumExpiresAt));
            }
            const refreshedUser = {
              uid: latestUser.uid,
              email: latestUser.email,
              displayName: latestUser.displayName,
              photoURL: latestUser.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${latestUser.uid}`,
              isRest: true
            };
            setCurrentUser(refreshedUser);
            localStorage.setItem('sanctuary_local_user', JSON.stringify(refreshedUser));
          }).catch(e => {
            console.warn("Initial REST profile fetch failed, using local cached profile details", e);
          });
          return;
        }
      }

      // Generate simulated user if local session is active
      const checkLocalSession = () => {
        try {
          const rawLocal = localStorage.getItem('sanctuary_local_user');
          if (rawLocal) {
            const parsed = JSON.parse(rawLocal);
            if (parsed && parsed.uid) {
              return {
                uid: parsed.uid,
                email: parsed.email || null,
                displayName: parsed.displayName || 'Spiritual Pilgrim',
                photoURL: parsed.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${parsed.uid}`,
                isAnonymous: parsed.isAnonymous ?? true,
                emailVerified: false,
                providerData: []
              };
            }
          }
        } catch (_) {}

        const isLocal = localStorage.getItem('local-session-active') === 'true';
        const savedEmail = localStorage.getItem('saved-auth-email');
        if (isLocal && savedEmail) {
          const uid = 'local_' + btoa(savedEmail).replace(/[^a-zA-Z0-9]/g, '').substring(0, 12);
          return {
            uid,
            email: savedEmail,
            displayName: savedEmail.split('@')[0],
            photoURL: `https://api.dicebear.com/7.x/avataaars/svg?seed=${uid}`,
            isAnonymous: true,
            emailVerified: false,
            providerData: []
          };
        }
        return null;
      };

      const localUser = checkLocalSession();

      // If we have a local session, force-resolve auth screen early if needed (only if redirect is already fully processed)
      if (localUser && authStatePersistence.isRedirectProcessed()) {
        setAuthLoading(false);
      }

      // 3. Register Sanctuary Auth state observer
      unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
        if (isCancelled) return;

        await authStatePersistence.waitForRedirect();
        if (isCancelled) return;

        // Prioritize active SQL/Auth user, fall back to virtual local user
        const user = fbUser || localUser || checkLocalSession();
        if (user) {
          setCurrentUser(user);
          notificationService.setOneSignalUser(user.uid, user.email || undefined);
          notificationService.initUserNotificationsWatcher(user.uid);
          if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
            void notificationService.ensurePushSubscription(user.uid);
          }
          
          try {
            let userRef = doc(db, 'users', user.uid);
            let docSnap: any = null;
            
            const savedEmail = localStorage.getItem('saved-auth-email');
            let migratedLocalData: any = null;
            const isTransitioning = !user.uid.startsWith('local_') && localStorage.getItem('local-session-active') === 'true';
            
            if (isTransitioning && savedEmail) {
              const localUid = 'local_' + btoa(savedEmail).replace(/[^a-zA-Z0-9]/g, '').substring(0, 12);
              const localProfileKey = `sanctuary_profile_${localUid}`;
              const localProfileRaw = localStorage.getItem(localProfileKey);
              if (localProfileRaw) {
                try {
                  migratedLocalData = JSON.parse(localProfileRaw);
                } catch (e) {
                  console.warn("Failed to parse local profile for migrating payload", e);
                }
              }
            }
            
            if (user.uid.startsWith('local_')) {
              const cacheKey = `sanctuary_profile_${user.uid}`;
              const localDataRaw = localStorage.getItem(cacheKey);
              docSnap = {
                exists: () => !!localDataRaw,
                data: () => localDataRaw ? JSON.parse(localDataRaw) : null
              };
            } else {
              try {
                const fetchPromise = getDoc(userRef);
                const timeoutPromise = new Promise<never>((_, reject) =>
                  setTimeout(() => reject(new Error('Firestore load timeout')), 2500)
                );
                docSnap = await Promise.race([fetchPromise, timeoutPromise]);
              } catch (dbErr) {
                console.warn("Firestore offline or slow to respond, falling back to local cache...", dbErr);
                const cacheKey = `sanctuary_cache_profile_${user.uid}`;
                const localDataRaw = localStorage.getItem(cacheKey);
                docSnap = {
                  exists: () => !!localDataRaw,
                  data: () => localDataRaw ? JSON.parse(localDataRaw) : null
                };
              }
            }
            
            if (docSnap && !docSnap.exists() && !user.uid.startsWith('local_')) {
              const targetEmail = (user.email || savedEmail || '').toLowerCase();
              if (targetEmail) {
                try {
                  const usersColl = collection(db, 'users');
                  const qEmail = query(usersColl, where('email', '==', targetEmail));
                  const fetchQPromise = getDocs(qEmail);
                  const timeoutQPromise = new Promise<never>((_, reject) =>
                    setTimeout(() => reject(new Error('Query timeout')), 2500)
                  );
                  const qEmailSnap = await Promise.race([fetchQPromise, timeoutQPromise]);
                  if (!qEmailSnap.empty) {
                    // Direct pre-provisioned template exists in users collection!
                    const existingDoc = qEmailSnap.docs[0];
                    const existingData = existingDoc.data();
                    
                    // Re-provision at the authentic authenticated UID
                    userRef = doc(db, 'users', user.uid);
                    await setDoc(userRef, {
                      ...existingData,
                      uid: user.uid,
                      lastSeen: serverTimestamp(),
                      onboardingCompleted: true // preloaded profiles ready to engage
                    });
                    
                    // Delete the placeholder if it was different
                    if (existingDoc.id !== user.uid) {
                      await deleteDoc(doc(db, 'users', existingDoc.id));
                    }
                    
                    docSnap = await Promise.race([
                      getDoc(userRef),
                      new Promise<never>((_, reject) => setTimeout(() => reject(new Error('Fetch timeout')), 2000))
                    ]);
                    console.log("Adopted pre-provisioned profile successfully!");
                  }
                } catch (e) {
                  console.warn("Pre-provisioned adoption error or timeout:", e);
                }
              }
            }

            if (docSnap && !docSnap.exists() && savedEmail && !user.uid.startsWith('local_')) {
              try {
                // Check if there is an existing secondary profile mapping under this email
                const emailProfileRef = doc(db, 'profiles', savedEmail.toLowerCase());
                const fetchEmailPromise = getDoc(emailProfileRef);
                const timeoutEmailPromise = new Promise<never>((_, reject) =>
                  setTimeout(() => reject(new Error('Profile timeout')), 2500)
                );
                const emailProfileSnap = await Promise.race([fetchEmailPromise, timeoutEmailPromise]);
                if (emailProfileSnap.exists()) {
                  const profileData = emailProfileSnap.data();
                  if (profileData.uid && profileData.uid !== user.uid) {
                    // Instantly bind to the existing user profile UID!
                    userRef = doc(db, 'users', profileData.uid);
                    docSnap = await Promise.race([
                      getDoc(userRef),
                      new Promise<never>((_, reject) => setTimeout(() => reject(new Error('Fetch timeout')), 2000))
                    ]);
                  }
                }
              } catch (e) {
                console.warn("Secondary profile resolve failed or timed out", e);
              }
            }
            
            if (docSnap && docSnap.exists()) {
              const data = docSnap.data();

              // Returning user in Firestore: mark tour permanently completed so it never re-activates
              const isExistingUser =
                data.tourCompleted === true ||
                data.onboardingCompleted === true ||
                (data.hasanat || 0) > 0 ||
                (data.versesRead || 0) > 0 ||
                (data.streak || 0) > 0;
              if (isExistingUser) {
                try {
                  localStorage.setItem('sanctuary_tour_completed', 'true');
                  localStorage.setItem(`sanctuary_tour_completed_${user.uid}`, 'true');
                  localStorage.removeItem(`sanctuary_tour_pending_${user.uid}`);
                  localStorage.removeItem(`sanctuary_is_new_user_${user.uid}`);
                } catch {}
              }
              
              let updatedHasanat = data.hasanat || 0;
              let updatedStreak = data.streak || 0;
              let updatedVersesRead = data.versesRead || 0;
              let updatedDuaCount = data.duaCount || 0;
              let updatedBio = data.bio || '';
              let updatedDisplayName = data.displayName || user.displayName || '';

              if (migratedLocalData) {
                updatedHasanat += (migratedLocalData.hasanat || 0);
                updatedStreak = Math.max(updatedStreak, migratedLocalData.streak || 0);
                updatedVersesRead += (migratedLocalData.versesRead || 0);
                updatedDuaCount += (migratedLocalData.duaCount || 0);
                if (!updatedBio && migratedLocalData.bio) updatedBio = migratedLocalData.bio;
                if ((!updatedDisplayName || updatedDisplayName.startsWith('Seeker_')) && migratedLocalData.displayName) {
                  updatedDisplayName = migratedLocalData.displayName;
                }
                
                try {
                  await updateDoc(userRef, {
                    hasanat: updatedHasanat,
                    streak: updatedStreak,
                    versesRead: updatedVersesRead,
                    duaCount: updatedDuaCount,
                    bio: updatedBio,
                    displayName: updatedDisplayName,
                    lastSeen: serverTimestamp()
                  });
                } catch (uErr) {
                  console.warn("Failed to write migrated local data directly to firestore:", uErr);
                }
                
                // Keep persistent session intact even after merging local guest data
                try {
                  localStorage.setItem('local-session-active', 'true');
                  localStorage.setItem(`sanctuary_onboarding_done_${user.uid}`, 'true');
                } catch {}
                setTimeout(() => {
                  notificationService.notify('Progress Secured', `Masha'Allah! Your local guest profile content (${migratedLocalData.hasanat || 0} Hasanat) has been merged and secured in the cloud.`, 'system');
                }, 1000);
              }

              const rawPremium = data.isPremium || migratedLocalData?.isPremium || false;
              let rawActivatedAt = data.premiumActivatedAt 
                ? (data.premiumActivatedAt.toDate ? data.premiumActivatedAt.toDate() : new Date(data.premiumActivatedAt)) 
                : (migratedLocalData?.premiumActivatedAt ? new Date(migratedLocalData.premiumActivatedAt) : null);
              
              if (rawPremium && !rawActivatedAt) {
                rawActivatedAt = new Date();
                if (!user.uid.startsWith('local_')) {
                  try {
                    updateDoc(userRef, { premiumActivatedAt: serverTimestamp() });
                  } catch (err) {
                    console.warn("Failed to set default premiumActivatedAt", err);
                  }
                } else {
                  const key = `sanctuary_profile_${user.uid}`;
                  const localDataRaw = localStorage.getItem(key);
                  if (localDataRaw) {
                    const localData = JSON.parse(localDataRaw);
                    localData.premiumActivatedAt = rawActivatedAt.toISOString();
                    localStorage.setItem(key, JSON.stringify(localData));
                  }
                }
              }

              let pendingSyncObj: any = null;
              try {
                const rawSync = localStorage.getItem('sanctuary_confirmed_payment_sync');
                if (rawSync) {
                  const parsed = JSON.parse(rawSync);
                  if (parsed?.expiresAt && new Date(parsed.expiresAt).getTime() > Date.now()) {
                    pendingSyncObj = parsed;
                  }
                }
              } catch {}

              let finalPremium = rawPremium;
              const tier = data.subscriptionTier || migratedLocalData?.subscriptionTier || (localStorage.getItem('sanctuary_premium_tier') || 'standard_monthly');
              const resolvedExpiresRaw = data.premiumExpiresAt || migratedLocalData?.premiumExpiresAt || null;
              const resolvedExpiresDate = resolvedExpiresRaw ? new Date(resolvedExpiresRaw) : null;

              const authCheckStatus = trialService.getStatus({
                uid: user.uid,
                ...data,
                isPremium: rawPremium,
                subscriptionTier: tier,
                premiumActivatedAt: rawActivatedAt,
                premiumExpiresAt: resolvedExpiresRaw
              });

              const isExpiredByDate = resolvedExpiresDate !== null && !Number.isNaN(resolvedExpiresDate.getTime()) && Date.now() >= resolvedExpiresDate.getTime();
              let isExpiredByDuration = false;
              if (rawPremium && rawActivatedAt && !String(tier).toLowerCase().includes('lifetime') && !data.unlimitedVip) {
                const elapsed = Date.now() - rawActivatedAt.getTime();
                const lowerTier = String(tier).toLowerCase();
                const paidAmt = Number(data.paidAmount || migratedLocalData?.paidAmount || 0);
                const isVipDuration =
                  paidAmt >= 15 ||
                  lowerTier.includes('vip') ||
                  (!lowerTier.includes('standard') &&
                    !lowerTier.includes('monthly') &&
                    (lowerTier.includes('annual') || lowerTier.includes('yearly') || lowerTier.includes('365')));
                const planDuration = isVipDuration
                  ? 365 * 24 * 60 * 60 * 1000
                  : 30 * 24 * 60 * 60 * 1000;
                isExpiredByDuration = elapsed >= planDuration;
              }

              if (pendingSyncObj) {
                finalPremium = true;
                setSubscriptionTier(pendingSyncObj.tier);
                setPremiumExpiresAt(new Date(pendingSyncObj.expiresAt));
                setIsPremium(true);
                setPremiumActivatedAt(pendingSyncObj.activatedAt ? new Date(pendingSyncObj.activatedAt) : new Date());
              } else {
                if (rawPremium && (!authCheckStatus.isPremium || isExpiredByDate || isExpiredByDuration)) {
                  finalPremium = false;
                  trialService.clearExpiredLocalPremium(user.uid);
                  if (!user.uid.startsWith('local_')) {
                    try {
                      updateDoc(userRef, { isPremium: false, subscriptionTier: 'free', subscriptionExpired: true });
                    } catch (err) {
                      console.warn("Failed to auto-expire premium on Firestore", err);
                    }
                  } else {
                    const key = `sanctuary_profile_${user.uid}`;
                    const localDataRaw = localStorage.getItem(key);
                    if (localDataRaw) {
                      const localData = JSON.parse(localDataRaw);
                      localData.isPremium = false;
                      localData.subscriptionTier = 'free';
                      localData.subscriptionExpired = true;
                      localStorage.setItem(key, JSON.stringify(localData));
                    }
                  }
                  notificationService.notify('Plan Expired', 'Your subscription period has ended and premium plans are now locked. You can renew anytime.', 'system');
                }

                setSubscriptionTier(finalPremium ? tier : 'free');
                setPremiumExpiresAt(finalPremium && resolvedExpiresDate ? resolvedExpiresDate : null);
                setIsPremium(finalPremium);
                setPremiumActivatedAt(finalPremium ? rawActivatedAt : null);
              }
              setUserJoinedAt(data.createdAt ? (data.createdAt.toDate ? data.createdAt.toDate() : new Date(data.createdAt)) : new Date());
              setHasanat(updatedHasanat);
              
              // Always keep persistent profile snapshot & onboarding state unless explicitly logged out
              const localOnboardingDone = localStorage.getItem(`sanctuary_onboarding_done_${user.uid}`) === 'true';
              const hasRealName = !!updatedDisplayName && !updatedDisplayName.startsWith('Seeker_');
              if (data.onboardingCompleted === true || hasRealName || localOnboardingDone) {
                setNeedsOnboarding(false);
                try {
                  localStorage.setItem(`sanctuary_onboarding_done_${user.uid}`, 'true');
                } catch {}
              } else if (data.onboardingCompleted === false && !localOnboardingDone) {
                setNeedsOnboarding(true);
              } else {
                setNeedsOnboarding(false);
              }

              try {
                const existingLocal = JSON.parse(localStorage.getItem('sanctuary_local_user') || '{}');
                localStorage.setItem('sanctuary_local_user', JSON.stringify({
                  ...existingLocal,
                  uid: user.uid,
                  email: user.email || data.email || existingLocal?.email || null,
                  displayName: updatedDisplayName || existingLocal?.displayName || 'Spiritual Seeker',
                  photoURL: data.photoURL || (user as any).photoURL || existingLocal?.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.uid}`,
                  role: data.role || existingLocal?.role,
                  isPremium: finalPremium,
                  onboardingCompleted: true,
                  isAnonymous: (user as any).isAnonymous ?? false
                }));
                localStorage.setItem('local-session-active', 'true');
                if (user.email) localStorage.setItem('saved-auth-email', user.email);
              } catch {}
            } else {
              // Document doesn't exist? Create a minimal one to establish presence
              const savedEmailOrEmpty = savedEmail || '';
              const tempOnboardingName = localStorage.getItem('temp_onboarding_name');
              const existingCachedLocal = (() => {
                try {
                  const raw = localStorage.getItem('sanctuary_local_user');
                  return raw ? JSON.parse(raw) : null;
                } catch {
                  return null;
                }
              })();
              const localOnboardingDone = localStorage.getItem(`sanctuary_onboarding_done_${user.uid}`) === 'true';
              const defaultDisplayName = tempOnboardingName || migratedLocalData?.displayName || (user as any).displayName || existingCachedLocal?.displayName || (user.email ? user.email.split('@')[0] : (savedEmailOrEmpty ? savedEmailOrEmpty.split('@')[0] : `Seeker_${user.uid.substring(0, 5)}`));
              
              if (tempOnboardingName) {
                localStorage.removeItem('temp_onboarding_name');
              }

              const completedBefore = Boolean(
                localOnboardingDone ||
                migratedLocalData?.onboardingCompleted ||
                existingCachedLocal?.onboardingCompleted ||
                (defaultDisplayName && !defaultDisplayName.startsWith('Seeker_'))
              );

              const newProfile: any = {
                uid: user.uid,
                email: user.email || savedEmailOrEmpty,
                emailVerified: (user as any).emailVerified || false,
                displayName: defaultDisplayName,
                photoURL: migratedLocalData?.photoURL || (user as any).photoURL || existingCachedLocal?.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.uid}`,
                hasanat: migratedLocalData?.hasanat || 0,
                streak: migratedLocalData?.streak || 0,
                versesRead: migratedLocalData?.versesRead || 0,
                duaCount: migratedLocalData?.duaCount || 0,
                bio: migratedLocalData?.bio || '',
                isPremium: migratedLocalData?.isPremium || false,
                onboardingCompleted: completedBefore
              };
              
              if (user.uid.startsWith('local_')) {
                newProfile.createdAt = new Date().toISOString();
                newProfile.lastSeen = new Date().toISOString();
                localStorage.setItem(`sanctuary_profile_${user.uid}`, JSON.stringify(newProfile));
              } else {
                try {
                  await setDoc(userRef, {
                    ...newProfile,
                    createdAt: serverTimestamp(),
                    lastSeen: serverTimestamp()
                  });
                } catch (setErr) {
                  console.warn("onboarding initial setDoc failed, cache set instead", setErr);
                  newProfile.createdAt = new Date().toISOString();
                  newProfile.lastSeen = new Date().toISOString();
                  localStorage.setItem(`sanctuary_cache_profile_${user.uid}`, JSON.stringify(newProfile));
                }

                if (migratedLocalData) {
                  localStorage.setItem('local-session-active', 'true');
                  setTimeout(() => {
                    notificationService.notify('Profile Secured', `Masha'Allah! Your temporary profile has been secured. Welcome to the Cloud Sanctuary!`, 'system');
                  }, 1000);
                }
              }

              try {
                localStorage.setItem('local-session-active', 'true');
                if (newProfile.email) localStorage.setItem('saved-auth-email', newProfile.email);
                localStorage.setItem('sanctuary_local_user', JSON.stringify({
                  ...newProfile,
                  isAnonymous: (user as any).isAnonymous ?? false
                }));
                if (completedBefore) {
                  localStorage.setItem(`sanctuary_onboarding_done_${user.uid}`, 'true');
                }
              } catch {}

              const isExplicitNewSignup =
                typeof window !== 'undefined' &&
                localStorage.getItem(`sanctuary_is_new_user_${user.uid}`) === 'true';
              const hasEverCompletedTour =
                localStorage.getItem('sanctuary_tour_completed') === 'true' ||
                localStorage.getItem(`sanctuary_tour_completed_${user.uid}`) === 'true';

              if (!completedBefore && isExplicitNewSignup && !hasEverCompletedTour) {
                localStorage.setItem(`sanctuary_tour_pending_${user.uid}`, 'true');
              } else {
                localStorage.setItem(`sanctuary_tour_completed_${user.uid}`, 'true');
                localStorage.removeItem(`sanctuary_tour_pending_${user.uid}`);
                localStorage.removeItem(`sanctuary_is_new_user_${user.uid}`);
              }
              setHasanat(newProfile.hasanat || 0);
              setIsPremium(newProfile.isPremium || false);
              setPremiumActivatedAt(newProfile.premiumActivatedAt ? new Date(newProfile.premiumActivatedAt) : null);
              setNeedsOnboarding(!completedBefore);
            }
     
            // Background update for lastSeen
            if (user.uid.startsWith('local_')) {
              const key = `sanctuary_profile_${user.uid}`;
              const existingRaw = localStorage.getItem(key);
              if (existingRaw) {
                const existing = JSON.parse(existingRaw);
                existing.lastSeen = new Date().toISOString();
                localStorage.setItem(key, JSON.stringify(existing));
              }
            } else {
              updateDoc(userRef, {
                lastSeen: serverTimestamp()
              }).catch(() => {
                const key = `sanctuary_cache_profile_${user.uid}`;
                const existingRaw = localStorage.getItem(key);
                if (existingRaw) {
                  const existing = JSON.parse(existingRaw);
                  existing.lastSeen = new Date().toISOString();
                  localStorage.setItem(key, JSON.stringify(existing));
                }
              });
            }
            
          } catch (error: any) {
            console.error("Auth sync error:", error);
          } finally {
            if (!isCancelled) setAuthLoading(false);
          }
        } else {
          // Never auto-drop a previously signed-in local/cached session unless the user explicitly clicked Logout
          const cachedSession = localUser || checkLocalSession();
          if (cachedSession) {
            setCurrentUser(cachedSession);
            setNeedsOnboarding(false);
            if (!isCancelled) setAuthLoading(false);
          } else {
            setCurrentUser(null);
            setHasanat(0);
            setNeedsOnboarding(false);
            if (!isCancelled) setAuthLoading(false);
          }
        }
      });
    };

    initializeAuth();

    const handleLocalAuthState = (e: any) => {
      const u = e?.detail?.user;
      if (u) {
        setCurrentUser(u);
        setAuthLoading(false);
      }
    };
    window.addEventListener('sanctuary_auth_state_change', handleLocalAuthState);

    return () => {
      isCancelled = true;
      window.removeEventListener('sanctuary_auth_state_change', handleLocalAuthState);
      if (unsubscribe) unsubscribe();
    };
  }, []);

  // Auto-sync REST user data with server SQL database
  useEffect(() => {
    if (currentUser && currentUser.uid.startsWith('rest_') && restDbClient.isLoggedIn()) {
      const timeoutId = setTimeout(() => {
        restDbClient.sync({
          hasanat,
          streak,
          versesRead,
          duaCount,
          bookmarks
        }).catch(err => {
          console.warn("REST auto-sync failed:", err);
        });
      }, 2000); // Debounce to prevent rapid network calls on frequent updates
      return () => clearTimeout(timeoutId);
    }
  }, [hasanat, streak, versesRead, duaCount, bookmarks, currentUser]);

  const handleLogin = async () => {
    try {
      navigate('/auth');
    } catch (error) {
      console.error("Login navigation failed", error);
    }
  };

  const handleLogout = async () => {
    try {
      const uid = currentUser?.uid;
      localStorage.removeItem('local-session-active');
      localStorage.removeItem('saved-auth-email');
      localStorage.removeItem('sanctuary_local_user');
      localStorage.removeItem('sanctuary_admin_logged_in');
      localStorage.removeItem('sanctuary_admin_verified_uid');
      localStorage.removeItem('sanctuary_admin_mode');
      if (uid) {
        localStorage.removeItem(`sanctuary_onboarding_done_${uid}`);
      }
      authStatePersistence.clear();
      notificationService.clearOneSignalUser();
      if (restDbClient.isLoggedIn()) {
        restDbClient.logout();
      }
      try {
        await signOut(auth);
      } catch (authErr) {
        console.warn("Sign out from Sanctuary SQL failed or uninitialized, proceeding with local clear...", authErr);
      }
      // Force page reload to drop any active contexts clean
      window.location.reload();
    } catch (error) {
       console.error("Logout failed", error);
    }
  };

  useEffect(() => {
    // Request notification permission on mount (always ask on Capacitor Android APK too)
    if (Capacitor.isNativePlatform() || ('Notification' in window && Notification.permission === 'default')) {
      notificationService.requestPermission();
    }

    // Initial welcome or daily hadith
    const lastDaily = localStorage.getItem('last_daily_hadith_notification');
    const today = new Date().toDateString();
    
    if (lastDaily !== today) {
      setTimeout(() => {
        notificationService.notify(
          'Daily Revelation',
          'The best among you is he who learns the Quran and teaches it.',
          'hadith',
          '/resources?resId=hadith'
        );
        localStorage.setItem('last_daily_hadith_notification', today);
      }, 5000);
    }
    
    // System update check (mock)
    const lastUpdate = localStorage.getItem('last_system_update_notification');
    if (lastUpdate !== '1.3.5') {
      setTimeout(() => {
        notificationService.notify(
          'System Update',
          'Sanctuary Version v1.3.5 is now live. New features: Notification Center and enhanced spiritual companion.',
          'system',
          '/settings'
        );
        localStorage.setItem('last_system_update_notification', '1.3.5');
      }, 8000);
    }

    // Jummah Reminder
    const now = new Date();
    const isFriday = now.getDay() === 5;
    const lastJummahReminder = localStorage.getItem('last_jummah_reminder_date');
    const todayDateStr = now.toDateString();

    if (isFriday && lastJummahReminder !== todayDateStr) {
      setTimeout(() => {
        const communityNotifs = localStorage.getItem('community-notifs') !== 'false';
        if (!communityNotifs) return;
        
        notificationService.notify(
          'Jummah Mubarak',
          "Today is the master of all days. Don't forget to read Surah Al-Kahf and prepare for Jummah prayer.",
          'community',
          '/resources?resId=quran&surah=18'
        );
        localStorage.setItem('last_jummah_reminder_date', todayDateStr);
      }, 12000);
    }
  }, []);

  const [selectedHadithCollection, setSelectedHadithCollection] = useState('all');
  const [selectedReciter, setSelectedReciter] = useState<number>(() => {
    try {
      const saved = Number(localStorage.getItem('sanctuary_selected_reciter'));
      return saved && !isNaN(saved) ? saved : 7;
    } catch {
      return 7;
    }
  });

  useEffect(() => {
    QuranAudioService.setReciter(selectedReciter, true);
    try {
      localStorage.setItem('sanctuary_selected_reciter', String(selectedReciter));
    } catch {}
  }, [selectedReciter]);

  // Automatically launch guided tour strictly once for genuinely brand-new users
  useEffect(() => {
    if (authLoading || showSplash || !currentUser || needsOnboarding) return;
    if (currentUser.uid === 'ssalilukia9' || currentUser.role === 'superadmin') return;

    const uidKey = `sanctuary_tour_completed_${currentUser.uid}`;
    const pendingKey = `sanctuary_tour_pending_${currentUser.uid}`;
    const completedGlobally = localStorage.getItem('sanctuary_tour_completed') === 'true';
    const completedForUser = localStorage.getItem(uidKey) === 'true';
    const isPending = localStorage.getItem(pendingKey) === 'true';

    if (!completedGlobally && !completedForUser && isPending) {
      const timer = setTimeout(() => {
        // Consume immediately on activation so closing/reloading never triggers the tour again
        try {
          localStorage.setItem('sanctuary_tour_completed', 'true');
          localStorage.setItem(uidKey, 'true');
          localStorage.removeItem(pendingKey);
          localStorage.removeItem(`sanctuary_is_new_user_${currentUser.uid}`);
        } catch {}
        if (!currentUser.uid.startsWith('local_') && !currentUser.uid.startsWith('guest_') && !currentUser.uid.startsWith('usr_')) {
          setDoc(doc(db, 'users', currentUser.uid), { tourCompleted: true }, { merge: true }).catch(() => {});
        }
        setShowTour(true);
      }, 900);
      return () => clearTimeout(timer);
    }
  }, [authLoading, showSplash, currentUser?.uid, needsOnboarding]);

  const handleNavigate = useCallback((tab: string, extra?: any) => {
    if (tab === 'resources' && extra?.resId) {
      setInitialResId(extra.resId);
      if (extra.resId === 'quran' && extra.surahNumber) {
        const surah = SURAH_LIST.find(s => s.number === extra.surahNumber);
        if (surah) setSelectedSurah(surah);
      }
    } else if (tab === 'quran') {
      setInitialResId('quran');
      if (extra?.surahNumber) {
        const surah = SURAH_LIST.find(s => s.number === extra.surahNumber);
        if (surah) setSelectedSurah(surah);
      } else {
        setSelectedSurah(null);
      }
      navigate('/resources');
      return;
    } else if (tab === 'juz') {
      setInitialResId('quran');
      navigate('/resources', { state: { activeRes: 'quran', juzIndex: extra?.juzIndex } });
      return;
    } else if (tab === 'khatam' || tab === 'khatam_journey' || tab === 'khatam-journey') {
      navigate('/khatam');
      return;
    } else if (tab === 'wisdom' || tab === 'islamic_wisdom' || tab === 'islamic-wisdom' || tab === 'guides') {
      navigate('/wisdom');
      return;
    } else if (tab === 'feed' || tab === 'noortalk') {
      navigate('/feed');
      return;
    } else if (tab === 'prayers' || tab === 'prayer_times' || tab === 'prayer-times' || tab === 'prayertimes' || tab === 'athan' || tab === 'adhan' || tab === 'athan_times' || tab === 'adhan_times') {
      setInitialResId('prayer_times');
      navigate('/resources', { state: { activeRes: 'prayer_times' } });
      return;
    } else {
      setInitialResId(null);
    }
    
    navigate(`/${tab}`, extra ? { state: extra } : undefined);
    if (tab !== 'resources') setSelectedSurah(null);
  }, [navigate]);

  useEffect(() => {
    const handleAppNavigate = (e: any) => {
      const { tab, extra } = e.detail;
      handleNavigate(tab, extra);
    };
    window.addEventListener('app_navigate', handleAppNavigate);
    return () => window.removeEventListener('app_navigate', handleAppNavigate);
  }, [handleNavigate]);

  const toggleBookmark = async (ayah: Ayah | any) => {
    if (!currentUser) {
      notificationService.notify('Login Required', 'Please connect your heart to the sanctuary to save verses.', 'system', '/profile');
      return;
    }

    const bookmarkId = ayah.number.toString();
    const bookmarkRef = doc(db, 'users', currentUser.uid, 'ayahBookmarks', bookmarkId);

    try {
      const exists = bookmarks.some(b => b.number === ayah.number);
      if (exists) {
        await deleteDoc(bookmarkRef);
        notificationService.notify('Reflections Updated', 'Verse removed from your sacred collection.', 'system', '/bookmarks');
      } else {
        // Need to find surah number if not present (ayah object from API usually has it in ayah.numberInSurah relative etc)
        // Actually, the API response for surah endpoint usually includes surah number in the ayah object if fetched via surah
        // But let's be safe.
        const surahNum = selectedSurah?.number || 1; // Fallback to 1 if somehow missing

        await setDoc(bookmarkRef, {
          number: ayah.number,
          surahNumber: surahNum,
          numberInSurah: ayah.numberInSurah,
          text: ayah.text,
          translation: ayah.translation || '',
          createdAt: serverTimestamp()
        });
        notificationService.notify('Sanctuary Expanded', 'Verse added to your curated wisdom.', 'system', '/bookmarks');
        addHasanat(5);
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `users/${currentUser.uid}/ayahBookmarks/${bookmarkId}`);
    }
  };

  const isAdmin = AdminConfigService.isAdminUser(currentUser);

  const tabsWithCompanion = useMemo(() => {
    const base = [
      ...NAVIGATION_TABS.filter(t => t.id !== 'admin' && t.id !== 'leaderboard' && t.id !== 'notifications' && t.id !== 'profile' && t.id !== 'ummah'),
      { id: 'companion', label: 'Aliyah (Talk Pal)', icon: 'Sparkles' },
      { id: 'about-creators', label: 'About App Creators', icon: 'Heart' }
    ];
    // Guarantee unique IDs across all tabs
    const seen = new Set<string>();
    return base.filter(tab => {
      if (seen.has(tab.id)) return false;
      seen.add(tab.id);
      return true;
    });
  }, []);

  if (showSplash) {
    return <SplashScreen onEnter={() => setShowSplash(false)} />;
  }

  if (!currentUser) {
    return (
      <div className="min-h-screen w-full flex flex-col text-slate-200 overflow-x-clip font-sans selection:bg-brand-primary/30 islamic-pattern bg-brand-depth">
        <HeadsUpNotification />
        <AuthView onSuccess={(user) => {
          if (user) {
            setCurrentUser(user);
            setAuthLoading(false);
          } else {
            try {
              const raw = localStorage.getItem('sanctuary_local_user');
              if (raw) {
                const parsed = JSON.parse(raw);
                if (parsed && parsed.uid) {
                  setCurrentUser(parsed);
                  setAuthLoading(false);
                  return;
                }
              }
            } catch (_) {}
            setAuthLoading(false);
          }
        }} />
      </div>
    );
  }

  if (needsOnboarding) {
    return (
      <div className="min-h-screen w-full flex flex-col text-slate-200 overflow-x-clip font-sans selection:bg-brand-primary/30 islamic-pattern bg-brand-depth relative">
        {/* Visible Spiritual Kaaba Dua Ambient Background */}
        <div 
          className="fixed inset-0 pointer-events-none bg-cover bg-center bg-no-repeat opacity-25 scale-100 transform-gpu z-0"
          style={{ backgroundImage: `url(${kaabaDuaThemeBg})` }}
        />
        <div className="fixed inset-0 pointer-events-none bg-gradient-to-t from-brand-depth via-brand-depth/80 to-brand-depth/60 z-0" />
        <HeadsUpNotification />
        <div className="relative z-10 w-full max-w-2xl mx-auto px-4 py-8 md:py-16">
          <OnboardingView user={currentUser} onComplete={() => setNeedsOnboarding(false)} />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full flex text-slate-200 overflow-x-clip font-sans selection:bg-brand-primary/30 islamic-pattern relative">
      {/* Visible Spiritual Kaaba Dua Ambient Background */}
      <div 
        className="fixed inset-0 pointer-events-none bg-cover bg-center bg-no-repeat opacity-25 scale-100 transform-gpu z-0"
        style={{ backgroundImage: `url(${kaabaDuaThemeBg})` }}
      />
      
      {/* Delicate Theme Gradient Blends */}
      <div className="fixed inset-0 pointer-events-none bg-gradient-to-t from-brand-depth via-brand-depth/40 to-brand-depth/60 z-0" />

      <HeadsUpNotification />
      {/* Background Glow */}
      <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full max-w-[800px] max-h-[800px] bg-brand-primary/5 blur-[120px] md:blur-[150px] rounded-full pointer-events-none z-0"></div>
<div id="trial-info" className="fixed top-[4.35rem] md:top-4 left-1/2 -translate-x-1/2 z-40 md:z-50 pointer-events-none w-full max-w-lg flex flex-col items-center gap-2 px-3 select-none">
<AnimatePresence mode="sync">
{(isRamadanActive || ramadanStatus.isEidAlFitr) && showRamadanPill && (
  <motion.div 
    layout
    key="holy-ramadan-mode-pill"
    initial={{ opacity: 0, y: -20, scale: 0.95 }}
    animate={{ opacity: 1, y: 0, scale: 1 }}
    exit={{ opacity: 0, y: -20, scale: 0.95 }}
    transition={{ type: "spring", stiffness: 450, damping: 30 }}
    onClick={() => navigate('/ramadan')}
    className="pointer-events-auto cursor-pointer group bg-gradient-to-r from-[#111f18]/95 via-[#182e23]/95 to-[#111f18]/95 hover:from-[#162a20]/95 hover:to-[#1e382b]/95 text-white px-4 py-1.5 rounded-full shadow-2xl flex items-center gap-2.5 border border-amber-400/40 backdrop-blur-xl transition-all duration-300 hover:scale-[1.02] hover:border-amber-300/80 shadow-amber-950/40"
    title="Click to open Ramadan Sanctuary Hub & Fasting Clock"
  >
    <div className="w-5 h-5 bg-amber-500/20 border border-amber-400/30 rounded-full flex items-center justify-center text-amber-300 shrink-0 group-hover:rotate-12 transition-transform">
      <Moon size={11} className="fill-amber-400/30 text-amber-300" />
    </div>
    <div className="flex items-center gap-2 leading-none">
      <p className="text-[9px] font-black uppercase tracking-wider text-amber-300">
        {ramadanStatus.isEidAlFitr ? 'Eid al-Fitr Mubarak' : 'Holy Ramadan'}
      </p>
      <div className="w-[1px] h-2.5 bg-amber-400/30 shrink-0" />
      <p className="text-[9px] font-bold font-mono text-slate-200 shrink-0 tabular-nums">
        {ramadanStatus.isEidAlFitr ? `${ramadanStatus.shawwalDay} Shawwal` : `Day ${ramadanStatus.ramadanDay}/30`}
      </p>
      <div className="w-[1px] h-2.5 bg-amber-400/30 shrink-0" />
      <span className="text-[9px] font-bold font-mono text-amber-200 shrink-0 tabular-nums">
        {ramadanStatus.isEidAlFitr ? '6 Days of Shawwal' : fastingProgress.hoursText}
      </span>
    </div>
    <button
      onClick={(e) => {
        e.stopPropagation();
        setShowRamadanPill(false);
      }}
      className="ml-1 text-amber-300/70 hover:text-white p-0.5 rounded-full hover:bg-amber-400/20 transition-colors"
      title="Dismiss status"
    >
      <X size={11} />
    </button>
  </motion.div>
)}
</AnimatePresence>
</div>

      {showPremiumGateway && (
        <PremiumGateway
          currentUser={currentUser}
          lockedFeatureName={premiumGatewayFeature}
          onClose={() => {
            setShowPremiumGateway(false);
            setPremiumGatewayFeature(undefined);
          }}
          onActivate={async (details?: PremiumActivationDetails) => {
            const days = details?.days || 365;
            const tier = details?.tier || 'vip_yearly';
            const paidAmount = details?.amount;
            const now = new Date();
            const expiry = new Date(now.getTime() + days * 24 * 60 * 60 * 1000);

            trialService.applyPremium(tier, days, paidAmount);

            if (currentUser) {
              if (currentUser.uid.startsWith('local_')) {
                const key = `sanctuary_profile_${currentUser.uid}`;
                const localDataRaw = localStorage.getItem(key);
                if (localDataRaw) {
                  const localData = JSON.parse(localDataRaw);
                  localData.isPremium = true;
                  localData.subscriptionExpired = false;
                  localData.subscriptionTier = tier;
                  if (paidAmount) localData.paidAmount = paidAmount;
                  localData.premiumActivatedAt = now.toISOString();
                  localData.premiumExpiresAt = expiry.toISOString();
                  localStorage.setItem(key, JSON.stringify(localData));
                }
              } else {
                const userRef = doc(db, 'users', currentUser.uid);
                await updateDoc(userRef, {
                  isPremium: true,
                  subscriptionExpired: false,
                  subscriptionTier: tier,
                  ...(paidAmount ? { paidAmount } : {}),
                  premiumActivatedAt: serverTimestamp(),
                  premiumExpiresAt: expiry.toISOString(),
                }).catch(console.warn);
              }
            }

            setIsPremium(true);
            setSubscriptionTier(tier);
            setPremiumActivatedAt(now);
            setPremiumExpiresAt(expiry);
            setShowTrial(true);
            setShowPremiumGateway(false);
            setPremiumGatewayFeature(undefined);
            notificationService.notify(
              tier === 'lifetime' ? 'Lifetime VIP Sanctuary Unlocked' : `Sanctuary Pass (${days} Days) Unlocked`,
              `Masha'Allah! Your ${tier === 'standard_monthly' || tier === 'standard_annual' ? 'Standard Pass ($3.00 USD)' : 'VIP Pass'} is now active.`,
              'system'
            );
          }}
        />
      )}

      {/* Desktop/Tablet Navigation Rail (Narrow Sidebar) Strictly Glued to the screen */}
      <aside 
        id="tour-desktop-rail"
        className="hidden md:flex fixed top-0 left-0 bottom-0 w-16 h-screen bg-brand-sidebar/95 backdrop-blur-2xl border-r border-brand-border flex-col items-center justify-between py-4 z-40 select-none overflow-hidden"
        style={{ height: '100vh', maxHeight: '100vh', minHeight: '100vh', pointerEvents: 'auto' }}
      >
        {/* Top Sacred Logo */}
        <div 
          onClick={() => navigate('/home')}
          className="w-10 h-10 rounded-xl overflow-hidden border border-brand-primary/40 shadow-lg shadow-brand-primary/25 shrink-0 group cursor-pointer bg-brand-depth p-1 flex items-center justify-center text-brand-primary active:scale-95 transition-all"
          title="Habibi Islamic Sanctuary"
        >
          <Moon size={20} className="fill-brand-primary/25 text-brand-primary group-hover:scale-110 group-hover:rotate-12 transition-transform" />
        </div>
        
        {/* Navigation Items (Glued, Compact, Absolute Overflow Hidden, Never Moves or Scrolls) */}
        <nav className="flex flex-col gap-1.5 my-auto w-full items-center shrink-0 overflow-hidden py-1">
          {tabsWithCompanion.map((tab) => {
            const Icon = { 
              Home, 
              BookOpen, 
              Users, 
              Bookmark, 
              Settings: SettingsIcon,
              MessageSquare,
              MessageCircle,
              Compass,
              ShoppingBag,
              Sparkles,
              Trophy,
              Medal,
              Crown,
              User: UserIcon,
              Shield: ShieldCheck,
              Heart
            }[tab.icon as keyof typeof Icon] || BookOpen;
            
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                id={`tour-nav-${tab.id}`}
                onClick={() => {
                  navigate(`/${tab.id}`);
                  if (tab.id !== 'resources') setSelectedSurah(null);
                }}
                className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-200 relative group cursor-pointer shrink-0 ${
                  isActive 
                    ? 'bg-brand-primary text-brand-depth shadow-lg shadow-brand-primary/30' 
                    : 'text-slate-400 hover:text-brand-primary hover:bg-white/5'
                }`}
                title={tab.label}
              >
                <Icon size={19} />
                {isActive && (
                  <div 
                    className="absolute left-[-12px] w-[3px] h-5 bg-brand-primary rounded-r-full shadow-[0_0_8px_#10b981]" 
                  />
                )}
                
                {/* TOOLTIP */}
                <div className="absolute left-14 bg-brand-sidebar border border-brand-border px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-widest opacity-0 group-hover:opacity-100 pointer-events-none transition-all translate-x-[-8px] group-hover:translate-x-0 whitespace-nowrap z-50 shadow-2xl">
                  {tab.label}
                </div>
              </button>
            );
          })}
        </nav>

        {/* Bottom Profile & Full Directory Trigger (Glued) */}
        <div className="flex flex-col items-center gap-2.5 shrink-0 pt-1">
           {currentUser ? (
             <div className="group relative">
               {currentUser.photoURL ? (
                 <img 
                   src={currentUser.photoURL} 
                   alt="" 
                   className="w-9 h-9 rounded-full border border-brand-primary/30 cursor-pointer hover:border-brand-primary transition-all object-cover" 
                 />
               ) : (
                 <div className="w-9 h-9 rounded-full bg-purple-700/80 border border-brand-primary/40 flex items-center justify-center text-white font-black text-xs cursor-pointer hover:border-brand-primary transition-all shadow-md">
                   {(currentUser.displayName || currentUser.email || 'U').charAt(0).toUpperCase()}
                 </div>
               )}
               <button 
                 onClick={handleLogout}
                 className="absolute left-14 bottom-0 bg-brand-sidebar border border-brand-border px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-all shadow-2xl text-red-400 whitespace-nowrap cursor-pointer z-50"
               >
                 Logout
               </button>
             </div>
           ) : (
             <button 
               onClick={handleLogin}
               className="w-9 h-9 rounded-full bg-brand-primary/10 flex items-center justify-center text-brand-primary hover:bg-brand-primary hover:text-brand-depth transition-all group cursor-pointer"
               title="Login / Account"
             >
                <UserIcon size={18} />
             </button>
           )}
           <button 
             onClick={() => setIsSidebarOpen(true)}
             className="w-9 h-9 rounded-xl flex items-center justify-center text-slate-400 hover:text-brand-primary hover:bg-white/5 transition-all cursor-pointer"
             title="Open Full Directory"
           >
              <LayoutGrid size={19} />
           </button>
        </div>
      </aside>

      {/* Desktop Fixed Sidebar Spacer (Guarantees layout offset without shifting) */}
      <div className="hidden md:block w-16 shrink-0 select-none pointer-events-none" aria-hidden="true" />

      {/* Main Content Area */}
      <main className="flex-1 relative flex flex-col z-10 min-w-0 w-full">
        {/* Floating Point Popups */}
        <div className="fixed top-24 right-8 z-[100] flex flex-col gap-2 pointer-events-none">
          <AnimatePresence>
            {pointPopups.map(p => (
              <motion.div
                key={p.id}
                initial={{ opacity: 0, x: 20, scale: 0.5 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, y: -40, scale: 1.2 }}
                className="bg-brand-primary text-brand-depth px-4 py-2 rounded-full font-black text-xs shadow-xl shadow-brand-primary/20 flex items-center gap-2"
              >
                <Sparkles size={14} />
                +{p.amount} HASANAT
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {/* Mobile Top Header (Optimized for All Phone Screens 320px–430px+) */}
        <header className="md:hidden fixed top-0 left-0 right-0 h-16 bg-brand-sidebar/95 backdrop-blur-2xl border-b border-white/10 px-3 sm:px-4 flex items-center justify-between gap-2 z-40">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
            <button 
              id="tour-mobile-drawer-toggle"
              onClick={() => setIsSidebarOpen(true)}
              className="min-w-[40px] min-h-[40px] p-2 text-slate-300 hover:text-white rounded-xl bg-white/5 border border-white/5 active:scale-95 transition-all cursor-pointer flex items-center justify-center shrink-0"
              title="Open Navigation Menu"
            >
              <Menu size={20} className="text-brand-primary" />
            </button>
            <div className="flex items-center gap-1.5 sm:gap-2 cursor-pointer min-w-0" onClick={() => navigate('/home')}>
              <div className="w-7 h-7 bg-brand-primary/20 border border-brand-primary/30 rounded-lg flex items-center justify-center text-brand-primary shrink-0">
                <Moon size={14} className="fill-brand-primary/30 text-brand-primary" />
              </div>
              <span className="text-sm font-black text-white uppercase tracking-tight truncate">HABIBI</span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Offline-First Mode Status Indicator */}
            <OfflineStatusIndicator compact />

            {/* Mobile Tour Guide Button */}
            <button 
              id="tour-mobile-guide-btn"
              onClick={() => setShowTour(true)}
              className="min-h-[36px] px-2.5 py-1.5 rounded-full bg-brand-primary/15 border border-brand-primary/30 flex items-center gap-1.5 text-brand-primary hover:bg-brand-primary hover:text-brand-depth font-black text-[10px] uppercase tracking-wider transition-all active:scale-95 shadow-md shadow-brand-primary/10 cursor-pointer shrink-0"
              title="Launch In-App Guided Tour"
            >
              <HelpCircle size={14} className="animate-pulse shrink-0" />
              <span className="hidden min-[380px]:inline">Tour</span>
            </button>

            {/* Hasanat Badge */}
            <div className="flex items-baseline gap-1 px-2.5 py-1.5 bg-brand-primary/10 rounded-full border border-brand-primary/25 shrink-0">
              <span className="text-[10px] font-black text-brand-primary uppercase">★</span>
              <span className="text-xs font-black text-white font-mono tabular-nums">{hasanat.toLocaleString()}</span>
            </div>
          </div>
        </header>

        {/* Desktop Header */}
        <header className="hidden md:flex sticky top-0 z-30 shrink-0 h-20 items-center justify-between px-6 md:px-10 border-b border-brand-border bg-brand-depth/85 backdrop-blur-md">
          <div className="flex items-center gap-6 flex-1">
             <div className="lg:hidden p-2 text-brand-primary" onClick={() => setIsSidebarOpen(true)}>
               <Menu size={24} />
             </div>
             <div className="hidden md:flex items-center gap-4 flex-1 max-w-md relative">
                <Search className="absolute left-4 text-brand-primary/40" size={16} />
                <input 
                  type="text" 
                  placeholder="Search Surah, Hadith, Adhkar, Duas, Names (Ctrl+K)..."
                  onClick={() => setShowUniversalSearch(true)}
                  className="w-full bg-white/5 border border-white/5 rounded-full pl-11 pr-12 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary/40 transition-all text-slate-200"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                <button 
                  onClick={toggleListening}
                  className={`absolute right-4 p-1.5 rounded-lg transition-all ${isListening ? 'text-brand-primary bg-brand-primary/10 animate-pulse' : 'text-slate-500 hover:text-white'}`}
                  title="Voice Search"
                >
                  <Mic size={16} />
                </button>
             </div>
          </div>
          
          <div className="flex items-center gap-3">
             {/* Offline-First Mode Status Indicator */}
             <OfflineStatusIndicator />

             {currentUser && topUserId === currentUser.uid && (
                <div className="w-10 h-10 rounded-full border border-yellow-500 bg-yellow-500/10 flex items-center justify-center text-yellow-500 shadow-lg shadow-yellow-500/20" title="Habibi King">
                   <Crown size={18} />
                </div>
             )}
             <button 
                onClick={() => setShowHabibiVoiceModal(true)}
                className="w-10 h-10 rounded-full border border-brand-primary/40 bg-brand-primary/10 flex items-center justify-center text-brand-primary hover:bg-brand-primary/20 hover:scale-105 transition-all shadow-lg shadow-brand-primary/10 cursor-pointer group"
                title="Habibi Voice Assistant ('Habibi, show Qibla', etc.) [Alt+V]"
             >
                <Mic size={18} className="group-hover:animate-pulse" />
             </button>
             <button 
                onClick={() => setShowTour(true)}
                className="w-10 h-10 rounded-full border border-brand-border bg-white/5 flex items-center justify-center hover:bg-white/10 text-slate-400 hover:text-brand-primary transition-colors shadow-lg shadow-brand-primary/5"
                title="Spiritual Tour & Guide"
             >
                <HelpCircle size={18} />
             </button>
             <div className="flex items-baseline gap-1.5 px-3 py-1.5 bg-brand-primary/10 rounded-full border border-brand-primary/20">
                <span className="text-[10px] font-black text-brand-primary uppercase">Hasanat</span>
                <span className="text-sm font-black text-white font-mono">{hasanat.toLocaleString()}</span>
             </div>
             <div className="w-10 h-10 rounded-full border border-brand-border bg-white/5 flex items-center justify-center text-xs font-bold text-brand-primary shadow-lg shadow-brand-primary/5">
                {level}
             </div>
          </div>
        </header>

      {/* Content Scroll Area */}
        <div className="flex-1 min-w-0 pt-16 md:pt-0 pb-36 md:pb-12">
          <div className="max-w-6xl mx-auto px-3 py-3 sm:px-6 sm:py-6 md:p-10">
            {currentUser && (
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeTab}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.4, ease: [0.19, 1, 0.22, 1] }}
                >
                  <Routes location={location}>
                    <Route path="/" element={<Navigate to="/home" replace />} />
                    <Route path="/home" element={
                      <HomeView 
                        onNavigate={handleNavigate} 
                        hasanat={hasanat} 
                        level={level} 
                        rank={rank} 
                        levelProgress={levelProgress}
                        versesRead={versesRead}
                        duaCount={duaCount}
                        streak={streak}
                        topUserId={topUserId}
                        currentUser={currentUser}
                        updateStreak={updateStreak}
                        addHasanat={addHasanat}
                        isPremium={isPremium || !trialExpired}
                        onShowPremium={() => setShowPremiumGateway(true)}
                      />
                    } />
                    <Route path="/resources" element={
                      <div id="tour-resources-container">
                        <ResourcesView 
                          selectedSurah={selectedSurah}
                          onSelectSurah={setSelectedSurah}
                          searchQuery={searchQuery}
                          setSearchQuery={setSearchQuery}
                          bookmarks={bookmarks}
                          onToggleBookmark={toggleBookmark}
                          selectedReciter={selectedReciter}
                          onReciterChange={setSelectedReciter}
                          selectedHadithCollection={selectedHadithCollection}
                          onHadithCollectionChange={setSelectedHadithCollection}
                          initialResId={initialResId}
                          addHasanat={addHasanat}
                          incrementDua={incrementDua}
                          incrementVerse={incrementVerse}
                          language={language}
                          isPremium={isPremium || !trialExpired}
                          onShowPremium={() => setShowPremiumGateway(true)}
                          currentUser={currentUser}
                        />
                      </div>
                    } />
                    <Route path="/market" element={
                      (isPremium || !trialExpired) ? (
                        <div id="tour-market-container">
                          <MarketView 
                            searchQuery={searchQuery} 
                            setSearchQuery={setSearchQuery} 
                            currentUser={currentUser}
                            currentHasanat={hasanat}
                            onHasanatDeducted={(amt) => setHasanat(prev => Math.max(0, prev - amt))}
                            isPremium={isPremium}
                            onShowPremium={() => {
                              setPremiumGatewayFeature('Suq Al-Mubaraki Seller Storefront & Marketplace');
                              setShowPremiumGateway(true);
                            }}
                          />
                        </div>
                      ) : (
                        <TrialExpiredPaywallModal
                          currentUser={currentUser}
                          featureName="Halal Marketplace & Bazaar"
                          onUnlocked={() => {
                            setIsPremium(true);
                            setPremiumActivatedAt(new Date());
                          }}
                          onOpenFullGateway={() => setShowPremiumGateway(true)}
                          onContinueFree={() => navigate('/home')}
                          onClose={() => navigate('/home')}
                        />
                      )
                    } />
                    <Route path="/market/:productId" element={
                      (isPremium || !trialExpired) ? (
                        <div id="tour-market-container">
                          <MarketView 
                            detailMode 
                            searchQuery={searchQuery} 
                            setSearchQuery={setSearchQuery} 
                            currentUser={currentUser}
                            currentHasanat={hasanat}
                            onHasanatDeducted={(amt) => setHasanat(prev => Math.max(0, prev - amt))}
                            isPremium={isPremium}
                            onShowPremium={() => {
                              setPremiumGatewayFeature('Suq Al-Mubaraki Seller Storefront & Marketplace');
                              setShowPremiumGateway(true);
                            }}
                          />
                        </div>
                      ) : (
                        <TrialExpiredPaywallModal
                          currentUser={currentUser}
                          featureName="Halal Marketplace & Bazaar"
                          onUnlocked={() => {
                            setIsPremium(true);
                            setPremiumActivatedAt(new Date());
                          }}
                          onOpenFullGateway={() => setShowPremiumGateway(true)}
                          onContinueFree={() => navigate('/home')}
                          onClose={() => navigate('/home')}
                        />
                      )
                    } />
                    <Route path="/bookmarks" element={
                      (isPremium || !trialExpired) ? (
                        <BookmarksView bookmarks={bookmarks} onRemoveBookmark={toggleBookmark} onNavigate={handleNavigate} />
                      ) : (
                        <TrialExpiredPaywallModal
                          currentUser={currentUser}
                          featureName="Sacred Bookmarks & Notes"
                          onUnlocked={() => {
                            setIsPremium(true);
                            setPremiumActivatedAt(new Date());
                          }}
                          onOpenFullGateway={() => setShowPremiumGateway(true)}
                          onContinueFree={() => navigate('/home')}
                          onClose={() => navigate('/home')}
                        />
                      )
                    } />
                    <Route path="/leaderboard" element={
                      (isPremium || !trialExpired) ? (
                        <div id="tour-leaderboard-container">
                          <LeaderboardView 
                            searchQuery={searchQuery} 
                            setSearchQuery={setSearchQuery} 
                            currentUser={currentUser} 
                            currentHasanat={hasanat}
                            onHasanatDeducted={(amt) => setHasanat(prev => Math.max(0, prev - amt))}
                          />
                        </div>
                      ) : (
                        <TrialExpiredPaywallModal
                          currentUser={currentUser}
                          featureName="Global Hasanat Leaderboard"
                          onUnlocked={() => {
                            setIsPremium(true);
                            setPremiumActivatedAt(new Date());
                          }}
                          onOpenFullGateway={() => setShowPremiumGateway(true)}
                          onContinueFree={() => navigate('/home')}
                          onClose={() => navigate('/home')}
                        />
                      )
                    } />
                    <Route path="/ramadan" element={
                      <RamadanRouteView
                        prayerTimes={prayerTimes}
                        addHasanat={addHasanat}
                        onExitRamadanMode={() => {
                          localStorage.setItem('force-ramadan-mode', 'false');
                          const s = getRamadanStatus();
                          if (s.isActualRamadan) {
                            localStorage.setItem('sanctuary_ramadan_exited_year', String(s.currentHijriYear));
                          }
                          window.dispatchEvent(new CustomEvent('ramadan_mode_updated'));
                          navigate('/home');
                        }}
                      />
                    } />
                    <Route path="/profile" element={
                      <div id="tour-profile-container">
                        <ProfileView 
                          theme={theme}
                          setTheme={setTheme}
                          darkMode={darkMode} 
                          setDarkMode={setDarkMode} 
                          onLogout={handleLogout} 
                          language={language} 
                          setLanguage={setLanguage} 
                          isHabibiKing={currentUser && topUserId === currentUser.uid}
                          currentUser={currentUser}
                          onShowPremium={() => setShowPremiumGateway(true)}
                        />
                      </div>
                    } />
                    <Route path="/admin" element={
                      <AdminRouteGuard currentUser={currentUser} onAdminAuthenticated={(authPayload) => setCurrentUser(authPayload)}>
                        <AdminView currentUser={currentUser} addHasanat={addHasanat} />
                      </AdminRouteGuard>
                    } />
                    <Route path="/settings" element={<div id="tour-settings-container"><SettingsView theme={theme} setTheme={setTheme} darkMode={darkMode} setDarkMode={setDarkMode} onLogout={handleLogout} language={language} setLanguage={setLanguage} /></div>} />
                    <Route path="/settings/theme" element={
                      (isPremium || !trialExpired) ? (
                        <div id="tour-themes-container"><ThemeCustomizerView theme={theme} setTheme={setTheme} onBack={() => navigate('/settings')} /></div>
                      ) : (
                        <TrialExpiredPaywallModal
                          currentUser={currentUser}
                          featureName="Sanctuary Theme Customizer"
                          onUnlocked={() => {
                            setIsPremium(true);
                            setPremiumActivatedAt(new Date());
                          }}
                          onOpenFullGateway={() => setShowPremiumGateway(true)}
                          onContinueFree={() => navigate('/settings')}
                          onClose={() => navigate('/settings')}
                        />
                      )
                    } />
                    <Route path="/themes" element={
                      (isPremium || !trialExpired) ? (
                        <div id="tour-themes-container"><ThemeCustomizerView theme={theme} setTheme={setTheme} onBack={() => navigate('/home')} /></div>
                      ) : (
                        <TrialExpiredPaywallModal
                          currentUser={currentUser}
                          featureName="Sanctuary Theme Customizer"
                          onUnlocked={() => {
                            setIsPremium(true);
                            setPremiumActivatedAt(new Date());
                          }}
                          onOpenFullGateway={() => setShowPremiumGateway(true)}
                          onContinueFree={() => navigate('/home')}
                          onClose={() => navigate('/home')}
                        />
                      )
                    } />
                    <Route path="/notifications" element={<div id="tour-notifications-container"><NotificationsView /></div>} />
                    <Route path="/companion" element={
                      (isPremium || !trialExpired) ? (
                        <div id="tour-companion-container">
                          <CompanionView currentUser={currentUser} isPremium={isPremium || !trialExpired} onShowPremium={() => setShowPremiumGateway(true)} addHasanat={addHasanat} />
                        </div>
                      ) : (
                        <TrialExpiredPaywallModal
                          currentUser={currentUser}
                          featureName="Aliyah AI 24/7 Talk Pal"
                          onUnlocked={() => {
                            setIsPremium(true);
                            setPremiumActivatedAt(new Date());
                          }}
                          onOpenFullGateway={() => setShowPremiumGateway(true)}
                          onContinueFree={() => navigate('/home')}
                          onClose={() => navigate('/home')}
                        />
                      )
                    } />
                    <Route path="/talk" element={
                      (isPremium || !trialExpired) ? (
                        <div id="tour-companion-container">
                          <CompanionView currentUser={currentUser} isPremium={isPremium || !trialExpired} onShowPremium={() => setShowPremiumGateway(true)} addHasanat={addHasanat} />
                        </div>
                      ) : (
                        <TrialExpiredPaywallModal
                          currentUser={currentUser}
                          featureName="Aliyah AI 24/7 Talk Pal"
                          onUnlocked={() => {
                            setIsPremium(true);
                            setPremiumActivatedAt(new Date());
                          }}
                          onOpenFullGateway={() => setShowPremiumGateway(true)}
                          onContinueFree={() => navigate('/home')}
                          onClose={() => navigate('/home')}
                        />
                      )
                    } />
                    <Route path="/talk-pal" element={
                      (isPremium || !trialExpired) ? (
                        <div id="tour-companion-container">
                          <CompanionView currentUser={currentUser} isPremium={isPremium || !trialExpired} onShowPremium={() => setShowPremiumGateway(true)} addHasanat={addHasanat} />
                        </div>
                      ) : (
                        <TrialExpiredPaywallModal
                          currentUser={currentUser}
                          featureName="Aliyah AI 24/7 Talk Pal"
                          onUnlocked={() => {
                            setIsPremium(true);
                            setPremiumActivatedAt(new Date());
                          }}
                          onOpenFullGateway={() => setShowPremiumGateway(true)}
                          onContinueFree={() => navigate('/home')}
                          onClose={() => navigate('/home')}
                        />
                      )
                    } />
                    <Route path="/premium" element={<PremiumView currentUser={currentUser} addHasanat={addHasanat} />} />
                    <Route path="/qibla" element={<div id="tour-qibla-container"><QiblaView addHasanat={addHasanat} incrementDua={incrementDua} /></div>} />
                    <Route path="/madina-landmarks" element={
                      <div id="tour-resources-container">
                        <ResourcesView 
                          selectedSurah={selectedSurah}
                          onSelectSurah={setSelectedSurah}
                          searchQuery={searchQuery}
                          setSearchQuery={setSearchQuery}
                          bookmarks={bookmarks}
                          onToggleBookmark={toggleBookmark}
                          selectedReciter={selectedReciter}
                          onReciterChange={setSelectedReciter}
                          selectedHadithCollection={selectedHadithCollection}
                          onHadithCollectionChange={setSelectedHadithCollection}
                          initialResId="madina_landmarks"
                          addHasanat={addHasanat}
                          incrementDua={incrementDua}
                          incrementVerse={incrementVerse}
                          language={language}
                          isPremium={isPremium || !trialExpired}
                          onShowPremium={() => setShowPremiumGateway(true)}
                          currentUser={currentUser}
                        />
                      </div>
                    } />
                    <Route path="/madinah-landmarks" element={
                      <div id="tour-resources-container">
                        <ResourcesView 
                          selectedSurah={selectedSurah}
                          onSelectSurah={setSelectedSurah}
                          searchQuery={searchQuery}
                          setSearchQuery={setSearchQuery}
                          bookmarks={bookmarks}
                          onToggleBookmark={toggleBookmark}
                          selectedReciter={selectedReciter}
                          onReciterChange={setSelectedReciter}
                          selectedHadithCollection={selectedHadithCollection}
                          onHadithCollectionChange={setSelectedHadithCollection}
                          initialResId="madina_landmarks"
                          addHasanat={addHasanat}
                          incrementDua={incrementDua}
                          incrementVerse={incrementVerse}
                          language={language}
                          isPremium={isPremium || !trialExpired}
                          onShowPremium={() => setShowPremiumGateway(true)}
                          currentUser={currentUser}
                        />
                      </div>
                    } />
                    <Route path="/madinah" element={
                      <div id="tour-resources-container">
                        <ResourcesView 
                          selectedSurah={selectedSurah}
                          onSelectSurah={setSelectedSurah}
                          searchQuery={searchQuery}
                          setSearchQuery={setSearchQuery}
                          bookmarks={bookmarks}
                          onToggleBookmark={toggleBookmark}
                          selectedReciter={selectedReciter}
                          onReciterChange={setSelectedReciter}
                          selectedHadithCollection={selectedHadithCollection}
                          onHadithCollectionChange={setSelectedHadithCollection}
                          initialResId="madina_landmarks"
                          addHasanat={addHasanat}
                          incrementDua={incrementDua}
                          incrementVerse={incrementVerse}
                          language={language}
                          isPremium={isPremium || !trialExpired}
                          onShowPremium={() => setShowPremiumGateway(true)}
                          currentUser={currentUser}
                        />
                      </div>
                    } />
                    <Route path="/babynames" element={
                      (isPremium || !trialExpired) ? (
                        <div id="tour-babynames-container">
                          <BabyNamesView onBack={() => navigate('/resources')} addHasanat={addHasanat} />
                        </div>
                      ) : (
                        <TrialExpiredPaywallModal
                          currentUser={currentUser}
                          featureName="Islamic Baby Names Generator"
                          onUnlocked={() => {
                            setIsPremium(true);
                            setPremiumActivatedAt(new Date());
                          }}
                          onOpenFullGateway={() => setShowPremiumGateway(true)}
                          onContinueFree={() => navigate('/resources')}
                          onClose={() => navigate('/resources')}
                        />
                      )
                    } />
                    <Route path="/baby-names" element={
                      (isPremium || !trialExpired) ? (
                        <div id="tour-babynames-container">
                          <BabyNamesView onBack={() => navigate('/resources')} addHasanat={addHasanat} />
                        </div>
                      ) : (
                        <TrialExpiredPaywallModal
                          currentUser={currentUser}
                          featureName="Islamic Baby Names Generator"
                          onUnlocked={() => {
                            setIsPremium(true);
                            setPremiumActivatedAt(new Date());
                          }}
                          onOpenFullGateway={() => setShowPremiumGateway(true)}
                          onContinueFree={() => navigate('/resources')}
                          onClose={() => navigate('/resources')}
                        />
                      )
                    } />
                    <Route path="/khatam" element={
                      (isPremium || !trialExpired) ? (
                        <div id="tour-khatam-container">
                          <KhatamJourneyView onBack={() => navigate('/resources')} addHasanat={addHasanat} currentUser={currentUser} onOpenAdmin={() => navigate('/admin')} />
                        </div>
                      ) : (
                        <TrialExpiredPaywallModal
                          currentUser={currentUser}
                          featureName="Khatam Journey & Video Reflections"
                          onUnlocked={() => {
                            setIsPremium(true);
                            setPremiumActivatedAt(new Date());
                          }}
                          onOpenFullGateway={() => setShowPremiumGateway(true)}
                          onContinueFree={() => navigate('/resources')}
                          onClose={() => navigate('/resources')}
                        />
                      )
                    } />
                    <Route path="/memorise" element={
                      (isPremium || !trialExpired) ? (
                        <AliyahMemoriseView onBack={() => navigate('/resources')} addHasanat={addHasanat} isPremium={isPremium || !trialExpired} onShowPremium={() => setShowPremiumGateway(true)} currentUser={currentUser} />
                      ) : (
                        <TrialExpiredPaywallModal
                          currentUser={currentUser}
                          featureName="Aliyah Hifz & Memorization Studio"
                          onUnlocked={() => {
                            setIsPremium(true);
                            setPremiumActivatedAt(new Date());
                          }}
                          onOpenFullGateway={() => setShowPremiumGateway(true)}
                          onContinueFree={() => navigate('/resources')}
                          onClose={() => navigate('/resources')}
                        />
                      )
                    } />
                    <Route path="/aliyah" element={
                      (isPremium || !trialExpired) ? (
                        <AliyahMemoriseView onBack={() => navigate('/resources')} addHasanat={addHasanat} isPremium={isPremium || !trialExpired} onShowPremium={() => setShowPremiumGateway(true)} currentUser={currentUser} />
                      ) : (
                        <TrialExpiredPaywallModal
                          currentUser={currentUser}
                          featureName="Aliyah Hifz & Memorization Studio"
                          onUnlocked={() => {
                            setIsPremium(true);
                            setPremiumActivatedAt(new Date());
                          }}
                          onOpenFullGateway={() => setShowPremiumGateway(true)}
                          onContinueFree={() => navigate('/resources')}
                          onClose={() => navigate('/resources')}
                        />
                      )
                    } />
                    <Route path="/aliyah-memorise" element={
                      (isPremium || !trialExpired) ? (
                        <AliyahMemoriseView onBack={() => navigate('/resources')} addHasanat={addHasanat} isPremium={isPremium || !trialExpired} onShowPremium={() => setShowPremiumGateway(true)} currentUser={currentUser} />
                      ) : (
                        <TrialExpiredPaywallModal
                          currentUser={currentUser}
                          featureName="Aliyah Hifz & Memorization Studio"
                          onUnlocked={() => {
                            setIsPremium(true);
                            setPremiumActivatedAt(new Date());
                          }}
                          onOpenFullGateway={() => setShowPremiumGateway(true)}
                          onContinueFree={() => navigate('/resources')}
                          onClose={() => navigate('/resources')}
                        />
                      )
                    } />
                    <Route path="/hifz" element={
                      (isPremium || !trialExpired) ? (
                        <AliyahMemoriseView onBack={() => navigate('/resources')} addHasanat={addHasanat} isPremium={isPremium || !trialExpired} onShowPremium={() => setShowPremiumGateway(true)} currentUser={currentUser} />
                      ) : (
                        <TrialExpiredPaywallModal
                          currentUser={currentUser}
                          featureName="Aliyah Hifz & Memorization Studio"
                          onUnlocked={() => {
                            setIsPremium(true);
                            setPremiumActivatedAt(new Date());
                          }}
                          onOpenFullGateway={() => setShowPremiumGateway(true)}
                          onContinueFree={() => navigate('/resources')}
                          onClose={() => navigate('/resources')}
                        />
                      )
                    } />
                    <Route path="/coin-shop" element={
                      <CoinShopView
                        currentUser={currentUser}
                        currentHasanat={hasanat}
                        addHasanat={addHasanat}
                        onHasanatDeducted={(amt) => setHasanat(prev => Math.max(0, prev - amt))}
                        onBack={() => navigate(-1)}
                        setTheme={setTheme}
                      />
                    } />
                    <Route path="/coin_shop" element={<Navigate to="/coin-shop" replace />} />
                    <Route path="/coinshop" element={<Navigate to="/coin-shop" replace />} />
                    <Route path="/firdaus-charity" element={
                      <FirdausCharityView
                        currentUser={currentUser}
                        addHasanat={addHasanat}
                        onBack={() => navigate(-1)}
                      />
                    } />
                    <Route path="/about-creators" element={<AboutCreatorsView onBack={() => navigate('/home')} addHasanat={addHasanat} />} />
                    <Route path="/about" element={<AboutCreatorsView onBack={() => navigate('/home')} addHasanat={addHasanat} />} />
                    <Route path="/creators" element={<AboutCreatorsView onBack={() => navigate('/home')} addHasanat={addHasanat} />} />
                    <Route path="/prayers" element={
                      <div id="tour-resources-container">
                        <ResourcesView 
                          selectedSurah={selectedSurah}
                          onSelectSurah={setSelectedSurah}
                          searchQuery={searchQuery}
                          setSearchQuery={setSearchQuery}
                          bookmarks={bookmarks}
                          onToggleBookmark={toggleBookmark}
                          selectedReciter={selectedReciter}
                          onReciterChange={setSelectedReciter}
                          selectedHadithCollection={selectedHadithCollection}
                          onHadithCollectionChange={setSelectedHadithCollection}
                          initialResId="prayer_times"
                          addHasanat={addHasanat}
                          incrementDua={incrementDua}
                          incrementVerse={incrementVerse}
                          language={language}
                          isPremium={isPremium || !trialExpired}
                          onShowPremium={() => setShowPremiumGateway(true)}
                          currentUser={currentUser}
                        />
                      </div>
                    } />
                    <Route path="/prayer_times" element={
                      <div id="tour-resources-container">
                        <ResourcesView 
                          selectedSurah={selectedSurah}
                          onSelectSurah={setSelectedSurah}
                          searchQuery={searchQuery}
                          setSearchQuery={setSearchQuery}
                          bookmarks={bookmarks}
                          onToggleBookmark={toggleBookmark}
                          selectedReciter={selectedReciter}
                          onReciterChange={setSelectedReciter}
                          selectedHadithCollection={selectedHadithCollection}
                          onHadithCollectionChange={setSelectedHadithCollection}
                          initialResId="prayer_times"
                          addHasanat={addHasanat}
                          incrementDua={incrementDua}
                          incrementVerse={incrementVerse}
                          language={language}
                          isPremium={isPremium || !trialExpired}
                          onShowPremium={() => setShowPremiumGateway(true)}
                          currentUser={currentUser}
                        />
                      </div>
                    } />
                    <Route path="/prayer-times" element={
                      <div id="tour-resources-container">
                        <ResourcesView 
                          selectedSurah={selectedSurah}
                          onSelectSurah={setSelectedSurah}
                          searchQuery={searchQuery}
                          setSearchQuery={setSearchQuery}
                          bookmarks={bookmarks}
                          onToggleBookmark={toggleBookmark}
                          selectedReciter={selectedReciter}
                          onReciterChange={setSelectedReciter}
                          selectedHadithCollection={selectedHadithCollection}
                          onHadithCollectionChange={setSelectedHadithCollection}
                          initialResId="prayer_times"
                          addHasanat={addHasanat}
                          incrementDua={incrementDua}
                          incrementVerse={incrementVerse}
                          language={language}
                          isPremium={isPremium || !trialExpired}
                          onShowPremium={() => setShowPremiumGateway(true)}
                          currentUser={currentUser}
                        />
                      </div>
                    } />
                    <Route path="/prayertimes" element={
                      <div id="tour-resources-container">
                        <ResourcesView 
                          selectedSurah={selectedSurah}
                          onSelectSurah={setSelectedSurah}
                          searchQuery={searchQuery}
                          setSearchQuery={setSearchQuery}
                          bookmarks={bookmarks}
                          onToggleBookmark={toggleBookmark}
                          selectedReciter={selectedReciter}
                          onReciterChange={setSelectedReciter}
                          selectedHadithCollection={selectedHadithCollection}
                          onHadithCollectionChange={setSelectedHadithCollection}
                          initialResId="prayer_times"
                          addHasanat={addHasanat}
                          incrementDua={incrementDua}
                          incrementVerse={incrementVerse}
                          language={language}
                          isPremium={isPremium || !trialExpired}
                          onShowPremium={() => setShowPremiumGateway(true)}
                          currentUser={currentUser}
                        />
                      </div>
                    } />
                    <Route path="/athan" element={
                      <div id="tour-resources-container">
                        <ResourcesView 
                          selectedSurah={selectedSurah}
                          onSelectSurah={setSelectedSurah}
                          searchQuery={searchQuery}
                          setSearchQuery={setSearchQuery}
                          bookmarks={bookmarks}
                          onToggleBookmark={toggleBookmark}
                          selectedReciter={selectedReciter}
                          onReciterChange={setSelectedReciter}
                          selectedHadithCollection={selectedHadithCollection}
                          onHadithCollectionChange={setSelectedHadithCollection}
                          initialResId="prayer_times"
                          addHasanat={addHasanat}
                          incrementDua={incrementDua}
                          incrementVerse={incrementVerse}
                          language={language}
                          isPremium={isPremium || !trialExpired}
                          onShowPremium={() => setShowPremiumGateway(true)}
                          currentUser={currentUser}
                        />
                      </div>
                    } />
                    <Route path="/adhan" element={
                      <div id="tour-resources-container">
                        <ResourcesView 
                          selectedSurah={selectedSurah}
                          onSelectSurah={setSelectedSurah}
                          searchQuery={searchQuery}
                          setSearchQuery={setSearchQuery}
                          bookmarks={bookmarks}
                          onToggleBookmark={toggleBookmark}
                          selectedReciter={selectedReciter}
                          onReciterChange={setSelectedReciter}
                          selectedHadithCollection={selectedHadithCollection}
                          onHadithCollectionChange={setSelectedHadithCollection}
                          initialResId="prayer_times"
                          addHasanat={addHasanat}
                          incrementDua={incrementDua}
                          incrementVerse={incrementVerse}
                          language={language}
                          isPremium={isPremium || !trialExpired}
                          onShowPremium={() => setShowPremiumGateway(true)}
                          currentUser={currentUser}
                        />
                      </div>
                    } />
                    <Route path="/prayers-guide" element={<FiveDailyPrayersView onBack={() => navigate('/home')} addHasanat={addHasanat} />} />
                    <Route path="/five-prayers" element={<FiveDailyPrayersView onBack={() => navigate('/home')} addHasanat={addHasanat} />} />
                    <Route path="/pillars" element={
                      (isPremium || !trialExpired) ? (
                        <FivePillarsView onBack={() => navigate('/home')} addHasanat={addHasanat} />
                      ) : (
                        <TrialExpiredPaywallModal
                          currentUser={currentUser}
                          featureName="5 Sacred Pillars of Islam Deep Study"
                          onUnlocked={() => {
                            setIsPremium(true);
                            setPremiumActivatedAt(new Date());
                          }}
                          onOpenFullGateway={() => setShowPremiumGateway(true)}
                          onContinueFree={() => navigate('/home')}
                          onClose={() => navigate('/home')}
                        />
                      )
                    } />
                    <Route path="/five-pillars" element={
                      (isPremium || !trialExpired) ? (
                        <FivePillarsView onBack={() => navigate('/home')} addHasanat={addHasanat} />
                      ) : (
                        <TrialExpiredPaywallModal
                          currentUser={currentUser}
                          featureName="5 Sacred Pillars of Islam Deep Study"
                          onUnlocked={() => {
                            setIsPremium(true);
                            setPremiumActivatedAt(new Date());
                          }}
                          onOpenFullGateway={() => setShowPremiumGateway(true)}
                          onContinueFree={() => navigate('/home')}
                          onClose={() => navigate('/home')}
                        />
                      )
                    } />
                    <Route path="/arkan" element={
                      (isPremium || !trialExpired) ? (
                        <FivePillarsView onBack={() => navigate('/home')} addHasanat={addHasanat} />
                      ) : (
                        <TrialExpiredPaywallModal
                          currentUser={currentUser}
                          featureName="5 Sacred Pillars of Islam Deep Study"
                          onUnlocked={() => {
                            setIsPremium(true);
                            setPremiumActivatedAt(new Date());
                          }}
                          onOpenFullGateway={() => setShowPremiumGateway(true)}
                          onContinueFree={() => navigate('/home')}
                          onClose={() => navigate('/home')}
                        />
                      )
                    } />
                    <Route path="/ummah" element={
                      (isPremium || !trialExpired) ? (
                        <div id="tour-ummah-container">
                          <UmmahHubView searchQuery={searchQuery} setSearchQuery={setSearchQuery} addHasanat={addHasanat} isPremium={isPremium || !trialExpired} onShowPremium={() => setShowPremiumGateway(true)} />
                        </div>
                      ) : (
                        <TrialExpiredPaywallModal
                          currentUser={currentUser}
                          featureName="Global Ummah Hub & Audio Circles"
                          onUnlocked={() => {
                            setIsPremium(true);
                            setPremiumActivatedAt(new Date());
                          }}
                          onOpenFullGateway={() => setShowPremiumGateway(true)}
                          onContinueFree={() => navigate('/home')}
                          onClose={() => navigate('/home')}
                        />
                      )
                    } />
                    <Route path="/chat" element={<ChatView currentUser={currentUser} isPremium={isPremium || !trialExpired} searchQuery={searchQuery} setSearchQuery={setSearchQuery} addHasanat={addHasanat} />} />
                    <Route path="/feed" element={<FeedView addHasanat={addHasanat} isPremium={isPremium || !trialExpired} onShowPremium={() => setShowPremiumGateway(true)} />} />
                    <Route path="/noortalk" element={<FeedView addHasanat={addHasanat} isPremium={isPremium || !trialExpired} onShowPremium={() => setShowPremiumGateway(true)} />} />
                    <Route path="/wisdom" element={
                      (isPremium || !trialExpired) ? (
                        <IslamicWisdomView onBack={() => navigate('/resources')} addHasanat={addHasanat} currentUser={currentUser} isPremium={isPremium || !trialExpired} onShowPremium={() => setShowPremiumGateway(true)} onOpenAdmin={() => navigate('/admin')} searchQuery={searchQuery} />
                      ) : (
                        <TrialExpiredPaywallModal
                          currentUser={currentUser}
                          featureName="Islamic Wisdom & Teachings"
                          onUnlocked={() => {
                            const updated = trialService.getStatus(currentUser);
                            setTrialState(updated);
                            setIsPremium(updated.isPremium);
                            setSubscriptionTier(updated.tier);
                            setPremiumActivatedAt(new Date());
                          }}
                          onOpenFullGateway={() => {
                            setPremiumGatewayFeature('Islamic Wisdom & Teachings');
                            setShowPremiumGateway(true);
                          }}
                          onContinueFree={() => navigate('/home')}
                          onClose={() => navigate('/home')}
                        />
                      )
                    } />
                    <Route path="/islamic-wisdom" element={
                      (isPremium || !trialExpired) ? (
                        <IslamicWisdomView onBack={() => navigate('/resources')} addHasanat={addHasanat} currentUser={currentUser} isPremium={isPremium || !trialExpired} onShowPremium={() => setShowPremiumGateway(true)} onOpenAdmin={() => navigate('/admin')} searchQuery={searchQuery} />
                      ) : (
                        <TrialExpiredPaywallModal
                          currentUser={currentUser}
                          featureName="Islamic Wisdom & Teachings"
                          onUnlocked={() => {
                            const updated = trialService.getStatus(currentUser);
                            setTrialState(updated);
                            setIsPremium(updated.isPremium);
                            setSubscriptionTier(updated.tier);
                            setPremiumActivatedAt(new Date());
                          }}
                          onOpenFullGateway={() => {
                            setPremiumGatewayFeature('Islamic Wisdom & Teachings');
                            setShowPremiumGateway(true);
                          }}
                          onContinueFree={() => navigate('/home')}
                          onClose={() => navigate('/home')}
                        />
                      )
                    } />
                    <Route path="/islamic_wisdom" element={
                      (isPremium || !trialExpired) ? (
                        <IslamicWisdomView onBack={() => navigate('/resources')} addHasanat={addHasanat} currentUser={currentUser} isPremium={isPremium || !trialExpired} onShowPremium={() => setShowPremiumGateway(true)} onOpenAdmin={() => navigate('/admin')} searchQuery={searchQuery} />
                      ) : (
                        <TrialExpiredPaywallModal
                          currentUser={currentUser}
                          featureName="Islamic Wisdom & Teachings"
                          onUnlocked={() => {
                            const updated = trialService.getStatus(currentUser);
                            setTrialState(updated);
                            setIsPremium(updated.isPremium);
                            setSubscriptionTier(updated.tier);
                            setPremiumActivatedAt(new Date());
                          }}
                          onOpenFullGateway={() => {
                            setPremiumGatewayFeature('Islamic Wisdom & Teachings');
                            setShowPremiumGateway(true);
                          }}
                          onContinueFree={() => navigate('/home')}
                          onClose={() => navigate('/home')}
                        />
                      )
                    } />
                    <Route path="/khatam-journey" element={
                      (isPremium || !trialExpired) ? (
                        <KhatamJourneyView onBack={() => navigate('/resources')} addHasanat={addHasanat} currentUser={currentUser} onOpenAdmin={() => navigate('/admin')} />
                      ) : (
                        <TrialExpiredPaywallModal
                          currentUser={currentUser}
                          featureName="Khatam Journey & Video Reflections"
                          onUnlocked={() => {
                            const updated = trialService.getStatus(currentUser);
                            setTrialState(updated);
                            setIsPremium(updated.isPremium);
                            setSubscriptionTier(updated.tier);
                            setPremiumActivatedAt(new Date());
                          }}
                          onOpenFullGateway={() => {
                            setPremiumGatewayFeature('Khatam Journey & Video Reflections');
                            setShowPremiumGateway(true);
                          }}
                          onContinueFree={() => navigate('/home')}
                          onClose={() => navigate('/home')}
                        />
                      )
                    } />
                    <Route path="/khatam_journey" element={
                      (isPremium || !trialExpired) ? (
                        <KhatamJourneyView onBack={() => navigate('/resources')} addHasanat={addHasanat} currentUser={currentUser} onOpenAdmin={() => navigate('/admin')} />
                      ) : (
                        <TrialExpiredPaywallModal
                          currentUser={currentUser}
                          featureName="Khatam Journey & Video Reflections"
                          onUnlocked={() => {
                            const updated = trialService.getStatus(currentUser);
                            setTrialState(updated);
                            setIsPremium(updated.isPremium);
                            setSubscriptionTier(updated.tier);
                            setPremiumActivatedAt(new Date());
                          }}
                          onOpenFullGateway={() => {
                            setPremiumGatewayFeature('Khatam Journey & Video Reflections');
                            setShowPremiumGateway(true);
                          }}
                          onContinueFree={() => navigate('/home')}
                          onClose={() => navigate('/home')}
                        />
                      )
                    } />
                    <Route path="/payment-success" element={<div className="py-20 text-center text-white text-sm font-bold">Confirming your Sanctuary Pass...</div>} />
                    <Route path="/payment/success" element={<div className="py-20 text-center text-white text-sm font-bold">Confirming your Sanctuary Pass...</div>} />
                    <Route path="/paytrust/success" element={<div className="py-20 text-center text-white text-sm font-bold">Confirming your Sanctuary Pass...</div>} />
                    <Route path="*" element={<Navigate to="/home" replace />} />
                  </Routes>
                </motion.div>
              </AnimatePresence>
            )}
          </div>
        </div>
      </main>

      {/* Right Rail: Quick Actions - Desktop */}
      <aside className="hidden xl:flex sticky top-0 h-screen shrink-0 w-20 bg-brand-sidebar border-l border-brand-border flex-col items-center py-8 gap-8 z-30">
        {[
          { icon: LayoutGrid, color: 'text-brand-primary', bg: 'bg-brand-primary/10', title: 'Dashboard', action: () => navigate('/home') },
          { icon: SettingsIcon, color: 'text-slate-400', bg: 'bg-white/5', title: 'Atmosphere Studio', action: () => navigate('/settings/theme') }
        ].map((item, i) => (
          <button 
            key={i} 
            onClick={item.action}
            title={item.title}
            className={`w-12 h-12 rounded-full ${item.bg} flex items-center justify-center ${item.color} cursor-pointer hover:border hover:border-brand-primary/20 hover:scale-110 transition-all active:scale-95`}
          >
            <item.icon size={20} />
          </button>
        ))}
        <div className="mt-auto flex flex-col items-center gap-4 text-[10px] text-brand-primary/40 font-mono vertical-text tracking-widest">
           HABIBI • ISIS WRISTS
        </div>
      </aside>

      {/* Mobile Sidebar with Staggered Entrance */}
      <AnimatePresence>
        {isSidebarOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }}
              onClick={() => setIsSidebarOpen(false)}
              className="fixed inset-0 bg-black/80 backdrop-blur-sm z-40 lg:hidden"
            />
            <motion.div 
              id="tour-mobile-drawer-content"
              initial={{ x: '-100%' }} 
              animate={{ x: 0 }} 
              exit={{ x: '-100%' }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="fixed inset-y-0 left-0 w-80 bg-brand-sidebar z-50 p-8 lg:hidden border-r border-brand-border flex flex-col justify-between overflow-y-auto"
            >
               <div>
                 <div className="flex justify-between items-center mb-8">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 bg-brand-primary rounded-xl flex items-center justify-center shadow-lg shadow-brand-primary/20">
                        <Moon size={18} className="fill-brand-depth text-brand-depth" />
                      </div>
                      <h2 className="text-xl font-bold text-white uppercase tracking-tighter">HABIBI</h2>
                    </div>
                    <button onClick={() => setIsSidebarOpen(false)} className="text-slate-400 hover:text-white p-2 cursor-pointer"><X size={22} /></button>
                 </div>
                 <motion.nav 
                   initial="hidden"
                   animate="visible"
                   variants={{
                     hidden: {},
                     visible: {
                       transition: {
                         staggerChildren: 0.035,
                         delayChildren: 0.05
                       }
                     }
                   }}
                   className="space-y-2"
                 >
                   {tabsWithCompanion.map((tab) => (
                     <motion.button
                       key={tab.id}
                       variants={{
                         hidden: { opacity: 0, x: -16 },
                         visible: { opacity: 1, x: 0, transition: { duration: 0.25 } }
                       }}
                       whileTap={{ scale: 0.96 }}
                       onClick={() => { navigate(`/${tab.id}`); setIsSidebarOpen(false); if (tab.id !== 'resources') setSelectedSurah(null); }}
                       className={`w-full flex items-center gap-4 px-4 py-3 rounded-2xl transition-all cursor-pointer ${activeTab === tab.id ? 'bg-brand-primary/20 text-brand-primary border border-brand-primary/30 font-bold' : 'text-slate-400 hover:text-white hover:bg-white/5 font-medium'}`}
                     >
                       <span>{tab.label}</span>
                     </motion.button>
                   ))}
                 </motion.nav>

                 <div className="mt-5 pt-4 border-t border-white/10 space-y-2.5">
                   <div className="flex items-center justify-between px-1">
                     <span className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                       <Sparkles size={13} className="text-brand-primary" />
                       Content Size
                     </span>
                     <span className="text-[11px] font-bold text-brand-primary uppercase">
                       {FONT_SIZE_OPTIONS.find(o => o.id === appFontSize)?.scale || '100%'}
                     </span>
                   </div>
                   <div className="grid grid-cols-2 gap-2">
                     {FONT_SIZE_OPTIONS.map((opt) => {
                       const isActive = appFontSize === opt.id;
                       return (
                         <button
                           key={opt.id}
                           type="button"
                           onClick={() => {
                             ThemeService.applyFontSize(opt.id);
                             setAppFontSize(opt.id);
                           }}
                           className={`min-h-[44px] px-3 py-2 rounded-xl border text-left transition-all cursor-pointer flex items-center justify-between ${
                             isActive
                               ? 'bg-brand-primary/20 border-brand-primary text-brand-primary font-bold shadow-sm'
                               : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10 font-medium'
                           }`}
                         >
                           <span className="text-xs truncate">{opt.label}</span>
                           <span className="text-[10px] opacity-80 font-mono shrink-0">{opt.scale}</span>
                         </button>
                       );
                     })}
                   </div>
                 </div>
               </div>

               <SponsorsDrawerSection onCloseDrawer={() => setIsSidebarOpen(false)} />
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Heads-up Top Notification Toast Banner (Non-intrusive, sleek top banner) */}
      <HeadsUpNotification />

      <WalkthroughTour 
        isOpen={showTour} 
        onClose={() => setShowTour(false)} 
        onNavigate={handleNavigate} 
        addHasanat={addHasanat} 
        onOpenDrawer={setIsSidebarOpen}
        isDrawerOpen={isSidebarOpen}
        userId={currentUser?.uid}
        canAccessPremium={isPremium || !trialExpired}
      />

      {/* Adhan Caller Modal with sacred caller voice, dynamic imagery & Du'a */}
      <AdhanCallerModal 
        isOpen={!!activeAdhanAlert}
        onClose={() => setActiveAdhanAlert(null)}
        prayerName={activeAdhanAlert?.prayerName || 'Prayer'}
        prayerTime={activeAdhanAlert?.prayerTime}
        preferredAdhanId={activeAdhanAlert?.preferredAdhanId}
        addHasanat={addHasanat}
        onNavigateToQibla={() => {
          setActiveAdhanAlert(null);
          navigate('/qibla');
        }}
      />

      {/* Tahajjud Vigil & Night Alarm Modal with Audio Chime & Du'a */}
      <TahajjudAlarmModal
        isOpen={!!activeTahajjudAlert}
        onClose={() => {
          TahajjudAlarmService.stopAlarm();
          setActiveTahajjudAlert(null);
        }}
        onNavigateToAdhkar={() => {
          navigate('/resources');
          setInitialResId('adhkar');
        }}
        addHasanat={addHasanat}
        alarmInfo={activeTahajjudAlert || undefined}
      />

      {/* Persistent Global Quran Audio Floating Player */}
      
      {/* Universal Search Modal (Surahs, Hadiths, Adhkar, Duas, Names) */}
      <UniversalSearchModal
        isOpen={showUniversalSearch}
        onClose={() => setShowUniversalSearch(false)}
        initialQuery={searchQuery}
        onNavigate={(tab, extra) => {
          if (tab === "resources") {
            navigate("/resources", { state: extra });
            if (extra?.resId) setInitialResId(extra.resId);
            if (extra?.selectedSurah) setSelectedSurah(extra.selectedSurah);
          } else {
            navigate("/" + tab, { state: extra });
          }
        }}
      />

      <GlobalQuranPlayerBar 
        isInSurahView={activeTab === 'resources' && !!selectedSurah}
        currentViewingSurahNumber={selectedSurah?.number || null}
        selectedReciter={selectedReciter}
        onReciterChange={setSelectedReciter}
        isPremium={isPremium || !trialExpired}
        onShowPremium={() => setShowPremiumGateway(true)}
      />

      <GlobalNavigationControls />

      <UniversalShareModal />

      {/* Habibi Voice Assistant Modal with Voice Commands (e.g. 'Habibi, show Qibla', 'Habibi, open Tasbih') */}
      <HabibiVoiceAssistantModal
        isOpen={showHabibiVoiceModal}
        onClose={() => setShowHabibiVoiceModal(false)}
        onExecuteCommand={handleExecuteVoiceCommand}
      />

      {/* APK / Web Pending PayTrust Verification Banner */}
      <AnimatePresence>
        {pendingCheckoutPrompt && !isPremium && (
          <div className="fixed inset-0 z-[260] bg-black/80 backdrop-blur-xl flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="w-full max-w-md rounded-3xl bg-[#0B1726] border border-amber-400/35 p-6 shadow-2xl space-y-4 text-left"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <span className="text-[10px] font-black uppercase tracking-widest text-amber-400">
                    PayTrust Checkout Verification
                  </span>
                  <h3 className="text-lg font-black text-white">
                    {pendingCheckoutPrompt.title}
                  </h3>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Once your <strong className="text-amber-300">{pendingCheckoutPrompt.price} USD</strong> ({pendingCheckoutPrompt.daysGranted} Days) payment finishes in PayTrust, return here and verify status or paste your PayTrust transaction reference.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    localStorage.removeItem(PENDING_CHECKOUT_KEY);
                    setPendingCheckoutPrompt(null);
                    setCheckoutFeedback(null);
                  }}
                  className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white cursor-pointer"
                  aria-label="Cancel checkout verification"
                >
                  <X size={16} />
                </button>
              </div>

              {checkoutFeedback && (
                <div className="p-3 rounded-xl bg-amber-500/15 border border-amber-400/30 text-xs text-amber-200">
                  {checkoutFeedback}
                </div>
              )}

              <button
                type="button"
                disabled={checkoutCheckLoading}
                onClick={async () => {
                  setCheckoutFeedback(null);
                  const res = await checkServerCheckoutStatus(pendingCheckoutPrompt.checkoutToken);
                  if (res?.status === 'paid') {
                    applyConfirmedPayment({
                      txRef: res.transactionId || pendingCheckoutPrompt.checkoutToken,
                      amount: res.amount ?? pendingCheckoutPrompt.amount,
                      planId: res.planId ?? pendingCheckoutPrompt.planId,
                      tier: res.tier ?? pendingCheckoutPrompt.tier,
                      expiresAt: res.expiresAt,
                      activatedAt: res.activatedAt,
                    });
                  } else if (res?.status === 'cancelled' || res?.status === 'failed') {
                    localStorage.removeItem(PENDING_CHECKOUT_KEY);
                    setPendingCheckoutPrompt(null);
                  } else {
                    setCheckoutFeedback('Payment has not been confirmed by PayTrust yet. Complete checkout or enter your receipt reference below.');
                  }
                }}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 hover:brightness-110 text-brand-depth font-black text-xs uppercase tracking-wider cursor-pointer disabled:opacity-60"
              >
                {checkoutCheckLoading ? 'Checking PayTrust...' : 'Check Payment Status'}
              </button>

              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (!checkoutRefInput.trim()) return;
                  setCheckoutCheckLoading(true);
                  setCheckoutFeedback(null);
                  try {
                    const confirmRes = await verifyCheckoutWithReference(
                      pendingCheckoutPrompt.checkoutToken,
                      checkoutRefInput.trim()
                    );
                    if (confirmRes?.success && confirmRes.status === 'paid') {
                      applyConfirmedPayment({
                        txRef: confirmRes.transactionId || checkoutRefInput.trim(),
                        amount: confirmRes.amount ?? pendingCheckoutPrompt.amount,
                        planId: confirmRes.planId ?? pendingCheckoutPrompt.planId,
                        tier: confirmRes.tier ?? pendingCheckoutPrompt.tier,
                        expiresAt: confirmRes.expiresAt,
                        activatedAt: confirmRes.activatedAt,
                      });
                    } else {
                      setCheckoutFeedback(confirmRes?.message || 'Could not confirm that transaction reference yet.');
                    }
                  } finally {
                    setCheckoutCheckLoading(false);
                  }
                }}
                className="space-y-2 pt-2 border-t border-white/10"
              >
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                  PayTrust Receipt / Transaction Reference (if not redirected automatically)
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={checkoutRefInput}
                    onChange={(e) => setCheckoutRefInput(e.target.value)}
                    placeholder="Enter PayTrust Receipt ID..."
                    className="flex-1 px-3 py-2.5 rounded-xl bg-black/50 border border-white/15 text-xs text-white placeholder-slate-500 outline-none focus:border-amber-400 font-mono"
                  />
                  <button
                    type="submit"
                    disabled={checkoutCheckLoading || checkoutRefInput.trim().length < 6}
                    className="px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs uppercase tracking-wider cursor-pointer disabled:opacity-50"
                  >
                    Verify
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Mobile Floating Bottom Navigation Dock (Optimized for all phone screen sizes) */}
      <nav 
        id="tour-mobile-dock"
        aria-label="Mobile Navigation"
        className="md:hidden fixed bottom-2.5 left-2.5 right-2.5 z-40 bg-brand-sidebar/95 backdrop-blur-2xl border border-white/10 rounded-2xl px-1.5 py-1.5 shadow-2xl shadow-black/80 grid grid-cols-6 gap-0.5 pb-safe"
      >
        {[
          { id: 'home', label: 'Home', icon: Home },
          { id: 'resources', label: 'Library', icon: BookOpen },
          { id: 'market', label: 'Market', icon: ShoppingBag },
          { id: 'companion', label: 'Aliyah', icon: Sparkles },
          { id: 'ummah', label: 'Ummah', icon: Users },
          { id: 'profile', label: 'Profile', icon: UserIcon }
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id || (tab.id === 'resources' && activeTab === 'bookmarks');
          return (
            <button
              key={tab.id}
              id={`tour-nav-${tab.id}`}
              onClick={() => {
                navigate(`/${tab.id}`);
                if (tab.id !== 'resources') setSelectedSurah(null);
              }}
              className={`flex flex-col items-center justify-center min-h-[48px] py-1.5 px-1 rounded-xl transition-all relative min-w-0 ${
                isActive 
                  ? 'text-brand-primary font-bold' 
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {isActive && (
                <motion.div 
                  layoutId="activeTabMobileIndicator"
                  className="absolute inset-0 bg-brand-primary/15 rounded-xl border border-brand-primary/25"
                  transition={{ type: "spring", stiffness: 400, damping: 30 }}
                />
              )}
              <Icon size={19} className="relative z-10 shrink-0" />
              <span className="text-[10px] leading-tight mt-0.5 tracking-tight relative z-10 font-semibold whitespace-nowrap truncate max-w-full">{tab.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}

