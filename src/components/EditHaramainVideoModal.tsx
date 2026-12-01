import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  Video,
  Play,
  CheckCircle2,
  User,
  Clock,
  Star,
  RefreshCw,
  Bell,
  AlertCircle,
  Send,
  Radio,
} from 'lucide-react';
import {
  HaramainVideoService,
  HaramainVideoItem,
  HaramainVideoCategory,
} from '../services/haramainVideoService.ts';
import { AdminConfigService } from '../services/adminConfigService.ts';

interface EditHaramainVideoModalProps {
  isOpen: boolean;
  onClose: () => void;
  video: HaramainVideoItem | null;
  onVideoUpdated?: (updatedVideo: HaramainVideoItem) => void;
  currentUser?: any;
}

export default function EditHaramainVideoModal({
  isOpen,
  onClose,
  video,
  onVideoUpdated,
  currentUser,
}: EditHaramainVideoModalProps) {
  const [url, setUrl] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [speaker, setSpeaker] = useState('');
  const [locationLabel, setLocationLabel] = useState('');
  const [category, setCategory] = useState<HaramainVideoCategory>('makkah_live');
  const [duration, setDuration] = useState('');
  const [featured, setFeatured] = useState(false);
  const [isLive, setIsLive] = useState(true);
  const [notifyAllUsers, setNotifyAllUsers] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [previewTest, setPreviewTest] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const isAuthorizedAdmin = AdminConfigService.isAdminUser(currentUser);

  useEffect(() => {
    if (video) {
      setUrl(video.url || '');
      setTitle(video.title || '');
      setDescription(video.description || '');
      setSpeaker(video.speaker || '');
      setLocationLabel(video.locationLabel || 'Makkah Al-Mukarramah');
      setCategory(video.category || 'makkah_live');
      setDuration(video.duration || 'LIVE 4K');
      setFeatured(!!video.featured);
      setIsLive(!!video.isLive);
      setNotifyAllUsers(true);
      setPreviewTest(false);
      setErrorMsg(null);
    }
  }, [video, isOpen]);

  if (!isOpen || !video || !isAuthorizedAdmin) return null;

  const parsedUrl = HaramainVideoService.parseVideoUrl(url);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim() || !parsedUrl.isValid) {
      setErrorMsg('Please enter a valid YouTube, Live channel, or video URL.');
      return;
    }

    setIsSubmitting(true);
    setErrorMsg(null);

    const res = await HaramainVideoService.updateVideo(
      video.id,
      {
        url: url.trim(),
        title: title.trim() || `${HaramainVideoService.getCategoryLabel(category)} Stream`,
        description: description.trim(),
        speaker: speaker.trim() || 'Haramain Broadcast',
        locationLabel: locationLabel.trim() || 'Makkah Al-Mukarramah',
        category,
        duration: duration.trim() || (isLive ? 'LIVE 4K' : '15:00'),
        featured,
        isLive,
        notifyAllUsers,
      },
      currentUser
    );

    setIsSubmitting(false);

    if (res.success && res.video) {
      onVideoUpdated?.(res.video);
      onClose();
    } else {
      setErrorMsg(res.error || 'Failed to update Haramain 4K video.');
    }
  };

  return (
    <AnimatePresence>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md overflow-y-auto"
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: 15 }}
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-2xl bg-gradient-to-b from-[#0a1928] to-[#040c16] border border-amber-500/30 rounded-2xl shadow-2xl p-6 sm:p-8 space-y-5 text-white my-8 overflow-hidden"
        >
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-red-500/15 border border-red-500/30 text-red-400 flex items-center justify-center">
                <Radio size={20} />
              </div>
              <div>
                <span className="text-amber-400 text-[10px] font-black uppercase tracking-wider">
                  Haramain 4K Studio
                </span>
                <h3 className="text-lg font-black text-white">Edit Haramain 4K Broadcast</h3>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-white rounded-full bg-white/5 hover:bg-white/10 transition-colors cursor-pointer"
            >
              <X size={18} />
            </button>
          </div>

          {errorMsg && (
            <div className="p-3 bg-red-500/15 border border-red-500/30 rounded-xl text-xs text-red-300 flex items-center gap-2">
              <AlertCircle size={15} className="shrink-0 text-red-400" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-[10px] font-bold text-slate-300 uppercase tracking-widest pl-1">
                  YouTube Live / Video URL *
                </label>
                {parsedUrl.isValid && (
                  <span className="text-[10px] text-emerald-400 font-bold flex items-center gap-1">
                    <CheckCircle2 size={12} /> Valid Link
                  </span>
                )}
              </div>
              <div className="relative">
                <Video className="absolute left-3.5 top-1/2 -translate-y-1/2 text-red-400" size={16} />
                <input
                  required
                  type="url"
                  value={url}
                  onChange={(e) => {
                    setUrl(e.target.value);
                    setPreviewTest(false);
                    setErrorMsg(null);
                  }}
                  placeholder="https://www.youtube.com/watch?v=... or live stream URL"
                  className="w-full bg-black/60 border border-amber-500/40 focus:border-amber-400 rounded-2xl py-3 pl-10 pr-4 text-white text-xs font-mono outline-none"
                />
              </div>

              {parsedUrl.isValid && (
                <div className="flex items-center justify-between gap-3 pt-1">
                  <span className="text-[11px] text-slate-400 truncate">Ready for 4K cinema card embed</span>
                  <button
                    type="button"
                    onClick={() => setPreviewTest(!previewTest)}
                    className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-[11px] flex items-center gap-1.5 cursor-pointer"
                  >
                    <Play size={12} className="text-amber-400" />
                    <span>{previewTest ? 'Hide Preview' : 'Test Player'}</span>
                  </button>
                </div>
              )}

              {previewTest && parsedUrl.isValid && (
                <div className="relative aspect-video w-full rounded-2xl overflow-hidden bg-black border border-amber-400/30">
                  <iframe
                    src={parsedUrl.embedUrl}
                    title="Haramain Video Preview"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    className="w-full h-full border-0"
                  />
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-300 uppercase tracking-widest pl-1">
                  Card Title *
                </label>
                <input
                  required
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full bg-black/50 border border-white/10 focus:border-amber-400 rounded-xl py-2.5 px-3.5 text-white text-xs outline-none"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-300 uppercase tracking-widest pl-1">
                  Broadcaster / Imam
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
                  <input
                    type="text"
                    value={speaker}
                    onChange={(e) => setSpeaker(e.target.value)}
                    className="w-full bg-black/50 border border-white/10 focus:border-amber-400 rounded-xl py-2.5 pl-9 pr-3.5 text-white text-xs outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-300 uppercase tracking-widest pl-1">
                Description
              </label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full bg-black/50 border border-white/10 focus:border-amber-400 rounded-xl py-2.5 px-3.5 text-white text-xs outline-none resize-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-300 uppercase tracking-widest pl-1">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as HaramainVideoCategory)}
                  className="w-full bg-black/50 border border-white/10 focus:border-amber-400 rounded-xl py-2.5 px-3 text-white text-xs outline-none cursor-pointer"
                >
                  <option value="makkah_live">Makkah 4K Live</option>
                  <option value="madinah_live">Madinah 4K Live</option>
                  <option value="taraweeh">Taraweeh &amp; Tahajjud</option>
                  <option value="adhan">Haramain Adhan Calls</option>
                  <option value="jumuah">Jumu&apos;ah Khutbah</option>
                  <option value="haram_clips">Sacred Moments</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-300 uppercase tracking-widest pl-1">Sanctuary Location</label>
                <input
                  type="text"
                  value={locationLabel}
                  onChange={(e) => setLocationLabel(e.target.value)}
                  placeholder="Makkah Al-Mukarramah"
                  className="w-full bg-black/50 border border-white/10 focus:border-amber-400 rounded-xl py-2.5 px-3 text-white text-xs outline-none"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-300 uppercase tracking-widest pl-1">Duration / Tag</label>
                <div className="relative">
                  <Clock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={13} />
                  <input
                    type="text"
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                    placeholder="LIVE 4K"
                    className="w-full bg-black/50 border border-white/10 focus:border-amber-400 rounded-xl py-2.5 pl-8 pr-3 text-white text-xs font-mono outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setIsLive(!isLive)}
                className={`p-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 cursor-pointer transition-all ${
                  isLive
                    ? 'bg-red-500/20 border-red-400/50 text-red-300'
                    : 'bg-white/5 border-white/10 text-slate-400'
                }`}
              >
                <Radio size={14} />
                <span>{isLive ? 'LIVE 4K Badge' : 'Recorded Clip'}</span>
              </button>

              <button
                type="button"
                onClick={() => setFeatured(!featured)}
                className={`p-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 cursor-pointer transition-all ${
                  featured
                    ? 'bg-amber-400 text-black border-amber-400'
                    : 'bg-white/5 border-white/10 text-slate-300'
                }`}
              >
                <Star size={14} className={featured ? 'fill-black' : ''} />
                <span>{featured ? 'Featured Hero' : 'Pin Featured'}</span>
              </button>

              <button
                type="button"
                onClick={() => setNotifyAllUsers(!notifyAllUsers)}
                className={`p-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 cursor-pointer transition-all ${
                  notifyAllUsers
                    ? 'bg-emerald-500/20 border-emerald-400/40 text-emerald-300'
                    : 'bg-white/5 border-white/10 text-slate-400'
                }`}
              >
                <Bell size={14} />
                <span>{notifyAllUsers ? 'Notify Users' : 'Silent Save'}</span>
              </button>
            </div>

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/10">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 text-xs font-bold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-6 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-black font-black text-xs uppercase tracking-wider flex items-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {isSubmitting ? <RefreshCw size={14} className="animate-spin" /> : <Send size={14} />}
                <span>Save &amp; Publish</span>
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
