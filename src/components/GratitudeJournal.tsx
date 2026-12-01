import React, { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Heart, 
  Sparkles, 
  BookOpen, 
  Plus, 
  Calendar, 
  Flame, 
  Award, 
  Trash2, 
  Volume2, 
  Copy, 
  Check, 
  Mic, 
  MicOff, 
  Send, 
  Search, 
  Filter, 
  ChevronDown, 
  Smile, 
  Sun, 
  Feather, 
  RefreshCw, 
  CheckCircle2,
  Clock,
  MessageCircle,
  Quote,
  Loader2
} from 'lucide-react';
import { 
  collection, 
  doc, 
  addDoc, 
  deleteDoc, 
  updateDoc, 
  query, 
  orderBy, 
  onSnapshot, 
  serverTimestamp,
  increment,
  db
} from '../lib/sanctuaryStore.ts';
import { handleFirestoreError, OperationType } from '../lib/utils.ts';
import { apiFetch } from '../lib/api.ts';
import { restDbClient } from '../lib/restDbClient.ts';
import { VoiceService } from '../services/voiceService.ts';
import { notificationService } from '../services/notificationService.ts';
import { GratitudeEntry } from '../types.ts';

const CATEGORIES = [
  { id: 'faith', label: 'Faith & Iman', icon: '📖', color: 'from-emerald-500/20 to-teal-500/10 text-emerald-300 border-emerald-500/30' },
  { id: 'health', label: 'Health & Body', icon: '🤲', color: 'from-blue-500/20 to-indigo-500/10 text-blue-300 border-blue-500/30' },
  { id: 'family', label: 'Family & Loved Ones', icon: '👨‍👩‍👧‍👦', color: 'from-amber-500/20 to-orange-500/10 text-amber-300 border-amber-500/30' },
  { id: 'peace', label: 'Peace of Mind', icon: '🕊️', color: 'from-teal-500/20 to-cyan-500/10 text-teal-300 border-teal-500/30' },
  { id: 'rizq', label: 'Rizq & Sustenance', icon: '🍞', color: 'from-yellow-500/20 to-amber-500/10 text-yellow-300 border-yellow-500/30' },
  { id: 'nature', label: 'Nature & Creation', icon: '🌿', color: 'from-green-500/20 to-emerald-500/10 text-green-300 border-green-500/30' },
  { id: 'growth', label: 'Growth & Wisdom', icon: '💡', color: 'from-purple-500/20 to-indigo-500/10 text-purple-300 border-purple-500/30' },
  { id: 'small_joys', label: 'Small Blessings', icon: '✨', color: 'from-rose-500/20 to-pink-500/10 text-rose-300 border-rose-500/30' },
];

const MOODS = [
  { id: 'alhamdulillah', label: 'Alhamdulillah', emoji: '🤲' },
  { id: 'peaceful', label: 'Peaceful', emoji: '🕊️' },
  { id: 'humbled', label: 'Humbled', emoji: '🌸' },
  { id: 'joyful', label: 'Joyful', emoji: '😊' },
  { id: 'relieved', label: 'Relieved', emoji: '🌿' },
  { id: 'hopeful', label: 'Hopeful', emoji: '✨' },
];

const INSPIRATIONAL_PROMPTS = [
  "What is one simple comfort you experienced today that you often take for granted?",
  "Who is someone whose presence or kind words brought warmth to your day?",
  "What difficulty did Allah ease for you recently, even in the smallest way?",
  "Which prayer, Quran verse, or quiet moment brought peace to your heart today?",
  "What sight, sound, or scent in Allah's creation caught your attention today?",
  "What is a meal, clean sip of water, or shelter you enjoyed with gratitude?",
  "What is a talent, skill, or good deed Allah enabled you to perform today?",
  "What made you smile or feel genuinely content today?"
];

interface GratitudeJournalProps {
  currentUser: any;
  addHasanat: (amount: number) => void;
  speakText: (text: string, onEnd?: () => void) => void;
}

export default function GratitudeJournal({
  currentUser,
  addHasanat,
  speakText
}: GratitudeJournalProps) {
  const [entries, setEntries] = useState<GratitudeEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [content, setContent] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('faith');
  const [selectedMood, setSelectedMood] = useState('alhamdulillah');
  const [promptIndex, setPromptIndex] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isReflecting, setIsReflecting] = useState(false);
  const [aliyahReflection, setAliyahReflection] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isListening, setIsListening] = useState(false);
  const [showCelebration, setShowCelebration] = useState(false);
  const [lastEarnedAmount, setLastEarnedAmount] = useState(0);

  const recognitionRef = useRef<any>(null);

  // Today's date string format: YYYY-MM-DD
  const todayStr = useMemo(() => {
    const d = new Date();
    return d.toISOString().split('T')[0];
  }, []);

  // Check if user already logged an entry today
  const hasLoggedToday = useMemo(() => {
    return entries.some(e => e.dateStr === todayStr);
  }, [entries, todayStr]);

  // Calculate continuous day streak
  const streakCount = useMemo(() => {
    if (entries.length === 0) return 0;
    
    // Extract unique dates in sorted descending order
    const dates = Array.from(new Set(entries.map(e => e.dateStr))).sort().reverse();
    if (dates.length === 0) return 0;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    const latestDate = new Date(dates[0]);
    latestDate.setHours(0, 0, 0, 0);

    // If latest entry is neither today nor yesterday, streak is broken
    if (latestDate.getTime() !== today.getTime() && latestDate.getTime() !== yesterday.getTime()) {
      return 0;
    }

    let streak = 0;
    let expectedDate = new Date(latestDate);

    for (const dStr of dates) {
      const entryDate = new Date(dStr);
      entryDate.setHours(0, 0, 0, 0);

      const diffTime = expectedDate.getTime() - entryDate.getTime();
      const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));

      if (diffDays === 0) {
        streak++;
        expectedDate.setDate(expectedDate.getDate() - 1);
      } else {
        break;
      }
    }

    return streak;
  }, [entries]);

  // Total Hasanat earned from Gratitude Journal
  const totalHasanatFromJournal = useMemo(() => {
    return entries.reduce((acc, e) => acc + (e.hasanatAwarded || 0), 0);
  }, [entries]);

  // Setup Speech-to-text recognition
  useEffect(() => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
      const rec = new SpeechRecognition();
      rec.continuous = false;
      rec.interimResults = false;
      rec.lang = 'en-US';

      rec.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setContent(prev => prev ? `${prev} ${transcript}` : transcript);
        setIsListening(false);
      };

      rec.onerror = () => setIsListening(false);
      rec.onend = () => setIsListening(false);

      recognitionRef.current = rec;
    }
  }, []);

  const toggleMic = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
    } else {
      try {
        recognitionRef.current?.start();
        setIsListening(true);
      } catch (err) {
        console.warn("Could not start voice recognition", err);
      }
    }
  };

  // Sync entries from SQL REST DB / Firestore / LocalStorage
  useEffect(() => {
    if (!currentUser) return;
    setIsLoading(true);

    const isRestUser = currentUser.uid.startsWith('rest_') && restDbClient.isLoggedIn();
    const isLocalUser = currentUser.uid.startsWith('local_') || (currentUser.uid.startsWith('rest_') && !restDbClient.isLoggedIn());

    if (isRestUser) {
      let cancelled = false;
      const loadSqlEntries = async () => {
        try {
          const rows = await restDbClient.getGratitudeEntries();
          if (cancelled) return;
          const mapped: GratitudeEntry[] = rows.map((r: any) => ({
            id: r.id,
            userId: r.uid || currentUser.uid,
            content: r.text || r.content || '',
            category: r.category || 'faith',
            mood: r.mood || 'alhamdulillah',
            hasanatAwarded: 50,
            dateStr: r.dateStr || (r.createdAt ? String(r.createdAt).slice(0, 10) : todayStr),
            createdAt: r.createdAt || new Date().toISOString(),
            aliyahReflection: r.reflection || undefined,
            alhamdulillahCount: 1
          }));
          setEntries(mapped);
        } catch (err) {
          console.warn("SQL gratitude fetch failed:", err);
        } finally {
          if (!cancelled) setIsLoading(false);
        }
      };
      loadSqlEntries();
      return () => { cancelled = true; };
    }

    if (isLocalUser) {
      const localKey = `sanctuary_gratitude_${currentUser.uid}`;
      const loadLocalData = () => {
        const raw = localStorage.getItem(localKey);
        if (raw) {
          try {
            setEntries(JSON.parse(raw));
          } catch (e) {
            setEntries([]);
          }
        } else {
          // Pre-seed with inspirational initial entry
          const initialEntries: GratitudeEntry[] = [
            {
              id: 'init_1',
              content: 'Alhamdulillah for the gift of another morning, breath in my lungs, and safety in my home.',
              category: 'faith',
              mood: 'alhamdulillah',
              hasanatAwarded: 50,
              dateStr: todayStr,
              createdAt: new Date().toISOString(),
              aliyahReflection: 'A beautiful and humble heart. Remembering that each breath is a granted favor invites continuous peace into your day.',
              alhamdulillahCount: 1
            }
          ];
          setEntries(initialEntries);
          localStorage.setItem(localKey, JSON.stringify(initialEntries));
        }
        setIsLoading(false);
      };

      loadLocalData();
      window.addEventListener('storage', loadLocalData);
      return () => window.removeEventListener('storage', loadLocalData);
    } else {
      // Real-time Firestore sync
      const entriesRef = collection(db, `users/${currentUser.uid}/gratitude_entries`);
      const q = query(entriesRef, orderBy('createdAt', 'desc'));

      const unsubscribe = onSnapshot(q, (snapshot) => {
        const items = snapshot.docs.map(d => ({
          id: d.id,
          ...d.data()
        })) as GratitudeEntry[];

        setEntries(items);
        setIsLoading(false);
      }, (err) => {
        console.warn("Firestore gratitude sync error:", err);
        handleFirestoreError(err, OperationType.LIST, `users/${currentUser.uid}/gratitude_entries`);
        // Fallback to cache/local
        const localKey = `sanctuary_gratitude_${currentUser.uid}`;
        const raw = localStorage.getItem(localKey);
        if (raw) {
          try { setEntries(JSON.parse(raw)); } catch {}
        }
        setIsLoading(false);
      });

      return () => unsubscribe();
    }
  }, [currentUser, todayStr]);

  // Next inspirational prompt
  const handleCyclePrompt = () => {
    setPromptIndex(prev => (prev + 1) % INSPIRATIONAL_PROMPTS.length);
  };

  // Generate Aliyah reflection using Gemini
  const handleGenerateReflection = async () => {
    if (!content.trim()) return;
    setIsReflecting(true);
    try {
      const prompt = `You are Aliyah, a thoughtful, warm, and spiritually uplifting companion.
A user just wrote this entry in their Islamic Daily Gratitude (Shukr) Journal:
"${content.trim()}" (Category: ${selectedCategory}, Mood: ${selectedMood})

Provide a concise 1-2 sentence heartfelt, spiritually comforting reflection or brief Islamic du'a of gratitude. Keep it gentle, uplifting, and completely natural without preambles.`;

      const response = await apiFetch('/api/gemini/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt,
          systemInstruction: 'You are Aliyah, an empathetic, warm talk pal. Provide concise, beautiful, 2-sentence reflections on gratitude.'
        })
      });

      const data = await response.json();
      if (data && data.text) {
        setAliyahReflection(data.text.trim());
      }
    } catch (e) {
      console.warn("Could not generate reflection:", e);
      setAliyahReflection('Alhamdulillah for this beautiful blessing. May Allah increase you in gratitude and tranquility.');
    } finally {
      setIsReflecting(false);
    }
  };

  // Submit new gratitude entry
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim() || isSubmitting) return;

    setIsSubmitting(true);

    const isFirstToday = !hasLoggedToday;
    const hasanatReward = isFirstToday ? 50 : 15; // +50 Hasanat for daily streak entry, +15 for extra entries

    const newEntry: Omit<GratitudeEntry, 'id'> = {
      userId: currentUser.uid,
      content: content.trim(),
      category: selectedCategory,
      mood: selectedMood,
      hasanatAwarded: hasanatReward,
      dateStr: todayStr,
      createdAt: serverTimestamp(),
      aliyahReflection: aliyahReflection.trim() || undefined,
      alhamdulillahCount: 1
    };

    const isRestUser = currentUser.uid.startsWith('rest_') && restDbClient.isLoggedIn();
    const isLocalUser = currentUser.uid.startsWith('local_') || (currentUser.uid.startsWith('rest_') && !restDbClient.isLoggedIn());

    try {
      if (isRestUser) {
        const saved = await restDbClient.addGratitudeEntry({
          text: content.trim(),
          category: selectedCategory,
          mood: selectedMood,
          dateStr: todayStr,
          reflection: aliyahReflection.trim() || undefined
        });
        const createdItem: GratitudeEntry = {
          id: saved?.id || `rest_grat_${Date.now()}`,
          userId: currentUser.uid,
          content: saved?.text || content.trim(),
          category: saved?.category || selectedCategory,
          mood: saved?.mood || selectedMood,
          hasanatAwarded: hasanatReward,
          dateStr: saved?.dateStr || todayStr,
          createdAt: saved?.createdAt || new Date().toISOString(),
          aliyahReflection: saved?.reflection || aliyahReflection.trim() || undefined,
          alhamdulillahCount: 1
        };
        setEntries(prev => [createdItem, ...prev]);
      } else if (isLocalUser) {
        const localKey = `sanctuary_gratitude_${currentUser.uid}`;
        const raw = localStorage.getItem(localKey);
        const existing: GratitudeEntry[] = raw ? JSON.parse(raw) : [];
        const createdItem: GratitudeEntry = {
          ...newEntry,
          id: `local_grat_${Date.now()}`,
          createdAt: new Date().toISOString()
        };
        const updated = [createdItem, ...existing];
        localStorage.setItem(localKey, JSON.stringify(updated));
        setEntries(updated);
      } else {
        // Save to user subcollection
        await addDoc(collection(db, `users/${currentUser.uid}/gratitude_entries`), newEntry);
      }

      // Award Hasanat
      addHasanat(hasanatReward);
      setLastEarnedAmount(hasanatReward);
      setShowCelebration(true);
      setTimeout(() => setShowCelebration(false), 4000);

      // Trigger Notification
      notificationService.notify(
        '🌿 Daily Shukr Recorded',
        `Alhamdulillah! +${hasanatReward} Hasanat awarded for logging your daily gratitude.`,
        'system',
        '/companion'
      );

      // Reset Form
      setContent('');
      setAliyahReflection('');
    } catch (error) {
      console.error("Failed to save gratitude entry:", error);
      handleFirestoreError(error, OperationType.CREATE, `users/${currentUser.uid}/gratitude_entries`);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Delete an entry
  const handleDeleteEntry = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm("Are you sure you want to delete this gratitude entry?")) return;

    const isRestUser = currentUser.uid.startsWith('rest_') && restDbClient.isLoggedIn();
    const isLocalUser = currentUser.uid.startsWith('local_') || (currentUser.uid.startsWith('rest_') && !restDbClient.isLoggedIn());

    try {
      if (isRestUser) {
        const ok = await restDbClient.deleteGratitudeEntry(id);
        if (ok) {
          setEntries(prev => prev.filter(item => item.id !== id));
        }
      } else if (isLocalUser) {
        const localKey = `sanctuary_gratitude_${currentUser.uid}`;
        const raw = localStorage.getItem(localKey);
        if (raw) {
          const existing: GratitudeEntry[] = JSON.parse(raw);
          const updated = existing.filter(item => item.id !== id);
          localStorage.setItem(localKey, JSON.stringify(updated));
          setEntries(updated);
        }
      } else {
        await deleteDoc(doc(db, `users/${currentUser.uid}/gratitude_entries`, id));
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `users/${currentUser.uid}/gratitude_entries/${id}`);
    }
  };

  // Increment Alhamdulillah counter on an entry
  const handleSayAlhamdulillah = async (entry: GratitudeEntry, e: React.MouseEvent) => {
    e.stopPropagation();
    addHasanat(5); // +5 Hasanat for saying Alhamdulillah
    
    const isLocalUser = currentUser.uid.startsWith('local_') || currentUser.uid.startsWith('rest_');

    try {
      if (isLocalUser) {
        const localKey = `sanctuary_gratitude_${currentUser.uid}`;
        const updated = entries.map(item => {
          if (item.id === entry.id) {
            return { ...item, alhamdulillahCount: (item.alhamdulillahCount || 0) + 1 };
          }
          return item;
        });
        localStorage.setItem(localKey, JSON.stringify(updated));
        setEntries(updated);
      } else {
        const docRef = doc(db, `users/${currentUser.uid}/gratitude_entries`, entry.id);
        await updateDoc(docRef, {
          alhamdulillahCount: increment(1)
        });
      }
    } catch (e) {
      console.warn("Could not increment Alhamdulillah count", e);
    }
  };

  // Copy entry to clipboard
  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Filtered entries
  const filteredEntries = useMemo(() => {
    return entries.filter(e => {
      const matchesSearch = !searchQuery.trim() || 
        e.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (e.aliyahReflection && e.aliyahReflection.toLowerCase().includes(searchQuery.toLowerCase()));
      
      const matchesCategory = filterCategory === 'all' || e.category === filterCategory;

      return matchesSearch && matchesCategory;
    });
  }, [entries, searchQuery, filterCategory]);

  return (
    <div className="flex-1 flex flex-col p-4 md:p-8 overflow-y-auto scrollbar-hide space-y-8">
      
      {/* Quranic Verse Editorial Header */}
      <div className="pb-6 border-b border-white/10 space-y-3">
        <div className="flex items-center gap-2 text-xs text-emerald-300">
          <Heart size={13} className="text-emerald-400" />
          <span className="font-semibold">Sacred Shukr (Gratitude)</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono text-emerald-400/80">Surah Ibrahim 14:7</span>
        </div>

        <p className="text-base md:text-lg font-arabic text-emerald-100 font-bold leading-relaxed text-right md:text-left">
          وَإِذْ تَأَذَّنَ رَبُّكُمْ لَئِن شَكَرْتُمْ لَأَزِيدَنَّكُمْ
        </p>

        <p className="text-xs md:text-sm text-emerald-200/90 font-medium italic">
          "And [remember] when your Lord proclaimed: 'If you are grateful, I will surely increase you [in favor]...'"
        </p>
      </div>

      {/* Streak & Stats Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 pb-6 border-b border-white/10 sm:divide-x divide-white/10">
        <div className="flex items-center gap-3">
          <Flame size={20} className="text-orange-400 shrink-0" />
          <div>
            <div className="flex items-baseline gap-1">
              <span className="text-xl font-black text-white font-mono tabular-nums">{streakCount}</span>
              <span className="text-xs font-semibold text-slate-400">Days</span>
            </div>
            <p className="text-xs text-slate-400">Shukr Streak</p>
          </div>
        </div>

        <div className="flex items-center gap-3 sm:pl-6">
          <BookOpen size={20} className="text-emerald-400 shrink-0" />
          <div>
            <div className="flex items-baseline gap-1">
              <span className="text-xl font-black text-white font-mono tabular-nums">{entries.length}</span>
              <span className="text-xs font-semibold text-slate-400">Total</span>
            </div>
            <p className="text-xs text-slate-400">Blessings Logged</p>
          </div>
        </div>

        <div className="flex items-center gap-3 sm:pl-6">
          <Award size={20} className="text-amber-400 shrink-0" />
          <div>
            <span className="text-xl font-black text-amber-300 font-mono tabular-nums">+{totalHasanatFromJournal}</span>
            <p className="text-xs text-slate-400">Hasanat Earned</p>
          </div>
        </div>

        <div className="flex items-center gap-3 sm:pl-6">
          {hasLoggedToday ? <CheckCircle2 size={20} className="text-emerald-400 shrink-0" /> : <Clock size={20} className="text-amber-400 shrink-0" />}
          <div>
            <p className={`text-sm font-black ${hasLoggedToday ? 'text-emerald-300' : 'text-amber-300'}`}>
              {hasLoggedToday ? 'Completed' : 'Pending'}
            </p>
            <p className="text-xs text-slate-400">
              {hasLoggedToday ? 'Today Logged' : 'Log & Earn +50'}
            </p>
          </div>
        </div>
      </div>

      {/* Celebration Toast when logging */}
      <AnimatePresence>
        {showCelebration && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="py-4 border-y border-amber-400/40 flex items-center justify-between gap-4"
          >
            <div>
              <p className="text-sm font-black text-amber-200">
                SubhanAllah! Gratitude Recorded (+{lastEarnedAmount} Hasanat)
              </p>
              <p className="text-xs text-slate-300">
                Your daily Shukr has been added to your spiritual scales and preserved in your Sanctuary.
              </p>
            </div>
            <span className="text-xs font-black text-amber-300 tabular-nums shrink-0">
              +{lastEarnedAmount} Hasanat
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Daily Gratitude Entry Form */}
      <div className="pb-8 border-b border-white/10 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-white/10">
          <div className="flex items-center gap-2">
            <Feather size={16} className="text-brand-primary" />
            <h3 className="text-base font-black text-white tracking-tight">
              Log Today's Blessing
            </h3>
            {!hasLoggedToday && (
              <span className="text-xs font-bold text-amber-300 tabular-nums">
                · +50 Hasanat
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={handleCyclePrompt}
            className="flex items-center gap-1.5 text-slate-300 hover:text-white text-xs font-semibold transition-colors cursor-pointer w-fit"
          >
            <RefreshCw size={13} className="text-brand-primary" />
            <span>Inspire Me: <span className="text-slate-400 font-normal">"{INSPIRATIONAL_PROMPTS[promptIndex].slice(0, 36)}..."</span></span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Category Selection Tabs */}
          <div>
            <label className="text-xs font-bold text-slate-400 block mb-2">
              Blessing Domain
            </label>
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map(c => {
                const isSelected = selectedCategory === c.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setSelectedCategory(c.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 border cursor-pointer ${
                      isSelected 
                        ? 'bg-brand-primary/20 border-brand-primary text-white' 
                        : 'border-white/10 text-slate-400 hover:text-white'
                    }`}
                  >
                    <span>{c.icon}</span>
                    <span>{c.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Main Text Input Area */}
          <div className="relative">
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder={INSPIRATIONAL_PROMPTS[promptIndex]}
              rows={3}
              className="w-full bg-transparent border-b border-white/20 py-3 pr-12 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-brand-primary transition-all resize-none leading-relaxed"
            />

            <div className="absolute bottom-3 right-2 flex items-center gap-2">
              <button
                type="button"
                onClick={toggleMic}
                className={`min-h-[38px] min-w-[38px] flex items-center justify-center rounded-lg transition-all cursor-pointer ${
                  isListening 
                    ? 'text-rose-400' 
                    : 'text-slate-400 hover:text-white'
                }`}
                title={isListening ? "Listening... (Tap to stop)" : "Dictate blessing with voice"}
              >
                {isListening ? <MicOff size={16} /> : <Mic size={16} />}
              </button>
            </div>
          </div>

          {/* Mood / Heart Resonance Selector */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-bold text-slate-400 mr-1">
                Heart State:
              </span>
              {MOODS.map(m => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setSelectedMood(m.id)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition-all flex items-center gap-1 cursor-pointer ${
                    selectedMood === m.id 
                      ? 'bg-brand-primary/20 border-brand-primary/50 text-brand-primary' 
                      : 'border-white/10 text-slate-400 hover:text-white'
                  }`}
                >
                  <span>{m.emoji}</span>
                  <span>{m.label}</span>
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={handleGenerateReflection}
              disabled={!content.trim() || isReflecting}
              className="px-3 py-1.5 border-b border-purple-400/50 text-purple-300 hover:text-white text-xs font-bold flex items-center gap-1.5 transition-all disabled:opacity-40 cursor-pointer"
              title="Ask Aliyah to give a warm spiritual reflection or du'a on your blessing"
            >
              {isReflecting ? <Loader2 size={13} className="animate-spin text-purple-300" /> : <Sparkles size={13} />}
              <span>Reflect with Aliyah</span>
            </button>
          </div>

          {/* Display Generated Aliyah Reflection Preview if available */}
          {aliyahReflection && (
            <div className="py-3 border-y border-purple-500/30 flex items-start gap-3 text-xs text-purple-200">
              <Sparkles size={14} className="text-purple-300 shrink-0 mt-0.5" />
              <div className="flex-1 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-purple-300">Aliyah's Spiritual Reflection</span>
                  <button 
                    type="button" 
                    onClick={() => setAliyahReflection('')}
                    className="text-purple-400 hover:text-white text-xs cursor-pointer"
                  >
                    Clear
                  </button>
                </div>
                <p className="italic leading-relaxed">{aliyahReflection}</p>
              </div>
            </div>
          )}

          {/* Submit Action Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
            <p className="text-xs text-slate-400">
              {hasLoggedToday ? "You've already logged today (+15 Hasanat for additional blessings)" : "Logging earns you +50 Hasanat and advances your streak"}
            </p>

            <button
              type="submit"
              disabled={!content.trim() || isSubmitting}
              className="px-6 py-2.5 rounded-xl bg-brand-primary text-brand-depth font-black text-xs flex items-center justify-center gap-2 hover:brightness-110 active:scale-95 transition-all disabled:opacity-40 cursor-pointer whitespace-nowrap"
            >
              {isSubmitting ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <>
                  <Send size={14} />
                  <span>Save Blessing</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* History Section Header & Search/Filters */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-white/10">
          <div className="flex items-center gap-2">
            <BookOpen size={18} className="text-brand-primary" />
            <h3 className="text-base font-black text-white tracking-tight">
              My Gratitude Archive
            </h3>
            <span className="text-xs font-mono tabular-nums text-slate-400">
              ({entries.length})
            </span>
          </div>

          <div className="flex items-center gap-4 flex-wrap sm:flex-nowrap">
            <div className="relative">
              <Search size={14} className="absolute left-0 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search blessings..."
                className="bg-transparent border-b border-white/20 pl-5 pr-2 py-1.5 text-xs text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-brand-primary"
              />
            </div>

            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="bg-transparent border-b border-white/20 px-2 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-brand-primary cursor-pointer"
            >
              <option value="all" className="bg-brand-depth text-white">All Domains</option>
              {CATEGORIES.map(c => (
                <option key={c.id} value={c.id} className="bg-brand-depth text-white">
                  {c.icon} {c.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Entries List */}
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-16 text-slate-400 gap-3">
            <Loader2 size={28} className="animate-spin text-brand-primary" />
            <p className="text-xs font-bold">Loading your blessings...</p>
          </div>
        ) : filteredEntries.length === 0 ? (
          <div className="py-12 text-center border-b border-white/10 space-y-2">
            <Heart size={24} className="text-slate-400 mx-auto" />
            <h4 className="text-sm font-bold text-white">No Gratitude Entries Found</h4>
            <p className="text-xs text-slate-400 max-w-sm mx-auto">
              {searchQuery || filterCategory !== 'all' 
                ? "No entries match your search filter. Try clearing your search." 
                : "Begin your daily Shukr habit by recording the first blessing of your day above."}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-white/10 border-b border-white/10">
            <AnimatePresence initial={false}>
              {filteredEntries.map((entry) => {
                const categoryObj = CATEGORIES.find(c => c.id === entry.category) || CATEGORIES[0];
                const moodObj = MOODS.find(m => m.id === entry.mood) || MOODS[0];

                return (
                  <motion.div
                    key={entry.id}
                    layout
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="py-5 space-y-3"
                  >
                    {/* Metadata line */}
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-400">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-semibold text-slate-200">{categoryObj.icon} {categoryObj.label}</span>
                        <span aria-hidden="true">·</span>
                        <span>{moodObj.emoji} {moodObj.label}</span>
                      </div>
                      <span className="font-mono tabular-nums shrink-0">{entry.dateStr}</span>
                    </div>

                    {/* Content Text */}
                    <p className="text-sm text-slate-100 font-medium leading-relaxed">
                      "{entry.content}"
                    </p>

                    {entry.aliyahReflection && (
                      <p className="text-xs text-purple-200/90 italic leading-relaxed">
                        Aliyah: {entry.aliyahReflection}
                      </p>
                    )}

                    {/* Actions */}
                    <div className="flex items-center justify-between pt-1 text-xs">
                      <button
                        type="button"
                        onClick={(e) => handleSayAlhamdulillah(entry, e)}
                        className="flex items-center gap-1.5 text-emerald-300 hover:text-emerald-200 font-bold transition-colors cursor-pointer"
                        title="Say Alhamdulillah (+5 Hasanat)"
                      >
                        <Heart size={13} className="fill-emerald-400/40 text-emerald-300" />
                        <span>Alhamdulillah</span>
                        <span className="font-mono tabular-nums">({entry.alhamdulillahCount || 1})</span>
                      </button>

                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => speakText(`${entry.content}. ${entry.aliyahReflection || ''}`)}
                          className="p-1.5 text-slate-400 hover:text-brand-primary transition-colors cursor-pointer"
                          title="Read out loud"
                        >
                          <Volume2 size={14} />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleCopy(entry.content, entry.id)}
                          className="p-1.5 text-slate-400 hover:text-brand-primary transition-colors cursor-pointer"
                          title="Copy text"
                        >
                          {copiedId === entry.id ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
                        </button>

                        <button
                          type="button"
                          onClick={(e) => handleDeleteEntry(entry.id, e)}
                          className="p-1.5 text-slate-500 hover:text-rose-400 transition-colors cursor-pointer"
                          title="Delete entry"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>

                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        )}
      </div>

    </div>
  );
}
