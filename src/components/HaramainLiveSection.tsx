import React, { useState, useEffect, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Radio,
  Play,
  Film,
  Sparkles,
  CheckCircle2,
  Search,
  Share2,
  ExternalLink,
  Plus,
  Heart,
  Clock,
  User,
  Shield,
  Maximize2,
  Minimize2,
  Trash2,
  Upload,
  RefreshCw,
  Copy,
  Video,
  Send,
  MessageCircle,
  Globe,
  List,
  LayoutGrid,
  ThumbsUp,
  Edit3,
  Eye,
  X,
  Crown,
  Star,
  MapPin,
  ChevronDown,
} from 'lucide-react';
import {
  HaramainVideoService,
  HaramainVideoItem,
  HaramainComment,
  HaramainVideoCategory,
  DEFAULT_HARAMAIN_VIDEOS,
} from '../services/haramainVideoService.ts';
import { shareService } from '../services/shareService.ts';
import EditHaramainVideoModal from './EditHaramainVideoModal.tsx';

interface HaramainLiveSectionProps {
  currentUser?: any;
  isAdmin: boolean;
  isSubscribed: boolean;
  addHasanat?: (amount: number) => void;
  onUpgradeClick?: () => void;
  onOpenAdmin?: () => void;
}

const HARAMAIN_CATEGORIES: Array<{ id: string; label: string }> = [
  { id: 'all', label: 'All Streams & Clips' },
  { id: 'makkah_live', label: 'Makkah 4K Live' },
  { id: 'madinah_live', label: 'Madinah 4K Live' },
  { id: 'taraweeh', label: 'Taraweeh & Tahajjud' },
  { id: 'adhan', label: 'Haramain Adhan' },
  { id: 'jumuah', label: "Jumu'ah Khutbah" },
  { id: 'haram_clips', label: 'Sacred Moments' },
];

export default function HaramainLiveSection({
  currentUser,
  isAdmin,
  isSubscribed,
  addHasanat,
  onUpgradeClick,
  onOpenAdmin,
}: HaramainLiveSectionProps) {
  const [videos, setVideos] = useState<HaramainVideoItem[]>(DEFAULT_HARAMAIN_VIDEOS);
  const [activeVideo, setActiveVideo] = useState<HaramainVideoItem | null>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const [watchedVideoIds, setWatchedVideoIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('sanctuary_haramain_watched_videos');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [videoReactions, setVideoReactions] = useState<
    Record<string, 'heart' | 'like' | 'sparkle' | 'dua'>
  >(() => {
    try {
      const uid = currentUser?.uid || 'guest';
      const saved = localStorage.getItem(`sanctuary_haramain_reactions_${uid}`);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  const [activeBurst, setActiveBurst] = useState<{ videoId: string; emoji: string; id: number } | null>(null);
  const [openReactionMenuId, setOpenReactionMenuId] = useState<string | null>(null);

  // Admin Inline Posting Studio
  const [showAdminStudio, setShowAdminStudio] = useState<boolean>(false);
  const [editingVideo, setEditingVideo] = useState<HaramainVideoItem | null>(null);
  const [newVideoUrl, setNewVideoUrl] = useState<string>('');
  const [newVideoTitle, setNewVideoTitle] = useState<string>('');
  const [newVideoCategory, setNewVideoCategory] = useState<HaramainVideoCategory>('makkah_live');
  const [newVideoSpeaker, setNewVideoSpeaker] = useState<string>('');
  const [newVideoLocation, setNewVideoLocation] = useState<string>('Makkah Al-Mukarramah');
  const [newVideoDescription, setNewVideoDescription] = useState<string>('');
  const [newVideoDuration, setNewVideoDuration] = useState<string>('LIVE 4K');
  const [newVideoIsLive, setNewVideoIsLive] = useState<boolean>(true);
  const [newVideoFeatured, setNewVideoFeatured] = useState<boolean>(false);
  const [isAddingVideo, setIsAddingVideo] = useState<boolean>(false);

  // Delete Confirmation Modal
  const [pendingDeleteModal, setPendingDeleteModal] = useState<{
    id: string;
    title: string;
    video: HaramainVideoItem;
  } | null>(null);
  const [isProcessingDelete, setIsProcessingDelete] = useState<boolean>(false);

  // Share Modal
  const [sharingVideo, setSharingVideo] = useState<HaramainVideoItem | null>(null);
  const [hubShareComment, setHubShareComment] = useState<string>('');
  const [isPostingToHub, setIsPostingToHub] = useState<boolean>(false);
  const [hubPostSuccess, setHubPostSuccess] = useState<boolean>(false);

  // Player Cinema State
  const [theaterMode, setTheaterMode] = useState<boolean>(false);
  const [isFullscreenMode, setIsFullscreenMode] = useState<boolean>(false);
  const [isDescriptionExpanded, setIsDescriptionExpanded] = useState<boolean>(false);
  const playerStageRef = useRef<HTMLDivElement | null>(null);
  const htmlVideoRef = useRef<HTMLVideoElement | null>(null);
  const watchSheetRef = useRef<HTMLDivElement | null>(null);
  const commentsSectionRef = useRef<HTMLDivElement | null>(null);

  const recordedViewIdsRef = useRef<Set<string>>(
    (() => {
      try {
        const raw = sessionStorage.getItem('sanctuary_viewed_haramain_videos');
        return raw ? new Set<string>(JSON.parse(raw)) : new Set<string>();
      } catch {
        return new Set<string>();
      }
    })()
  );

  // Comments
  const [comments, setComments] = useState<HaramainComment[]>([]);
  const [commentText, setCommentText] = useState<string>('');
  const [replyingToComment, setReplyingToComment] = useState<HaramainComment | null>(null);
  const [isSubmittingComment, setIsSubmittingComment] = useState<boolean>(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3500);
  };

  useEffect(() => {
    const unsub = HaramainVideoService.subscribeToVideos((list) => {
      setVideos(list);
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    const onFsChange = () => {
      const fsEl =
        document.fullscreenElement ||
        (document as any).webkitFullscreenElement ||
        (document as any).mozFullScreenElement;
      if (!fsEl) {
        setIsFullscreenMode(false);
      }
    };
    document.addEventListener('fullscreenchange', onFsChange);
    document.addEventListener('webkitfullscreenchange', onFsChange);
    return () => {
      document.removeEventListener('fullscreenchange', onFsChange);
      document.removeEventListener('webkitfullscreenchange', onFsChange);
    };
  }, []);

  // Sync views & live comment subscription when opening a video card
  useEffect(() => {
    setIsDescriptionExpanded(false);
    setCommentText('');
    setReplyingToComment(null);
    if (watchSheetRef.current) {
      watchSheetRef.current.scrollTop = 0;
    }

    const vidId = activeVideo?.id;
    if (!vidId) {
      setComments([]);
      return;
    }

    if (!recordedViewIdsRef.current.has(vidId)) {
      recordedViewIdsRef.current.add(vidId);
      try {
        sessionStorage.setItem(
          'sanctuary_viewed_haramain_videos',
          JSON.stringify(Array.from(recordedViewIdsRef.current))
        );
      } catch {}
      setVideos((prev) => prev.map((v) => (v.id === vidId ? { ...v, views: (v.views || 0) + 1 } : v)));
      setActiveVideo((prev) => (prev && prev.id === vidId ? { ...prev, views: (prev.views || 0) + 1 } : prev));
      HaramainVideoService.recordView(vidId);
    }

    const unsubComments = HaramainVideoService.subscribeToComments(vidId, (list) => {
      setComments(list);
      setVideos((prev) => prev.map((v) => (v.id === vidId ? { ...v, commentsCount: list.length } : v)));
      setActiveVideo((prev) =>
        prev && prev.id === vidId ? { ...prev, commentsCount: list.length } : prev
      );
    });

    return () => unsubComments();
  }, [activeVideo?.id]);

  const getVideoCommentsCount = (video: HaramainVideoItem): number => {
    if (activeVideo?.id === video.id) {
      return Math.max(comments.length, video.commentsCount || 0);
    }
    const localCount = HaramainVideoService.getLocalComments(video.id).length;
    return Math.max(video.commentsCount || 0, localCount);
  };

  const getPlayableEmbedUrl = (video: HaramainVideoItem): string => {
    if (video.embedUrl && video.embedUrl.includes('live_stream?channel=')) {
      return video.embedUrl;
    }
    const parsed = HaramainVideoService.parseVideoUrl(video.url || video.embedUrl || '');
    if (parsed.youtubeId) {
      return `https://www.youtube-nocookie.com/embed/${parsed.youtubeId}?autoplay=1&rel=0&modestbranding=1&playsinline=1&fs=1&enablejsapi=1`;
    }
    return video.embedUrl || parsed.embedUrl || '';
  };

  const handleToggleFullscreen = async () => {
    if (htmlVideoRef.current && !activeVideo?.embedUrl) {
      const vid = htmlVideoRef.current as any;
      if (!isFullscreenMode && typeof vid.webkitEnterFullscreen === 'function') {
        try {
          vid.webkitEnterFullscreen();
          return;
        } catch {}
      }
    }

    if (isFullscreenMode) {
      setIsFullscreenMode(false);
      const fsEl = document.fullscreenElement || (document as any).webkitFullscreenElement;
      if (fsEl) {
        try {
          if (document.exitFullscreen) await document.exitFullscreen();
          else if ((document as any).webkitExitFullscreen) (document as any).webkitExitFullscreen();
        } catch {}
      }
      return;
    }

    setIsFullscreenMode(true);
    const el = playerStageRef.current as any;
    if (el) {
      try {
        if (el.requestFullscreen) await el.requestFullscreen();
        else if (el.webkitRequestFullscreen) await el.webkitRequestFullscreen();
      } catch {}
    }
  };

  const handleCloseViewer = async () => {
    if (document.fullscreenElement) {
      try {
        await document.exitFullscreen();
      } catch {}
    }
    setIsFullscreenMode(false);
    setTheaterMode(false);
    setActiveVideo(null);
  };

  const handleClaimReward = (video: HaramainVideoItem) => {
    if (watchedVideoIds.includes(video.id)) {
      showToast('Reward already claimed for this broadcast!');
      return;
    }
    const rewardAmount = isSubscribed ? 50 : 25;
    const next = [...watchedVideoIds, video.id];
    setWatchedVideoIds(next);
    localStorage.setItem('sanctuary_haramain_watched_videos', JSON.stringify(next));
    if (addHasanat) addHasanat(rewardAmount);
    showToast(`Claimed +${rewardAmount} Hasanat${isSubscribed ? ' (2X VIP)' : ''} ✨`);
  };

  const handleVideoReaction = async (
    video: HaramainVideoItem,
    reactionType: 'heart' | 'like' | 'sparkle' | 'dua' = 'heart',
    e?: React.MouseEvent
  ) => {
    if (e) e.stopPropagation();

    const currentReaction = videoReactions[video.id];
    const isRemoving = currentReaction === reactionType;
    const isChanging = Boolean(currentReaction && currentReaction !== reactionType);

    const nextReactions = { ...videoReactions };
    if (isRemoving) {
      delete nextReactions[video.id];
    } else {
      nextReactions[video.id] = reactionType;
    }
    setVideoReactions(nextReactions);

    const applyLocalDelta = (v: HaramainVideoItem) => {
      const curLikes = v.likes || 0;
      const curHearts = v.hearts || 0;
      const curMap = { ...(v.reactions || {}) };
      if (isRemoving) {
        return {
          ...v,
          likes: Math.max(0, curLikes - 1),
          hearts: reactionType === 'heart' ? Math.max(0, curHearts - 1) : curHearts,
          reactions: {
            ...curMap,
            [reactionType]: Math.max(0, (curMap[reactionType] || 1) - 1),
          },
        };
      }
      return {
        ...v,
        likes: curLikes + (isChanging ? 0 : 1),
        hearts:
          reactionType === 'heart'
            ? curHearts + 1
            : currentReaction === 'heart'
              ? Math.max(0, curHearts - 1)
              : curHearts,
        reactions: {
          ...curMap,
          [reactionType]: (curMap[reactionType] || 0) + 1,
          ...(isChanging && currentReaction
            ? { [currentReaction]: Math.max(0, (curMap[currentReaction] || 1) - 1) }
            : {}),
        },
      };
    };

    setVideos((prev) => prev.map((v) => (v.id === video.id ? applyLocalDelta(v) : v)));
    if (activeVideo?.id === video.id) {
      setActiveVideo((prev) => (prev ? applyLocalDelta(prev) : null));
    }
    setOpenReactionMenuId(null);

    await HaramainVideoService.reactToVideo(video.id, reactionType, currentUser);

    if (!isRemoving) {
      const emojiMap = { heart: '❤️', like: '👍', sparkle: '✨', dua: '🤲' };
      setActiveBurst({ videoId: video.id, emoji: emojiMap[reactionType], id: Date.now() });
      if (addHasanat) addHasanat(5);
      showToast(`${emojiMap[reactionType]} Reacted to Haramain broadcast! +5 Hasanat ✨`);
    } else {
      showToast('Reaction removed.');
    }
  };

  const handleSubmitComment = async (e?: React.FormEvent, presetText?: string) => {
    if (e) e.preventDefault();
    if (!activeVideo) return;
    const textVal = (presetText !== undefined ? presetText : commentText).trim();
    if (!textVal || isSubmittingComment) return;

    setIsSubmittingComment(true);
    try {
      const created = await HaramainVideoService.addComment(activeVideo.id, {
        text: textVal,
        user: currentUser,
        parentCommentId: replyingToComment
          ? replyingToComment.parentCommentId || replyingToComment.id
          : undefined,
        replyToUser: replyingToComment?.userName,
      });
      if (created) {
        setComments((prev) => [...prev.filter((c) => c.id !== created.id), created]);
        setCommentText('');
        setReplyingToComment(null);
        if (addHasanat) addHasanat(10);
        showToast('Dua / reflection posted! +10 Hasanat ✨');
      }
    } finally {
      setIsSubmittingComment(false);
    }
  };

  const handleReactComment = async (commentId: string, type: 'like' | 'ameen') => {
    if (!activeVideo) return;
    const uid = currentUser?.uid || localStorage.getItem('guest_user_id') || 'guest';
    setComments((prev) =>
      prev.map((c) => {
        if (c.id !== commentId) return c;
        if (type === 'ameen') {
          const list = c.ameenedBy || [];
          const has = list.includes(uid);
          return {
            ...c,
            ameenedBy: has ? list.filter((x) => x !== uid) : [...list, uid],
            ameensCount: Math.max(0, (c.ameensCount || 0) + (has ? -1 : 1)),
          };
        }
        const list = c.likedBy || [];
        const has = list.includes(uid);
        return {
          ...c,
          likedBy: has ? list.filter((x) => x !== uid) : [...list, uid],
          likesCount: Math.max(0, (c.likesCount || 0) + (has ? -1 : 1)),
        };
      })
    );
    await HaramainVideoService.reactToComment(activeVideo.id, commentId, type, uid);
  };

  const handleDeleteComment = async (commentId: string) => {
    if (!activeVideo) return;
    const ok = await HaramainVideoService.deleteComment(activeVideo.id, commentId, currentUser);
    if (ok) {
      setComments((prev) => prev.filter((c) => c.id !== commentId && c.parentCommentId !== commentId));
      showToast('Comment removed.');
    }
  };

  // Admin inline broadcast post handler
  const handleAdminPublishVideo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin) {
      showToast('Only Sanctuary administrators can post Haramain 4K videos.');
      return;
    }
    if (!newVideoUrl.trim()) {
      showToast('Please paste a valid YouTube Live or video URL.');
      return;
    }

    setIsAddingVideo(true);
    const titleToUse =
      newVideoTitle.trim() || `${HaramainVideoService.getCategoryLabel(newVideoCategory)} #${videos.length + 1}`;
    const res = await HaramainVideoService.postVideo(
      {
        title: titleToUse,
        url: newVideoUrl.trim(),
        category: newVideoCategory,
        speaker: newVideoSpeaker.trim() || 'Haramain Official Broadcast',
        locationLabel:
          newVideoLocation.trim() ||
          (newVideoCategory === 'madinah_live' ? 'Madinah Al-Munawwarah' : 'Makkah Al-Mukarramah'),
        description:
          newVideoDescription.trim() ||
          'Sacred live broadcast and reflections from the Two Holy Mosques.',
        duration: newVideoDuration.trim() || (newVideoIsLive ? 'LIVE 4K' : '15:00'),
        featured: newVideoFeatured,
        isLive: newVideoIsLive,
        notifyUsers: true,
      },
      currentUser
    );
    setIsAddingVideo(false);

    if (res.success) {
      setNewVideoUrl('');
      setNewVideoTitle('');
      setNewVideoSpeaker('');
      setNewVideoDescription('');
      setNewVideoFeatured(false);
      setShowAdminStudio(false);
      showToast(`Published "${titleToUse}" to Haramain 4K Live cards!`);
    } else {
      showToast(res.error || 'Failed to publish Haramain video.');
    }
  };

  const handleAdminDeleteVideo = (video: HaramainVideoItem) => {
    if (!isAdmin) return;
    setPendingDeleteModal({ id: video.id, title: video.title, video });
  };

  const handleConfirmPermanentDelete = async () => {
    if (!pendingDeleteModal || !isAdmin) return;
    setIsProcessingDelete(true);
    const res = await HaramainVideoService.deleteVideo(pendingDeleteModal.id, currentUser);
    setIsProcessingDelete(false);
    setPendingDeleteModal(null);
    if (res.success) {
      if (activeVideo?.id === pendingDeleteModal.id) setActiveVideo(null);
      showToast(`Deleted "${pendingDeleteModal.title}" from Haramain 4K Live.`);
    } else {
      showToast(res.error || 'Could not remove video.');
    }
  };

  const handleAdminToggleFeatured = async (video: HaramainVideoItem) => {
    if (!isAdmin) return;
    await HaramainVideoService.toggleFeatured(video.id, !!video.featured, currentUser);
    showToast(`${video.featured ? 'Unpinned' : 'Pinned as Featured Hero'} ✨`);
  };

  const handlePostToUmmahHub = async () => {
    if (!sharingVideo) return;
    setIsPostingToHub(true);
    const res = await HaramainVideoService.shareToUmmahHub(sharingVideo, currentUser, hubShareComment);
    setIsPostingToHub(false);
    if (res.success) {
      setHubPostSuccess(true);
      if (addHasanat) addHasanat(15);
      showToast('Shared to Ummah Hub! +15 Hasanat ✨');
      setTimeout(() => {
        setSharingVideo(null);
        setHubPostSuccess(false);
      }, 1400);
    } else {
      showToast(res.error || 'Could not post to Ummah Hub.');
    }
  };

  const filteredVideos = useMemo(() => {
    return videos.filter((v) => {
      const matchCat = selectedCategory === 'all' || v.category === selectedCategory;
      const q = searchQuery.toLowerCase().trim();
      const matchQuery =
        !q ||
        v.title.toLowerCase().includes(q) ||
        (v.speaker && v.speaker.toLowerCase().includes(q)) ||
        (v.locationLabel && v.locationLabel.toLowerCase().includes(q)) ||
        (v.description && v.description.toLowerCase().includes(q));
      return matchCat && matchQuery;
    });
  }, [videos, selectedCategory, searchQuery]);

  const featuredVideo = useMemo(
    () => videos.find((v) => v.featured) || videos[0] || null,
    [videos]
  );

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      <AnimatePresence>
        {toastMsg && (
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            className="fixed top-20 right-6 z-50 bg-emerald-500 text-black font-black text-xs px-5 py-3.5 rounded-2xl shadow-2xl flex items-center gap-2 border border-emerald-300"
          >
            <CheckCircle2 size={16} />
            <span>{toastMsg}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header + Top Spotlight Banner */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <span className="text-[10px] font-black uppercase tracking-[0.28em] text-red-400 flex items-center gap-2">
            <Radio size={12} className="animate-pulse" /> 24/7 Haramain 4K Live &amp; Sacred Streams
          </span>
          <h2 className="text-2xl sm:text-4xl font-black text-white italic">
            Haramain 4K Live Broadcasts
          </h2>
          <p className="text-xs text-slate-300 max-w-2xl">
            Watch live streams from Masjid Al-Haram &amp; Al-Masjid An-Nabawi alongside curated Adhan, Taraweeh, and Jumu&apos;ah videos posted by Sanctuary Admins.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {!isSubscribed && onUpgradeClick && (
            <button
              type="button"
              onClick={onUpgradeClick}
              className="min-h-[40px] px-4 py-2 rounded-xl bg-amber-400/15 hover:bg-amber-400/25 border border-amber-400/35 text-amber-300 text-xs font-black flex items-center gap-1.5 cursor-pointer"
            >
              <Crown size={14} />
              <span>2X Hasanat VIP</span>
            </button>
          )}
          {onOpenAdmin && isAdmin && (
            <button
              type="button"
              onClick={onOpenAdmin}
              className="min-h-[40px] px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-200 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <Shield size={14} className="text-amber-400" />
              <span>Admin Console</span>
            </button>
          )}
        </div>
      </div>

      {/* ADMIN INLINE STUDIO — mirrors Khatam Journey admin posting workflow */}
      {isAdmin && (
        <div className="p-5 sm:p-6 rounded-3xl bg-gradient-to-br from-red-950/40 via-[#081b28]/85 to-brand-depth/95 border border-red-500/25 shadow-xl space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Radio size={20} className="text-red-400 shrink-0" />
              <div>
                <p className="text-xs font-bold text-red-300">
                  Admin Haramain 4K Studio · Published Directly to Cards Below
                </p>
                <h3 className="text-lg font-black text-white">
                  Post Live Streams &amp; Haramain Videos
                </h3>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowAdminStudio((prev) => !prev)}
                className="px-4 py-2 bg-red-600 text-white hover:bg-red-500 font-black text-xs rounded-xl transition-all flex items-center gap-1.5 shadow-lg shadow-red-600/20 cursor-pointer"
              >
                <Plus size={14} />
                <span>{showAdminStudio ? 'Close Studio' : '+ Post Haramain Video'}</span>
              </button>
            </div>
          </div>

          <AnimatePresence>
            {showAdminStudio && (
              <motion.form
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                onSubmit={handleAdminPublishVideo}
                className="space-y-4 pt-4 border-t border-white/10 overflow-hidden"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-300 uppercase tracking-wider">
                      YouTube Live / Video URL * (watch?v=, /live/, /channel/UC.../live, youtu.be)
                    </label>
                    <input
                      type="url"
                      required
                      placeholder="https://www.youtube.com/watch?v=... or channel live URL"
                      value={newVideoUrl}
                      onChange={(e) => {
                        const val = e.target.value;
                        setNewVideoUrl(val);
                        const parsed = HaramainVideoService.parseVideoUrl(val);
                        if (parsed.isValid && !newVideoTitle) {
                          setNewVideoTitle(
                            `${HaramainVideoService.getCategoryLabel(newVideoCategory)} Broadcast`
                          );
                        }
                      }}
                      className="w-full bg-black/40 border border-white/15 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-red-400 font-mono"
                    />
                    {newVideoUrl && HaramainVideoService.parseVideoUrl(newVideoUrl).isValid && (
                      <div className="p-2 rounded-xl bg-white/5 border border-white/10 flex items-center gap-2 text-[11px]">
                        <img
                          src={HaramainVideoService.parseVideoUrl(newVideoUrl).thumbnailUrl}
                          alt="Thumb"
                          className="w-10 h-6 object-cover rounded"
                        />
                        <span className="text-emerald-400 font-bold">Valid Live / Video URL Ready</span>
                      </div>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-300 uppercase tracking-wider">
                      Video / Stream Title
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Makkah 4K Taraweeh Night 27 Live"
                      value={newVideoTitle}
                      onChange={(e) => setNewVideoTitle(e.target.value)}
                      className="w-full bg-black/40 border border-white/15 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-red-400"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-300 uppercase tracking-wider">
                      Category
                    </label>
                    <select
                      value={newVideoCategory}
                      onChange={(e) => setNewVideoCategory(e.target.value as HaramainVideoCategory)}
                      className="w-full bg-black/40 border border-white/15 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-red-400 cursor-pointer"
                    >
                      <option value="makkah_live" className="bg-slate-900">Makkah 4K Live</option>
                      <option value="madinah_live" className="bg-slate-900">Madinah 4K Live</option>
                      <option value="taraweeh" className="bg-slate-900">Taraweeh &amp; Tahajjud</option>
                      <option value="adhan" className="bg-slate-900">Haramain Adhan Calls</option>
                      <option value="jumuah" className="bg-slate-900">Jumu&apos;ah Khutbah</option>
                      <option value="haram_clips" className="bg-slate-900">Sacred Moments</option>
                    </select>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-300 uppercase tracking-wider">
                        Imam / Feed
                      </label>
                      <input
                        type="text"
                        placeholder="Sheikh Sudais"
                        value={newVideoSpeaker}
                        onChange={(e) => setNewVideoSpeaker(e.target.value)}
                        className="w-full bg-black/40 border border-white/15 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-red-400"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-300 uppercase tracking-wider">
                        Location
                      </label>
                      <input
                        type="text"
                        placeholder="Makkah"
                        value={newVideoLocation}
                        onChange={(e) => setNewVideoLocation(e.target.value)}
                        className="w-full bg-black/40 border border-white/15 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-red-400"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-300 uppercase tracking-wider">
                        Tag / Length
                      </label>
                      <input
                        type="text"
                        placeholder="LIVE 4K"
                        value={newVideoDuration}
                        onChange={(e) => setNewVideoDuration(e.target.value)}
                        className="w-full bg-black/40 border border-white/15 rounded-xl px-3 py-2.5 text-xs text-white font-mono focus:outline-none focus:border-red-400"
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-300 uppercase tracking-wider">
                    Description
                  </label>
                  <textarea
                    rows={2}
                    placeholder="Describe this Makkah or Madinah broadcast for Sanctuary pilgrims..."
                    value={newVideoDescription}
                    onChange={(e) => setNewVideoDescription(e.target.value)}
                    className="w-full bg-black/40 border border-white/15 rounded-xl p-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-red-400"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <div className="flex flex-wrap items-center gap-4">
                    <label className="flex items-center gap-2 cursor-pointer text-xs text-slate-200 font-bold">
                      <input
                        type="checkbox"
                        checked={newVideoIsLive}
                        onChange={(e) => setNewVideoIsLive(e.target.checked)}
                        className="w-4 h-4 accent-red-500 rounded"
                      />
                      <span>Show LIVE 4K Badge</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer text-xs text-slate-200 font-bold">
                      <input
                        type="checkbox"
                        checked={newVideoFeatured}
                        onChange={(e) => setNewVideoFeatured(e.target.checked)}
                        className="w-4 h-4 accent-amber-400 rounded"
                      />
                      <span>Pin as Featured Spotlight</span>
                    </label>
                  </div>

                  <button
                    type="submit"
                    disabled={isAddingVideo}
                    className="px-6 py-2.5 bg-gradient-to-r from-red-500 to-amber-500 hover:from-red-400 hover:to-amber-400 text-white font-black text-xs rounded-xl transition-all shadow-xl flex items-center gap-2 cursor-pointer disabled:opacity-50"
                  >
                    {isAddingVideo ? <RefreshCw size={14} className="animate-spin" /> : <Upload size={14} />}
                    <span>Publish Card to Users Now</span>
                  </button>
                </div>
              </motion.form>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* Featured Hero Spotlight Card */}
      {featuredVideo && (
        <div
          onClick={() => setActiveVideo(featuredVideo)}
          className="p-4 sm:p-6 rounded-3xl bg-gradient-to-br from-amber-500/15 via-brand-sidebar/90 to-brand-depth/95 border border-amber-400/35 shadow-2xl cursor-pointer group grid grid-cols-1 lg:grid-cols-12 gap-5 items-center"
        >
          <div className="lg:col-span-5 relative aspect-video rounded-2xl overflow-hidden bg-black border border-white/15">
            <img
              src={featuredVideo.thumbnailUrl}
              alt={featuredVideo.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
            <div className="absolute inset-0 bg-black/35 group-hover:bg-black/15 transition-colors flex items-center justify-center">
              <div className="w-14 h-14 rounded-full bg-amber-400 text-black flex items-center justify-center shadow-2xl group-hover:scale-110 transition-transform">
                <Play size={24} className="translate-x-0.5 fill-black" />
              </div>
            </div>
            {featuredVideo.isLive && (
              <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-red-600 text-white text-[10px] font-black uppercase tracking-wider flex items-center gap-1.5 shadow-lg">
                <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
                {featuredVideo.duration || 'LIVE 4K'}
              </span>
            )}
          </div>

          <div className="lg:col-span-7 space-y-3">
            <div className="flex flex-wrap items-center gap-2 text-[10px] font-black uppercase tracking-wider">
              <span className="px-2.5 py-1 rounded-lg bg-amber-400 text-black flex items-center gap-1">
                <Star size={11} className="fill-black" /> Featured Sanctuary Feed
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-white/10 text-amber-300">
                {featuredVideo.categoryLabel || HaramainVideoService.getCategoryLabel(featuredVideo.category)}
              </span>
              {featuredVideo.locationLabel && (
                <span className="text-emerald-300 flex items-center gap-1">
                  <MapPin size={11} /> {featuredVideo.locationLabel}
                </span>
              )}
            </div>

            <h3 className="text-xl sm:text-2xl font-black text-white group-hover:text-amber-300 transition-colors leading-snug">
              {featuredVideo.title}
            </h3>

            {featuredVideo.description && (
              <p className="text-xs sm:text-sm text-slate-300 line-clamp-2 leading-relaxed">
                {featuredVideo.description}
              </p>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <div className="flex items-center gap-4 text-xs text-slate-300 tabular-nums">
                <span className="flex items-center gap-1 text-rose-300 font-bold">
                  <Heart size={13} className="fill-rose-400 text-rose-400" />
                  {((featuredVideo.hearts || featuredVideo.likes || 0) + (videoReactions[featuredVideo.id] ? 1 : 0)).toLocaleString()}
                </span>
                <span className="flex items-center gap-1">
                  <Eye size={13} /> {(featuredVideo.views || 0).toLocaleString()} views
                </span>
                <span className="flex items-center gap-1 text-emerald-300">
                  <MessageCircle size={13} /> {getVideoCommentsCount(featuredVideo)} comments
                </span>
              </div>

              <span className="px-4 py-2 rounded-xl bg-amber-400 text-black font-black text-xs uppercase tracking-wider inline-flex items-center gap-1.5">
                <Play size={13} className="fill-black" /> Watch in 4K Cinema
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Filters, Search & Grid/List Switcher */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
          {HARAMAIN_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.id)}
              className={`min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer ${
                selectedCategory === cat.id
                  ? 'bg-amber-400 text-black shadow-md'
                  : 'bg-white/5 hover:bg-white/10 text-slate-200 border border-white/10'
              }`}
            >
              {cat.id === 'all' ? `${cat.label} (${videos.length})` : cat.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <div className="relative flex-1 sm:min-w-[250px]">
            <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Makkah, Madinah, Imam, topic..."
              className="w-full min-h-[42px] bg-white/5 border border-white/10 rounded-2xl py-2 pl-10 pr-4 text-xs text-white placeholder-slate-400 outline-none focus:border-amber-400"
            />
          </div>

          <div className="flex items-center gap-1 bg-black/40 p-1 rounded-2xl border border-white/10 shrink-0">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`min-h-[36px] min-w-[36px] p-2 rounded-xl transition-all cursor-pointer flex items-center justify-center ${
                viewMode === 'grid' ? 'bg-amber-400 text-black font-bold' : 'text-slate-400 hover:text-white'
              }`}
              title="Grid View"
            >
              <LayoutGrid size={16} />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`min-h-[36px] min-w-[36px] p-2 rounded-xl transition-all cursor-pointer flex items-center justify-center ${
                viewMode === 'list' ? 'bg-amber-400 text-black font-bold' : 'text-slate-400 hover:text-white'
              }`}
              title="List View"
            >
              <List size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* HARAMAIN VIDEO CARDS FEED (Visible to All Users) */}
      {filteredVideos.length === 0 ? (
        <div className="p-10 rounded-3xl bg-white/[0.03] border border-white/10 text-center space-y-2">
          <p className="text-sm font-bold text-white">No matching Haramain broadcasts found</p>
          <p className="text-xs text-slate-400">
            Try clearing your filter or ask an Administrator to post a new broadcast.
          </p>
        </div>
      ) : (
        <div
          className={
            viewMode === 'grid'
              ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5'
              : 'space-y-4'
          }
        >
          {filteredVideos.map((video) => {
            const isSelected = activeVideo?.id === video.id;
            const isWatched = watchedVideoIds.includes(video.id);
            const reaction = videoReactions[video.id];
            const heartTotal = (video.hearts || video.likes || 0) + (reaction ? 1 : 0);
            const commentTotal = getVideoCommentsCount(video);

            return (
              <motion.div
                key={video.id}
                layout
                onClick={() => setActiveVideo(video)}
                className={`rounded-3xl border transition-all cursor-pointer group shadow-xl overflow-hidden flex ${
                  viewMode === 'list' ? 'flex-col lg:flex-row lg:items-center justify-between p-4 gap-4' : 'flex-col justify-between'
                } ${
                  isSelected
                    ? 'bg-gradient-to-br from-amber-950/45 via-[#081b28]/90 to-brand-depth/95 border-amber-400/60'
                    : 'bg-gradient-to-br from-brand-sidebar/85 via-[#081b28]/80 to-brand-depth/95 border-white/10 hover:border-amber-400/35'
                }`}
              >
                {/* Thumbnail */}
                <div
                  className={`relative overflow-hidden bg-black shrink-0 ${
                    viewMode === 'list'
                      ? 'w-full sm:w-48 aspect-video rounded-2xl border border-white/10'
                      : 'aspect-video w-full'
                  }`}
                >
                  {video.thumbnailUrl ? (
                    <img
                      src={video.thumbnailUrl}
                      alt={video.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Film size={28} className="text-amber-400/40" />
                    </div>
                  )}
                  <div className="absolute inset-0 bg-black/30 group-hover:bg-black/10 transition-colors flex items-center justify-center">
                    <div className="w-11 h-11 rounded-full bg-black/75 group-hover:bg-amber-400 text-white group-hover:text-black flex items-center justify-center shadow-xl transition-colors">
                      <Play size={18} className="translate-x-0.5 fill-current" />
                    </div>
                  </div>

                  {video.isLive ? (
                    <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-red-600 text-white text-[10px] font-black uppercase tracking-wider flex items-center gap-1 shadow">
                      <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                      LIVE 4K
                    </span>
                  ) : (
                    video.duration && (
                      <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded bg-black/80 text-white text-[10px] font-mono font-bold">
                        {video.duration}
                      </span>
                    )
                  )}

                  {video.featured && (
                    <span className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-full bg-amber-400 text-black text-[9px] font-black uppercase">
                      ⭐ Featured
                    </span>
                  )}

                  {isWatched && !video.isLive && (
                    <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-full bg-emerald-500 text-black text-[9px] font-black uppercase">
                      ✓ Watched
                    </span>
                  )}
                </div>

                {/* Details + Actions */}
                <div
                  className={`flex-1 flex flex-col justify-between gap-3 ${
                    viewMode === 'list' ? 'min-w-0' : 'p-4 sm:p-5'
                  }`}
                >
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap text-[10px]">
                      <span className="px-2 py-0.5 rounded-lg bg-amber-500/20 text-amber-300 font-bold uppercase tracking-wider">
                        {video.categoryLabel || HaramainVideoService.getCategoryLabel(video.category)}
                      </span>
                      {video.locationLabel && (
                        <span className="text-emerald-300 font-semibold flex items-center gap-1">
                          <MapPin size={10} /> {video.locationLabel}
                        </span>
                      )}
                      {video.speaker && (
                        <span className="text-cyan-300 font-medium flex items-center gap-1 truncate max-w-[160px]">
                          <User size={10} /> {video.speaker}
                        </span>
                      )}
                    </div>

                    <h3 className="text-sm sm:text-base font-black text-white group-hover:text-amber-300 transition-colors line-clamp-2 leading-snug">
                      {video.title}
                    </h3>

                    {video.description && (
                      <p className="text-xs text-slate-300 line-clamp-2 leading-relaxed">
                        {video.description}
                      </p>
                    )}

                    {/* Real Stats Row */}
                    <div className="flex items-center gap-3 pt-1 text-[11px] text-slate-400 tabular-nums">
                      <span className="text-rose-300 font-bold flex items-center gap-1">
                        <Heart size={11} className="fill-rose-400 text-rose-400" />
                        {heartTotal.toLocaleString()}
                      </span>
                      <span className="flex items-center gap-1">
                        <Eye size={11} /> {(video.views || 0).toLocaleString()}
                      </span>
                      <span className="text-emerald-300 font-semibold flex items-center gap-1">
                        <MessageCircle size={11} /> {commentTotal.toLocaleString()}
                      </span>
                    </div>
                  </div>

                  {/* Interactive Card Footer */}
                  <div
                    className="flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t border-white/10 relative"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <AnimatePresence>
                      {activeBurst && activeBurst.videoId === video.id && (
                        <motion.div
                          key={activeBurst.id}
                          initial={{ opacity: 1, y: 0, scale: 0.6 }}
                          animate={{ opacity: 0, y: -32, scale: 1.3 }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 1.1 }}
                          className="absolute -top-6 left-2 pointer-events-none z-30 flex items-center gap-1 bg-amber-400 text-black px-2.5 py-0.5 rounded-full text-[11px] font-black shadow-lg"
                        >
                          <span>{activeBurst.emoji}</span>
                          <span>+5</span>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    <div className="flex items-center gap-1.5 relative">
                      <button
                        type="button"
                        onClick={(e) => handleVideoReaction(video, reaction || 'heart', e)}
                        className={`min-h-[36px] px-2.5 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1 cursor-pointer transition-all ${
                          reaction
                            ? 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                            : 'bg-white/5 hover:bg-white/10 text-slate-300 border-white/10'
                        }`}
                      >
                        {reaction === 'like' ? (
                          <ThumbsUp size={13} className="text-blue-400 fill-blue-400" />
                        ) : reaction === 'sparkle' ? (
                          <Sparkles size={13} className="text-amber-400" />
                        ) : reaction === 'dua' ? (
                          <span>🤲</span>
                        ) : (
                          <Heart size={13} className={reaction ? 'fill-rose-400 text-rose-400' : ''} />
                        )}
                        <span className="tabular-nums">{heartTotal}</span>
                      </button>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setOpenReactionMenuId(openReactionMenuId === video.id ? null : video.id);
                        }}
                        className="min-h-[36px] px-1.5 text-slate-400 hover:text-white cursor-pointer"
                        title="More reactions"
                      >
                        ▾
                      </button>

                      <AnimatePresence>
                        {openReactionMenuId === video.id && (
                          <motion.div
                            initial={{ opacity: 0, scale: 0.85 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.85 }}
                            className="absolute bottom-full left-0 mb-1 z-30 p-1.5 bg-[#061828] border border-amber-400/30 rounded-2xl flex items-center gap-1 shadow-2xl"
                          >
                            {(
                              [
                                { k: 'heart', e: '❤️' },
                                { k: 'like', e: '👍' },
                                { k: 'sparkle', e: '✨' },
                                { k: 'dua', e: '🤲' },
                              ] as const
                            ).map((r) => (
                              <button
                                key={r.k}
                                type="button"
                                onClick={(ev) => handleVideoReaction(video, r.k, ev)}
                                className="p-1.5 hover:bg-white/10 rounded-xl text-base cursor-pointer"
                              >
                                {r.e}
                              </button>
                            ))}
                          </motion.div>
                        )}
                      </AnimatePresence>

                      <button
                        type="button"
                        onClick={() => {
                          setSharingVideo(video);
                          setHubShareComment('');
                          setHubPostSuccess(false);
                        }}
                        className="min-h-[36px] px-2.5 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 hover:text-white text-xs font-bold flex items-center gap-1 cursor-pointer"
                        title="Share broadcast"
                      >
                        <Share2 size={13} className="text-cyan-300" />
                      </button>
                    </div>

                    <div className="flex items-center gap-1.5">
                      {isAdmin && (
                        <>
                          <button
                            type="button"
                            onClick={() => handleAdminToggleFeatured(video)}
                            className={`p-2 rounded-xl border text-xs cursor-pointer ${
                              video.featured
                                ? 'bg-amber-400/20 border-amber-400/40 text-amber-300'
                                : 'bg-white/5 border-white/10 text-slate-400 hover:text-white'
                            }`}
                            title="Pin as Featured"
                          >
                            <Star size={13} className={video.featured ? 'fill-amber-300' : ''} />
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingVideo(video)}
                            className="p-2 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-amber-300 cursor-pointer"
                            title="Edit Card"
                          >
                            <Edit3 size={13} />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleAdminDeleteVideo(video)}
                            className="p-2 rounded-xl bg-red-500/15 hover:bg-red-500/30 border border-red-500/30 text-red-300 cursor-pointer"
                            title="Delete Card"
                          >
                            <Trash2 size={13} />
                          </button>
                        </>
                      )}
                      <button
                        type="button"
                        onClick={() => setActiveVideo(video)}
                        className="min-h-[36px] px-3 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-black font-black text-[11px] uppercase tracking-wider flex items-center gap-1 cursor-pointer"
                      >
                        <Play size={11} className="fill-black" />
                        <span>Watch</span>
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* SHARE MODAL */}
      <AnimatePresence>
        {sharingVideo && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md"
            onClick={() => setSharingVideo(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg bg-brand-sidebar border border-white/15 rounded-3xl p-6 space-y-5 shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <h3 className="text-base font-black text-white flex items-center gap-2">
                  <Share2 size={16} className="text-cyan-400" />
                  Share Haramain 4K Broadcast
                </h3>
                <button
                  type="button"
                  onClick={() => setSharingVideo(null)}
                  className="p-1.5 rounded-xl text-slate-400 hover:text-white bg-white/5 cursor-pointer"
                >
                  <X size={16} />
                </button>
              </div>

              <div className="space-y-3">
                <p className="text-xs font-bold text-amber-300">{sharingVideo.title}</p>
                <textarea
                  rows={2}
                  value={hubShareComment}
                  onChange={(e) => setHubShareComment(e.target.value)}
                  placeholder="Optional reflection or Dua for the Ummah Feed..."
                  className="w-full bg-black/40 border border-white/10 rounded-xl p-3 text-xs text-white placeholder-slate-500 outline-none focus:border-amber-400"
                />
                <button
                  type="button"
                  onClick={handlePostToUmmahHub}
                  disabled={isPostingToHub || hubPostSuccess}
                  className="w-full py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-black font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  {hubPostSuccess ? (
                    <>
                      <CheckCircle2 size={15} />
                      <span>Posted to Ummah Hub!</span>
                    </>
                  ) : isPostingToHub ? (
                    <>
                      <RefreshCw size={15} className="animate-spin" />
                      <span>Posting...</span>
                    </>
                  ) : (
                    <>
                      <Globe size={15} />
                      <span>Share to Ummah Hub (+15 Hasanat)</span>
                    </>
                  )}
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const u = shareService.getWhatsAppUrl({
                      title: sharingVideo.title,
                      text: `Watch Haramain 4K Live: ${sharingVideo.title}`,
                      url: sharingVideo.url,
                    });
                    window.open(u, '_blank');
                  }}
                  className="min-h-[48px] p-2.5 rounded-xl bg-emerald-600/20 hover:bg-emerald-600 text-emerald-300 hover:text-black border border-emerald-500/30 text-xs font-bold cursor-pointer"
                >
                  WhatsApp
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const u = shareService.getTelegramUrl({
                      title: sharingVideo.title,
                      text: `Watch Haramain 4K Live: ${sharingVideo.title}`,
                      url: sharingVideo.url,
                    });
                    window.open(u, '_blank');
                  }}
                  className="min-h-[48px] p-2.5 rounded-xl bg-sky-500/20 hover:bg-sky-500 text-sky-300 hover:text-white border border-sky-500/30 text-xs font-bold cursor-pointer"
                >
                  Telegram
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const u = shareService.getTwitterUrl({
                      title: sharingVideo.title,
                      text: `Watch Haramain 4K Live: ${sharingVideo.title}`,
                      url: sharingVideo.url,
                    });
                    window.open(u, '_blank');
                  }}
                  className="min-h-[48px] p-2.5 rounded-xl bg-black/60 hover:bg-black text-white border border-white/20 text-xs font-bold cursor-pointer"
                >
                  X / Twitter
                </button>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(sharingVideo.url);
                    showToast('Copied stream link!');
                    setSharingVideo(null);
                  }}
                  className="min-h-[48px] p-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-200 border border-white/10 text-xs font-bold cursor-pointer flex items-center justify-center gap-1"
                >
                  <Copy size={13} />
                  <span>Copy Link</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* SECURE DELETE CONFIRMATION MODAL */}
      <AnimatePresence>
        {pendingDeleteModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-md bg-brand-sidebar border border-red-500/40 rounded-2xl p-6 space-y-5 text-center shadow-2xl"
            >
              <div className="w-14 h-14 rounded-full bg-red-500/20 text-red-400 mx-auto flex items-center justify-center">
                <Trash2 size={24} />
              </div>
              <div className="space-y-2">
                <h3 className="text-lg font-black text-white">Delete Haramain 4K Card?</h3>
                <p className="text-xs text-slate-300">
                  Remove <strong className="text-white">&quot;{pendingDeleteModal.title}&quot;</strong> from Haramain 4K Live for all users?
                </p>
              </div>
              <div className="flex items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setPendingDeleteModal(null)}
                  className="px-5 py-2.5 bg-white/10 hover:bg-white/20 text-white font-bold text-xs rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={isProcessingDelete}
                  onClick={handleConfirmPermanentDelete}
                  className="px-6 py-2.5 bg-red-600 hover:bg-red-500 text-white font-black text-xs rounded-xl cursor-pointer disabled:opacity-50 flex items-center gap-2"
                >
                  {isProcessingDelete ? <RefreshCw size={13} className="animate-spin" /> : <Trash2 size={13} />}
                  <span>Confirm Delete</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* CINEMA 4K PLAYER & FULL COMMENTS MODAL (Khatam-style) */}
      <AnimatePresence>
        {activeVideo && (
          <div
            className="fixed inset-0 z-50 flex items-stretch sm:items-center justify-center p-0 sm:p-5 bg-[#090d16] sm:bg-black/90 sm:backdrop-blur-xl"
            onClick={handleCloseViewer}
          >
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 24 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
              className={`w-full h-full sm:h-auto sm:max-h-[94dvh] ${
                theaterMode ? 'sm:max-w-6xl' : 'sm:max-w-4xl'
              } bg-[#0b0f17] sm:border sm:border-white/15 rounded-none sm:rounded-3xl shadow-2xl flex flex-col overflow-hidden`}
            >
              {!isFullscreenMode && (
                <div className="flex items-center justify-between gap-2 px-3 sm:px-5 py-2.5 border-b border-white/10 bg-[#0b0f17] shrink-0">
                  <button
                    type="button"
                    onClick={handleCloseViewer}
                    className="min-h-[40px] px-2.5 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-200 flex items-center gap-1.5 text-xs font-bold cursor-pointer shrink-0"
                  >
                    <ChevronDown size={18} />
                    <span className="sm:hidden">Streams</span>
                  </button>

                  <h2 className="text-xs sm:text-sm font-black text-white truncate flex-1 text-center sm:text-left px-1">
                    {activeVideo.title}
                  </h2>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={handleToggleFullscreen}
                      className="min-h-[40px] px-3 py-1.5 bg-amber-400/15 hover:bg-amber-400/25 text-amber-300 border border-amber-400/30 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                    >
                      <Maximize2 size={14} />
                      <span className="hidden sm:inline">Fullscreen</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleCloseViewer}
                      className="min-h-[40px] min-w-[40px] p-2 bg-white/10 hover:bg-rose-500/20 text-slate-200 rounded-xl flex items-center justify-center cursor-pointer"
                    >
                      <X size={16} />
                    </button>
                  </div>
                </div>
              )}

              {/* Player Stage */}
              <div
                ref={playerStageRef}
                className={
                  isFullscreenMode
                    ? 'fixed inset-0 z-[100] bg-black flex items-center justify-center w-screen h-[100dvh]'
                    : 'relative aspect-video w-full bg-black shrink-0'
                }
              >
                {(() => {
                  const embedSrc = getPlayableEmbedUrl(activeVideo);
                  if (embedSrc) {
                    return (
                      <iframe
                        key={`${activeVideo.id}-${embedSrc}`}
                        src={embedSrc}
                        title={activeVideo.title}
                        className="w-full h-full border-0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen; web-share"
                        allowFullScreen
                      />
                    );
                  }
                  if (activeVideo.url) {
                    return (
                      <video
                        ref={htmlVideoRef}
                        key={activeVideo.id}
                        src={activeVideo.url}
                        controls
                        autoPlay
                        playsInline
                        className="w-full h-full object-contain"
                      />
                    );
                  }
                  return null;
                })()}

                {isFullscreenMode && (
                  <button
                    type="button"
                    onClick={handleToggleFullscreen}
                    className="fixed top-4 right-4 z-[110] min-h-[44px] px-3.5 py-2 rounded-full bg-black/80 text-white border border-white/25 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                  >
                    <Minimize2 size={16} />
                    <span>Exit Fullscreen</span>
                  </button>
                )}
              </div>

              {/* Scrollable Sheet Below Player */}
              <div
                ref={watchSheetRef}
                className="flex-1 overflow-y-auto overscroll-contain bg-gradient-to-b from-[#0f172a] to-[#080c14] divide-y divide-white/10"
              >
                <div className="p-4 sm:p-5 space-y-3">
                  <button
                    type="button"
                    onClick={() => setIsDescriptionExpanded((p) => !p)}
                    className="w-full text-left space-y-1.5 cursor-pointer group"
                  >
                    <h3 className="text-base sm:text-xl font-black text-white leading-snug">
                      {activeVideo.title}
                    </h3>
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-400">
                      <span className="font-bold text-amber-400">
                        {activeVideo.categoryLabel || HaramainVideoService.getCategoryLabel(activeVideo.category)}
                      </span>
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        · <Eye size={12} /> {(activeVideo.views || 0).toLocaleString()} views
                      </span>
                      <span className="inline-flex items-center gap-1 text-emerald-300 font-semibold tabular-nums">
                        · <MessageCircle size={12} /> {comments.length.toLocaleString()} comments
                      </span>
                      <span className="text-slate-300 font-semibold ml-1 group-hover:text-white">
                        {isDescriptionExpanded ? 'Show less' : '...more'}
                      </span>
                    </div>
                  </button>

                  {isDescriptionExpanded && (
                    <div className="p-3 rounded-2xl bg-white/[0.04] border border-white/10 text-xs sm:text-sm text-slate-200 leading-relaxed">
                      {activeVideo.description || 'Sacred live broadcast from the Two Holy Mosques.'}
                    </div>
                  )}

                  <div className="flex items-center justify-between gap-3 pt-1">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-10 h-10 rounded-full bg-amber-400/20 border border-amber-400/35 text-amber-300 flex items-center justify-center font-black text-sm shrink-0">
                        🕋
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-white truncate">
                          {activeVideo.speaker || 'Haramain Official Broadcast'}
                        </p>
                        <p className="text-[11px] text-slate-400 truncate">
                          {activeVideo.locationLabel || 'Makkah & Madinah'}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleClaimReward(activeVideo)}
                      className={`min-h-[40px] px-3.5 py-2 rounded-full text-xs font-black transition-all flex items-center gap-1.5 cursor-pointer shrink-0 ${
                        watchedVideoIds.includes(activeVideo.id)
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                          : 'bg-amber-400 text-black hover:bg-amber-300'
                      }`}
                    >
                      <Sparkles size={14} />
                      <span>
                        {watchedVideoIds.includes(activeVideo.id)
                          ? 'Claimed'
                          : `Claim +${isSubscribed ? '50 VIP' : '25'} ✨`}
                      </span>
                    </button>
                  </div>

                  {/* Quick Actions Row */}
                  <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
                    <button
                      type="button"
                      onClick={(e) => handleVideoReaction(activeVideo, 'heart', e)}
                      className={`min-h-[38px] px-3.5 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5 shrink-0 cursor-pointer border ${
                        videoReactions[activeVideo.id] === 'heart'
                          ? 'bg-rose-500 text-white border-rose-400'
                          : 'bg-white/10 text-white border-white/10'
                      }`}
                    >
                      <Heart size={13} className={videoReactions[activeVideo.id] === 'heart' ? 'fill-white' : 'text-rose-400'} />
                      <span>{((activeVideo.hearts || activeVideo.likes || 0) + (videoReactions[activeVideo.id] === 'heart' ? 1 : 0)).toLocaleString()}</span>
                    </button>

                    <button
                      type="button"
                      onClick={(e) => handleVideoReaction(activeVideo, 'dua', e)}
                      className={`min-h-[38px] px-3.5 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5 shrink-0 cursor-pointer border ${
                        videoReactions[activeVideo.id] === 'dua'
                          ? 'bg-emerald-500 text-black border-emerald-400'
                          : 'bg-white/10 text-white border-white/10'
                      }`}
                    >
                      <span>🤲 Dua</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => commentsSectionRef.current?.scrollIntoView({ behavior: 'smooth' })}
                      className="min-h-[38px] px-3.5 py-1.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 text-xs font-bold flex items-center gap-1.5 shrink-0 cursor-pointer tabular-nums"
                    >
                      <MessageCircle size={13} />
                      <span>Comments ({comments.length})</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setSharingVideo(activeVideo);
                        setHubShareComment('');
                        setHubPostSuccess(false);
                      }}
                      className="min-h-[38px] px-3.5 py-1.5 rounded-full bg-white/10 text-white border border-white/10 text-xs font-bold flex items-center gap-1.5 shrink-0 cursor-pointer"
                    >
                      <Share2 size={13} className="text-cyan-300" />
                      <span>Share</span>
                    </button>

                    {activeVideo.url && (
                      <a
                        href={activeVideo.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="min-h-[38px] px-3.5 py-1.5 rounded-full bg-white/10 text-white border border-white/10 text-xs font-bold flex items-center gap-1.5 shrink-0"
                      >
                        <ExternalLink size={13} className="text-red-400" />
                        <span>YouTube</span>
                      </a>
                    )}

                    {isAdmin && (
                      <>
                        <button
                          type="button"
                          onClick={() => setEditingVideo(activeVideo)}
                          className="min-h-[38px] px-3.5 py-1.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-bold flex items-center gap-1.5 shrink-0 cursor-pointer"
                        >
                          <Edit3 size={13} />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleAdminDeleteVideo(activeVideo)}
                          className="min-h-[38px] px-3.5 py-1.5 rounded-full bg-red-500/15 text-red-300 border border-red-500/25 text-xs font-bold flex items-center gap-1.5 shrink-0 cursor-pointer"
                        >
                          <Trash2 size={13} />
                          <span>Delete</span>
                        </button>
                      </>
                    )}
                  </div>
                </div>

                {/* Threaded Comments */}
                <div ref={commentsSectionRef} className="p-4 sm:p-5 space-y-4 bg-white/[0.02]">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-black uppercase tracking-wider text-white flex items-center gap-2 tabular-nums">
                      <MessageCircle size={15} className="text-emerald-400" />
                      <span>Pilgrim Duas &amp; Reflections ({comments.length})</span>
                    </h4>
                  </div>

                  <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
                    {['🤲 Ameen Ya Rabb', '🕋 Labbaik Allahumma Labbaik', '✨ MashaAllah 4K clarity', '🌿 Allahumma Barik'].map((chip) => (
                      <button
                        key={chip}
                        type="button"
                        onClick={() => handleSubmitComment(undefined, chip)}
                        className="min-h-[34px] px-3 py-1 rounded-full bg-white/5 hover:bg-emerald-500/20 border border-white/10 text-[11px] font-bold text-slate-200 hover:text-emerald-300 shrink-0 cursor-pointer"
                      >
                        {chip}
                      </button>
                    ))}
                  </div>

                  <form onSubmit={(e) => handleSubmitComment(e)} className="space-y-2">
                    {replyingToComment && (
                      <div className="flex items-center justify-between px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-[11px] text-emerald-300">
                        <span>
                          Replying to <strong>@{replyingToComment.userName}</strong>
                        </span>
                        <button
                          type="button"
                          onClick={() => setReplyingToComment(null)}
                          className="text-slate-400 hover:text-white cursor-pointer"
                        >
                          <X size={13} />
                        </button>
                      </div>
                    )}
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={commentText}
                        onChange={(e) => setCommentText(e.target.value)}
                        placeholder={
                          replyingToComment
                            ? `Reply to @${replyingToComment.userName}...`
                            : 'Write a Dua or reflection while watching the Haramain...'
                        }
                        className="flex-1 min-h-[42px] bg-white/5 border border-white/15 focus:border-emerald-400 rounded-2xl px-4 py-2 text-xs sm:text-sm text-white placeholder-slate-500 outline-none"
                      />
                      <button
                        type="submit"
                        disabled={!commentText.trim() || isSubmittingComment}
                        className="min-h-[42px] px-4 py-2 rounded-2xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 text-slate-950 font-black text-xs flex items-center gap-1.5 cursor-pointer shrink-0"
                      >
                        <Send size={14} />
                        <span>Post</span>
                      </button>
                    </div>
                  </form>

                  {comments.length === 0 ? (
                    <div className="py-6 text-center rounded-2xl bg-white/[0.02] border border-white/5 space-y-1">
                      <p className="text-xs font-bold text-slate-300">No comments yet</p>
                      <p className="text-[11px] text-slate-500">Share a Dua from your heart (+10 Hasanat).</p>
                    </div>
                  ) : (
                    <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
                      {comments
                        .filter((c) => !c.parentCommentId)
                        .map((comment) => {
                          const uid = currentUser?.uid || localStorage.getItem('guest_user_id') || '';
                          const canDelete = isAdmin || (uid && comment.userId === uid);
                          const hasLiked = (comment.likedBy || []).includes(uid);
                          const hasAmeened = (comment.ameenedBy || []).includes(uid);
                          const replies = comments.filter((r) => r.parentCommentId === comment.id);

                          return (
                            <div
                              key={comment.id}
                              className="p-3 rounded-2xl bg-white/[0.04] border border-white/10 space-y-2"
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div className="flex items-start gap-2.5 min-w-0">
                                  <div className="w-8 h-8 rounded-full bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 flex items-center justify-center font-black text-xs shrink-0 overflow-hidden">
                                    {comment.userAvatar ? (
                                      <img
                                        src={comment.userAvatar}
                                        alt={comment.userName}
                                        className="w-full h-full object-cover"
                                      />
                                    ) : (
                                      (comment.userName || 'U').charAt(0).toUpperCase()
                                    )}
                                  </div>
                                  <div className="min-w-0 space-y-1">
                                    <div className="flex items-center gap-2 flex-wrap">
                                      <span className="text-xs font-black text-white">{comment.userName}</span>
                                      {comment.userRole && (
                                        <span className="text-[9px] font-bold uppercase text-amber-300 bg-amber-500/15 px-1.5 py-0.5 rounded">
                                          {comment.userRole}
                                        </span>
                                      )}
                                    </div>
                                    <p className="text-xs sm:text-sm text-slate-200 leading-relaxed break-words">
                                      {comment.text}
                                    </p>
                                    <div className="flex items-center gap-2 pt-1 flex-wrap">
                                      <button
                                        type="button"
                                        onClick={() => handleReactComment(comment.id, 'ameen')}
                                        className={`px-2.5 py-1 rounded-lg text-[10px] font-bold cursor-pointer tabular-nums ${
                                          hasAmeened
                                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                                            : 'bg-white/5 text-slate-400 hover:text-emerald-300'
                                        }`}
                                      >
                                        🤲 Ameen {(comment.ameensCount || 0) > 0 ? `(${comment.ameensCount})` : ''}
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => handleReactComment(comment.id, 'like')}
                                        className={`px-2.5 py-1 rounded-lg text-[10px] font-bold flex items-center gap-1 cursor-pointer tabular-nums ${
                                          hasLiked
                                            ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                                            : 'bg-white/5 text-slate-400 hover:text-rose-300'
                                        }`}
                                      >
                                        <Heart size={10} className={hasLiked ? 'fill-rose-400' : ''} />
                                        <span>{comment.likesCount || 0}</span>
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => setReplyingToComment(comment)}
                                        className="px-2.5 py-1 rounded-lg text-[10px] font-bold text-slate-400 hover:text-white bg-white/5 cursor-pointer"
                                      >
                                        Reply
                                      </button>
                                    </div>
                                  </div>
                                </div>
                                {canDelete && (
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteComment(comment.id)}
                                    className="p-1.5 text-slate-500 hover:text-rose-400 cursor-pointer shrink-0"
                                  >
                                    <Trash2 size={13} />
                                  </button>
                                )}
                              </div>

                              {replies.length > 0 && (
                                <div className="ml-6 pl-3 border-l border-emerald-500/25 space-y-2">
                                  {replies.map((reply) => (
                                    <div
                                      key={reply.id}
                                      className="p-2 rounded-xl bg-black/25 border border-white/5 flex items-start justify-between gap-2"
                                    >
                                      <div className="space-y-0.5 min-w-0">
                                        <div className="flex items-center gap-1.5">
                                          <span className="text-[11px] font-black text-white">{reply.userName}</span>
                                          {reply.replyToUser && (
                                            <span className="text-[10px] text-emerald-300">@{reply.replyToUser}</span>
                                          )}
                                        </div>
                                        <p className="text-xs text-slate-300 break-words">{reply.text}</p>
                                      </div>
                                      {(isAdmin || (uid && reply.userId === uid)) && (
                                        <button
                                          type="button"
                                          onClick={() => handleDeleteComment(reply.id)}
                                          className="p-1 text-slate-500 hover:text-rose-400 cursor-pointer"
                                        >
                                          <Trash2 size={12} />
                                        </button>
                                      )}
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          );
                        })}
                    </div>
                  )}
                </div>

                {/* Up Next */}
                {videos.filter((v) => v.id !== activeVideo.id).length > 0 && (
                  <div className="p-4 sm:p-5 space-y-2.5 bg-black/25">
                    <h4 className="text-xs font-black uppercase tracking-wider text-slate-300">
                      Other Haramain 4K Streams &amp; Clips
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {videos
                        .filter((v) => v.id !== activeVideo.id)
                        .slice(0, 6)
                        .map((nextVid) => (
                          <button
                            key={nextVid.id}
                            type="button"
                            onClick={() => setActiveVideo(nextVid)}
                            className="flex items-start gap-2.5 p-2 rounded-2xl bg-white/[0.03] hover:bg-white/[0.08] border border-white/5 text-left cursor-pointer group"
                          >
                            <div className="relative w-28 aspect-video rounded-xl overflow-hidden bg-black shrink-0">
                              <img
                                src={nextVid.thumbnailUrl}
                                alt={nextVid.title}
                                className="w-full h-full object-cover"
                              />
                              {nextVid.isLive && (
                                <span className="absolute top-1 left-1 px-1.5 py-0.5 rounded bg-red-600 text-white text-[8px] font-black">
                                  LIVE
                                </span>
                              )}
                            </div>
                            <div className="min-w-0 flex-1 space-y-1">
                              <p className="text-xs font-bold text-white group-hover:text-amber-300 line-clamp-2">
                                {nextVid.title}
                              </p>
                              <p className="text-[10px] text-slate-400 truncate">
                                {nextVid.locationLabel || 'Haramain'}
                              </p>
                            </div>
                          </button>
                        ))}
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* EDIT HARAMAIN VIDEO MODAL (Admin Only) */}
      {isAdmin && (
        <EditHaramainVideoModal
          isOpen={!!editingVideo}
          video={editingVideo}
          onClose={() => setEditingVideo(null)}
          currentUser={currentUser}
          onVideoUpdated={(updated) => {
            setVideos((prev) => prev.map((v) => (v.id === updated.id ? updated : v)));
            if (activeVideo?.id === updated.id) setActiveVideo(updated);
            showToast(`Updated "${updated.title}"!`);
          }}
        />
      )}
    </div>
  );
}
