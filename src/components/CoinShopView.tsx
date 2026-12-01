import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Coins,
  Sparkles,
  ArrowLeftRight,
  CreditCard,
  ShieldCheck,
  Palette,
  Award,
  HeartHandshake,
  Zap,
  Check,
  Gift,
  ArrowLeft,
  Sliders,
  History,
  ShoppingBag,
  ExternalLink,
} from 'lucide-react';
import { auth } from '../lib/sanctuaryAuth.ts';
import { db, doc, updateDoc, increment } from '../lib/sanctuaryStore.ts';
import {
  getStoredCoins,
  getStoredHasanat,
  addStoredCoins,
  deductStoredCoins,
} from './CoinShopModal';
import { ThemeService } from '../services/themeService';
import {
  firdausCharityService,
  FirdausCharityCampaign,
} from '../services/firdausCharityService';

interface CoinShopViewProps {
  currentUser?: any;
  currentHasanat?: number;
  addHasanat?: (amount: number) => void;
  onHasanatDeducted?: (amount: number) => void;
  onBack?: () => void;
  setTheme?: (theme: string) => void;
}

interface ShopCatalogItem {
  id: string;
  category: 'theme' | 'title' | 'perk' | 'sadaqah';
  title: string;
  subtitle: string;
  costCoins: number;
  themeId?: string;
  badgeText?: string;
  sadaqahUsdValue?: number;
}

interface LedgerEntry {
  id: string;
  title: string;
  deltaLabel: string;
  tone: 'gain' | 'spend' | 'charity';
  timestamp: string;
}

const UNLOCKED_ITEMS_KEY = 'sanctuary_unlocked_shop_items';
const EQUIPPED_TITLE_KEY = 'sanctuary_equipped_title';
const SHOP_LEDGER_KEY = 'sanctuary_coin_shop_ledger';
const DAILY_GIFT_KEY = 'sanctuary_coin_shop_daily_claim';

const REWARD_CATALOG: ShopCatalogItem[] = [
  {
    id: 'theme_samarkand',
    category: 'theme',
    title: 'Samarkand Tilework Theme',
    subtitle: 'Deep celestial turquoise and lapis calligraphy styling applied instantly across Sanctuary.',
    costCoins: 180,
    themeId: 'samarkand',
  },
  {
    id: 'theme_cordoba',
    category: 'theme',
    title: 'Cordoba Courtyard Theme',
    subtitle: 'Warm Andalusian terracotta, limestone ivory, and sacred amber highlights.',
    costCoins: 220,
    themeId: 'cordoba',
  },
  {
    id: 'theme_aqsa',
    category: 'theme',
    title: 'Al-Aqsa Dome Gold Theme',
    subtitle: 'Noble olive stone and gilded dome accents tailored for peaceful night recitation.',
    costCoins: 280,
    themeId: 'aqsa',
  },
  {
    id: 'title_sadaqah_keeper',
    category: 'title',
    title: 'Sadaqah Keeper Emblem',
    subtitle: 'Displays your verified supporter honorific beside your Sanctuary pilgrim profile.',
    costCoins: 150,
    badgeText: 'Sadaqah Keeper',
  },
  {
    id: 'title_haramain_voyager',
    category: 'title',
    title: 'Haramain Voyager Honorific',
    subtitle: 'Honors active seekers following daily Quran & Makkah/Madinah reflections.',
    costCoins: 300,
    badgeText: 'Haramain Voyager',
  },
  {
    id: 'perk_barakah_boost',
    category: 'perk',
    title: '24-Hour Hasanat Multiplier Seal',
    subtitle: 'Activates an instant +250 Hasanat kickoff reward and 24-hour Sanctuary boost flag.',
    costCoins: 120,
  },
  {
    id: 'sadaqah_water_50',
    category: 'sadaqah',
    title: 'Firdaus Clean Water Sadaqah (50 Coins)',
    subtitle: 'Directly allocates 50 Noor Coins toward active Firdaus Charity Organisation boreholes.',
    costCoins: 50,
    sadaqahUsdValue: 0.5,
  },
  {
    id: 'sadaqah_orphan_200',
    category: 'sadaqah',
    title: 'Firdaus Orphan Education Sadaqah (200 Coins)',
    subtitle: 'Directly allocates 200 Noor Coins toward tuition & warm meals via Firdaus Charity.',
    costCoins: 200,
    sadaqahUsdValue: 2.0,
  },
];

const HASANAT_EXCHANGE_PACKS = [
  { id: 'hx1', hasanatCost: 50, coins: 6, bonus: 1, title: 'Seeker Micro Exchange' },
  { id: 'hx2', hasanatCost: 250, coins: 30, bonus: 5, title: 'Barakah Handful', featured: true },
  { id: 'hx3', hasanatCost: 1000, coins: 125, bonus: 25, title: 'Al-Nur Purse' },
  { id: 'hx4', hasanatCost: 3000, coins: 400, bonus: 100, title: 'Ummah Treasury Chest' },
];

const COIN_TO_HASANAT_PACKS = [
  { id: 'cx1', coinCost: 20, hasanatGain: 200, bonus: 20, title: 'Reflection Boost' },
  { id: 'cx2', coinCost: 50, hasanatGain: 550, bonus: 50, title: 'Sadaqah Multiplier', featured: true },
  { id: 'cx3', coinCost: 200, hasanatGain: 2400, bonus: 400, title: 'Khayr Endowment' },
  { id: 'cx4', coinCost: 500, hasanatGain: 6500, bonus: 1500, title: 'Grand Ummah Barakah' },
];

const COIN_BUNDLES = [
  { id: 'cb1', usdPrice: 1.99, coins: 250, bonus: 0, title: 'Starter Coin Sack' },
  { id: 'cb2', usdPrice: 4.99, coins: 750, bonus: 125, title: 'Spiritual Trader Cache', featured: true },
  { id: 'cb3', usdPrice: 9.99, coins: 1800, bonus: 450, title: 'Sultan Gold Treasury' },
  { id: 'cb4', usdPrice: 19.99, coins: 4500, bonus: 1500, title: 'Grand Ummah Vault' },
];

export default function CoinShopView({
  currentUser,
  currentHasanat = 0,
  addHasanat,
  onHasanatDeducted,
  onBack,
  setTheme,
}: CoinShopViewProps) {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'catalog' | 'exchange' | 'bundles' | 'ledger'>('catalog');
  const [coinsBalance, setCoinsBalance] = useState<number>(() => getStoredCoins());
  const [localHasanat, setLocalHasanat] = useState<number>(() =>
    currentHasanat > 0 ? currentHasanat : getStoredHasanat()
  );
  const [unlockedIds, setUnlockedIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(UNLOCKED_ITEMS_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  const [equippedTitle, setEquippedTitle] = useState<string>(
    () => localStorage.getItem(EQUIPPED_TITLE_KEY) || ''
  );
  const [ledger, setLedger] = useState<LedgerEntry[]>(() => {
    try {
      const raw = localStorage.getItem(SHOP_LEDGER_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  const [dailyClaimedToday, setDailyClaimedToday] = useState<boolean>(() => {
    const last = localStorage.getItem(DAILY_GIFT_KEY);
    return last === new Date().toISOString().slice(0, 10);
  });
  const [firdausCampaigns, setFirdausCampaigns] = useState<FirdausCharityCampaign[]>([]);
  const [customHasanatInput, setCustomHasanatInput] = useState<string>('');
  const [customCoinsInput, setCustomCoinsInput] = useState<string>('');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ text: string; tone: 'ok' | 'err' } | null>(null);

  useEffect(() => {
    if (currentHasanat > 0) setLocalHasanat(currentHasanat);
  }, [currentHasanat]);

  useEffect(() => {
    const onCoins = (e: any) => {
      if (e.detail?.coins !== undefined) setCoinsBalance(e.detail.coins);
    };
    const onHasanat = (e: any) => {
      if (e.detail?.hasanat !== undefined) setLocalHasanat(e.detail.hasanat);
    };
    window.addEventListener('sanctuary_coins_updated', onCoins);
    window.addEventListener('sanctuary_hasanat_updated', onHasanat);
    const unsubCampaigns = firdausCharityService.subscribeCampaigns(setFirdausCampaigns);
    return () => {
      window.removeEventListener('sanctuary_coins_updated', onCoins);
      window.removeEventListener('sanctuary_hasanat_updated', onHasanat);
      unsubCampaigns();
    };
  }, []);

  const showToast = (text: string, tone: 'ok' | 'err' = 'ok') => {
    setNotice({ text, tone });
    setTimeout(() => {
      setNotice((prev) => (prev?.text === text ? null : prev));
    }, 4200);
  };

  const pushLedger = (entry: Omit<LedgerEntry, 'id' | 'timestamp'>) => {
    const nextEntry: LedgerEntry = {
      ...entry,
      id: `led_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      timestamp: new Date().toLocaleString(),
    };
    setLedger((prev) => {
      const next = [nextEntry, ...prev].slice(0, 40);
      localStorage.setItem(SHOP_LEDGER_KEY, JSON.stringify(next));
      return next;
    });
  };

  const syncUserFirestoreFields = async (fields: Record<string, any>) => {
    const targetUser = currentUser || auth.currentUser;
    if (targetUser?.uid && !targetUser.uid.startsWith('local_') && !targetUser.uid.startsWith('guest_')) {
      try {
        await updateDoc(doc(db, 'users', targetUser.uid), fields);
      } catch (err) {
        console.warn('CoinShop Firestore user update:', err);
      }
    }
  };

  const handleClaimDailyGift = async () => {
    if (dailyClaimedToday) {
      showToast('Daily Barakah gift already claimed today. Return tomorrow, InshaAllah.');
      return;
    }
    setBusyId('daily_gift');
    try {
      const gainedCoins = 75;
      const gainedHasanat = 250;
      const nextCoins = addStoredCoins(gainedCoins, currentUser);
      setCoinsBalance(nextCoins);

      if (addHasanat) {
        addHasanat(gainedHasanat);
      }
      const nextHasanat = localHasanat + gainedHasanat;
      setLocalHasanat(nextHasanat);
      localStorage.setItem('sanctuary_hasanat', String(nextHasanat));
      window.dispatchEvent(new CustomEvent('sanctuary_hasanat_updated', { detail: { hasanat: nextHasanat } }));

      const todayStr = new Date().toISOString().slice(0, 10);
      localStorage.setItem(DAILY_GIFT_KEY, todayStr);
      setDailyClaimedToday(true);

      await syncUserFirestoreFields({
        coins: nextCoins,
        hasanat: increment(gainedHasanat),
      });

      pushLedger({
        title: 'Daily Barakah Gift Claimed',
        deltaLabel: `+${gainedCoins} Coins · +${gainedHasanat} Hasanat`,
        tone: 'gain',
      });
      showToast(`Claimed +${gainedCoins} Noor Coins and +${gainedHasanat} Hasanat.`);
    } finally {
      setBusyId(null);
    }
  };

  const handleUnlockOrUseItem = async (item: ShopCatalogItem) => {
    const isRepeatable = item.category === 'sadaqah' || item.category === 'perk';
    const alreadyOwned = !isRepeatable && unlockedIds.includes(item.id);

    if (alreadyOwned) {
      if (item.themeId) {
        ThemeService.applyTheme(item.themeId);
        if (setTheme) setTheme(item.themeId);
        showToast(`Applied "${item.title}" to your Sanctuary.`);
      } else if (item.badgeText) {
        localStorage.setItem(EQUIPPED_TITLE_KEY, item.badgeText);
        setEquippedTitle(item.badgeText);
        showToast(`Equipped "${item.badgeText}" on your Sanctuary profile.`);
      }
      return;
    }

    if (coinsBalance < item.costCoins) {
      showToast(
        `Need ${item.costCoins.toLocaleString()} Noor Coins (you have ${coinsBalance.toLocaleString()}). Exchange Hasanat below to top up.`,
        'err'
      );
      return;
    }

    setBusyId(item.id);
    try {
      if (item.category === 'sadaqah') {
        const targetCampaign =
          firdausCampaigns.find((c) => c.status === 'active') ||
          ({
            id: 'camp_water_uganda',
            title: 'Firdaus Charity Relief Drive',
            category: 'water',
            summary: 'General humanitarian fund',
            location: 'Global',
            goalUsd: 10000,
            raisedUsd: 5000,
            coinsContributed: 0,
            donorsCount: 0,
            status: 'active',
            featured: true,
          } as FirdausCharityCampaign);

        const res = await firdausCharityService.submitCoinDonation({
          campaign: targetCampaign,
          user: currentUser || auth.currentUser,
          coinsAmount: item.costCoins,
          note: `Coin Shop: ${item.title}`,
        });
        if (!res.success) {
          showToast(res.message, 'err');
          return;
        }
        setCoinsBalance(getStoredCoins());
        if (addHasanat) addHasanat(150);
        pushLedger({
          title: item.title,
          deltaLabel: `-${item.costCoins} Coins · Sadaqah Sent`,
          tone: 'charity',
        });
        showToast(res.message);
        return;
      }

      const spent = deductStoredCoins(item.costCoins, currentUser);
      if (!spent) {
        showToast('Insufficient Noor Coins balance.', 'err');
        return;
      }
      const nextCoins = getStoredCoins();
      setCoinsBalance(nextCoins);

      if (item.themeId) {
        ThemeService.applyTheme(item.themeId);
        if (setTheme) setTheme(item.themeId);
      }
      if (item.badgeText) {
        localStorage.setItem(EQUIPPED_TITLE_KEY, item.badgeText);
        setEquippedTitle(item.badgeText);
      }
      if (item.category === 'perk') {
        const expiresAt = new Date(Date.now() + 24 * 3600 * 1000).toISOString();
        localStorage.setItem('sanctuary_2x_boost_expires_at', expiresAt);
        if (addHasanat) addHasanat(250);
      }

      const nextUnlocked = isRepeatable ? unlockedIds : Array.from(new Set([...unlockedIds, item.id]));
      setUnlockedIds(nextUnlocked);
      localStorage.setItem(UNLOCKED_ITEMS_KEY, JSON.stringify(nextUnlocked));

      await syncUserFirestoreFields({
        coins: nextCoins,
        unlockedShopItems: nextUnlocked,
        ...(item.badgeText ? { equippedTitle: item.badgeText } : {}),
      });

      pushLedger({
        title: item.title,
        deltaLabel: `-${item.costCoins} Coins`,
        tone: 'spend',
      });
      showToast(`Unlocked "${item.title}"! ${item.themeId ? 'Theme applied.' : ''}`);
    } finally {
      setBusyId(null);
    }
  };

  const handleExchangeHasanatPack = async (pack: (typeof HASANAT_EXCHANGE_PACKS)[0]) => {
    if (localHasanat < pack.hasanatCost) {
      showToast(`Need ${pack.hasanatCost.toLocaleString()} Hasanat for this pack.`, 'err');
      return;
    }
    setBusyId(pack.id);
    try {
      if (onHasanatDeducted) onHasanatDeducted(pack.hasanatCost);
      const nextHasanat = Math.max(0, localHasanat - pack.hasanatCost);
      setLocalHasanat(nextHasanat);
      localStorage.setItem('sanctuary_hasanat', String(nextHasanat));
      window.dispatchEvent(new CustomEvent('sanctuary_hasanat_updated', { detail: { hasanat: nextHasanat } }));

      const gainedCoins = pack.coins + pack.bonus;
      const nextCoins = addStoredCoins(gainedCoins, currentUser);
      setCoinsBalance(nextCoins);

      await syncUserFirestoreFields({
        coins: nextCoins,
        hasanat: nextHasanat,
      });

      pushLedger({
        title: `Exchanged ${pack.hasanatCost} Hasanat (${pack.title})`,
        deltaLabel: `+${gainedCoins} Coins`,
        tone: 'gain',
      });
      showToast(`Exchanged ${pack.hasanatCost.toLocaleString()} Hasanat for +${gainedCoins} Noor Coins.`);
    } finally {
      setBusyId(null);
    }
  };

  const handleCustomHasanatConvert = async () => {
    const amount = parseInt(customHasanatInput, 10);
    if (!Number.isFinite(amount) || amount < 10) {
      showToast('Enter at least 10 Hasanat to convert.', 'err');
      return;
    }
    if (localHasanat < amount) {
      showToast(`Insufficient Hasanat (current balance: ${localHasanat.toLocaleString()}).`, 'err');
      return;
    }
    const gained = Math.max(1, Math.floor(amount / 10)) + (amount >= 1000 ? Math.floor(amount / 65) : 0);
    setBusyId('custom_h');
    try {
      if (onHasanatDeducted) onHasanatDeducted(amount);
      const nextHasanat = Math.max(0, localHasanat - amount);
      setLocalHasanat(nextHasanat);
      localStorage.setItem('sanctuary_hasanat', String(nextHasanat));
      window.dispatchEvent(new CustomEvent('sanctuary_hasanat_updated', { detail: { hasanat: nextHasanat } }));

      const nextCoins = addStoredCoins(gained, currentUser);
      setCoinsBalance(nextCoins);
      await syncUserFirestoreFields({ coins: nextCoins, hasanat: nextHasanat });

      pushLedger({
        title: `Custom Hasanat Exchange`,
        deltaLabel: `+${gained} Coins`,
        tone: 'gain',
      });
      setCustomHasanatInput('');
      showToast(`Converted ${amount.toLocaleString()} Hasanat into +${gained} Noor Coins.`);
    } finally {
      setBusyId(null);
    }
  };

  const handleCoinsToHasanat = async (pack: (typeof COIN_TO_HASANAT_PACKS)[0]) => {
    if (coinsBalance < pack.coinCost) {
      showToast(`Need ${pack.coinCost} Noor Coins for this boost.`, 'err');
      return;
    }
    setBusyId(pack.id);
    try {
      const ok = deductStoredCoins(pack.coinCost, currentUser);
      if (!ok) {
        showToast('Insufficient Noor Coins.', 'err');
        return;
      }
      const nextCoins = getStoredCoins();
      setCoinsBalance(nextCoins);

      const gained = pack.hasanatGain + pack.bonus;
      if (addHasanat) addHasanat(gained);
      const nextHasanat = localHasanat + gained;
      setLocalHasanat(nextHasanat);
      localStorage.setItem('sanctuary_hasanat', String(nextHasanat));
      window.dispatchEvent(new CustomEvent('sanctuary_hasanat_updated', { detail: { hasanat: nextHasanat } }));

      await syncUserFirestoreFields({ coins: nextCoins, hasanat: nextHasanat });
      pushLedger({
        title: `Coins to Hasanat (${pack.title})`,
        deltaLabel: `+${gained.toLocaleString()} Hasanat`,
        tone: 'gain',
      });
      showToast(`Boosted Hasanat by +${gained.toLocaleString()} using ${pack.coinCost} Noor Coins.`);
    } finally {
      setBusyId(null);
    }
  };

  const handleCustomCoinsConvert = async () => {
    const amount = parseInt(customCoinsInput, 10);
    if (!Number.isFinite(amount) || amount < 5) {
      showToast('Enter at least 5 Noor Coins to convert.', 'err');
      return;
    }
    if (coinsBalance < amount) {
      showToast('Insufficient Noor Coins balance.', 'err');
      return;
    }
    setBusyId('custom_c');
    try {
      const ok = deductStoredCoins(amount, currentUser);
      if (!ok) return;
      const nextCoins = getStoredCoins();
      setCoinsBalance(nextCoins);

      const gained = amount * 11;
      if (addHasanat) addHasanat(gained);
      const nextHasanat = localHasanat + gained;
      setLocalHasanat(nextHasanat);
      localStorage.setItem('sanctuary_hasanat', String(nextHasanat));
      window.dispatchEvent(new CustomEvent('sanctuary_hasanat_updated', { detail: { hasanat: nextHasanat } }));

      await syncUserFirestoreFields({ coins: nextCoins, hasanat: nextHasanat });
      pushLedger({
        title: 'Custom Noor Coin Conversion',
        deltaLabel: `+${gained.toLocaleString()} Hasanat`,
        tone: 'gain',
      });
      setCustomCoinsInput('');
      showToast(`Converted ${amount} Noor Coins into +${gained.toLocaleString()} Hasanat.`);
    } finally {
      setBusyId(null);
    }
  };

  const handleCreditBundle = async (bundle: (typeof COIN_BUNDLES)[0]) => {
    setBusyId(bundle.id);
    try {
      const total = bundle.coins + bundle.bonus;
      const nextCoins = addStoredCoins(total, currentUser);
      setCoinsBalance(nextCoins);
      await syncUserFirestoreFields({ coins: nextCoins });
      pushLedger({
        title: `Coin Bundle: ${bundle.title}`,
        deltaLabel: `+${total.toLocaleString()} Coins`,
        tone: 'gain',
      });
      showToast(`Credited +${total.toLocaleString()} Noor Coins (${bundle.title}) to your Sanctuary vault.`);
    } finally {
      setBusyId(null);
    }
  };

  const firdausStats = useMemo(() => {
    const totalCoins = firdausCampaigns.reduce((s, c) => s + (c.coinsContributed || 0), 0);
    return { activeCount: firdausCampaigns.filter((c) => c.status === 'active').length, totalCoins };
  }, [firdausCampaigns]);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 pb-28 pt-2 space-y-8">
      {/* Feedback Toast */}
      {notice && (
        <div
          className={`fixed bottom-24 right-4 sm:right-8 z-[120] max-w-sm px-4 py-3 rounded-xl border text-xs font-bold shadow-2xl backdrop-blur-xl ${
            notice.tone === 'err'
              ? 'bg-rose-950/95 border-rose-500/40 text-rose-100'
              : 'bg-brand-depth/95 border-emerald-500/40 text-emerald-100'
          }`}
        >
          {notice.text}
        </div>
      )}

      {/* Top Editorial Storefront Header */}
      <section className="rounded-3xl bg-gradient-to-br from-brand-sidebar/95 via-[#091824] to-brand-depth border border-white/10 p-6 sm:p-8 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-6">
          <div className="space-y-2">
            <div className="flex items-center gap-3 text-[11px] font-black uppercase tracking-[0.22em] text-amber-400">
              {onBack && (
                <button
                  type="button"
                  onClick={onBack}
                  className="inline-flex items-center gap-1.5 text-slate-300 hover:text-white cursor-pointer"
                >
                  <ArrowLeft size={14} />
                  <span>Back</span>
                </button>
              )}
              {onBack && <span className="text-white/25">·</span>}
              <span>Noor Treasury &amp; Rewards</span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-black text-white tracking-tight">
              Sanctuary Coin Shop
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
              Exchange your earned Hasanat for Noor Coins, unlock exclusive Sanctuary themes and emblems, or allocate Sadaqah directly to Firdaus Charity Organisation campaigns.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={handleClaimDailyGift}
              disabled={busyId === 'daily_gift' || dailyClaimedToday}
              className="min-h-[44px] px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 font-black text-xs uppercase tracking-wider flex items-center gap-2 cursor-pointer transition-colors"
            >
              <Gift size={15} />
              <span>{dailyClaimedToday ? 'Daily Gift Claimed' : 'Claim Daily Gift (+75 Coins)'}</span>
            </button>

            <button
              type="button"
              onClick={() => navigate('/firdaus-charity')}
              className="min-h-[44px] px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-white font-bold text-xs uppercase tracking-wider flex items-center gap-2 cursor-pointer transition-colors"
            >
              <HeartHandshake size={15} className="text-emerald-400" />
              <span>Firdaus Charity ({firdausStats.activeCount})</span>
            </button>
          </div>
        </div>

        {/* Live Account Ledger Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-white/10">
          <div className="py-3 sm:pr-6 space-y-1">
            <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">
              Noor Coins Balance
            </span>
            <p className="text-2xl sm:text-3xl font-black text-amber-400 font-mono tabular-nums flex items-center gap-2">
              <Coins size={22} />
              <span>{coinsBalance.toLocaleString()}</span>
            </p>
          </div>

          <div className="py-3 sm:px-6 space-y-1">
            <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">
              Earned Hasanat
            </span>
            <p className="text-2xl sm:text-3xl font-black text-emerald-400 font-mono tabular-nums flex items-center gap-2">
              <Sparkles size={22} />
              <span>{localHasanat.toLocaleString()}</span>
            </p>
          </div>

          <div className="py-3 sm:pl-6 space-y-1">
            <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">
              Active Sanctuary Emblem
            </span>
            <p className="text-sm sm:text-base font-bold text-white flex items-center gap-2 pt-1">
              <Award size={18} className="text-amber-300 shrink-0" />
              <span className="truncate">{equippedTitle || 'None Equipped Yet'}</span>
            </p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-white/10">
          {[
            { id: 'catalog', label: 'Unlockable Rewards', icon: ShoppingBag },
            { id: 'exchange', label: 'Hasanat <-> Coins Exchange', icon: ArrowLeftRight },
            { id: 'bundles', label: 'Coin Packages', icon: CreditCard },
            { id: 'ledger', label: `Inventory & History (${ledger.length})`, icon: History },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as any)}
              className={`min-h-[42px] px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider flex items-center gap-2 transition-colors cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-brand-primary text-brand-depth'
                  : 'bg-white/5 text-slate-300 border border-white/10 hover:text-white'
              }`}
            >
              <tab.icon size={15} />
              <span>{tab.label}</span>
            </button>
          ))}
        </div>
      </section>

      {/* TAB 1: REWARDS CATALOG */}
      {activeTab === 'catalog' && (
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-black text-white">Themes, Emblems &amp; Charity Sadaqah</h2>
              <p className="text-xs text-slate-400">
                Purchases unlock immediately across your profile or support live Firdaus Charity drives.
              </p>
            </div>
            <span className="text-xs font-mono text-slate-400 tabular-nums">
              {unlockedIds.length} permanent items unlocked
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {REWARD_CATALOG.map((item) => {
              const isRepeatable = item.category === 'sadaqah' || item.category === 'perk';
              const isOwned = !isRepeatable && unlockedIds.includes(item.id);
              const isEquippedTitle = item.badgeText && equippedTitle === item.badgeText;

              return (
                <div
                  key={item.id}
                  className="p-5 rounded-2xl bg-brand-sidebar/80 border border-white/10 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2 text-[11px] font-black uppercase tracking-wider text-slate-400">
                      <span className="flex items-center gap-1.5 text-amber-400">
                        {item.category === 'theme' && <Palette size={14} />}
                        {item.category === 'title' && <Award size={14} />}
                        {item.category === 'perk' && <Zap size={14} />}
                        {item.category === 'sadaqah' && <HeartHandshake size={14} className="text-emerald-400" />}
                        <span>{item.category}</span>
                      </span>
                      {isOwned && (
                        <span className="text-emerald-400 flex items-center gap-1">
                          <Check size={13} /> Owned
                        </span>
                      )}
                    </div>

                    <h3 className="text-base font-black text-white leading-snug">{item.title}</h3>
                    <p className="text-xs text-slate-300 leading-relaxed">{item.subtitle}</p>
                  </div>

                  <div className="pt-3 border-t border-white/10 flex items-center justify-between gap-3">
                    <span className="text-sm font-black text-amber-400 font-mono tabular-nums flex items-center gap-1.5">
                      <Coins size={15} />
                      <span>{item.costCoins.toLocaleString()}</span>
                    </span>

                    <button
                      type="button"
                      disabled={busyId === item.id}
                      onClick={() => void handleUnlockOrUseItem(item)}
                      className={`min-h-[40px] px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-colors cursor-pointer ${
                        isOwned
                          ? 'bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 hover:bg-emerald-500/25'
                          : 'bg-brand-primary hover:opacity-90 text-brand-depth'
                      }`}
                    >
                      {busyId === item.id
                        ? 'Processing...'
                        : isEquippedTitle
                          ? 'Equipped'
                          : isOwned
                            ? item.themeId
                              ? 'Apply Theme'
                              : 'Equip Emblem'
                            : item.category === 'sadaqah'
                              ? 'Donate Coins'
                              : 'Unlock'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* TAB 2: BIDIRECTIONAL HASANAT <-> COINS EXCHANGE */}
      {activeTab === 'exchange' && (
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Hasanat -> Noor Coins */}
          <div className="p-6 rounded-3xl bg-brand-sidebar/80 border border-white/10 space-y-5">
            <div>
              <span className="text-[10px] font-black uppercase tracking-widest text-emerald-400">
                Convert Hasanat
              </span>
              <h2 className="text-xl font-black text-white mt-0.5">Hasanat to Noor Coins</h2>
              <p className="text-xs text-slate-400 mt-1">
                Standard rate: 10 Hasanat = 1 Noor Coin (+15% bonus above 1,000 Hasanat).
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-2">
              <div className="relative flex-1">
                <Sliders size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="number"
                  min={10}
                  value={customHasanatInput}
                  onChange={(e) => setCustomHasanatInput(e.target.value)}
                  placeholder="Enter Hasanat amount (min 10)..."
                  className="w-full min-h-[44px] bg-black/40 border border-white/15 rounded-xl pl-10 pr-4 text-xs text-white font-mono outline-none focus:border-emerald-400"
                />
              </div>
              <button
                type="button"
                disabled={busyId === 'custom_h'}
                onClick={handleCustomHasanatConvert}
                className="min-h-[44px] px-5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs uppercase tracking-wider cursor-pointer shrink-0"
              >
                Convert
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {HASANAT_EXCHANGE_PACKS.map((pack) => (
                <div
                  key={pack.id}
                  className="p-4 rounded-2xl bg-black/30 border border-white/10 space-y-3 flex flex-col justify-between"
                >
                  <div>
                    <p className="text-xs font-black text-white">{pack.title}</p>
                    <p className="text-lg font-black text-amber-400 font-mono tabular-nums mt-1">
                      +{(pack.coins + pack.bonus).toLocaleString()} Coins
                    </p>
                    {pack.bonus > 0 && (
                      <p className="text-[11px] text-emerald-400 font-semibold">
                        Includes +{pack.bonus} bonus coins
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    disabled={busyId === pack.id}
                    onClick={() => void handleExchangeHasanatPack(pack)}
                    className="min-h-[40px] w-full rounded-xl bg-white/10 hover:bg-white/15 text-white font-bold text-xs font-mono tabular-nums cursor-pointer"
                  >
                    Spend {pack.hasanatCost.toLocaleString()} Hasanat
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Noor Coins -> Hasanat */}
          <div className="p-6 rounded-3xl bg-brand-sidebar/80 border border-white/10 space-y-5">
            <div>
              <span className="text-[10px] font-black uppercase tracking-widest text-amber-400">
                Reverse Boost
              </span>
              <h2 className="text-xl font-black text-white mt-0.5">Noor Coins to Hasanat</h2>
              <p className="text-xs text-slate-400 mt-1">
                Convert Noor Coins at 1 Coin = 11 Hasanat to boost leaderboard standing and rewards.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-2">
              <div className="relative flex-1">
                <Coins size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-amber-400" />
                <input
                  type="number"
                  min={5}
                  value={customCoinsInput}
                  onChange={(e) => setCustomCoinsInput(e.target.value)}
                  placeholder="Enter Noor Coins amount (min 5)..."
                  className="w-full min-h-[44px] bg-black/40 border border-white/15 rounded-xl pl-10 pr-4 text-xs text-white font-mono outline-none focus:border-amber-400"
                />
              </div>
              <button
                type="button"
                disabled={busyId === 'custom_c'}
                onClick={handleCustomCoinsConvert}
                className="min-h-[44px] px-5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs uppercase tracking-wider cursor-pointer shrink-0"
              >
                Boost Hasanat
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {COIN_TO_HASANAT_PACKS.map((pack) => (
                <div
                  key={pack.id}
                  className="p-4 rounded-2xl bg-black/30 border border-white/10 space-y-3 flex flex-col justify-between"
                >
                  <div>
                    <p className="text-xs font-black text-white">{pack.title}</p>
                    <p className="text-lg font-black text-emerald-400 font-mono tabular-nums mt-1">
                      +{(pack.hasanatGain + pack.bonus).toLocaleString()} Hasanat
                    </p>
                    <p className="text-[11px] text-amber-300 font-semibold">
                      Includes +{pack.bonus} bonus Hasanat
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={busyId === pack.id}
                    onClick={() => void handleCoinsToHasanat(pack)}
                    className="min-h-[40px] w-full rounded-xl bg-white/10 hover:bg-white/15 text-white font-bold text-xs font-mono tabular-nums cursor-pointer"
                  >
                    Spend {pack.coinCost} Coins
                  </button>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* TAB 3: COIN PACKAGES */}
      {activeTab === 'bundles' && (
        <section className="space-y-4">
          <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <ShieldCheck size={20} className="text-emerald-400 shrink-0 mt-0.5" />
              <div className="text-xs text-slate-300">
                <p className="font-bold text-white">Noor Coins Vault Top-Up</p>
                <p>Use Noor Coins across the Halal Market (Suq), Coin Shop Themes, and Firdaus Charity Sadaqah.</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => navigate('/market')}
              className="min-h-[40px] px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer shrink-0"
            >
              <span>Visit Halal Market</span>
              <ExternalLink size={13} />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {COIN_BUNDLES.map((b) => (
              <div
                key={b.id}
                className="p-5 rounded-2xl bg-brand-sidebar/85 border border-white/10 flex flex-col justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <p className="text-xs font-black text-slate-300 uppercase tracking-wider">{b.title}</p>
                  <p className="text-2xl font-black text-amber-400 font-mono tabular-nums">
                    {(b.coins + b.bonus).toLocaleString()} Coins
                  </p>
                  <p className="text-[11px] text-emerald-400 font-semibold">
                    {b.bonus > 0 ? `+${b.bonus} Bonus Included` : 'Standard Bundle'}
                  </p>
                </div>
                <div className="pt-3 border-t border-white/10 flex items-center justify-between gap-2">
                  <span className="text-sm font-black text-white font-mono tabular-nums">
                    ${b.usdPrice.toFixed(2)}
                  </span>
                  <button
                    type="button"
                    disabled={busyId === b.id}
                    onClick={() => void handleCreditBundle(b)}
                    className="min-h-[40px] px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs uppercase tracking-wider cursor-pointer"
                  >
                    Claim Pack
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* TAB 4: LEDGER & INVENTORY */}
      {activeTab === 'ledger' && (
        <section className="space-y-4">
          <h2 className="text-lg font-black text-white">Coin Shop Activity &amp; Unlocks</h2>
          {ledger.length === 0 ? (
            <div className="py-16 text-center rounded-2xl border border-white/10 bg-white/[0.02] space-y-2">
              <History size={28} className="mx-auto text-slate-500" />
              <p className="text-sm font-bold text-white">No Coin Shop transactions yet</p>
              <p className="text-xs text-slate-400">
                Exchange Hasanat, claim your daily gift, or unlock a theme to record entries here.
              </p>
            </div>
          ) : (
            <div className="rounded-2xl border border-white/10 divide-y divide-white/10 overflow-hidden bg-brand-sidebar/60">
              {ledger.map((row) => (
                <div key={row.id} className="px-5 py-4 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-white truncate">{row.title}</p>
                    <p className="text-[11px] text-slate-400 font-mono">{row.timestamp}</p>
                  </div>
                  <span
                    className={`text-xs font-black font-mono tabular-nums shrink-0 ${
                      row.tone === 'gain'
                        ? 'text-emerald-400'
                        : row.tone === 'charity'
                          ? 'text-cyan-300'
                          : 'text-amber-300'
                    }`}
                  >
                    {row.deltaLabel}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
