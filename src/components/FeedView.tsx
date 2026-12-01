import { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Heart, 
  MessageCircle, 
  Share2, 
  MoreHorizontal, 
  Send, 
  Image as ImageIcon, 
  Sparkles, 
  User, 
  Trash2,
  X,
  CheckCircle2,
  Bookmark,
  ShieldCheck,
  AlertCircle,
  TrendingUp,
  Hash,
  ArrowUp,
  ArrowDown,
  BookOpen,
  MessageSquare,
  HandHeart,
  Users,
  Compass,
  Trophy,
  Filter,
  Flag,
  Copy,
  Check,
  Smile,
  SmilePlus,
  Flame,
  SunMedium,
  Globe,
  Lock,
  Plus,
  SlidersHorizontal,
  ChevronDown,
  ChevronUp,
  Play,
  Film,
  Minimize2,
  Maximize2,
  RotateCcw,
  Smartphone,
  Eye,
  Clock,
  GraduationCap,
  Upload,
  Download,
  RefreshCw,
  Layers,
  Bell,
  Pin,
  Quote,
  Award,
  ThumbsUp,
  Camera,
  UserPlus,
  UserCheck,
  UserMinus,
  Rss,
  HeartHandshake
} from 'lucide-react';
import { doc, collection, addDoc, onSnapshot, query, orderBy, serverTimestamp, updateDoc, deleteDoc, increment, where, setDoc, getDocs, db } from '../lib/sanctuaryStore.ts';
import { auth } from '../lib/sanctuaryAuth.ts';
import { restDbClient } from '../lib/restDbClient.ts';
import { handleFirestoreError, OperationType } from '../lib/utils.ts';
import PremiumGateway from './PremiumGateway';
import CreatePostModal, { CreatePostPayload, PostPrivacy } from './CreatePostModal';
import ReportPostModal from './ReportPostModal.tsx';
import { IslamicWisdomService, IslamicTeachingItem, DEFAULT_ISLAMIC_TEACHINGS, compressImageFile, ISLAMIC_IMAGE_PRESETS } from '../services/islamicWisdomService.ts';
import { AdminConfigService } from '../services/adminConfigService.ts';
import { MediaLightboxModal, LightboxMediaItem } from './MediaLightboxModal';
import { notificationService } from '../services/notificationService.ts';
import { UserStory } from '../types.ts';
import { CreateStoryModal } from './CreateStoryModal.tsx';
import { StoryViewerModal } from './StoryViewerModal.tsx';
import { SpiritualStoriesSection } from './SpiritualStoriesSection.tsx';
import { YoutubeBroadcastService } from '../services/youtubeBroadcastService.ts';

const SIDEBAR_TOPICS = [
  { name: 'General & Life', icon: SmilePlus },
  { name: 'How I Feel', icon: Heart },
  { name: 'Spiritual Reminders', icon: Sparkles },
  { name: 'Quran & Tafsir', icon: BookOpen },
  { name: 'Hadith Studies', icon: ShieldCheck },
  { name: 'Halal Lifestyle', icon: Users },
  { name: 'Gratitude & Joy', icon: SunMedium },
  { name: 'Charity & Relief', icon: HandHeart }
];

const TRENDING_DUAS = [
  { title: 'Dua for Peace of Heart', text: 'Ala bi-dhikrillahi tatma\'innul-quloob' },
  { title: 'Dua for Relief & Ease', text: 'Ya Hayyu Ya Qayyum bi-rahmatika astagheeth' },
  { title: 'Dua for Knowledge & Strength', text: 'Rabbi Zidni Ilma wa arzuqni fahma' }
];

export const TRENDING_HASHTAGS = [
  { tag: '#Alhamdulillah', label: 'Alhamdulillah', count: '0', icon: '🤲' },
  { tag: '#QuranReflection', label: 'Quran Reflection', count: '0', icon: '📖' },
  { tag: '#DailyDua', label: 'Daily Dua', count: '0', icon: '✨' },
  { tag: '#JummahMubarak', label: 'Jummah Mubarak', count: '0', icon: '🕌' },
  { tag: '#Tawakkul', label: 'Tawakkul & Trust', count: '0', icon: '🌿' },
  { tag: '#SeekForgiveness', label: 'Istighfar', count: '0', icon: '💧' },
  { tag: '#FajrClub', label: 'Fajr Club', count: '0', icon: '🌅' },
  { tag: '#DuaForPalestine', label: 'Dua for Palestine', count: '0', icon: '🇵🇸' },
  { tag: '#HalalLiving', label: 'Halal Living', count: '0', icon: '🕊️' },
  { tag: '#SunnahHabits', label: 'Sunnah Habits', count: '0', icon: '🌱' }
];

export const QUICK_ISLAMIC_REACTIONS = [
  { label: '🤲 Ameen ya Rabb', text: 'Ameen ya Rabb al-Alameen 🤲' },
  { label: '✨ BarakAllahu Feek', text: 'BarakAllahu feekum for this sacred reminder 🌿' },
  { label: '📖 JazakAllahu Khayran', text: 'JazakAllahu Khayran for sharing this beneficial pearl ✨' },
  { label: '💫 SubhanAllah', text: 'SubhanAllah, this touched my heart deeply 🤍' },
  { label: '🌱 MashaAllah', text: 'MashaAllah, beautifully written and beneficial 🌸' },
  { label: '🕊️ May Allah ease your heart', text: 'May Allah grant you ease, peace, and immense barakah 🤲' }
];

export const ISLAMIC_CALLIGRAPHY_SYMBOLS = [
  { symbol: 'ﷺ', label: 'Salawat on Prophet' },
  { symbol: 'ﷻ', label: 'Jalla Jalaluh' },
  { symbol: 'رضي الله عنه', label: 'Radiyallahu Anhu' },
  { symbol: 'رحمه الله', label: 'Rahimahullah' },
  { symbol: '🤲', label: 'Dua' },
  { symbol: '✨', label: 'Noor' },
  { symbol: '📖', label: 'Quran' },
  { symbol: '🕌', label: 'Masjid' },
  { symbol: '🌿', label: 'Peace' },
  { symbol: '🤍', label: 'Pure Heart' },
  { symbol: '📿', label: 'Tasbih' },
  { symbol: '🕊️', label: 'Salam' }
];

export const SPIRITUAL_COMMENT_IMAGE_PRESETS = [
  { 
    id: 'preset-quran',
    label: '📖 Quran Tajweed & Notes', 
    category: 'Quran Reflection',
    tag: '#QuranStudy',
    url: 'https://images.unsplash.com/photo-1609599006353-e629aaabfeae?auto=format&fit=crop&q=80&w=1000',
    caption: 'My sacred Quran reflection & notes 📖✨'
  },
  { 
    id: 'preset-masjid',
    label: '🕌 Jumu\'ah Masjid Prayer', 
    category: 'Masjid Gathering',
    tag: '#MasjidCommunity',
    url: 'https://images.unsplash.com/photo-1542810634-71277d95dcbb?auto=format&fit=crop&q=80&w=1000',
    caption: 'Blessed Jumu\'ah gathering at the mosque 🕌🕊️'
  },
  { 
    id: 'preset-adhkar',
    label: '📿 Morning/Evening Adhkar Corner', 
    category: 'Dhikr & Tasbih',
    tag: '#DhikrHabits',
    url: 'https://images.unsplash.com/photo-1532012197267-da84d127e765?auto=format&fit=crop&q=80&w=1000',
    caption: 'Tranquil dhikr and tasbih corner 📿🌿'
  },
  { 
    id: 'preset-kaaba',
    label: '🕋 Sacred Kaaba & Tawaf', 
    category: 'Sacred Sanctuary',
    tag: '#Umrah',
    url: 'https://images.unsplash.com/photo-1564769625905-50e93615e769?auto=format&fit=crop&q=80&w=1000',
    caption: 'May Allah invite us all to His sacred House 🕋🤲'
  },
  { 
    id: 'preset-fajr',
    label: '🌅 Fajr Dawn & Tahajjud', 
    category: 'Dawn Prayer',
    tag: '#FajrClub',
    url: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&q=80&w=1000',
    caption: 'The serenity of Fajr dawn prayer 🌅✨'
  },
  { 
    id: 'preset-dua',
    label: '🤲 Heartfelt Dua & Peace', 
    category: 'Dua & Tawakkul',
    tag: '#DuaAndPeace',
    url: 'https://images.unsplash.com/photo-1507413245164-6160d8298b31?auto=format&fit=crop&q=80&w=1000',
    caption: 'Heartfelt dua in contemplation 🤲🕊️'
  },
  { 
    id: 'preset-nature',
    label: '🌿 Halal Nature Tadabbur', 
    category: 'Nature Tadabbur',
    tag: '#CreationTadabbur',
    url: 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&q=80&w=1000',
    caption: 'Contemplating the beauty of Allah\'s creation 🌿'
  },
  { 
    id: 'preset-iftar',
    label: '🍲 Community Iftar & Sadaqah', 
    category: 'Hospitality & Charity',
    tag: '#HalalBarakah',
    url: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&q=80&w=1000',
    caption: 'Sharing meals and barakah with loved ones 🍲🤍'
  }
];

export interface Comment {
  id: string;
  userId: string;
  user: string;
  userRole?: 'scholar' | 'hafiz' | 'imam' | 'contributor' | 'member';
  text: string;
  imageUrl?: string;
  imageCaption?: string;
  time: any;
  replyToUser?: string;
  replyToCommentId?: string;
  parentCommentId?: string;
  replies?: Comment[];
  likes?: number;
  hearts?: number;
  ameens?: number;
  userReactions?: Record<string, 'heart' | 'ameen' | 'like'>;
  isPinned?: boolean;
  ayahRef?: string;
}

export interface Poll {
  options: { id: string; text: string; votes: number }[];
  totalVotes: number;
  userSelections?: Record<string, string>; // userId -> optionId
}

export interface Post {
  id: string;
  userId: string;
  user: string;
  isScholar?: boolean;
  content: string;
  caption?: string;
  time?: any;
  timeDisplay?: string;
  supportCount: number;
  reconsiderCount: number;
  userVotes?: Record<string, 'support' | 'reconsider'>;
  comments: Comment[];
  category: string;
  privacy?: PostPrivacy;
  image?: string | null;
  bgStyle?: string;
  filterPreset?: string;
  isFlagged?: boolean;
  isVerified?: boolean;
  approved?: boolean;
  viewsCount?: number;
  poll?: Poll;
}

export const DEFAULT_NOOR_POSTS: Post[] = [];

// Human-readable time ago formatter (e.g. 'just now', '2m ago', '1h ago', '3d ago')
export const formatTimeAgo = (timestamp: any): string => {
  if (!timestamp) return 'Just now';
  let timeMs = 0;
  try {
    if (typeof timestamp === 'number') {
      timeMs = timestamp;
    } else if (typeof timestamp === 'string') {
      const parsed = Date.parse(timestamp);
      timeMs = isNaN(parsed) ? Date.now() : parsed;
    } else if (timestamp?.seconds) {
      timeMs = timestamp.seconds * 1000;
    } else if (timestamp?.toDate && typeof timestamp.toDate === 'function') {
      timeMs = timestamp.toDate().getTime();
    } else if (timestamp instanceof Date) {
      timeMs = timestamp.getTime();
    } else {
      return 'Just now';
    }

    const now = Date.now();
    const diffSeconds = Math.max(0, Math.floor((now - timeMs) / 1000));

    if (diffSeconds < 45) return 'Just now';
    if (diffSeconds < 90) return '1m ago';
    const diffMinutes = Math.floor(diffSeconds / 60);
    if (diffMinutes < 60) return `${diffMinutes}m ago`;
    const diffHours = Math.floor(diffMinutes / 60);
    if (diffHours < 24) return `${diffHours}h ago`;
    const diffDays = Math.floor(diffHours / 24);
    if (diffDays < 7) return `${diffDays}d ago`;
    const diffWeeks = Math.floor(diffDays / 7);
    if (diffWeeks < 4) return `${diffWeeks}w ago`;
    const diffMonths = Math.floor(diffDays / 30);
    if (diffMonths < 12) return `${diffMonths}mo ago`;
    const diffYears = Math.floor(diffDays / 365);
    return `${diffYears}y ago`;
  } catch {
    return 'Just now';
  }
};

// Sound tone for interaction
export function ExpandableParagraph({
  text,
  maxWords = 15,
  className = '',
  isQuote = false,
  readMoreColor = 'text-noor-emerald hover:text-emerald-300'
}: {
  text: string;
  maxWords?: number;
  className?: string;
  isQuote?: boolean;
  readMoreColor?: string;
}) {
  const [isExpanded, setIsExpanded] = useState(false);
  if (!text) return null;

  const words = text.trim().split(/\s+/).filter(Boolean);
  const isLong = words.length > maxWords;

  const displayedWords = isLong && !isExpanded
    ? words.slice(0, maxWords).join(' ') + '...'
    : text;

  return (
    <div className={className}>
      <span>{isQuote ? `"${displayedWords}"` : displayedWords}</span>
      {isLong && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setIsExpanded(prev => !prev);
          }}
          className={`ml-2 inline-flex items-center gap-0.5 font-black text-xs underline cursor-pointer transition-all ${readMoreColor}`}
        >
          {isExpanded ? 'Show less' : 'Read more'}
        </button>
      )}
    </div>
  );
}

const playHapticAudio = (type: 'like' | 'publish' | 'swipe') => {
  try {
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    const now = ctx.currentTime;
    if (type === 'like') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(440, now);
      osc.frequency.exponentialRampToValueAtTime(880, now + 0.12);
      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
      osc.start(now);
      osc.stop(now + 0.2);
    } else if (type === 'publish') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(523.25, now); // C5
      osc.frequency.setValueAtTime(659.25, now + 0.08); // E5
      osc.frequency.setValueAtTime(783.99, now + 0.16); // G5
      gain.gain.setValueAtTime(0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
      osc.start(now);
      osc.stop(now + 0.4);
    } else if (type === 'swipe') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(320, now);
      osc.frequency.exponentialRampToValueAtTime(480, now + 0.08);
      gain.gain.setValueAtTime(0.06, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
      osc.start(now);
      osc.stop(now + 0.1);
    }
  } catch {}
};

export default function FeedView({ 
  addHasanat, 
  isPremium,
  onShowPremium 
}: { 
  addHasanat?: (amount: number) => void;
  isPremium: boolean;
  onShowPremium: () => void;
}) {
  const [posts, setPosts] = useState<Post[]>([]);
  const [activeCategory, setActiveCategory] = useState('All');
  const [selectedHashtag, setSelectedHashtag] = useState<string | null>(null);
  const [privacyFilter, setPrivacyFilter] = useState<'all' | 'public' | 'friends'>('all');
  const [isScholarMode, setIsScholarMode] = useState(false);
  const [loading, setLoading] = useState(true);
  
  // View mode: standard social stream or full card swipe player
  const [feedViewMode, setFeedViewMode] = useState<'stream' | 'reels'>('stream');
  const [reelsActiveIndex, setReelsActiveIndex] = useState(0);

  // Create Post Modal State
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  // Report Post Modal State
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [selectedPostForReport, setSelectedPostForReport] = useState<Post | null>(null);

  // Inline Quick Compose state
  const [inlineContent, setInlineContent] = useState('');
  const [inlineCategory, setInlineCategory] = useState('How I Feel');

  // Comment state
  const [activePostComment, setActivePostComment] = useState<{ postId: string, text: string } | null>(null);
  const [expandedCommentsPostId, setExpandedCommentsPostId] = useState<string | null>(null);
  const [replyingTo, setReplyingTo] = useState<{ postId: string; parentCommentId: string; commentId: string; userName: string } | null>(null);
  const [replyText, setReplyText] = useState('');
  const [copiedCommentId, setCopiedCommentId] = useState<string | null>(null);
  const [activeIslamicToolbarPostId, setActiveIslamicToolbarPostId] = useState<string | null>(null);

  // 📷 NoorTalk Comment Image Attachment & Selection Tool State
  const [commentImageAttachment, setCommentImageAttachment] = useState<{
    postId: string;
    imageUrl: string;
    caption?: string;
    category?: string;
    tag?: string;
  } | null>(null);

  const [replyImageAttachment, setReplyImageAttachment] = useState<{
    postId: string;
    commentId: string;
    imageUrl: string;
    caption?: string;
    category?: string;
    tag?: string;
  } | null>(null);

  const [activePhotoPicker, setActivePhotoPicker] = useState<{
    postId: string;
    commentId?: string;
    isReply: boolean;
  } | null>(null);

  const [photoPickerTab, setPhotoPickerTab] = useState<'presets' | 'upload' | 'url'>('presets');
  const [customPhotoUrl, setCustomPhotoUrl] = useState<string>('');
  const [isProcessingCommentImage, setIsProcessingCommentImage] = useState<boolean>(false);

  // Confirmation state
  const [confirmAction, setConfirmAction] = useState<{ type: 'delete' | 'report' | 'delete_comment', id: string, commentId?: string, parentCommentId?: string, title: string, message: string } | null>(null);
  const [openPostMenuId, setOpenPostMenuId] = useState<string | null>(null);
  const [copiedPostId, setCopiedPostId] = useState<string | null>(null);
  const [bookmarkedPosts, setBookmarkedPosts] = useState<Record<string, boolean>>({});

  // 🌟 Follows & Creator Subscriptions State (real live data only)
  const [followedUserIds, setFollowedUserIds] = useState<Set<string>>(() => {
    try {
      const saved = localStorage.getItem('sanctuary_followed_creators');
      return saved ? new Set(JSON.parse(saved)) : new Set<string>();
    } catch (e) {
      return new Set<string>();
    }
  });

  const [followerCounts, setFollowerCounts] = useState<Record<string, number>>({});
  const userFollowsIdsRef = useRef<Set<string>>(new Set());
  const followsIdsRef = useRef<Set<string>>(new Set());

  // Selected author profile modal state
  const [selectedAuthorProfile, setSelectedAuthorProfile] = useState<{
    id?: string;
    name: string;
    isScholar?: boolean;
    isVerified?: boolean;
    avatarLetter?: string;
  } | null>(null);

  // 🌟 Real-Time User Spiritual Stories & Moments State
  const [userStories, setUserStories] = useState<UserStory[]>([]);
  const [isCreateStoryModalOpen, setIsCreateStoryModalOpen] = useState<boolean>(false);
  const [activeStoryViewerIndex, setActiveStoryViewerIndex] = useState<number | null>(null);
  const [seenStoryIds, setSeenStoryIds] = useState<Set<string>>(() => {
    try {
      const raw = localStorage.getItem('sanctuary_seen_stories');
      return raw ? new Set(JSON.parse(raw)) : new Set();
    } catch (e) {
      return new Set();
    }
  });

  // Animations & Feedback
  const [publishSuccessMessage, setPublishSuccessMessage] = useState<string | null>(null);
  const [heartPops, setHeartPops] = useState<Record<string, boolean>>({});
  const [dragActionNotice, setDragActionNotice] = useState<{ id: string; action: 'like' | 'bookmark' } | null>(null);
  const lastTapTimesRef = useRef<Record<string, number>>({});
  const viewedPostsRef = useRef<Set<string>>(
    (() => {
      try {
        const raw = sessionStorage.getItem('sanctuary_viewed_posts');
        return raw ? new Set<string>(JSON.parse(raw)) : new Set<string>();
      } catch {
        return new Set<string>();
      }
    })()
  );
  const restStoriesRef = useRef<UserStory[]>([]);
  const firestoreStoriesRef = useRef<UserStory[]>([]);
  const reelsContainerRef = useRef<HTMLDivElement | null>(null);
  const [reelsCommentsPostId, setReelsCommentsPostId] = useState<string | null>(null);
  const [reelsFullscreen, setReelsFullscreen] = useState<boolean>(false);

  // 🖼️ Universal Media Lightbox Expansion State
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [lightboxMediaItems, setLightboxMediaItems] = useState<LightboxMediaItem[]>([]);
  const [lightboxIndex, setLightboxIndex] = useState(0);

  const openPostMediaLightbox = (post: Post) => {
    if (!post.image) return;
    const items: LightboxMediaItem[] = filteredPosts
      .filter(p => p.image)
      .map(p => ({
        url: p.image!,
        author: p.user || 'Community Member',
        authorId: p.userId,
        isScholar: p.isScholar,
        isVerified: p.isVerified,
        caption: p.caption || p.content || undefined,
        title: p.category ? `${p.category} Reflection` : undefined,
        timestamp: p.timeDisplay || (p.time?.toDate ? formatTimeAgo(p.time) : undefined),
        postId: p.id,
        supportCount: p.supportCount,
        reconsiderCount: p.reconsiderCount,
        comments: p.comments || [],
        userVotes: p.userVotes,
        category: p.category,
        privacy: p.privacy
      }));
    const targetIdx = items.findIndex(item => item.url === post.image);
    setLightboxMediaItems(items.length > 0 ? items : [{
      url: post.image,
      caption: post.caption || post.content,
      author: post.user,
      authorId: post.userId,
      isScholar: post.isScholar,
      isVerified: post.isVerified,
      postId: post.id,
      supportCount: post.supportCount,
      reconsiderCount: post.reconsiderCount,
      comments: post.comments || [],
      userVotes: post.userVotes,
      category: post.category,
      privacy: post.privacy
    }]);
    setLightboxIndex(targetIdx >= 0 ? targetIdx : 0);
    setIsLightboxOpen(true);
  };

  // Sync lightbox media items comments and stats if posts update while lightbox is open
  useEffect(() => {
    if (isLightboxOpen && lightboxMediaItems.length > 0) {
      setLightboxMediaItems(prev => prev.map(item => {
        if (!item.postId) return item;
        const matchingPost = posts.find(p => p.id === item.postId);
        if (!matchingPost) return item;
        return {
          ...item,
          supportCount: matchingPost.supportCount,
          reconsiderCount: matchingPost.reconsiderCount,
          comments: matchingPost.comments || [],
          userVotes: matchingPost.userVotes
        };
      }));
    }
  }, [posts, isLightboxOpen]);

  const openTeachingMediaLightbox = (teaching: IslamicTeachingItem) => {
    setLightboxMediaItems([{
      url: teaching.imageUrl,
      title: teaching.title,
      caption: teaching.content,
      author: `${teaching.category.replace('_', ' ').toUpperCase()} • ${teaching.scholarOrSource || teaching.scholar || 'Prophetic Guidance'}`
    }]);
    setLightboxIndex(0);
    setIsLightboxOpen(true);
  };

  const openCommentMediaLightbox = (imageUrl: string, author: string, caption?: string, text?: string) => {
    setLightboxMediaItems([{
      url: imageUrl,
      title: 'Spiritual Activity Reflection',
      caption: caption || text || undefined,
      author: `${author} • Noor Talk Reflection`
    }]);
    setLightboxIndex(0);
    setIsLightboxOpen(true);
  };

  const handleCommentPhotoFile = async (file: File, postId: string, commentId?: string, isReply: boolean = false) => {
    if (!file) return;
    try {
      setIsProcessingCommentImage(true);
      const dataUrl = await compressImageFile(file, 1000, 0.82);
      if (isReply && commentId) {
        setReplyImageAttachment({
          postId,
          commentId,
          imageUrl: dataUrl,
          caption: 'Spiritual activity reflection 📸',
          category: 'Spiritual Activity'
        });
      } else {
        setCommentImageAttachment({
          postId,
          imageUrl: dataUrl,
          caption: 'Spiritual activity reflection 📸',
          category: 'Spiritual Activity'
        });
      }
      setActivePhotoPicker(null);
      setPublishSuccessMessage("📸 Spiritual activity photo attached (+15 Hasanat)!");
      setTimeout(() => setPublishSuccessMessage(null), 3000);
    } catch (err: any) {
      alert("Image processing failed: " + (err.message || 'Unknown error'));
    } finally {
      setIsProcessingCommentImage(false);
    }
  };

  const handleSelectPresetPhoto = (preset: typeof SPIRITUAL_COMMENT_IMAGE_PRESETS[0], postId: string, commentId?: string, isReply: boolean = false) => {
    playHapticAudio('swipe');
    if (isReply && commentId) {
      setReplyImageAttachment({
        postId,
        commentId,
        imageUrl: preset.url,
        caption: preset.caption,
        category: preset.category,
        tag: preset.tag
      });
    } else {
      setCommentImageAttachment({
        postId,
        imageUrl: preset.url,
        caption: preset.caption,
        category: preset.category,
        tag: preset.tag
      });
    }
    setActivePhotoPicker(null);
    setPublishSuccessMessage(`📸 Attached "${preset.label}" (+15 Hasanat)!`);
    setTimeout(() => setPublishSuccessMessage(null), 3000);
  };

  const handleAttachUrlPhoto = (postId: string, commentId?: string, isReply: boolean = false) => {
    if (!customPhotoUrl.trim()) return;
    if (isReply && commentId) {
      setReplyImageAttachment({
        postId,
        commentId,
        imageUrl: customPhotoUrl.trim(),
        caption: 'Sacred visual reflection 🌿'
      });
    } else {
      setCommentImageAttachment({
        postId,
        imageUrl: customPhotoUrl.trim(),
        caption: 'Sacred visual reflection 🌿'
      });
    }
    setCustomPhotoUrl('');
    setActivePhotoPicker(null);
    setPublishSuccessMessage("📸 Photo attached from web link (+15 Hasanat)!");
    setTimeout(() => setPublishSuccessMessage(null), 3000);
  };

  // 📖 Dedicated Admin-Only Islamic Wisdom Visual Teaching Studio State
  const [showAdminWisdomStudio, setShowAdminWisdomStudio] = useState(false);
  const [adminTeachings, setAdminTeachings] = useState<IslamicTeachingItem[]>(DEFAULT_ISLAMIC_TEACHINGS);
  const [wisdomFilterCategory, setWisdomFilterCategory] = useState<string>('all');
  const [wisdomSearchQuery, setWisdomSearchQuery] = useState<string>('');
  const [adminWisdomTitle, setAdminWisdomTitle] = useState<string>('');
  const [adminWisdomImageUrl, setAdminWisdomImageUrl] = useState<string>('https://images.unsplash.com/photo-1542810634-71277d95dcbb?auto=format&fit=crop&q=80&w=1000');
  const [adminWisdomCategory, setAdminWisdomCategory] = useState<'hadith_pearls' | 'quran_insights' | 'akhlaq_character' | 'daily_reminders' | 'prophetic_sunnah' | 'spirituality'>('spirituality');
  const [adminWisdomContent, setAdminWisdomContent] = useState<string>('');
  const [adminWisdomArabic, setAdminWisdomArabic] = useState<string>('');
  const [adminWisdomScholar, setAdminWisdomScholar] = useState<string>('');
  const [adminWisdomFeatured, setAdminWisdomFeatured] = useState<boolean>(false);
  const [isUploadingWisdom, setIsUploadingWisdom] = useState<boolean>(false);
  const [isCompressingWisdomImg, setIsCompressingWisdomImg] = useState<boolean>(false);
  const [previewingWisdomCard, setPreviewingWisdomCard] = useState<IslamicTeachingItem | null>(null);

  // Subscribe to live Islamic Teachings in Firestore
  useEffect(() => {
    const unsub = IslamicWisdomService.subscribeToTeachings((list) => {
      setAdminTeachings(list);
    });
    return () => unsub();
  }, []);

  const handleAdminWisdomFileChange = async (file: File) => {
    if (!file) return;
    try {
      setIsCompressingWisdomImg(true);
      const dataUrl = await compressImageFile(file, 1280, 0.85);
      setAdminWisdomImageUrl(dataUrl);
      setPublishSuccessMessage("✨ Sacred visual compressed & attached!");
      setTimeout(() => setPublishSuccessMessage(null), 3000);
    } catch (err: any) {
      alert("Image processing failed: " + (err.message || 'Unknown error'));
    } finally {
      setIsCompressingWisdomImg(false);
    }
  };

  const handleAdminPublishWisdomCard = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminWisdomTitle.trim() || !adminWisdomContent.trim()) {
      alert("Please provide a title and teaching explanation.");
      return;
    }

    setIsUploadingWisdom(true);
    const activeUser = getActiveUser();
    const res = await IslamicWisdomService.addTeaching({
      title: adminWisdomTitle.trim(),
      imageUrl: adminWisdomImageUrl.trim(),
      category: adminWisdomCategory,
      arabicText: adminWisdomArabic.trim(),
      content: adminWisdomContent.trim(),
      scholarOrSource: adminWisdomScholar.trim() || 'Islamic Classical Tradition',
      featured: adminWisdomFeatured
    }, activeUser?.displayName || 'Admin');
    setIsUploadingWisdom(false);

    if (res.success) {
      setAdminWisdomTitle('');
      setAdminWisdomArabic('');
      setAdminWisdomContent('');
      setAdminWisdomScholar('');
      setAdminWisdomFeatured(false);
      setPublishSuccessMessage(`✨ Teaching "${adminWisdomTitle}" published to Islamic Wisdom repository!`);
      setTimeout(() => setPublishSuccessMessage(null), 4500);
    } else {
      alert(res.error || "Failed to publish teaching card.");
    }
  };

  const handleAdminDeleteWisdomCard = async (teaching: IslamicTeachingItem) => {
    if (!window.confirm(`Admin: Delete "${teaching.title}" from Islamic Wisdom?`)) return;
    const success = await IslamicWisdomService.deleteTeaching(teaching.id);
    if (success) {
      setPublishSuccessMessage(`🗑️ Removed teaching "${teaching.title}" from Firestore.`);
      setTimeout(() => setPublishSuccessMessage(null), 3500);
    }
  };

  const handleAdminToggleFeaturedWisdomCard = async (teaching: IslamicTeachingItem) => {
    await IslamicWisdomService.toggleFeatured(teaching.id, !!teaching.featured);
    setPublishSuccessMessage(`⭐ ${teaching.featured ? 'Unpinned from' : 'Pinned to'} Islamic Wisdom hero!`);
    setTimeout(() => setPublishSuccessMessage(null), 3000);
  };

  const handleContentTouch = (postId: string) => {
    const now = Date.now();
    const lastTap = lastTapTimesRef.current[postId] || 0;
    if (now - lastTap < 320) {
      handleDoubleTapLike(postId);
      lastTapTimesRef.current[postId] = 0;
    } else {
      lastTapTimesRef.current[postId] = now;
    }
  };

  const getActiveUser = () => {
    if (restDbClient.isLoggedIn()) {
      const u = restDbClient.getUser();
      if (u) {
        return {
          uid: u.uid,
          displayName: u.displayName,
          isRest: true
        };
      }
    }
    if (auth.currentUser) {
      return {
        uid: auth.currentUser.uid,
        displayName: auth.currentUser.displayName || 'Spiritual Soul',
        isRest: false
      };
    }
    const savedEmail = localStorage.getItem('saved-auth-email');
    if (savedEmail) {
      const uid = 'local_' + btoa(savedEmail).replace(/[^a-zA-Z0-9]/g, '').substring(0, 12);
      return {
        uid,
        displayName: savedEmail.split('@')[0],
        isRest: false
      };
    }
    let guestUid = localStorage.getItem('sanctuary_guest_uid');
    if (!guestUid) {
      guestUid = 'guest_' + Math.random().toString(36).substring(2, 9);
      localStorage.setItem('sanctuary_guest_uid', guestUid);
    }
    return {
      uid: guestUid,
      displayName: 'Spiritual Soul',
      isRest: false
    };
  };

  const [authTrigger, setAuthTrigger] = useState(0);

  useEffect(() => {
    const handleAuthUpdate = () => {
      setAuthTrigger(prev => prev + 1);
    };
    window.addEventListener('rest_auth_updated', handleAuthUpdate);
    return () => window.removeEventListener('rest_auth_updated', handleAuthUpdate);
  }, []);

  // Legacy guest auto-login with fixed credentials removed; real accounts register/sign in through AuthView.

  // Fetch Posts from Firestore or REST Cloud Database
  useEffect(() => {
    const activeUser = getActiveUser();
    const useRest = !activeUser || activeUser.isRest || activeUser.uid.startsWith('local_') || activeUser.uid.startsWith('guest_') || activeUser.uid.startsWith('rest_');

    if (useRest) {
      const fetchRestPosts = () => {
        restDbClient.getPosts()
          .then(list => {
            const mapped = list.map(p => ({
              ...p,
              privacy: p.privacy || 'public',
              timeDisplay: p.timeDisplay || (p.time ? new Date(p.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Just now')
            }));
            setPosts(mapped);
            setLoading(false);
          })
          .catch(err => {
            console.warn("Failed to fetch REST posts:", err);
            setPosts([]);
            setLoading(false);
          });
      };

      fetchRestPosts();
      const intervalId = setInterval(fetchRestPosts, 4000);
      return () => clearInterval(intervalId);
    } else {
      const q = query(
        collection(db, 'posts'),
        orderBy('time', 'desc')
      );

      const unsubscribe = onSnapshot(q, (snapshot) => {
        const list = snapshot.docs.map(doc => {
          const data = doc.data();
          return { 
            id: doc.id, 
            privacy: 'public',
            ...data,
            comments: Array.isArray(data.comments) ? data.comments : [],
            timeDisplay: data.time ? new Date(data.time.seconds * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Just now'
          } as any;
        });
        setPosts(list);
        setLoading(false);

        // Auto-expand and scroll to linked discussion if URL has post param or hash
        try {
          const urlParams = new URLSearchParams(window.location.search);
          const targetPostId = urlParams.get('post') || window.location.hash.replace('#post-', '');
          if (targetPostId) {
            setExpandedCommentsPostId(targetPostId);
            setTimeout(() => {
              const el = document.getElementById(`post-${targetPostId}`);
              if (el) {
                el.scrollIntoView({ behavior: 'smooth', block: 'center' });
              }
            }, 500);
          }
        } catch (e) {}
      }, (error) => {
        handleFirestoreError(error, OperationType.LIST, 'posts');
        setLoading(false);
      });

      return () => unsubscribe();
    }
  }, [authTrigger]);

  // 🌟 Real-time Follows & Subscriptions Sync with 'user_follows' & 'follows'
  useEffect(() => {
    const activeUser = getActiveUser();
    if (!activeUser || activeUser.uid.startsWith('local_') || activeUser.uid.startsWith('guest_')) return;

    const syncCombinedFollows = () => {
      const combined = new Set<string>([
        ...Array.from(userFollowsIdsRef.current),
        ...Array.from(followsIdsRef.current)
      ]);
      setFollowedUserIds(combined);
      try {
        localStorage.setItem('sanctuary_followed_creators', JSON.stringify(Array.from(combined)));
      } catch (e) {}
    };

    // Listen to user_follows where followerId == activeUser.uid
    const qUserFollows = query(
      collection(db, 'user_follows'),
      where('followerId', '==', activeUser.uid)
    );

    const unsubUserFollows = onSnapshot(qUserFollows, (snapshot) => {
      const ids = new Set<string>();
      snapshot.docs.forEach(docSnap => {
        const data = docSnap.data();
        if (data.creatorId) ids.add(data.creatorId);
        if (data.creatorName) ids.add(data.creatorName);
      });
      userFollowsIdsRef.current = ids;
      syncCombinedFollows();
    }, (err) => {
      console.warn("[FeedView] User follows listener error:", err);
    });

    // Listen to follows fallback
    const qFollows = query(
      collection(db, 'follows'),
      where('followerId', '==', activeUser.uid)
    );

    const unsubFollows = onSnapshot(qFollows, (snapshot) => {
      const ids = new Set<string>();
      snapshot.docs.forEach(docSnap => {
        const data = docSnap.data();
        if (data.creatorId) ids.add(data.creatorId);
        if (data.creatorName) ids.add(data.creatorName);
      });
      followsIdsRef.current = ids;
      syncCombinedFollows();
    }, () => {});

    // Aggregate authoritative follower counts across user_follows & follows (deduped by follower+creator)
    const userFollowPairs = new Map<string, { followerId: string; creatorId?: string; creatorName?: string }>();
    const followPairs = new Map<string, { followerId: string; creatorId?: string; creatorName?: string }>();

    const recomputeFollowerCounts = () => {
      const seenPairs = new Set<string>();
      const counts: Record<string, number> = {};
      const processEntries = (entries: Iterable<{ followerId: string; creatorId?: string; creatorName?: string }>) => {
        for (const item of entries) {
          const targetKey = item.creatorId || item.creatorName || '';
          if (!targetKey) continue;
          const pairKey = `${item.followerId || 'anon'}::${targetKey}`;
          if (seenPairs.has(pairKey)) continue;
          seenPairs.add(pairKey);
          if (item.creatorId) counts[item.creatorId] = (counts[item.creatorId] || 0) + 1;
          if (item.creatorName && item.creatorName !== item.creatorId) {
            counts[item.creatorName] = (counts[item.creatorName] || 0) + 1;
          }
        }
      };
      processEntries(userFollowPairs.values());
      processEntries(followPairs.values());
      setFollowerCounts(counts);
    };

    const unsubAllUserFollows = onSnapshot(collection(db, 'user_follows'), (snapshot) => {
      userFollowPairs.clear();
      snapshot.docs.forEach(docSnap => {
        const data = docSnap.data();
        userFollowPairs.set(docSnap.id, {
          followerId: data.followerId || docSnap.id,
          creatorId: data.creatorId,
          creatorName: data.creatorName
        });
      });
      recomputeFollowerCounts();
    }, () => {});

    const unsubAllFollows = onSnapshot(collection(db, 'follows'), (snapshot) => {
      followPairs.clear();
      snapshot.docs.forEach(docSnap => {
        const data = docSnap.data();
        followPairs.set(docSnap.id, {
          followerId: data.followerId || docSnap.id,
          creatorId: data.creatorId,
          creatorName: data.creatorName
        });
      });
      recomputeFollowerCounts();
    }, () => {});

    return () => {
      unsubUserFollows();
      unsubFollows();
      unsubAllUserFollows();
      unsubAllFollows();
    };
  }, [authTrigger]);

  // 🌟 Real-time Synchronizer for Spiritual Stories (Merged Firestore onSnapshot + REST so all users' stories remain visible)
  useEffect(() => {
    let isMounted = true;

    const storyTimeMs = (val: any): number => {
      if (!val) return 0;
      if (typeof val === 'number') return val;
      if (typeof val === 'string') return Date.parse(val) || 0;
      if (val?.seconds) return val.seconds * 1000;
      if (typeof val?.toDate === 'function') return val.toDate().getTime();
      return 0;
    };

    const mergeAndPublishStories = () => {
      if (!isMounted) return;
      const byId = new Map<string, UserStory>();
      const ingest = (items: UserStory[]) => {
        for (const s of items) {
          if (!s?.id) continue;
          const existing = byId.get(s.id);
          if (!existing) {
            byId.set(s.id, {
              ...s,
              likedBy: Array.isArray(s.likedBy) ? s.likedBy : [],
              viewedBy: Array.isArray(s.viewedBy) ? s.viewedBy : [],
              viewsCount: s.viewsCount || 0,
              likesCount: s.likesCount || 0,
              commentsCount: s.commentsCount || 0,
              timeDisplay: s.timeDisplay || formatTimeAgo(s.createdAt)
            });
          } else {
            const likedBy = Array.from(new Set([...(existing.likedBy || []), ...(s.likedBy || [])]));
            const viewedBy = Array.from(new Set([...(existing.viewedBy || []), ...(s.viewedBy || [])]));
            byId.set(s.id, {
              ...existing,
              ...s,
              likedBy,
              viewedBy,
              likesCount: Math.max(existing.likesCount || 0, s.likesCount || 0, likedBy.length),
              viewsCount: Math.max(existing.viewsCount || 0, s.viewsCount || 0, viewedBy.length),
              commentsCount: Math.max(existing.commentsCount || 0, s.commentsCount || 0),
              timeDisplay: formatTimeAgo(s.createdAt || existing.createdAt)
            });
          }
        }
      };

      ingest(restStoriesRef.current);
      ingest(firestoreStoriesRef.current);

      const merged = Array.from(byId.values()).sort(
        (a, b) => storyTimeMs(b.createdAt) - storyTimeMs(a.createdAt)
      );
      setUserStories(merged);

      // Sync seen state from server viewedBy for current user
      const uid = getActiveUser()?.uid;
      if (uid) {
        const viewedFromRemote = merged
          .filter(st => Array.isArray(st.viewedBy) && st.viewedBy.includes(uid))
          .map(st => st.id);
        if (viewedFromRemote.length > 0) {
          setSeenStoryIds(prev => {
            const next = new Set(prev);
            let changed = false;
            viewedFromRemote.forEach(id => {
              if (!next.has(id)) {
                next.add(id);
                changed = true;
              }
            });
            if (changed) {
              try {
                localStorage.setItem('sanctuary_seen_stories', JSON.stringify(Array.from(next)));
              } catch {}
              return next;
            }
            return prev;
          });
        }
      }
    };

    const fetchRestStories = async () => {
      try {
        const list = await restDbClient.getStories();
        if (isMounted && Array.isArray(list)) {
          restStoriesRef.current = list.map((s: any) => ({
            ...s,
            timeDisplay: formatTimeAgo(s.createdAt)
          }));
          mergeAndPublishStories();
        }
      } catch (e) {}
    };

    fetchRestStories();
    const intervalId = setInterval(fetchRestStories, 4000);

    let unsubFirestore: (() => void) | null = null;
    try {
      const qStories = query(
        collection(db, 'stories'),
        orderBy('createdAt', 'desc')
      );

      unsubFirestore = onSnapshot(qStories, (snapshot) => {
        if (!isMounted) return;
        firestoreStoriesRef.current = snapshot.docs.map(docSnap => {
          const d = docSnap.data();
          return {
            id: docSnap.id,
            userId: d.userId || '',
            userName: d.userName || 'Spiritual Soul',
            userAvatar: d.userAvatar || undefined,
            userRole: d.userRole || 'Seeker',
            mediaUrl: d.mediaUrl || 'https://images.unsplash.com/photo-1542810634-71277d95dcbb?auto=format&fit=crop&q=80&w=1200',
            caption: d.caption || '',
            ringStyle: d.ringStyle || 'from-amber-400 via-rose-500 to-emerald-400',
            category: d.category || 'Daily Reflection',
            ayahRef: d.ayahRef || undefined,
            likesCount: d.likesCount || 0,
            likedBy: Array.isArray(d.likedBy) ? d.likedBy : [],
            commentsCount: d.commentsCount || 0,
            viewsCount: d.viewsCount || 0,
            viewedBy: Array.isArray(d.viewedBy) ? d.viewedBy : [],
            createdAt: d.createdAt,
            timeDisplay: formatTimeAgo(d.createdAt)
          };
        });
        mergeAndPublishStories();
      }, (err) => {
        console.warn("[FeedView] Stories onSnapshot fallback:", err);
      });
    } catch (err) {
      console.warn("Firestore stories query setup error:", err);
    }

    return () => {
      isMounted = false;
      clearInterval(intervalId);
      if (unsubFirestore) unsubFirestore();
    };
  }, [authTrigger]);

  const handleStoryPublished = (newStory: UserStory) => {
    restStoriesRef.current = [newStory, ...restStoriesRef.current.filter(s => s.id !== newStory.id)];
    firestoreStoriesRef.current = [newStory, ...firestoreStoriesRef.current.filter(s => s.id !== newStory.id)];
    setUserStories(prev => [newStory, ...prev.filter(s => s.id !== newStory.id)]);
    setPublishSuccessMessage("✨ Spiritual Story published (+30 Hasanat!)");
    setTimeout(() => setPublishSuccessMessage(null), 3500);
  };

  const handleDeleteStory = async (storyId: string) => {
    const activeUser = getActiveUser();
    const targetStory = userStories.find(s => s.id === storyId);
    const callerIsAdmin = AdminConfigService.isAdminUser(activeUser);
    if (!callerIsAdmin && (!targetStory || targetStory.userId !== activeUser?.uid)) {
      return;
    }
    setUserStories(prev => prev.filter(s => s.id !== storyId));
    setPublishSuccessMessage("🗑️ Spiritual story removed.");
    setTimeout(() => setPublishSuccessMessage(null), 3000);

    try {
      await restDbClient.deleteStory(storyId);
    } catch (e) {}

    try {
      await deleteDoc(doc(db, 'stories', storyId));
    } catch (e) {}
  };

  const handleLikeStory = async (storyId: string) => {
    const activeUser = getActiveUser();
    try {
      await restDbClient.likeStory(storyId, activeUser?.uid);
    } catch (e) {}
  };

  const handleToggleFollow = async (creatorId: string, creatorName: string, isScholar?: boolean) => {
    const activeUser = getActiveUser();
    if (!activeUser) return;

    playHapticAudio('like');
    const targetKey = creatorId || creatorName;
    const isCurrentlyFollowed = followedUserIds.has(creatorId) || followedUserIds.has(creatorName);

    setFollowedUserIds(prev => {
      const next = new Set(prev);
      if (isCurrentlyFollowed) {
        if (creatorId) next.delete(creatorId);
        if (creatorName) next.delete(creatorName);
      } else {
        if (creatorId) next.add(creatorId);
        if (creatorName) next.add(creatorName);
      }
      try {
        localStorage.setItem('sanctuary_followed_creators', JSON.stringify(Array.from(next)));
      } catch (e) {}
      return next;
    });

    setFollowerCounts(prev => ({
      ...prev,
      [targetKey]: Math.max(0, (prev[targetKey] || 0) + (isCurrentlyFollowed ? -1 : 1))
    }));

    if (isCurrentlyFollowed) {
      setPublishSuccessMessage(`Unfollowed ${creatorName}.`);
      setTimeout(() => setPublishSuccessMessage(null), 3000);

      if (!activeUser.uid.startsWith('local_') && !activeUser.uid.startsWith('guest_')) {
        try {
          const followDocId = `${activeUser.uid}_${(creatorId || creatorName).replace(/\s+/g, '_')}`;
          await deleteDoc(doc(db, 'user_follows', followDocId)).catch(() => {});
          await deleteDoc(doc(db, 'follows', followDocId)).catch(() => {});
        } catch (e) {
          console.warn("Unfollow write error:", e);
        }
      }
    } else {
      setPublishSuccessMessage(`✨ Now following ${creatorName}! You will receive alerts when they post new reflections.`);
      setTimeout(() => setPublishSuccessMessage(null), 4500);

      if (!activeUser.uid.startsWith('local_') && !activeUser.uid.startsWith('guest_')) {
        try {
          const followDocId = `${activeUser.uid}_${(creatorId || creatorName).replace(/\s+/g, '_')}`;
          const followData = {
            followerId: activeUser.uid,
            followerName: activeUser.displayName || 'Community Member',
            creatorId: creatorId || creatorName,
            creatorName: creatorName,
            isScholar: !!isScholar,
            createdAt: serverTimestamp()
          };
          
          // Save in user_follows collection (and follows collection)
          await setDoc(doc(db, 'user_follows', followDocId), followData).catch(() => {});
          await setDoc(doc(db, 'follows', followDocId), followData).catch(() => {});

          // Send follow notification to the creator
          if (creatorId && creatorId !== activeUser.uid) {
            await addDoc(collection(db, 'notifications'), {
              type: 'feed_follow',
              recipientId: creatorId,
              senderId: activeUser.uid,
              senderName: activeUser.displayName || 'A community member',
              title: `🌟 New Follower on NoorTalk`,
              body: `${activeUser.displayName || 'A community member'} started following your reflections.`,
              createdAt: serverTimestamp(),
              read: false,
              actionUrl: `/?tab=ummah&view=feed`
            }).catch(() => {});
          }
        } catch (e) {
          console.warn("Follow write error:", e);
        }
      }
    }
  };

  // Handle Double-Tap Heart
  const handleDoubleTapLike = (postId: string) => {
    playHapticAudio('like');
    setHeartPops(prev => ({ ...prev, [postId]: true }));
    
    const activeUser = getActiveUser();
    if (activeUser) {
      const post = posts.find(p => p.id === postId);
      const activeUid = activeUser.uid;
      const myVote = post?.userVotes?.[activeUid];
      if (myVote !== 'support') {
        handleVote(postId, 'support');
      }
    }
    
    setTimeout(() => {
      setHeartPops(prev => ({ ...prev, [postId]: false }));
    }, 850);
  };

  const handleVote = async (postId: string, type: 'support' | 'reconsider') => {
    const activeUser = getActiveUser();
    if (!activeUser) return;
    const userId = activeUser.uid;
    const post = posts.find(p => p.id === postId);
    if (!post) return;

    if (type === 'support') playHapticAudio('like');

    // Apply instantaneous optimistic update immediately for ultra-fast response on any network
    const currentVote = post.userVotes?.[userId];
    let supportChange = 0;
    let reconsiderChange = 0;
    const newUserVotes = { ...(post.userVotes || {}) };

    if (currentVote === type) {
      delete newUserVotes[userId];
      if (type === 'support') supportChange = -1;
      else reconsiderChange = -1;
    } else {
      if (currentVote) {
        if (currentVote === 'support') supportChange = -1;
        else reconsiderChange = -1;
      }
      newUserVotes[userId] = type;
      if (type === 'support') supportChange = 1;
      else reconsiderChange = 1;
    }

    setPosts(prevPosts => prevPosts.map(p => p.id === postId ? {
      ...p,
      userVotes: newUserVotes,
      supportCount: Math.max(0, (p.supportCount || 0) + supportChange),
      reconsiderCount: Math.max(0, (p.reconsiderCount || 0) + reconsiderChange)
    } : p));

    if (activeUser.isRest) {
      try {
        await restDbClient.votePost(postId, type);
      } catch (e) {}
      if (type === 'support' && currentVote !== 'support' && post.userId && post.userId !== userId) {
        addDoc(collection(db, 'notifications'), {
          type: 'post_like',
          recipientId: post.userId,
          senderId: userId,
          senderName: activeUser.displayName || 'A community member',
          title: `❤️ New like on your reflection`,
          body: `${activeUser.displayName || 'A community member'} liked your reflection "${(post.content || post.caption || 'reflection').slice(0, 45)}..."`,
          postId: postId,
          text: `liked your reflection "${(post.content || post.caption || 'reflection').slice(0, 45)}..."`,
          createdAt: serverTimestamp(),
          read: false,
          actionUrl: `/feed?post=${postId}#post-${postId}`
        }).catch(() => {});
      }
      return;
    }

    const postRef = doc(db, 'posts', postId);
    const updates: any = {};

    if (currentVote === type) {
      updates[`userVotes.${userId}`] = null;
      updates[type === 'support' ? 'supportCount' : 'reconsiderCount'] = increment(-1);
    } else {
      if (currentVote) {
        updates[currentVote === 'support' ? 'supportCount' : 'reconsiderCount'] = increment(-1);
      }
      updates[`userVotes.${userId}`] = type;
      updates[type === 'support' ? 'supportCount' : 'reconsiderCount'] = increment(1);
    }

    try {
      await updateDoc(postRef, updates);

      // Notify post author when someone likes their post
      if (type === 'support' && currentVote !== 'support' && post.userId && post.userId !== userId && !activeUser.isRest) {
        addDoc(collection(db, 'notifications'), {
          type: 'post_like',
          recipientId: post.userId,
          senderId: userId,
          senderName: activeUser.displayName || 'A community member',
          title: `❤️ New like on your reflection`,
          body: `${activeUser.displayName || 'A community member'} liked your reflection "${(post.content || post.caption || 'reflection').slice(0, 45)}..."`,
          postId: postId,
          text: `liked your reflection "${(post.content || post.caption || 'reflection').slice(0, 45)}..."`,
          createdAt: serverTimestamp(),
          read: false,
          actionUrl: `/feed?post=${postId}#post-${postId}`
        }).catch(() => {});
      }
    } catch (e) {
      handleFirestoreError(e, OperationType.UPDATE, `posts/${postId}`);
    }
  };

  // Toggle Bookmark
  const toggleBookmark = (postId: string) => {
    playHapticAudio('swipe');
    setBookmarkedPosts(prev => {
      const next = { ...prev, [postId]: !prev[postId] };
      return next;
    });
  };

  // Submit New Post from Modal
  const handleModalPostSubmit = async (payload: CreatePostPayload) => {
    const activeUser = getActiveUser();
    if (!activeUser) return;

    playHapticAudio('publish');

    const isSensitive = ['debate', 'attack', 'haram', 'politics'].some(word => 
      payload.content.toLowerCase().includes(word)
    );

    const optimisticPost: Post = {
      id: `post-${Date.now()}`,
      userId: activeUser.uid,
      user: activeUser.displayName,
      content: payload.content,
      caption: payload.caption,
      category: payload.category,
      privacy: payload.privacy,
      timeDisplay: 'Just now',
      supportCount: 0,
      reconsiderCount: 0,
      viewsCount: 0,
      userVotes: {},
      comments: [],
      isFlagged: isSensitive,
      approved: !isSensitive,
      image: payload.image || null,
      bgStyle: payload.bgStyle,
      filterPreset: payload.filterPreset,
      poll: payload.poll
    };

    if (addHasanat) addHasanat(50);
    setPosts([optimisticPost, ...posts]);
    setPublishSuccessMessage(`✨ Reflection published to ${payload.privacy === 'public' ? 'Global Ummah' : 'Friends Circle'}! (+50 Hasanat)`);
    setTimeout(() => setPublishSuccessMessage(null), 4500);

    // Broadcast notification of the newly published story to all followers of this creator (excluding the author himself)
    if (activeUser.uid) {
      notificationService.notifyFollowersOfNewPost({
        authorId: activeUser.uid,
        authorName: activeUser.displayName || 'Community Member',
        postId: optimisticPost.id,
        content: payload.content,
        category: payload.category
      }).catch(() => {});
    }

    if (activeUser.isRest) {
      try {
        await restDbClient.addPost(
          payload.content,
          payload.category,
          payload.image,
          payload.poll,
          payload.privacy,
          payload.bgStyle,
          payload.caption
        );
      } catch (e) {
        console.warn("REST publish error:", e);
      }
      return;
    }

    try {
      if (auth.currentUser) {
        await addDoc(collection(db, 'posts'), {
          userId: activeUser.uid,
          user: activeUser.displayName,
          content: payload.content,
          caption: payload.caption || '',
          category: payload.category,
          privacy: payload.privacy,
          time: serverTimestamp(),
          supportCount: 0,
          reconsiderCount: 0,
          viewsCount: 0,
          userVotes: {},
          comments: [],
          isFlagged: isSensitive,
          approved: !isSensitive,
          image: payload.image || null,
          bgStyle: payload.bgStyle,
          poll: payload.poll || null
        });
      } else {
        await restDbClient.addPost(
          payload.content,
          payload.category,
          payload.image,
          payload.poll,
          payload.privacy,
          payload.bgStyle,
          payload.caption
        );
      }
    } catch (e) {
      console.warn("Firestore publish fallback:", e);
    }
  };

  const handlePollVote = async (postId: string, optionId: string) => {
    const activeUser = getActiveUser();
    if (!activeUser) return;
    const userId = activeUser.uid;
    const post = posts.find(p => p.id === postId);
    
    if (post && post.poll && !post.poll.userSelections?.[userId]) {
      playHapticAudio('like');
      const newOptions = post.poll.options.map(opt => 
        opt.id === optionId ? { ...opt, votes: opt.votes + 1 } : opt
      );

      const newUserSelections = { ...(post.poll.userSelections || {}), [userId]: optionId };
      const updatedPoll = {
        ...post.poll,
        totalVotes: (post.poll.totalVotes || 0) + 1,
        options: newOptions,
        userSelections: newUserSelections
      };

      if (activeUser.isRest) {
        setPosts(posts.map(p => p.id === postId ? { ...p, poll: updatedPoll } : p));
        if (addHasanat) addHasanat(5);
        return;
      }

      const postRef = doc(db, 'posts', postId);
      try {
        await updateDoc(postRef, {
          'poll.totalVotes': increment(1),
          'poll.options': newOptions,
          [`poll.userSelections.${userId}`]: optionId
        });
        if (addHasanat) addHasanat(5);
      } catch (e) {
        handleFirestoreError(e, OperationType.UPDATE, `posts/${postId}/poll`);
      }
    }
  };

  const handleApprovePost = async (postId: string) => {
    try {
      await updateDoc(doc(db, 'posts', postId), { isFlagged: false, approved: true });
    } catch (e) {
      handleFirestoreError(e, OperationType.UPDATE, `posts/${postId}`);
    }
  };

  const handleReportPost = (postId: string) => {
    const post = posts.find(p => p.id === postId);
    if (post) {
      setSelectedPostForReport(post);
      setIsReportModalOpen(true);
    } else {
      setSelectedPostForReport({ id: postId, user: 'Community Member', content: '' } as any);
      setIsReportModalOpen(true);
    }
  };

  const handleDeletePost = (postId: string) => {
    const activeUser = getActiveUser();
    const targetPost = posts.find(p => p.id === postId);
    const callerIsAdmin = AdminConfigService.isAdminUser(activeUser);
    if (!callerIsAdmin && (!targetPost || targetPost.userId !== activeUser?.uid)) {
      return;
    }
    setConfirmAction({
      type: 'delete',
      id: postId,
      title: 'Delete Reflection',
      message: 'Are you sure you want to delete this post? This action cannot be undone.'
    });
  };

  const handleDeleteComment = (postId: string, commentId: string, parentCommentId?: string) => {
    const activeUser = getActiveUser();
    const callerIsAdmin = AdminConfigService.isAdminUser(activeUser);
    const post = posts.find(p => p.id === postId);
    let targetOwnerId: string | undefined;
    if (post?.comments) {
      if (parentCommentId) {
        const parent = post.comments.find(c => c.id === parentCommentId);
        const reply = parent?.replies?.find(r => r.id === commentId);
        targetOwnerId = reply?.userId;
      } else {
        targetOwnerId = post.comments.find(c => c.id === commentId)?.userId;
      }
    }
    if (!callerIsAdmin && targetOwnerId !== activeUser?.uid) {
      return;
    }
    setConfirmAction({
      type: 'delete_comment',
      id: postId,
      commentId,
      parentCommentId,
      title: 'Delete Comment',
      message: 'Are you sure you want to delete this reflection comment?'
    });
  };

  const executeConfirmedAction = async () => {
    if (!confirmAction) return;

    if (confirmAction.type === 'delete') {
      const activeUser = getActiveUser();
      const callerIsAdmin = AdminConfigService.isAdminUser(activeUser);
      const targetPost = posts.find(p => p.id === confirmAction.id);
      if (!callerIsAdmin && (!targetPost || targetPost.userId !== activeUser?.uid)) {
        setConfirmAction(null);
        return;
      }
      setPosts(posts.filter(p => p.id !== confirmAction.id));
      setConfirmAction(null);

      if (activeUser?.isRest) {
        try { await restDbClient.deletePost(confirmAction.id); } catch {}
        return;
      }
      try {
        await deleteDoc(doc(db, 'posts', confirmAction.id));
      } catch (e) {
        handleFirestoreError(e, OperationType.DELETE, `posts/${confirmAction.id}`);
      }
    } else if (confirmAction.type === 'delete_comment') {
      const { id: postId, commentId, parentCommentId } = confirmAction;
      const activeUser = getActiveUser();
      const callerIsAdmin = AdminConfigService.isAdminUser(activeUser);
      const post = posts.find(p => p.id === postId);
      if (post) {
        const isAllowedToRemove = (itemOwnerId?: string) => callerIsAdmin || (!!activeUser?.uid && itemOwnerId === activeUser.uid);
        let updatedComments = [...(post.comments || [])];
        if (parentCommentId) {
          updatedComments = updatedComments.map(c => {
            if (c.id === parentCommentId) {
              return {
                ...c,
                replies: (c.replies || []).filter(r => r.id !== commentId || !isAllowedToRemove(r.userId))
              };
            }
            return c;
          });
        } else {
          updatedComments = updatedComments.filter(c => c.id !== commentId || !isAllowedToRemove(c.userId));
        }
        setPosts(posts.map(p => p.id === postId ? { ...p, comments: updatedComments } : p));
      }
      setConfirmAction(null);

      if (commentId) {
        restDbClient.deleteComment(postId, commentId).catch(() => {});
      }
      if (activeUser?.isRest && commentId) {
        return;
      }
      if (commentId && post) {
        try {
          const postRef = doc(db, 'posts', postId);
          const currentPostComments = post.comments || [];
          const isAllowedToRemove = (itemOwnerId?: string) => callerIsAdmin || (!!activeUser?.uid && itemOwnerId === activeUser.uid);
          let filteredList: Comment[] = [];
          if (parentCommentId) {
            filteredList = currentPostComments.map(c => {
              if (c.id === parentCommentId) {
                return {
                  ...c,
                  replies: (c.replies || []).filter(r => r.id !== commentId || !isAllowedToRemove(r.userId))
                };
              }
              return c;
            });
          } else {
            filteredList = currentPostComments.filter(c => c.id !== commentId || !isAllowedToRemove(c.userId));
          }
          await updateDoc(postRef, { comments: filteredList });
        } catch (e) {
          handleFirestoreError(e, OperationType.UPDATE, `posts/${postId}/comments`);
        }
      }
    } else if (confirmAction.type === 'report') {
      setPosts(posts.map(p => p.id === confirmAction.id ? { ...p, isFlagged: true, approved: false } : p));
      setConfirmAction(null);
      try {
        await updateDoc(doc(db, 'posts', confirmAction.id), { isFlagged: true, approved: false });
      } catch {}
    }
  };

  const handleCopyContent = (postId: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedPostId(postId);
    setPublishSuccessMessage("Copied reflection to clipboard!");
    setTimeout(() => {
      setCopiedPostId(null);
      setPublishSuccessMessage(null);
    }, 2500);
  };

  // 🌟 Native Device Share Sheet with Clipboard Fallback
  const handleSharePost = async (post: Post) => {
    const cleanContent = post.content || post.caption || 'Spiritual reflection';
    const hashtagTag = post.category ? `#${post.category.replace(/[^a-zA-Z0-9]/g, '')}` : '#NoorTalk';
    const shareText = `"${cleanContent}"\n\n— Shared by ${post.user} on Sanctuary Noor Talk 🌿✨\n${hashtagTag} #SanctuaryApp`;
    const shareUrl = window.location.href;

    if (navigator.share) {
      try {
        await navigator.share({
          title: `Noor Talk Reflection by ${post.user}`,
          text: shareText,
          url: shareUrl
        });
        setPublishSuccessMessage("Reflection shared via device share sheet! ✨");
        setTimeout(() => setPublishSuccessMessage(null), 3000);
        return;
      } catch (err: any) {
        if (err.name === 'AbortError') return;
      }
    }

    // Fallback: Copy formatted reflection & link to clipboard
    try {
      await navigator.clipboard.writeText(`${shareText}\n\n${shareUrl}`);
      setCopiedPostId(post.id);
      setPublishSuccessMessage("Copied reflection link & text for outside sharing! 📋");
      setTimeout(() => {
        setCopiedPostId(null);
        setPublishSuccessMessage(null);
      }, 3000);
    } catch {
      setCopiedPostId(post.id);
      setTimeout(() => setCopiedPostId(null), 2500);
    }
  };

  const handleCommentSubmit = async (postId: string, parentCommentId?: string, replyToUser?: string) => {
    const activeUser = getActiveUser();
    const textToSubmit = parentCommentId ? replyText.trim() : (activePostComment?.postId === postId ? activePostComment.text.trim() : '');
    
    // Check if there is an image attached
    const attachedImage = parentCommentId 
      ? (replyImageAttachment?.commentId === parentCommentId ? replyImageAttachment.imageUrl : undefined)
      : (commentImageAttachment?.postId === postId ? commentImageAttachment.imageUrl : undefined);
    
    const attachedCaption = parentCommentId 
      ? (replyImageAttachment?.commentId === parentCommentId ? replyImageAttachment.caption : undefined)
      : (commentImageAttachment?.postId === postId ? commentImageAttachment.caption : undefined);

    // If neither text nor image is present, ignore
    if ((!textToSubmit && !attachedImage) || !activeUser) return;

    playHapticAudio('publish');

    const finalText = textToSubmit || (attachedCaption ? attachedCaption : 'Shared a spiritual moment 📸✨');

    const newComment: Comment = {
      id: `c-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      userId: activeUser.uid,
      user: activeUser.displayName,
      text: finalText,
      imageUrl: attachedImage,
      imageCaption: attachedCaption,
      replyToUser: replyToUser || undefined,
      replyToCommentId: parentCommentId || undefined,
      parentCommentId: parentCommentId || undefined,
      time: new Date().toISOString(),
      ameens: 0,
      hearts: 0,
      likes: 0,
      userReactions: {},
      replies: []
    };

    const post = posts.find(p => p.id === postId);
    if (post) {
      let updatedComments = [...(post.comments || [])];
      if (parentCommentId) {
        let parentFound = false;
        updatedComments = updatedComments.map(c => {
          if (c.id === parentCommentId) {
            parentFound = true;
            return {
              ...c,
              replies: [...(c.replies || []), newComment]
            };
          }
          return c;
        });
        if (!parentFound) {
          updatedComments.push(newComment);
        }
      } else {
        updatedComments.push(newComment);
      }
      setPosts(posts.map(p => p.id === postId ? { ...p, comments: updatedComments } : p));
    }

    setExpandedCommentsPostId(postId);
    if (addHasanat) addHasanat(attachedImage ? 25 : 10);
    
    if (parentCommentId) {
      setReplyingTo(null);
      setReplyText('');
      setReplyImageAttachment(null);
    } else {
      setActivePostComment(null);
      setCommentImageAttachment(null);
    }
    setActivePhotoPicker(null);

    // Send notification EXCLUSIVELY to the original post creator (never to the commenter or third parties)
    if (post && post.userId && post.userId !== activeUser.uid && !activeUser.uid.startsWith('local_') && !activeUser.uid.startsWith('guest_')) {
      try {
        notificationService.sendCommentNotificationToPostCreator({
          postCreatorId: post.userId,
          commenterId: activeUser.uid,
          commenterName: activeUser.displayName || 'Community Member',
          commentText: finalText,
          postId: postId,
          parentCommentId: parentCommentId || null
        }).catch(() => {});
      } catch (err) {
        console.warn("Exclusive post creator notification failed:", err);
      }
    }

    // Sync via REST database client for universal continuous visibility across all users
    try {
      await restDbClient.commentPost(
        postId, 
        finalText, 
        parentCommentId, 
        replyToUser, 
        parentCommentId, 
        attachedImage, 
        attachedCaption,
        activeUser.displayName,
        activeUser.uid,
        (activeUser as any).userRole || 'member'
      );
    } catch (restErr) {
      console.warn("REST comment sync:", restErr);
    }

    if (auth.currentUser && !activeUser.isRest) {
      try {
        const postRef = doc(db, 'posts', postId);
        if (post) {
          const currentPostComments = post.comments || [];
          let updatedList: Comment[] = [];
          if (parentCommentId) {
            let parentFound = false;
            updatedList = currentPostComments.map(c => {
              if (c.id === parentCommentId) {
                parentFound = true;
                return {
                  ...c,
                  replies: [...(c.replies || []), newComment]
                };
              }
              return c;
            });
            if (!parentFound) {
              updatedList.push(newComment);
            }
          } else {
            updatedList = [...currentPostComments, newComment];
          }
          await updateDoc(postRef, {
            comments: updatedList
          });
        }
      } catch (e) {
        handleFirestoreError(e, OperationType.UPDATE, `posts/${postId}/comments`);
      }
    }
  };

  // 🤲 Comment Reaction Handler (Ameen, Heart, Like)
  const handleCommentReaction = async (
    postId: string, 
    commentId: string, 
    reactionType: 'ameen' | 'heart' | 'like' = 'ameen',
    parentCommentId?: string
  ) => {
    const activeUser = getActiveUser();
    if (!activeUser) return;

    playHapticAudio('like');
    if (addHasanat) addHasanat(5);

    const post = posts.find(p => p.id === postId);
    if (!post) return;

    const mutateComment = (c: Comment): Comment => {
      if (c.id === commentId) {
        const userReactions = { ...(c.userReactions || {}) };
        const currentReaction = userReactions[activeUser.uid];
        let hearts = c.hearts || c.likes || 0;
        let ameens = c.ameens || 0;

        if (currentReaction === reactionType) {
          delete userReactions[activeUser.uid];
          if (reactionType === 'ameen') ameens = Math.max(0, ameens - 1);
          else hearts = Math.max(0, hearts - 1);
        } else {
          if (currentReaction === 'ameen') ameens = Math.max(0, ameens - 1);
          if (currentReaction === 'heart' || currentReaction === 'like') hearts = Math.max(0, hearts - 1);

          userReactions[activeUser.uid] = reactionType;
          if (reactionType === 'ameen') ameens += 1;
          else hearts += 1;
        }

        return { ...c, hearts, likes: hearts, ameens, userReactions };
      }
      if (c.replies && c.replies.length > 0) {
        return { ...c, replies: c.replies.map(mutateComment) };
      }
      return c;
    };

    const updatedComments = (post.comments || []).map(mutateComment);
    setPosts(posts.map(p => p.id === postId ? { ...p, comments: updatedComments } : p));

    setPublishSuccessMessage(reactionType === 'ameen' ? "🤲 Ameen recorded (+5 Hasanat!)" : "❤️ Noor reaction sent (+5 Hasanat!)");
    setTimeout(() => setPublishSuccessMessage(null), 2500);

    if (activeUser.isRest) {
      try {
        await restDbClient.reactToComment(postId, commentId, reactionType);
      } catch (err) {}
      const targetComment = (post.comments || []).find(c => c.id === commentId) ||
        (post.comments || []).flatMap(c => c.replies || []).find(r => r.id === commentId);
      if (targetComment && targetComment.userId && targetComment.userId !== activeUser.uid) {
        addDoc(collection(db, 'notifications'), {
          type: 'comment_reaction',
          recipientId: targetComment.userId,
          senderId: activeUser.uid,
          senderName: activeUser.displayName || 'A community member',
          title: `🤲 Reaction on your comment`,
          body: `${activeUser.displayName || 'A community member'} reacted with ${reactionType === 'heart' ? '❤️' : '🤲'} to your comment`,
          postId: postId,
          text: `reacted ${reactionType === 'heart' ? '❤️' : '🤲'} to your reflection comment`,
          createdAt: serverTimestamp(),
          read: false,
          actionUrl: `/feed?post=${postId}&expand=true#post-${postId}`
        }).catch(() => {});
      }
      return;
    }

    try {
      restDbClient.reactToComment(postId, commentId, reactionType).catch(() => {});
      const postRef = doc(db, 'posts', postId);
      await updateDoc(postRef, { comments: updatedComments });

      // Notify comment author
      const targetComment = (post.comments || []).find(c => c.id === commentId) || 
        (post.comments || []).flatMap(c => c.replies || []).find(r => r.id === commentId);

      if (targetComment && targetComment.userId && targetComment.userId !== activeUser.uid && !activeUser.isRest) {
        addDoc(collection(db, 'notifications'), {
          type: 'comment_reaction',
          recipientId: targetComment.userId,
          senderId: activeUser.uid,
          senderName: activeUser.displayName || 'A community member',
          title: `🤲 Reaction on your comment`,
          body: `${activeUser.displayName || 'A community member'} reacted with ${reactionType === 'heart' ? '❤️' : '🤲'} to your comment`,
          postId: postId,
          text: `reacted ${reactionType === 'heart' ? '❤️' : '🤲'} to your reflection comment`,
          createdAt: serverTimestamp(),
          read: false,
          actionUrl: `/feed?post=${postId}&expand=true#post-${postId}`
        }).catch(() => {});
      }
    } catch (e) {
      handleFirestoreError(e, OperationType.UPDATE, `posts/${postId}/comments`);
    }
  };

  // 📌 Pin/Unpin Comment (for Post Author or Scholars/Admins)
  const handleTogglePinComment = async (postId: string, commentId: string) => {
    const post = posts.find(p => p.id === postId);
    if (!post) return;

    let wasPinned = false;
    const updatedComments = (post.comments || []).map(c => {
      if (c.id === commentId) {
        wasPinned = !c.isPinned;
        return { ...c, isPinned: !c.isPinned };
      }
      return c;
    });

    // Sort pinned comments to the top
    updatedComments.sort((a, b) => (b.isPinned ? 1 : 0) - (a.isPinned ? 1 : 0));
    setPosts(posts.map(p => p.id === postId ? { ...p, comments: updatedComments } : p));

    setPublishSuccessMessage(wasPinned ? "📌 Reflection pinned to top!" : "Unpinned reflection");
    setTimeout(() => setPublishSuccessMessage(null), 2500);

    const activeUser = getActiveUser();
    if (!activeUser?.isRest) {
      try {
        const postRef = doc(db, 'posts', postId);
        await updateDoc(postRef, { comments: updatedComments });
      } catch (e) {}
    }
  };

  // 📋 Copy Reflection to Clipboard
  const handleCopyCommentText = (commentId: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedCommentId(commentId);
    setPublishSuccessMessage("Copied reflection to clipboard! ✨");
    setTimeout(() => {
      setCopiedCommentId(null);
      setPublishSuccessMessage(null);
    }, 2500);
  };

  // ⚡ Insert Quick Dua / Islamic Reaction
  const handleInsertQuickReaction = (postId: string, reactionText: string, isReply: boolean = false) => {
    playHapticAudio('swipe');
    if (isReply) {
      setReplyText(prev => prev ? `${prev} ${reactionText}` : reactionText);
    } else {
      setActivePostComment(prev => {
        const currentText = prev?.postId === postId ? prev.text : '';
        return {
          postId,
          text: currentText ? `${currentText} ${reactionText}` : reactionText
        };
      });
    }
  };

  // 🔤 Insert Islamic Calligraphy Symbol (e.g. ﷺ, ﷻ)
  const handleInsertSymbol = (postId: string, symbol: string, isReply: boolean = false) => {
    playHapticAudio('swipe');
    if (isReply) {
      setReplyText(prev => `${prev}${symbol} `);
    } else {
      setActivePostComment(prev => {
        const currentText = prev?.postId === postId ? prev.text : '';
        return {
          postId,
          text: `${currentText}${symbol} `
        };
      });
    }
  };

  // Filtered posts calculation (including Following creators & hashtag filtering)
  const filteredPosts = posts.filter(p => {
    let matchesCategory = false;
    if (activeCategory === 'All') {
      matchesCategory = true;
    } else if (activeCategory === 'Following') {
      matchesCategory = (p.userId && followedUserIds.has(p.userId)) || (p.user && followedUserIds.has(p.user));
    } else {
      matchesCategory = p.category === activeCategory;
    }

    const matchesPrivacy = 
      privacyFilter === 'all' || 
      (privacyFilter === 'public' && (!p.privacy || p.privacy === 'public')) ||
      (privacyFilter === 'friends' && p.privacy === 'friends');
    
    const matchesHashtag = !selectedHashtag || (
      (p.content && p.content.toLowerCase().includes(selectedHashtag.toLowerCase())) ||
      (p.caption && p.caption.toLowerCase().includes(selectedHashtag.toLowerCase())) ||
      (p.category && p.category.toLowerCase().includes(selectedHashtag.replace('#', '').toLowerCase()))
    );

    return matchesCategory && matchesPrivacy && matchesHashtag;
  });

  const currentUser: any = getActiveUser();
  const isAdmin = AdminConfigService.isAdminUser(currentUser);

  // Live Khatam Journey aggregate stats from Firebase/Local broadcasts
  const [khatamAggregate, setKhatamAggregate] = useState({ videos: 0, views: 0, comments: 0 });
  useEffect(() => {
    const unsub = YoutubeBroadcastService.subscribeToVideos((videos) => {
      const stats = videos.reduce(
        (acc, v) => {
          acc.videos += 1;
          acc.views += Number(v.views || 0);
          acc.comments += Number(v.commentsCount ?? YoutubeBroadcastService.getLocalComments(v.id).length);
          return acc;
        },
        { videos: 0, views: 0, comments: 0 }
      );
      setKhatamAggregate(stats);
    });
    return () => unsub();
  }, []);

  // Compute live sidebar topic counts from actual posts
  const liveSidebarTopics = useMemo(() => {
    return SIDEBAR_TOPICS.map((topic) => {
      const count = posts.filter((p) => p.category === topic.name).length;
      return { ...topic, count };
    });
  }, [posts]);

  // Compute live trending hashtags (combines base hashtags + real tags used inside posts)
  const liveTrendingHashtags = useMemo(() => {
    const countsByTag = new Map<string, { tag: string; label: string; count: number; icon: string }>();
    for (const item of TRENDING_HASHTAGS) {
      const matchCount = posts.filter((p) => {
        const text = `${p.content || ''} ${p.caption || ''} ${p.category || ''}`.toLowerCase();
        return text.includes(item.tag.toLowerCase()) || text.includes(item.label.toLowerCase());
      }).length;
      countsByTag.set(item.tag.toLowerCase(), {
        tag: item.tag,
        label: item.label,
        count: matchCount,
        icon: item.icon
      });
    }
    // Extract any organic #hashtags directly typed by users in posts
    for (const p of posts) {
      const rawText = `${p.content || ''} ${p.caption || ''}`;
      const matches = rawText.match(/#[A-Za-z0-9_]{2,32}/g) || [];
      const seenInPost = new Set<string>();
      for (const m of matches) {
        const key = m.toLowerCase();
        if (seenInPost.has(key)) continue;
        seenInPost.add(key);
        const existing = countsByTag.get(key);
        if (existing) {
          if (!rawText.toLowerCase().includes(existing.label.toLowerCase()) && existing.count === 0) {
            existing.count += 1;
          }
        } else {
          countsByTag.set(key, { tag: m, label: m.slice(1), count: 1, icon: '#' });
        }
      }
    }
    return Array.from(countsByTag.values()).sort((a, b) => b.count - a.count);
  }, [posts]);

  // Compute real active contributors & scholars dynamically from live posts & stories
  const liveActiveCreators = useMemo(() => {
    const map = new Map<
      string,
      { id: string; name: string; isScholar: boolean; isVerified: boolean; postCount: number; totalViews: number; followers: number }
    >();
    const upsert = (id: string, name: string, isScholar: boolean, isVerified: boolean, views: number, countDelta: number) => {
      if (!name) return;
      const key = id || name;
      const existing = map.get(key);
      const followers = followerCounts[id] ?? followerCounts[name] ?? 0;
      if (existing) {
        existing.postCount += countDelta;
        existing.totalViews += views;
        existing.isScholar = existing.isScholar || isScholar;
        existing.isVerified = existing.isVerified || isVerified;
        existing.followers = Math.max(existing.followers, followers);
      } else {
        map.set(key, { id: key, name, isScholar, isVerified, postCount: countDelta, totalViews: views, followers });
      }
    };
    for (const p of posts) {
      upsert(p.userId || p.user, p.user, !!p.isScholar, !!p.isVerified, Number(p.viewsCount || 0), 1);
    }
    for (const s of userStories) {
      upsert(s.userId || s.userName, s.userName, false, !!(s as any).isVerified, Number(s.viewsCount || 0), 1);
    }
    return Array.from(map.values())
      .sort((a, b) => (b.isScholar ? 1 : 0) - (a.isScholar ? 1 : 0) || b.postCount - a.postCount || b.totalViews - a.totalViews)
      .slice(0, 6);
  }, [posts, userStories, followerCounts]);

  // Live Sanctuary Community Telemetry across NoorTalk, Stories & Khatam
  const liveCommunityStats = useMemo(() => {
    const postComments = posts.reduce(
      (sum, p) => sum + (p.comments || []).reduce((cSum: number, c: any) => cSum + 1 + ((c.replies && c.replies.length) || 0), 0),
      0
    );
    const postViews = posts.reduce((sum, p) => sum + Number(p.viewsCount || 0), 0);
    const postSupports = posts.reduce((sum, p) => sum + Number(p.supportCount || 0), 0);
    const storyViews = userStories.reduce((sum, s) => sum + Number(s.viewsCount || 0), 0);
    const storyComments = userStories.reduce((sum, s) => sum + Number(s.commentsCount || 0), 0);
    return {
      totalPosts: posts.length,
      totalPostViews: postViews,
      totalPostComments: postComments,
      totalPostSupports: postSupports,
      totalStories: userStories.length,
      totalStoryViews: storyViews,
      totalStoryComments: storyComments,
      totalCombinedViews: postViews + storyViews + khatamAggregate.views,
      totalCombinedComments: postComments + storyComments + khatamAggregate.comments
    };
  }, [posts, userStories, khatamAggregate]);

  // Track unique view counts per post in the current session across Stream & Reels
  const recordPostView = useCallback((postId: string) => {
    if (!postId || viewedPostsRef.current.has(postId)) return;
    viewedPostsRef.current.add(postId);
    try {
      sessionStorage.setItem('sanctuary_viewed_posts', JSON.stringify(Array.from(viewedPostsRef.current)));
    } catch {}

    setPosts(prev =>
      prev.map(p => (p.id === postId ? { ...p, viewsCount: (p.viewsCount || 0) + 1 } : p))
    );

    if (!postId.startsWith('sample-')) {
      updateDoc(doc(db, 'posts', postId), {
        viewsCount: increment(1)
      }).catch(() => {});
      restDbClient.recordPostView(postId).catch(() => {});
    }
  }, []);

  // Increment post views automatically when posts stay visible in Stream mode
  useEffect(() => {
    if (feedViewMode !== 'stream' || typeof IntersectionObserver === 'undefined') return;
    const dwellTimers = new Map<string, ReturnType<typeof setTimeout>>();

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const postId = (entry.target as HTMLElement).dataset.postCardId;
          if (!postId) return;
          if (entry.isIntersecting && entry.intersectionRatio >= 0.45) {
            if (!dwellTimers.has(postId) && !viewedPostsRef.current.has(postId)) {
              const t = setTimeout(() => {
                recordPostView(postId);
                dwellTimers.delete(postId);
              }, 600);
              dwellTimers.set(postId, t);
            }
          } else {
            const existing = dwellTimers.get(postId);
            if (existing) {
              clearTimeout(existing);
              dwellTimers.delete(postId);
            }
          }
        });
      },
      { threshold: [0.45] }
    );

    const nodes = document.querySelectorAll('[data-post-card-id]');
    nodes.forEach((el) => observer.observe(el));

    return () => {
      dwellTimers.forEach((t) => clearTimeout(t));
      observer.disconnect();
    };
  }, [feedViewMode, filteredPosts, recordPostView]);

  // Sync active reel index & record view on vertical swipe in Noor Reels mode
  useEffect(() => {
    if (feedViewMode !== 'reels' || !reelsContainerRef.current || typeof IntersectionObserver === 'undefined') return;
    const container = reelsContainerRef.current;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && entry.intersectionRatio >= 0.6) {
            const idxStr = (entry.target as HTMLElement).dataset.reelIndex;
            const postId = (entry.target as HTMLElement).dataset.postCardId;
            if (idxStr !== undefined) {
              const parsed = parseInt(idxStr, 10);
              if (!Number.isNaN(parsed)) {
                setReelsActiveIndex(parsed);
              }
            }
            if (postId) {
              recordPostView(postId);
            }
          }
        });
      },
      { root: container, threshold: [0.6] }
    );

    const slides = container.querySelectorAll('[data-reel-index]');
    slides.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, [feedViewMode, filteredPosts, recordPostView]);

  const scrollToReelIndex = useCallback(
    (targetIdx: number) => {
      if (!reelsContainerRef.current) return;
      const clamped = Math.max(0, Math.min(filteredPosts.length - 1, targetIdx));
      const slide = reelsContainerRef.current.querySelector(`[data-reel-index="${clamped}"]`) as HTMLElement | null;
      if (slide) {
        slide.scrollIntoView({ behavior: 'smooth', block: 'start' });
        setReelsActiveIndex(clamped);
        playHapticAudio('swipe');
      }
    },
    [filteredPosts.length]
  );

  // Keyboard navigation for Noor Reels (ArrowDown / ArrowUp / Escape)
  useEffect(() => {
    if (feedViewMode !== 'reels') return;
    const handleKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (reelsCommentsPostId) {
        if (e.key === 'Escape') setReelsCommentsPostId(null);
        return;
      }
      if (e.key === 'ArrowDown' || e.key === 'PageDown') {
        e.preventDefault();
        scrollToReelIndex(reelsActiveIndex + 1);
      } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
        e.preventDefault();
        scrollToReelIndex(reelsActiveIndex - 1);
      } else if (e.key === 'Escape' && reelsFullscreen) {
        setReelsFullscreen(false);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [feedViewMode, reelsActiveIndex, reelsCommentsPostId, reelsFullscreen, scrollToReelIndex]);

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-4 lg:grid lg:grid-cols-12 gap-8 pb-32">
      {/* 🌟 Dedicated 'Create Post' Modal */}
      <CreatePostModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSubmit={handleModalPostSubmit}
        currentUser={currentUser}
        initialCategory={activeCategory !== 'All' ? activeCategory : 'How I Feel'}
      />

      {/* 🌟 Dedicated Real-Time 'Create Story' Modal */}
      <CreateStoryModal
        isOpen={isCreateStoryModalOpen}
        onClose={() => setIsCreateStoryModalOpen(false)}
        onStoryPublished={handleStoryPublished}
        currentUser={currentUser}
        addHasanat={addHasanat}
      />

      {/* 🌟 Dedicated Fullscreen Real-Time Story Viewer Carousel Modal */}
      <StoryViewerModal
        isOpen={activeStoryViewerIndex !== null}
        stories={userStories}
        initialIndex={activeStoryViewerIndex ?? 0}
        onClose={() => setActiveStoryViewerIndex(null)}
        currentUser={currentUser}
        onDeleteStory={handleDeleteStory}
        onLikeStory={handleLikeStory}
        onStoryViewed={(storyId, viewsCount, viewerId) => {
          setSeenStoryIds(prev => {
            if (prev.has(storyId)) return prev;
            const next = new Set(prev);
            next.add(storyId);
            try {
              localStorage.setItem('sanctuary_seen_stories', JSON.stringify(Array.from(next)));
            } catch {}
            return next;
          });
          const updateList = (list: UserStory[]) =>
            list.map(s => {
              if (s.id !== storyId) return s;
              const nextViewedBy = viewerId
                ? Array.from(new Set([...(s.viewedBy || []), viewerId]))
                : s.viewedBy;
              return { ...s, viewsCount, viewedBy: nextViewedBy };
            });
          restStoriesRef.current = updateList(restStoriesRef.current);
          firestoreStoriesRef.current = updateList(firestoreStoriesRef.current);
          setUserStories(prev => updateList(prev));
        }}
        onStoryCommented={(storyId, commentsCount) => {
          const updateList = (list: UserStory[]) =>
            list.map(s => (s.id === storyId ? { ...s, commentsCount } : s));
          restStoriesRef.current = updateList(restStoriesRef.current);
          firestoreStoriesRef.current = updateList(firestoreStoriesRef.current);
          setUserStories(prev => updateList(prev));
        }}
        addHasanat={addHasanat}
      />

      {/* Lightbox Preview Modal for Islamic Teaching */}
      <AnimatePresence>
        {previewingWisdomCard && (
          <div className="fixed inset-0 z-[250] flex items-center justify-center p-4 bg-black/90 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-2xl bg-brand-sidebar border border-white/10 rounded-3xl overflow-hidden shadow-3xl space-y-4"
            >
              <div className="relative aspect-video w-full bg-black overflow-hidden">
                <img
                  src={previewingWisdomCard.imageUrl || '/src/assets/images/resource_quran_mushaf_1795771954829.jpg'}
                  alt={previewingWisdomCard.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent" />
                <button
                  onClick={() => setPreviewingWisdomCard(null)}
                  className="absolute top-4 right-4 w-9 h-9 rounded-full bg-black/70 hover:bg-black text-white flex items-center justify-center cursor-pointer border border-white/10"
                >
                  <X size={16} />
                </button>
                <span className="absolute bottom-4 left-4 text-emerald-300 font-black text-xs uppercase tracking-wider">
                  {previewingWisdomCard.categoryLabel || previewingWisdomCard.category}
                </span>
              </div>

              <div className="p-6 space-y-4">
                <h3 className="text-xl font-black text-white">{previewingWisdomCard.title}</h3>
                {previewingWisdomCard.arabicText && (
                  <p className="text-base text-amber-200 font-serif text-right py-3 border-y border-amber-500/20 leading-loose">
                    {previewingWisdomCard.arabicText}
                  </p>
                )}
                <p className="text-xs text-slate-300 leading-relaxed font-medium">
                  {previewingWisdomCard.content}
                </p>
                <div className="flex items-center justify-between pt-2 border-t border-white/10 text-xs text-slate-400">
                  <span>Source: <strong className="text-white">{previewingWisdomCard.scholarOrSource || 'Tradition'}</strong></span>
                  <button
                    onClick={() => setPreviewingWisdomCard(null)}
                    className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs cursor-pointer"
                  >
                    Close Preview
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Confirmation Modal */}
      <AnimatePresence>
        {confirmAction && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] flex items-center justify-center p-6 bg-brand-depth/90 backdrop-blur-md"
          >
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-brand-sidebar border border-white/10 p-8 rounded-3xl max-w-sm w-full text-center space-y-6 shadow-2xl"
            >
              <div className={`w-16 h-16 rounded-3xl mx-auto flex items-center justify-center ${confirmAction.type.startsWith('delete') ? 'bg-red-500/10 text-red-500' : 'bg-noor-gold/10 text-noor-gold'}`}>
                {confirmAction.type.startsWith('delete') ? <Trash2 size={32} /> : <AlertCircle size={32} />}
              </div>
              <div>
                <h3 className="text-xl font-black text-white mb-2">{confirmAction.title}</h3>
                <p className="text-sm text-slate-400 leading-relaxed font-medium">
                  {confirmAction.message}
                </p>
              </div>
              <div className="flex flex-col gap-3">
                <button 
                  onClick={executeConfirmedAction}
                  className={`w-full py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all hover:scale-105 active:scale-95 cursor-pointer ${confirmAction.type.startsWith('delete') ? 'bg-red-500 text-white shadow-lg shadow-red-500/20' : 'bg-noor-gold text-black'}`}
                >
                  {confirmAction.type.startsWith('delete') ? 'Confirm Delete' : 'Confirm Action'}
                </button>
                <button 
                  onClick={() => setConfirmAction(null)}
                  className="w-full py-4 bg-white/5 text-slate-400 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:text-white transition-all cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 🌟 Author Profile & Subscription Sheet Modal */}
      <AnimatePresence>
        {selectedAuthorProfile && (
          <div className="fixed inset-0 z-[250] flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="w-full max-w-md bg-slate-900 border border-white/15 rounded-3xl p-6 space-y-5 shadow-3xl overflow-hidden relative"
            >
              {/* Header with Close */}
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                  <User size={13} className="text-noor-emerald" />
                  <span>Author Profile</span>
                </span>
                <button
                  onClick={() => setSelectedAuthorProfile(null)}
                  className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer transition-colors"
                >
                  <X size={15} />
                </button>
              </div>

              {/* Author Info */}
              <div className="flex items-center gap-4">
                <div className={`w-16 h-16 rounded-2xl flex items-center justify-center text-2xl font-black shadow-inner border border-white/10 ${
                  selectedAuthorProfile.isScholar ? 'bg-noor-gold/20 text-noor-gold' : 'bg-noor-emerald/20 text-noor-emerald'
                }`}>
                  {selectedAuthorProfile.name ? selectedAuthorProfile.name[0].toUpperCase() : 'U'}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-black text-white text-base truncate">{selectedAuthorProfile.name}</h3>
                    {selectedAuthorProfile.isScholar && (
                      <span className="px-2 py-0.5 bg-noor-gold/20 text-noor-gold rounded-full text-[8px] font-black uppercase tracking-widest">
                        Scholar
                      </span>
                    )}
                    {selectedAuthorProfile.isVerified && <CheckCircle2 size={15} className="text-noor-emerald" />}
                  </div>
                  <p className="text-xs text-slate-400 mt-1">
                    {selectedAuthorProfile.isScholar ? 'Verified Islamic Scholar & Teacher' : 'Active Ummah Contributor'}
                  </p>
                </div>
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3.5 rounded-2xl bg-white/5 border border-white/5 text-center">
                  <div className="text-lg font-black text-white">
                    {followerCounts[selectedAuthorProfile.id || selectedAuthorProfile.name] || (followedUserIds.has(selectedAuthorProfile.id || '') || followedUserIds.has(selectedAuthorProfile.name) ? 1 : 0)}
                  </div>
                  <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Followers</div>
                </div>
                <div className="p-3.5 rounded-2xl bg-white/5 border border-white/5 text-center">
                  <div className="text-lg font-black text-noor-emerald">
                    {posts.filter(p => p.user === selectedAuthorProfile.name || p.userId === selectedAuthorProfile.id).length}
                  </div>
                  <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Reflections</div>
                </div>
              </div>

              {/* Action Button */}
              {((selectedAuthorProfile.id && selectedAuthorProfile.id !== currentUser?.uid) || (!selectedAuthorProfile.id && selectedAuthorProfile.name !== currentUser?.displayName)) && (
                <button
                  onClick={() => handleToggleFollow(selectedAuthorProfile.id || selectedAuthorProfile.name, selectedAuthorProfile.name, selectedAuthorProfile.isScholar)}
                  className={`w-full py-3.5 rounded-2xl text-xs font-black uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg ${
                    followedUserIds.has(selectedAuthorProfile.id || '') || followedUserIds.has(selectedAuthorProfile.name)
                      ? 'bg-noor-emerald/20 text-noor-emerald border border-noor-emerald/40 hover:bg-rose-500/20 hover:text-rose-300 hover:border-rose-500/30'
                      : 'bg-noor-emerald text-slate-950 hover:bg-emerald-400 shadow-noor-emerald/20'
                  }`}
                >
                  {followedUserIds.has(selectedAuthorProfile.id || '') || followedUserIds.has(selectedAuthorProfile.name) ? (
                    <>
                      <UserCheck size={16} className="text-noor-emerald" />
                      <span>Following • Notifications On</span>
                    </>
                  ) : (
                    <>
                      <UserPlus size={16} />
                      <span>Follow for New Post Alerts</span>
                    </>
                  )}
                </button>
              )}

              {/* Recent Reflections by this creator */}
              <div className="space-y-2 pt-2 border-t border-white/10">
                <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Recent Reflections</h4>
                <div className="max-h-48 overflow-y-auto space-y-2 pr-1 no-scrollbar">
                  {posts.filter(p => p.user === selectedAuthorProfile.name || p.userId === selectedAuthorProfile.id).map(p => (
                    <div
                      key={p.id}
                      onClick={() => {
                        setSelectedAuthorProfile(null);
                        setExpandedCommentsPostId(p.id);
                        setTimeout(() => {
                          document.getElementById(`post-${p.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                        }, 200);
                      }}
                      className="p-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 transition-all cursor-pointer space-y-1"
                    >
                      <div className="flex items-center justify-between text-[10px] text-slate-400">
                        <span className="text-noor-emerald font-bold">{p.category}</span>
                        <span>{formatTimeAgo(p.time)}</span>
                      </div>
                      <p className="text-xs text-white line-clamp-2 font-medium">{p.content}</p>
                    </div>
                  ))}
                  {posts.filter(p => p.user === selectedAuthorProfile.name || p.userId === selectedAuthorProfile.id).length === 0 && (
                    <p className="text-xs text-slate-500 text-center py-3 italic">No public reflections found.</p>
                  )}
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Floating Action Button (FAB) for Instant Post Creation */}
      <motion.button
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.92 }}
        onClick={() => setIsCreateModalOpen(true)}
        className="fixed bottom-24 right-5 sm:right-8 z-40 px-5 py-3.5 rounded-full bg-gradient-to-r from-noor-emerald via-teal-500 to-emerald-400 text-slate-950 font-black text-xs uppercase tracking-wider shadow-[0_10px_35px_rgba(16,185,129,0.4)] flex items-center gap-2 cursor-pointer border border-emerald-300/40 backdrop-blur-md"
        title="Create New Reflection"
      >
        <Plus size={18} className="stroke-[3]" />
        <span>Share Noor</span>
        <Sparkles size={14} className="text-amber-300" />
      </motion.button>

      {/* Left Sidebar - Topics & Circles */}
      <div className="hidden lg:block lg:col-span-3 space-y-5 sticky top-24 h-fit">
        <div className="p-5 rounded-3xl bg-gradient-to-br from-brand-sidebar/90 via-[#081b28]/85 to-brand-depth/95 border border-white/10 shadow-xl space-y-5">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2.5">
              <Compass className="text-noor-gold" size={18} />
              <h3 className="font-black text-xs uppercase tracking-[0.2em] text-white/70">NoorTalk Hub</h3>
            </div>
            <button
              onClick={() => setIsCreateModalOpen(true)}
              className="p-2 rounded-lg text-noor-emerald hover:bg-white/5 transition-all cursor-pointer"
              title="Create Post"
            >
              <Plus size={16} />
            </button>
          </div>

          <div className="space-y-1">
            <button 
              onClick={() => { setActiveCategory('All'); setPrivacyFilter('all'); setSelectedHashtag(null); }}
              className={`w-full text-left px-3 py-2.5 rounded-lg text-xs font-bold transition-all group flex items-center justify-between cursor-pointer ${
                activeCategory === 'All' && privacyFilter === 'all'
                  ? 'text-noor-emerald border-l-2 border-noor-emerald bg-noor-emerald/5' 
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <span className="flex items-center gap-2">
                <Globe size={15} /> All Feed (Global)
              </span>
              <ArrowUp className="opacity-0 group-hover:opacity-100 -rotate-45 transition-all" size={14} />
            </button>

            <button 
              onClick={() => { setActiveCategory('Following'); setPrivacyFilter('all'); setSelectedHashtag(null); }}
              className={`w-full text-left px-3 py-2.5 rounded-lg text-xs font-bold transition-all group flex items-center justify-between cursor-pointer ${
                activeCategory === 'Following' && privacyFilter === 'all'
                  ? 'text-purple-300 border-l-2 border-purple-400 bg-purple-500/5' 
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <span className="flex items-center gap-2">
                <Rss size={15} className="text-purple-400" /> Following ({followedUserIds.size})
              </span>
              <span className="text-purple-300 text-[10px] font-bold">
                Alerts On
              </span>
            </button>

            <button 
              onClick={() => setPrivacyFilter('friends')}
              className={`w-full text-left px-3 py-2.5 rounded-lg text-xs font-bold transition-all group flex items-center justify-between cursor-pointer ${
                privacyFilter === 'friends'
                  ? 'text-amber-300 border-l-2 border-amber-400 bg-amber-500/5' 
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <span className="flex items-center gap-2">
                <Users size={15} className="text-amber-400" /> Ummah Circle (Friends)
              </span>
              <span className="text-amber-400 text-[10px] font-bold">
                Private
              </span>
            </button>
          </div>

          <div className="pt-5 border-t border-white/10 space-y-5">
             {isAdmin && (
               <div className="flex items-center justify-between">
                  <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Scholar Moderation</h4>
                  <button 
                    onClick={() => setIsScholarMode(!isScholarMode)}
                    className={`w-10 h-5 rounded-full relative transition-colors cursor-pointer ${isScholarMode ? 'bg-noor-gold' : 'bg-white/10'}`}
                  >
                    <motion.div 
                      animate={{ x: isScholarMode ? 20 : 2 }}
                      className="absolute top-1 w-3 h-3 bg-white rounded-full shadow-sm"
                    />
                  </button>
               </div>
             )}

             <div className="space-y-3">
                <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Islamic Topics</h4>
                <div className="space-y-1">
                    {liveSidebarTopics.map((topic) => (
                      <button 
                        key={topic.name}
                        onClick={() => setActiveCategory(topic.name)}
                        className={`w-full text-left px-3 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-3 cursor-pointer ${
                          activeCategory === topic.name
                            ? 'text-white bg-white/5 border-l-2 border-noor-gold'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        <topic.icon size={15} className="text-noor-gold/70" />
                        <span className="flex-1 truncate">{topic.name}</span>
                        <span className="text-[10px] opacity-65 font-mono tabular-nums">{topic.count.toLocaleString()}</span>
                      </button>
                    ))}
                </div>
             </div>
          </div>
        </div>

        <div className="p-5 rounded-3xl bg-gradient-to-br from-brand-sidebar/85 via-[#081b28]/80 to-brand-depth/95 border border-white/10 shadow-xl space-y-2">
           <div className="flex items-center gap-2.5">
              <ShieldCheck className="text-noor-emerald" size={16} />
              <h3 className="text-xs font-black text-white uppercase tracking-wider">Sanctuary Ethics</h3>
           </div>
           <p className="text-[11px] text-slate-400 leading-relaxed">
             Share your sincere feelings, daily reflections, blessings, and beneficial reminders with peace & brotherhood.
           </p>
        </div>
      </div>

      {/* Main Feed Column */}
      <div className="lg:col-span-6 space-y-5">
        
        {/* Top Control Bar: View Mode Switcher + Create Post Trigger */}
        <div className="px-5 py-3.5 rounded-2xl bg-gradient-to-br from-brand-sidebar/90 via-[#081b28]/85 to-brand-depth/95 border border-white/10 shadow-lg flex items-center justify-between gap-3">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setFeedViewMode('stream')}
              className={`py-1.5 text-xs font-black transition-all flex items-center gap-1.5 cursor-pointer border-b-2 ${
                feedViewMode === 'stream'
                  ? 'border-noor-emerald text-noor-emerald'
                  : 'border-transparent text-slate-400 hover:text-white'
              }`}
            >
              <SlidersHorizontal size={13} />
              <span>Stream</span>
            </button>
            <button
              onClick={() => {
                setFeedViewMode('reels');
                setReelsActiveIndex(0);
              }}
              className={`py-1.5 text-xs font-black transition-all flex items-center gap-1.5 cursor-pointer border-b-2 ${
                feedViewMode === 'reels'
                  ? 'border-purple-400 text-purple-300'
                  : 'border-transparent text-slate-400 hover:text-white'
              }`}
            >
              <Film size={13} className={feedViewMode === 'reels' ? 'text-purple-300' : 'text-purple-400'} />
              <span>Swipe Reels</span>
              {filteredPosts.length > 0 && (
                <span className="text-[10px] font-mono opacity-75 tabular-nums">({filteredPosts.length})</span>
              )}
            </button>
          </div>

          <button
            onClick={() => setIsCreateModalOpen(true)}
            className="px-4 py-2 rounded-xl bg-noor-emerald/15 hover:bg-noor-emerald hover:text-slate-950 text-noor-emerald font-black text-xs flex items-center gap-2 transition-all cursor-pointer"
          >
            <Plus size={14} />
            <span>Create Post</span>
          </button>
        </div>

        {/* Live Sanctuary Engagement Metrics Strip (100% Real-Time Computed Totals) */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <div className="px-3.5 py-2.5 rounded-2xl bg-white/[0.03] border border-white/10">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Feed Posts</p>
            <p className="text-base font-black text-white font-mono tabular-nums mt-0.5">
              {liveCommunityStats.totalPosts.toLocaleString()}
            </p>
            <p className="text-[10px] text-slate-400 tabular-nums">
              {liveCommunityStats.totalPostViews.toLocaleString()} views
            </p>
          </div>
          <div className="px-3.5 py-2.5 rounded-2xl bg-white/[0.03] border border-white/10">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Comments & Replies</p>
            <p className="text-base font-black text-noor-emerald font-mono tabular-nums mt-0.5">
              {liveCommunityStats.totalPostComments.toLocaleString()}
            </p>
            <p className="text-[10px] text-slate-400 tabular-nums">
              {liveCommunityStats.totalPostSupports.toLocaleString()} hearts
            </p>
          </div>
          <div className="px-3.5 py-2.5 rounded-2xl bg-white/[0.03] border border-white/10">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Stories Live</p>
            <p className="text-base font-black text-amber-300 font-mono tabular-nums mt-0.5">
              {liveCommunityStats.totalStories.toLocaleString()}
            </p>
            <p className="text-[10px] text-slate-400 tabular-nums">
              {liveCommunityStats.totalStoryViews.toLocaleString()} views · {liveCommunityStats.totalStoryComments.toLocaleString()} comments
            </p>
          </div>
          <div className="px-3.5 py-2.5 rounded-2xl bg-white/[0.03] border border-white/10">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Khatam Broadcasts</p>
            <p className="text-base font-black text-sky-300 font-mono tabular-nums mt-0.5">
              {khatamAggregate.videos.toLocaleString()}
            </p>
            <p className="text-[10px] text-slate-400 tabular-nums">
              {khatamAggregate.views.toLocaleString()} views · {khatamAggregate.comments.toLocaleString()} comments
            </p>
          </div>
        </div>

        {/* 👑 ADMIN ONLY: Dedicated Islamic Wisdom & Visual Teaching Studio in Post Management */}
        {isAdmin && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-5 rounded-3xl bg-gradient-to-br from-emerald-950/50 via-[#081b28]/90 to-brand-depth/95 border border-emerald-500/25 shadow-xl space-y-5 overflow-hidden relative"
          >
            {/* Header / Studio Toggle */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-white/10 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-emerald-500/15 text-emerald-400 flex items-center justify-center font-black">
                  <GraduationCap size={20} />
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-emerald-300 text-[10px] font-black uppercase tracking-wider">
                      Admin Studio
                    </span>
                    <span className="text-[10px] font-mono text-slate-400 tabular-nums">
                      • {adminTeachings.length} Active Teachings
                    </span>
                  </div>
                  <h3 className="text-base font-black text-white">
                    Islamic Wisdom & Visual Teaching Creator
                  </h3>
                </div>
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                <button
                  onClick={() => setShowAdminWisdomStudio(!showAdminWisdomStudio)}
                  className="px-4 py-2 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/40 text-xs font-black uppercase tracking-wider transition-all flex items-center gap-1.5 cursor-pointer shadow-md"
                >
                  {showAdminWisdomStudio ? (
                    <>
                      <ChevronUp size={14} />
                      <span>Collapse Studio</span>
                    </>
                  ) : (
                    <>
                      <Plus size={14} />
                      <span>Upload & Manage ({adminTeachings.length})</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Collapsible Upload & Management Workspace */}
            <AnimatePresence>
              {showAdminWisdomStudio && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="space-y-6 pt-2 overflow-hidden"
                >
                  {/* Uploader Form */}
                  <form onSubmit={handleAdminPublishWisdomCard} className="space-y-4 bg-black/40 p-4 sm:p-5 rounded-3xl border border-white/10">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-black uppercase tracking-wider text-emerald-300 flex items-center gap-1.5">
                        <Upload size={13} /> Direct Image & Reflection Uploader (Stored in Firestore)
                      </h4>
                      <span className="text-[10px] text-slate-400 font-mono">Upload & delete in real time</span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {/* Title */}
                      <div className="space-y-1 sm:col-span-2">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-1">
                          Teaching Title / Sacred Theme *
                        </label>
                        <input
                          required
                          type="text"
                          value={adminWisdomTitle}
                          onChange={(e) => setAdminWisdomTitle(e.target.value)}
                          placeholder="e.g. The Highest Ranks of Taqwa / Healing in Gratitude"
                          className="w-full bg-black/50 border border-white/10 rounded-2xl py-3 px-4 text-white text-xs outline-none focus:border-emerald-400 transition-colors"
                        />
                      </div>

                      {/* Direct Image File Upload or URL */}
                      <div className="space-y-2 sm:col-span-2">
                        <div className="flex items-center justify-between pl-1">
                          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                            <ImageIcon size={13} className="text-emerald-400" />
                            <span>Sacred Picture / Visual Card *</span>
                          </label>
                          <span className="text-[9px] text-emerald-400">Direct file or URL</span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
                          {/* File input */}
                          <div className="sm:col-span-5">
                            <label className={`w-full py-3 px-4 rounded-2xl border-2 border-dashed flex items-center justify-center gap-2 cursor-pointer transition-all ${
                              isCompressingWisdomImg
                                ? 'border-emerald-400 bg-emerald-500/10 text-emerald-300'
                                : 'border-white/15 hover:border-emerald-400/50 bg-black/40 hover:bg-black/60 text-slate-300'
                            }`}>
                              <input
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={(e) => {
                                  const f = e.target.files?.[0];
                                  if (f) handleAdminWisdomFileChange(f);
                                }}
                              />
                              {isCompressingWisdomImg ? (
                                <>
                                  <RefreshCw size={14} className="animate-spin text-emerald-400" />
                                  <span className="text-xs font-bold">Compressing...</span>
                                </>
                              ) : (
                                <>
                                  <Download size={14} className="text-emerald-400 rotate-180" />
                                  <span className="text-xs font-bold">Select File from Device</span>
                                </>
                              )}
                            </label>
                          </div>

                          {/* Image URL & preview */}
                          <div className="sm:col-span-7 flex gap-2">
                            <input
                              required
                              type="text"
                              value={adminWisdomImageUrl}
                              onChange={(e) => setAdminWisdomImageUrl(e.target.value)}
                              placeholder="https://images.unsplash.com/..."
                              className="flex-1 bg-black/50 border border-white/10 rounded-2xl py-3 px-4 text-white text-xs font-mono outline-none focus:border-emerald-400 transition-colors truncate"
                            />
                            {adminWisdomImageUrl && (
                              <div className="w-12 h-11 rounded-2xl overflow-hidden bg-black/60 border border-white/10 shrink-0">
                                <img src={adminWisdomImageUrl} alt="Visual" className="w-full h-full object-cover" />
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Preset Image Selector */}
                        <div className="flex items-center gap-1.5 flex-wrap pt-1">
                          <span className="text-[9px] text-slate-500 font-bold uppercase">Presets:</span>
                          {ISLAMIC_IMAGE_PRESETS.map((preset) => (
                            <button
                              key={preset.label}
                              type="button"
                              onClick={() => setAdminWisdomImageUrl(preset.url)}
                              className={`px-2.5 py-1 rounded-xl text-[10px] font-bold transition-all border cursor-pointer ${
                                adminWisdomImageUrl === preset.url
                                  ? 'bg-emerald-500 text-slate-950 border-emerald-400 font-black'
                                  : 'bg-white/5 hover:bg-white/10 text-slate-300 border-white/5'
                              }`}
                            >
                              {preset.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Category */}
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-1">
                          Category *
                        </label>
                        <select
                          value={adminWisdomCategory}
                          onChange={(e) => setAdminWisdomCategory(e.target.value as any)}
                          className="w-full bg-black/50 border border-white/10 rounded-2xl py-3 px-4 text-white text-xs outline-none focus:border-emerald-400 transition-colors"
                        >
                          <option value="spirituality">Inner Spirituality & Tazkiyah</option>
                          <option value="hadith_pearls">Hadith Pearls</option>
                          <option value="quran_insights">Quranic Insights</option>
                          <option value="prophetic_sunnah">Prophetic Sunnah</option>
                          <option value="akhlaq_character">Akhlaq & Character</option>
                          <option value="daily_reminders">Daily Reminders</option>
                        </select>
                      </div>

                      {/* Scholar / Source */}
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-1">
                          Scholar / Authenticated Source
                        </label>
                        <input
                          type="text"
                          value={adminWisdomScholar}
                          onChange={(e) => setAdminWisdomScholar(e.target.value)}
                          placeholder="e.g. Sahih al-Bukhari / Imam al-Nawawi"
                          className="w-full bg-black/50 border border-white/10 rounded-2xl py-3 px-4 text-white text-xs outline-none focus:border-emerald-400 transition-colors"
                        />
                      </div>

                      {/* Arabic Matn */}
                      <div className="space-y-1 sm:col-span-2">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-1">
                          Arabic Quran / Hadith Text (Optional)
                        </label>
                        <input
                          dir="rtl"
                          type="text"
                          value={adminWisdomArabic}
                          onChange={(e) => setAdminWisdomArabic(e.target.value)}
                          placeholder="إِنَّمَا الأَعْمَالُ بِالنِّيَّاتِ..."
                          className="w-full bg-black/50 border border-white/10 rounded-2xl py-3 px-4 text-amber-200 text-sm font-serif outline-none focus:border-emerald-400 transition-colors text-right"
                        />
                      </div>

                      {/* Explanation Content */}
                      <div className="space-y-1 sm:col-span-2">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-1">
                          Wisdom Explanation & Reflection *
                        </label>
                        <textarea
                          required
                          rows={3}
                          value={adminWisdomContent}
                          onChange={(e) => setAdminWisdomContent(e.target.value)}
                          placeholder="Write the sacred explanation, translation, context, and practical daily action..."
                          className="w-full bg-black/50 border border-white/10 rounded-2xl p-4 text-white text-xs outline-none focus:border-emerald-400 transition-colors resize-none leading-relaxed"
                        />
                      </div>
                    </div>

                    {/* Publish Actions */}
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-3 border-t border-white/10">
                      <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-slate-300">
                        <input
                          type="checkbox"
                          checked={adminWisdomFeatured}
                          onChange={(e) => setAdminWisdomFeatured(e.target.checked)}
                          className="w-4 h-4 rounded border-white/20 accent-emerald-500 cursor-pointer"
                        />
                        <span>⭐ Pin as Featured Hero Card</span>
                      </label>

                      <button
                        type="submit"
                        disabled={isUploadingWisdom || isCompressingWisdomImg}
                        className="w-full sm:w-auto px-6 py-3 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-black rounded-2xl text-xs uppercase tracking-wider transition-all shadow-lg shadow-emerald-500/20 cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50"
                      >
                        {isUploadingWisdom ? <RefreshCw className="animate-spin" size={14} /> : <Upload size={14} />}
                        <span>Upload Teaching Card</span>
                      </button>
                    </div>
                  </form>

                  {/* Simultaneous Live Management List (Upload & Delete at the same time) */}
                  <div className="space-y-3">
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                      <h4 className="text-xs font-black uppercase tracking-wider text-slate-300 flex items-center gap-2">
                        <span>Live Teachings Repository</span>
                        <span className="px-2 py-0.5 rounded-md bg-white/10 text-slate-300 text-[10px] font-mono">
                          {adminTeachings.length} Total
                        </span>
                      </h4>

                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={wisdomSearchQuery}
                          onChange={(e) => setWisdomSearchQuery(e.target.value)}
                          placeholder="Search teachings..."
                          className="bg-black/40 border border-white/10 rounded-xl py-1.5 px-3 text-xs text-white placeholder-slate-500 outline-none focus:border-emerald-400 transition-all w-44"
                        />

                        <select
                          value={wisdomFilterCategory}
                          onChange={(e) => setWisdomFilterCategory(e.target.value)}
                          className="bg-black/40 border border-white/10 rounded-xl py-1.5 px-2 text-xs text-slate-300 outline-none focus:border-emerald-400"
                        >
                          <option value="all">All Categories</option>
                          <option value="spirituality">Spirituality</option>
                          <option value="hadith_pearls">Hadith</option>
                          <option value="quran_insights">Quran</option>
                          <option value="prophetic_sunnah">Sunnah</option>
                          <option value="akhlaq_character">Akhlaq</option>
                          <option value="daily_reminders">Reminders</option>
                        </select>
                      </div>
                    </div>

                    {/* Cards Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[380px] overflow-y-auto pr-1">
                      {adminTeachings
                        .filter(t => {
                          const matchCat = wisdomFilterCategory === 'all' || t.category === wisdomFilterCategory;
                          const q = wisdomSearchQuery.toLowerCase().trim();
                          const matchQ = !q || t.title.toLowerCase().includes(q) || t.content.toLowerCase().includes(q) || (t.scholarOrSource && t.scholarOrSource.toLowerCase().includes(q));
                          return matchCat && matchQ;
                        })
                        .map((teaching) => (
                          <div
                            key={teaching.id}
                            className="p-3.5 rounded-2xl bg-black/50 border border-white/10 hover:border-white/20 transition-all flex items-start gap-3 justify-between group shadow-md"
                          >
                            <div 
                              onClick={() => openTeachingMediaLightbox(teaching)}
                              className="w-16 h-16 rounded-xl overflow-hidden bg-black/60 border border-white/10 shrink-0 relative cursor-pointer group/timg"
                              title="Click to expand sacred visual"
                            >
                              <img src={teaching.imageUrl || '/src/assets/images/resource_quran_mushaf_1795771954829.jpg'} alt={teaching.title} referrerPolicy="no-referrer" className="w-full h-full object-cover group-hover/timg:scale-110 transition-transform duration-300" />
                              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover/timg:opacity-100 transition-opacity flex items-center justify-center text-white">
                                <Sparkles size={14} className="text-amber-300" />
                              </div>
                              {teaching.featured && (
                                <span className="absolute top-1 left-1 px-1 rounded bg-amber-500 text-black text-[8px] font-black">
                                  ⭐
                                </span>
                              )}
                            </div>

                            <div className="flex-1 min-w-0 space-y-1">
                              <div className="flex items-center justify-between text-[10px]">
                                <span className="text-emerald-400 font-bold uppercase truncate">
                                  {teaching.categoryLabel || teaching.category}
                                </span>
                                <span className="text-slate-400 truncate max-w-[90px]">
                                  {teaching.scholarOrSource || 'Tradition'}
                                </span>
                              </div>
                              <h5 className="text-xs font-bold text-white truncate">{teaching.title}</h5>
                              <p className="text-[11px] text-slate-400 line-clamp-1 leading-snug">{teaching.content}</p>
                            </div>

                            {/* Actions (Preview, Feature, 1-Click Delete) */}
                            <div className="flex flex-col gap-1 shrink-0">
                              <button
                                onClick={() => setPreviewingWisdomCard(teaching)}
                                className="p-1.5 rounded-lg bg-white/5 hover:bg-white/15 text-slate-300 hover:text-white transition-colors cursor-pointer"
                                title="Preview Card"
                              >
                                <Eye size={13} />
                              </button>

                              <button
                                onClick={() => handleAdminToggleFeaturedWisdomCard(teaching)}
                                className={`p-1.5 rounded-lg text-xs transition-colors cursor-pointer ${
                                  teaching.featured ? 'bg-amber-500/20 text-amber-300' : 'bg-white/5 text-slate-400 hover:text-amber-300'
                                }`}
                                title={teaching.featured ? 'Unpin Featured' : 'Pin Featured'}
                              >
                                ⭐
                              </button>

                              <button
                                onClick={() => handleAdminDeleteWisdomCard(teaching)}
                                className="p-1.5 rounded-lg bg-rose-500/20 hover:bg-rose-500 text-rose-300 hover:text-white border border-rose-500/30 transition-all cursor-pointer shadow-sm active:scale-95"
                                title="Delete from Firestore & App"
                              >
                                <Trash2 size={13} />
                              </button>
                            </div>
                          </div>
                        ))}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}

        {/* 🌟 INSTAGRAM-STYLE SPIRITUAL STORIES & MOMENTS ROW (Optimized Grid & Horizontal Reel with Lazy-Loading) */}
        <SpiritualStoriesSection
          userStories={userStories}
          currentUser={currentUser}
          seenStoryIds={seenStoryIds}
          onOpenStory={(index) => {
            setActiveStoryViewerIndex(index);
            const targetStory = userStories[index];
            if (targetStory) {
              setSeenStoryIds(prev => new Set([...prev, targetStory.id]));
            }
          }}
          onCreateStory={() => setIsCreateStoryModalOpen(true)}
          onLikeStory={handleLikeStory}
        />

        {/* Quick Compose Card */}
        <div
          className="p-4 sm:p-5 rounded-3xl bg-gradient-to-br from-brand-sidebar/90 via-[#081b28]/85 to-brand-depth/95 border border-white/10 hover:border-noor-emerald/35 shadow-xl cursor-pointer group transition-colors"
          onClick={() => setIsCreateModalOpen(true)}
        >
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-full bg-noor-emerald text-slate-950 shrink-0 flex items-center justify-center font-black">
              {currentUser.displayName ? currentUser.displayName[0].toUpperCase() : 'U'}
            </div>
            <div className="flex-1 border-b border-white/15 group-hover:border-noor-emerald/50 py-2.5 text-slate-400 text-xs font-medium transition-all flex items-center justify-between">
              <span>What spiritual reflection or feeling is on your heart today?</span>
              <Sparkles size={14} className="text-amber-400 shrink-0 ml-2" />
            </div>
          </div>

          <div className="flex items-center justify-between pt-3 text-slate-400 text-xs font-bold pl-13">
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1.5 text-emerald-400/80 group-hover:text-emerald-400">
                <ImageIcon size={14} /> Photo
              </span>
              <span className="flex items-center gap-1.5 text-amber-400/80 group-hover:text-amber-400">
                <Smile size={14} /> Feelings
              </span>
              <span className="flex items-center gap-1.5 text-purple-400/80 group-hover:text-purple-400">
                <Trophy size={14} /> Poll
              </span>
            </div>
            <span className="text-[10px] uppercase tracking-wider text-slate-500 font-mono">
              +50 Hasanat
            </span>
          </div>
        </div>

        {/* Category & Privacy Filter Pills */}
        <div className="space-y-2">
          {/* Privacy Level Quick Switcher */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
            <button
              onClick={() => setPrivacyFilter('all')}
              className={`px-3 py-1 rounded-xl text-[11px] font-black transition-all flex items-center gap-1.5 cursor-pointer ${
                privacyFilter === 'all'
                  ? 'bg-slate-800 text-white border border-white/20'
                  : 'bg-white/5 text-slate-400 hover:text-white'
              }`}
            >
              <Globe size={12} /> All Circles
            </button>
            <button
              onClick={() => setPrivacyFilter('public')}
              className={`px-3 py-1 rounded-xl text-[11px] font-black transition-all flex items-center gap-1.5 cursor-pointer ${
                privacyFilter === 'public'
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                  : 'bg-white/5 text-slate-400 hover:text-white'
              }`}
            >
              <Globe size={12} className="text-emerald-400" /> 🌐 Public Only
            </button>
            <button
              onClick={() => setPrivacyFilter('friends')}
              className={`px-3 py-1 rounded-xl text-[11px] font-black transition-all flex items-center gap-1.5 cursor-pointer ${
                privacyFilter === 'friends'
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                  : 'bg-white/5 text-slate-400 hover:text-white'
              }`}
            >
              <Users size={12} className="text-amber-400" /> 👥 Friends Only
            </button>
          </div>

          {/* Topic Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-2 no-scrollbar">
            {[
              'All',
              'Following',
              'How I Feel',
              'General & Life',
              'Spiritual Reminders',
              'Gratitude & Joy',
              'Reflections',
              'Quran & Tafsir',
              'Hadith Studies'
            ].map((cat) => {
              const isActive = activeCategory === cat;
              return (
                <button
                  key={cat}
                  onClick={() => {
                    setActiveCategory(cat);
                    setSelectedHashtag(null);
                  }}
                  className={`px-3.5 py-1.5 rounded-2xl text-xs font-bold transition-all shrink-0 cursor-pointer ${
                    isActive && !selectedHashtag
                      ? (cat === 'Following' ? 'bg-purple-600 text-white shadow-lg shadow-purple-600/30 border border-purple-500' : 'bg-noor-emerald text-white shadow-lg shadow-noor-emerald/20 border border-noor-emerald')
                      : 'bg-white/5 text-slate-400 hover:text-white hover:bg-white/10 border border-white/5'
                  }`}
                >
                  {cat === 'All' ? '🌟 All Content' : cat === 'Following' ? `✨ Following (${followedUserIds.size})` : cat === 'How I Feel' ? '💖 How I Feel' : cat}
                </button>
              );
            })}
          </div>
        </div>

        {/* 🌟 Trending Islamic Hashtags Section */}
        <div className="p-4 rounded-2xl bg-gradient-to-br from-brand-sidebar/85 via-[#081b28]/80 to-brand-depth/95 border border-white/10 shadow-lg space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-black uppercase tracking-wider text-white flex items-center gap-1.5">
              <Flame size={14} className="text-amber-400 fill-amber-400" />
              <span>Trending Islamic Hashtags</span>
            </h3>
            {selectedHashtag && (
              <button
                onClick={() => setSelectedHashtag(null)}
                className="text-[10px] font-black text-rose-400 hover:text-rose-300 flex items-center gap-1 cursor-pointer transition-colors"
              >
                <X size={11} />
                <span>Clear Filter</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-4 overflow-x-auto pb-1 no-scrollbar">
            {liveTrendingHashtags.map((item) => {
              const isSelected = selectedHashtag?.toLowerCase() === item.tag.toLowerCase();
              return (
                <button
                  key={item.tag}
                  onClick={() => {
                    if (isSelected) {
                      setSelectedHashtag(null);
                    } else {
                      setSelectedHashtag(item.tag);
                    }
                  }}
                  className={`py-1 text-xs font-bold transition-all shrink-0 flex items-center gap-1.5 cursor-pointer border-b-2 ${
                    isSelected
                      ? 'border-noor-emerald text-noor-emerald font-black'
                      : 'border-transparent text-slate-300 hover:text-white'
                  }`}
                >
                  <span className="text-sm">{item.icon}</span>
                  <span>{item.tag}</span>
                  <span className="text-[10px] opacity-70 font-mono tabular-nums">
                    {item.count}
                  </span>
                </button>
              );
            })}
          </div>

          {selectedHashtag && (
            <motion.div
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              className="py-1 text-[11px] font-bold text-noor-emerald flex items-center justify-between"
            >
              <span>Filtering Ummah reflections matching <strong className="text-white underline">{selectedHashtag}</strong></span>
              <span className="text-[10px] opacity-75 font-mono tabular-nums">{filteredPosts.length} reflections</span>
            </motion.div>
          )}
        </div>

        {/* Notification Toast */}
        <AnimatePresence>
          {publishSuccessMessage && (
            <motion.div
              initial={{ opacity: 0, y: -10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.95 }}
              className="p-3.5 bg-noor-emerald/20 border border-noor-emerald/40 rounded-2xl text-xs font-black text-noor-emerald text-center flex items-center justify-center gap-2 shadow-lg"
            >
              <Sparkles size={14} className="text-amber-300" />
              <span>{publishSuccessMessage}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* 🌟 1. VERTICAL SWIPE-UP NOOR REELS (Snap-Scroll Feed + Action Rail + In-Reel Comments Drawer) */}
        {feedViewMode === 'reels' && (
          <div
            className={
              reelsFullscreen
                ? 'fixed inset-0 z-[190] bg-slate-950 flex flex-col'
                : 'relative rounded-3xl bg-slate-950 border border-white/10 overflow-hidden shadow-2xl flex flex-col'
            }
          >
            {/* Top Translucent Header Bar */}
            <div className="px-4 sm:px-5 py-3 bg-gradient-to-b from-black/90 via-black/70 to-transparent flex items-center justify-between gap-3 border-b border-white/10 z-20 shrink-0">
              <div className="flex items-center gap-2.5">
                <Film size={16} className="text-purple-400" />
                <span className="text-xs font-black uppercase tracking-widest text-white">Noor Reels</span>
                {filteredPosts.length > 0 && (
                  <span className="text-[11px] font-mono text-slate-300 tabular-nums">
                    {(Math.min(reelsActiveIndex, filteredPosts.length - 1)) + 1} / {filteredPosts.length}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setReelsFullscreen(prev => !prev)}
                  className="min-h-[36px] px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 text-slate-200 text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
                  title={reelsFullscreen ? 'Exit Fullscreen Reels' : 'Expand Fullscreen Reels'}
                >
                  {reelsFullscreen ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
                  <span className="hidden sm:inline">{reelsFullscreen ? 'Exit' : 'Fullscreen'}</span>
                </button>
                <button
                  onClick={() => {
                    setReelsFullscreen(false);
                    setReelsCommentsPostId(null);
                    setFeedViewMode('stream');
                  }}
                  className="min-h-[36px] px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-black cursor-pointer transition-colors"
                >
                  Stream
                </button>
              </div>
            </div>

            {filteredPosts.length > 0 ? (
              <div className={`relative ${reelsFullscreen ? 'flex-1 min-h-0' : 'h-[72dvh] min-h-[540px] max-h-[780px]'}`}>
                {/* Snap-Scroll Vertical Viewport */}
                <div
                  ref={reelsContainerRef}
                  className="h-full w-full overflow-y-auto snap-y snap-mandatory no-scrollbar overscroll-contain scroll-smooth"
                >
                  {filteredPosts.map((post, idx) => {
                    const myVote = post.userVotes?.[currentUser.uid];
                    const myPollSelection = post.poll?.userSelections?.[currentUser.uid];
                    const isBookmarked = !!bookmarkedPosts[post.id];
                    const totalCommentCount = (post.comments || []).reduce(
                      (acc, c) => acc + 1 + ((c.replies && c.replies.length) || 0),
                      0
                    );
                    const isFollowingAuthor =
                      followedUserIds.has(post.userId || '') || followedUserIds.has(post.user);

                    return (
                      <section
                        key={post.id}
                        data-reel-index={idx}
                        data-post-card-id={post.id}
                        onDoubleClick={() => handleDoubleTapLike(post.id)}
                        className={`snap-start snap-always h-full w-full relative flex flex-col justify-between overflow-hidden select-none ${
                          post.bgStyle && post.bgStyle !== 'default' && !post.image
                            ? post.bgStyle
                            : 'bg-gradient-to-br from-[#071824] via-[#091c2a] to-[#050d14]'
                        }`}
                      >
                        {/* Fullscreen Background Media for Photo Reels */}
                        {post.image && (
                          <div className="absolute inset-0 z-0">
                            <img
                              src={post.image}
                              alt=""
                              aria-hidden="true"
                              className="w-full h-full object-cover blur-2xl scale-110 opacity-35"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/45 to-black/70" />
                          </div>
                        )}

                        {/* Double Tap Heart Pop Explosion */}
                        <AnimatePresence>
                          {heartPops[post.id] && (
                            <motion.div
                              initial={{ opacity: 0, scale: 0.35 }}
                              animate={{ opacity: 1, scale: 1.45 }}
                              exit={{ opacity: 0, scale: 1.85 }}
                              className="absolute inset-0 flex items-center justify-center pointer-events-none z-30"
                            >
                              <Heart className="text-red-500 fill-red-500 w-28 h-28 drop-shadow-[0_0_30px_rgba(239,68,68,0.85)]" />
                            </motion.div>
                          )}
                        </AnimatePresence>

                        {/* Top Author & Metadata Row */}
                        <div className="relative z-10 px-4 sm:px-6 pt-4 flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <button
                              onClick={() =>
                                setSelectedAuthorProfile({
                                  id: post.userId,
                                  name: post.user,
                                  isScholar: post.isScholar,
                                  isVerified: post.isVerified
                                })
                              }
                              className="w-10 h-10 rounded-full bg-noor-emerald/25 border border-noor-emerald/40 text-noor-emerald flex items-center justify-center font-black text-base cursor-pointer shrink-0"
                            >
                              {post.user ? post.user[0].toUpperCase() : 'U'}
                            </button>
                            <div className="min-w-0">
                              <div className="flex items-center gap-2 flex-wrap">
                                <button
                                  onClick={() =>
                                    setSelectedAuthorProfile({
                                      id: post.userId,
                                      name: post.user,
                                      isScholar: post.isScholar,
                                      isVerified: post.isVerified
                                    })
                                  }
                                  className="text-sm font-black text-white hover:text-noor-emerald truncate cursor-pointer"
                                >
                                  {post.user}
                                </button>
                                {((post.userId && post.userId !== currentUser?.uid) ||
                                  (!post.userId && post.user !== currentUser?.displayName)) && (
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleToggleFollow(post.userId || post.user, post.user, post.isScholar);
                                    }}
                                    className={`text-[11px] font-black cursor-pointer transition-colors ${
                                      isFollowingAuthor
                                        ? 'text-noor-emerald'
                                        : 'text-amber-300 hover:text-white'
                                    }`}
                                  >
                                    {isFollowingAuthor ? 'Following' : '• Follow'}
                                  </button>
                                )}
                              </div>
                              <p className="text-[11px] text-slate-300/90 flex items-center gap-1.5">
                                <span className="text-noor-emerald font-bold">{post.category}</span>
                                <span aria-hidden="true">·</span>
                                <span>{formatTimeAgo(post.time)}</span>
                              </p>
                            </div>
                          </div>

                          <button
                            onClick={() => handleReportPost(post.id)}
                            className="p-2 text-slate-400 hover:text-rose-400 rounded-xl hover:bg-white/10 transition-colors cursor-pointer"
                            title="Report Post"
                          >
                            <Flag size={15} />
                          </button>
                        </div>

                        {/* Main Center Stage (Image / Quote / Poll) + Right Action Rail */}
                        <div className="relative z-10 flex-1 min-h-0 flex items-end sm:items-center justify-between gap-3 px-4 sm:px-6 pb-4 pt-2">
                          {/* Center/Bottom Content Column */}
                          <div className="flex-1 min-w-0 flex flex-col justify-center space-y-3 max-h-full overflow-y-auto no-scrollbar pr-1">
                            {post.image && (
                              <div
                                onClick={() => openPostMediaLightbox(post)}
                                className="relative rounded-2xl overflow-hidden border border-white/15 bg-black/50 cursor-pointer group/rimg max-h-[42vh] flex items-center justify-center"
                                title="Tap to expand photo"
                              >
                                <img
                                  src={post.image}
                                  alt="Reel visual"
                                  className="w-full max-h-[42vh] object-contain"
                                />
                                <span className="absolute bottom-2 right-2 px-2 py-1 rounded-lg bg-black/70 text-white text-[10px] font-bold opacity-85">
                                  Tap to expand
                                </span>
                              </div>
                            )}

                            {post.content && (
                              <ExpandableParagraph
                                text={post.content}
                                maxWords={28}
                                isQuote={!post.image}
                                className={
                                  post.image
                                    ? 'text-sm sm:text-base text-white font-semibold leading-relaxed drop-shadow'
                                    : 'text-xl sm:text-2xl font-black text-white italic leading-relaxed tracking-wide drop-shadow-md'
                                }
                                readMoreColor="text-emerald-300 hover:text-emerald-200 underline not-italic"
                              />
                            )}

                            {post.caption && (
                              <ExpandableParagraph
                                text={post.caption}
                                maxWords={20}
                                className="text-xs text-slate-200/90 font-medium"
                                readMoreColor="text-emerald-300"
                              />
                            )}

                            {post.poll && (
                              <div className="space-y-1.5 pt-1 max-w-md">
                                {post.poll.options.map((opt) => {
                                  const percentage =
                                    post.poll!.totalVotes > 0
                                      ? Math.round((opt.votes / post.poll!.totalVotes) * 100)
                                      : 0;
                                  const isSelected = myPollSelection === opt.id;
                                  return (
                                    <button
                                      key={opt.id}
                                      disabled={!!myPollSelection}
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        handlePollVote(post.id, opt.id);
                                      }}
                                      className="w-full relative h-10 rounded-xl overflow-hidden border border-white/15 bg-black/40 text-left cursor-pointer"
                                    >
                                      <div
                                        className={`absolute left-0 top-0 h-full transition-all duration-700 ${
                                          isSelected ? 'bg-noor-gold/30' : 'bg-noor-emerald/25'
                                        }`}
                                        style={{ width: `${percentage}%` }}
                                      />
                                      <div className="relative px-3 h-full flex items-center justify-between text-xs font-bold text-white">
                                        <span>{opt.text}</span>
                                        {myPollSelection && (
                                          <span className="text-[10px] font-mono tabular-nums">{percentage}%</span>
                                        )}
                                      </div>
                                    </button>
                                  );
                                })}
                              </div>
                            )}
                          </div>

                          {/* Right Vertical Action Rail (44px+ touch targets) */}
                          <div className="flex flex-col items-center gap-3 shrink-0 pb-1">
                            <button
                              onClick={() => handleVote(post.id, 'support')}
                              className="flex flex-col items-center gap-1 cursor-pointer group/act"
                              title="Love reflection"
                            >
                              <span
                                className={`w-11 h-11 rounded-full flex items-center justify-center transition-all ${
                                  myVote === 'support'
                                    ? 'bg-red-500 text-white shadow-lg shadow-red-500/40'
                                    : 'bg-black/55 hover:bg-black/75 text-white border border-white/15'
                                }`}
                              >
                                <Heart size={19} className={myVote === 'support' ? 'fill-white' : ''} />
                              </span>
                              <span className="text-[11px] font-black text-white tabular-nums">
                                {(post.supportCount || 0).toLocaleString()}
                              </span>
                            </button>

                            <button
                              onClick={() => setReelsCommentsPostId(post.id)}
                              className="flex flex-col items-center gap-1 cursor-pointer"
                              title="View & post comments"
                            >
                              <span className="w-11 h-11 rounded-full bg-black/55 hover:bg-noor-emerald/30 text-white border border-white/15 flex items-center justify-center transition-all">
                                <MessageCircle size={19} />
                              </span>
                              <span className="text-[11px] font-black text-white tabular-nums">
                                {totalCommentCount.toLocaleString()}
                              </span>
                            </button>

                            <div className="flex flex-col items-center gap-1" title="Total views">
                              <span className="w-11 h-11 rounded-full bg-black/45 text-slate-200 border border-white/10 flex items-center justify-center">
                                <Eye size={18} />
                              </span>
                              <span className="text-[11px] font-bold text-slate-200 tabular-nums">
                                {(post.viewsCount || 0).toLocaleString()}
                              </span>
                            </div>

                            <button
                              onClick={() => toggleBookmark(post.id)}
                              className="w-11 h-11 rounded-full bg-black/55 hover:bg-amber-500/25 border border-white/15 flex items-center justify-center text-white cursor-pointer transition-all"
                              title="Bookmark reflection"
                            >
                              <Bookmark
                                size={18}
                                className={isBookmarked ? 'fill-amber-400 text-amber-400' : 'text-white'}
                              />
                            </button>

                            <button
                              onClick={() => handleSharePost(post)}
                              className="w-11 h-11 rounded-full bg-black/55 hover:bg-emerald-500/25 border border-white/15 flex items-center justify-center text-white cursor-pointer transition-all"
                              title="Share reflection"
                            >
                              <Share2 size={18} />
                            </button>
                          </div>
                        </div>

                        {/* Bottom Swipe-Up Cue & Up/Down Quick Stepper */}
                        <div className="relative z-10 px-4 sm:px-6 pb-3.5 pt-1 flex items-center justify-between border-t border-white/10 bg-black/35 backdrop-blur-sm">
                          <div className="flex items-center gap-2 text-[11px] font-bold text-slate-300">
                            {idx < filteredPosts.length - 1 ? (
                              <>
                                <ChevronUp size={15} className="text-noor-emerald motion-safe:animate-bounce" />
                                <span>Swipe up for next reflection</span>
                              </>
                            ) : (
                              <>
                                <Sparkles size={14} className="text-amber-300" />
                                <span>You reached the end — swipe down to revisit</span>
                              </>
                            )}
                          </div>

                          <div className="flex items-center gap-1.5">
                            <button
                              onClick={() => scrollToReelIndex(idx - 1)}
                              disabled={idx === 0}
                              className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 text-white disabled:opacity-30 flex items-center justify-center cursor-pointer"
                              title="Previous Reel"
                            >
                              <ChevronUp size={16} />
                            </button>
                            <button
                              onClick={() => scrollToReelIndex(idx + 1)}
                              disabled={idx >= filteredPosts.length - 1}
                              className="h-9 px-3 rounded-xl bg-purple-600 hover:bg-purple-500 text-white disabled:opacity-30 font-black text-[11px] flex items-center gap-1 cursor-pointer"
                              title="Next Reel"
                            >
                              <span>Next</span>
                              <ChevronDown size={15} />
                            </button>
                          </div>
                        </div>
                      </section>
                    );
                  })}
                </div>

                {/* In-Reel Slide-Up Comments Drawer */}
                <AnimatePresence>
                  {reelsCommentsPostId && (() => {
                    const commentPost = filteredPosts.find(p => p.id === reelsCommentsPostId);
                    if (!commentPost) return null;
                    const commentsList = commentPost.comments || [];
                    return (
                      <motion.div
                        initial={{ y: '100%' }}
                        animate={{ y: 0 }}
                        exit={{ y: '100%' }}
                        transition={{ type: 'spring', damping: 28, stiffness: 280 }}
                        className="absolute inset-x-0 bottom-0 top-[18%] z-40 rounded-t-3xl bg-slate-950/95 backdrop-blur-xl border-t border-white/15 flex flex-col shadow-2xl"
                      >
                        <div className="px-5 py-3.5 border-b border-white/10 flex items-center justify-between shrink-0">
                          <div className="flex items-center gap-2">
                            <MessageCircle size={16} className="text-noor-emerald" />
                            <h4 className="text-xs font-black uppercase tracking-widest text-white">
                              Reflections ({commentsList.reduce((acc, c) => acc + 1 + ((c.replies && c.replies.length) || 0), 0)})
                            </h4>
                          </div>
                          <button
                            onClick={() => setReelsCommentsPostId(null)}
                            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer"
                          >
                            <X size={16} />
                          </button>
                        </div>

                        <div className="flex-1 overflow-y-auto px-5 py-3 space-y-3 no-scrollbar">
                          {commentsList.length === 0 ? (
                            <div className="py-10 text-center space-y-1">
                              <p className="text-xs font-bold text-slate-300">No comments yet</p>
                              <p className="text-[11px] text-slate-500">Be the first to leave a spiritual reflection or Du'a.</p>
                            </div>
                          ) : (
                            commentsList.map((comment) => (
                              <div key={comment.id} className="py-2.5 border-b border-white/5 space-y-1.5">
                                <div className="flex items-center justify-between text-[11px]">
                                  <span className="font-black text-white">{comment.user}</span>
                                  <span className="text-slate-500">{formatTimeAgo(comment.time)}</span>
                                </div>
                                <p className="text-xs text-slate-200 leading-relaxed">{comment.text}</p>
                                {comment.imageUrl && (
                                  <img
                                    src={comment.imageUrl}
                                    alt={comment.imageCaption || 'Comment reflection'}
                                    className="w-40 max-h-32 object-cover rounded-xl border border-white/10 mt-1"
                                  />
                                )}
                                <div className="flex items-center gap-2 pt-1">
                                  <button
                                    onClick={() => handleCommentReaction(commentPost.id, comment.id, 'ameen')}
                                    className="px-2 py-0.5 rounded-lg bg-white/5 hover:bg-emerald-500/15 text-[10px] font-bold text-emerald-300 cursor-pointer"
                                  >
                                    🤲 Ameen {(comment.ameens || 0) > 0 ? `(${comment.ameens})` : ''}
                                  </button>
                                  <button
                                    onClick={() => handleCommentReaction(commentPost.id, comment.id, 'heart')}
                                    className="px-2 py-0.5 rounded-lg bg-white/5 hover:bg-rose-500/15 text-[10px] font-bold text-rose-300 cursor-pointer"
                                  >
                                    ❤️ {(comment.hearts || comment.likes || 0) > 0 ? comment.hearts || comment.likes : ''}
                                  </button>
                                </div>
                              </div>
                            ))
                          )}
                        </div>

                        <div className="p-3.5 border-t border-white/10 bg-slate-900/90 space-y-2 shrink-0">
                          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                            {QUICK_ISLAMIC_REACTIONS.slice(0, 4).map((r, i) => (
                              <button
                                key={i}
                                type="button"
                                onClick={() => handleInsertQuickReaction(commentPost.id, r.text, false)}
                                className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-emerald-500/15 text-[10px] font-bold text-slate-300 shrink-0 cursor-pointer"
                              >
                                {r.label}
                              </button>
                            ))}
                          </div>
                          <div className="flex items-center gap-2">
                            <input
                              type="text"
                              value={activePostComment?.postId === commentPost.id ? activePostComment.text : ''}
                              onChange={(e) => setActivePostComment({ postId: commentPost.id, text: e.target.value })}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') handleCommentSubmit(commentPost.id);
                              }}
                              placeholder="Share a reflection or Du'a..."
                              className="flex-1 bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-noor-emerald"
                            />
                            <button
                              onClick={() => handleCommentSubmit(commentPost.id)}
                              disabled={!(activePostComment?.postId === commentPost.id && activePostComment.text.trim())}
                              className="min-h-[40px] px-4 rounded-xl bg-noor-emerald text-slate-950 font-black text-xs disabled:opacity-40 cursor-pointer flex items-center gap-1"
                            >
                              <Send size={13} />
                              <span>Post</span>
                            </button>
                          </div>
                        </div>
                      </motion.div>
                    );
                  })()}
                </AnimatePresence>
              </div>
            ) : (
              <div className="text-center py-20 text-slate-400">
                <p className="text-sm font-bold">No reflections in this category yet.</p>
              </div>
            )}
          </div>
        )}

        {/* 🌟 2. STANDARD FEED STREAM WITH ANIMATED TRANSITIONS & SWIPE PHYSICS */}
        {feedViewMode === 'stream' && (
          <div className="space-y-5">
            {filteredPosts.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setFeedViewMode('reels');
                  setReelsActiveIndex(0);
                }}
                className="w-full p-4 rounded-2xl bg-gradient-to-r from-purple-950/70 via-[#0d1c2e] to-emerald-950/60 border border-purple-400/25 hover:border-purple-400/50 flex items-center justify-between gap-3 text-left group transition-all cursor-pointer shadow-lg"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-10 h-10 rounded-xl bg-purple-500/20 text-purple-300 flex items-center justify-center shrink-0">
                    <Film size={19} />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-black text-white group-hover:text-purple-200 transition-colors">
                      Swipe Noor Reels
                    </p>
                    <p className="text-[11px] text-slate-300/80 truncate">
                      Swipe up through {filteredPosts.length} fullscreen reflections, photos & Du'as
                    </p>
                  </div>
                </div>
                <span className="px-3 py-1.5 rounded-xl bg-purple-500 text-white text-[11px] font-black shrink-0 flex items-center gap-1">
                  <span>Swipe Up</span>
                  <ChevronUp size={13} />
                </span>
              </button>
            )}
            <AnimatePresence mode="popLayout">
              {filteredPosts.length === 0 && !loading ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="py-12 text-center space-y-6"
                >
                  {activeCategory === 'Following' ? (
                    <>
                      <div className="w-14 h-14 rounded-full bg-purple-500/10 text-purple-400 mx-auto flex items-center justify-center">
                        <Rss size={28} />
                      </div>
                      <div className="space-y-2 max-w-md mx-auto">
                        <h4 className="text-lg font-black text-white">No reflections from your following feed yet</h4>
                        <p className="text-xs text-slate-400 font-medium leading-relaxed">
                          Follow scholars and community members to get personalized reflections and instant notifications when they post!
                        </p>
                      </div>

                      {/* Real Active Contributors from Live Feed & Stories */}
                      <div className="max-w-md mx-auto space-y-2.5 text-left pt-2">
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">
                          Active Sanctuary Contributors
                        </span>
                        {liveActiveCreators.length === 0 ? (
                          <div className="p-4 rounded-2xl bg-white/5 border border-white/5 text-center text-xs text-slate-400">
                            No creators have posted reflections yet. Explore the Global Feed or share the first reflection.
                          </div>
                        ) : (
                          liveActiveCreators.map((sugg) => (
                            <div key={sugg.id} className="flex items-center justify-between p-3 rounded-2xl bg-white/5 border border-white/5">
                              <div className="flex items-center gap-3 min-w-0">
                                <div className="w-10 h-10 rounded-xl bg-purple-500/20 text-purple-300 font-black flex items-center justify-center text-sm shrink-0">
                                  {sugg.name[0]?.toUpperCase() || 'U'}
                                </div>
                                <div className="min-w-0">
                                  <div className="text-xs font-black text-white flex items-center gap-1.5 truncate">
                                    <span className="truncate">{sugg.name}</span>
                                    {sugg.isScholar && (
                                      <span className="text-amber-300 text-[10px] font-bold">· Scholar</span>
                                    )}
                                  </div>
                                  <div className="text-[10px] text-slate-400 tabular-nums">
                                    {sugg.postCount} posts · {sugg.totalViews.toLocaleString()} views · {sugg.followers} followers
                                  </div>
                                </div>
                              </div>
                              <button
                                onClick={() => handleToggleFollow(sugg.id, sugg.name, sugg.isScholar)}
                                className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center gap-1 shrink-0 ${
                                  followedUserIds.has(sugg.id) || followedUserIds.has(sugg.name)
                                    ? 'bg-noor-emerald/20 text-noor-emerald border border-noor-emerald/30'
                                    : 'bg-white/10 text-white hover:bg-noor-emerald hover:text-slate-950'
                                }`}
                              >
                                {followedUserIds.has(sugg.id) || followedUserIds.has(sugg.name) ? (
                                  <>
                                    <UserCheck size={12} />
                                    <span>Following</span>
                                  </>
                                ) : (
                                  <>
                                    <UserPlus size={12} />
                                    <span>Follow</span>
                                  </>
                                )}
                              </button>
                            </div>
                          ))
                        )}
                      </div>

                      <button
                        onClick={() => setActiveCategory('All')}
                        className="px-6 py-2.5 bg-white/10 hover:bg-white/15 text-white rounded-xl text-xs font-black transition-all uppercase tracking-wider cursor-pointer"
                      >
                        Explore Global Feed
                      </button>
                    </>
                  ) : (
                    <>
                      <div className="w-16 h-16 rounded-3xl bg-noor-emerald/10 text-noor-emerald mx-auto flex items-center justify-center">
                        <Sparkles size={32} />
                      </div>
                      <div className="space-y-1 max-w-sm mx-auto">
                        <h4 className="text-lg font-black text-white">No reflections in this filter yet</h4>
                        <p className="text-xs text-slate-400 font-medium">Be the first to share your thoughts, story, or photo with the Ummah!</p>
                      </div>
                      <button
                        onClick={() => setIsCreateModalOpen(true)}
                        className="px-6 py-2.5 bg-gradient-to-r from-noor-emerald to-teal-500 text-slate-950 rounded-xl text-xs font-black transition-all uppercase tracking-wider shadow-lg shadow-noor-emerald/20 cursor-pointer"
                      >
                        + Share First Reflection
                      </button>
                    </>
                  )}
                </motion.div>
              ) : (
                filteredPosts.map((post) => {
                  const myVote = post.userVotes?.[currentUser.uid];
                  const myPollSelection = post.poll?.userSelections?.[currentUser.uid];
                  const isBookmarked = !!bookmarkedPosts[post.id];
                  const areCommentsExpanded = expandedCommentsPostId === post.id;

                  return (
                    <motion.div
                      key={post.id}
                      id={`post-${post.id}`}
                      data-post-card-id={post.id}
                      layout
                      initial={{ opacity: 0, y: 35, scale: 0.98 }}
                      whileInView={{ opacity: 1, y: 0, scale: 1 }}
                      viewport={{ once: true, margin: "-40px" }}
                      exit={{ opacity: 0, scale: 0.92, y: -20 }}
                      transition={{ type: 'spring', damping: 24, stiffness: 280 }}
                      drag="x"
                      dragConstraints={{ left: 0, right: 0 }}
                      dragElastic={0.2}
                      onDragEnd={(_, info) => {
                        if (info.offset.x > 90) {
                          // Swiped right -> Like
                          handleVote(post.id, 'support');
                          setDragActionNotice({ id: post.id, action: 'like' });
                          setTimeout(() => setDragActionNotice(null), 1500);
                        } else if (info.offset.x < -90) {
                          // Swiped left -> Bookmark
                          toggleBookmark(post.id);
                          setDragActionNotice({ id: post.id, action: 'bookmark' });
                          setTimeout(() => setDragActionNotice(null), 1500);
                        }
                      }}
                      className={`post-card-container relative group transition-all duration-300 rounded-3xl bg-gradient-to-br from-brand-sidebar/90 via-[#081b28]/85 to-brand-depth/95 border p-5 sm:p-6 shadow-xl ${
                        post.isFlagged ? 'border-red-500/35' : 'border-white/10 hover:border-white/20'
                      }`}
                    >
                      {/* Swipe Visual Feedback Indicator */}
                      <AnimatePresence>
                        {dragActionNotice?.id === post.id && (
                          <motion.div
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0 }}
                            className="absolute top-4 right-4 z-30 px-3 py-1.5 rounded-full bg-slate-900/90 border border-emerald-500/40 text-white text-[10px] font-black flex items-center gap-1.5 shadow-xl"
                          >
                            {dragActionNotice.action === 'like' ? (
                              <>
                                <Heart size={12} className="text-red-500 fill-red-500" />
                                <span>Swiped & Liked!</span>
                              </>
                            ) : (
                              <>
                                <Bookmark size={12} className="text-amber-400 fill-amber-400" />
                                <span>Saved to Bookmarks!</span>
                              </>
                            )}
                          </motion.div>
                        )}
                      </AnimatePresence>

                      <div className="space-y-4">
                        {/* Header: User, Privacy Badge, Timestamp & Top-Right Report Flag */}
                        <div className="flex items-center justify-between relative">
                          <div className="flex items-center gap-3.5">
                            <button
                              onClick={() => setSelectedAuthorProfile({
                                id: post.userId,
                                name: post.user,
                                isScholar: post.isScholar,
                                isVerified: post.isVerified
                              })}
                              className={`w-11 h-11 rounded-2xl flex items-center justify-center text-lg font-black shadow-inner border border-white/5 cursor-pointer hover:scale-105 transition-transform ${
                                post.isScholar ? 'bg-noor-gold/15 text-noor-gold' : 'bg-noor-emerald/15 text-noor-emerald'
                              }`}
                            >
                              {post.user ? post.user[0].toUpperCase() : 'U'}
                            </button>
                            <div>
                              <div className="flex items-center gap-2 flex-wrap">
                                <button
                                  onClick={() => setSelectedAuthorProfile({
                                    id: post.userId,
                                    name: post.user,
                                    isScholar: post.isScholar,
                                    isVerified: post.isVerified
                                  })}
                                  className="font-black text-white text-sm hover:text-noor-emerald transition-colors text-left cursor-pointer"
                                >
                                  {post.user}
                                </button>
                                {post.isScholar && (
                                  <span className="text-noor-gold text-[9px] font-black uppercase tracking-widest">
                                    · Scholar
                                  </span>
                                )}
                                {post.isVerified && <CheckCircle2 size={14} className="text-noor-emerald" />}

                                {/* Follow / Following button in Stream Feed */}
                                {((post.userId && post.userId !== currentUser?.uid) || (!post.userId && post.user !== currentUser?.displayName)) && (
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleToggleFollow(post.userId || post.user, post.user, post.isScholar);
                                    }}
                                    className={`px-2.5 py-0.5 rounded-lg text-[9px] font-black transition-all flex items-center gap-1 cursor-pointer shrink-0 ${
                                      followedUserIds.has(post.userId || '') || followedUserIds.has(post.user)
                                        ? 'bg-noor-emerald/20 text-noor-emerald hover:bg-rose-500/20 hover:text-rose-300'
                                        : 'bg-white/10 text-white hover:bg-noor-emerald hover:text-white'
                                    }`}
                                    title={followedUserIds.has(post.userId || '') || followedUserIds.has(post.user) ? 'Click to unfollow' : 'Follow to receive new post notifications'}
                                  >
                                    {followedUserIds.has(post.userId || '') || followedUserIds.has(post.user) ? (
                                      <>
                                        <UserCheck size={10} className="text-noor-emerald" />
                                        <span>Following</span>
                                      </>
                                    ) : (
                                      <>
                                        <UserPlus size={10} />
                                        <span>+ Follow</span>
                                      </>
                                    )}
                                  </button>
                                )}
                                
                                {/* Privacy label */}
                                {post.privacy === 'friends' ? (
                                  <span className="text-amber-300/90 text-[9px] font-black uppercase flex items-center gap-1">
                                    <Users size={10} className="text-amber-400" /> Friends
                                  </span>
                                ) : (
                                  <span className="text-emerald-300/80 text-[9px] font-black uppercase flex items-center gap-1">
                                    <Globe size={10} className="text-emerald-400" /> Public
                                  </span>
                                )}
                              </div>
                              
                              {/* 🌟 Human-readable 'time ago' timestamp clearly below author name */}
                              <div className="flex items-center gap-1.5 mt-0.5 text-[11px] text-slate-400 font-medium">
                                <Clock size={11} className="text-slate-500 shrink-0" />
                                <span className="font-semibold text-slate-300">{formatTimeAgo(post.time)}</span>
                                <span className="w-1 h-1 bg-white/20 rounded-full" />
                                <span className="text-[10px] font-black text-noor-emerald uppercase tracking-wider">{post.category}</span>
                              </div>
                            </div>
                          </div>

                          {/* Top-Right Actions: Direct Report Flag Button & Options Menu */}
                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => handleReportPost(post.id)}
                              className="p-2 text-slate-400 hover:text-rose-400 rounded-xl hover:bg-rose-500/10 transition-colors cursor-pointer"
                              title="Report Post to Moderation"
                            >
                              <Flag size={16} />
                            </button>

                            <div className="relative">
                              <button
                                onClick={() => setOpenPostMenuId(openPostMenuId === post.id ? null : post.id)}
                                className="p-2 text-slate-500 hover:text-white rounded-xl hover:bg-white/5 transition-colors cursor-pointer"
                              >
                                <MoreHorizontal size={18} />
                              </button>

                              <AnimatePresence>
                                {openPostMenuId === post.id && (
                                  <motion.div
                                    initial={{ opacity: 0, scale: 0.95, y: -5 }}
                                    animate={{ opacity: 1, scale: 1, y: 0 }}
                                    exit={{ opacity: 0, scale: 0.95 }}
                                    className="absolute right-0 top-10 w-48 bg-slate-900/95 backdrop-blur-xl border border-white/15 rounded-2xl shadow-2xl z-30 py-2 divide-y divide-white/5"
                                  >
                                    <div className="py-1">
                                      <button
                                        onClick={() => {
                                          handleCopyContent(post.id, post.content);
                                          setOpenPostMenuId(null);
                                        }}
                                        className="w-full px-4 py-2.5 text-xs text-slate-300 hover:text-white hover:bg-white/5 flex items-center gap-2.5 transition-colors text-left"
                                      >
                                        {copiedPostId === post.id ? <Check size={14} className="text-noor-emerald" /> : <Copy size={14} />}
                                        <span>{copiedPostId === post.id ? 'Copied' : 'Copy Reflection'}</span>
                                      </button>
                                    </div>

                                    <div className="py-1">
                                      {(post.userId === currentUser?.uid || isAdmin) && (
                                        <button
                                          onClick={() => {
                                            setOpenPostMenuId(null);
                                            handleDeletePost(post.id);
                                          }}
                                          className="w-full px-4 py-2.5 text-xs text-red-400 hover:text-red-300 hover:bg-red-500/10 flex items-center gap-2.5 transition-colors text-left font-medium"
                                        >
                                          <Trash2 size={14} />
                                          <span>Delete Post</span>
                                        </button>
                                      )}

                                      <button
                                        onClick={() => {
                                          setOpenPostMenuId(null);
                                          handleReportPost(post.id);
                                        }}
                                        className="w-full px-4 py-2.5 text-xs text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 flex items-center gap-2.5 transition-colors text-left font-medium"
                                      >
                                        <Flag size={14} />
                                        <span>Report Content</span>
                                      </button>
                                    </div>
                                  </motion.div>
                                )}
                              </AnimatePresence>
                            </div>
                          </div>
                        </div>

                        {/* Post Visual Body with Double-Tap Heart Trigger & Scale-Up Icon */}
                        <div 
                          onDoubleClick={() => handleDoubleTapLike(post.id)}
                          onTouchEnd={() => handleContentTouch(post.id)}
                          className="space-y-4 relative select-none cursor-pointer group/body"
                        >
                          {/* Heart Pop Overlay with Dynamic Scale-Up Effect */}
                          <AnimatePresence>
                            {heartPops[post.id] && (
                              <motion.div 
                                initial={{ opacity: 0, scale: 0.2, rotate: -12 }}
                                animate={{ 
                                  opacity: [0, 1, 1, 0],
                                  scale: [0.2, 1.45, 1.25, 1.6],
                                  rotate: [-12, 0, 6, 0],
                                  y: [0, -10, -22, -38]
                                }}
                                exit={{ opacity: 0, scale: 1.8 }}
                                transition={{ duration: 0.85, times: [0, 0.25, 0.7, 1], ease: "easeOut" }}
                                className="absolute inset-0 flex items-center justify-center pointer-events-none z-30"
                              >
                                <div className="relative flex items-center justify-center">
                                  <motion.div
                                    initial={{ scale: 0.5, opacity: 0.9 }}
                                    animate={{ scale: 2.2, opacity: 0 }}
                                    transition={{ duration: 0.75, ease: "easeOut" }}
                                    className="absolute w-28 h-28 rounded-full bg-gradient-to-r from-red-500/50 to-pink-500/50 blur-lg"
                                  />
                                  <Heart className="text-red-500 fill-red-500 w-24 h-24 drop-shadow-[0_0_35px_rgba(239,68,68,0.95)] stroke-[2.5]" />
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>

                          {post.bgStyle && post.bgStyle !== 'default' && !post.image ? (
                            <div 
                              className={`p-7 sm:p-8 rounded-2xl ${post.bgStyle} flex flex-col items-center justify-center min-h-[180px] text-center relative group overflow-hidden`}
                            >
                              <div className="absolute inset-0 bg-white/[0.02] bg-[radial-gradient(#ffffff15_1px,transparent_1px)] [background-size:16px_16px] pointer-events-none" />
                              <ExpandableParagraph
                                text={post.content}
                                maxWords={15}
                                isQuote={true}
                                className="text-lg sm:text-2xl font-black italic leading-relaxed tracking-wide drop-shadow-md relative z-10 max-w-md"
                                readMoreColor="text-white bg-black/40 hover:bg-black/60 px-2.5 py-1 rounded-xl border border-white/20 not-italic inline-block mt-2"
                              />
                            </div>
                          ) : (
                            <ExpandableParagraph
                              text={post.content}
                              maxWords={15}
                              className="text-base sm:text-lg text-slate-200 leading-relaxed font-medium"
                              readMoreColor="text-noor-emerald hover:text-emerald-300"
                            />
                          )}

                          {/* Image Attachment with High-Craft Lightbox Expansion */}
                          {post.image && (
                            <div 
                              onClick={() => openPostMediaLightbox(post)}
                              className="rounded-2xl overflow-hidden border border-white/10 relative group bg-black cursor-pointer"
                              title="Click to view & expand photo"
                            >
                              <img
                                src={post.image}
                                alt="Reflection visual"
                                loading="lazy"
                                decoding="async"
                                referrerPolicy="no-referrer"
                                className={`w-full max-h-[420px] object-cover transition-all group-hover:scale-[1.01] duration-300 ${
                                  post.filterPreset === 'warm' ? 'sepia-[0.25] saturate-125' :
                                  post.filterPreset === 'emerald' ? 'hue-rotate-15 contrast-105' :
                                  post.filterPreset === 'golden' ? 'brightness-105 saturate-150' :
                                  post.filterPreset === 'bw' ? 'grayscale contrast-125' : ''
                                }`}
                              />

                              {/* Hover expansion banner */}
                              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-between p-4 pointer-events-none">
                                <span className="px-3 py-1.5 rounded-xl bg-black/70 backdrop-blur-md border border-white/20 text-white text-[11px] font-bold flex items-center gap-1.5 shadow-lg">
                                  <Sparkles size={13} className="text-amber-300" />
                                  <span>Tap to Expand Fullscreen</span>
                                </span>
                              </div>

                              {post.caption && (
                                <div className="p-3 bg-slate-900/90 border-t border-white/10 text-xs text-slate-300 font-medium">
                                  <ExpandableParagraph
                                    text={post.caption}
                                    maxWords={15}
                                    className="text-xs text-slate-300 font-medium"
                                    readMoreColor="text-noor-emerald hover:text-emerald-300"
                                  />
                                </div>
                              )}
                            </div>
                          )}

                          {/* Poll Options */}
                          {post.poll && (
                            <div className="space-y-2 py-2 border-y border-white/5">
                              {post.poll.options.map((opt) => {
                                const percentage = post.poll!.totalVotes > 0 
                                  ? Math.round((opt.votes / post.poll!.totalVotes) * 100) 
                                  : 0;
                                const isSelected = myPollSelection === opt.id;

                                return (
                                  <button
                                    key={opt.id}
                                    disabled={!!myPollSelection}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handlePollVote(post.id, opt.id);
                                    }}
                                    className="w-full relative h-11 rounded-xl overflow-hidden group/poll border border-white/10 hover:border-noor-gold/30 transition-all text-left cursor-pointer"
                                  >
                                    <div 
                                      className={`absolute left-0 top-0 h-full transition-all duration-1000 ${isSelected ? 'bg-noor-gold/25' : 'bg-noor-emerald/15'}`}
                                      style={{ width: `${percentage}%` }}
                                    />
                                    <div className="relative px-4 h-full flex items-center justify-between">
                                      <span className={`text-xs font-bold ${isSelected ? 'text-noor-gold' : 'text-white'}`}>
                                        {opt.text}
                                      </span>
                                      {myPollSelection && (
                                        <span className="text-[10px] font-black text-slate-400 tabular-nums">{percentage}%</span>
                                      )}
                                    </div>
                                  </button>
                                );
                              })}
                              {myPollSelection && (
                                <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest tabular-nums">
                                  {post.poll.totalVotes} total responses
                                </p>
                              )}
                            </div>
                          )}
                        </div>

                        {/* Interactive Actions Footer */}
                        <div className="pt-3 flex flex-wrap items-center justify-between gap-3">
                          <div className="flex items-center gap-2">
                            <motion.button
                              whileTap={{ scale: 0.85 }}
                              animate={{ scale: myVote === 'support' || heartPops[post.id] ? [1, 1.3, 1] : 1 }}
                              transition={{ duration: 0.35, ease: "easeOut" }}
                              onClick={() => handleVote(post.id, 'support')}
                              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl transition-all font-black text-[10px] uppercase tracking-widest cursor-pointer ${
                                myVote === 'support' 
                                  ? 'bg-red-500/15 text-red-400 border border-red-500/30 shadow-md' 
                                  : 'text-slate-400 hover:text-red-400'
                              }`}
                            >
                              <Heart size={15} className={myVote === 'support' ? 'fill-red-500 text-red-500' : ''} />
                              <span>{post.supportCount}</span>
                            </motion.button>

                            <button
                              onClick={() => handleVote(post.id, 'reconsider')}
                              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl transition-all font-black text-[10px] uppercase tracking-widest cursor-pointer ${
                                myVote === 'reconsider' 
                                  ? 'bg-amber-500/15 text-amber-400 border border-amber-500/30' 
                                  : 'text-slate-400 hover:text-amber-400'
                              }`}
                              title="Reconsider / feedback"
                            >
                              <ArrowDown size={14} />
                              <span>{post.reconsiderCount}</span>
                            </button>

                            <div className="w-px h-5 bg-white/10 mx-1" />

                            <button
                              onClick={() => setExpandedCommentsPostId(areCommentsExpanded ? null : post.id)}
                              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl font-bold text-[10px] uppercase tracking-widest transition-all cursor-pointer ${
                                areCommentsExpanded 
                                  ? 'bg-noor-emerald/20 text-noor-emerald border border-noor-emerald/40 shadow-sm shadow-noor-emerald/10' 
                                  : 'text-slate-400 hover:text-white bg-white/5 hover:bg-white/10 border border-white/5'
                              }`}
                              title={areCommentsExpanded ? "Hide spiritual comments" : "View spiritual comments"}
                            >
                              <MessageCircle size={15} className={areCommentsExpanded ? "fill-noor-emerald/20 text-noor-emerald" : ""} />
                              <span>{(post.comments || []).reduce((acc, c) => acc + 1 + ((c.replies && c.replies.length) || 0), 0)}</span>
                              <span className="hidden sm:inline text-[9px] capitalize font-medium">{areCommentsExpanded ? 'Hide' : 'Reflect'}</span>
                            </button>

                            <span
                              className="inline-flex items-center gap-1.5 text-slate-400 text-[10px] font-bold tabular-nums px-1.5"
                              title="Total post views"
                            >
                              <Eye size={14} className="text-slate-400" />
                              <span>{(post.viewsCount || 0).toLocaleString()}</span>
                            </span>
                          </div>

                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => toggleBookmark(post.id)}
                              className={`p-2.5 rounded-xl border transition-all cursor-pointer ${
                                isBookmarked ? 'bg-amber-500/20 text-amber-400 border-amber-500/40' : 'bg-white/5 border-white/5 text-slate-400 hover:text-white'
                              }`}
                              title="Bookmark post"
                            >
                              <Bookmark size={16} className={isBookmarked ? 'fill-amber-400' : ''} />
                            </button>

                            {/* 🌟 Native Device Share Button */}
                            <button
                              onClick={() => handleSharePost(post)}
                              className="p-2.5 rounded-xl bg-white/5 border border-white/5 text-slate-400 hover:text-emerald-400 hover:border-emerald-500/30 transition-all cursor-pointer flex items-center gap-1.5"
                              title="Share reflection outside app"
                            >
                              <Share2 size={16} />
                              <span className="text-[10px] font-black uppercase tracking-wider hidden sm:inline">Share</span>
                            </button>
                          </div>
                        </div>

                        {/* 🌟 Threaded Comments Drawer - Hidden by default until tapped */}
                        <AnimatePresence>
                          {areCommentsExpanded && (
                            <motion.div
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: 'auto' }}
                              exit={{ opacity: 0, height: 0 }}
                              className="pt-4 border-t border-white/5 space-y-4"
                            >
                              {/* Thread Notification Subscription Status */}
                              {((post.comments || []).some(c => c.userId === currentUser?.uid || (c.replies || []).some(r => r.userId === currentUser?.uid)) || post.userId === currentUser?.uid) && (
                                <div className="flex items-center justify-between py-1.5 border-b border-emerald-500/20 text-emerald-300 text-[10px] font-black uppercase tracking-wider">
                                  <div className="flex items-center gap-2">
                                    <Bell size={12} className="text-emerald-400" />
                                    <span>Spiritual Thread Active &bull; Reply Alerts Enabled</span>
                                  </div>
                                  <span className="text-[9px] font-bold text-emerald-400/80 lowercase italic font-sans">
                                    tracking blessings
                                  </span>
                                </div>
                              )}

                              {/* Comment List */}
                              {(post.comments && post.comments.length > 0) ? (
                                <div className="divide-y divide-white/[0.06]">
                                  {post.comments.map((comment) => {
                                    const canPinComment = currentUser?.uid === post.userId || isAdmin;
                                    const userHasAmeen = comment.userReactions?.[currentUser?.uid] === 'ameen';
                                    const userHasHeart = comment.userReactions?.[currentUser?.uid] === 'heart' || comment.userReactions?.[currentUser?.uid] === 'like';
                                    
                                    const isScholarComment = comment.userRole === 'scholar' || comment.user.toLowerCase().includes('dr.') || comment.user.toLowerCase().includes('sheikh') || comment.user.toLowerCase().includes('ustad');
                                    const isHafizComment = comment.userRole === 'hafiz' || comment.user.toLowerCase().includes('hafiz');
                                    const isImamComment = comment.userRole === 'imam' || comment.user.toLowerCase().includes('imam');
                                    const isContributor = comment.userRole === 'contributor';

                                    return (
                                      <div key={comment.id} className="py-3 space-y-2">
                                        {/* Top-Level Root Comment */}
                                        <div className={`flex items-start gap-3 group/comment relative transition-all ${
                                          comment.isPinned ? 'border-l-2 border-amber-400 pl-3' : ''
                                        }`}>
                                          {/* Avatar with Role Aura */}
                                          <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-xs font-black shrink-0 border relative ${
                                            isScholarComment 
                                              ? 'bg-gradient-to-br from-amber-500/30 to-amber-700/30 text-amber-300 border-amber-500/40 shadow-sm shadow-amber-500/20'
                                              : isHafizComment
                                              ? 'bg-gradient-to-br from-emerald-500/30 to-teal-700/30 text-emerald-300 border-emerald-500/40'
                                              : 'bg-gradient-to-br from-teal-500/20 to-slate-800 text-teal-300 border-white/10'
                                          }`}>
                                            {comment.user ? comment.user[0].toUpperCase() : 'U'}
                                            {comment.isPinned && (
                                              <span className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-amber-400 text-slate-950 flex items-center justify-center shadow">
                                                <Pin size={9} className="fill-slate-950" />
                                              </span>
                                            )}
                                          </div>

                                          {/* Comment Content & Metadata */}
                                          <div className="flex-1 space-y-1.5 min-w-0">
                                            <div className="flex items-center justify-between gap-2 flex-wrap">
                                              <div className="flex items-center gap-2 flex-wrap">
                                                <span className="text-xs font-black text-white">{comment.user}</span>
                                                
                                                {/* Role & Verification Badges */}
                                                {isScholarComment && (
                                                  <span className="text-[9px] font-black text-amber-300 bg-amber-500/15 border border-amber-500/30 px-2 py-0.5 rounded-md flex items-center gap-1">
                                                    <GraduationCap size={10} />
                                                    <span>Scholar</span>
                                                  </span>
                                                )}
                                                {isHafizComment && (
                                                  <span className="text-[9px] font-black text-emerald-300 bg-emerald-500/15 border border-emerald-500/30 px-2 py-0.5 rounded-md flex items-center gap-1">
                                                    <BookOpen size={10} />
                                                    <span>Hafiz</span>
                                                  </span>
                                                )}
                                                {isImamComment && (
                                                  <span className="text-[9px] font-black text-teal-300 bg-teal-500/15 border border-teal-500/30 px-2 py-0.5 rounded-md flex items-center gap-1">
                                                    <ShieldCheck size={10} />
                                                    <span>Imam</span>
                                                  </span>
                                                )}
                                                {isContributor && (
                                                  <span className="text-[9px] font-bold text-sky-300 bg-sky-500/15 border border-sky-500/30 px-2 py-0.5 rounded-md flex items-center gap-1">
                                                    <Sparkles size={9} />
                                                    <span>Contributor</span>
                                                  </span>
                                                )}

                                                {comment.isPinned && (
                                                  <span className="text-[9px] font-black text-amber-300 bg-amber-500/20 border border-amber-500/40 px-2 py-0.5 rounded-md flex items-center gap-1">
                                                    <Pin size={9} className="fill-amber-300" />
                                                    <span>Pinned Reflection</span>
                                                  </span>
                                                )}

                                                <span className="text-[9px] text-slate-500 font-semibold flex items-center gap-1">
                                                  <Clock size={9} />
                                                  <span>{formatTimeAgo(comment.time)}</span>
                                                </span>
                                              </div>

                                              {/* Actions menu for comment */}
                                              <div className="flex items-center gap-1">
                                                {/* Copy Button */}
                                                <button
                                                  onClick={() => handleCopyCommentText(comment.id, comment.text)}
                                                  className="p-1 text-slate-400 hover:text-white transition-colors cursor-pointer"
                                                  title="Copy reflection"
                                                >
                                                  {copiedCommentId === comment.id ? (
                                                    <Check size={12} className="text-noor-emerald" />
                                                  ) : (
                                                    <Copy size={12} />
                                                  )}
                                                </button>

                                                {/* Pin Button for Post Author or Admin */}
                                                {canPinComment && (
                                                  <button
                                                    onClick={() => handleTogglePinComment(post.id, comment.id)}
                                                    className={`p-1 transition-colors cursor-pointer ${
                                                      comment.isPinned ? 'text-amber-400 hover:text-amber-300' : 'text-slate-500 hover:text-amber-400 opacity-0 group-hover/comment:opacity-100'
                                                    }`}
                                                    title={comment.isPinned ? "Unpin reflection" : "Pin reflection to top"}
                                                  >
                                                    <Pin size={12} className={comment.isPinned ? "fill-amber-400" : ""} />
                                                  </button>
                                                )}

                                                {/* Delete Button (Comment Author or Admin Only) */}
                                                {(comment.userId === currentUser?.uid || isAdmin) && (
                                                  <button
                                                    onClick={() => handleDeleteComment(post.id, comment.id)}
                                                    className="opacity-0 group-hover/comment:opacity-100 p-1 text-slate-500 hover:text-rose-400 transition-all cursor-pointer"
                                                    title="Delete comment"
                                                  >
                                                    <Trash2 size={12} />
                                                  </button>
                                                )}
                                              </div>
                                            </div>

                                            {/* Comment Text */}
                                            <p className="text-xs text-slate-200 font-medium leading-relaxed whitespace-pre-wrap">{comment.text}</p>

                                            {/* 🌟 Attached Spiritual Activity Photo */}
                                            {comment.imageUrl && (
                                              <div className="mt-2.5 max-w-sm rounded-xl overflow-hidden border border-white/10 hover:border-emerald-500/40 bg-black/40 group/cimg relative transition-all shadow-md">
                                                <div 
                                                  onClick={() => openCommentMediaLightbox(comment.imageUrl!, comment.user, comment.imageCaption, comment.text)}
                                                  className="cursor-pointer relative overflow-hidden group/zoom"
                                                >
                                                  <img 
                                                    src={comment.imageUrl} 
                                                    alt={comment.imageCaption || "Spiritual activity"} 
                                                    className="w-full max-h-56 object-cover group-hover/zoom:scale-105 transition-transform duration-300"
                                                    loading="lazy"
                                                    referrerPolicy="no-referrer"
                                                  />
                                                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover/zoom:opacity-100 transition-opacity flex items-end p-2.5 justify-between">
                                                    <span className="text-[10px] font-bold text-white flex items-center gap-1">
                                                      <Eye size={12} className="text-emerald-400" />
                                                      <span>Tap to view photo</span>
                                                    </span>
                                                    <span className="text-[9px] font-black text-amber-300 bg-amber-500/20 px-1.5 py-0.5 rounded backdrop-blur-sm">
                                                      Spiritual Activity
                                                    </span>
                                                  </div>
                                                </div>
                                                {comment.imageCaption && (
                                                  <div className="px-2.5 py-1.5 bg-white/[0.03] border-t border-white/5 flex items-center justify-between text-[10px] text-slate-300">
                                                    <span className="truncate italic font-medium">{comment.imageCaption}</span>
                                                  </div>
                                                )}
                                              </div>
                                            )}
                                            
                                            {/* Islamic Interactive Reactions & Reply Bar */}
                                            <div className="pt-2 flex items-center gap-2 flex-wrap">
                                              {/* Ameen Reaction Button */}
                                              <button
                                                onClick={() => handleCommentReaction(post.id, comment.id, 'ameen')}
                                                className={`px-2.5 py-1 rounded-xl text-[10px] font-black flex items-center gap-1.5 transition-all cursor-pointer ${
                                                  userHasAmeen
                                                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow-sm shadow-emerald-500/20 scale-105'
                                                    : 'bg-white/5 hover:bg-emerald-500/10 text-slate-300 hover:text-emerald-300 border border-white/5'
                                                }`}
                                                title="Say Ameen / Support reflection (+5 Hasanat)"
                                              >
                                                <span>🤲</span>
                                                <span>Ameen</span>
                                                {(comment.ameens || 0) > 0 && (
                                                  <span className="font-sans font-bold text-[9px] opacity-90">({comment.ameens})</span>
                                                )}
                                              </button>

                                              {/* Noor Heart Reaction Button */}
                                              <button
                                                onClick={() => handleCommentReaction(post.id, comment.id, 'heart')}
                                                className={`px-2.5 py-1 rounded-xl text-[10px] font-black flex items-center gap-1.5 transition-all cursor-pointer ${
                                                  userHasHeart
                                                    ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40 shadow-sm shadow-rose-500/20 scale-105'
                                                    : 'bg-white/5 hover:bg-rose-500/10 text-slate-300 hover:text-rose-300 border border-white/5'
                                                }`}
                                                title="Send Noor / Heart (+5 Hasanat)"
                                              >
                                                <Heart size={11} className={userHasHeart ? 'fill-rose-400 text-rose-400' : ''} />
                                                <span>Noor</span>
                                                {((comment.hearts || comment.likes || 0) > 0) && (
                                                  <span className="font-sans font-bold text-[9px] opacity-90">({comment.hearts || comment.likes})</span>
                                                )}
                                              </button>

                                              {/* Reply Action Button */}
                                              <button
                                                onClick={() => {
                                                  if (replyingTo?.commentId === comment.id) {
                                                    setReplyingTo(null);
                                                    setReplyText('');
                                                  } else {
                                                    setReplyingTo({
                                                      postId: post.id,
                                                      parentCommentId: comment.id,
                                                      commentId: comment.id,
                                                      userName: comment.user
                                                    });
                                                    setReplyText('');
                                                  }
                                                }}
                                                className={`px-2.5 py-1 rounded-xl text-[10px] font-black flex items-center gap-1.5 cursor-pointer transition-all ${
                                                  replyingTo?.commentId === comment.id
                                                    ? 'bg-noor-emerald text-slate-950 font-black'
                                                    : 'bg-white/5 hover:bg-white/10 text-slate-300 hover:text-noor-emerald border border-white/5'
                                                }`}
                                              >
                                                <MessageSquare size={11} />
                                                <span>Reply</span>
                                                {comment.replies && comment.replies.length > 0 && (
                                                  <span className="text-[9px] opacity-80">({comment.replies.length})</span>
                                                )}
                                              </button>
                                            </div>
                                          </div>
                                        </div>

                                        {/* Threaded Nested Replies */}
                                        {comment.replies && comment.replies.length > 0 && (
                                          <div className="ml-5 sm:ml-8 pl-3 border-l border-emerald-500/25 divide-y divide-white/[0.05] mt-2">
                                            {comment.replies.map((reply) => {
                                              const userHasReplyAmeen = reply.userReactions?.[currentUser?.uid] === 'ameen';
                                              const userHasReplyHeart = reply.userReactions?.[currentUser?.uid] === 'heart' || reply.userReactions?.[currentUser?.uid] === 'like';
                                              const isScholarReply = reply.userRole === 'scholar' || reply.user.toLowerCase().includes('dr.') || reply.user.toLowerCase().includes('sheikh') || reply.user.toLowerCase().includes('ustad');

                                              return (
                                                <div key={reply.id} className="flex items-start gap-2.5 group/reply py-2.5 transition-all">
                                                  <div className="w-7 h-7 rounded-lg bg-teal-500/20 text-teal-300 flex items-center justify-center text-[10px] font-black shrink-0 border border-teal-500/30">
                                                    {reply.user ? reply.user[0].toUpperCase() : 'U'}
                                                  </div>
                                                  <div className="flex-1 space-y-1 min-w-0">
                                                    <div className="flex items-center justify-between gap-1.5 flex-wrap">
                                                      <div className="flex items-center gap-1.5 flex-wrap">
                                                        <span className="text-[11px] font-black text-white">{reply.user}</span>
                                                        {isScholarReply && (
                                                          <span className="text-[8px] font-black text-amber-300 bg-amber-500/15 border border-amber-500/30 px-1.5 py-0.2 rounded">
                                                            Scholar
                                                          </span>
                                                        )}
                                                        {reply.replyToUser && (
                                                          <span className="text-[9px] font-bold text-noor-emerald bg-noor-emerald/10 px-1.5 py-0.2 rounded-md">
                                                            @{reply.replyToUser}
                                                          </span>
                                                        )}
                                                        <span className="text-[8px] text-slate-500 font-semibold">
                                                          {formatTimeAgo(reply.time)}
                                                        </span>
                                                      </div>
                                                      <div className="flex items-center gap-1">
                                                        <button
                                                          onClick={() => handleCopyCommentText(reply.id, reply.text)}
                                                          className="p-0.5 text-slate-500 hover:text-white transition-colors cursor-pointer"
                                                          title="Copy reply"
                                                        >
                                                          {copiedCommentId === reply.id ? <Check size={10} className="text-noor-emerald" /> : <Copy size={10} />}
                                                        </button>
                                                        {(reply.userId === currentUser?.uid || isAdmin) && (
                                                          <button
                                                            onClick={() => handleDeleteComment(post.id, reply.id, comment.id)}
                                                            className="opacity-0 group-hover/reply:opacity-100 p-0.5 text-slate-500 hover:text-rose-400 transition-all cursor-pointer"
                                                            title="Delete reply"
                                                          >
                                                            <Trash2 size={11} />
                                                          </button>
                                                        )}
                                                      </div>
                                                    </div>
                                                    <p className="text-xs text-slate-300 font-medium leading-relaxed whitespace-pre-wrap">{reply.text}</p>

                                                    {/* 🌟 Attached Photo in Reply */}
                                                    {reply.imageUrl && (
                                                      <div className="mt-2 max-w-xs rounded-lg overflow-hidden border border-white/10 hover:border-emerald-500/40 bg-black/30 group/rimg relative transition-all shadow-sm">
                                                        <div 
                                                          onClick={() => openCommentMediaLightbox(reply.imageUrl!, reply.user, reply.imageCaption, reply.text)}
                                                          className="cursor-pointer relative overflow-hidden group/zoom"
                                                        >
                                                          <img 
                                                            src={reply.imageUrl} 
                                                            alt={reply.imageCaption || "Spiritual activity"} 
                                                            className="w-full max-h-40 object-cover group-hover/zoom:scale-105 transition-transform duration-300"
                                                            loading="lazy"
                                                            referrerPolicy="no-referrer"
                                                          />
                                                          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover/zoom:opacity-100 transition-opacity flex items-end p-2 justify-between">
                                                            <span className="text-[9px] font-bold text-white flex items-center gap-1">
                                                              <Eye size={11} className="text-emerald-400" />
                                                              <span>Expand</span>
                                                            </span>
                                                          </div>
                                                        </div>
                                                        {reply.imageCaption && (
                                                          <div className="px-2 py-1 bg-white/[0.02] border-t border-white/5 text-[9px] text-slate-400 truncate italic">
                                                            {reply.imageCaption}
                                                          </div>
                                                        )}
                                                      </div>
                                                    )}
                                                    
                                                    {/* Nested Reply Action Bar with Reactions */}
                                                    <div className="pt-1 flex items-center gap-2 flex-wrap">
                                                      <button
                                                        onClick={() => handleCommentReaction(post.id, reply.id, 'ameen', comment.id)}
                                                        className={`px-2 py-0.5 rounded-lg text-[9px] font-bold flex items-center gap-1 transition-all cursor-pointer ${
                                                          userHasReplyAmeen
                                                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-black'
                                                            : 'bg-white/5 hover:bg-emerald-500/10 text-slate-400 hover:text-emerald-300'
                                                        }`}
                                                      >
                                                        <span>🤲</span>
                                                        <span>Ameen</span>
                                                        {(reply.ameens || 0) > 0 && <span>({reply.ameens})</span>}
                                                      </button>

                                                      <button
                                                        onClick={() => handleCommentReaction(post.id, reply.id, 'heart', comment.id)}
                                                        className={`px-2 py-0.5 rounded-lg text-[9px] font-bold flex items-center gap-1 transition-all cursor-pointer ${
                                                          userHasReplyHeart
                                                            ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30 font-black'
                                                            : 'bg-white/5 hover:bg-rose-500/10 text-slate-400 hover:text-rose-300'
                                                        }`}
                                                      >
                                                        <Heart size={9} className={userHasReplyHeart ? 'fill-rose-400 text-rose-400' : ''} />
                                                        {(reply.hearts || reply.likes || 0) > 0 && <span>({reply.hearts || reply.likes})</span>}
                                                      </button>

                                                      <button
                                                        onClick={() => {
                                                          setReplyingTo({
                                                            postId: post.id,
                                                            parentCommentId: comment.id,
                                                            commentId: reply.id,
                                                            userName: reply.user
                                                          });
                                                          setReplyText('');
                                                        }}
                                                        className="text-[9px] font-black text-slate-400 hover:text-noor-emerald flex items-center gap-1 cursor-pointer transition-colors px-1"
                                                      >
                                                        <MessageSquare size={10} />
                                                        <span>Reply</span>
                                                      </button>
                                                    </div>
                                                  </div>
                                                </div>
                                              );
                                            })}
                                          </div>
                                        )}

                                        {/* Inline Threaded Reply Composer with Islamic Quick Chips & Photo Attachment */}
                                        {replyingTo?.postId === post.id && replyingTo?.parentCommentId === comment.id && (
                                          <motion.div 
                                            initial={{ opacity: 0, y: -5 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            className="ml-5 sm:ml-8 pl-3 border-l-2 border-emerald-500/40 mt-2 space-y-2"
                                          >
                                            <div className="flex items-center justify-between text-[10px] font-black text-noor-emerald bg-noor-emerald/10 px-2.5 py-1 rounded-lg">
                                              <span className="flex items-center gap-1.5">
                                                <span>Replying in thread to</span>
                                                <strong className="text-white">@{replyingTo.userName}</strong>
                                              </span>
                                              <button 
                                                onClick={() => {
                                                  setReplyingTo(null);
                                                  setReplyText('');
                                                  setReplyImageAttachment(null);
                                                  setActivePhotoPicker(null);
                                                }}
                                                className="text-slate-400 hover:text-white cursor-pointer"
                                              >
                                                <X size={12} />
                                              </button>
                                            </div>

                                            {/* Attached Photo Preview in Reply */}
                                            {replyImageAttachment?.commentId === comment.id && (
                                              <div className="flex items-center gap-2 p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/30">
                                                <img 
                                                  src={replyImageAttachment.imageUrl} 
                                                  alt="Attachment" 
                                                  className="w-10 h-10 rounded-lg object-cover border border-white/10"
                                                />
                                                <div className="flex-1 min-w-0">
                                                  <p className="text-[10px] font-bold text-white truncate">{replyImageAttachment.caption}</p>
                                                  <span className="text-[8px] text-emerald-400 font-semibold">+15 Hasanat attached</span>
                                                </div>
                                                <button
                                                  type="button"
                                                  onClick={() => setReplyImageAttachment(null)}
                                                  className="p-1 text-slate-400 hover:text-rose-400 cursor-pointer"
                                                >
                                                  <X size={12} />
                                                </button>
                                              </div>
                                            )}

                                            {/* Quick Islamic Reaction Pills for Reply */}
                                            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
                                              {QUICK_ISLAMIC_REACTIONS.slice(0, 4).map((r, i) => (
                                                <button
                                                  key={i}
                                                  type="button"
                                                  onClick={() => handleInsertQuickReaction(post.id, r.text, true)}
                                                  className="px-2 py-1 rounded-lg bg-white/5 hover:bg-emerald-500/15 border border-white/10 hover:border-emerald-500/30 text-[9px] font-bold text-slate-300 hover:text-emerald-300 transition-all shrink-0 cursor-pointer"
                                                >
                                                  {r.label}
                                                </button>
                                              ))}
                                            </div>

                                            <div className="flex gap-2">
                                              {/* Photo picker trigger for reply */}
                                              <button
                                                type="button"
                                                onClick={() => {
                                                  if (activePhotoPicker?.commentId === comment.id) {
                                                    setActivePhotoPicker(null);
                                                  } else {
                                                    setActivePhotoPicker({ postId: post.id, commentId: comment.id, isReply: true });
                                                  }
                                                }}
                                                className={`p-2 rounded-xl text-xs font-bold flex items-center justify-center transition-all cursor-pointer ${
                                                  replyImageAttachment?.commentId === comment.id 
                                                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' 
                                                    : 'bg-white/5 hover:bg-white/10 text-slate-300 hover:text-emerald-300 border border-white/10'
                                                }`}
                                                title="Add spiritual activity photo (+15 Hasanat)"
                                              >
                                                <Camera size={13} />
                                              </button>

                                              <input
                                                autoFocus
                                                value={replyText}
                                                onChange={(e) => setReplyText(e.target.value)}
                                                onKeyDown={(e) => {
                                                  if (e.key === 'Enter') handleCommentSubmit(post.id, comment.id, replyingTo.userName);
                                                }}
                                                placeholder={`Write a reply to @${replyingTo.userName}...`}
                                                className="flex-1 bg-white/5 border border-emerald-500/30 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-noor-emerald"
                                              />
                                              <button
                                                onClick={() => handleCommentSubmit(post.id, comment.id, replyingTo.userName)}
                                                disabled={!replyText.trim() && !(replyImageAttachment?.commentId === comment.id)}
                                                className="px-3.5 py-2 bg-noor-emerald text-slate-950 font-black rounded-xl text-xs disabled:opacity-30 active:scale-95 transition-all cursor-pointer flex items-center gap-1 shadow-md shadow-noor-emerald/20 shrink-0"
                                              >
                                                <Send size={12} />
                                                <span>Reply</span>
                                              </button>
                                            </div>

                                            {/* Photo Selection Tool Drawer for Reply */}
                                            {activePhotoPicker?.postId === post.id && activePhotoPicker?.commentId === comment.id && activePhotoPicker?.isReply && (
                                              <motion.div
                                                initial={{ opacity: 0, height: 0 }}
                                                animate={{ opacity: 1, height: 'auto' }}
                                                exit={{ opacity: 0, height: 0 }}
                                                className="p-3 rounded-2xl bg-black/60 border border-emerald-500/30 space-y-2.5 backdrop-blur-md"
                                              >
                                                <div className="flex items-center justify-between">
                                                  <span className="text-[10px] font-black text-emerald-300 uppercase tracking-wider flex items-center gap-1.5">
                                                    <Camera size={12} className="text-emerald-400" />
                                                    <span>Attach Spiritual Activity Photo</span>
                                                  </span>
                                                  <button
                                                    type="button"
                                                    onClick={() => setActivePhotoPicker(null)}
                                                    className="text-slate-400 hover:text-white"
                                                  >
                                                    <X size={12} />
                                                  </button>
                                                </div>

                                                {/* Preset Gallery */}
                                                <div className="grid grid-cols-4 gap-1.5">
                                                  {SPIRITUAL_COMMENT_IMAGE_PRESETS.slice(0, 4).map((preset, pIdx) => (
                                                    <button
                                                      key={pIdx}
                                                      type="button"
                                                      onClick={() => handleSelectPresetPhoto(preset, post.id, comment.id, true)}
                                                      className="group/preset relative rounded-lg overflow-hidden border border-white/10 hover:border-emerald-400 aspect-square cursor-pointer transition-all"
                                                    >
                                                      <img src={preset.url} alt={preset.caption} className="w-full h-full object-cover group-hover/preset:scale-110 transition-transform" />
                                                      <div className="absolute inset-0 bg-black/60 opacity-0 group-hover/preset:opacity-100 flex items-center justify-center p-1 text-[8px] font-bold text-white text-center">
                                                        {preset.label}
                                                      </div>
                                                    </button>
                                                  ))}
                                                </div>

                                                {/* Upload option */}
                                                <div className="flex items-center gap-2 pt-1 border-t border-white/5">
                                                  <label className="flex-1 px-2.5 py-1.5 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 text-[10px] font-bold text-center cursor-pointer transition-colors flex items-center justify-center gap-1">
                                                    <Upload size={10} />
                                                    <span>Upload Photo</span>
                                                    <input
                                                      type="file"
                                                      accept="image/*"
                                                      className="hidden"
                                                      onChange={(e) => {
                                                        const f = e.target.files?.[0];
                                                        if (f) handleCommentPhotoFile(f, post.id, comment.id, true);
                                                      }}
                                                    />
                                                  </label>
                                                </div>
                                              </motion.div>
                                            )}
                                          </motion.div>
                                        )}
                                      </div>
                                    );
                                  })}
                                </div>
                              ) : (
                                <div className="py-4 text-center space-y-1">
                                  <p className="text-xs font-bold text-slate-300">No reflections yet on this post</p>
                                  <p className="text-[10px] text-slate-500">Be the first to share your spiritual insight, advice, or say Ameen 🤲</p>
                                </div>
                              )}

                              {/* Main Root Comment Composer */}
                              <div className="space-y-2 pt-2 border-t border-white/5">
                                {/* Attached Spiritual Activity Photo Preview in Root Composer */}
                                {commentImageAttachment?.postId === post.id && (
                                  <motion.div
                                    initial={{ opacity: 0, scale: 0.95 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    className="flex items-center gap-3 p-2.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 shadow-md shadow-emerald-500/5"
                                  >
                                    <img 
                                      src={commentImageAttachment.imageUrl} 
                                      alt="Attachment" 
                                      className="w-12 h-12 rounded-xl object-cover border border-white/10 shrink-0"
                                    />
                                    <div className="flex-1 min-w-0">
                                      <div className="flex items-center gap-1.5">
                                        <span className="text-[9px] font-black text-amber-300 bg-amber-500/20 px-1.5 py-0.2 rounded uppercase tracking-wider">
                                          Photo Ready
                                        </span>
                                        <span className="text-[9px] font-bold text-emerald-400">+15 Hasanat</span>
                                      </div>
                                      <p className="text-xs font-bold text-white truncate mt-0.5">{commentImageAttachment.caption}</p>
                                    </div>
                                    <button
                                      type="button"
                                      onClick={() => setCommentImageAttachment(null)}
                                      className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-xl transition-all cursor-pointer"
                                      title="Remove photo"
                                    >
                                      <X size={14} />
                                    </button>
                                  </motion.div>
                                )}

                                {/* Quick Islamic Reflection Chips */}
                                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
                                  <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest shrink-0 mr-1 flex items-center gap-1">
                                    <Sparkles size={10} className="text-amber-400" />
                                    <span>Quick Dua:</span>
                                  </span>
                                  {QUICK_ISLAMIC_REACTIONS.map((r, i) => (
                                    <button
                                      key={i}
                                      type="button"
                                      onClick={() => handleInsertQuickReaction(post.id, r.text, false)}
                                      className="px-2.5 py-1 rounded-xl bg-white/5 hover:bg-emerald-500/15 border border-white/10 hover:border-emerald-500/30 text-[10px] font-bold text-slate-300 hover:text-emerald-300 transition-all shrink-0 cursor-pointer active:scale-95"
                                    >
                                      {r.label}
                                    </button>
                                  ))}
                                </div>

                                {/* Islamic Calligraphy & Symbols Bar Toggle + Photo Tool Action Bar */}
                                <div className="flex items-center justify-between px-1">
                                  <div className="flex items-center gap-3">
                                    <button
                                      type="button"
                                      onClick={() => setActiveIslamicToolbarPostId(activeIslamicToolbarPostId === post.id ? null : post.id)}
                                      className="text-[10px] font-bold text-slate-400 hover:text-amber-300 flex items-center gap-1 transition-colors cursor-pointer"
                                    >
                                      <Sparkles size={11} className="text-amber-400" />
                                      <span>{activeIslamicToolbarPostId === post.id ? "Hide Calligraphy Symbols" : "Islamic Symbols (ﷺ, ﷻ, 🤲)"}</span>
                                    </button>

                                    <button
                                      type="button"
                                      onClick={() => {
                                        if (activePhotoPicker?.postId === post.id && !activePhotoPicker?.isReply) {
                                          setActivePhotoPicker(null);
                                        } else {
                                          setActivePhotoPicker({ postId: post.id, isReply: false });
                                        }
                                      }}
                                      className={`text-[10px] font-bold flex items-center gap-1 transition-colors cursor-pointer ${
                                        activePhotoPicker?.postId === post.id && !activePhotoPicker?.isReply 
                                          ? 'text-noor-emerald font-black' 
                                          : 'text-slate-400 hover:text-emerald-300'
                                      }`}
                                    >
                                      <Camera size={11} className="text-emerald-400" />
                                      <span>{activePhotoPicker?.postId === post.id && !activePhotoPicker?.isReply ? "Close Photo Tool" : "Add Spiritual Photo"}</span>
                                    </button>
                                  </div>

                                  <span className="text-[9px] font-bold text-emerald-400/80 flex items-center gap-1">
                                    <span>+10 Hasanat</span>
                                    <Sparkles size={9} />
                                  </span>
                                </div>

                                {activeIslamicToolbarPostId === post.id && (
                                  <motion.div
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: 'auto' }}
                                    exit={{ opacity: 0, height: 0 }}
                                    className="flex items-center gap-1.5 overflow-x-auto no-scrollbar p-2 rounded-xl bg-amber-500/10 border border-amber-500/20"
                                  >
                                    {ISLAMIC_CALLIGRAPHY_SYMBOLS.map((sym, idx) => (
                                      <button
                                        key={idx}
                                        type="button"
                                        onClick={() => handleInsertSymbol(post.id, sym.symbol, false)}
                                        title={sym.label}
                                        className="px-2 py-1 rounded-lg bg-black/40 hover:bg-amber-500/30 border border-white/10 hover:border-amber-500/40 text-xs font-bold text-amber-200 hover:text-amber-100 transition-all shrink-0 cursor-pointer active:scale-90 font-arabic"
                                      >
                                        {sym.symbol}
                                      </button>
                                    ))}
                                  </motion.div>
                                )}

                                {/* 🌟 Spiritual Photo Selection Tool Popover */}
                                {activePhotoPicker?.postId === post.id && !activePhotoPicker?.isReply && (
                                  <motion.div
                                    initial={{ opacity: 0, y: -8 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -8 }}
                                    className="p-4 rounded-3xl bg-slate-900/95 border border-emerald-500/30 shadow-2xl space-y-3.5 backdrop-blur-xl"
                                  >
                                    <div className="flex items-center justify-between">
                                      <div className="flex items-center gap-2">
                                        <div className="w-6 h-6 rounded-lg bg-emerald-500/20 text-emerald-300 flex items-center justify-center">
                                          <Camera size={13} />
                                        </div>
                                        <h4 className="text-xs font-black text-white">Share Your Spiritual Activity Photo</h4>
                                      </div>
                                      <button
                                        type="button"
                                        onClick={() => setActivePhotoPicker(null)}
                                        className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 cursor-pointer"
                                      >
                                        <X size={14} />
                                      </button>
                                    </div>

                                    {/* Quick Preset Cards Grid */}
                                    <div className="space-y-1.5">
                                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Choose From Spiritual Activity Presets</p>
                                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                                        {SPIRITUAL_COMMENT_IMAGE_PRESETS.map((preset, pIdx) => (
                                          <button
                                            key={pIdx}
                                            type="button"
                                            onClick={() => handleSelectPresetPhoto(preset, post.id)}
                                            className="group/pcard text-left rounded-xl overflow-hidden border border-white/10 hover:border-emerald-400 bg-white/[0.02] hover:bg-emerald-500/10 transition-all cursor-pointer relative"
                                          >
                                            <div className="aspect-[4/3] overflow-hidden relative">
                                              <img 
                                                src={preset.url} 
                                                alt={preset.caption} 
                                                className="w-full h-full object-cover group-hover/pcard:scale-110 transition-transform duration-300"
                                                loading="lazy"
                                                referrerPolicy="no-referrer"
                                              />
                                              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex items-end p-1.5">
                                                <span className="text-[9px] font-black text-white truncate">{preset.label}</span>
                                              </div>
                                            </div>
                                            <div className="p-1.5 text-[8px] text-slate-400 truncate italic">
                                              {preset.caption}
                                            </div>
                                          </button>
                                        ))}
                                      </div>
                                    </div>

                                    {/* Upload From Device or Custom Web Link */}
                                    <div className="pt-2 border-t border-white/10 grid grid-cols-1 sm:grid-cols-2 gap-2">
                                      <label className="p-3 rounded-2xl bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 font-bold text-xs flex items-center justify-center gap-2 cursor-pointer transition-all shadow-sm">
                                        <Upload size={14} />
                                        <span>Upload From Gallery / Camera</span>
                                        <input
                                          type="file"
                                          accept="image/*"
                                          className="hidden"
                                          onChange={(e) => {
                                            const f = e.target.files?.[0];
                                            if (f) handleCommentPhotoFile(f, post.id);
                                          }}
                                        />
                                      </label>

                                      <div className="flex gap-1.5">
                                        <input
                                          type="url"
                                          placeholder="Or paste image URL (https://...)"
                                          value={customPhotoUrl}
                                          onChange={(e) => setCustomPhotoUrl(e.target.value)}
                                          onKeyDown={(e) => {
                                            if (e.key === 'Enter' && customPhotoUrl.trim()) {
                                              handleAttachUrlPhoto(post.id);
                                            }
                                          }}
                                          className="flex-1 bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-[11px] text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                                        />
                                        <button
                                          type="button"
                                          onClick={() => {
                                            if (customPhotoUrl.trim()) {
                                              handleAttachUrlPhoto(post.id);
                                            }
                                          }}
                                          className="px-3 py-2 bg-white/10 hover:bg-emerald-500 hover:text-slate-950 text-white font-bold rounded-xl text-[10px] transition-all cursor-pointer shrink-0"
                                        >
                                          Attach
                                        </button>
                                      </div>
                                    </div>
                                  </motion.div>
                                )}

                                {/* Main Comment Input */}
                                <div className="flex gap-2 items-center">
                                  {/* Quick Camera Icon Button */}
                                  <button
                                    type="button"
                                    onClick={() => {
                                      if (activePhotoPicker?.postId === post.id && !activePhotoPicker?.isReply) {
                                        setActivePhotoPicker(null);
                                      } else {
                                        setActivePhotoPicker({ postId: post.id, isReply: false });
                                      }
                                    }}
                                    className={`p-3 rounded-2xl border transition-all cursor-pointer shrink-0 ${
                                      commentImageAttachment?.postId === post.id
                                        ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40 shadow-sm shadow-emerald-500/20'
                                        : 'bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white border-white/10'
                                    }`}
                                    title="Attach spiritual activity photo"
                                  >
                                    <Camera size={15} />
                                  </button>

                                  <input
                                    value={activePostComment?.postId === post.id ? activePostComment.text : ''}
                                    onChange={(e) => setActivePostComment({ postId: post.id, text: e.target.value })}
                                    onKeyDown={(e) => {
                                      if (e.key === 'Enter') handleCommentSubmit(post.id);
                                    }}
                                    placeholder={commentImageAttachment?.postId === post.id ? "Add a reflection note with your photo..." : "Share your spiritual reflection, advice, or say Ameen..."}
                                    className="flex-1 bg-white/5 border border-white/10 rounded-2xl px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-noor-emerald/60 focus:bg-white/[0.07] transition-all"
                                  />
                                  <button
                                    onClick={() => handleCommentSubmit(post.id)}
                                    disabled={!(activePostComment?.postId === post.id && activePostComment.text.trim()) && !(commentImageAttachment?.postId === post.id)}
                                    className="px-4 py-2.5 bg-noor-emerald text-slate-950 font-black rounded-2xl disabled:opacity-30 active:scale-95 transition-all cursor-pointer flex items-center gap-1.5 shadow-lg shadow-noor-emerald/20 shrink-0"
                                    title="Post reflection (+10 Hasanat)"
                                  >
                                    <Send size={13} />
                                    <span className="text-xs font-black hidden sm:inline">Reflect</span>
                                  </button>
                                </div>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    </motion.div>
                  );
                })
              )}
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* Right Sidebar - Trending Duas & Scholars */}
      <div className="hidden lg:block lg:col-span-3 space-y-5 sticky top-24 h-fit">
         <div className="p-5 rounded-3xl bg-gradient-to-br from-brand-sidebar/90 via-[#081b28]/85 to-brand-depth/95 border border-white/10 shadow-xl space-y-6">
            <div className="flex items-center gap-2.5">
               <TrendingUp className="text-noor-gold" size={18} />
               <h3 className="text-xs font-black text-white uppercase tracking-wider">Trending Noor</h3>
            </div>
            
            <div className="space-y-5">
               <div>
                  <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2.5">Daily Duas</h4>
                  <div className="divide-y divide-white/[0.06]">
                     {TRENDING_DUAS.map((dua) => (
                       <div 
                         key={dua.title} 
                         onClick={() => {
                           setIsCreateModalOpen(true);
                         }}
                         className="py-2.5 hover:pl-1 transition-all cursor-pointer group"
                       >
                          <p className="text-xs font-black text-white group-hover:text-noor-gold mb-0.5">{dua.title}</p>
                          <p className="text-[10px] text-slate-400 italic font-arabic">{dua.text}</p>
                       </div>
                     ))}
                  </div>
               </div>

               <div>
                  <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2.5">Active Contributors & Scholars</h4>
                  {liveActiveCreators.length === 0 ? (
                    <p className="text-xs text-slate-400 py-2">
                      Active community contributors appear here as reflections are posted.
                    </p>
                  ) : (
                    <div className="divide-y divide-white/[0.06]">
                      {liveActiveCreators.map((creator) => {
                        const isFollowed = followedUserIds.has(creator.id) || followedUserIds.has(creator.name);
                        return (
                          <div 
                            key={creator.id} 
                            onClick={() => setSelectedAuthorProfile({
                              id: creator.id,
                              name: creator.name,
                              isScholar: creator.isScholar,
                              isVerified: creator.isVerified
                            })}
                            className="flex items-center justify-between py-2.5 transition-all cursor-pointer group"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <div className="w-8 h-8 rounded-full bg-noor-gold/15 flex items-center justify-center text-noor-gold font-black text-xs shrink-0">
                                {creator.name[0]?.toUpperCase() || 'U'}
                              </div>
                              <div className="min-w-0">
                                <p className="text-xs font-black text-white group-hover:text-noor-gold transition-colors truncate">{creator.name}</p>
                                <span className="text-[10px] text-slate-400 tabular-nums">
                                  {creator.postCount} posts · {creator.followers} followers
                                </span>
                              </div>
                            </div>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleToggleFollow(creator.id, creator.name, creator.isScholar);
                              }}
                              className={`px-2 py-1 rounded-lg text-[9px] font-black transition-all cursor-pointer shrink-0 ${
                                isFollowed
                                  ? 'text-noor-emerald'
                                  : 'text-slate-300 hover:text-noor-emerald'
                              }`}
                              title={isFollowed ? 'Following • Click to unfollow' : 'Follow creator for post alerts'}
                            >
                              {isFollowed ? 'Following' : '+ Follow'}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
               </div>
            </div>
         </div>

         {/* Ummah Scholarship (Admin Only Moderation) */}
         {isAdmin && (
           <div className="p-5 rounded-3xl bg-gradient-to-br from-brand-sidebar/85 via-[#081b28]/80 to-brand-depth/95 border border-white/10 shadow-xl space-y-3">
              <div className="flex items-center gap-2">
                <BookOpen size={16} className="text-noor-emerald" />
                <h4 className="text-xs font-black text-white">Scholar Moderation</h4>
              </div>
              <p className="text-[10px] text-slate-400 font-medium leading-relaxed">
                Admin overseers can review community compliance and highlight verified reflections.
              </p>
              <button
                onClick={() => setIsScholarMode(!isScholarMode)}
                className="w-full py-2.5 bg-white/10 hover:bg-white/20 text-white rounded-xl font-black text-[10px] uppercase tracking-wider transition-all cursor-pointer"
              >
                {isScholarMode ? 'Disable Scholar Mode' : 'Enable Scholar Mode'}
              </button>
           </div>
         )}
      </div>

      {/* Report Post Modal for Community & Ethics Compliance */}
      <ReportPostModal
        isOpen={isReportModalOpen}
        onClose={() => {
          setIsReportModalOpen(false);
          setSelectedPostForReport(null);
        }}
        post={selectedPostForReport}
        currentUser={getActiveUser()}
        onSuccess={(msg) => {
          setPublishSuccessMessage(msg);
          setTimeout(() => setPublishSuccessMessage(null), 4500);
        }}
      />

      {/* Universal Media Lightbox Expansion Modal */}
      <MediaLightboxModal
        isOpen={isLightboxOpen}
        onClose={() => setIsLightboxOpen(false)}
        media={lightboxMediaItems}
        initialIndex={lightboxIndex}
        currentUser={getActiveUser()}
        followedUserIds={followedUserIds}
        onToggleFollow={(creatorId, creatorName, isScholar) => handleToggleFollow(creatorId, creatorName, isScholar)}
        onAddComment={async (postId, text) => {
          setActivePostComment({ postId, text });
          await handleCommentSubmit(postId);
        }}
        onAddReply={async (postId, parentId, text, replyToUser) => {
          setReplyingTo({ postId, parentCommentId: parentId, commentId: parentId, userName: replyToUser || '' });
          setReplyText(text);
          await handleCommentSubmit(postId, parentId, replyToUser);
        }}
        onVote={(postId, type) => handleVote(postId, type)}
        onCommentReaction={(postId, commentId, reaction, parentCommentId) => handleCommentReaction(postId, commentId, reaction, parentCommentId)}
        onOpenAuthorProfile={(author) => setSelectedAuthorProfile(author)}
      />
    </div>
  );
}
