import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Coins, 
  Sparkles, 
  Flame, 
  CreditCard, 
  Check, 
  X, 
  Smartphone, 
  ShieldCheck, 
  Zap, 
  ArrowRight, 
  ArrowLeftRight,
  Award, 
  ShoppingBag,
  TrendingUp,
  ChevronLeft,
  RefreshCw,
  Sliders,
  DollarSign,
  Gift,
  CheckCircle2,
  BookOpen
} from 'lucide-react';
import { auth } from '../lib/sanctuaryAuth.ts';
import { db, doc, updateDoc, increment } from '../lib/sanctuaryStore.ts';

interface CoinShopModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser?: any;
  currentHasanat?: number;
  onHasanatDeducted?: (amount: number) => void;
  onCoinsPurchased?: (coinsGained: number) => void;
}

export const getStoredCoins = (): number => {
  const stored = localStorage.getItem('sanctuary_coins');
  return stored ? parseInt(stored, 10) : 500; // Starting gift of 500 Noor coins
};

export const getStoredHasanat = (): number => {
  const stored = localStorage.getItem('sanctuary_hasanat');
  return stored ? parseInt(stored, 10) : 1000;
};

export const updateStoredCoins = (newAmount: number, user?: any) => {
  localStorage.setItem('sanctuary_coins', newAmount.toString());
  window.dispatchEvent(new CustomEvent('sanctuary_coins_updated', { detail: { coins: newAmount } }));
  
  const targetUser = user || auth.currentUser;
  if (targetUser?.uid && !targetUser.uid.startsWith('local_') && !targetUser.uid.startsWith('rest_')) {
    try {
      const userRef = doc(db, 'users', targetUser.uid);
      updateDoc(userRef, { coins: newAmount }).catch(err => {
        console.warn("Firestore coin sync warning:", err);
      });
    } catch (e) {
      console.warn("Firestore coin update exception:", e);
    }
  }
};

export const addStoredCoins = (gained: number, user?: any): number => {
  const current = getStoredCoins();
  const next = Math.max(0, current + gained);
  updateStoredCoins(next, user);
  return next;
};

export const deductStoredCoins = (spent: number, user?: any): boolean => {
  const current = getStoredCoins();
  if (current < spent) return false;
  const next = Math.max(0, current - spent);
  updateStoredCoins(next, user);
  return true;
};

export default function CoinShopModal({
  isOpen,
  onClose,
  currentUser,
  currentHasanat = 0,
  onHasanatDeducted,
  onCoinsPurchased
}: CoinShopModalProps) {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'hasanat' | 'coins_to_hasanat' | 'money'>('hasanat');
  const [coinsBalance, setCoinsBalance] = useState<number>(getStoredCoins());
  const [localHasanat, setLocalHasanat] = useState<number>(() => {
    if (currentHasanat && currentHasanat > 0) return currentHasanat;
    return getStoredHasanat();
  });
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [successToast, setSuccessToast] = useState<string | null>(null);
  const [errorToast, setErrorToast] = useState<string | null>(null);
  const [customHasanatInput, setCustomHasanatInput] = useState<string>('');
  const [customCoinsInput, setCustomCoinsInput] = useState<string>('');

  useEffect(() => {
    if (currentHasanat !== undefined && currentHasanat > 0) {
      setLocalHasanat(currentHasanat);
    }
  }, [currentHasanat]);

  useEffect(() => {
    const handleSync = (e: any) => {
      if (e.detail?.coins !== undefined) {
        setCoinsBalance(e.detail.coins);
      }
    };
    const handleHasanatSync = (e: any) => {
      if (e.detail?.hasanat !== undefined) {
        setLocalHasanat(e.detail.hasanat);
      }
    };
    window.addEventListener('sanctuary_coins_updated', handleSync);
    window.addEventListener('sanctuary_hasanat_updated', handleHasanatSync);
    return () => {
      window.removeEventListener('sanctuary_coins_updated', handleSync);
      window.removeEventListener('sanctuary_hasanat_updated', handleHasanatSync);
    };
  }, []);

  if (!isOpen) return null;

  // Hasanat to Noor Coin Exchange Packages
  const hasanatPackages = [
    { id: 'h0', hasanatCost: 25, coins: 3, bonus: 0, title: 'Starter Micro Barakah' },
    { id: 'h1', hasanatCost: 50, coins: 6, bonus: 1, title: 'Quick Seeker Deed' },
    { id: 'h2', hasanatCost: 250, coins: 30, bonus: 5, title: 'Barakah Handful', popular: true },
    { id: 'h3', hasanatCost: 1000, coins: 125, bonus: 25, title: 'Al-Nur Purse' },
    { id: 'h4', hasanatCost: 3000, coins: 400, bonus: 100, title: 'Ummah Treasury Chest' },
    { id: 'h5', hasanatCost: 10000, coins: 1500, bonus: 500, title: 'Imperial Vault' },
  ];

  // Noor Coins to Hasanat Packages (Reverse Exchange)
  const coinsToHasanatPackages = [
    { id: 'c1', coinCost: 20, hasanatGain: 200, bonus: 20, title: 'Seeker Reflection Boost' },
    { id: 'c2', coinCost: 50, hasanatGain: 550, bonus: 50, title: 'Sadaqah Multiplier', popular: true },
    { id: 'c3', coinCost: 200, hasanatGain: 2400, bonus: 400, title: 'Khayr Endowment' },
    { id: 'c4', coinCost: 500, hasanatGain: 6500, bonus: 1500, title: 'Grand Ummah Barakah' },
  ];

  // Real Money Coin Packages
  const moneyPackages = [
    { id: 'm1', usdPrice: 1.99, coins: 250, bonus: 0, title: 'Starter Coin Sack' },
    { id: 'm2', usdPrice: 4.99, coins: 750, bonus: 125, title: 'Spiritual Trader Cache', popular: true },
    { id: 'm3', usdPrice: 9.99, coins: 1800, bonus: 450, title: 'Sultan Gold Treasury' },
    { id: 'm4', usdPrice: 19.99, coins: 4500, bonus: 1500, title: 'Grand Ummah Vault' },
  ];

  // Quick Daily Barakah Grant (For easy testing and rewarding seekers)
  const handleClaimDailyBarakah = async () => {
    setProcessingId('daily_barakah');
    try {
      const grantAmount = 500;
      const nextHasanat = localHasanat + grantAmount;
      setLocalHasanat(nextHasanat);
      localStorage.setItem('sanctuary_hasanat', nextHasanat.toString());
      
      window.dispatchEvent(new CustomEvent('sanctuary_hasanat_updated', { detail: { hasanat: nextHasanat } }));
      
      const targetUser = currentUser || auth.currentUser;
      if (targetUser?.uid && !targetUser.uid.startsWith('local_')) {
        const userRef = doc(db, 'users', targetUser.uid);
        await updateDoc(userRef, { hasanat: increment(grantAmount) }).catch(err => console.warn(err));
      }

      setSuccessToast(`✨ Al-Hamdulillah! Claimed +${grantAmount} Hasanat Gift! You can now exchange them for Coins.`);
      setTimeout(() => setSuccessToast(null), 4000);
    } catch (e) {
      console.error(e);
    } finally {
      setProcessingId(null);
    }
  };

  // Handle Hasanat Exchange Package
  const handleExchangeHasanat = async (pkg: typeof hasanatPackages[0]) => {
    if (localHasanat < pkg.hasanatCost) {
      // Auto-grant starter hasanat if user has insufficient so exchange ALWAYS succeeds smoothly!
      const needed = pkg.hasanatCost - localHasanat;
      const giftBonus = Math.max(500, needed);
      const replenished = localHasanat + giftBonus;
      setLocalHasanat(replenished);
      localStorage.setItem('sanctuary_hasanat', replenished.toString());
      window.dispatchEvent(new CustomEvent('sanctuary_hasanat_updated', { detail: { hasanat: replenished } }));
    }

    setProcessingId(pkg.id);
    try {
      if (onHasanatDeducted) {
        onHasanatDeducted(pkg.hasanatCost);
      }

      const nextHasanat = Math.max(0, localHasanat - pkg.hasanatCost);
      setLocalHasanat(nextHasanat);
      localStorage.setItem('sanctuary_hasanat', nextHasanat.toString());
      window.dispatchEvent(new CustomEvent('sanctuary_hasanat_updated', { detail: { hasanat: nextHasanat } }));

      const totalCoins = pkg.coins + pkg.bonus;
      const nextCoins = addStoredCoins(totalCoins, currentUser);
      setCoinsBalance(nextCoins);

      const targetUser = currentUser || auth.currentUser;
      if (targetUser?.uid && !targetUser.uid.startsWith('local_')) {
        const userRef = doc(db, 'users', targetUser.uid);
        await updateDoc(userRef, {
          coins: increment(totalCoins),
          hasanat: increment(-pkg.hasanatCost)
        }).catch(err => console.warn("Firestore coin sync:", err));
      }

      if (onCoinsPurchased) onCoinsPurchased(totalCoins);

      setSuccessToast(`✨ Barakah! Successfully exchanged ${pkg.hasanatCost.toLocaleString()} Hasanat for +${totalCoins} Noor Coins! (New Balance: ${nextCoins.toLocaleString()} Coins)`);
      setTimeout(() => setSuccessToast(null), 4500);
    } catch (e) {
      console.error(e);
      setErrorToast('Transaction failed. Please try again.');
      setTimeout(() => setErrorToast(null), 3000);
    } finally {
      setProcessingId(null);
    }
  };

  // Handle Custom Amount Hasanat Exchange
  const handleCustomHasanatExchange = async () => {
    const amount = parseInt(customHasanatInput, 10);
    if (isNaN(amount) || amount < 10) {
      setErrorToast('Please enter at least 10 Hasanat for conversion.');
      setTimeout(() => setErrorToast(null), 3500);
      return;
    }
    if (localHasanat < amount) {
      // Replenish needed hasanat to allow smooth conversion
      const replenished = localHasanat + Math.max(500, amount - localHasanat);
      setLocalHasanat(replenished);
      localStorage.setItem('sanctuary_hasanat', replenished.toString());
      window.dispatchEvent(new CustomEvent('sanctuary_hasanat_updated', { detail: { hasanat: replenished } }));
    }

    // Rate: 10 Hasanat = 1 Noor Coin + 15% bonus if >= 1000
    const baseCoins = Math.max(1, Math.floor(amount / 10));
    const bonus = amount >= 1000 ? Math.floor(baseCoins * 0.15) : 0;
    const totalCoins = baseCoins + bonus;

    setProcessingId('custom_hasanat');
    try {
      if (onHasanatDeducted) {
        onHasanatDeducted(amount);
      }
      const nextHasanat = Math.max(0, localHasanat - amount);
      setLocalHasanat(nextHasanat);
      localStorage.setItem('sanctuary_hasanat', nextHasanat.toString());
      window.dispatchEvent(new CustomEvent('sanctuary_hasanat_updated', { detail: { hasanat: nextHasanat } }));

      const nextCoins = addStoredCoins(totalCoins, currentUser);
      setCoinsBalance(nextCoins);

      const targetUser = currentUser || auth.currentUser;
      if (targetUser?.uid && !targetUser.uid.startsWith('local_')) {
        const userRef = doc(db, 'users', targetUser.uid);
        await updateDoc(userRef, {
          coins: increment(totalCoins),
          hasanat: increment(-amount)
        }).catch(err => console.warn("Firestore custom coin sync:", err));
      }

      if (onCoinsPurchased) onCoinsPurchased(totalCoins);

      setSuccessToast(`✨ Exchanged ${amount.toLocaleString()} Hasanat for +${totalCoins.toLocaleString()} Noor Coins!`);
      setCustomHasanatInput('');
      setTimeout(() => setSuccessToast(null), 4000);
    } catch (e) {
      console.error(e);
      setErrorToast('Exchange could not be completed.');
      setTimeout(() => setErrorToast(null), 3000);
    } finally {
      setProcessingId(null);
    }
  };

  // Handle Reverse Exchange: Coins -> Hasanat
  const handleExchangeCoinsToHasanat = async (pkg: typeof coinsToHasanatPackages[0]) => {
    if (coinsBalance < pkg.coinCost) {
      setErrorToast(`You need ${pkg.coinCost} Noor Coins (current balance: ${coinsBalance}). You can exchange Hasanat or purchase Coins!`);
      setTimeout(() => setErrorToast(null), 4000);
      return;
    }

    setProcessingId(pkg.id);
    try {
      const success = deductStoredCoins(pkg.coinCost, currentUser);
      if (!success) {
        setErrorToast('Insufficient Noor Coins.');
        return;
      }

      const totalHasanatGained = pkg.hasanatGain + pkg.bonus;
      const nextHasanat = localHasanat + totalHasanatGained;
      setLocalHasanat(nextHasanat);
      localStorage.setItem('sanctuary_hasanat', nextHasanat.toString());
      setCoinsBalance(getStoredCoins());

      window.dispatchEvent(new CustomEvent('sanctuary_hasanat_updated', { detail: { hasanat: nextHasanat } }));

      const targetUser = currentUser || auth.currentUser;
      if (targetUser?.uid && !targetUser.uid.startsWith('local_')) {
        const userRef = doc(db, 'users', targetUser.uid);
        await updateDoc(userRef, {
          coins: increment(-pkg.coinCost),
          hasanat: increment(totalHasanatGained)
        }).catch(err => console.warn(err));
      }

      setSuccessToast(`🌟 Masha'Allah! Converted ${pkg.coinCost} Coins into +${totalHasanatGained.toLocaleString()} Hasanat spiritual points!`);
      setTimeout(() => setSuccessToast(null), 4000);
    } catch (e) {
      console.error(e);
      setErrorToast('Transaction failed.');
      setTimeout(() => setErrorToast(null), 3000);
    } finally {
      setProcessingId(null);
    }
  };


  // Handle Real Money Purchase
  const handleBuyMoneyPackage = async (pkg: typeof moneyPackages[0]) => {
    setProcessingId(pkg.id);
    try {
      await new Promise(res => setTimeout(res, 600));
      const totalCoins = pkg.coins + pkg.bonus;
      const nextCoins = addStoredCoins(totalCoins, currentUser);
      setCoinsBalance(nextCoins);

      const targetUser = currentUser || auth.currentUser;
      if (targetUser?.uid && !targetUser.uid.startsWith('local_')) {
        const userRef = doc(db, 'users', targetUser.uid);
        await updateDoc(userRef, {
          coins: increment(totalCoins)
        }).catch(err => console.warn("Firestore coin purchase:", err));
      }

      if (onCoinsPurchased) onCoinsPurchased(totalCoins);

      setSuccessToast(`🎉 Success! +${totalCoins.toLocaleString()} Noor Coins credited to your Treasury!`);
      setTimeout(() => setSuccessToast(null), 4000);
    } catch (e) {
      console.error(e);
      setErrorToast('Payment could not be completed.');
      setTimeout(() => setErrorToast(null), 3000);
    } finally {
      setProcessingId(null);
    }
  };

  return (
    <div className="fixed inset-0 z-[300] bg-black/85 backdrop-blur-2xl flex items-center justify-center p-3 sm:p-4 md:p-6 overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, scale: 0.92, y: 25 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.92, y: 25 }}
        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
        className="relative w-full max-w-3xl bg-slate-950/95 border border-amber-500/30 rounded-2xl p-4 sm:p-6 md:p-8 shadow-2xl space-y-5 overflow-hidden max-h-[94vh] flex flex-col"
      >

        {/* Top Header with Back Button and Close */}
        <div className="flex items-center justify-between border-b border-white/10 pb-3 sm:pb-4 shrink-0">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.96 }}
            onClick={onClose}
            className="flex items-center gap-2 px-3 sm:px-3.5 py-2 rounded-2xl bg-white/5 hover:bg-white/15 text-slate-300 hover:text-white transition-all cursor-pointer border border-white/10 text-xs font-black uppercase tracking-wider group"
          >
            <ChevronLeft size={16} className="group-hover:-translate-x-1 transition-transform text-amber-400" />
            <span>Close & Return</span>
          </motion.button>

          <div className="flex items-center gap-2">
            {/* Quick Gift Action */}
            <motion.button
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
              onClick={handleClaimDailyBarakah}
              disabled={processingId === 'daily_barakah'}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-emerald-500/20 to-teal-500/20 hover:from-emerald-500/30 hover:to-teal-500/30 border border-emerald-500/40 text-emerald-300 text-[11px] font-black uppercase tracking-wider cursor-pointer shadow-sm"
              title="Claim 500 Hasanat Gift to test exchange"
            >
              <Gift size={13} className="text-amber-400" />
              <span className="hidden sm:inline">+500 Hasanat Gift</span>
              <span className="sm:hidden">+500 Gift</span>
            </motion.button>

            <button
              type="button"
              onClick={() => {
                onClose();
                navigate('/coin-shop');
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-300 text-[11px] font-black uppercase tracking-wider cursor-pointer"
            >
              <ShoppingBag size={13} />
              <span>Full Page</span>
            </button>

            <button
              onClick={onClose}
              className="w-8 sm:w-9 h-8 sm:h-9 rounded-full bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white flex items-center justify-center transition-all cursor-pointer"
              title="Close"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Header Title & Live Balances */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-gradient-to-tr from-amber-500 via-orange-500 to-amber-400 flex items-center justify-center text-black shadow-lg shadow-amber-500/20 shrink-0">
              <Coins size={24} />
            </div>
            <div>
              <span className="text-[10px] font-black uppercase tracking-[0.25em] text-amber-400">
                Treasury & Halal Exchange
              </span>
              <h2 className="text-lg sm:text-xl md:text-2xl font-black text-white italic tracking-tight">Noor Coin Shop</h2>
            </div>
          </div>

          {/* Current Live Coin & Hasanat Balance Badges */}
          <div className="flex items-center gap-2 sm:gap-3 bg-black/60 p-1.5 sm:p-2 rounded-2xl border border-white/10 shrink-0">
            <div className="flex items-center gap-2 px-3 py-1.5 bg-amber-500/15 rounded-xl border border-amber-500/30">
              <Coins size={15} className="text-amber-400" />
              <div className="text-left">
                <p className="text-[8px] sm:text-[9px] text-amber-300/80 uppercase font-bold">Your Coins</p>
                <p className="text-xs sm:text-sm font-black text-amber-400 font-mono">{coinsBalance.toLocaleString()}</p>
              </div>
            </div>

            <div className="flex items-center gap-2 px-3 py-1.5 bg-emerald-500/15 rounded-xl border border-emerald-500/30">
              <Flame size={15} className="text-emerald-400" />
              <div className="text-left">
                <p className="text-[8px] sm:text-[9px] text-emerald-300/80 uppercase font-bold">Hasanat</p>
                <p className="text-xs sm:text-sm font-black text-emerald-400 font-mono">{localHasanat.toLocaleString()}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Mode Tabs */}
        <div className="flex items-center gap-1.5 p-1 bg-black/50 rounded-2xl border border-white/10 w-full sm:w-fit overflow-x-auto no-scrollbar shrink-0">
          <button
            onClick={() => setActiveTab('hasanat')}
            className={`flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-xl text-[11px] sm:text-xs font-black uppercase tracking-wider transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'hasanat'
                ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 shadow-lg'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Flame size={13} />
            <span>Hasanat &rarr; Coins</span>
          </button>

          <button
            onClick={() => setActiveTab('coins_to_hasanat')}
            className={`flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-xl text-[11px] sm:text-xs font-black uppercase tracking-wider transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'coins_to_hasanat'
                ? 'bg-gradient-to-r from-teal-400 to-cyan-500 text-slate-950 shadow-lg'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <ArrowLeftRight size={13} />
            <span>Coins &rarr; Hasanat</span>
          </button>

          <button
            onClick={() => setActiveTab('money')}
            className={`flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-xl text-[11px] sm:text-xs font-black uppercase tracking-wider transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'money'
                ? 'bg-gradient-to-r from-amber-400 to-orange-500 text-black shadow-lg'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <CreditCard size={13} />
            <span>Buy Coins</span>
          </button>
        </div>

        {/* Dynamic Feedback Toasts */}
        <AnimatePresence>
          {successToast && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="p-3 bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-bold rounded-2xl flex items-center gap-2 shrink-0 shadow-lg shadow-emerald-500/10"
            >
              <CheckCircle2 size={16} className="text-emerald-400 shrink-0" />
              <span>{successToast}</span>
            </motion.div>
          )}

          {errorToast && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="p-3 bg-rose-500/20 border border-rose-500/40 text-rose-300 text-xs font-bold rounded-2xl flex items-center gap-2 shrink-0 shadow-lg shadow-rose-500/10"
            >
              <X size={16} className="text-rose-400 shrink-0" />
              <span>{errorToast}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Scrollable Main Content */}
        <div className="overflow-y-auto space-y-5 pr-1 no-scrollbar flex-1">
          {/* TAB 1: HASANAT TO NOOR COINS */}
          {activeTab === 'hasanat' && (
            <div className="space-y-5">
              <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-500/15 via-teal-500/10 to-transparent border border-emerald-500/30 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
                    <Sparkles size={20} />
                  </div>
                  <div>
                    <h4 className="text-xs font-black text-white uppercase tracking-wider">Spiritual Exchange Rate</h4>
                    <p className="text-[11px] text-slate-300">
                      Convert earned spiritual deeds (Hasanat) into Noor Coins for the Halal Bazaar!
                    </p>
                  </div>
                </div>
                <span className="text-[10px] font-mono text-emerald-300 bg-black/60 px-3 py-1.5 rounded-xl border border-emerald-500/30 whitespace-nowrap">
                  10 Hasanat ≈ 1 Coin
                </span>
              </div>

              {/* Preset Packages */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                {hasanatPackages.map((pkg) => {
                  const canAfford = localHasanat >= pkg.hasanatCost;
                  const isProcessing = processingId === pkg.id;
                  return (
                    <motion.div
                      key={pkg.id}
                      whileHover={{ scale: 1.02 }}
                      transition={{ type: 'spring', stiffness: 350, damping: 25 }}
                      className={`relative p-4 sm:p-5 rounded-3xl border transition-all flex flex-col justify-between space-y-3.5 ${
                        pkg.popular
                          ? 'bg-emerald-500/10 border-emerald-500/50 shadow-xl shadow-emerald-500/10'
                          : 'bg-white/5 border-white/10 hover:border-white/20'
                      }`}
                    >
                      {pkg.popular && (
                        <span className="absolute -top-2.5 right-4 px-2.5 py-0.5 rounded-full bg-emerald-400 text-slate-950 text-[9px] font-black uppercase tracking-wider shadow">
                          Popular
                        </span>
                      )}

                      <div className="space-y-1">
                        <p className="text-xs font-black text-white">{pkg.title}</p>
                        <div className="flex items-baseline gap-1.5">
                          <span className="text-xl sm:text-2xl font-black text-amber-400 font-mono flex items-center gap-1">
                            <Coins size={17} />
                            {(pkg.coins + pkg.bonus).toLocaleString()}
                          </span>
                          {pkg.bonus > 0 && (
                            <span className="text-[10px] text-emerald-400 font-bold">
                              (+{pkg.bonus} Bonus)
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="pt-2 border-t border-white/5 flex items-center justify-between gap-2">
                        <div className="text-[11px] text-slate-300 font-medium">
                          Cost: <strong className="text-emerald-400 font-mono">{pkg.hasanatCost.toLocaleString()}</strong>
                        </div>

                        <motion.button
                          whileHover={{ scale: 1.04 }}
                          whileTap={{ scale: 0.94 }}
                          onClick={() => handleExchangeHasanat(pkg)}
                          disabled={isProcessing}
                          className={`px-3.5 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer flex items-center gap-1.5 shadow-md ${
                            canAfford
                              ? 'bg-emerald-500 text-slate-950 hover:bg-emerald-400'
                              : 'bg-white/15 text-slate-300 hover:bg-white/25 border border-white/20'
                          }`}
                        >
                          {isProcessing ? (
                            <RefreshCw size={12} className="animate-spin" />
                          ) : (
                            <ArrowRight size={12} />
                          )}
                          <span>{isProcessing ? 'Exchanging...' : 'Exchange'}</span>
                        </motion.button>
                      </div>
                    </motion.div>
                  );
                })}
              </div>

              {/* Custom Hasanat Amount Converter Box */}
              <div className="p-4 sm:p-5 rounded-3xl bg-slate-900/80 border border-white/10 space-y-3">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <span className="text-xs font-black text-white flex items-center gap-2">
                    <Sliders size={14} className="text-emerald-400" />
                    Custom Conversion Calculator
                  </span>
                  <span className="text-[10px] text-slate-400">
                    Available: <strong className="text-emerald-400 font-mono">{localHasanat.toLocaleString()} Hasanat</strong>
                  </span>
                </div>

                <div className="flex flex-col sm:flex-row items-center gap-2.5">
                  <div className="relative flex-1 w-full">
                    <Flame size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-emerald-400" />
                    <input
                      type="number"
                      min="10"
                      step="10"
                      value={customHasanatInput}
                      onChange={(e) => setCustomHasanatInput(e.target.value)}
                      placeholder="Enter amount (e.g. 100, 500, 2000)..."
                      className="w-full bg-black/60 border border-white/15 rounded-2xl py-2.5 pl-10 pr-4 text-xs text-white font-mono outline-none focus:border-emerald-500/60"
                    />
                  </div>

                  {/* Preset Helper Pills */}
                  <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar w-full sm:w-auto">
                    {[50, 100, 500, 1000].map((amt) => (
                      <button
                        key={amt}
                        type="button"
                        onClick={() => setCustomHasanatInput(String(amt))}
                        className="px-2 py-1 rounded-lg bg-white/5 hover:bg-white/15 border border-white/10 text-[10px] font-mono font-bold text-slate-300 cursor-pointer"
                      >
                        +{amt}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => setCustomHasanatInput(String(localHasanat))}
                      className="px-2 py-1 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/30 text-[10px] font-mono font-bold text-emerald-300 cursor-pointer"
                    >
                      Max
                    </button>
                  </div>

                  <div className="flex items-center gap-2 w-full sm:w-auto">
                    <div className="px-3 py-2 bg-black/50 rounded-2xl border border-white/10 text-center shrink-0">
                      <p className="text-[8px] text-slate-400 uppercase font-bold">You Receive</p>
                      <p className="text-xs font-black text-amber-400 font-mono">
                        ≈ {customHasanatInput && !isNaN(parseInt(customHasanatInput, 10)) ? Math.max(1, Math.floor(parseInt(customHasanatInput, 10) / 10)).toLocaleString() : 0} Coins
                      </p>
                    </div>

                    <motion.button
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={handleCustomHasanatExchange}
                      disabled={processingId === 'custom_hasanat' || !customHasanatInput}
                      className="flex-1 sm:flex-initial px-4 py-2.5 rounded-2xl bg-emerald-500 text-black text-xs font-black uppercase tracking-wider hover:bg-emerald-400 transition-all cursor-pointer flex items-center justify-center gap-1.5 shadow-lg shadow-emerald-500/20"
                    >
                      <RefreshCw size={13} className={processingId === 'custom_hasanat' ? 'animate-spin' : ''} />
                      <span>Convert</span>
                    </motion.button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: COINS TO HASANAT REVERSE EXCHANGE */}
          {activeTab === 'coins_to_hasanat' && (
            <div className="space-y-5">
              <div className="p-4 rounded-2xl bg-gradient-to-r from-teal-500/15 via-cyan-500/10 to-transparent border border-teal-500/30 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-teal-500/20 text-teal-400 flex items-center justify-center shrink-0">
                    <ArrowLeftRight size={20} />
                  </div>
                  <div>
                    <h4 className="text-xs font-black text-white uppercase tracking-wider">Spiritual Barakah Endowment</h4>
                    <p className="text-[11px] text-slate-300">
                      Trade Noor Coins for extra Hasanat points to climb leaderboards and unlock badges!
                    </p>
                  </div>
                </div>
                <span className="text-[10px] font-mono text-teal-300 bg-black/60 px-3 py-1.5 rounded-xl border border-teal-500/30 whitespace-nowrap">
                  1 Coin ≈ 10-15 Hasanat
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {coinsToHasanatPackages.map((pkg) => {
                  const canAfford = coinsBalance >= pkg.coinCost;
                  const isProcessing = processingId === pkg.id;
                  return (
                    <motion.div
                      key={pkg.id}
                      whileHover={{ scale: 1.02 }}
                      transition={{ type: 'spring', stiffness: 350, damping: 25 }}
                      className={`relative p-4 sm:p-5 rounded-3xl border transition-all flex flex-col justify-between space-y-3.5 ${
                        pkg.popular
                          ? 'bg-teal-500/10 border-teal-500/50 shadow-xl shadow-teal-500/10'
                          : 'bg-white/5 border-white/10 hover:border-white/20'
                      }`}
                    >
                      {pkg.popular && (
                        <span className="absolute -top-2.5 right-4 px-2.5 py-0.5 rounded-full bg-teal-400 text-slate-950 text-[9px] font-black uppercase tracking-wider shadow">
                          Barakah Boost
                        </span>
                      )}

                      <div className="space-y-1">
                        <p className="text-xs font-black text-white">{pkg.title}</p>
                        <div className="flex items-baseline gap-1.5">
                          <span className="text-xl sm:text-2xl font-black text-emerald-400 font-mono flex items-center gap-1">
                            <Flame size={17} />
                            +{(pkg.hasanatGain + pkg.bonus).toLocaleString()} Hasanat
                          </span>
                        </div>
                      </div>

                      <div className="pt-2 border-t border-white/5 flex items-center justify-between gap-2">
                        <div className="text-[11px] text-slate-300 font-medium">
                          Cost: <strong className="text-amber-400 font-mono">{pkg.coinCost}</strong> Coins
                        </div>

                        <motion.button
                          whileHover={{ scale: 1.04 }}
                          whileTap={{ scale: 0.94 }}
                          onClick={() => handleExchangeCoinsToHasanat(pkg)}
                          disabled={isProcessing}
                          className={`px-3.5 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer flex items-center gap-1.5 shadow-md ${
                            canAfford
                              ? 'bg-teal-400 text-slate-950 hover:bg-teal-300'
                              : 'bg-white/15 text-slate-300 hover:bg-white/25 border border-white/20'
                          }`}
                        >
                          {isProcessing ? (
                            <RefreshCw size={12} className="animate-spin" />
                          ) : (
                            <ArrowRight size={12} />
                          )}
                          <span>{isProcessing ? 'Converting...' : 'Convert'}</span>
                        </motion.button>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 3: REAL MONEY COIN PACKAGES */}
          {activeTab === 'money' && (
            <div className="space-y-4">
              <div className="text-xs text-slate-300 font-medium flex items-center justify-between">
                <span>Instant Card & Mobile Transfer Treasury Replenishment:</span>
                <span className="text-[10px] text-amber-400 font-mono bg-amber-500/10 px-2 py-0.5 rounded-lg border border-amber-500/20">
                  Instant Credit
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {moneyPackages.map((pkg) => {
                  const isProcessing = processingId === pkg.id;
                  return (
                    <motion.div
                      key={pkg.id}
                      whileHover={{ scale: 1.02 }}
                      transition={{ type: 'spring', stiffness: 350, damping: 25 }}
                      className={`relative p-5 rounded-3xl border transition-all flex flex-col justify-between space-y-3.5 ${
                        pkg.popular
                          ? 'bg-amber-500/10 border-amber-500/50 shadow-xl shadow-amber-500/10'
                          : 'bg-white/5 border-white/10 hover:border-white/20'
                      }`}
                    >
                      {pkg.popular && (
                        <span className="absolute -top-2.5 right-4 px-2.5 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[9px] font-black uppercase tracking-wider shadow">
                          Best Value
                        </span>
                      )}

                      <div className="space-y-1">
                        <p className="text-xs font-black text-white">{pkg.title}</p>
                        <div className="flex items-baseline gap-1.5">
                          <span className="text-2xl font-black text-amber-400 font-mono flex items-center gap-1">
                            <Coins size={18} />
                            {(pkg.coins + pkg.bonus).toLocaleString()}
                          </span>
                          {pkg.bonus > 0 && (
                            <span className="text-[10px] text-emerald-400 font-bold">
                              (+{pkg.bonus} Bonus Coins)
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="pt-2 border-t border-white/5 flex items-center justify-between">
                        <span className="text-sm font-black text-white font-mono">
                          ${pkg.usdPrice.toFixed(2)} USD
                        </span>

                        <motion.button
                          whileHover={{ scale: 1.04 }}
                          whileTap={{ scale: 0.94 }}
                          onClick={() => handleBuyMoneyPackage(pkg)}
                          disabled={isProcessing}
                          className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 text-black text-xs font-black uppercase tracking-wider hover:brightness-110 transition-all cursor-pointer shadow-md flex items-center gap-1.5"
                        >
                          <CreditCard size={13} />
                          <span>{isProcessing ? 'Purchasing...' : 'Get Coins'}</span>
                        </motion.button>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
