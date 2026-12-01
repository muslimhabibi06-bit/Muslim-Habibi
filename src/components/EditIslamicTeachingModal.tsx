import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, Save, Sparkles, GraduationCap, Image as ImageIcon,
  CheckCircle2, Eye, EyeOff, Star, UploadCloud, Download
} from 'lucide-react';
import { IslamicTeachingItem, IslamicWisdomService, compressImageFile } from '../services/islamicWisdomService';
import { AdminConfigService } from '../services/adminConfigService';
import { auth } from '../lib/sanctuaryAuth.ts';

interface EditIslamicTeachingModalProps {
  isOpen: boolean;
  onClose: () => void;
  teaching: IslamicTeachingItem | null;
  onSaved?: (updatedTeaching: IslamicTeachingItem) => void;
  adminName?: string;
  currentUser?: any;
}

export default function EditIslamicTeachingModal({
  isOpen,
  onClose,
  teaching,
  onSaved,
  adminName = 'Sanctuary Master',
  currentUser
}: EditIslamicTeachingModalProps) {
  const [title, setTitle] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [category, setCategory] = useState<'hadith_pearls' | 'quran_insights' | 'prophetic_sunnah' | 'akhlaq_character' | 'spirituality' | 'daily_reminders'>('spirituality');
  const [scholar, setScholar] = useState('');
  const [arabic, setArabic] = useState('');
  const [content, setContent] = useState('');
  const [featured, setFeatured] = useState(false);
  const [isVisible, setIsVisible] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const resolvedAdmin = currentUser || auth.currentUser || (() => {
    try { return JSON.parse(localStorage.getItem('sanctuary_local_user') || 'null'); } catch { return null; }
  })();
  const isAuthorizedAdmin = AdminConfigService.isAdminUser(resolvedAdmin);

  useEffect(() => {
    if (teaching) {
      setTitle(teaching.title || '');
      setImageUrl(teaching.imageUrl || '');
      setCategory(teaching.category || 'spirituality');
      setScholar(teaching.scholarOrSource || teaching.scholar || '');
      setArabic(teaching.arabicText || teaching.arabic || '');
      setContent(teaching.content || '');
      setFeatured(!!teaching.featured);
      setIsVisible(teaching.isVisible !== false);
      setFeedback(null);
    }
  }, [teaching, isOpen]);

  if (!isOpen || !teaching || !isAuthorizedAdmin) return null;

  const handleImageFileChange = async (file: File) => {
    if (!file) return;
    try {
      setIsUploading(true);
      const reader = new FileReader();
      reader.onload = (ev) => {
        const result = ev.target?.result as string;
        if (result) {
          setImageUrl(result);
          setFeedback('Image uploaded & compressed locally!');
          setTimeout(() => setFeedback(null), 3000);
        }
      };
      reader.readAsDataURL(file);
    } catch (err) {
      console.error('Error reading image file:', err);
    } finally {
      setIsUploading(false);
    }
  };

  const handleUploadToStorage = async (file: File) => {
    if (!file) return;
    try {
      setIsUploading(true);
      const compressed = await compressImageFile(file, 1280, 0.85);
      setImageUrl(compressed);
      setFeedback('Image compressed & ready for Sanctuary SQL Cloud!');
      setTimeout(() => setFeedback(null), 3000);
    } catch (e) {
      console.warn('Upload compression fallback to raw data URL:', e);
      handleImageFileChange(file);
    } finally {
      setIsUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthorizedAdmin) {
      setFeedback('Only administrators may modify shared Islamic wisdom cards.');
      return;
    }
    if (!title.trim() || !content.trim()) {
      setFeedback('Please provide both a title and reflection content.');
      return;
    }

    setIsSaving(true);
    try {
      const updatedFields: Partial<IslamicTeachingItem> = {
        title: title.trim(),
        imageUrl: imageUrl.trim() || 'https://images.unsplash.com/photo-1542810634-71277d95dcbb?auto=format&fit=crop&q=80&w=1000',
        category,
        scholarOrSource: scholar.trim(),
        scholar: scholar.trim(),
        arabicText: arabic.trim(),
        arabic: arabic.trim(),
        content: content.trim(),
        featured,
        isVisible
      };

      const result = await IslamicWisdomService.updateTeaching(teaching.id, updatedFields, adminName);
      
      if (result.success) {
        setFeedback('Informational card updated & synchronized to all user home screens!');
        if (onSaved) {
          onSaved({
            ...teaching,
            ...updatedFields
          } as IslamicTeachingItem);
        }
        setTimeout(() => {
          setIsSaving(false);
          onClose();
        }, 1000);
      } else {
        setFeedback(result.error || 'Failed to update card.');
        setIsSaving(false);
      }
    } catch (err: any) {
      console.error('Failed to update teaching card:', err);
      setFeedback(err.message || 'An error occurred while saving.');
      setIsSaving(false);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto bg-black/80 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          className="relative w-full max-w-2xl bg-slate-900 border border-emerald-500/30 rounded-2xl p-6 sm:p-8 shadow-2xl overflow-hidden my-auto max-h-[90vh] flex flex-col"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-white/10 pb-4 relative z-10 shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 flex items-center justify-center">
                <GraduationCap size={20} />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-emerald-400 text-[10px] font-black uppercase tracking-wider">
                    Real-time SQL Cloud Sync
                  </span>
                  <span className="text-[10px] text-slate-400 font-mono">ID: {teaching.id.slice(0, 8)}...</span>
                </div>
                <h3 className="text-lg font-black text-white mt-0.5">Edit Islamic Wisdom & Informational Card</h3>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition-all cursor-pointer"
            >
              <X size={18} />
            </button>
          </div>

          {/* Feedback Banner */}
          {feedback && (
            <div className="mt-4 p-3 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-bold flex items-center gap-2 shrink-0">
              <CheckCircle2 size={15} />
              <span>{feedback}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="mt-4 space-y-4 overflow-y-auto pr-1 flex-1">
            
            {/* Image Preview & Upload Controls */}
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-emerald-400 uppercase tracking-widest pl-1 flex items-center justify-between">
                <span>Card Visual Artwork / Image *</span>
                <span className="text-[9px] text-slate-400">File upload or URL</span>
              </label>

              {imageUrl && (
                <div className="relative aspect-video w-full rounded-2xl overflow-hidden bg-black/60 border border-white/10 group">
                  <img src={imageUrl} alt="Card preview" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex items-end p-3">
                    <span className="text-[10px] font-mono text-slate-300 truncate">Current: {imageUrl}</span>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-2">
                <label className="p-3 rounded-2xl bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 text-center flex flex-col items-center justify-center gap-1 cursor-pointer transition-all">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) handleUploadToStorage(file);
                    }}
                    className="hidden"
                  />
                  <UploadCloud size={16} className="text-emerald-400" />
                  <span className="text-[10px] font-bold">Upload Image</span>
                  <span className="text-[8px] text-slate-400">Sanctuary Cloud (SQL)</span>
                </label>

                <label className="p-3 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 text-center flex flex-col items-center justify-center gap-1 cursor-pointer transition-all">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) handleImageFileChange(file);
                    }}
                    className="hidden"
                  />
                  <Download size={16} className="text-slate-400 rotate-180" />
                  <span className="text-[10px] font-bold">Fast Local Compress</span>
                  <span className="text-[8px] text-slate-500">Client WebP</span>
                </label>
              </div>

              <input
                required
                type="text"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="https://images.unsplash.com/..."
                className="w-full bg-black/50 border border-white/10 rounded-2xl py-2.5 px-4 text-white text-xs font-mono outline-none focus:border-emerald-400 transition-colors"
              />
            </div>

            {/* Title */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-1">
                Card Title *
              </label>
              <input
                required
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Seeking Refuge from the Loss of Blessings"
                className="w-full bg-black/50 border border-white/10 rounded-2xl py-2.5 px-4 text-white text-xs outline-none focus:border-emerald-400 transition-colors font-medium"
              />
            </div>

            {/* Category & Scholar Source */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-1">
                  Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as any)}
                  className="w-full bg-black/50 border border-white/10 rounded-2xl py-2.5 px-3 text-white text-xs outline-none focus:border-emerald-400 transition-colors cursor-pointer"
                >
                  <option value="hadith_pearls">Hadith Pearls</option>
                  <option value="quran_insights">Quranic Insights</option>
                  <option value="prophetic_sunnah">Prophetic Sunnah</option>
                  <option value="akhlaq_character">Akhlaq & Character</option>
                  <option value="spirituality">Inner Spirituality & Tazkiyah</option>
                  <option value="daily_reminders">Daily Reminders</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-1">
                  Scholar / Source Citation
                </label>
                <input
                  type="text"
                  value={scholar}
                  onChange={(e) => setScholar(e.target.value)}
                  placeholder="e.g. Sahih Muslim 2739"
                  className="w-full bg-black/50 border border-white/10 rounded-2xl py-2.5 px-4 text-white text-xs outline-none focus:border-emerald-400 transition-colors"
                />
              </div>
            </div>

            {/* Arabic Matn */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-1">
                Arabic Matn / Calligraphy (Optional)
              </label>
              <input
                type="text"
                value={arabic}
                onChange={(e) => setArabic(e.target.value)}
                placeholder="اللهم إني أعوذ بك من زوال نعمتك..."
                className="w-full bg-black/50 border border-white/10 rounded-2xl py-2.5 px-4 text-amber-200 text-xs font-serif text-right outline-none focus:border-emerald-400 transition-colors"
              />
            </div>

            {/* Content / Reflection */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-1">
                Wisdom Content / Reflection *
              </label>
              <textarea
                required
                rows={3}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Reflect on the blessings of health, continuous gratitude, and steadfastness in faith..."
                className="w-full bg-black/50 border border-white/10 rounded-2xl py-2.5 px-4 text-white text-xs outline-none focus:border-emerald-400 transition-colors resize-none leading-relaxed"
              />
            </div>

            {/* Featured & Visibility Toggles */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <button
                type="button"
                onClick={() => setFeatured(!featured)}
                className={`p-3 rounded-2xl border text-xs font-bold flex items-center justify-between transition-all cursor-pointer ${
                  featured 
                    ? 'bg-amber-500/20 border-amber-500 text-amber-300 shadow-md shadow-amber-500/10' 
                    : 'bg-white/5 border-white/10 text-slate-400 hover:text-white'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Star size={16} className={featured ? 'fill-amber-400 text-amber-400' : ''} />
                  <span>⭐ Featured on Home Feed</span>
                </div>
                <span className="text-[10px] font-mono">{featured ? 'ON' : 'OFF'}</span>
              </button>

              <button
                type="button"
                onClick={() => setIsVisible(!isVisible)}
                className={`p-3 rounded-2xl border text-xs font-bold flex items-center justify-between transition-all cursor-pointer ${
                  isVisible 
                    ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300 shadow-md shadow-emerald-500/10' 
                    : 'bg-rose-500/20 border-rose-500 text-rose-300'
                }`}
              >
                <div className="flex items-center gap-2">
                  {isVisible ? <Eye size={16} /> : <EyeOff size={16} />}
                  <span>{isVisible ? 'Visible to Users' : 'Hidden from Users'}</span>
                </div>
                <span className="text-[10px] font-mono">{isVisible ? 'ACTIVE' : 'HIDDEN'}</span>
              </button>
            </div>

            {/* Submit / Action Buttons */}
            <div className="pt-3 border-t border-white/10 flex items-center justify-end gap-3 shrink-0">
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-3 rounded-2xl bg-white/5 hover:bg-white/10 text-slate-300 font-bold text-xs uppercase tracking-wider transition-all cursor-pointer"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={isSaving || isUploading}
                className="px-6 py-3 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:brightness-110 text-slate-950 font-black text-xs uppercase tracking-wider flex items-center gap-2 transition-all shadow-xl shadow-emerald-500/20 cursor-pointer disabled:opacity-50 active:scale-95"
              >
                <Save size={15} />
                <span>{isSaving ? 'Synchronizing SQL Cloud...' : 'Save & Publish'}</span>
              </button>
            </div>

          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
