import React, { useState, useEffect, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  GraduationCap,
  Sparkles,
  BookOpen,
  Search,
  Share2,
  Heart,
  Eye,
  Check,
  Copy,
  ChevronLeft,
  ChevronRight,
  Shield,
  Plus,
  Maximize2,
  X,
  ExternalLink,
  Award,
  BookMarked,
  Filter,
  CheckCircle2,
  Layers,
  Image as ImageIcon,
  MessageCircle,
  Send,
  Trash2
} from 'lucide-react';
import { 
  IslamicWisdomService, 
  IslamicTeachingItem, 
  WisdomComment,
  DEFAULT_ISLAMIC_TEACHINGS 
} from '../services/islamicWisdomService.ts';
import { shareService } from '../services/shareService.ts';
import { AdminConfigService } from '../services/adminConfigService.ts';
import quranMushafBg from '../assets/images/resource_quran_mushaf_1795771954829.jpg';

interface IslamicWisdomViewProps {
  onBack?: () => void;
  addHasanat?: (amount: number) => void;
  currentUser?: any;
  onOpenAdmin?: () => void;
  searchQuery?: string;
  isPremium?: boolean;
  onShowPremium?: () => void;
}

export default function IslamicWisdomView({
  onBack,
  addHasanat,
  currentUser,
  onOpenAdmin,
  searchQuery: externalSearch = '',
  isPremium,
  onShowPremium
}: IslamicWisdomViewProps) {
  const [teachings, setTeachings] = useState<IslamicTeachingItem[]>(DEFAULT_ISLAMIC_TEACHINGS);
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [internalSearch, setInternalSearch] = useState<string>('');
  const [activeTeaching, setActiveTeaching] = useState<IslamicTeachingItem | null>(null);
  const [selectedImageModal, setSelectedImageModal] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [readTeachingIds, setReadTeachingIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('sanctuary_read_teachings');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [likedTeachingIds, setLikedTeachingIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('sanctuary_liked_teachings');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [commentModalTeaching, setCommentModalTeaching] = useState<IslamicTeachingItem | null>(null);
  const [wisdomComments, setWisdomComments] = useState<WisdomComment[]>([]);
  const [commentInput, setCommentInput] = useState<string>('');
  const [replyingTo, setReplyingTo] = useState<WisdomComment | null>(null);
  const [isSendingComment, setIsSendingComment] = useState<boolean>(false);
  const recordedWisdomViewsRef = useRef<Set<string>>(
    (() => {
      try {
        const raw = sessionStorage.getItem('sanctuary_viewed_wisdom');
        return raw ? new Set<string>(JSON.parse(raw)) : new Set<string>();
      } catch {
        return new Set<string>();
      }
    })()
  );

  const recordWisdomView = (teachingId: string) => {
    if (!teachingId || recordedWisdomViewsRef.current.has(teachingId)) return;
    recordedWisdomViewsRef.current.add(teachingId);
    try {
      sessionStorage.setItem('sanctuary_viewed_wisdom', JSON.stringify(Array.from(recordedWisdomViewsRef.current)));
    } catch {}
    setTeachings(prev =>
      prev.map(t => (t.id === teachingId ? { ...t, views: (t.views || 0) + 1 } : t))
    );
    IslamicWisdomService.recordView(teachingId);
  };

  // Subscribe to real-time teachings from Firestore
  useEffect(() => {
    const unsub = IslamicWisdomService.subscribeToTeachings((list) => {
      setTeachings(list);
      if (!activeTeaching && list.length > 0) {
        setActiveTeaching(list[0]);
      }
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    const id = commentModalTeaching?.id;
    setCommentInput('');
    setReplyingTo(null);
    if (!id) {
      setWisdomComments([]);
      return;
    }
    recordWisdomView(id);
    const unsub = IslamicWisdomService.subscribeToComments(id, (list) => {
      setWisdomComments(list);
      setTeachings(prev => prev.map(t => (t.id === id ? { ...t, commentsCount: list.length } : t)));
    });
    return () => unsub();
  }, [commentModalTeaching?.id]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const getWisdomCommentsCount = (item: IslamicTeachingItem): number => {
    if (commentModalTeaching?.id === item.id) {
      return Math.max(wisdomComments.length, item.commentsCount || 0);
    }
    return Math.max(item.commentsCount || 0, IslamicWisdomService.getLocalComments(item.id).length);
  };

  const handleSubmitWisdomComment = async (e?: React.FormEvent, preset?: string) => {
    if (e) e.preventDefault();
    if (!commentModalTeaching) return;
    const textVal = (preset !== undefined ? preset : commentInput).trim();
    if (!textVal || isSendingComment) return;
    setIsSendingComment(true);
    try {
      const created = await IslamicWisdomService.addComment(commentModalTeaching.id, {
        text: textVal,
        user: currentUser,
        parentCommentId: replyingTo ? (replyingTo.parentCommentId || replyingTo.id) : undefined,
        replyToUser: replyingTo?.userName
      });
      if (created) {
        setWisdomComments(prev => [...prev.filter(c => c.id !== created.id), created]);
        setCommentInput('');
        setReplyingTo(null);
        if (addHasanat) addHasanat(10);
        showToast('Wisdom reflection posted! +10 Hasanat ✨');
      }
    } finally {
      setIsSendingComment(false);
    }
  };

  const handleCopyTeaching = (item: IslamicTeachingItem) => {
    const text = `📖 "${item.title}"\n\n${item.arabicText ? item.arabicText + '\n\n' : ''}${item.content}\n\n— Source: ${item.scholarOrSource || 'Sacred Tradition'}\nShared via Sanctuary Islamic Wisdom`;
    navigator.clipboard.writeText(text);
    setCopiedId(item.id);
    showToast('Teaching copied to clipboard!');
    setTimeout(() => setCopiedId(null), 2500);
  };

  const activeUid = currentUser?.uid || (typeof localStorage !== 'undefined' ? localStorage.getItem('guest_user_id') : null) || 'guest';

  const isTeachingLiked = (item: IslamicTeachingItem): boolean => {
    return (item.likedBy || []).includes(activeUid) || likedTeachingIds.includes(item.id);
  };

  const handleLikeTeaching = async (id: string) => {
    const res = await IslamicWisdomService.toggleLikeTeaching(id, currentUser);
    let next: string[];
    if (!res.liked) {
      next = likedTeachingIds.filter(i => i !== id);
    } else {
      next = Array.from(new Set([...likedTeachingIds, id]));
      if (addHasanat) addHasanat(15);
      showToast('+15 Hasanat! Reflection saved & shared with fellow seekers ✨');
    }
    setLikedTeachingIds(next);
    localStorage.setItem('sanctuary_liked_teachings', JSON.stringify(next));
  };

  const handleShareTeaching = (item: IslamicTeachingItem) => {
    const text = `📖 "${item.title}"\n\n${item.arabicText ? item.arabicText + '\n\n' : ''}${item.content}\n\n— Source: ${item.scholarOrSource || 'Sacred Tradition'}`;
    shareService.open({
      title: item.title,
      badge: item.categoryLabel || 'Islamic Wisdom',
      text,
      arabic: item.arabicText,
      source: item.scholarOrSource || 'Sacred Tradition',
      imageUrl: item.imageUrl || undefined,
      onShared: () => {
        IslamicWisdomService.recordShare(item.id);
      },
      onShareToNoor: (note) => IslamicWisdomService.shareTeachingToNoor(item, currentUser, note)
    });
  };

  const handleMarkAsRead = (item: IslamicTeachingItem) => {
    if (readTeachingIds.includes(item.id)) return;
    const next = [...readTeachingIds, item.id];
    setReadTeachingIds(next);
    localStorage.setItem('sanctuary_read_teachings', JSON.stringify(next));
    if (addHasanat) addHasanat(25);
    showToast(`Claimed +25 Hasanat for reflecting upon "${item.title.slice(0, 24)}..." 🌟`);
  };

  const query = (internalSearch || externalSearch).toLowerCase().trim();

  const filteredTeachings = useMemo(() => {
    return teachings.filter(t => {
      const matchCat = activeCategory === 'all' || t.category === activeCategory;
      const matchQuery = !query ||
        t.title.toLowerCase().includes(query) ||
        t.content.toLowerCase().includes(query) ||
        (t.arabicText && t.arabicText.includes(query)) ||
        (t.scholarOrSource && t.scholarOrSource.toLowerCase().includes(query));
      return matchCat && matchQuery;
    });
  }, [teachings, activeCategory, query]);

  useEffect(() => {
    if (filteredTeachings.length === 0 || typeof IntersectionObserver === 'undefined') return;
    const timers = new Map<string, ReturnType<typeof setTimeout>>();
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const wisdomId = entry.target.getAttribute('data-wisdom-id');
          if (!wisdomId) return;
          if (entry.isIntersecting && entry.intersectionRatio >= 0.45) {
            if (!recordedWisdomViewsRef.current.has(wisdomId) && !timers.has(wisdomId)) {
              const t = setTimeout(() => {
                timers.delete(wisdomId);
                recordWisdomView(wisdomId);
              }, 500);
              timers.set(wisdomId, t);
            }
          } else {
            const existing = timers.get(wisdomId);
            if (existing) {
              clearTimeout(existing);
              timers.delete(wisdomId);
            }
          }
        });
      },
      { threshold: [0.45] }
    );
    const nodes = document.querySelectorAll('[data-wisdom-id]');
    nodes.forEach(node => obs.observe(node));
    return () => {
      timers.forEach(t => clearTimeout(t));
      timers.clear();
      obs.disconnect();
    };
  }, [filteredTeachings]);

  const categories = [
    { id: 'all', label: 'All Wisdom' },
    { id: 'hadith_pearls', label: 'Hadith Pearls' },
    { id: 'quran_insights', label: 'Quranic Insights' },
    { id: 'prophetic_sunnah', label: 'Prophetic Sunnah' },
    { id: 'akhlaq_character', label: 'Akhlaq & Character' },
    { id: 'spirituality', label: 'Tazkiyah & Heart' },
    { id: 'daily_reminders', label: 'Daily Reminders' },
  ];

  return (
    <div className="min-h-screen pb-32 text-white space-y-8">
      {/* Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className="fixed top-20 right-6 z-50 bg-emerald-500 text-slate-950 font-black text-xs px-5 py-3.5 rounded-2xl shadow-2xl flex items-center gap-2.5 border border-emerald-300"
          >
            <CheckCircle2 size={16} />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Fullscreen Picture Lightbox Modal */}
      <AnimatePresence>
        {selectedImageModal && (
          <div 
            onClick={() => setSelectedImageModal(null)}
            className="fixed inset-0 z-50 bg-black/90 backdrop-blur-xl flex items-center justify-center p-4 cursor-pointer"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.85 }}
              className="relative max-w-4xl max-h-[85vh] rounded-3xl overflow-hidden shadow-2xl border border-white/20"
              onClick={(e) => e.stopPropagation()}
            >
              <img 
                src={selectedImageModal} 
                alt="Sacred Teaching Visual" 
                className="w-full h-full object-contain max-h-[85vh] bg-slate-950" 
              />
              <button
                onClick={() => setSelectedImageModal(null)}
                className="absolute top-4 right-4 p-2.5 bg-black/60 hover:bg-black/90 text-white rounded-full transition-colors cursor-pointer border border-white/20"
              >
                <X size={20} />
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 space-y-10">
        {/* Atmospheric Hero Section */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-950/60 via-[#081b28]/90 to-brand-depth/95 border border-emerald-500/20 p-6 sm:p-8 shadow-2xl space-y-6">
          <img
            src={quranMushafBg}
            alt=""
            aria-hidden="true"
            className="absolute inset-0 w-full h-full object-cover opacity-20 pointer-events-none select-none"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-brand-depth/95 via-brand-depth/75 to-transparent pointer-events-none" />
          <div className="relative z-10 space-y-6">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <div className="flex items-center gap-2.5 flex-wrap text-[10px] font-black uppercase tracking-widest">
                <span className="text-emerald-400 flex items-center gap-1.5">
                  <GraduationCap size={13} /> Sacred Ilm Repository
                </span>
                <span className="text-slate-600" aria-hidden="true">·</span>
                <span className="text-amber-300 tabular-nums">
                  {teachings.length} Curated Teachings
                </span>
                <span className="text-slate-600" aria-hidden="true">·</span>
                <span className="text-purple-300 tabular-nums">
                  {readTeachingIds.length} Studied
                </span>
              </div>
              
              <h1 className="text-3xl sm:text-5xl font-black text-white italic tracking-tight flex items-center gap-3">
                <span>Islamic</span>
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-teal-300 to-amber-300">Wisdom</span>
              </h1>
              
              <p className="text-xs sm:text-sm text-slate-300 font-medium leading-relaxed">
                Explore sacred teachings, authentic Prophetic pearls, inspiring picture cards, and heart-softening spiritual lessons uploaded directly by scholars & administrators.
              </p>
            </div>

            {onOpenAdmin && AdminConfigService.isAdminUser(currentUser) && (
              <button
                onClick={onOpenAdmin}
                className="px-5 py-3 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-black rounded-xl text-xs transition-all flex items-center gap-2 cursor-pointer w-full sm:w-auto justify-center"
              >
                <Shield size={16} />
                <span>Admin Upload Teachings</span>
              </button>
            )}
          </div>

          {/* Search & Category Filter Bar */}
          <div className="pt-4 border-t border-white/10 flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
            <div className="flex items-center gap-5 overflow-x-auto pb-1 w-full md:w-auto no-scrollbar">
              {categories.map(cat => {
                const isActive = activeCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    onClick={() => setActiveCategory(cat.id)}
                    className={`pb-2 border-b-2 text-xs font-black uppercase tracking-wider transition-all shrink-0 cursor-pointer whitespace-nowrap ${
                      isActive
                        ? 'border-emerald-400 text-emerald-400'
                        : 'border-transparent text-slate-400 hover:text-white'
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>

            <div className="relative w-full md:w-72">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" size={14} />
              <input
                type="text"
                placeholder="Search teachings, scholars..."
                value={internalSearch}
                onChange={(e) => setInternalSearch(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-xl pl-9 pr-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-400 transition-colors"
              />
              {internalSearch && (
                <button
                  onClick={() => setInternalSearch('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white text-xs"
                >
                  <X size={13} />
                </button>
              )}
            </div>
          </div>
          </div>
        </div>

        {/* Featured Wisdom Spotlight */}
        {filteredTeachings.some(t => t.featured) && (
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Sparkles size={16} className="text-amber-400" />
              <h2 className="text-xs font-black uppercase tracking-widest text-slate-400">Featured Teachings of the Week</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filteredTeachings.filter(t => t.featured).slice(0, 2).map((item) => (
                <div
                  key={item.id}
                  data-wisdom-id={item.id}
                  className="p-5 sm:p-6 rounded-2xl bg-gradient-to-br from-brand-sidebar/85 via-[#081b28]/80 to-brand-depth/95 border border-amber-400/20 hover:border-amber-400/40 shadow-xl space-y-4 flex flex-col justify-between group transition-all"
                >
                  {item.imageUrl ? (
                    <div className="relative h-52 w-full rounded-2xl overflow-hidden bg-slate-900 cursor-pointer" onClick={() => { recordWisdomView(item.id); setSelectedImageModal(item.imageUrl); }}>
                      <img
                        src={item.imageUrl}
                        alt={item.title}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                        onError={(e) => {
                          (e.target as HTMLImageElement).style.display = 'none';
                        }}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent" />
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          recordWisdomView(item.id);
                          setSelectedImageModal(item.imageUrl);
                        }}
                        className="absolute bottom-3 right-3 p-2 rounded-xl bg-black/60 hover:bg-black/90 text-white transition-colors"
                        title="View Fullscreen Picture"
                      >
                        <Maximize2 size={14} />
                      </button>
                    </div>
                  ) : null}

                  <div className="space-y-3 flex-1 flex flex-col justify-between">
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2 text-[10px] font-black uppercase tracking-wider">
                        <div className="flex items-center gap-2">
                          <span className="text-emerald-400">{item.categoryLabel || item.category}</span>
                          <span className="text-slate-600" aria-hidden="true">·</span>
                          <span className="text-amber-400 inline-flex items-center gap-1"><Sparkles size={10} /> Featured</span>
                        </div>
                        <span className="inline-flex items-center gap-1 text-slate-400 font-semibold tabular-nums normal-case" title="Total views">
                          <Eye size={12} className="text-slate-400" />
                          {(item.views || 0).toLocaleString()} views
                        </span>
                      </div>
                      <h3 className="text-lg font-black text-white group-hover:text-emerald-300 transition-colors">
                        {item.title}
                      </h3>

                      {item.arabicText && (
                        <p className="text-right font-serif text-lg font-bold text-amber-200/90 leading-relaxed py-2 border-y border-amber-500/15">
                          {item.arabicText}
                        </p>
                      )}

                      <p className="text-xs text-slate-300 leading-relaxed">
                        {item.content}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-white/10 flex items-center justify-between gap-2">
                      <div className="text-[11px] text-slate-400 font-medium">
                        <span>Source: </span>
                        <span className="font-bold text-white">{item.scholarOrSource || 'Sacred Tradition'}</span>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setCommentModalTeaching(item)}
                          className="px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-emerald-500/15 border border-white/10 text-emerald-300 text-[11px] font-bold flex items-center gap-1 cursor-pointer tabular-nums"
                          title="View & post comments"
                        >
                          <MessageCircle size={13} />
                          <span>{getWisdomCommentsCount(item)}</span>
                        </button>
                        <button
                          onClick={() => handleLikeTeaching(item.id)}
                          className={`px-2 py-1.5 rounded-lg transition-colors cursor-pointer flex items-center gap-1 text-[11px] font-bold tabular-nums ${
                            isTeachingLiked(item)
                              ? 'bg-rose-500/20 text-rose-400'
                              : 'bg-white/5 text-slate-400 hover:text-white'
                          }`}
                          title="Like Teaching"
                        >
                          <Heart size={13} className={isTeachingLiked(item) ? 'fill-rose-400' : ''} />
                          <span>{item.likes || 0}</span>
                        </button>
                        <button
                          onClick={() => handleShareTeaching(item)}
                          className="px-2 py-1.5 rounded-lg bg-white/5 text-slate-400 hover:text-cyan-300 transition-colors cursor-pointer flex items-center gap-1 text-[11px] font-bold tabular-nums"
                          title="Share Teaching"
                        >
                          <Share2 size={13} />
                          {(item.sharesCount || 0) > 0 && <span>{item.sharesCount}</span>}
                        </button>
                        <button
                          onClick={() => handleCopyTeaching(item)}
                          className="p-2 rounded-lg text-slate-400 hover:text-white transition-colors cursor-pointer"
                          title="Copy Teaching"
                        >
                          {copiedId === item.id ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
                        </button>
                        <button
                          onClick={() => handleMarkAsRead(item)}
                          disabled={readTeachingIds.includes(item.id)}
                          className={`px-3 py-1.5 rounded-xl text-[11px] font-black transition-all flex items-center gap-1.5 cursor-pointer ${
                            readTeachingIds.includes(item.id)
                              ? 'text-emerald-400 border border-emerald-500/30'
                              : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
                          }`}
                        >
                          {readTeachingIds.includes(item.id) ? (
                            <>
                              <CheckCircle2 size={12} />
                              <span>Studied</span>
                            </>
                          ) : (
                            <>
                              <Award size={12} />
                              <span>+25 Hasanat</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* All Teachings Grid */}
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <BookOpen size={16} className="text-emerald-400" />
              <h2 className="text-xs font-black uppercase tracking-widest text-slate-400 tabular-nums">
                Wisdom & Teachings Gallery ({filteredTeachings.length})
              </h2>
            </div>
            <span className="text-xs text-slate-500 font-mono">
              Tap photo to enlarge
            </span>
          </div>

          {filteredTeachings.length === 0 ? (
            <div className="p-12 rounded-3xl bg-gradient-to-br from-brand-sidebar/80 via-[#081b28]/75 to-brand-depth/90 border border-white/10 text-center space-y-4 shadow-xl">
              <GraduationCap size={40} className="text-slate-500 mx-auto" />
              <h3 className="text-base font-black text-white">No teachings found</h3>
              <p className="text-xs text-slate-400">Try adjusting your search terms or filter category.</p>
              {onOpenAdmin && (
                <button
                  onClick={onOpenAdmin}
                  className="px-5 py-2 rounded-xl border border-white/15 hover:bg-white/5 text-white text-xs font-bold transition-all"
                >
                  Upload First Teaching via Admin Hub
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredTeachings.map((item) => {
                const isRead = readTeachingIds.includes(item.id);
                const isLiked = isTeachingLiked(item);

                return (
                  <div
                    key={item.id}
                    data-wisdom-id={item.id}
                    className="p-5 sm:p-6 rounded-2xl bg-gradient-to-br from-brand-sidebar/80 via-[#081b28]/75 to-brand-depth/90 border border-white/10 hover:border-emerald-400/35 shadow-xl flex flex-col justify-between group space-y-4 transition-all"
                  >
                    {item.imageUrl && (
                      <div 
                        className="relative h-44 w-full rounded-2xl overflow-hidden bg-slate-950 cursor-pointer"
                        onClick={() => { recordWisdomView(item.id); setSelectedImageModal(item.imageUrl); }}
                      >
                        <img
                          src={item.imageUrl}
                          alt={item.title}
                          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                          onError={(e) => {
                            (e.target as HTMLImageElement).style.display = 'none';
                          }}
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent" />
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            recordWisdomView(item.id);
                            setSelectedImageModal(item.imageUrl);
                          }}
                          className="absolute bottom-3 right-3 p-1.5 rounded-lg bg-black/60 hover:bg-black/90 text-white transition-colors"
                          title="View Fullscreen"
                        >
                          <Maximize2 size={13} />
                        </button>
                      </div>
                    )}

                    <div className="space-y-3 flex-1 flex flex-col justify-between">
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-emerald-400 text-[10px] font-black uppercase tracking-wider truncate">
                            {item.categoryLabel || item.category}
                          </span>
                          <span className="inline-flex items-center gap-1 text-[10px] text-slate-400 font-semibold tabular-nums shrink-0" title="Total views">
                            <Eye size={11} className="text-slate-400" />
                            {(item.views || 0).toLocaleString()}
                          </span>
                        </div>
                        <h3 className="font-black text-white text-sm group-hover:text-emerald-300 transition-colors line-clamp-2">
                          {item.title}
                        </h3>

                        {item.arabicText && (
                          <p className="text-right font-serif text-sm font-bold text-amber-200/90 leading-relaxed py-2 border-y border-amber-500/15 line-clamp-2">
                            {item.arabicText}
                          </p>
                        )}

                        <p className="text-xs text-slate-300 leading-relaxed line-clamp-4">
                          {item.content}
                        </p>
                      </div>

                      <div className="pt-3 border-t border-white/10 flex items-center justify-between gap-2">
                        <span className="text-[10px] text-slate-400 font-bold truncate max-w-[140px]">
                          {item.scholarOrSource || 'Sacred Tradition'}
                        </span>

                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => setCommentModalTeaching(item)}
                            className="px-2 py-1 rounded-lg bg-white/5 hover:bg-emerald-500/15 border border-white/10 text-emerald-300 text-[10px] font-bold flex items-center gap-1 cursor-pointer tabular-nums"
                            title="Comments"
                          >
                            <MessageCircle size={12} />
                            <span>{getWisdomCommentsCount(item)}</span>
                          </button>
                          <button
                            onClick={() => handleLikeTeaching(item.id)}
                            className={`px-2 py-1 rounded-lg transition-colors cursor-pointer flex items-center gap-1 text-[10px] font-bold tabular-nums ${
                              isLiked
                                ? 'bg-rose-500/20 text-rose-400'
                                : 'bg-white/5 text-slate-400 hover:text-white'
                            }`}
                            title="Like Teaching"
                          >
                            <Heart size={12} className={isLiked ? 'fill-rose-400' : ''} />
                            <span>{item.likes || 0}</span>
                          </button>

                          <button
                            onClick={() => handleShareTeaching(item)}
                            className="px-2 py-1 rounded-lg bg-white/5 text-slate-400 hover:text-cyan-300 transition-colors cursor-pointer flex items-center gap-1 text-[10px] font-bold tabular-nums"
                            title="Share Teaching"
                          >
                            <Share2 size={12} />
                            {(item.sharesCount || 0) > 0 && <span>{item.sharesCount}</span>}
                          </button>
                          
                          <button
                            onClick={() => handleCopyTeaching(item)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-white transition-colors cursor-pointer"
                            title="Copy Teaching"
                          >
                            {copiedId === item.id ? <Check size={13} className="text-emerald-400" /> : <Copy size={13} />}
                          </button>

                          <button
                            onClick={() => handleMarkAsRead(item)}
                            disabled={isRead}
                            className={`px-2.5 py-1 rounded-lg text-[10px] font-black transition-all flex items-center gap-1 cursor-pointer ${
                              isRead
                                ? 'text-emerald-400 border border-emerald-500/20'
                                : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
                            }`}
                          >
                            {isRead ? (
                              <>
                                <Check size={11} />
                                <span>Read</span>
                              </>
                            ) : (
                              <>
                                <Award size={11} />
                                <span>+25</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Comments Modal for Islamic Wisdom Card */}
      <AnimatePresence>
        {commentModalTeaching && (
          <div
            onClick={() => setCommentModalTeaching(null)}
            className="fixed inset-0 z-50 bg-black/85 backdrop-blur-lg flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-xl max-h-[85vh] bg-slate-950 border border-white/15 rounded-3xl shadow-2xl flex flex-col overflow-hidden"
            >
              <div className="p-4 sm:p-5 border-b border-white/10 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-wider text-emerald-400">
                    <span>{commentModalTeaching.categoryLabel || commentModalTeaching.category}</span>
                    <span className="text-slate-500 tabular-nums">· {(commentModalTeaching.views || 0).toLocaleString()} views</span>
                  </div>
                  <h3 className="text-sm sm:text-base font-black text-white truncate mt-0.5">
                    {commentModalTeaching.title}
                  </h3>
                </div>
                <button
                  onClick={() => setCommentModalTeaching(null)}
                  className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-slate-300 cursor-pointer"
                >
                  <X size={16} />
                </button>
              </div>

              <div className="px-4 py-2.5 flex items-center gap-1.5 overflow-x-auto no-scrollbar border-b border-white/5 bg-slate-900/50">
                {['🤲 Ameen', '✨ SubhanAllah', '📖 JazakAllah Khair', '💎 Beneficial Reminder'].map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => handleSubmitWisdomComment(undefined, chip)}
                    className="px-3 py-1 rounded-full bg-white/5 hover:bg-emerald-500/20 border border-white/10 text-[11px] font-bold text-slate-200 hover:text-emerald-300 shrink-0 cursor-pointer"
                  >
                    {chip}
                  </button>
                ))}
              </div>

              <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3">
                {wisdomComments.length === 0 ? (
                  <div className="py-10 text-center space-y-1">
                    <MessageCircle size={24} className="text-emerald-400/60 mx-auto" />
                    <p className="text-xs font-bold text-slate-300">No comments yet</p>
                    <p className="text-[11px] text-slate-500">Share your reflection on this wisdom card.</p>
                  </div>
                ) : (
                  wisdomComments.filter(c => !c.parentCommentId).map((c) => {
                    const uid = currentUser?.uid || localStorage.getItem('guest_user_id') || '';
                    const isAdmin = AdminConfigService.isAdminUser(currentUser);
                    const canDelete = isAdmin || (uid && c.userId === uid);
                    const isLiked = (c.likedBy || []).includes(uid);
                    const replies = wisdomComments.filter(r => r.parentCommentId === c.id);
                    return (
                      <div key={c.id} className="p-3 rounded-2xl bg-white/[0.04] border border-white/10 space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <div className="space-y-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-xs font-black text-white">{c.userName}</span>
                              {c.userRole && (
                                <span className="text-[9px] font-bold uppercase text-amber-300 bg-amber-500/15 px-1.5 py-0.5 rounded">{c.userRole}</span>
                              )}
                            </div>
                            <p className="text-xs text-slate-200 leading-relaxed break-words">{c.text}</p>
                            <div className="flex items-center gap-2 pt-1">
                              <button
                                type="button"
                                onClick={() => IslamicWisdomService.reactToComment(commentModalTeaching.id, c.id, uid)}
                                className={`px-2 py-0.5 rounded text-[10px] font-bold flex items-center gap-1 cursor-pointer tabular-nums ${
                                  isLiked ? 'bg-rose-500/20 text-rose-300' : 'bg-white/5 text-slate-400 hover:text-rose-300'
                                }`}
                              >
                                <Heart size={10} className={isLiked ? 'fill-rose-400' : ''} />
                                {c.likesCount || 0}
                              </button>
                              <button
                                type="button"
                                onClick={() => setReplyingTo(c)}
                                className="px-2 py-0.5 rounded text-[10px] font-bold bg-white/5 text-slate-400 hover:text-white cursor-pointer"
                              >
                                Reply
                              </button>
                            </div>
                          </div>
                          {canDelete && (
                            <button
                              type="button"
                              onClick={() => IslamicWisdomService.deleteComment(commentModalTeaching.id, c.id, currentUser)}
                              className="p-1.5 text-slate-500 hover:text-rose-400 cursor-pointer shrink-0"
                            >
                              <Trash2 size={13} />
                            </button>
                          )}
                        </div>
                        {replies.length > 0 && (
                          <div className="ml-5 pl-3 border-l border-emerald-500/25 space-y-1.5">
                            {replies.map(r => (
                              <div key={r.id} className="p-2 rounded-xl bg-black/30 text-xs flex items-start justify-between gap-2">
                                <div>
                                  <span className="font-bold text-white mr-1.5">{r.userName}</span>
                                  {r.replyToUser && <span className="text-emerald-300 mr-1.5">@{r.replyToUser}</span>}
                                  <p className="text-slate-300 mt-0.5">{r.text}</p>
                                </div>
                                {(isAdmin || (uid && r.userId === uid)) && (
                                  <button
                                    type="button"
                                    onClick={() => IslamicWisdomService.deleteComment(commentModalTeaching.id, r.id, currentUser)}
                                    className="p-1 text-slate-500 hover:text-rose-400 cursor-pointer shrink-0"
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
                  })
                )}
              </div>

              <form onSubmit={(e) => handleSubmitWisdomComment(e)} className="p-4 border-t border-white/10 bg-slate-900/70 space-y-2">
                {replyingTo && (
                  <div className="flex items-center justify-between text-[11px] text-emerald-300 px-2">
                    <span>Replying to <strong>@{replyingTo.userName}</strong></span>
                    <button type="button" onClick={() => setReplyingTo(null)} className="text-slate-400 hover:text-white">
                      <X size={12} />
                    </button>
                  </div>
                )}
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={commentInput}
                    onChange={(e) => setCommentInput(e.target.value)}
                    placeholder="Write a spiritual reflection..."
                    className="flex-1 min-h-[42px] bg-white/5 border border-white/15 focus:border-emerald-400 rounded-xl px-3.5 text-xs text-white placeholder-slate-500 outline-none"
                  />
                  <button
                    type="submit"
                    disabled={!commentInput.trim() || isSendingComment}
                    className="min-h-[42px] px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 text-slate-950 font-black text-xs flex items-center gap-1.5 cursor-pointer"
                  >
                    <Send size={13} />
                    <span>Post</span>
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
