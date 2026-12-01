import { useState, useEffect } from 'react';
import { 
  db,
  collection, 
  query, 
  orderBy, 
  limit, 
  onSnapshot,
  where
} from '../lib/sanctuaryStore.ts';
import { 
  Trophy, 
  Crown, 
  Medal, 
  TrendingUp, 
  Star, 
  User as UserIcon,
  Flame,
  Award,
  Search,
  ArrowRight,
  Sparkles,
  Terminal,
  Copy,
  Check,
  Lock,
  BookOpen,
  MessageSquare,
  Bot,
  ShoppingBag,
  Database,
  ShieldAlert,
  Coins,
  CreditCard
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { handleFirestoreError, OperationType } from '../lib/utils';
import { restDbClient } from '../lib/restDbClient.ts';
import CoinShopModal, { getStoredCoins } from './CoinShopModal';
import islamicGeometryBg from '../assets/images/resource_islamic_geometry_1795771957337.jpg';

interface LeaderboardUser {
  uid: string;
  displayName: string;
  photoURL: string;
  hasanat: number;
  rank?: string;
  isPremium?: boolean;
}

export default function LeaderboardView({ 
  searchQuery, 
  setSearchQuery, 
  currentUser, 
  currentHasanat,
  onHasanatDeducted
}: { 
  searchQuery: string, 
  setSearchQuery: (q: string) => void,
  currentUser?: any,
  currentHasanat?: number,
  onHasanatDeducted?: (amount: number) => void
}) {
  const [users, setUsers] = useState<LeaderboardUser[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'all' | 'kings'>('all');
  const [isCoinShopOpen, setIsCoinShopOpen] = useState(false);
  const [userCoins, setUserCoins] = useState<number>(getStoredCoins());

  useEffect(() => {
    const handleSync = (e: any) => {
      if (e.detail?.coins !== undefined) {
        setUserCoins(e.detail.coins);
      }
    };
    window.addEventListener('sanctuary_coins_updated', handleSync);
    return () => window.removeEventListener('sanctuary_coins_updated', handleSync);
  }, []);
  
  // Find current user's rank in the fetched list
  const currentUserRank = users.findIndex(u => u.uid === currentUser?.uid) + 1;
  const isUserInTopList = currentUserRank > 0;

  useEffect(() => {
    let isCancelled = false;
    setIsLoading(true);

    const loadSqlLeaderboard = async () => {
      try {
        const sqlUsers = await restDbClient.getLeaderboard(50);
        if (!isCancelled) {
          setUsers(sqlUsers);
          setIsLoading(false);
        }
      } catch {
        if (!isCancelled) setIsLoading(false);
      }
    };

    if (!currentUser || currentUser.uid.startsWith('local_') || currentUser.uid.startsWith('rest_') || currentUser.uid.startsWith('guest_') || restDbClient.isLoggedIn()) {
      loadSqlLeaderboard();
      const interval = setInterval(loadSqlLeaderboard, 15000);
      return () => {
        isCancelled = true;
        clearInterval(interval);
      };
    }

    const q = query(
      collection(db, 'users'),
      orderBy('hasanat', 'desc'),
      limit(50)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const usersData: LeaderboardUser[] = [];
      snapshot.forEach((doc) => {
        usersData.push({ ...doc.data() as LeaderboardUser, uid: doc.id });
      });
      if (usersData.length === 0) {
        loadSqlLeaderboard();
      } else if (!isCancelled) {
        setUsers(usersData);
        setIsLoading(false);
      }
    }, () => {
      loadSqlLeaderboard();
    });

    return () => {
      isCancelled = true;
      unsubscribe();
    };
  }, [currentUser?.uid]);

  const filteredUsers = users.filter(u => 
    u.displayName?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const habibiKing = users[0];
  const podium = users.slice(0, 3);
  const others = users.slice(3);

  return (
    <div className="max-w-4xl mx-auto space-y-10 pb-32">
      <header className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-sidebar/90 via-[#081b28]/85 to-brand-depth/95 border border-white/10 p-6 sm:p-8 shadow-2xl flex flex-col items-center text-center space-y-4">
        <img
          src={islamicGeometryBg}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover opacity-15 pointer-events-none select-none"
        />
        <div className="relative z-10 flex flex-col items-center space-y-4">
          <Trophy size={32} className="text-brand-primary" />
          <h1 className="text-3xl md:text-5xl font-black text-white tracking-tight leading-none font-sans">
            Hall of <span className="text-brand-primary">Souls</span>
          </h1>
          <p className="text-slate-300 text-xs sm:text-sm font-sans max-w-md">
            Community ranking by Hasanat and Noor Coin economy
          </p>

          <div className="pt-2 flex flex-wrap items-center justify-center gap-4">
            <button
              onClick={() => setIsCoinShopOpen(true)}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 text-brand-depth font-black text-xs flex items-center gap-2 cursor-pointer"
            >
              <Coins size={15} />
              <span>Open Coin Shop</span>
              <span className="font-mono tabular-nums">({userCoins.toLocaleString()})</span>
            </button>

            <span className="text-xs text-slate-400">
              Exchange Hasanat to trade in Suq Al-Mubaraki
            </span>
          </div>
        </div>
      </header>

      {/* Coin Shop Modal */}
      <CoinShopModal
        isOpen={isCoinShopOpen}
        onClose={() => setIsCoinShopOpen(false)}
        currentUser={currentUser}
        currentHasanat={currentHasanat}
        onHasanatDeducted={onHasanatDeducted}
        onCoinsPurchased={() => {
          setUserCoins(getStoredCoins());
        }}
      />

      {/* Top Seeker Spotlight */}
      {habibiKing && (
        <motion.div
          initial={{ y: 12, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="rounded-3xl bg-gradient-to-br from-brand-sidebar/90 via-[#081b28]/85 to-brand-depth/95 border border-brand-primary/30 p-6 sm:p-8 shadow-2xl flex flex-col md:flex-row items-center gap-6 md:gap-10"
        >
          <div className="relative shrink-0">
            <div className="w-24 h-24 md:w-32 md:h-32 rounded-full overflow-hidden border-2 border-brand-primary bg-slate-800">
              {habibiKing.photoURL ? (
                <img src={habibiKing.photoURL} alt={habibiKing.displayName} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-slate-500">
                  <UserIcon size={36} />
                </div>
              )}
            </div>
            <div className="absolute -top-2 -right-2 w-9 h-9 bg-yellow-400 rounded-full flex items-center justify-center text-brand-depth">
              <Crown size={18} />
            </div>
          </div>

          <div className="text-center md:text-left space-y-3 flex-1 w-full">
            <div>
              <p className="text-xs font-bold text-amber-400">
                Habibi King{habibiKing.isPremium ? ' · Guardian' : ''}
              </p>
              <h2 className="text-2xl md:text-4xl font-black text-white tracking-tight">
                {habibiKing.displayName || 'Anonymous Seeker'}
              </h2>
            </div>

            <div className="grid grid-cols-2 divide-x divide-white/10 bg-black/30 border border-white/10 rounded-2xl px-4 py-3 max-w-md mx-auto md:mx-0">
              <div className="pr-4">
                <p className="text-xs text-slate-400">Spirit Points</p>
                <p className="text-xl font-black text-white tabular-nums">{habibiKing.hasanat.toLocaleString()}</p>
              </div>
              <div className="pl-4">
                <p className="text-xs text-slate-400">Standing</p>
                <p className="text-base font-black text-brand-primary mt-0.5">Sultan of Spirit</p>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* Leaderboard Table */}
      <div className="space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <h3 className="text-lg font-black text-white flex items-center gap-2.5 font-sans">
            <Medal size={18} className="text-brand-primary" /> The Royal List
          </h3>
          <div className="relative w-full md:w-64">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              placeholder="Search seekers..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-brand-sidebar/80 border border-white/15 rounded-xl py-2.5 pl-10 pr-4 text-sm outline-none focus:border-brand-primary transition-colors font-sans text-white placeholder:text-slate-500"
            />
          </div>
        </div>

        <div className="rounded-3xl bg-gradient-to-br from-brand-sidebar/85 via-[#081b28]/80 to-brand-depth/95 border border-white/10 px-4 sm:px-6 shadow-xl overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-white/10 font-sans">
                <th className="py-3.5 pr-4 text-xs font-bold text-slate-400">Rank</th>
                <th className="py-3.5 px-4 text-xs font-bold text-slate-400">Seeker</th>
                <th className="py-3.5 px-4 text-xs font-bold text-slate-400">Points</th>
                <th className="py-3.5 pl-4 text-xs font-bold text-slate-400 text-right">Badge</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10 font-sans">
              {filteredUsers.map((user, idx) => (
                <tr
                  key={user.uid}
                  className={`hover:bg-white/[0.02] transition-colors ${idx === 0 ? 'text-brand-primary' : ''}`}
                >
                  <td className="py-4 pr-4 tabular-nums">
                    <span className={`text-sm font-black ${
                      idx === 0 ? 'text-yellow-400' :
                      idx === 1 ? 'text-slate-200' :
                      idx === 2 ? 'text-orange-400' : 'text-slate-400'
                    }`}>
                      #{idx + 1}
                    </span>
                  </td>
                  <td className="py-4 px-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full overflow-hidden bg-slate-800 border border-white/10 shrink-0">
                        {user.photoURL ? (
                          <img src={user.photoURL} alt={user.displayName} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-slate-500">
                            <UserIcon size={15} />
                          </div>
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className={`text-sm font-bold truncate ${idx === 0 ? 'text-brand-primary' : 'text-slate-100'}`}>
                          {user.displayName || 'Anonymous'}
                        </p>
                        <p className="text-xs text-slate-400">
                          {idx === 0 ? 'Habibi King · ' : ''}{user.isPremium ? 'Premium Voyager' : 'Sanctuary Seeker'}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-4">
                    <p className="text-sm font-black text-white font-mono tabular-nums">{user.hasanat.toLocaleString()}</p>
                  </td>
                  <td className="py-4 pl-4 text-right">
                    <div className="flex justify-end gap-1.5">
                      {user.hasanat > 10000 && <Sparkles size={14} className="text-yellow-400" />}
                      {user.hasanat > 5000 && <Star size={14} className="text-brand-primary" />}
                      {user.isPremium && <Award size={14} className="text-brand-primary" />}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {isLoading && (
            <div className="py-16 flex flex-col items-center justify-center space-y-3 font-sans">
              <div className="w-10 h-10 border-4 border-brand-primary/20 border-t-brand-primary rounded-full animate-spin" />
              <p className="text-xs font-semibold text-slate-400">Loading rankings...</p>
            </div>
          )}

          {!isLoading && filteredUsers.length === 0 && (
            <div className="py-16 text-center space-y-3 font-sans">
              <p className="text-slate-400 text-sm">No members found matching your search.</p>
              <button onClick={() => setSearchQuery('')} className="text-brand-primary text-xs font-bold underline underline-offset-4 cursor-pointer">
                Clear Search
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Footer Note */}
      <div className="pt-4 text-center space-y-3">
        <h4 className="text-xl font-black text-white font-sans">Ascend the Ranks</h4>
        <p className="text-sm text-slate-400 max-w-lg mx-auto font-sans">
          Gain Hasanat by reading Quran, completing daily Adhkar, and uplifting the Sanctuary Community.
        </p>
      </div>

      {/* Compact Sticky User Rank Footer */}
      {!isLoading && (
        <div className="fixed bottom-20 left-0 right-0 z-40 pointer-events-none px-4">
          <motion.div
            initial={{ y: 80 }}
            animate={{ y: 0 }}
            className="max-w-4xl mx-auto px-4 py-3 rounded-2xl border border-white/10 shadow-2xl pointer-events-auto bg-brand-depth/90 backdrop-blur-xl flex items-center justify-between font-sans"
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className="w-9 h-9 rounded-full bg-brand-primary flex items-center justify-center text-brand-depth font-black text-xs shrink-0 tabular-nums">
                {isUserInTopList ? `#${currentUserRank}` : '?'}
              </span>
              <div className="min-w-0">
                <p className="text-[11px] text-slate-400 leading-none mb-1">Your Standing</p>
                <p className="text-sm font-black text-white truncate">{currentUser?.displayName || 'Seeking Soul'}</p>
              </div>
            </div>

            <div className="flex items-center gap-4 shrink-0">
              <button
                onClick={() => setIsCoinShopOpen(true)}
                className="flex items-center gap-1.5 text-amber-300 text-xs font-bold cursor-pointer hover:text-amber-200 tabular-nums"
                title="Open Noor Coin Shop"
              >
                <Coins size={14} className="text-amber-400" />
                <span className="font-mono font-black">{userCoins.toLocaleString()}</span>
              </button>
              <div className="text-right">
                <p className="text-[11px] text-slate-400 leading-none mb-0.5">Hasanat</p>
                <p className="text-sm font-black text-brand-primary font-mono tabular-nums leading-none">{(currentHasanat || 0).toLocaleString()}</p>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
