import React, { useState, useEffect, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Star,
  Play,
  Film,
  Sparkles,
  BookOpen,
  CheckCircle2,
  Calendar,
  ChevronRight,
  ChevronDown,
  Search,
  Share2,
  Flame,
  ExternalLink,
  Plus,
  Heart,
  Clock,
  User,
  Shield,
  Layers,
  Maximize2,
  Minimize2,
  Check,
  Trash2,
  Upload,
  RefreshCw,
  Copy,
  Video,
  Radio,
  Send,
  MessageCircle,
  Globe,
  List,
  LayoutGrid,
  ThumbsUp,
  Edit3,
  Eye,
  X
} from 'lucide-react';
import { 
  YoutubeBroadcastService, 
  YoutubeBroadcastVideoItem, 
  KhatamComment,
  DEFAULT_YOUTUBE_BROADCASTS 
} from '../services/youtubeBroadcastService.ts';
import { FULL_JUZ_LIST } from '../data/juzData.ts';
import { AdminConfigService } from '../services/adminConfigService.ts';
import { shareService } from '../services/shareService.ts';
import EditKhatamVideoModal from './EditKhatamVideoModal.tsx';
import quranMushafBg from '../assets/images/resource_quran_mushaf_1795771954829.jpg';

interface KhatamJourneyViewProps {
  onBack?: () => void;
  addHasanat?: (amount: number) => void;
  currentUser?: any;
  onOpenAdmin?: () => void;
}

export default function KhatamJourneyView({
  onBack,
  addHasanat,
  currentUser,
  onOpenAdmin
}: KhatamJourneyViewProps) {
  const [videos, setVideos] = useState<YoutubeBroadcastVideoItem[]>(DEFAULT_YOUTUBE_BROADCASTS);
  const [activeVideo, setActiveVideo] = useState<YoutubeBroadcastVideoItem | null>(null);
  const [activeTab, setActiveTab] = useState<'videos' | 'tracker' | 'dua'>('videos');
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  
  const [watchedVideoIds, setWatchedVideoIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('sanctuary_khatam_watched_videos');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // User Video Reactions (heart | like | sparkle | dua)
  const [videoReactions, setVideoReactions] = useState<Record<string, 'heart' | 'like' | 'sparkle' | 'dua'>>(() => {
    try {
      const saved = localStorage.getItem('sanctuary_khatam_video_reactions');
      if (saved) return JSON.parse(saved);
      const legacyLiked = localStorage.getItem('sanctuary_khatam_liked_videos');
      if (legacyLiked) {
        const ids: string[] = JSON.parse(legacyLiked);
        const mapped: Record<string, 'heart' | 'like' | 'sparkle' | 'dua'> = {};
        ids.forEach(id => { mapped[id] = 'heart'; });
        return mapped;
      }
      return {};
    } catch {
      return {};
    }
  });

  const [activeBurst, setActiveBurst] = useState<{ videoId: string; emoji: string; id: number } | null>(null);
  const [openReactionMenuId, setOpenReactionMenuId] = useState<string | null>(null);

  // Admin Video Posting State inside Khatam Journey
  const [showAdminStudio, setShowAdminStudio] = useState<boolean>(false);
  const [editingVideo, setEditingVideo] = useState<YoutubeBroadcastVideoItem | null>(null);
  const [newVideoUrl, setNewVideoUrl] = useState<string>('');
  const [newVideoTitle, setNewVideoTitle] = useState<string>('');
  const [newVideoCategory, setNewVideoCategory] = useState<'tafsir' | 'dua' | 'motivation' | 'tajweed' | 'juz_guide' | 'general'>('tafsir');
  const [newVideoSpeaker, setNewVideoSpeaker] = useState<string>('');
  const [newVideoDescription, setNewVideoDescription] = useState<string>('');
  const [newVideoDuration, setNewVideoDuration] = useState<string>('');
  const [newVideoJuz, setNewVideoJuz] = useState<string>('');
  const [newVideoFeatured, setNewVideoFeatured] = useState<boolean>(false);
  const [isAddingVideo, setIsAddingVideo] = useState<boolean>(false);

  // Hub Cross-Platform Sharing Modal State
  const [sharingVideo, setSharingVideo] = useState<YoutubeBroadcastVideoItem | null>(null);
  const [hubShareComment, setHubShareComment] = useState<string>('');
  const [isPostingToHub, setIsPostingToHub] = useState<boolean>(false);
  const [hubPostSuccess, setHubPostSuccess] = useState<boolean>(false);

  const isAdmin = AdminConfigService.isAdminUser(currentUser);

  const canEditVideo = isAdmin;

  // Juz completion state (1 to 30)
  const [completedJuz, setCompletedJuz] = useState<number[]>(() => {
    try {
      const saved = localStorage.getItem('sanctuary_khatam_completed_juz');
      return saved ? JSON.parse(saved) : [1];
    } catch {
      return [1];
    }
  });

  // Khatam Pace target (days: 30, 60, 90)
  const [khatamTargetDays, setKhatamTargetDays] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('sanctuary_khatam_target_days');
      return saved ? Number(saved) : 30;
    } catch {
      return 30;
    }
  });

  const [theaterMode, setTheaterMode] = useState<boolean>(false);
  const [isFullscreenMode, setIsFullscreenMode] = useState<boolean>(false);
  const [isDescriptionExpanded, setIsDescriptionExpanded] = useState<boolean>(false);
  const playerStageRef = useRef<HTMLDivElement | null>(null);
  const htmlVideoRef = useRef<HTMLVideoElement | null>(null);
  const watchSheetRef = useRef<HTMLDivElement | null>(null);
  const recordedViewIdsRef = useRef<Set<string>>(
    (() => {
      try {
        const raw = sessionStorage.getItem('sanctuary_viewed_khatam_videos');
        return raw ? new Set<string>(JSON.parse(raw)) : new Set<string>();
      } catch {
        return new Set<string>();
      }
    })()
  );
  const [claimToast, setClaimToast] = useState<string | null>(null);
  const [announcements, setAnnouncements] = useState<any[]>([]);
  const [khatamComments, setKhatamComments] = useState<KhatamComment[]>([]);
  const [commentText, setCommentText] = useState<string>('');
  const [replyingToComment, setReplyingToComment] = useState<KhatamComment | null>(null);
  const [isSubmittingComment, setIsSubmittingComment] = useState<boolean>(false);
  const commentsSectionRef = useRef<HTMLDivElement | null>(null);

  // Track browser fullscreen exit (Escape / phone back)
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

  // Reset description expansion, scroll sheet to top, and record deduplicated view when switching active video
  useEffect(() => {
    setIsDescriptionExpanded(false);
    setCommentText('');
    setReplyingToComment(null);
    if (watchSheetRef.current) {
      watchSheetRef.current.scrollTop = 0;
    }
    const vidId = activeVideo?.id;
    if (!vidId) {
      setKhatamComments([]);
      return;
    }
    if (!recordedViewIdsRef.current.has(vidId)) {
      recordedViewIdsRef.current.add(vidId);
      try {
        sessionStorage.setItem('sanctuary_viewed_khatam_videos', JSON.stringify(Array.from(recordedViewIdsRef.current)));
      } catch {}
      setVideos(prev => prev.map(v => (v.id === vidId ? { ...v, views: (v.views || 0) + 1 } : v)));
      setActiveVideo(prev => (prev && prev.id === vidId ? { ...prev, views: (prev.views || 0) + 1 } : prev));
      YoutubeBroadcastService.recordView(vidId);
    }

    const unsubComments = YoutubeBroadcastService.subscribeToComments(vidId, (list) => {
      setKhatamComments(list);
      setVideos(prev => prev.map(v => (v.id === vidId ? { ...v, commentsCount: list.length } : v)));
      setActiveVideo(prev => (prev && prev.id === vidId ? { ...prev, commentsCount: list.length } : prev));
    });
    return () => {
      unsubComments();
    };
  }, [activeVideo?.id]);

  const handleToggleFullscreen = async () => {
    // Direct HTML5 <video> fullscreen on iOS/mobile if playing direct stream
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
        if (el.requestFullscreen) {
          await el.requestFullscreen();
        } else if (el.webkitRequestFullscreen) {
          await el.webkitRequestFullscreen();
        }
        const orientation = (screen as any)?.orientation;
        if (orientation && typeof orientation.lock === 'function') {
          orientation.lock('landscape').catch(() => {});
        }
      } catch {
        // Sandboxed / iOS fallback keeps CSS full-bleed fullscreen mode active
      }
    }
  };

  const getPlayableEmbedUrl = (video: YoutubeBroadcastVideoItem): string => {
    const ytId = video.youtubeId || YoutubeBroadcastService.extractYouTubeId(video.url || video.embedUrl || '');
    if (ytId) {
      return `https://www.youtube-nocookie.com/embed/${ytId}?autoplay=1&rel=0&modestbranding=1&playsinline=1&fs=1&enablejsapi=1`;
    }
    return video.embedUrl || '';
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

  // Subscribe to real-time broadcast videos and announcements from Firestore
  // Never auto-select or auto-play a video until the user explicitly presses one.
  useEffect(() => {
    const unsubVideos = YoutubeBroadcastService.subscribeToVideos((list) => {
      setVideos(list);
    });
    const unsubAnnouncements = YoutubeBroadcastService.subscribeToAnnouncements((list) => {
      setAnnouncements(list);
    });
    return () => {
      unsubVideos();
      unsubAnnouncements();
    };
  }, []);

  const showToast = (msg: string) => {
    setClaimToast(msg);
    setTimeout(() => setClaimToast(null), 3500);
  };

  const getVideoCommentsCount = (video: YoutubeBroadcastVideoItem): number => {
    if (activeVideo?.id === video.id) {
      return Math.max(khatamComments.length, video.commentsCount || 0);
    }
    const localCount = YoutubeBroadcastService.getLocalComments(video.id).length;
    return Math.max(video.commentsCount || 0, localCount);
  };

  const handleSubmitVideoComment = async (e?: React.FormEvent, presetText?: string) => {
    if (e) e.preventDefault();
    if (!activeVideo) return;
    const textVal = (presetText !== undefined ? presetText : commentText).trim();
    if (!textVal || isSubmittingComment) return;
    setIsSubmittingComment(true);
    try {
      const created = await YoutubeBroadcastService.addComment(activeVideo.id, {
        text: textVal,
        user: currentUser,
        parentCommentId: replyingToComment ? (replyingToComment.parentCommentId || replyingToComment.id) : undefined,
        replyToUser: replyingToComment?.userName
      });
      if (created) {
        setKhatamComments(prev => [...prev.filter(c => c.id !== created.id), created]);
        setCommentText('');
        setReplyingToComment(null);
        if (addHasanat) addHasanat(10);
        showToast('Reflection comment posted! +10 Hasanat ✨');
      }
    } finally {
      setIsSubmittingComment(false);
    }
  };

  const handleReactVideoComment = async (commentId: string, type: 'like' | 'ameen') => {
    if (!activeVideo) return;
    const uid = currentUser?.uid || localStorage.getItem('guest_user_id') || 'guest';
    setKhatamComments(prev => prev.map(c => {
      if (c.id !== commentId) return c;
      if (type === 'ameen') {
        const list = c.ameenedBy || [];
        const has = list.includes(uid);
        return {
          ...c,
          ameenedBy: has ? list.filter(x => x !== uid) : [...list, uid],
          ameensCount: Math.max(0, (c.ameensCount || 0) + (has ? -1 : 1))
        };
      } else {
        const list = c.likedBy || [];
        const has = list.includes(uid);
        return {
          ...c,
          likedBy: has ? list.filter(x => x !== uid) : [...list, uid],
          likesCount: Math.max(0, (c.likesCount || 0) + (has ? -1 : 1))
        };
      }
    }));
    await YoutubeBroadcastService.reactToComment(activeVideo.id, commentId, type, uid);
  };

  const handleDeleteVideoComment = async (commentId: string) => {
    if (!activeVideo) return;
    const ok = await YoutubeBroadcastService.deleteComment(activeVideo.id, commentId, currentUser);
    if (ok) {
      setKhatamComments(prev => prev.filter(c => c.id !== commentId && c.parentCommentId !== commentId));
      showToast('Comment removed.');
    }
  };

  // Save completed Juz
  const toggleJuzComplete = (juzNum: number) => {
    let next: number[];
    if (completedJuz.includes(juzNum)) {
      next = completedJuz.filter(j => j !== juzNum);
    } else {
      next = [...completedJuz, juzNum];
      if (addHasanat) addHasanat(50);
      showToast(`Juz ${juzNum} marked completed! +50 Hasanat earned 🌟`);
    }
    setCompletedJuz(next);
    localStorage.setItem('sanctuary_khatam_completed_juz', JSON.stringify(next));
  };

  const handleSetTargetDays = (days: number) => {
    setKhatamTargetDays(days);
    localStorage.setItem('sanctuary_khatam_target_days', String(days));
  };

  const handleClaimVideoReward = (video: YoutubeBroadcastVideoItem) => {
    if (watchedVideoIds.includes(video.id)) {
      showToast("Reward already claimed for this video! BarakAllahu Feek.");
      return;
    }
    const next = [...watchedVideoIds, video.id];
    setWatchedVideoIds(next);
    localStorage.setItem('sanctuary_khatam_watched_videos', JSON.stringify(next));
    if (addHasanat) addHasanat(25);
    showToast(`Claimed +25 Hasanat for watching "${video.title.slice(0, 30)}..." ✨`);
  };

  const handleVideoReaction = async (
    video: YoutubeBroadcastVideoItem, 
    reactionType: 'heart' | 'like' | 'sparkle' | 'dua' = 'heart',
    e?: React.MouseEvent
  ) => {
    if (e) e.stopPropagation();

    const currentReaction = videoReactions[video.id];
    const isRemoving = currentReaction === reactionType;
    const isChanging = currentReaction && currentReaction !== reactionType;

    const nextReactions = { ...videoReactions };
    if (isRemoving) {
      delete nextReactions[video.id];
    } else {
      nextReactions[video.id] = reactionType;
    }
    setVideoReactions(nextReactions);
    localStorage.setItem('sanctuary_khatam_video_reactions', JSON.stringify(nextReactions));

    // Update local video item state for instant UI update
    setVideos(prev => prev.map(v => {
      if (v.id !== video.id) return v;
      const curLikes = v.likes || 0;
      const curHearts = v.hearts || 0;
      const curReactions = { ...(v.reactions || {}) };

      if (isRemoving) {
        return {
          ...v,
          likes: Math.max(0, curLikes - 1),
          hearts: reactionType === 'heart' ? Math.max(0, curHearts - 1) : curHearts,
          reactions: {
            ...curReactions,
            [reactionType]: Math.max(0, (curReactions[reactionType] || 1) - 1)
          }
        };
      } else {
        return {
          ...v,
          likes: curLikes + (isChanging ? 0 : 1),
          hearts: reactionType === 'heart' ? curHearts + 1 : (currentReaction === 'heart' ? Math.max(0, curHearts - 1) : curHearts),
          reactions: {
            ...curReactions,
            [reactionType]: (curReactions[reactionType] || 0) + 1,
            ...(isChanging && currentReaction ? { [currentReaction]: Math.max(0, (curReactions[currentReaction] || 1) - 1) } : {})
          }
        };
      }
    }));

    if (activeVideo && activeVideo.id === video.id) {
      setActiveVideo(prev => {
        if (!prev) return null;
        const curLikes = prev.likes || 0;
        const curHearts = prev.hearts || 0;
        const curReactions = { ...(prev.reactions || {}) };
        if (isRemoving) {
          return {
            ...prev,
            likes: Math.max(0, curLikes - 1),
            hearts: reactionType === 'heart' ? Math.max(0, curHearts - 1) : curHearts,
            reactions: {
              ...curReactions,
              [reactionType]: Math.max(0, (curReactions[reactionType] || 1) - 1)
            }
          };
        } else {
          return {
            ...prev,
            likes: curLikes + (isChanging ? 0 : 1),
            hearts: reactionType === 'heart' ? curHearts + 1 : (currentReaction === 'heart' ? Math.max(0, curHearts - 1) : curHearts),
            reactions: {
              ...curReactions,
              [reactionType]: (curReactions[reactionType] || 0) + 1
            }
          };
        }
      });
    }

    setOpenReactionMenuId(null);

    // Call service to sync to Firestore
    await YoutubeBroadcastService.reactToVideo(video.id, reactionType, !isRemoving);

    if (!isRemoving) {
      const emojiMap = { heart: '❤️', like: '👍', sparkle: '✨', dua: '🤲' };
      setActiveBurst({ videoId: video.id, emoji: emojiMap[reactionType], id: Date.now() });
      if (addHasanat) addHasanat(5);
      showToast(`${emojiMap[reactionType]} Reacted to video reflection! +5 Hasanat ✨`);
    } else {
      showToast("Reaction removed.");
    }
  };

  const handleToggleLike = async (video: YoutubeBroadcastVideoItem) => {
    return handleVideoReaction(video, 'heart');
  };

  // Admin YouTube Video Broadcast Action
  const handleAdminPublishVideo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin) {
      showToast("Only Sanctuary administrators can publish shared Khatam videos.");
      return;
    }
    if (!newVideoUrl.trim()) {
      showToast("Please enter a valid YouTube video link.");
      return;
    }

    setIsAddingVideo(true);
    const categoryLabel = YoutubeBroadcastService.getCategoryLabel(newVideoCategory);
    let titleToUse = newVideoTitle.trim();
    if (!titleToUse) {
      titleToUse = `${categoryLabel} - Video #${videos.length + 1}`;
    }

    const res = await YoutubeBroadcastService.postKhatamAnnouncement({
      url: newVideoUrl.trim(),
      title: titleToUse,
      category: newVideoCategory,
      speaker: newVideoSpeaker.trim() || 'Sanctuary Scholar',
      description: newVideoDescription.trim() || 'Sacred guidance and reflections for travelers on the Khatam Journey.'
    }, currentUser || 'Admin Overseer');

    setIsAddingVideo(false);

    if (res.success && res.video) {
      setNewVideoUrl('');
      setNewVideoTitle('');
      setNewVideoSpeaker('');
      setNewVideoDescription('');
      setNewVideoDuration('');
      setNewVideoJuz('');
      setNewVideoFeatured(false);
      showToast(`Broadcasted & created announcement for "${titleToUse}" in Firestore! Tap to watch anytime.`);
    } else {
      showToast(res.error || "Failed to broadcast video.");
    }
  };

  // Secure Admin Deletion Modal State
  const [pendingDeleteModal, setPendingDeleteModal] = useState<{
    id: string;
    title: string;
    video: YoutubeBroadcastVideoItem;
  } | null>(null);
  const [isProcessingDelete, setIsProcessingDelete] = useState<boolean>(false);

  const handleAdminDeleteVideo = (video: YoutubeBroadcastVideoItem) => {
    if (!isAdmin) {
      showToast("Only Sanctuary administrators can delete shared Khatam videos.");
      return;
    }
    setPendingDeleteModal({
      id: video.id,
      title: video.title,
      video
    });
  };

  const handleConfirmPermanentDelete = async () => {
    if (!pendingDeleteModal || !isAdmin) return;
    setIsProcessingDelete(true);
    const { video } = pendingDeleteModal;
    try {
      const success = await YoutubeBroadcastService.deleteBroadcastVideo(video.id, currentUser);
      if (success) {
        showToast(`🗑️ Video "${video.title}" removed from broadcast.`);
        if (activeVideo?.id === video.id) {
          setActiveVideo(null);
        }
      } else {
        showToast("Only Sanctuary administrators can delete shared Khatam videos.");
      }
    } catch (err) {
      console.error("Error deleting video:", err);
      showToast("Failed to delete video.");
    } finally {
      setIsProcessingDelete(false);
      setPendingDeleteModal(null);
    }
  };

  const handleAdminToggleFeatured = async (video: YoutubeBroadcastVideoItem) => {
    if (!isAdmin) {
      showToast("Only Sanctuary administrators can feature Khatam videos.");
      return;
    }
    await YoutubeBroadcastService.toggleFeatured(video.id, !!video.featured, currentUser);
    showToast(`${video.featured ? 'Removed from' : 'Pinned as'} Featured Hero Video!`);
  };

  // Cross-Platform Share Trigger
  const handleOpenShare = (video: YoutubeBroadcastVideoItem) => {
    setSharingVideo(video);
    setHubShareComment('');
    setHubPostSuccess(false);
  };

  const handleUniversalShareModal = (video: YoutubeBroadcastVideoItem) => {
    YoutubeBroadcastService.shareBroadcastVideo(video);
  };

  const handlePostToUmmahHub = async () => {
    if (!sharingVideo) return;
    setIsPostingToHub(true);
    const res = await YoutubeBroadcastService.shareToUmmahHub(sharingVideo, currentUser, hubShareComment);
    setIsPostingToHub(false);
    if (res.success) {
      setHubPostSuccess(true);
      if (addHasanat) addHasanat(15);
      showToast(`Shared to Ummah Hub! +15 Hasanat ✨`);
      setTimeout(() => {
        setSharingVideo(null);
        setHubPostSuccess(false);
      }, 1500);
    } else {
      showToast(res.error || "Could not share to Ummah Hub.");
    }
  };

  // Filtered videos list
  const filteredVideos = useMemo(() => {
    return videos.filter(v => {
      const matchCat = selectedCategory === 'all' || v.category === selectedCategory;
      const q = searchQuery.toLowerCase().trim();
      const matchQuery = !q || 
        v.title.toLowerCase().includes(q) || 
        (v.speaker && v.speaker.toLowerCase().includes(q)) || 
        (v.description && v.description.toLowerCase().includes(q)) ||
        (v.tags && v.tags.some(t => t.toLowerCase().includes(q)));
      return matchCat && matchQuery;
    });
  }, [videos, selectedCategory, searchQuery]);

  const progressPercent = Math.round((completedJuz.length / 30) * 100);
  const pagesPerDay = Math.ceil(604 / khatamTargetDays);
  const pagesPerPrayer = Math.ceil(pagesPerDay / 5);

  return (
    <div className="min-h-screen pb-28 text-white">
      {/* Toast Notification */}
      <AnimatePresence>
        {claimToast && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-20 right-6 z-50 bg-emerald-500 text-black font-black text-xs px-5 py-3.5 rounded-2xl shadow-2xl flex items-center gap-2.5 border border-emerald-300"
          >
            <CheckCircle2 size={16} />
            <span>{claimToast}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="max-w-7xl mx-auto px-0 sm:px-4 lg:px-6 pt-1 sm:pt-3 space-y-4 sm:space-y-5">

        {/* Compact Top Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-1">
          <div className="flex items-baseline gap-2.5 min-w-0">
            <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight">
              Khatam Journey
            </h1>
            <span className="text-xs sm:text-sm font-semibold text-emerald-400 tabular-nums">
              · {completedJuz.length}/30 Juz
            </span>
          </div>

          {onOpenAdmin && (
            <button
              type="button"
              onClick={onOpenAdmin}
              className="min-h-[40px] px-3.5 py-2 bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <Shield size={14} />
              <span>Admin Console</span>
            </button>
          )}
        </div>

        {/* Tab Navigation Controls */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-4">
          <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
            {[
              { id: 'videos', label: `Videos (${videos.length})`, fullLabel: `YouTube Video List (${videos.length})`, icon: Video },
              { id: 'tracker', label: '30-Day Tracker', fullLabel: '30-Day Juz Tracker', icon: Calendar },
              { id: 'dua', label: 'Dua Al-Khatam', fullLabel: 'Dua Al-Khatam', icon: Sparkles }
            ].map(tab => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`min-h-[44px] px-4 sm:px-5 py-2.5 rounded-2xl text-xs sm:text-sm font-black uppercase tracking-wider transition-all flex items-center gap-2 shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-amber-400 text-black shadow-lg shadow-amber-400/20'
                      : 'bg-white/5 hover:bg-white/10 text-slate-200 border border-white/10'
                  }`}
                >
                  <Icon size={16} />
                  <span className="sm:hidden">{tab.label}</span>
                  <span className="hidden sm:inline">{tab.fullLabel}</span>
                </button>
              );
            })}
          </div>

          {activeTab === 'videos' && (
            <div className="flex items-center gap-1.5 bg-black/40 p-1 rounded-2xl border border-white/10 shrink-0 self-end sm:self-auto">
              <button
                onClick={() => setViewMode('list')}
                className={`min-h-[40px] min-w-[40px] p-2.5 rounded-xl transition-all cursor-pointer flex items-center justify-center ${
                  viewMode === 'list' ? 'bg-amber-400 text-black shadow-md font-bold' : 'text-slate-400 hover:text-white'
                }`}
                title="List View"
              >
                <List size={18} />
              </button>
              <button
                onClick={() => setViewMode('grid')}
                className={`min-h-[40px] min-w-[40px] p-2.5 rounded-xl transition-all cursor-pointer flex items-center justify-center ${
                  viewMode === 'grid' ? 'bg-amber-400 text-black shadow-md font-bold' : 'text-slate-400 hover:text-white'
                }`}
                title="Grid View"
              >
                <LayoutGrid size={18} />
              </button>
            </div>
          )}
        </div>

        {/* TAB 1: YOUTUBE BROADCAST VIDEO SANCTUARY & LIST VIEW */}
        {activeTab === 'videos' && (
          <div className="space-y-8">
            {/* ADMIN STUDIO: Direct YouTube Broadcast Posting Panel */}
            {isAdmin && (
              <div className="p-5 sm:p-6 rounded-3xl bg-gradient-to-br from-red-950/40 via-[#081b28]/85 to-brand-depth/95 border border-red-500/25 shadow-xl space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <Video size={20} className="text-red-400 shrink-0" />
                    <div>
                      <p className="text-xs font-bold text-red-300">
                        Admin YouTube Broadcast Service · Live Broadcaster
                      </p>
                      <h2 className="text-lg font-black text-white">
                        Post YouTube Video URLs to Khatam Journey
                      </h2>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setShowAdminStudio(!showAdminStudio)}
                      className="px-4 py-2 bg-red-600 text-white hover:bg-red-500 font-black text-xs rounded-xl transition-all flex items-center gap-1.5 shadow-lg shadow-red-600/20 cursor-pointer"
                    >
                      <Plus size={14} />
                      <span>{showAdminStudio ? 'Close Studio' : '+ Post YouTube URL'}</span>
                    </button>
                    {onOpenAdmin && (
                      <button
                        onClick={onOpenAdmin}
                        className="px-3.5 py-2 bg-white/5 hover:bg-white/10 text-slate-300 rounded-xl text-xs font-bold border border-white/10 transition-all flex items-center gap-1.5 cursor-pointer"
                      >
                        <ExternalLink size={13} />
                        <span>Full Admin</span>
                      </button>
                    )}
                  </div>
                </div>

                <AnimatePresence>
                  {showAdminStudio && (
                    <motion.form
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      onSubmit={handleAdminPublishVideo}
                      className="space-y-4 pt-4 border-t border-white/10"
                    >
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1">
                            <span>YouTube Video URL / Link *</span>
                            <span className="text-slate-500 font-normal">(watch?v=, youtu.be, /shorts/)</span>
                          </label>
                          <input
                            type="url"
                            required
                            placeholder="https://www.youtube.com/watch?v=... or https://youtu.be/..."
                            value={newVideoUrl}
                            onChange={(e) => {
                              const val = e.target.value;
                              setNewVideoUrl(val);
                              if (!newVideoTitle && (val.includes('youtube.com') || val.includes('youtu.be'))) {
                                const parsed = YoutubeBroadcastService.parseVideoUrl(val);
                                if (parsed.isValid) {
                                  setNewVideoTitle(`Khatam Reflection #${videos.length + 1}`);
                                }
                              }
                            }}
                            className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-red-400 font-mono"
                          />

                          {/* Live Video Preview Pill */}
                          {newVideoUrl && YoutubeBroadcastService.parseVideoUrl(newVideoUrl).thumbnailUrl && (
                            <div className="p-2.5 rounded-xl bg-white/5 border border-white/10 flex items-center gap-2 text-[11px]">
                              <img
                                src={YoutubeBroadcastService.parseVideoUrl(newVideoUrl).thumbnailUrl}
                                alt="Thumb"
                                className="w-10 h-6 object-cover rounded"
                                onError={(e) => { (e.target as HTMLElement).style.display = 'none'; }}
                              />
                              <span className="text-emerald-400 font-bold">YouTube URL Parsed Ready to Broadcast</span>
                            </div>
                          )}
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-[10px] font-bold text-slate-300 uppercase tracking-wider">
                            Video Title (Optional)
                          </label>
                          <input
                            type="text"
                            placeholder="e.g. Completing Surah Al-Baqarah & Spiritual Milestones"
                            value={newVideoTitle}
                            onChange={(e) => setNewVideoTitle(e.target.value)}
                            className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-red-400"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-[10px] font-bold text-slate-300 uppercase tracking-wider">
                            Category / Journey Stage
                          </label>
                          <select
                            value={newVideoCategory}
                            onChange={(e: any) => setNewVideoCategory(e.target.value)}
                            className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-red-400 cursor-pointer"
                          >
                            <option value="tafsir" className="bg-slate-900 text-white">Tafsir & Reflections</option>
                            <option value="dua" className="bg-slate-900 text-white">Khatam Duas & Supplications</option>
                            <option value="motivation" className="bg-slate-900 text-white">Daily Khatam Motivation</option>
                            <option value="juz_guide" className="bg-slate-900 text-white">Schedules & Guides</option>
                            <option value="tajweed" className="bg-slate-900 text-white">Tajweed & Recitation Mastery</option>
                            <option value="general" className="bg-slate-900 text-white">General Sacred Ilm</option>
                          </select>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div className="space-y-1.5">
                            <label className="text-[10px] font-bold text-slate-300 uppercase tracking-wider">
                              Speaker / Scholar
                            </label>
                            <input
                              type="text"
                              placeholder="e.g. Sheikh Omar Suleiman"
                              value={newVideoSpeaker}
                              onChange={(e) => setNewVideoSpeaker(e.target.value)}
                              className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-red-400"
                            />
                          </div>

                          <div className="space-y-1.5">
                            <label className="text-[10px] font-bold text-slate-300 uppercase tracking-wider">
                              Duration (MM:SS)
                            </label>
                            <input
                              type="text"
                              placeholder="12:45"
                              value={newVideoDuration}
                              onChange={(e) => setNewVideoDuration(e.target.value)}
                              className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-red-400"
                            />
                          </div>
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-[10px] font-bold text-slate-300 uppercase tracking-wider">
                          Description & Key Insights (Optional)
                        </label>
                        <textarea
                          rows={2}
                          placeholder="Provide context or key benefits of this video reflection for travelers on the Khatam Journey..."
                          value={newVideoDescription}
                          onChange={(e) => setNewVideoDescription(e.target.value)}
                          className="w-full bg-black/40 border border-white/10 rounded-xl p-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-red-400"
                        />
                      </div>

                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={newVideoFeatured}
                            onChange={(e) => setNewVideoFeatured(e.target.checked)}
                            className="w-4 h-4 rounded text-red-500 focus:ring-red-400 bg-black/40 border-white/20"
                          />
                          <span className="text-xs text-slate-300 font-bold">
                            Pin as Featured Hero Video at top
                          </span>
                        </label>

                        <button
                          type="submit"
                          disabled={isAddingVideo}
                          className="px-6 py-2.5 bg-gradient-to-r from-red-500 to-amber-500 hover:from-red-400 hover:to-amber-400 text-white font-black text-xs rounded-xl transition-all shadow-xl shadow-red-500/20 flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
                        >
                          {isAddingVideo ? (
                            <>
                              <RefreshCw size={14} className="animate-spin" />
                              <span>Broadcasting to Firestore...</span>
                            </>
                          ) : (
                            <>
                              <Upload size={14} />
                              <span>Broadcast to All Users Now</span>
                            </>
                          )}
                        </button>
                      </div>
                    </motion.form>
                  )}
                </AnimatePresence>
              </div>
            )}

            {/* LIVE ANNOUNCEMENTS FROM FIRESTORE */}
            {announcements && announcements.length > 0 && (
              <div className="p-5 sm:p-6 rounded-3xl bg-gradient-to-br from-amber-950/40 via-[#081b28]/85 to-brand-depth/95 border border-amber-500/25 shadow-xl space-y-4">
                <div className="flex items-center gap-2.5">
                  <Radio size={16} className="text-amber-300 shrink-0" />
                  <div>
                    <span className="text-xs font-black text-white">
                      Official Khatam Announcements · {announcements.length} active
                    </span>
                    <p className="text-xs text-slate-400">
                      Official video broadcasts published for the community
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 pt-1">
                  {announcements.slice(0, 3).map((ann: any) => {
                    const hasMedia = ann.mediaUrl || ann.youtubeUrl || ann.thumbnailUrl;
                    return (
                      <div
                        key={ann.id}
                        onClick={() => {
                          const matchingVideo = videos.find(v => v.url === ann.mediaUrl || v.url === ann.youtubeUrl || v.id === ann.id);
                          if (matchingVideo) {
                            setActiveVideo(matchingVideo);
                          } else if (ann.mediaUrl || ann.youtubeUrl) {
                            const parsed = YoutubeBroadcastService.parseVideoUrl(ann.mediaUrl || ann.youtubeUrl);
                            setActiveVideo({
                              id: ann.id,
                              title: ann.title?.replace('🎬 ', '') || 'Khatam Broadcast',
                              url: ann.mediaUrl || ann.youtubeUrl,
                              embedUrl: ann.embedUrl || parsed.embedUrl,
                              thumbnailUrl: ann.thumbnailUrl || parsed.thumbnailUrl,
                              category: ann.category || 'general',
                              speaker: ann.speaker || ann.sender || 'Sanctuary Scholar',
                              description: ann.message || ann.description,
                              createdAt: typeof ann.createdAt === 'string' ? ann.createdAt : new Date().toISOString()
                            });
                          }
                          showToast(`Loaded broadcast: ${ann.title}`);
                        }}
                        className="p-3 rounded-2xl bg-black/25 hover:bg-black/40 border border-white/10 hover:border-amber-400/30 transition-all cursor-pointer group flex items-start gap-3"
                      >
                        {hasMedia && (() => {
                          const thumbSrc = ann.thumbnailUrl || (ann.mediaUrl || ann.youtubeUrl ? YoutubeBroadcastService.parseVideoUrl(ann.mediaUrl || ann.youtubeUrl || '').thumbnailUrl : undefined);
                          return (
                            <div className="w-16 h-11 rounded-lg bg-slate-900 overflow-hidden shrink-0 relative">
                              {thumbSrc && (
                                <img
                                  src={thumbSrc}
                                  alt="Thumb"
                                  className="w-full h-full object-cover"
                                  onError={(e) => { (e.target as HTMLElement).style.display = 'none'; }}
                                />
                              )}
                              <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                                <Play size={12} className="text-white fill-white" />
                              </div>
                            </div>
                          );
                        })()}
                        <div className="min-w-0 flex-1">
                          <span className="text-[11px] font-bold text-amber-400 block">
                            {ann.sender || 'Admin Broadcast'}
                          </span>
                          <h4 className="text-xs font-bold text-white group-hover:text-amber-300 transition-colors line-clamp-1">
                            {ann.title}
                          </h4>
                          {(ann.message || ann.description) && (
                            <p className="text-[11px] text-slate-400 line-clamp-1 mt-0.5">
                              {ann.message || ann.description}
                            </p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Active Video Viewer Opens Only in Dedicated Cinema Modal When Pressed */}

            {/* Video Filters & Search */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 sm:gap-4">
              {/* Category Filter Chips */}
              <div className="flex items-center gap-2 overflow-x-auto pb-1 max-w-full sm:max-w-2xl no-scrollbar">
                {[
                  { id: 'all', label: `All Videos (${videos.length})` },
                  { id: 'tafsir', label: 'Tafsir & Reflections' },
                  { id: 'dua', label: 'Khatam Duas' },
                  { id: 'juz_guide', label: 'Schedules & Guides' },
                  { id: 'motivation', label: 'Daily Motivation' },
                  { id: 'tajweed', label: 'Tajweed Masterclass' }
                ].map(cat => (
                  <button
                    key={cat.id}
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`min-h-[40px] px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all shrink-0 cursor-pointer ${
                      selectedCategory === cat.id
                        ? 'bg-amber-400 text-black shadow-md shadow-amber-400/20'
                        : 'bg-white/5 hover:bg-white/10 text-slate-200 border border-white/10'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>

              {/* Search Bar */}
              <div className="relative w-full sm:w-auto sm:min-w-[260px]">
                <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search broadcasts, scholars, topics..."
                  className="w-full min-h-[44px] bg-white/5 border border-white/10 rounded-2xl py-2.5 pl-10 pr-4 text-sm text-white placeholder-slate-400 outline-none focus:border-amber-400 transition-all"
                />
              </div>
            </div>

            {/* LIST VIEW (Primary) */}
            {viewMode === 'list' ? (
              <div className="space-y-4">
                {filteredVideos.map((video) => {
                  const isSelected = activeVideo?.id === video.id;
                  const isWatched = watchedVideoIds.includes(video.id);

                  return (
                    <motion.div
                      key={video.id}
                      layout
                      onClick={() => setActiveVideo(video)}
                      className={`p-4 sm:p-5 rounded-3xl border transition-all cursor-pointer group flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4 shadow-xl ${
                        isSelected
                          ? 'bg-gradient-to-br from-amber-950/50 via-[#081b28]/85 to-brand-depth/95 border-amber-400/50'
                          : 'bg-gradient-to-br from-brand-sidebar/80 via-[#081b28]/75 to-brand-depth/90 border-white/10 hover:border-amber-400/30'
                      }`}
                    >
                      {/* Left: Thumbnail & Badges */}
                      <div className="flex flex-col sm:flex-row sm:items-center gap-3.5 sm:gap-4 w-full lg:w-auto flex-1 min-w-0">
                        <div className="relative w-full sm:w-40 md:w-44 aspect-video rounded-2xl overflow-hidden bg-gradient-to-br from-emerald-950 via-slate-900 to-amber-950/60 shrink-0 border border-white/10 flex items-center justify-center">
                          {video.thumbnailUrl ? (
                            <img
                              src={video.thumbnailUrl}
                              alt={video.title}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                              onError={(e) => { (e.target as HTMLElement).style.display = 'none'; }}
                            />
                          ) : (
                            <Film size={28} className="text-amber-400/40" />
                          )}
                          <div className="absolute inset-0 bg-black/30 group-hover:bg-black/10 flex items-center justify-center transition-colors">
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center shadow-lg ${
                              isSelected ? 'bg-amber-400 text-black' : 'bg-black/70 text-white'
                            }`}>
                              <Play size={16} className="translate-x-0.5" />
                            </div>
                          </div>

                          {video.duration && (
                            <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded bg-black/80 text-[11px] font-mono text-white">
                              {video.duration}
                            </span>
                          )}

                          {isWatched && (
                            <span className="absolute top-2 left-2 px-2 py-0.5 rounded bg-emerald-500 text-black text-[10px] font-black uppercase">
                              ✓ Watched
                            </span>
                          )}
                        </div>

                        {/* Title, Speaker & Details */}
                        <div className="space-y-1.5 min-w-0 flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="px-2.5 py-0.5 rounded-lg bg-amber-500/20 text-amber-300 text-[11px] font-bold uppercase tracking-wider">
                              {video.categoryLabel || video.category}
                            </span>
                            {video.speaker && (
                              <span className="text-xs text-cyan-300 font-medium flex items-center gap-1">
                                <User size={12} /> {video.speaker}
                              </span>
                            )}
                            <span className="text-xs text-rose-300/90 font-bold flex items-center gap-1 tabular-nums">
                              <Heart size={12} className="fill-rose-400 text-rose-400" />
                              {((video.hearts || video.likes || 0) + (videoReactions[video.id] ? 1 : 0)).toLocaleString()}
                            </span>
                            <span className="text-xs text-slate-400 font-semibold flex items-center gap-1 tabular-nums" title="Total views">
                              <Eye size={12} className="text-slate-400" />
                              {(video.views || 0).toLocaleString()}
                            </span>
                            <span className="text-xs text-emerald-300/90 font-semibold flex items-center gap-1 tabular-nums" title="Total comments">
                              <MessageCircle size={12} className="text-emerald-400" />
                              {getVideoCommentsCount(video).toLocaleString()}
                            </span>
                            {video.featured && (
                              <span className="text-xs text-amber-400 font-black flex items-center gap-1">
                                <Star size={11} className="fill-amber-400" /> Featured
                              </span>
                            )}
                          </div>

                          <h3 className="text-base sm:text-lg font-bold text-white group-hover:text-amber-300 transition-colors line-clamp-2 leading-snug">
                            {video.title}
                          </h3>

                          {video.description && (
                            <p className="text-xs sm:text-sm text-slate-300 line-clamp-2 leading-relaxed">
                              {video.description}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Right: Actions Toolbar & Share Buttons */}
                      <div className="flex flex-wrap items-center justify-between lg:justify-end gap-2.5 w-full lg:w-auto pt-3 lg:pt-0 border-t lg:border-t-0 border-white/10 relative" onClick={(e) => e.stopPropagation()}>
                        {/* Reaction Burst Animation Overlay */}
                        <AnimatePresence>
                          {activeBurst && activeBurst.videoId === video.id && (
                            <motion.div
                              key={activeBurst.id}
                              initial={{ opacity: 1, y: 0, scale: 0.6 }}
                              animate={{ opacity: 0, y: -36, scale: 1.4 }}
                              exit={{ opacity: 0 }}
                              transition={{ duration: 1.2, ease: "easeOut" }}
                              className="absolute -top-6 left-2 pointer-events-none z-30 flex items-center gap-1 bg-amber-500/90 text-black px-2.5 py-1 rounded-full text-xs font-black shadow-lg"
                            >
                              <span>{activeBurst.emoji}</span>
                              <span>+5 Hasanat</span>
                            </motion.div>
                          )}
                        </AnimatePresence>

                        <div className="flex items-center flex-wrap gap-2 text-xs">
                          {/* Rich Reaction Cluster with Quick Heart & Reaction Picker */}
                          <div className="relative flex items-center">
                            <button
                              onClick={(e) => handleVideoReaction(video, videoReactions[video.id] || 'heart', e)}
                              className={`min-h-[42px] px-3 py-2 rounded-xl border transition-all cursor-pointer flex items-center gap-1.5 text-xs font-bold ${
                                videoReactions[video.id]
                                  ? videoReactions[video.id] === 'heart'
                                    ? 'bg-rose-500/20 text-rose-300 border-rose-500/40 shadow-sm shadow-rose-500/20'
                                    : videoReactions[video.id] === 'like'
                                    ? 'bg-blue-500/20 text-blue-300 border-blue-500/40 shadow-sm shadow-blue-500/20'
                                    : videoReactions[video.id] === 'sparkle'
                                    ? 'bg-amber-500/20 text-amber-300 border-amber-500/40 shadow-sm shadow-amber-500/20'
                                    : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40 shadow-sm shadow-emerald-500/20'
                                  : 'bg-white/5 hover:bg-white/10 text-slate-300 border-white/10'
                              }`}
                              title="React to reflection (Heart / Like / Noor / Dua)"
                            >
                              {videoReactions[video.id] === 'heart' && <Heart size={14} className="fill-rose-400 text-rose-400" />}
                              {videoReactions[video.id] === 'like' && <ThumbsUp size={14} className="fill-blue-400 text-blue-400" />}
                              {videoReactions[video.id] === 'sparkle' && <Sparkles size={14} className="text-amber-400" />}
                              {videoReactions[video.id] === 'dua' && <span className="text-sm">🤲</span>}
                              {!videoReactions[video.id] && <Heart size={14} className="text-slate-300 group-hover:text-rose-400" />}
                              
                              <span>
                                {(video.hearts || video.likes || 0) + (videoReactions[video.id] ? 1 : 0)}
                              </span>
                            </button>

                            {/* Mini Reaction Selector Popover Toggle */}
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setOpenReactionMenuId(openReactionMenuId === video.id ? null : video.id);
                              }}
                              className="min-h-[42px] px-2 py-2 text-slate-400 hover:text-slate-200 text-xs cursor-pointer"
                              title="Choose reaction emoji"
                            >
                              ▾
                            </button>

                            {/* Floating Reaction Selector Menu */}
                            <AnimatePresence>
                              {openReactionMenuId === video.id && (
                                <motion.div
                                  initial={{ opacity: 0, scale: 0.85, y: 4 }}
                                  animate={{ opacity: 1, scale: 1, y: 0 }}
                                  exit={{ opacity: 0, scale: 0.85, y: 4 }}
                                  className="absolute bottom-full left-0 mb-1 z-30 p-1.5 bg-[#061828] border border-amber-400/30 rounded-2xl flex items-center gap-1 shadow-2xl backdrop-blur-xl"
                                >
                                  <button
                                    onClick={(e) => handleVideoReaction(video, 'heart', e)}
                                    className="p-2 hover:bg-rose-500/20 rounded-xl text-lg transition-transform hover:scale-125 cursor-pointer"
                                    title="Heart (Love/Hubb)"
                                  >
                                    ❤️
                                  </button>
                                  <button
                                    onClick={(e) => handleVideoReaction(video, 'like', e)}
                                    className="p-2 hover:bg-blue-500/20 rounded-xl text-lg transition-transform hover:scale-125 cursor-pointer"
                                    title="Like (Beneficial)"
                                  >
                                    👍
                                  </button>
                                  <button
                                    onClick={(e) => handleVideoReaction(video, 'sparkle', e)}
                                    className="p-2 hover:bg-amber-500/20 rounded-xl text-lg transition-transform hover:scale-125 cursor-pointer"
                                    title="Barakah & Noor"
                                  >
                                    ✨
                                  </button>
                                  <button
                                    onClick={(e) => handleVideoReaction(video, 'dua', e)}
                                    className="p-2 hover:bg-emerald-500/20 rounded-xl text-lg transition-transform hover:scale-125 cursor-pointer"
                                    title="Ameen / Dua"
                                  >
                                    🤲
                                  </button>
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </div>

                          <button
                            onClick={() => handleOpenShare(video)}
                            className="min-h-[42px] px-3 py-2 rounded-xl bg-white/5 hover:bg-cyan-500/20 text-slate-200 hover:text-cyan-300 border border-white/10 transition-all cursor-pointer flex items-center gap-1.5 text-xs font-semibold"
                            title="Share to Ummah Hub & Social"
                          >
                            <Share2 size={14} />
                            <span>Share</span>
                          </button>

                          {canEditVideo && (
                            <>
                              <button
                                onClick={() => setEditingVideo(video)}
                                className="min-h-[42px] px-3 py-2 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border border-amber-500/30 transition-all cursor-pointer flex items-center gap-1.5 text-xs font-bold"
                                title="Edit video details, links and description"
                              >
                                <Edit3 size={13} />
                                <span>Edit</span>
                              </button>
                              <button
                                onClick={() => handleAdminToggleFeatured(video)}
                                className={`min-h-[42px] min-w-[42px] p-2 rounded-xl border transition-all cursor-pointer flex items-center justify-center ${
                                  video.featured ? 'bg-amber-400 text-black border-amber-400' : 'bg-white/5 text-slate-300 border-white/10'
                                }`}
                                title="Toggle Featured"
                              >
                                <Star size={14} className={video.featured ? 'fill-black' : ''} />
                              </button>
                              <button
                                onClick={() => handleAdminDeleteVideo(video)}
                                className="min-h-[42px] min-w-[42px] p-2 rounded-xl bg-red-500/10 hover:bg-red-500 text-red-300 hover:text-white border border-red-500/20 transition-all cursor-pointer flex items-center justify-center"
                                title="Delete broadcast"
                              >
                                <Trash2 size={14} />
                              </button>
                            </>
                          )}
                        </div>

                        <button
                          onClick={() => setActiveVideo(video)}
                          className="min-h-[44px] px-5 py-2.5 bg-amber-400 hover:bg-amber-300 text-black font-black text-xs sm:text-sm rounded-xl transition-all flex items-center justify-center gap-1 cursor-pointer shadow-md"
                        >
                          <span>Play</span>
                          <ChevronRight size={15} />
                        </button>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            ) : (
              /* GRID VIEW */
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredVideos.map((video) => {
                  const isSelected = activeVideo?.id === video.id;
                  const isWatched = watchedVideoIds.includes(video.id);

                  return (
                    <motion.div
                      key={video.id}
                      whileHover={{ y: -2 }}
                      onClick={() => setActiveVideo(video)}
                      className={`p-4 sm:p-5 rounded-3xl border transition-all cursor-pointer group flex flex-col justify-between relative shadow-xl ${
                        isSelected
                          ? 'bg-gradient-to-br from-amber-950/50 via-[#081b28]/85 to-brand-depth/95 border-amber-400'
                          : 'bg-gradient-to-br from-brand-sidebar/80 via-[#081b28]/75 to-brand-depth/90 border-white/10 hover:border-amber-400/35'
                      }`}
                    >
                      <div className="relative aspect-video w-full rounded-2xl bg-gradient-to-br from-emerald-950 via-slate-900 to-amber-950/60 overflow-hidden flex items-center justify-center">
                        {video.thumbnailUrl ? (
                          <img
                            src={video.thumbnailUrl}
                            alt={video.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                            onError={(e) => { (e.target as HTMLElement).style.display = 'none'; }}
                          />
                        ) : (
                          <Film size={32} className="text-amber-400/40" />
                        )}
                        <div className="absolute inset-0 bg-black/30 group-hover:bg-black/10 transition-colors flex items-center justify-center">
                          <div className={`w-12 h-12 rounded-full flex items-center justify-center shadow-xl transition-transform group-hover:scale-110 ${
                            isSelected ? 'bg-amber-400 text-black' : 'bg-black/70 text-white border border-white/20'
                          }`}>
                            <Play size={20} className="translate-x-0.5" />
                          </div>
                        </div>

                        {canEditVideo && (
                          <div className="absolute top-2 right-2 flex items-center gap-1 z-20" onClick={(e) => e.stopPropagation()}>
                            <button
                              onClick={() => setEditingVideo(video)}
                              className="p-1.5 rounded-lg text-[10px] bg-amber-500/90 hover:bg-amber-400 text-black font-bold backdrop-blur-md transition-all flex items-center gap-0.5"
                              title="Edit video details"
                            >
                              <Edit3 size={11} />
                            </button>
                            <button
                              onClick={() => handleAdminToggleFeatured(video)}
                              className={`p-1.5 rounded-lg text-[10px] backdrop-blur-md transition-all ${
                                video.featured ? 'bg-amber-400 text-black font-black' : 'bg-black/70 text-white hover:bg-black/90'
                              }`}
                              title={video.featured ? 'Featured' : 'Mark as Featured'}
                            >
                              <Star size={11} className={video.featured ? 'fill-black' : ''} />
                            </button>
                            <button
                              onClick={() => handleAdminDeleteVideo(video)}
                              className="p-1.5 rounded-lg text-[10px] bg-red-600/80 hover:bg-red-600 text-white backdrop-blur-md transition-all"
                              title="Delete video"
                            >
                              <Trash2 size={11} />
                            </button>
                          </div>
                        )}

                        {video.duration && (
                          <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded-md bg-black/80 text-white text-[10px] font-mono font-bold">
                            {video.duration}
                          </span>
                        )}

                        {isWatched && (
                          <span className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-emerald-500/90 text-black text-[9px] font-black uppercase tracking-wider flex items-center gap-1">
                            <Check size={10} /> Watched
                          </span>
                        )}
                      </div>

                      <div className="pt-3.5 space-y-3 flex-1 flex flex-col justify-between">
                        <div className="space-y-1">
                          <div className="flex items-center justify-between text-xs text-slate-400">
                            <span className="font-semibold text-amber-400">
                              {video.categoryLabel || video.category}
                            </span>
                            {video.speaker && <span className="truncate max-w-[140px]">{video.speaker}</span>}
                          </div>
                          <h3 className="text-sm sm:text-base font-bold text-white group-hover:text-amber-300 transition-colors line-clamp-2 leading-snug">
                            {video.title}
                          </h3>
                        </div>

                        <div className="flex items-center justify-between text-xs text-slate-400 tabular-nums">
                          <div className="flex items-center gap-3">
                            <span className="flex items-center gap-1 text-rose-300 font-semibold">
                              <Heart size={13} className="fill-rose-400 text-rose-400" />
                              {((video.hearts || video.likes || 0) + (videoReactions[video.id] ? 1 : 0)).toLocaleString()}
                            </span>
                            <span className="flex items-center gap-1 text-slate-400 font-semibold" title="Total views">
                              <Eye size={13} className="text-slate-400" />
                              {(video.views || 0).toLocaleString()}
                            </span>
                            <span className="flex items-center gap-1 text-emerald-300 font-semibold" title="Total comments">
                              <MessageCircle size={13} className="text-emerald-400" />
                              {getVideoCommentsCount(video).toLocaleString()}
                            </span>
                          </div>
                          <span className="text-emerald-400 font-semibold">Beneficial</span>
                        </div>

                        <div className="flex items-center justify-between pt-2 border-t border-white/5 text-[11px] text-slate-400">
                          <div className="flex items-center gap-2.5">
                            {/* Heart Reaction Button in Grid */}
                            <button
                              onClick={(e) => handleVideoReaction(video, 'heart', e)}
                              className={`flex items-center gap-1 transition-colors ${
                                videoReactions[video.id]
                                  ? 'text-rose-400 font-bold'
                                  : 'text-slate-400 hover:text-rose-400'
                              }`}
                              title="Heart Reflection"
                            >
                              <Heart size={13} className={videoReactions[video.id] ? 'fill-rose-400 text-rose-400' : ''} />
                              <span>{(video.hearts || video.likes || 0) + (videoReactions[video.id] ? 1 : 0)}</span>
                            </button>

                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleOpenShare(video);
                              }}
                              className="text-slate-400 hover:text-cyan-300 transition-colors flex items-center gap-1"
                              title="Share"
                            >
                              <Share2 size={13} />
                            </button>
                            <span className="flex items-center gap-1 text-emerald-400 font-semibold">
                              <Sparkles size={11} /> +25
                            </span>
                          </div>
                          <span className="text-amber-400 font-bold group-hover:translate-x-1 transition-transform flex items-center gap-0.5">
                            Play <ChevronRight size={12} />
                          </span>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: 30-DAY KHATAM TRACKER & JUZ CHECKLIST */}
        {activeTab === 'tracker' && (
          <div className="space-y-8">
            <div className="relative overflow-hidden p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-emerald-950/60 via-[#081b28]/90 to-brand-depth/95 border border-emerald-500/20 shadow-2xl space-y-6">
              <img
                src={quranMushafBg}
                alt=""
                aria-hidden="true"
                className="absolute inset-0 w-full h-full object-cover opacity-15 pointer-events-none select-none"
              />
              <div className="relative z-10 space-y-6">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl sm:text-2xl font-black text-white flex items-center gap-2">
                    <Calendar className="text-amber-400 shrink-0" size={22} />
                    <span>Your Khatam Target & Daily Rhythm</span>
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-300 mt-1">
                    Select your completion pace to see your daily page milestones.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 w-full lg:w-auto">
                  {[
                    { days: 30, label: '30 Days (1 Juz/Day)' },
                    { days: 60, label: '60 Days (Half Juz)' },
                    { days: 90, label: '90 Days (Gentle)' }
                  ].map(target => (
                    <button
                      key={target.days}
                      onClick={() => handleSetTargetDays(target.days)}
                      className={`min-h-[42px] px-4 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer text-center ${
                        khatamTargetDays === target.days
                          ? 'bg-amber-400 text-black font-black'
                          : 'border border-white/10 hover:bg-white/5 text-slate-200'
                      }`}
                    >
                      {target.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-white/10 border-t border-white/10 pt-4">
                <div className="py-2 sm:pr-4 space-y-0.5">
                  <p className="text-xs font-semibold text-slate-400">Total Pages</p>
                  <p className="text-xl font-black text-white tabular-nums">604</p>
                  <p className="text-xs text-amber-400">Complete Holy Quran</p>
                </div>
                <div className="py-2 sm:px-4 space-y-0.5">
                  <p className="text-xs font-semibold text-slate-400">Daily Target</p>
                  <p className="text-xl font-black text-amber-300 tabular-nums">~{pagesPerDay} Pages</p>
                  <p className="text-xs text-slate-400">{khatamTargetDays}-day Khatam</p>
                </div>
                <div className="py-2 sm:px-4 space-y-0.5">
                  <p className="text-xs font-semibold text-slate-400">After Prayer</p>
                  <p className="text-xl font-black text-emerald-400 tabular-nums">~{pagesPerPrayer} Pages</p>
                  <p className="text-xs text-slate-400">5 daily prayers</p>
                </div>
                <div className="py-2 sm:pl-4 space-y-0.5">
                  <p className="text-xs font-semibold text-slate-400">Completion</p>
                  <p className="text-xl font-black text-cyan-400 tabular-nums">+1,500</p>
                  <p className="text-xs text-slate-400">Khatam Certificate</p>
                </div>
              </div>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-1">
                <h3 className="text-base sm:text-lg font-black text-white uppercase tracking-wider">
                  The 30 Sacred Juz Checklist
                </h3>
                <span className="text-xs sm:text-sm text-amber-400 font-semibold">
                  Tap any Juz card to mark read (+50 ✨)
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-6 gap-3">
                {Array.from({ length: 30 }, (_, i) => i + 1).map((juzNum) => {
                  const isDone = completedJuz.includes(juzNum);
                  const juzData = FULL_JUZ_LIST.find(j => j.index === juzNum);

                  return (
                    <motion.div
                      key={juzNum}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => toggleJuzComplete(juzNum)}
                      className={`p-3.5 sm:p-4 min-h-[112px] rounded-2xl border transition-all cursor-pointer flex flex-col justify-between gap-2.5 text-left ${
                        isDone
                          ? 'bg-emerald-500/15 border-emerald-500/50 shadow-lg shadow-emerald-500/10'
                          : 'bg-white/[0.03] border-white/10 hover:border-white/25'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className={`w-8 h-8 rounded-xl flex items-center justify-center font-mono font-bold text-xs ${
                          isDone ? 'bg-emerald-500 text-black' : 'bg-white/10 text-slate-200'
                        }`}>
                          {juzNum}
                        </span>

                        <div className={`w-6 h-6 rounded-full flex items-center justify-center transition-all ${
                          isDone ? 'bg-emerald-500 text-black' : 'border border-white/25'
                        }`}>
                          {isDone && <Check size={14} strokeWidth={3} />}
                        </div>
                      </div>

                      <div>
                        <p className="text-sm font-bold text-white truncate">
                          Juz {juzNum}
                        </p>
                        <p className="text-xs text-slate-300 truncate">
                          {juzData?.startAyah || `Section ${juzNum}`}
                        </p>
                      </div>

                      <div className="text-[11px] font-mono text-amber-400/90 font-semibold">
                        {isDone ? '✨ Completed' : 'Tap to complete'}
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: DUA AL-KHATAM */}
        {activeTab === 'dua' && (
          <div className="relative overflow-hidden p-6 sm:p-10 rounded-3xl bg-gradient-to-br from-amber-950/50 via-[#081b28]/90 to-brand-depth/95 border border-amber-400/25 shadow-2xl space-y-8 max-w-4xl mx-auto text-center">
            <img
              src={quranMushafBg}
              alt=""
              aria-hidden="true"
              className="absolute inset-0 w-full h-full object-cover opacity-15 pointer-events-none select-none"
            />
            <div className="relative z-10 space-y-8">
            <div className="space-y-3 pb-6 border-b border-white/10">
              <p className="text-xs font-bold text-amber-400">Sacred Completion Supplication</p>
              <h2 className="text-2xl sm:text-4xl font-black text-white">
                Dua Khatm Al-Quran Al-Kareem
              </h2>
              <p className="text-sm sm:text-base text-slate-300 max-w-lg mx-auto leading-relaxed">
                Prophetic and righteous supplication recited upon concluding the recitation of the entire Holy Quran.
              </p>
            </div>

            <div className="space-y-6 text-right pb-6 border-b border-white/10">
              <p className="text-2xl sm:text-3xl md:text-4xl font-arabic text-amber-200 leading-[2.2]" dir="rtl">
                اللَّهُمَّ ارْحَمْنِي بِالقُرْآنِ وَاجْعَلْهُ لِي إِمَاماً وَنُوراً وَهُدًى وَرَحْمَةً
              </p>
              <p className="text-sm sm:text-base text-slate-200 font-sans text-left leading-relaxed">
                "O Allah, have mercy upon me through the Quran, and make it for me a guide, a light, a guidance, and a mercy."
              </p>

              <p className="text-2xl sm:text-3xl md:text-4xl font-arabic text-amber-200 leading-[2.2] border-t border-white/10 pt-6" dir="rtl">
                اللَّهُمَّ ذَكِّرْنِي مِنْهُ مَا نَسِيتُ وَعَلِّمْنِي مِنْهُ مَا جَهِلْتُ وَارْزُقْنِي تِلاوَتَهُ آنَاءَ اللَّيْلِ وَأَطْرَافَ النَّهَارِ
              </p>
              <p className="text-sm sm:text-base text-slate-200 font-sans text-left leading-relaxed">
                "O Allah, remind me of what I have forgotten of it, teach me what I am ignorant of it, and grant me its recitation in the hours of the night and the edges of the day."
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-xl mx-auto">
              <button
                type="button"
                onClick={() => {
                  const text = `اللَّهُمَّ ارْحَمْنِي بِالقُرْآنِ وَاجْعَلْهُ لِي إِمَاماً وَنُوراً وَهُدًى وَرَحْمَةً\n\nاللَّهُمَّ ذَكِّرْنِي مِنْهُ مَا نَسِيتُ وَعَلِّمْنِي مِنْهُ مَا جَهِلْتُ وَارْزُقْنِي تِلاوَتَهُ آنَاءَ اللَّيْلِ وَأَطْرَافَ النَّهَارِ`;
                  navigator.clipboard.writeText(text);
                  showToast('Dua Al-Khatam copied to clipboard!');
                }}
                className="min-h-[44px] px-4 py-2.5 rounded-xl border border-white/15 hover:bg-white/10 text-white text-xs sm:text-sm font-bold transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <Copy size={16} />
                <span>Copy Dua</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  if (addHasanat) addHasanat(15);
                  showToast('Ameen Ya Rabb! +15 Hasanat earned ✨');
                }}
                className="min-h-[44px] px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-black text-xs sm:text-sm font-black transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Say Ameen (+15)</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  const msg = `Dua Khatm Al-Quran:\n"O Allah, have mercy upon me through the Quran, and make it for me a guide, a light, a guidance, and a mercy."`;
                  if (navigator.share) {
                    navigator.share({ title: 'Dua Khatm Al-Quran', text: msg }).catch(() => {});
                  } else {
                    navigator.clipboard.writeText(msg);
                    showToast('Dua translation copied to share!');
                  }
                }}
                className="min-h-[44px] px-4 py-2.5 rounded-xl border border-cyan-500/30 hover:bg-cyan-500/15 text-cyan-300 text-xs sm:text-sm font-bold transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <Share2 size={16} />
                <span>Share Dua</span>
              </button>
            </div>
            </div>
          </div>
        )}
      </div>

      {/* CROSS-PLATFORM VIDEO SHARING MODAL & UMMAH HUB POSTER */}
      <AnimatePresence>
        {sharingVideo && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-lg max-h-[90vh] overflow-y-auto bg-brand-sidebar border border-white/10 rounded-2xl p-4 sm:p-8 space-y-5 shadow-3xl"
            >
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-cyan-500/20 text-cyan-400 flex items-center justify-center shrink-0">
                    <Share2 size={20} />
                  </div>
                  <div>
                    <h3 className="text-base font-black text-white">Share Video Cross-Platform</h3>
                    <p className="text-xs text-slate-400">Share to Ummah Hub, WhatsApp, Telegram, or social media</p>
                  </div>
                </div>
                <button
                  onClick={() => setSharingVideo(null)}
                  className="min-w-[44px] min-h-[44px] p-2 rounded-xl text-slate-400 hover:text-white bg-white/5 cursor-pointer flex items-center justify-center"
                >
                  <X size={20} />
                </button>
              </div>

              {/* Video Preview Snapshot */}
              <div className="flex items-center gap-3 p-3 bg-black/40 rounded-2xl border border-white/10">
                <div className="w-20 h-12 rounded-xl shrink-0 bg-gradient-to-br from-emerald-950 via-slate-900 to-amber-950/60 overflow-hidden flex items-center justify-center border border-white/10">
                  {sharingVideo.thumbnailUrl ? (
                    <img
                      src={sharingVideo.thumbnailUrl}
                      alt={sharingVideo.title}
                      className="w-full h-full object-cover"
                      onError={(e) => { (e.target as HTMLElement).style.display = 'none'; }}
                    />
                  ) : (
                    <Play size={16} className="text-amber-400/70" />
                  )}
                </div>
                <div className="overflow-hidden">
                  <span className="text-[10px] font-bold text-amber-400 uppercase tracking-wider">
                    {sharingVideo.categoryLabel || sharingVideo.category}
                  </span>
                  <h4 className="text-sm font-bold text-white truncate">{sharingVideo.title}</h4>
                  <p className="text-xs text-slate-400 truncate">{sharingVideo.speaker || 'Sanctuary Scholar'}</p>
                </div>
              </div>

              {/* Share to Ummah Hub Community Section */}
              <div className="space-y-3 p-4 rounded-2xl bg-white/[0.03] border border-white/10">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs sm:text-sm font-bold text-white flex items-center gap-1.5">
                    <Globe size={15} className="text-emerald-400" />
                    <span>Post to Ummah Hub</span>
                  </span>
                  <span className="text-xs text-emerald-400 font-bold">+15 Hasanat ✨</span>
                </div>

                <textarea
                  rows={2}
                  value={hubShareComment}
                  onChange={(e) => setHubShareComment(e.target.value)}
                  placeholder="Add your personal reflection or thought for the community..."
                  className="w-full bg-black/50 border border-white/10 focus:border-emerald-400 rounded-xl p-3 text-sm text-white placeholder-slate-500 outline-none resize-none"
                />

                <button
                  onClick={handlePostToUmmahHub}
                  disabled={isPostingToHub || hubPostSuccess}
                  className="w-full min-h-[46px] py-2.5 bg-gradient-to-r from-emerald-500 to-teal-500 hover:brightness-110 text-black font-black text-xs sm:text-sm rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg disabled:opacity-50"
                >
                  {isPostingToHub ? (
                    <>
                      <RefreshCw size={15} className="animate-spin" />
                      <span>Publishing to Ummah Hub...</span>
                    </>
                  ) : hubPostSuccess ? (
                    <>
                      <CheckCircle2 size={15} />
                      <span>Shared to Community Hub!</span>
                    </>
                  ) : (
                    <>
                      <Send size={15} />
                      <span>Broadcast to Ummah Feed</span>
                    </>
                  )}
                </button>
              </div>

              {/* Social Platform Share Buttons */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1">
                  External Channels & Apps
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <button
                    onClick={() => {
                      const url = shareService.getWhatsAppUrl({
                        title: sharingVideo.title,
                        text: `Watch this Khatam reflection: ${sharingVideo.title}`,
                        url: sharingVideo.url
                      });
                      window.open(url, '_blank');
                    }}
                    className="min-h-[56px] p-3 rounded-2xl bg-emerald-600/20 hover:bg-emerald-600 text-emerald-300 hover:text-black border border-emerald-500/30 text-xs font-bold transition-all flex flex-col items-center justify-center gap-1 cursor-pointer"
                  >
                    <MessageCircle size={18} />
                    <span>WhatsApp</span>
                  </button>

                  <button
                    onClick={() => {
                      const url = shareService.getTelegramUrl({
                        title: sharingVideo.title,
                        text: `Watch this Khatam reflection: ${sharingVideo.title}`,
                        url: sharingVideo.url
                      });
                      window.open(url, '_blank');
                    }}
                    className="min-h-[56px] p-3 rounded-2xl bg-sky-500/20 hover:bg-sky-500 text-sky-300 hover:text-white border border-sky-500/30 text-xs font-bold transition-all flex flex-col items-center justify-center gap-1 cursor-pointer"
                  >
                    <Send size={18} />
                    <span>Telegram</span>
                  </button>

                  <button
                    onClick={() => {
                      const url = shareService.getTwitterUrl({
                        title: sharingVideo.title,
                        text: `Watch this Khatam reflection: ${sharingVideo.title}`,
                        url: sharingVideo.url
                      });
                      window.open(url, '_blank');
                    }}
                    className="min-h-[56px] p-3 rounded-2xl bg-black/60 hover:bg-black text-white border border-white/20 text-xs font-bold transition-all flex flex-col items-center justify-center gap-1 cursor-pointer"
                  >
                    <span className="font-mono font-black text-base">𝕏</span>
                    <span>X / Twitter</span>
                  </button>

                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(sharingVideo.url);
                      showToast("Copied video link to clipboard!");
                      setSharingVideo(null);
                    }}
                    className="min-h-[56px] p-3 rounded-2xl bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white border border-white/10 text-xs font-bold transition-all flex flex-col items-center justify-center gap-1 cursor-pointer"
                  >
                    <Copy size={18} />
                    <span>Copy Link</span>
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* SECURE ADMIN DELETION MODAL */}
      <AnimatePresence>
        {pendingDeleteModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-md max-h-[90vh] overflow-y-auto bg-brand-sidebar border border-red-500/40 rounded-2xl p-5 sm:p-8 space-y-6 shadow-3xl text-center"
            >
              <div className="w-14 h-14 rounded-full bg-red-500/20 text-red-400 mx-auto flex items-center justify-center">
                <Trash2 size={24} />
              </div>

              <div className="space-y-2">
                <h3 className="text-lg font-black text-white">Permanently Delete Broadcast?</h3>
                <p className="text-sm text-slate-300">
                  Are you sure you want to remove <strong className="text-white font-bold">"{pendingDeleteModal.title}"</strong> from the Khatam Journey for all users?
                </p>
              </div>

              <div className="flex items-center justify-center gap-3 pt-2">
                <button
                  onClick={() => setPendingDeleteModal(null)}
                  className="min-h-[44px] px-5 py-2.5 bg-white/10 hover:bg-white/20 text-white font-bold text-xs sm:text-sm rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={handleConfirmPermanentDelete}
                  disabled={isProcessingDelete}
                  className="min-h-[44px] px-6 py-2.5 bg-red-600 hover:bg-red-500 text-white font-black text-xs sm:text-sm rounded-xl shadow-lg cursor-pointer disabled:opacity-50 flex items-center gap-2"
                >
                  {isProcessingDelete ? <RefreshCw size={14} className="animate-spin" /> : <Trash2 size={14} />}
                  <span>Confirm Delete</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* YOUTUBE-STYLE MOBILE & FULLSCREEN VIDEO VIEWER (Opens only when a posted video is pressed) */}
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
              {/* Sticky Top Mobile/Desktop Bar (Hidden inside fullscreen stage) */}
              {!isFullscreenMode && (
                <div className="flex items-center justify-between gap-2 px-3 sm:px-5 py-2.5 border-b border-white/10 bg-[#0b0f17] shrink-0 z-20">
                  <button
                    type="button"
                    onClick={handleCloseViewer}
                    className="min-h-[40px] px-2.5 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-200 flex items-center gap-1.5 text-xs font-bold cursor-pointer shrink-0"
                    title="Minimize / Back to videos"
                  >
                    <ChevronDown size={18} />
                    <span className="sm:hidden">Videos</span>
                  </button>

                  <h2 className="text-xs sm:text-sm font-black text-white truncate flex-1 text-center sm:text-left px-1">
                    {activeVideo.title}
                  </h2>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={handleToggleFullscreen}
                      className="min-h-[40px] px-2.5 sm:px-3 py-1.5 bg-brand-primary/20 hover:bg-brand-primary/30 text-brand-accent border border-brand-primary/30 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5"
                      title="Full screen"
                    >
                      <Maximize2 size={15} />
                      <span className="hidden xs:inline sm:inline">Fullscreen</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleCloseViewer}
                      className="min-h-[40px] min-w-[40px] p-2 bg-white/10 hover:bg-rose-500/20 text-slate-200 hover:text-rose-200 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center"
                      title="Close Player"
                    >
                      <X size={16} />
                    </button>
                  </div>
                </div>
              )}

              {/* Sticky 16:9 YouTube Player Stage (Expands to full-bleed viewport in Fullscreen Mode) */}
              <div
                ref={playerStageRef}
                className={
                  isFullscreenMode
                    ? 'fixed inset-0 z-[100] bg-black flex items-center justify-center w-screen h-[100dvh]'
                    : 'relative aspect-video w-full bg-black shrink-0'
                }
              >
                {(() => {
                  const playableEmbed = getPlayableEmbedUrl(activeVideo);
                  if (playableEmbed) {
                    return (
                      <iframe
                        key={`${activeVideo.id}-${playableEmbed}`}
                        src={playableEmbed}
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
                  return (
                    <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 gap-2">
                      <Film size={32} className="text-brand-primary/50" />
                      <span className="text-xs">No video source available</span>
                    </div>
                  );
                })()}

                {/* Floating Exit Fullscreen Control */}
                {isFullscreenMode && (
                  <button
                    type="button"
                    onClick={handleToggleFullscreen}
                    className="fixed top-4 right-4 z-[110] min-h-[44px] px-3.5 py-2 rounded-full bg-black/75 hover:bg-black text-white border border-white/25 backdrop-blur-md text-xs font-bold flex items-center gap-1.5 shadow-2xl cursor-pointer"
                  >
                    <Minimize2 size={16} />
                    <span>Exit Fullscreen</span>
                  </button>
                )}
              </div>

              {/* Scrollable YouTube Mobile Watch Sheet Under Sticky Video */}
              <div
                ref={watchSheetRef}
                className="flex-1 overflow-y-auto overscroll-contain bg-gradient-to-b from-[#0f172a] to-[#080c14] divide-y divide-white/10"
              >
                {/* Video Title, Metadata & Tap-to-Expand Description */}
                <div className="p-3.5 sm:p-5 space-y-3">
                  <button
                    type="button"
                    onClick={() => setIsDescriptionExpanded(prev => !prev)}
                    className="w-full text-left space-y-1.5 cursor-pointer group"
                  >
                    <h3 className="text-base sm:text-xl font-black text-white leading-snug">
                      {activeVideo.title}
                    </h3>
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-400">
                      <span className="font-bold text-brand-primary">
                        {activeVideo.categoryLabel || activeVideo.category}
                      </span>
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        · <Eye size={12} className="text-slate-400" /> {(activeVideo.views || 0).toLocaleString()} views
                      </span>
                      <span className="inline-flex items-center gap-1 text-emerald-300 font-semibold tabular-nums">
                        · <MessageCircle size={12} className="text-emerald-400" /> {khatamComments.length.toLocaleString()} comments
                      </span>
                      {activeVideo.duration && (
                        <span className="font-mono">· {activeVideo.duration}</span>
                      )}
                      <span className="text-slate-300 font-semibold ml-1 group-hover:text-white">
                        {isDescriptionExpanded ? 'Show less' : '...more'}
                      </span>
                    </div>
                  </button>

                  {isDescriptionExpanded && (
                    <div className="p-3 rounded-2xl bg-white/[0.04] border border-white/10 text-xs sm:text-sm text-slate-200 leading-relaxed space-y-2">
                      <p>
                        {activeVideo.description || 'Sacred Quranic reflection and guidance for the Khatam Journey.'}
                      </p>
                      {activeVideo.tags && activeVideo.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 pt-1 text-[11px] text-brand-accent font-mono">
                          {activeVideo.tags.map((tag) => (
                            <span key={tag}>#{tag}</span>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {/* YouTube-style Channel / Scholar Row */}
                  <div className="flex items-center justify-between gap-3 pt-1">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-10 h-10 rounded-full bg-brand-primary/20 border border-brand-primary/35 text-brand-primary flex items-center justify-center font-black text-sm shrink-0">
                        {(activeVideo.speaker || 'S').charAt(0).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-white truncate">
                          {activeVideo.speaker || 'Sanctuary Scholar'}
                        </p>
                        <p className="text-[11px] text-slate-400 truncate">
                          Khatam Journey Broadcast
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleClaimVideoReward(activeVideo)}
                      className={`min-h-[40px] px-3.5 py-2 rounded-full text-xs font-black transition-all flex items-center gap-1.5 cursor-pointer shrink-0 ${
                        watchedVideoIds.includes(activeVideo.id)
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                          : 'bg-brand-primary text-brand-depth hover:brightness-110 shadow-md shadow-brand-primary/20'
                      }`}
                    >
                      {watchedVideoIds.includes(activeVideo.id) ? (
                        <>
                          <CheckCircle2 size={14} />
                          <span>Claimed +25</span>
                        </>
                      ) : (
                        <>
                          <Sparkles size={14} />
                          <span>Claim +25 ✨</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* Horizontal Scrollable YouTube Action Pills */}
                  <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
                    <button
                      type="button"
                      onClick={(e) => handleVideoReaction(activeVideo, 'heart', e)}
                      className={`min-h-[40px] px-3.5 py-2 rounded-full text-xs font-bold transition-all flex items-center gap-1.5 shrink-0 cursor-pointer border ${
                        videoReactions[activeVideo.id] === 'heart'
                          ? 'bg-rose-500 text-white border-rose-400'
                          : 'bg-white/10 hover:bg-white/15 text-white border-white/10'
                      }`}
                    >
                      <Heart size={14} className={videoReactions[activeVideo.id] === 'heart' ? 'fill-white' : 'text-rose-400'} />
                      <span>{((activeVideo.hearts || activeVideo.likes || 0) + (videoReactions[activeVideo.id] === 'heart' ? 1 : 0)).toLocaleString()}</span>
                    </button>

                    <button
                      type="button"
                      onClick={(e) => handleVideoReaction(activeVideo, 'like', e)}
                      className={`min-h-[40px] px-3.5 py-2 rounded-full text-xs font-bold transition-all flex items-center gap-1.5 shrink-0 cursor-pointer border ${
                        videoReactions[activeVideo.id] === 'like'
                          ? 'bg-blue-500 text-white border-blue-400'
                          : 'bg-white/10 hover:bg-white/15 text-white border-white/10'
                      }`}
                    >
                      <ThumbsUp size={14} className={videoReactions[activeVideo.id] === 'like' ? 'fill-white' : 'text-blue-400'} />
                      <span>Like</span>
                    </button>

                    <button
                      type="button"
                      onClick={(e) => handleVideoReaction(activeVideo, 'dua', e)}
                      className={`min-h-[40px] px-3.5 py-2 rounded-full text-xs font-bold transition-all flex items-center gap-1.5 shrink-0 cursor-pointer border ${
                        videoReactions[activeVideo.id] === 'dua'
                          ? 'bg-emerald-500 text-black border-emerald-400'
                          : 'bg-white/10 hover:bg-white/15 text-white border-white/10'
                      }`}
                    >
                      <span>🤲</span>
                      <span>Dua</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => commentsSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
                      className="min-h-[40px] px-3.5 py-2 rounded-full bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/30 text-xs font-bold transition-all flex items-center gap-1.5 shrink-0 cursor-pointer tabular-nums"
                    >
                      <MessageCircle size={14} />
                      <span>Comments ({khatamComments.length})</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleToggleFullscreen}
                      className="min-h-[40px] px-3.5 py-2 rounded-full bg-white/10 hover:bg-white/15 text-white border border-white/10 text-xs font-bold transition-all flex items-center gap-1.5 shrink-0 cursor-pointer"
                    >
                      <Maximize2 size={14} className="text-brand-primary" />
                      <span>Full Screen</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleOpenShare(activeVideo)}
                      className="min-h-[40px] px-3.5 py-2 rounded-full bg-white/10 hover:bg-white/15 text-white border border-white/10 text-xs font-bold transition-all flex items-center gap-1.5 shrink-0 cursor-pointer"
                    >
                      <Share2 size={14} className="text-cyan-300" />
                      <span>Share</span>
                    </button>

                    {activeVideo.url && (
                      <a
                        href={activeVideo.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="min-h-[40px] px-3.5 py-2 rounded-full bg-white/10 hover:bg-white/15 text-white border border-white/10 text-xs font-bold transition-all flex items-center gap-1.5 shrink-0"
                      >
                        <ExternalLink size={14} className="text-red-400" />
                        <span>YouTube</span>
                      </a>
                    )}

                    {canEditVideo && (
                      <>
                        <button
                          id="edit-active-khatam-video-btn"
                          type="button"
                          onClick={() => setEditingVideo(activeVideo)}
                          className="min-h-[40px] px-3.5 py-2 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/30 rounded-full text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 shrink-0"
                        >
                          <Edit3 size={13} />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleAdminDeleteVideo(activeVideo)}
                          className="min-h-[40px] px-3.5 py-2 bg-red-500/15 hover:bg-red-500/25 text-red-300 border border-red-500/25 rounded-full text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 shrink-0"
                        >
                          <Trash2 size={13} />
                          <span>Delete</span>
                        </button>
                      </>
                    )}
                  </div>
                </div>

                {/* Threaded Community Comments Section */}
                <div ref={commentsSectionRef} className="p-3.5 sm:p-5 space-y-4 bg-white/[0.02]">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-xs font-black uppercase tracking-wider text-white flex items-center gap-2 tabular-nums">
                      <MessageCircle size={15} className="text-emerald-400" />
                      <span>Ummah Comments & Duas ({khatamComments.length})</span>
                    </h4>
                    <span className="text-[11px] text-slate-400 tabular-nums">
                      {(activeVideo.views || 0).toLocaleString()} views
                    </span>
                  </div>

                  {/* Quick Dua Chips */}
                  <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
                    {['🤲 Ameen', '✨ MashaAllah', '🌿 SubhanAllah', '💫 JazakAllah Khair', '📖 Beneficial Tafsir'].map((chip) => (
                      <button
                        key={chip}
                        type="button"
                        onClick={() => handleSubmitVideoComment(undefined, chip)}
                        className="min-h-[34px] px-3 py-1 rounded-full bg-white/5 hover:bg-emerald-500/20 border border-white/10 hover:border-emerald-400/40 text-[11px] font-bold text-slate-200 hover:text-emerald-300 shrink-0 transition-all cursor-pointer"
                      >
                        {chip}
                      </button>
                    ))}
                  </div>

                  {/* Comment Input Form */}
                  <form onSubmit={(e) => handleSubmitVideoComment(e)} className="space-y-2">
                    {replyingToComment && (
                      <div className="flex items-center justify-between px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-[11px] text-emerald-300">
                        <span>Replying to <strong>@{replyingToComment.userName}</strong></span>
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
                        placeholder={replyingToComment ? `Write a reply to @${replyingToComment.userName}...` : 'Share your reflection or Dua on this broadcast...'}
                        className="flex-1 min-h-[44px] bg-white/5 border border-white/15 focus:border-emerald-400 rounded-2xl px-4 py-2 text-xs sm:text-sm text-white placeholder-slate-500 outline-none"
                      />
                      <button
                        type="submit"
                        disabled={!commentText.trim() || isSubmittingComment}
                        className="min-h-[44px] px-4 py-2 rounded-2xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 text-slate-950 font-black text-xs flex items-center gap-1.5 cursor-pointer shrink-0 transition-all"
                      >
                        <Send size={14} />
                        <span>Post</span>
                      </button>
                    </div>
                  </form>

                  {/* Comments Thread List */}
                  {khatamComments.length === 0 ? (
                    <div className="py-6 text-center rounded-2xl bg-white/[0.02] border border-white/5 space-y-1">
                      <p className="text-xs font-bold text-slate-300">No comments yet</p>
                      <p className="text-[11px] text-slate-500">Be the first traveler to leave a beneficial note or Dua (+10 Hasanat).</p>
                    </div>
                  ) : (
                    <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
                      {khatamComments
                        .filter(c => !c.parentCommentId)
                        .map((comment) => {
                          const uid = currentUser?.uid || localStorage.getItem('guest_user_id') || '';
                          const canDelete = isAdmin || (uid && comment.userId === uid);
                          const hasLiked = (comment.likedBy || []).includes(uid);
                          const hasAmeened = (comment.ameenedBy || []).includes(uid);
                          const replies = khatamComments.filter(r => r.parentCommentId === comment.id);

                          return (
                            <div key={comment.id} className="p-3 rounded-2xl bg-white/[0.04] border border-white/10 space-y-2.5">
                              <div className="flex items-start justify-between gap-2">
                                <div className="flex items-start gap-2.5 min-w-0">
                                  <div className="w-8 h-8 rounded-full bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 flex items-center justify-center font-black text-xs shrink-0 overflow-hidden">
                                    {comment.userAvatar ? (
                                      <img src={comment.userAvatar} alt={comment.userName} className="w-full h-full object-cover" />
                                    ) : (
                                      (comment.userName || 'U').charAt(0).toUpperCase()
                                    )}
                                  </div>
                                  <div className="min-w-0 space-y-1">
                                    <div className="flex items-center gap-2 flex-wrap">
                                      <span className="text-xs font-black text-white">{comment.userName}</span>
                                      {comment.userRole && (
                                        <span className="text-[9px] font-bold uppercase tracking-wider text-amber-300 bg-amber-500/15 px-1.5 py-0.5 rounded">
                                          {comment.userRole}
                                        </span>
                                      )}
                                      <span className="text-[10px] text-slate-500">
                                        {new Date(comment.createdAt).toLocaleDateString()}
                                      </span>
                                    </div>
                                    <p className="text-xs sm:text-sm text-slate-200 leading-relaxed break-words">
                                      {comment.text}
                                    </p>
                                    <div className="flex items-center gap-2 pt-1 flex-wrap">
                                      <button
                                        type="button"
                                        onClick={() => handleReactVideoComment(comment.id, 'ameen')}
                                        className={`px-2.5 py-1 rounded-lg text-[10px] font-bold flex items-center gap-1 cursor-pointer transition-all tabular-nums ${
                                          hasAmeened ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' : 'bg-white/5 text-slate-400 hover:text-emerald-300'
                                        }`}
                                      >
                                        <span>🤲 Ameen</span>
                                        {(comment.ameensCount || 0) > 0 && <span>({comment.ameensCount})</span>}
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => handleReactVideoComment(comment.id, 'like')}
                                        className={`px-2.5 py-1 rounded-lg text-[10px] font-bold flex items-center gap-1 cursor-pointer transition-all tabular-nums ${
                                          hasLiked ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30' : 'bg-white/5 text-slate-400 hover:text-rose-300'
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
                                    onClick={() => handleDeleteVideoComment(comment.id)}
                                    className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 cursor-pointer shrink-0"
                                    title="Delete comment"
                                  >
                                    <Trash2 size={13} />
                                  </button>
                                )}
                              </div>

                              {/* Nested Replies */}
                              {replies.length > 0 && (
                                <div className="ml-6 pl-3 border-l border-emerald-500/25 space-y-2">
                                  {replies.map((reply) => {
                                    const canDeleteReply = isAdmin || (uid && reply.userId === uid);
                                    const replyHasAmeen = (reply.ameenedBy || []).includes(uid);
                                    const replyHasLike = (reply.likedBy || []).includes(uid);
                                    return (
                                      <div key={reply.id} className="p-2.5 rounded-xl bg-black/25 border border-white/5 flex items-start justify-between gap-2">
                                        <div className="space-y-1 min-w-0">
                                          <div className="flex items-center gap-1.5 flex-wrap">
                                            <span className="text-[11px] font-black text-white">{reply.userName}</span>
                                            {reply.replyToUser && (
                                              <span className="text-[10px] text-emerald-300 font-bold">@{reply.replyToUser}</span>
                                            )}
                                          </div>
                                          <p className="text-xs text-slate-300 leading-relaxed break-words">{reply.text}</p>
                                          <div className="flex items-center gap-2 pt-0.5">
                                            <button
                                              type="button"
                                              onClick={() => handleReactVideoComment(reply.id, 'ameen')}
                                              className={`px-2 py-0.5 rounded text-[9px] font-bold cursor-pointer tabular-nums ${
                                                replyHasAmeen ? 'bg-emerald-500/20 text-emerald-300' : 'text-slate-400 hover:text-emerald-300'
                                              }`}
                                            >
                                              🤲 {reply.ameensCount || 0}
                                            </button>
                                            <button
                                              type="button"
                                              onClick={() => handleReactVideoComment(reply.id, 'like')}
                                              className={`px-2 py-0.5 rounded text-[9px] font-bold cursor-pointer flex items-center gap-1 tabular-nums ${
                                                replyHasLike ? 'bg-rose-500/20 text-rose-300' : 'text-slate-400 hover:text-rose-300'
                                              }`}
                                            >
                                              <Heart size={9} className={replyHasLike ? 'fill-rose-400' : ''} />
                                              {reply.likesCount || 0}
                                            </button>
                                          </div>
                                        </div>
                                        {canDeleteReply && (
                                          <button
                                            type="button"
                                            onClick={() => handleDeleteVideoComment(reply.id)}
                                            className="p-1 text-slate-500 hover:text-rose-400 cursor-pointer shrink-0"
                                            title="Delete reply"
                                          >
                                            <Trash2 size={12} />
                                          </button>
                                        )}
                                      </div>
                                    );
                                  })}
                                </div>
                              )}
                            </div>
                          );
                        })}
                    </div>
                  )}
                </div>

                {/* YouTube-Style "Up Next" Video Queue */}
                {videos.filter(v => v.id !== activeVideo.id).length > 0 && (
                  <div className="p-3.5 sm:p-5 space-y-3 bg-black/25">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-black uppercase tracking-wider text-slate-300">
                        Up Next in Khatam Journey
                      </h4>
                      <span className="text-[11px] text-slate-400">
                        {videos.filter(v => v.id !== activeVideo.id).length} videos
                      </span>
                    </div>

                    <div className="space-y-2.5">
                      {videos
                        .filter(v => v.id !== activeVideo.id)
                        .slice(0, 8)
                        .map((nextVid) => {
                          const isNextWatched = watchedVideoIds.includes(nextVid.id);
                          return (
                            <button
                              key={nextVid.id}
                              type="button"
                              onClick={() => setActiveVideo(nextVid)}
                              className="w-full flex items-start gap-3 p-2 rounded-2xl bg-white/[0.03] hover:bg-white/[0.08] border border-white/5 hover:border-brand-primary/35 transition-all text-left cursor-pointer group"
                            >
                              <div className="relative w-32 sm:w-36 aspect-video rounded-xl overflow-hidden bg-slate-900 shrink-0 border border-white/10">
                                {nextVid.thumbnailUrl ? (
                                  <img
                                    src={nextVid.thumbnailUrl}
                                    alt={nextVid.title}
                                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                    onError={(e) => { (e.target as HTMLElement).style.display = 'none'; }}
                                  />
                                ) : (
                                  <div className="w-full h-full flex items-center justify-center">
                                    <Film size={18} className="text-brand-primary/50" />
                                  </div>
                                )}
                                {nextVid.duration && (
                                  <span className="absolute bottom-1 right-1 px-1.5 py-0.5 rounded bg-black/85 text-[10px] font-mono text-white">
                                    {nextVid.duration}
                                  </span>
                                )}
                                {isNextWatched && (
                                  <span className="absolute top-1 left-1 px-1.5 py-0.5 rounded bg-emerald-500 text-black text-[9px] font-black">
                                    ✓
                                  </span>
                                )}
                              </div>

                              <div className="flex-1 min-w-0 py-0.5 space-y-1">
                                <p className="text-xs sm:text-sm font-bold text-white group-hover:text-brand-accent line-clamp-2 leading-snug">
                                  {nextVid.title}
                                </p>
                                <p className="text-[11px] text-slate-400 truncate">
                                  {nextVid.speaker || 'Sanctuary Scholar'}
                                </p>
                                <div className="flex items-center gap-2 text-[10px] text-slate-400 tabular-nums">
                                  <span className="font-semibold text-brand-primary uppercase tracking-wider truncate">
                                    {nextVid.categoryLabel || nextVid.category}
                                  </span>
                                  <span className="inline-flex items-center gap-1">
                                    <Eye size={10} /> {(nextVid.views || 0).toLocaleString()}
                                  </span>
                                  <span className="inline-flex items-center gap-1 text-emerald-300">
                                    <MessageCircle size={10} /> {getVideoCommentsCount(nextVid)}
                                  </span>
                                </div>
                              </div>
                            </button>
                          );
                        })}
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* EDIT KHATAM VIDEO MODAL (Admin Only) */}
      {isAdmin && (
        <EditKhatamVideoModal
          isOpen={!!editingVideo}
          video={editingVideo}
          onClose={() => setEditingVideo(null)}
          currentUser={currentUser}
          onVideoUpdated={(updatedVideo) => {
            setVideos(prev => prev.map(v => v.id === updatedVideo.id ? updatedVideo : v));
            if (activeVideo?.id === updatedVideo.id) {
              setActiveVideo(updatedVideo);
            }
          }}
        />
      )}
    </div>
  );
}
