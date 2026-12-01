import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, Sparkles, Image as ImageIcon, Upload, Check, 
  BookOpen, Heart, Eye, ArrowRight, Palette, Layers,
  Compass, Flame, ShieldAlert
} from 'lucide-react';
import { UserStory } from '../types.ts';
import { db, doc, setDoc, serverTimestamp } from '../lib/sanctuaryStore.ts';
import { restDbClient } from '../lib/restDbClient.ts';

interface CreateStoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onStoryPublished: (story: UserStory) => void;
  currentUser: any;
  addHasanat?: (amount: number) => void;
}

const PRESET_SCENES = [
  {
    id: 'fajr',
    name: 'Fajr Quran & Light',
    url: 'https://images.unsplash.com/photo-1584551246679-0daf3d275d0f?auto=format&fit=crop&q=80&w=1200',
    category: 'Quran Tadabbur'
  },
  {
    id: 'masjid_night',
    name: 'Prophetic Masjid',
    url: 'https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?auto=format&fit=crop&q=80&w=1200',
    category: 'Masjid Moment'
  },
  {
    id: 'kaaba',
    name: 'Sacred Sanctuary',
    url: 'https://images.unsplash.com/photo-1564769625905-50e93615e769?auto=format&fit=crop&q=80&w=1200',
    category: 'Daily Reflection'
  },
  {
    id: 'nature',
    name: 'Nature & Tadabbur',
    url: 'https://images.unsplash.com/photo-1542810634-71277d95dcbb?auto=format&fit=crop&q=80&w=1200',
    category: 'Nature Tadabbur'
  },
  {
    id: 'lantern',
    name: 'Prayer & Solace',
    url: 'https://images.unsplash.com/photo-1519817650390-64a93db51149?auto=format&fit=crop&q=80&w=1200',
    category: 'Tahajjud Prayer'
  },
  {
    id: 'sunset',
    name: 'Golden Barakah',
    url: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&q=80&w=1200',
    category: 'Gratitude'
  }
];

const RING_THEMES = [
  {
    id: 'emerald_gold',
    name: 'Emerald & Gold',
    gradient: 'from-amber-400 via-rose-500 to-emerald-400',
    borderClass: 'border-amber-400'
  },
  {
    id: 'fajr_teal',
    name: 'Fajr Teal Serenity',
    gradient: 'from-emerald-400 via-teal-400 to-cyan-400',
    borderClass: 'border-emerald-400'
  },
  {
    id: 'twilight_rose',
    name: 'Twilight Rose & Noor',
    gradient: 'from-purple-400 via-pink-400 to-amber-300',
    borderClass: 'border-purple-400'
  },
  {
    id: 'tahajjud_indigo',
    name: 'Tahajjud Indigo',
    gradient: 'from-teal-400 via-indigo-500 to-purple-400',
    borderClass: 'border-indigo-400'
  },
  {
    id: 'dawn_barakah',
    name: 'Dawn Radiance',
    gradient: 'from-rose-400 via-amber-300 to-emerald-400',
    borderClass: 'border-rose-400'
  },
  {
    id: 'royal_violet',
    name: 'Celestial Violet',
    gradient: 'from-fuchsia-500 via-indigo-500 to-cyan-400',
    borderClass: 'border-fuchsia-400'
  }
];

const CATEGORIES = [
  'Daily Reflection',
  'Quran Tadabbur',
  'Tahajjud Prayer',
  'Du\'a on My Heart',
  'Gratitude & Barakah',
  'Masjid Moment'
];

export const CreateStoryModal: React.FC<CreateStoryModalProps> = ({
  isOpen,
  onClose,
  onStoryPublished,
  currentUser,
  addHasanat
}) => {
  const [mediaUrl, setMediaUrl] = useState<string>(PRESET_SCENES[0].url);
  const [caption, setCaption] = useState<string>('');
  const [category, setCategory] = useState<string>('Daily Reflection');
  const [ayahRef, setAyahRef] = useState<string>('');
  const [selectedRing, setSelectedRing] = useState<string>(RING_THEMES[0].gradient);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [customUrlInput, setCustomUrlInput] = useState<string>('');
  const [showUrlInput, setShowUrlInput] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Android Hardware Back Button & Escape key support
  React.useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const handlePopState = () => {
      onClose();
    };
    const handleAndroidBack = () => {
      onClose();
    };

    try {
      window.history.pushState({ modal: 'create_story' }, '');
    } catch {}

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('popstate', handlePopState);
    window.addEventListener('android_back_button', handleAndroidBack);
    window.addEventListener('backbutton', handleAndroidBack);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('popstate', handlePopState);
      window.removeEventListener('android_back_button', handleAndroidBack);
      window.removeEventListener('backbutton', handleAndroidBack);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setMediaUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleApplyCustomUrl = () => {
    if (customUrlInput.trim()) {
      setMediaUrl(customUrlInput.trim());
      setShowUrlInput(false);
      setCustomUrlInput('');
    }
  };

  const handleInsertSymbol = (symbol: string) => {
    setCaption(prev => `${prev} ${symbol} `);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mediaUrl && !caption.trim()) return;

    setIsSubmitting(true);

    const displayName = currentUser?.displayName || currentUser?.username || 'Spiritual Seeker';
    const userId = currentUser?.uid || `guest-${Date.now().toString(36)}`;
    const userRole = currentUser?.role || 'Seeker';
    const userAvatar = currentUser?.photoURL || null;
    const storyId = `story_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const createdIso = new Date().toISOString();

    const storyPayload = {
      id: storyId,
      userId,
      userName: displayName,
      userAvatar,
      userRole,
      mediaUrl: mediaUrl || PRESET_SCENES[0].url,
      caption: caption.trim() || 'Sacred moment & spiritual reflection 🌿✨',
      ringStyle: selectedRing,
      category,
      ayahRef: ayahRef.trim() || undefined,
      likesCount: 0,
      likedBy: [],
      commentsCount: 0,
      viewsCount: 0,
      viewedBy: [],
      createdAt: createdIso
    };

    try {
      // 1. Publish via REST with unified ID so REST & Firestore share the exact same storyId
      try {
        await restDbClient.addStory(storyPayload);
      } catch (err) {
        console.warn('REST story publish fallback:', err);
      }

      // 2. Publish to Firestore global 'stories' collection with the same unified ID
      try {
        const firestorePayload: Record<string, any> = {
          userId,
          userName: displayName,
          userAvatar: userAvatar || '',
          userRole,
          mediaUrl: storyPayload.mediaUrl,
          caption: storyPayload.caption,
          ringStyle: selectedRing,
          category,
          likesCount: 0,
          likedBy: [],
          commentsCount: 0,
          viewsCount: 0,
          viewedBy: [],
          createdAt: serverTimestamp()
        };
        if (storyPayload.ayahRef) {
          firestorePayload.ayahRef = storyPayload.ayahRef;
        }
        await setDoc(doc(db, 'stories', storyId), firestorePayload);
      } catch (firestoreErr) {
        console.warn('Firestore story publish fallback:', firestoreErr);
      }

      const finalStory: UserStory = {
        id: storyId,
        userId,
        userName: displayName,
        userAvatar,
        userRole,
        mediaUrl: storyPayload.mediaUrl,
        caption: storyPayload.caption,
        ringStyle: selectedRing,
        category,
        ayahRef: storyPayload.ayahRef,
        likesCount: 0,
        likedBy: [],
        commentsCount: 0,
        viewsCount: 0,
        viewedBy: [],
        createdAt: createdIso,
        timeDisplay: 'Just now'
      };

      if (addHasanat) {
        addHasanat(30);
      }

      onStoryPublished(finalStory);
      onClose();
    } catch (error) {
      console.error('Failed to post spiritual story:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[250] flex items-center justify-center p-3 sm:p-6 bg-slate-950/85 backdrop-blur-md overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="relative w-full max-w-xl bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 border border-emerald-500/20 rounded-2xl shadow-2xl shadow-emerald-950/40 overflow-hidden my-auto"
        >
          {/* Top Header */}
          <div className="flex items-center justify-between px-6 pt-6 pb-4 border-b border-white/10">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full border border-emerald-400/40 flex items-center justify-center text-amber-300">
                <Sparkles size={18} />
              </div>
              <div>
                <h3 className="text-base font-black text-white flex items-center gap-2">
                  Spiritual Story & Moment
                  <span className="text-emerald-400 text-[10px] font-bold uppercase tracking-wider">
                    • 24h Noor
                  </span>
                </h3>
                <p className="text-xs text-slate-400">Share your real-time spiritual reflection with the Ummah</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white flex items-center justify-center transition-all cursor-pointer"
            >
              <X size={18} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-5 max-h-[75vh] overflow-y-auto no-scrollbar">
            {/* Story Visual Media Preview & Selector */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between text-xs font-bold text-slate-300">
                <span className="flex items-center gap-1.5">
                  <ImageIcon size={14} className="text-emerald-400" />
                  Select Visual Scene or Upload
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="px-2.5 py-1 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 text-[11px] font-bold flex items-center gap-1 transition-all cursor-pointer"
                  >
                    <Upload size={12} /> Upload Photo
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleFileUpload}
                  />
                  <button
                    type="button"
                    onClick={() => setShowUrlInput(!showUrlInput)}
                    className="px-2.5 py-1 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 text-[11px] font-medium transition-all cursor-pointer"
                  >
                    Image URL
                  </button>
                </div>
              </div>

              {showUrlInput && (
                <div className="flex gap-2 bg-slate-950/60 p-2 rounded-2xl border border-white/10">
                  <input
                    type="url"
                    placeholder="Paste image link (https://...)"
                    value={customUrlInput}
                    onChange={(e) => setCustomUrlInput(e.target.value)}
                    className="flex-1 bg-transparent px-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleApplyCustomUrl}
                    className="px-3 py-1.5 rounded-xl bg-emerald-500 text-slate-950 font-bold text-xs cursor-pointer hover:bg-emerald-400"
                  >
                    Apply
                  </button>
                </div>
              )}

              {/* Media Preview Box */}
              <div className="relative aspect-[16/9] w-full rounded-2xl overflow-hidden border border-white/10 bg-slate-950 shadow-inner group">
                <img
                  src={mediaUrl}
                  alt="Story scene preview"
                  className="w-full h-full object-cover group-hover:scale-105 transition-all duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-black/30" />
                
                {/* Live Story Ring Preview on Avatar */}
                <div className="absolute top-3 left-3 flex items-center gap-2.5 bg-black/60 backdrop-blur-md px-2.5 py-1.5 rounded-full border border-white/10">
                  <div className={`w-8 h-8 rounded-full p-[2px] bg-gradient-to-tr ${selectedRing} shadow-md`}>
                    <div className="w-full h-full rounded-full overflow-hidden bg-slate-950 flex items-center justify-center text-xs font-black text-amber-300">
                      {currentUser?.displayName ? currentUser.displayName[0].toUpperCase() : 'U'}
                    </div>
                  </div>
                  <span className="text-xs font-bold text-white max-w-[120px] truncate">
                    {currentUser?.displayName || 'Your Story'}
                  </span>
                </div>

                <div className="absolute bottom-3 left-3 right-3">
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/80 text-slate-950 text-[10px] font-black uppercase tracking-wider">
                    {category}
                  </span>
                  {caption && (
                    <p className="text-xs text-white font-medium drop-shadow-md line-clamp-2 mt-1">
                      "{caption}"
                    </p>
                  )}
                </div>
              </div>

              {/* Preset Islamic Scenes Carousel */}
              <div className="flex gap-2 overflow-x-auto no-scrollbar pt-1">
                {PRESET_SCENES.map((scene) => (
                  <button
                    key={scene.id}
                    type="button"
                    onClick={() => {
                      setMediaUrl(scene.url);
                      setCategory(scene.category);
                    }}
                    className={`relative w-20 h-14 rounded-xl overflow-hidden shrink-0 border-2 transition-all cursor-pointer ${
                      mediaUrl === scene.url ? 'border-emerald-400 scale-105 shadow-md shadow-emerald-500/30' : 'border-white/10 opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img src={scene.url} alt={scene.name} className="w-full h-full object-cover" />
                    <span className="absolute inset-0 bg-black/40 flex items-end p-1 text-[8px] font-bold text-white line-clamp-1">
                      {scene.name}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Story Ring Style Theme Selector */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-300 flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <Palette size={14} className="text-amber-400" />
                  Radiant Story Ring Theme
                </span>
                <span className="text-[10px] text-slate-400">Seen around your story avatar</span>
              </label>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                {RING_THEMES.map((theme) => {
                  const isSelected = selectedRing === theme.gradient;
                  return (
                    <button
                      key={theme.id}
                      type="button"
                      onClick={() => setSelectedRing(theme.gradient)}
                      className={`p-2 rounded-2xl border flex flex-col items-center gap-1.5 transition-all cursor-pointer ${
                        isSelected 
                          ? 'bg-emerald-500/10 border-emerald-400 shadow-md shadow-emerald-500/20 scale-105' 
                          : 'bg-white/5 border-white/5 hover:border-white/20'
                      }`}
                    >
                      <div className={`w-7 h-7 rounded-full p-[2.5px] bg-gradient-to-tr ${theme.gradient}`}>
                        <div className="w-full h-full rounded-full bg-slate-900" />
                      </div>
                      <span className="text-[9px] font-bold text-slate-300 text-center leading-tight truncate w-full">
                        {theme.name.split(' ')[0]}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Caption / Dua / Reflection Text */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-bold text-slate-300">
                <span>Spiritual Reflection / Du'a</span>
                <span className="text-[10px] text-slate-400">{caption.length}/280</span>
              </div>
              <textarea
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                maxLength={280}
                rows={3}
                placeholder="What gratitude, Du'a, or Quranic reminder is inspiring your heart today? 🌿"
                className="w-full bg-slate-950/80 border border-white/10 rounded-2xl p-3.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-400/50 resize-none leading-relaxed"
              />

              {/* Quick Islamic Phrases */}
              <div className="flex items-center gap-1.5 flex-wrap pt-1">
                <span className="text-[10px] text-slate-400 font-bold">Quick Barakah:</span>
                {['SubhanAllah 🌸', 'Alhamdulillah 🤲', 'Allahu Akbar ✨', 'HasbunAllah 🛡️', 'Istighfar 🤍'].map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => handleInsertSymbol(item)}
                    className="px-2 py-0.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 hover:text-emerald-300 text-[10px] font-medium transition-all cursor-pointer"
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>

            {/* Category and Ayah Reference */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-300">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-400/50 cursor-pointer"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c} className="bg-slate-900 text-white">
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-300">Quranic Ayah Ref (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g. Surah Ash-Sharh 94:5"
                  value={ayahRef}
                  onChange={(e) => setAyahRef(e.target.value)}
                  className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-400/50"
                />
              </div>
            </div>

            {/* Submit Bar */}
            <div className="pt-3 border-t border-white/10 flex items-center justify-between gap-3">
              <div className="flex items-center gap-1.5 text-xs text-amber-300 font-bold">
                <Sparkles size={14} className="animate-spin-slow" />
                <span>+30 Hasanat Barakah</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 text-xs font-bold transition-all cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting || (!mediaUrl && !caption.trim())}
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-emerald-400 to-teal-500 hover:from-emerald-300 hover:to-teal-400 text-slate-950 font-black text-xs shadow-lg shadow-emerald-500/20 hover:scale-105 active:scale-95 transition-all cursor-pointer flex items-center gap-2 disabled:opacity-50 disabled:scale-100"
                >
                  {isSubmitting ? (
                    <>
                      <div className="w-3.5 h-3.5 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                      Publishing...
                    </>
                  ) : (
                    <>
                      <Sparkles size={14} />
                      Share Moment
                    </>
                  )}
                </button>
              </div>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
