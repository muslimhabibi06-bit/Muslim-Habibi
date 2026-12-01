import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, ChevronLeft, ChevronRight, Heart, Sparkles, 
  Trash2, Send, Share2, Shield, Check, Volume2, VolumeX, Eye,
  MessageSquare, MessageCircle, ChevronDown, CornerDownRight
} from 'lucide-react';
import { 
  collection, 
  doc, 
  setDoc,
  deleteDoc, 
  updateDoc, 
  onSnapshot, 
  query, 
  orderBy, 
  serverTimestamp, 
  increment,
  arrayUnion,
  db
} from '../lib/sanctuaryStore.ts';
import { restDbClient } from '../lib/restDbClient.ts';
import { UserStory, StoryComment } from '../types.ts';
import { AdminConfigService } from '../services/adminConfigService.ts';

const playHapticAudio = (type: 'like' | 'publish' | 'swipe' | 'send') => {
  try {
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    const osc = ctx.createGain();
    const gain = ctx.createGain();
    const now = ctx.currentTime;
    if (type === 'like') {
      const o = ctx.createOscillator();
      o.type = 'sine';
      o.frequency.setValueAtTime(440, now);
      o.frequency.exponentialRampToValueAtTime(880, now + 0.12);
      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
      o.connect(gain);
      gain.connect(ctx.destination);
      o.start(now);
      o.stop(now + 0.2);
    } else if (type === 'publish' || type === 'send') {
      const o = ctx.createOscillator();
      o.type = 'sine';
      o.frequency.setValueAtTime(523.25, now);
      o.frequency.setValueAtTime(659.25, now + 0.08);
      o.frequency.setValueAtTime(783.99, now + 0.16);
      gain.gain.setValueAtTime(0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
      o.connect(gain);
      gain.connect(ctx.destination);
      o.start(now);
      o.stop(now + 0.4);
    } else if (type === 'swipe') {
      const o = ctx.createOscillator();
      o.type = 'triangle';
      o.frequency.setValueAtTime(320, now);
      o.frequency.exponentialRampToValueAtTime(480, now + 0.08);
      gain.gain.setValueAtTime(0.06, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
      o.connect(gain);
      gain.connect(ctx.destination);
      o.start(now);
      o.stop(now + 0.1);
    }
  } catch {}
};

interface StoryViewerModalProps {
  isOpen: boolean;
  stories: UserStory[];
  initialIndex: number;
  onClose: () => void;
  currentUser: any;
  onDeleteStory?: (storyId: string) => void;
  onLikeStory?: (storyId: string) => void;
  onStoryViewed?: (storyId: string, viewsCount: number, viewerId?: string) => void;
  onStoryCommented?: (storyId: string, commentsCount: number) => void;
  addHasanat?: (amount: number) => void;
}

const STORY_DURATION_MS = 6500; // 6.5 seconds per story

const QUICK_DUA_CHIPS = [
  '🤲 Ameen',
  '✨ Masha\'Allah',
  '🌿 Subhan\'Allah',
  '💫 JazakAllah Khair',
  '🤍 Barakallahu Feek'
];

export const StoryViewerModal: React.FC<StoryViewerModalProps> = ({
  isOpen,
  stories,
  initialIndex,
  onClose,
  currentUser,
  onDeleteStory,
  onLikeStory,
  onStoryViewed,
  onStoryCommented,
  addHasanat
}) => {
  const [currentIndex, setCurrentIndex] = useState<number>(initialIndex);
  const [progress, setProgress] = useState<number>(0);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [replyText, setReplyText] = useState<string>('');
  const [hasSentReply, setHasSentReply] = useState<boolean>(false);
  const [likedStories, setLikedStories] = useState<Record<string, boolean>>({});
  const [localLikesCount, setLocalLikesCount] = useState<Record<string, number>>({});
  const [localViewsCount, setLocalViewsCount] = useState<Record<string, number>>({});
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<boolean>(false);

  // Story Comments Sub-Collection State
  const [isCommentsDrawerOpen, setIsCommentsDrawerOpen] = useState<boolean>(false);
  const [comments, setComments] = useState<StoryComment[]>([]);
  const [isSubmittingComment, setIsSubmittingComment] = useState<boolean>(false);
  const commentsScrollRef = useRef<HTMLDivElement>(null);

  const progressIntervalRef = useRef<any>(null);
  const startTimeRef = useRef<number>(Date.now());
  const elapsedBeforePauseRef = useRef<number>(0);
  const recordedStoryViewRef = useRef<Set<string>>(new Set());

  // Initialize and track seen stories
  useEffect(() => {
    if (isOpen && stories.length > 0) {
      setCurrentIndex(Math.min(initialIndex, stories.length - 1));
      setProgress(0);
      elapsedBeforePauseRef.current = 0;
      startTimeRef.current = Date.now();
      setIsCommentsDrawerOpen(false);
    }
  }, [isOpen, initialIndex, stories]);

  const currentStory: UserStory | undefined = stories[currentIndex];

  // Real-time Firestore + REST sync for comments sub-collection: /stories/{storyId}/comments
  useEffect(() => {
    if (!isOpen || !currentStory?.id) {
      setComments([]);
      return;
    }

    const storyId = currentStory.id;
    const cacheKey = `sanctuary_story_comments_${storyId}`;
    let isMounted = true;

    const mergeAndSetComments = (incomingList: StoryComment[]) => {
      if (!isMounted) return;
      setComments(prev => {
        const map = new Map<string, StoryComment>();
        [...prev, ...incomingList].forEach(c => {
          if (c && c.id) map.set(c.id, c);
        });
        const merged = Array.from(map.values()).sort((a, b) => {
          const ta = Date.parse(String(a.createdAt || '')) || 0;
          const tb = Date.parse(String(b.createdAt || '')) || 0;
          return ta - tb;
        });
        try {
          localStorage.setItem(cacheKey, JSON.stringify(merged));
        } catch {}
        return merged;
      });
    };

    // 1. Initial load from local cache for instant responsiveness
    try {
      const cached = localStorage.getItem(cacheKey);
      if (cached) {
        setComments(JSON.parse(cached));
      } else {
        setComments([]);
      }
    } catch {
      setComments([]);
    }

    // 2. REST comments fetch (works for all users including REST/APK sessions)
    restDbClient.getStoryComments(storyId).then((restList) => {
      if (isMounted && Array.isArray(restList) && restList.length > 0) {
        mergeAndSetComments(restList);
      }
    }).catch(() => {});

    // 3. Real-time Firestore onSnapshot listener for comments & parent story stats
    let unsubComments: (() => void) | null = null;
    let unsubStoryDoc: (() => void) | null = null;

    try {
      const commentsCollRef = collection(db, 'stories', storyId, 'comments');
      const q = query(commentsCollRef, orderBy('createdAt', 'asc'));

      unsubComments = onSnapshot(q, (snapshot) => {
        const fetched: StoryComment[] = [];
        snapshot.forEach((docSnap) => {
          const data = docSnap.data();
          fetched.push({
            id: docSnap.id,
            storyId,
            userId: data.userId || 'anonymous',
            userName: data.userName || 'Muslim Seeker',
            userAvatar: data.userAvatar || undefined,
            userRole: data.userRole || undefined,
            text: data.text || '',
            createdAt: data.createdAt ? (data.createdAt.toDate ? data.createdAt.toDate().toISOString() : data.createdAt) : new Date().toISOString(),
            likesCount: data.likesCount || 0,
            likedBy: data.likedBy || []
          });
        });
        mergeAndSetComments(fetched);
      }, (err) => {
        console.warn("Real-time story comments listener warning:", err);
      });

      unsubStoryDoc = onSnapshot(doc(db, 'stories', storyId), (docSnap) => {
        if (!isMounted || !docSnap.exists()) return;
        const d = docSnap.data();
        if (typeof d.viewsCount === 'number') {
          setLocalViewsCount(prev => ({ ...prev, [storyId]: Math.max(prev[storyId] || 0, d.viewsCount) }));
        }
        if (typeof d.likesCount === 'number') {
          setLocalLikesCount(prev => ({ ...prev, [storyId]: d.likesCount }));
        }
      }, () => {});
    } catch (err) {
      console.warn("Failed to subscribe to story comments sub-collection:", err);
    }

    return () => {
      isMounted = false;
      if (unsubComments) unsubComments();
      if (unsubStoryDoc) unsubStoryDoc();
    };
  }, [isOpen, currentStory?.id]);

  // Mark current story as seen & record persistent view count across all users
  useEffect(() => {
    if (!currentStory || !isOpen) return;

    const viewerId = currentUser?.uid || localStorage.getItem('guest_user_id') || 'sanctuary_guest';
    const storyId = currentStory.id;

    try {
      const raw = localStorage.getItem('sanctuary_seen_stories') || '[]';
      const seenList: string[] = JSON.parse(raw);
      if (!seenList.includes(storyId)) {
        seenList.push(storyId);
        localStorage.setItem('sanctuary_seen_stories', JSON.stringify(seenList));
      }
    } catch {}

    const viewKey = `${storyId}:${viewerId}`;
    let alreadyCountedLocally = recordedStoryViewRef.current.has(viewKey);
    try {
      const viewedRaw = localStorage.getItem('sanctuary_viewed_story_keys') || '[]';
      const viewedKeys: string[] = JSON.parse(viewedRaw);
      if (viewedKeys.includes(viewKey) || (Array.isArray(currentStory.viewedBy) && currentStory.viewedBy.includes(viewerId))) {
        alreadyCountedLocally = true;
      } else {
        viewedKeys.push(viewKey);
        localStorage.setItem('sanctuary_viewed_story_keys', JSON.stringify(viewedKeys.slice(-500)));
      }
    } catch {}

    if (alreadyCountedLocally) return;
    recordedStoryViewRef.current.add(viewKey);

    const nextCount = Math.max(localViewsCount[storyId] || 0, currentStory.viewsCount || 0) + 1;
    setLocalViewsCount(prev => ({ ...prev, [storyId]: nextCount }));
    if (onStoryViewed) onStoryViewed(storyId, nextCount, viewerId);

    // Sync view increment to REST + Firestore
    restDbClient.recordStoryView(storyId, viewerId).catch(() => {});
    if (!currentUser?.isRest) {
      updateDoc(doc(db, 'stories', storyId), {
        viewsCount: increment(1),
        viewedBy: arrayUnion(viewerId)
      }).catch(() => {});
    }
  }, [currentStory?.id, isOpen, currentUser?.uid]);

  // Handle advancing to next story
  const handleNext = useCallback(() => {
    if (currentIndex < stories.length - 1) {
      setCurrentIndex(prev => prev + 1);
      setProgress(0);
      elapsedBeforePauseRef.current = 0;
      startTimeRef.current = Date.now();
      setHasSentReply(false);
      setReplyText('');
      setIsCommentsDrawerOpen(false);
    } else {
      onClose();
    }
  }, [currentIndex, stories.length, onClose]);

  // Handle going back to previous story
  const handlePrev = useCallback(() => {
    if (currentIndex > 0) {
      setCurrentIndex(prev => prev - 1);
      setProgress(0);
      elapsedBeforePauseRef.current = 0;
      startTimeRef.current = Date.now();
      setHasSentReply(false);
      setReplyText('');
      setIsCommentsDrawerOpen(false);
    } else {
      setProgress(0);
      elapsedBeforePauseRef.current = 0;
      startTimeRef.current = Date.now();
    }
  }, [currentIndex]);

  // Progress Bar Animation Timer (Paused when isPaused OR when comments drawer is open)
  useEffect(() => {
    if (!isOpen || isPaused || isCommentsDrawerOpen || !currentStory) return;

    const intervalTime = 50; // update every 50ms
    const totalSteps = STORY_DURATION_MS / intervalTime;

    progressIntervalRef.current = setInterval(() => {
      setProgress(prev => {
        const next = prev + (100 / totalSteps);
        if (next >= 100) {
          handleNext();
          return 0;
        }
        return next;
      });
    }, intervalTime);

    return () => {
      if (progressIntervalRef.current) {
        clearInterval(progressIntervalRef.current);
      }
    };
  }, [isOpen, isPaused, isCommentsDrawerOpen, currentIndex, handleNext, currentStory]);

  // Keyboard navigation
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (isCommentsDrawerOpen && e.key === 'Escape') {
        setIsCommentsDrawerOpen(false);
        return;
      }
      if (e.key === 'ArrowRight' && !isCommentsDrawerOpen) handleNext();
      if (e.key === 'ArrowLeft' && !isCommentsDrawerOpen) handlePrev();
      if (e.key === 'Escape') onClose();
      if (e.key === ' ' && !isCommentsDrawerOpen) setIsPaused(p => !p);
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isCommentsDrawerOpen, handleNext, handlePrev, onClose]);

  // Android Hardware Back Button & Mobile App Navigation Compatibility
  useEffect(() => {
    if (!isOpen) return;

    const handlePopState = () => {
      if (isCommentsDrawerOpen) {
        setIsCommentsDrawerOpen(false);
      } else {
        onClose();
      }
    };
    const handleAndroidBack = () => {
      if (isCommentsDrawerOpen) {
        setIsCommentsDrawerOpen(false);
      } else {
        onClose();
      }
    };

    try {
      window.history.pushState({ modal: 'story_viewer' }, '');
    } catch {}

    window.addEventListener('popstate', handlePopState);
    window.addEventListener('android_back_button', handleAndroidBack);
    window.addEventListener('backbutton', handleAndroidBack);

    return () => {
      window.removeEventListener('popstate', handlePopState);
      window.removeEventListener('android_back_button', handleAndroidBack);
      window.removeEventListener('backbutton', handleAndroidBack);
    };
  }, [isOpen, isCommentsDrawerOpen, onClose]);

  // Preload next story image in background for instant transition
  useEffect(() => {
    if (isOpen && currentIndex < stories.length - 1) {
      const nextStory = stories[currentIndex + 1];
      if (nextStory?.mediaUrl) {
        const img = new Image();
        img.src = nextStory.mediaUrl;
      }
    }
  }, [isOpen, currentIndex, stories]);

  if (!isOpen || !currentStory) return null;

  const isAdmin = AdminConfigService.isAdminUser(currentUser);
  const isAuthor = currentUser && (
    currentUser.uid === currentStory.userId ||
    isAdmin
  );

  const ringGradient = currentStory.ringStyle || 'from-amber-400 via-rose-500 to-emerald-400';
  const isLiked = likedStories[currentStory.id] || (currentStory.likedBy?.includes(currentUser?.uid));
  const currentLikes = (localLikesCount[currentStory.id] !== undefined)
    ? localLikesCount[currentStory.id]
    : (currentStory.likesCount || 0);

  const handleLike = () => {
    playHapticAudio('like');
    const newLikedState = !isLiked;
    setLikedStories(prev => ({ ...prev, [currentStory.id]: newLikedState }));
    setLocalLikesCount(prev => ({
      ...prev,
      [currentStory.id]: currentLikes + (newLikedState ? 1 : -1)
    }));

    if (newLikedState && addHasanat) {
      addHasanat(5);
    }

    if (onLikeStory) {
      onLikeStory(currentStory.id);
    }
  };

  // Submit a comment to the 'comments' sub-collection: /stories/{storyId}/comments
  const handleSendComment = async (e?: React.FormEvent, customText?: string) => {
    if (e) e.preventDefault();
    const textToSend = (customText !== undefined ? customText : replyText).trim();
    if (!textToSend || !currentStory) return;

    playHapticAudio('send');
    setIsSubmittingComment(true);

    const unifiedCommentId = `sc_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const newCommentObj: StoryComment = {
      id: unifiedCommentId,
      storyId: currentStory.id,
      userId: currentUser?.uid || 'guest_' + Date.now(),
      userName: currentUser?.displayName || currentUser?.name || 'Muslim Seeker',
      userAvatar: currentUser?.photoURL || currentUser?.avatar || undefined,
      userRole: currentUser?.role || 'Seeker',
      text: textToSend,
      createdAt: new Date().toISOString(),
      likesCount: 0
    };

    // Optimistic local state update
    setComments(prev => [...prev.filter(c => c.id !== unifiedCommentId), newCommentObj]);
    setReplyText('');
    setHasSentReply(true);

    if (onStoryCommented) {
      onStoryCommented(currentStory.id, comments.length + 1);
    }

    if (addHasanat) addHasanat(10);

    setTimeout(() => {
      setHasSentReply(false);
    }, 2500);

    // Auto-scroll comments list to bottom
    setTimeout(() => {
      if (commentsScrollRef.current) {
        commentsScrollRef.current.scrollTop = commentsScrollRef.current.scrollHeight;
      }
    }, 100);

    // Persist to local cache
    const cacheKey = `sanctuary_story_comments_${currentStory.id}`;
    try {
      const cached = localStorage.getItem(cacheKey);
      const list = cached ? JSON.parse(cached) : [];
      list.push(newCommentObj);
      localStorage.setItem(cacheKey, JSON.stringify(list));
    } catch {}

    // Synchronize to both REST & Firestore Sub-Collection with unified ID so all users see comments
    try {
      restDbClient.addStoryComment(currentStory.id, {
        id: unifiedCommentId,
        text: textToSend,
        userId: newCommentObj.userId,
        userName: newCommentObj.userName,
        userAvatar: newCommentObj.userAvatar,
        userRole: newCommentObj.userRole
      }).catch(() => {});

      if (!currentUser?.isRest) {
        const commentDocRef = doc(db, 'stories', currentStory.id, 'comments', unifiedCommentId);
        await setDoc(commentDocRef, {
          storyId: currentStory.id,
          userId: newCommentObj.userId,
          userName: newCommentObj.userName,
          userAvatar: newCommentObj.userAvatar || null,
          userRole: newCommentObj.userRole || null,
          text: textToSend,
          createdAt: serverTimestamp(),
          likesCount: 0
        });

        try {
          const storyDocRef = doc(db, 'stories', currentStory.id);
          await updateDoc(storyDocRef, {
            commentsCount: increment(1)
          });
        } catch {}
      }
    } catch (err) {
      console.warn("Firestore story comment write fallback:", err);
    } finally {
      setIsSubmittingComment(false);
    }
  };

  // Delete a comment from the sub-collection
  const handleDeleteComment = async (commentId: string) => {
    if (!currentStory?.id) return;
    setComments(prev => prev.filter(c => c.id !== commentId));
    
    // Update local cache
    const cacheKey = `sanctuary_story_comments_${currentStory.id}`;
    try {
      const cached = localStorage.getItem(cacheKey);
      if (cached) {
        const list = JSON.parse(cached).filter((c: StoryComment) => c.id !== commentId);
        localStorage.setItem(cacheKey, JSON.stringify(list));
      }
    } catch {}

    try {
      if (!commentId.startsWith('local_')) {
        const commentDocRef = doc(db, 'stories', currentStory.id, 'comments', commentId);
        await deleteDoc(commentDocRef);
        
        try {
          const storyDocRef = doc(db, 'stories', currentStory.id);
          await updateDoc(storyDocRef, {
            commentsCount: increment(-1)
          });
        } catch {}
      }
    } catch (err) {
      console.warn("Failed to delete story comment from Firestore:", err);
    }
  };

  const handleDelete = () => {
    if (onDeleteStory && currentStory) {
      onDeleteStory(currentStory.id);
      setShowDeleteConfirm(false);
      if (stories.length <= 1) {
        onClose();
      } else {
        handleNext();
      }
    }
  };

  const totalCommentsCount = comments.length > 0 ? comments.length : (currentStory.commentsCount || 0);
  const currentViews = Math.max(localViewsCount[currentStory.id] || 0, currentStory.viewsCount || 0);

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[300] flex items-center justify-center bg-black/95 backdrop-blur-xl select-none">
        {/* Backdrop Close Click Area */}
        <div className="absolute inset-0" onClick={onClose} />

        {/* Story Card Container */}
        <div 
          className="relative w-full h-full sm:h-[92vh] sm:max-w-md sm:rounded-[2.8rem] overflow-hidden bg-slate-950 shadow-2xl border border-white/10 flex flex-col justify-between z-10"
          onMouseDown={() => !isCommentsDrawerOpen && setIsPaused(true)}
          onMouseUp={() => !isCommentsDrawerOpen && setIsPaused(false)}
          onTouchStart={() => !isCommentsDrawerOpen && setIsPaused(true)}
          onTouchEnd={() => !isCommentsDrawerOpen && setIsPaused(false)}
        >
          {/* Background Story Image */}
          <div className="absolute inset-0 bg-slate-950">
            <img
              src={currentStory.mediaUrl}
              alt={currentStory.caption || 'Story visual'}
              className="w-full h-full object-cover object-center"
            />
            {/* Top & Bottom Dark Gradients for contrast */}
            <div className="absolute inset-0 bg-gradient-to-b from-black/85 via-transparent to-black/95 pointer-events-none" />
          </div>

          {/* Left & Right Tap Zones for Fast Navigation (active only when comments drawer is closed) */}
          {!isCommentsDrawerOpen && (
            <div className="absolute inset-y-16 inset-x-0 flex pointer-events-auto">
              <div 
                className="w-1/3 h-full cursor-pointer"
                onClick={(e) => {
                  e.stopPropagation();
                  handlePrev();
                }}
              />
              <div 
                className="w-2/3 h-full cursor-pointer"
                onClick={(e) => {
                  e.stopPropagation();
                  handleNext();
                }}
              />
            </div>
          )}

          {/* TOP SECTION: Segmented Progress Bars & Author Header */}
          <div className="relative z-20 p-4 sm:p-5 space-y-3 pointer-events-auto">
            {/* Segmented Progress Bars */}
            <div className="flex items-center gap-1.5 w-full">
              {stories.map((s, idx) => (
                <div 
                  key={s.id || idx}
                  className="flex-1 h-1 bg-white/20 rounded-full overflow-hidden backdrop-blur-md"
                >
                  <div
                    className="h-full bg-gradient-to-r from-emerald-400 to-amber-300 rounded-full transition-all duration-75"
                    style={{
                      width: idx < currentIndex ? '100%' : idx === currentIndex ? `${progress}%` : '0%'
                    }}
                  />
                </div>
              ))}
            </div>

            {/* Author Info Bar */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                {/* Radiant Avatar Ring */}
                <div className={`w-11 h-11 rounded-full p-[2.5px] bg-gradient-to-tr ${ringGradient} shadow-lg relative`}>
                  <div className="w-full h-full rounded-full overflow-hidden bg-slate-950 flex items-center justify-center font-black text-amber-300 text-sm">
                    {currentStory.userAvatar ? (
                      <img src={currentStory.userAvatar} alt={currentStory.userName} className="w-full h-full object-cover" />
                    ) : (
                      currentStory.userName ? currentStory.userName[0].toUpperCase() : 'U'
                    )}
                  </div>
                  <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-400 rounded-full border-2 border-slate-950 shadow-sm" />
                </div>

                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-black text-white drop-shadow">
                      {currentStory.userName}
                    </span>
                    {currentStory.userRole && (
                      <span className="px-2 py-0.5 rounded-md bg-emerald-500/30 border border-emerald-500/30 text-emerald-300 text-[10px] font-black uppercase tracking-wider">
                        {currentStory.userRole}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2 text-[11px] text-slate-300 tabular-nums">
                    <span>{currentStory.timeDisplay || 'Recently'}</span>
                    <span aria-hidden="true">·</span>
                    <span className="text-amber-300 font-bold">{currentStory.category || 'Reflection'}</span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1 text-emerald-300 font-bold" title="Users who viewed this story">
                      <Eye size={11} />
                      <span>{currentViews.toLocaleString()}</span>
                    </span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-1.5">
                {isAuthor && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setShowDeleteConfirm(true);
                    }}
                    className="w-9 h-9 rounded-full bg-red-500/20 hover:bg-red-500/40 text-red-300 flex items-center justify-center transition-all cursor-pointer border border-red-500/30"
                    title="Delete your story"
                  >
                    <Trash2 size={16} />
                  </button>
                )}

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onClose();
                  }}
                  className="w-9 h-9 rounded-full bg-black/40 hover:bg-black/60 text-white flex items-center justify-center transition-all cursor-pointer border border-white/10"
                >
                  <X size={18} />
                </button>
              </div>
            </div>
          </div>

          {/* Delete Confirmation Sheet inside Story */}
          <AnimatePresence>
            {showDeleteConfirm && (
              <div 
                className="absolute inset-0 z-40 flex items-center justify-center p-6 bg-black/90 backdrop-blur-md"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="bg-slate-900 border border-red-500/30 p-6 rounded-3xl max-w-xs w-full text-center space-y-4 shadow-2xl">
                  <div className="w-12 h-12 rounded-2xl bg-red-500/20 text-red-400 mx-auto flex items-center justify-center">
                    <Trash2 size={24} />
                  </div>
                  <h4 className="text-base font-black text-white">Delete Spiritual Story?</h4>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    This 24h spiritual moment will be permanently removed from the Ummah feed.
                  </p>
                  <div className="flex gap-2">
                    <button
                      onClick={handleDelete}
                      className="flex-1 py-2.5 rounded-xl bg-red-500 hover:bg-red-400 text-white font-black text-xs transition-all cursor-pointer"
                    >
                      Delete
                    </button>
                    <button
                      onClick={() => setShowDeleteConfirm(false)}
                      className="flex-1 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-slate-300 font-bold text-xs transition-all cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
            )}
          </AnimatePresence>

          {/* 💬 INTERACTIVE STORY COMMENTS SUB-COLLECTION DRAWER */}
          <AnimatePresence>
            {isCommentsDrawerOpen && (
              <motion.div
                initial={{ y: '100%', opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: '100%', opacity: 0 }}
                transition={{ type: 'spring', damping: 26, stiffness: 280 }}
                className="absolute inset-x-0 bottom-0 z-30 max-h-[72%] h-[480px] bg-slate-950/95 backdrop-blur-2xl rounded-t-[2.2rem] border-t border-white/20 shadow-2xl flex flex-col pointer-events-auto"
                onClick={(e) => e.stopPropagation()}
              >
                {/* Comments Header Bar */}
                <div className="p-4 border-b border-white/10 flex items-center justify-between shrink-0">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                      <MessageCircle size={15} />
                    </div>
                    <div>
                      <h4 className="text-xs font-black uppercase text-white tracking-wider">
                        Story Comments
                      </h4>
                      <p className="text-[10px] text-slate-400">
                        {comments.length} reflections & Duas synced in real-time
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => setIsCommentsDrawerOpen(false)}
                    className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-slate-300 flex items-center justify-center transition-all cursor-pointer"
                    title="Close Comments"
                  >
                    <ChevronDown size={18} />
                  </button>
                </div>

                {/* Quick Dua Preset Chips */}
                <div className="px-4 py-2.5 flex items-center gap-2 overflow-x-auto no-scrollbar border-b border-white/5 shrink-0 bg-slate-900/50">
                  {QUICK_DUA_CHIPS.map((chip, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleSendComment(undefined, chip)}
                      className="px-2.5 py-1 rounded-full bg-white/5 hover:bg-emerald-500/20 hover:border-emerald-500/40 border border-white/10 text-[11px] font-bold text-slate-200 hover:text-emerald-300 transition-all shrink-0 cursor-pointer"
                    >
                      {chip}
                    </button>
                  ))}
                </div>

                {/* Comments List Area */}
                <div 
                  ref={commentsScrollRef}
                  className="flex-1 overflow-y-auto p-4 space-y-3 overscroll-contain"
                >
                  {comments.length === 0 ? (
                    <div className="flex flex-col items-center justify-center text-center h-full py-8 space-y-2 text-slate-400">
                      <div className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-emerald-400">
                        <MessageSquare size={20} />
                      </div>
                      <p className="text-xs font-bold text-slate-300">No comments yet</p>
                      <p className="text-[11px] text-slate-500 max-w-[200px]">
                        Be the first to share a Dua or reflection for {currentStory.userName.split(' ')[0]}!
                      </p>
                    </div>
                  ) : (
                    comments.map((comment) => {
                      const isCommentAuthor = currentUser && (
                        currentUser.uid === comment.userId ||
                        isAdmin
                      );

                      return (
                        <div key={comment.id} className="flex items-start gap-2.5 group">
                          {/* User Avatar */}
                          <div className="w-8 h-8 rounded-full overflow-hidden bg-slate-900 border border-white/20 shrink-0 flex items-center justify-center font-bold text-amber-300 text-xs">
                            {comment.userAvatar ? (
                              <img src={comment.userAvatar} alt={comment.userName} className="w-full h-full object-cover" />
                            ) : (
                              comment.userName ? comment.userName[0].toUpperCase() : 'U'
                            )}
                          </div>

                          {/* Comment Bubble */}
                          <div className="flex-1 bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl p-3 space-y-1 transition-all">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-1.5">
                                <span className="text-[11px] font-black text-white">
                                  {comment.userName}
                                </span>
                                {comment.userRole && (
                                  <span className="px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-300 text-[9px] font-bold uppercase">
                                    {comment.userRole}
                                  </span>
                                )}
                              </div>

                              {isCommentAuthor && (
                                <button
                                  onClick={() => handleDeleteComment(comment.id)}
                                  className="text-slate-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity p-1 cursor-pointer"
                                  title="Delete comment"
                                >
                                  <Trash2 size={12} />
                                </button>
                              )}
                            </div>

                            <p className="text-xs text-slate-200 font-medium leading-relaxed break-words">
                              {comment.text}
                            </p>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                {/* Comment Input Footer */}
                <div className="p-3 border-t border-white/10 bg-slate-950/90 shrink-0">
                  <form onSubmit={handleSendComment} className="flex items-center gap-2">
                    <div className="flex-1 bg-white/5 border border-white/15 focus-within:border-emerald-400 rounded-full px-3.5 py-2 flex items-center gap-2">
                      <input
                        type="text"
                        placeholder={`Add reflection for ${currentStory.userName.split(' ')[0]}...`}
                        value={replyText}
                        onChange={(e) => setReplyText(e.target.value)}
                        onFocus={() => setIsPaused(true)}
                        className="w-full bg-transparent text-xs text-white placeholder:text-slate-500 outline-none"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={!replyText.trim() || isSubmittingComment}
                      className="w-9 h-9 rounded-full bg-emerald-500 hover:bg-emerald-400 disabled:opacity-30 text-slate-950 flex items-center justify-center transition-all shadow-lg cursor-pointer shrink-0 font-bold"
                    >
                      <Send size={15} className="ml-0.5" />
                    </button>
                  </form>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* BOTTOM SECTION: Reflection Caption, Quran Ref & Interactive Bar */}
          <div className="relative z-20 p-5 space-y-3 pointer-events-auto">
            {/* Story Reflection Panel */}
            <div className="bg-slate-950/80 backdrop-blur-xl border border-white/15 rounded-3xl p-4 space-y-2 shadow-2xl">
              {currentStory.ayahRef && (
                <div className="flex items-center gap-1.5 text-[11px] font-bold text-amber-300 bg-amber-500/10 px-2.5 py-1 rounded-xl border border-amber-500/20 w-fit">
                  <Sparkles size={12} />
                  <span>{currentStory.ayahRef}</span>
                </div>
              )}

              <p className="text-sm text-white font-medium leading-relaxed drop-shadow-sm">
                {currentStory.caption}
              </p>
            </div>

            {/* Interactive Reply and Reaction Bar */}
            <div className="flex items-center gap-2">
              {/* Comment Input Box */}
              <form 
                onSubmit={handleSendComment} 
                className="flex-1 flex items-center bg-black/60 backdrop-blur-lg border border-white/20 rounded-full px-3.5 py-1.5 focus-within:border-emerald-400"
              >
                <input
                  type="text"
                  placeholder={`Comment / Dua to ${currentStory.userName.split(' ')[0]}...`}
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  onFocus={() => setIsPaused(true)}
                  onBlur={() => !isCommentsDrawerOpen && setIsPaused(false)}
                  className="flex-1 bg-transparent text-xs text-white placeholder-slate-400 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={!replyText.trim() || isSubmittingComment}
                  className="p-1.5 rounded-full text-emerald-400 hover:text-emerald-300 disabled:opacity-30 cursor-pointer transition-all"
                  title="Post comment"
                >
                  <Send size={15} />
                </button>
              </form>

              {/* 💬 Open Comments Drawer Button with Live Sub-collection Count Badge */}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setIsCommentsDrawerOpen(prev => !prev);
                }}
                className={`flex items-center gap-1.5 px-3 py-2.5 rounded-full backdrop-blur-lg border transition-all cursor-pointer ${
                  isCommentsDrawerOpen
                    ? 'bg-emerald-500/20 border-emerald-500/60 text-emerald-300'
                    : 'bg-black/60 border-white/20 text-slate-300 hover:text-white hover:border-white/40'
                }`}
                title="View & add comments"
              >
                <MessageSquare size={16} />
                <span className="text-xs font-black">{totalCommentsCount}</span>
              </button>

              {/* Ameen / Heart Button */}
              <button
                onClick={handleLike}
                className={`flex items-center gap-1.5 px-3.5 py-2.5 rounded-full backdrop-blur-lg border transition-all cursor-pointer ${
                  isLiked 
                    ? 'bg-rose-500/20 border-rose-500/60 text-rose-400 scale-105 shadow-lg shadow-rose-500/20' 
                    : 'bg-black/60 border-white/20 text-slate-300 hover:text-white hover:border-white/40'
                }`}
                title="Send Ameen Heart"
              >
                <Heart size={16} className={isLiked ? 'fill-rose-500 text-rose-500' : ''} />
                <span className="text-xs font-black">{currentLikes}</span>
              </button>
            </div>

            {/* Reply Success Toast */}
            {hasSentReply && (
              <div className="bg-emerald-500 text-slate-950 px-3 py-1.5 rounded-xl text-center text-xs font-black shadow-lg flex items-center justify-center gap-1.5 animate-bounce">
                <Check size={14} />
                <span>Comment & Dua synced (+10 Hasanat!)</span>
              </div>
            )}
          </div>
        </div>

        {/* Desktop Left / Right Navigation Chevrons */}
        {currentIndex > 0 && !isCommentsDrawerOpen && (
          <button
            onClick={handlePrev}
            className="hidden sm:flex absolute left-8 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white/10 hover:bg-white/20 text-white items-center justify-center backdrop-blur-md border border-white/10 transition-all cursor-pointer"
          >
            <ChevronLeft size={24} />
          </button>
        )}

        {currentIndex < stories.length - 1 && !isCommentsDrawerOpen && (
          <button
            onClick={handleNext}
            className="hidden sm:flex absolute right-8 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white/10 hover:bg-white/20 text-white items-center justify-center backdrop-blur-md border border-white/10 transition-all cursor-pointer"
          >
            <ChevronRight size={24} />
          </button>
        )}
      </div>
    </AnimatePresence>
  );
};

