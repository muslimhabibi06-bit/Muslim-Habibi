import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Users, 
  Search, 
  UserPlus, 
  Clock, 
  CheckCircle2, 
  ShieldCheck, 
  Sparkles,
  ChevronRight,
  Filter,
  MessageCircle,
  Heart,
  Mic,
  UserCheck,
  XCircle,
  BellRing
} from 'lucide-react';
import { 
  collection, 
  query, 
  where, 
  or,
  onSnapshot, 
  addDoc, 
  serverTimestamp, 
  getDocs, 
  limit, 
  orderBy,
  doc,
  setDoc,
  updateDoc,
  deleteDoc,
  db
} from '../lib/sanctuaryStore.ts';
import { auth } from '../lib/sanctuaryAuth.ts';
import { restDbClient } from '../lib/restDbClient.ts';
import { handleFirestoreError, OperationType } from '../lib/utils.ts';
import { notificationService } from '../services/notificationService.ts';
import islamicGeometryBg from '../assets/images/resource_islamic_geometry_1795771957337.jpg';

interface UmmahUser {
  uid: string;
  displayName: string;
  email?: string;
  photoURL: string;
  hasanat: number;
  lastSeen?: any;
  isPremium?: boolean;
}

interface FriendRequest {
  id: string;
  fromId: string;
  fromName?: string;
  fromPhoto?: string;
  fromEmail?: string;
  toId: string;
  toName?: string;
  toEmail?: string;
  status: 'pending' | 'accepted' | 'rejected';
  createdAt?: any;
}

export default function UmmahHubView({ 
  searchQuery, 
  setSearchQuery, 
  addHasanat,
  isPremium,
  onShowPremium
}: { 
  searchQuery: string, 
  setSearchQuery: (q: string) => void, 
  addHasanat?: (amount: number) => void,
  isPremium: boolean,
  onShowPremium: () => void
}) {
  const [users, setUsers] = useState<UmmahUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [sentRequests, setSentRequests] = useState<Record<string, string>>({}); // targetUid -> 'pending' | 'incoming' | 'accepted'
  const [incomingRequests, setIncomingRequests] = useState<FriendRequest[]>([]);
  const [filter, setFilter] = useState<'all' | 'premium' | 'active'>('all');
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<any>(null);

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
  }, [setSearchQuery]);

  const toggleListening = () => {
    if (isListening) {
      recognitionRef.current?.stop();
    } else {
      recognitionRef.current?.start();
      setIsListening(true);
    }
  };

  const currentUser = auth.currentUser;

  // Real-time listener for both sent and received friend requests
  useEffect(() => {
    if (!currentUser) return;

    if (currentUser.uid.startsWith('local_')) {
      const uid = currentUser.uid;
      const savedReceived = localStorage.getItem(`sanctuary_received_reqs_${uid}`);
      const savedSent = localStorage.getItem(`sanctuary_sent_reqs_${uid}`);
      const savedFriends = localStorage.getItem(`sanctuary_friends_${uid}`);
      
      const mapping: Record<string, string> = {};
      if (savedSent) {
        try {
          JSON.parse(savedSent).forEach((id: string) => { mapping[id] = 'pending'; });
        } catch {}
      }
      if (savedFriends) {
        try {
          JSON.parse(savedFriends).forEach((id: string) => { mapping[id] = 'accepted'; });
        } catch {}
      }
      if (savedReceived) {
        try {
          const rec: FriendRequest[] = JSON.parse(savedReceived);
          setIncomingRequests(rec);
          rec.forEach(r => { mapping[r.fromId] = 'incoming'; });
        } catch {}
      }
      setSentRequests(mapping);
      return;
    }

    // Listen to all requests involving current user
    const q = query(
      collection(db, 'friend_requests'),
      or(
        where('fromId', '==', currentUser.uid),
        where('toId', '==', currentUser.uid)
      )
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const mapping: Record<string, string> = {};
      const incomingList: FriendRequest[] = [];

      snapshot.docs.forEach(docSnap => {
        const data = docSnap.data();
        const reqItem: FriendRequest = {
          id: docSnap.id,
          fromId: data.fromId,
          fromName: data.fromName || 'Sanctuary Soul',
          fromPhoto: data.fromPhoto || '',
          fromEmail: data.fromEmail || '',
          toId: data.toId,
          toName: data.toName || '',
          toEmail: data.toEmail || '',
          status: data.status || 'pending',
          createdAt: data.createdAt
        };

        if (data.fromId === currentUser.uid) {
          mapping[data.toId] = data.status;
        } else if (data.toId === currentUser.uid || (currentUser.email && data.toEmail === currentUser.email)) {
          if (data.status === 'pending') {
            incomingList.push(reqItem);
            mapping[data.fromId] = 'incoming';
          } else if (data.status === 'accepted') {
            mapping[data.fromId] = 'accepted';
          }
        }
      });

      setIncomingRequests(incomingList);
      setSentRequests(mapping);
    }, (error) => {
      console.warn("Ummah friend requests stream notice:", error);
    });

    return () => unsubscribe();
  }, [currentUser?.uid, currentUser?.email]);

  // Load real members (SQL REST database + Firestore)
  useEffect(() => {
    if (!currentUser || currentUser.uid.startsWith('local_')) {
      setLoading(false);
      return;
    }
    const fetchUsers = async () => {
      try {
        setLoading(true);
        if (currentUser.uid.startsWith('rest_') || restDbClient.isLoggedIn()) {
          const rows = await restDbClient.getUsersDirectory('', 100);
          const userList = rows
            .map((data: any) => ({
              uid: data.uid,
              displayName: data.displayName || (data.email ? data.email.split('@')[0] : 'Sanctuary Member'),
              email: data.email || '',
              photoURL: data.photoURL || '',
              hasanat: Number(data.hasanat) || 0,
              lastSeen: data.lastSeen,
              isPremium: !!data.isPremium
            } as UmmahUser))
            .filter(u => u.uid !== currentUser?.uid);
          setUsers(userList);
          return;
        }

        const q = query(
          collection(db, 'users'),
          orderBy('hasanat', 'desc'),
          limit(200)
        );

        const snap = await getDocs(q);
        const userList = snap.docs
          .map(doc => {
            const data = doc.data();
            return {
              uid: doc.id,
              displayName: data.displayName || data.name || (data.email ? data.email.split('@')[0] : 'Sanctuary Member'),
              email: data.email || '',
              photoURL: data.photoURL || '',
              hasanat: Number(data.hasanat) || 0,
              lastSeen: data.lastSeen,
              isPremium: !!data.isPremium
            } as UmmahUser;
          })
          .filter(u => u.uid !== currentUser?.uid);
        
        setUsers(userList);
      } catch (error) {
        try {
          const rows = await restDbClient.getUsersDirectory('', 100);
          if (rows.length > 0) {
            setUsers(rows.filter((u: any) => u.uid !== currentUser?.uid));
            return;
          }
        } catch {}
        handleFirestoreError(error, OperationType.GET, 'users');
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, [currentUser?.uid]);

  // Send request with full payload for receiver visibility
  const handleSendRequest = async (targetUser: UmmahUser) => {
    if (!currentUser) return;

    try {
      const payload = {
        fromId: currentUser.uid,
        fromEmail: currentUser.email || '',
        fromName: currentUser.displayName || (currentUser.email ? currentUser.email.split('@')[0] : 'Sanctuary Soul'),
        fromPhoto: currentUser.photoURL || '',
        toId: targetUser.uid,
        toName: targetUser.displayName,
        toEmail: targetUser.email || '',
        status: 'pending',
        createdAt: serverTimestamp()
      };

      if (!currentUser.uid.startsWith('local_')) {
        await addDoc(collection(db, 'friend_requests'), payload);
      } else {
        const uid = currentUser.uid;
        const savedSent = localStorage.getItem(`sanctuary_sent_reqs_${uid}`);
        const currentList = savedSent ? JSON.parse(savedSent) : [];
        const nextList = Array.from(new Set([...currentList, targetUser.uid]));
        localStorage.setItem(`sanctuary_sent_reqs_${uid}`, JSON.stringify(nextList));
        setSentRequests(prev => ({ ...prev, [targetUser.uid]: 'pending' }));
      }

      if (addHasanat) addHasanat(25);
      notificationService.notify("Request Sent", `Friend request delivered to ${targetUser.displayName}.`, 'community');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'friend_requests');
    }
  };

  // Cancel sent request
  const handleCancelSentRequest = async (targetId: string) => {
    if (!currentUser) return;
    try {
      if (!currentUser.uid.startsWith('local_')) {
        const q = query(
          collection(db, 'friend_requests'),
          where('fromId', '==', currentUser.uid),
          where('toId', '==', targetId),
          where('status', '==', 'pending')
        );
        const snap = await getDocs(q);
        for (const d of snap.docs) {
          await deleteDoc(d.ref);
        }
      }
      setSentRequests(prev => {
        const copy = { ...prev };
        delete copy[targetId];
        return copy;
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, 'friend_requests');
    }
  };

  // Accept incoming friend request & establish instant direct chat room
  const handleAcceptRequest = async (req: FriendRequest) => {
    if (!currentUser) return;

    try {
      if (req.id && !req.id.startsWith('req_') && !currentUser.uid.startsWith('local_')) {
        await updateDoc(doc(db, 'friend_requests', req.id), {
          status: 'accepted',
          updatedAt: serverTimestamp()
        });

        // Compute deterministic canonical room ID for bidirectional real-time messaging
        const sorted = [currentUser.uid, req.fromId].sort();
        const roomId = `direct_${sorted.join('_')}`;

        await setDoc(doc(db, 'rooms', roomId), {
          id: roomId,
          name: req.fromName || 'Direct Chat',
          type: 'private',
          isBusiness: false,
          participants: [currentUser.uid, req.fromId],
          participantNames: {
            [currentUser.uid]: currentUser.displayName || 'Seeker',
            [req.fromId]: req.fromName || 'Seeker'
          },
          participantPhotos: {
            [currentUser.uid]: currentUser.photoURL || '',
            [req.fromId]: req.fromPhoto || ''
          },
          lastMessage: '🤝 Friend request accepted! Connected in sanctuary.',
          updatedAt: serverTimestamp(),
          createdBy: currentUser.uid
        }, { merge: true });
      }

      // Update local storage state
      const uid = currentUser.uid;
      const savedFriends = localStorage.getItem(`sanctuary_friends_${uid}`);
      const currentFriends = savedFriends ? JSON.parse(savedFriends) : [];
      const updatedFriends = Array.from(new Set([...currentFriends, req.fromId]));
      localStorage.setItem(`sanctuary_friends_${uid}`, JSON.stringify(updatedFriends));

      setSentRequests(prev => ({ ...prev, [req.fromId]: 'accepted' }));
      setIncomingRequests(prev => prev.filter(r => r.id !== req.id));

      if (addHasanat) addHasanat(30);
      notificationService.notify("Request Accepted", `You are now connected with ${req.fromName || 'a member'}!`, 'community');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'friend_requests');
    }
  };

  // Decline incoming friend request
  const handleDeclineRequest = async (reqId: string, fromId: string) => {
    try {
      if (reqId && !reqId.startsWith('req_') && currentUser && !currentUser.uid.startsWith('local_')) {
        await deleteDoc(doc(db, 'friend_requests', reqId));
      }
      setIncomingRequests(prev => prev.filter(r => r.id !== reqId));
      setSentRequests(prev => {
        const copy = { ...prev };
        delete copy[fromId];
        return copy;
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, 'friend_requests');
    }
  };

  const filteredUsers = users.filter(u => {
    const matchesSearch = u.displayName?.toLowerCase().includes(searchQuery.toLowerCase());
    if (filter === 'premium') return matchesSearch && u.isPremium;
    return matchesSearch;
  });

  return (
    <div className="space-y-10 pb-28">
      {/* Atmospheric Header Card */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-sidebar/90 via-[#081b28]/85 to-brand-depth/95 border border-white/10 p-6 sm:p-8 shadow-2xl flex flex-col lg:flex-row justify-between items-start lg:items-end gap-6">
        <img
          src={islamicGeometryBg}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover opacity-15 pointer-events-none select-none"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-brand-depth/85 via-brand-depth/50 to-transparent pointer-events-none" />
        <div className="relative z-10 space-y-2">
          <p className="text-xs font-bold text-brand-primary">Global Community</p>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-white tracking-tight leading-none">
            Ummah <span className="text-brand-primary">Hub</span>
          </h2>
          <p className="text-slate-300 font-medium text-sm sm:text-base max-w-md">
            Discover and connect with brothers and sisters on the same spiritual journey.
          </p>
        </div>

        <div className="relative z-10 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full lg:w-auto">
          <div className="relative group flex-1 lg:w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-brand-primary transition-colors" size={18} />
            <input
              type="text"
              placeholder="Search for a member..."
              className="w-full min-h-[44px] bg-black/35 border border-white/15 rounded-xl pl-10 pr-10 py-2.5 text-sm focus:outline-none focus:border-brand-primary transition-colors text-slate-100 placeholder:text-slate-500"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <button
              onClick={toggleListening}
              className={`absolute right-1 top-1/2 -translate-y-1/2 min-w-[36px] min-h-[36px] p-1.5 rounded-lg transition-colors flex items-center justify-center cursor-pointer ${isListening ? 'text-brand-primary' : 'text-slate-400 hover:text-white'}`}
              title="Voice Search"
            >
              <Mic size={18} />
            </button>
          </div>
          <div className="flex items-center gap-2 bg-black/30 border border-white/10 rounded-xl p-1">
            {['all', 'premium'].map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f as any)}
                className={`px-3.5 py-2 rounded-lg text-xs font-bold capitalize transition-colors cursor-pointer whitespace-nowrap ${
                  filter === f ? 'bg-brand-primary text-brand-depth' : 'text-slate-300 hover:text-white'
                }`}
              >
                {f === 'all' ? 'All Members' : 'Premium'}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Incoming Friend Requests */}
      {incomingRequests.length > 0 && (
        <motion.section
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-3xl bg-gradient-to-br from-brand-sidebar/90 via-[#081b28]/85 to-brand-depth/95 border border-brand-primary/25 p-5 sm:p-6 shadow-xl space-y-4"
        >
          <div className="flex items-center gap-3">
            <BellRing size={18} className="text-brand-primary shrink-0" />
            <div>
              <h3 className="text-base font-black text-white">
                Incoming Friend Requests ({incomingRequests.length})
              </h3>
              <p className="text-xs text-slate-400">
                Members wanting to connect in the sanctuary
              </p>
            </div>
          </div>

          <div className="divide-y divide-white/10">
            {incomingRequests.map((req) => (
              <div
                key={req.id}
                className="py-3.5 first:pt-1 last:pb-1 flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-11 h-11 rounded-full overflow-hidden bg-brand-depth border border-white/10 shrink-0">
                    <img
                      src={req.fromPhoto || `https://api.dicebear.com/7.x/avataaars/svg?seed=${req.fromId}`}
                      alt=""
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-sm font-bold text-white truncate">{req.fromName}</h4>
                    <p className="text-xs text-brand-primary">Sent you a connection request</p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => handleAcceptRequest(req)}
                    className="px-3.5 py-2 bg-brand-primary text-brand-depth rounded-xl text-xs font-bold hover:opacity-90 transition-opacity flex items-center gap-1.5 cursor-pointer"
                  >
                    <UserCheck size={14} /> Accept
                  </button>
                  <button
                    onClick={() => handleDeclineRequest(req.id, req.fromId)}
                    className="p-2 text-slate-400 hover:text-rose-400 rounded-xl transition-colors cursor-pointer"
                    title="Decline"
                  >
                    <XCircle size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </motion.section>
      )}

      {/* Users Directory */}
      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-black text-white flex items-center gap-2.5">
            <Filter size={16} className="text-brand-primary" />
            Community Directory
          </h3>
          <span className="text-xs font-semibold text-slate-400 tabular-nums">{filteredUsers.length} members</span>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} className="h-36 rounded-2xl bg-brand-sidebar/60 border border-white/10" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <AnimatePresence mode="popLayout">
              {filteredUsers.map((user, idx) => {
                const reqStatus = sentRequests[user.uid];
                const isOnline = !!(user.lastSeen && (Date.now() - (user.lastSeen?.toMillis ? user.lastSeen.toMillis() : new Date(user.lastSeen).getTime()) < 300000));

                return (
                  <motion.div
                    key={user.uid}
                    layout
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ delay: idx * 0.02 }}
                    className="group p-5 rounded-2xl bg-gradient-to-br from-brand-sidebar/80 via-[#081b28]/75 to-brand-depth/90 border border-white/10 hover:border-brand-primary/35 shadow-xl flex flex-col justify-between gap-4 transition-colors"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3.5 min-w-0">
                        <div className="relative shrink-0">
                          <div className="w-14 h-14 rounded-full overflow-hidden border border-white/15 bg-brand-depth">
                            <img src={user.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.uid}`} alt="" className="w-full h-full object-cover" />
                          </div>
                          {user.isPremium && (
                            <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-amber-500 rounded-full flex items-center justify-center text-brand-depth border-2 border-brand-depth">
                              <ShieldCheck size={12} />
                            </div>
                          )}
                        </div>

                        <div className="min-w-0">
                          <h4 className="text-base font-black text-white truncate">{user.displayName}</h4>
                          <p className="text-xs text-slate-400">
                            Level {Math.floor(user.hasanat / 500) + 1} Seeker{isOnline ? ' · Active now' : ''}
                          </p>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <p className="text-[11px] font-semibold text-brand-primary">Hasanat</p>
                        <p className="text-base font-black text-white tabular-nums">{user.hasanat.toLocaleString()}</p>
                      </div>
                    </div>

                    <div>
                      {reqStatus === 'incoming' ? (
                        <div className="flex gap-2">
                          <button
                            onClick={() => {
                              const matchedReq = incomingRequests.find(r => r.fromId === user.uid) || {
                                id: 'req_' + user.uid,
                                fromId: user.uid,
                                fromName: user.displayName,
                                fromPhoto: user.photoURL,
                                toId: currentUser?.uid || '',
                                status: 'pending' as const
                              };
                              handleAcceptRequest(matchedReq);
                            }}
                            className="flex-1 min-h-[42px] py-2 bg-brand-primary text-brand-depth rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            <UserCheck size={15} /> Accept Request
                          </button>
                          <button
                            onClick={() => {
                              const matchedReq = incomingRequests.find(r => r.fromId === user.uid);
                              if (matchedReq) handleDeclineRequest(matchedReq.id, user.uid);
                            }}
                            className="min-w-[42px] min-h-[42px] p-2 border border-white/10 hover:text-rose-400 text-slate-400 rounded-xl transition-colors cursor-pointer flex items-center justify-center"
                            title="Decline"
                          >
                            <XCircle size={16} />
                          </button>
                        </div>
                      ) : reqStatus === 'pending' ? (
                        <div className="flex gap-2">
                          <div className="flex-1 min-h-[42px] flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-bold border border-amber-500/25 text-amber-300">
                            <Clock size={14} /> Request Sent
                          </div>
                          <button
                            onClick={() => handleCancelSentRequest(user.uid)}
                            className="min-h-[42px] px-3.5 border border-white/10 hover:text-rose-400 text-slate-300 rounded-xl text-xs font-bold transition-colors cursor-pointer"
                            title="Cancel Request"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : reqStatus === 'accepted' ? (
                        <div className="flex gap-2">
                          <div className="flex-1 min-h-[42px] flex items-center justify-center gap-2 py-2 rounded-xl text-xs font-bold border border-brand-primary/25 text-brand-primary">
                            <CheckCircle2 size={15} /> Connected
                          </div>
                          <button
                            onClick={() => {
                              window.location.hash = '#/chat';
                            }}
                            className="shrink-0 w-11 h-11 bg-brand-primary text-brand-depth rounded-xl flex items-center justify-center hover:opacity-90 transition-opacity cursor-pointer"
                            title="Open Chat"
                          >
                            <MessageCircle size={18} />
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => handleSendRequest(user)}
                          className="w-full min-h-[42px] py-2 border border-white/15 hover:bg-brand-primary hover:text-brand-depth hover:border-brand-primary text-white rounded-xl text-xs font-bold transition-colors flex items-center justify-center gap-2 cursor-pointer"
                        >
                          <UserPlus size={15} />
                          Connect
                        </button>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        )}

        {!loading && filteredUsers.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 px-6 text-center space-y-4 rounded-3xl bg-gradient-to-br from-brand-sidebar/80 via-[#081b28]/75 to-brand-depth/90 border border-white/10">
            <Users size={36} className="text-slate-500" />
            <div className="space-y-1">
              <h4 className="text-lg font-black text-white">Member not found</h4>
              <p className="text-slate-400 max-w-xs text-sm">Try searching for a different name or browse the full community.</p>
            </div>
            <button
              onClick={() => { setSearchQuery(''); setFilter('all'); }}
              className="text-brand-primary text-xs font-bold hover:underline cursor-pointer"
            >
              Clear Search Filters
            </button>
          </div>
        )}
      </section>

      {/* Community Insights Footer */}
      <section className="rounded-3xl bg-gradient-to-br from-brand-sidebar/90 via-[#081b28]/85 to-brand-depth/95 border border-white/10 p-6 sm:p-8 shadow-2xl flex flex-col lg:flex-row lg:items-center justify-between gap-8">
        <div className="space-y-3 max-w-lg">
          <h3 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            The Power of <span className="text-brand-primary">Collective Wisdom</span>
          </h3>
          <p className="text-slate-400 text-sm leading-relaxed">
            Every heart you connect with in the Ummah Hub expands your spiritual horizon. Share knowledge, track goals together, and uplift the global community.
          </p>
        </div>

        <div className="flex items-center divide-x divide-white/10 bg-black/30 border border-white/10 rounded-2xl px-6 py-4">
          <div className="pr-8 space-y-0.5">
            <p className="text-2xl font-black text-white tabular-nums">4.2M+</p>
            <p className="text-xs font-semibold text-slate-400">Global Members</p>
          </div>
          <div className="pl-8 space-y-0.5">
            <p className="text-2xl font-black text-white tabular-nums">128k</p>
            <p className="text-xs font-semibold text-slate-400">Active Today</p>
          </div>
        </div>
      </section>
    </div>
  );
}
