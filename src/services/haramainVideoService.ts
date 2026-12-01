import {
  addDoc,
  arrayRemove,
  arrayUnion,
  collection,
  deleteDoc,
  doc,
  getDocs,
  increment,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  db,
} from '../lib/sanctuaryStore.ts';
import { auth } from '../lib/sanctuaryAuth.ts';
import { AdminConfigService } from './adminConfigService.ts';
import { notificationService } from './notificationService.ts';
import { ShareablePayload, shareService } from './shareService.ts';
import { YoutubeBroadcastService } from './youtubeBroadcastService.ts';

export type HaramainVideoCategory =
  | 'makkah_live'
  | 'madinah_live'
  | 'taraweeh'
  | 'adhan'
  | 'jumuah'
  | 'haram_clips';

export interface HaramainComment {
  id: string;
  videoId: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  userRole?: string;
  text: string;
  parentCommentId?: string;
  replyToUser?: string;
  likesCount?: number;
  ameensCount?: number;
  likedBy?: string[];
  ameenedBy?: string[];
  createdAt: string;
}

export interface HaramainVideoItem {
  id: string;
  youtubeId?: string;
  title: string;
  url: string;
  embedUrl: string;
  thumbnailUrl: string;
  category: HaramainVideoCategory;
  categoryLabel?: string;
  speaker?: string;
  locationLabel?: string;
  description?: string;
  duration?: string;
  featured?: boolean;
  isLive?: boolean;
  likes?: number;
  hearts?: number;
  reactions?: Record<string, number>;
  views?: number;
  shares?: number;
  commentsCount?: number;
  createdAt: string;
  addedBy?: string;
}

const LOCAL_STORAGE_KEY = 'sanctuary_haramain_videos_cache';
const DELETED_VIDEOS_KEY = 'sanctuary_deleted_haramain_video_ids';

export const DEFAULT_HARAMAIN_VIDEOS: HaramainVideoItem[] = [
  {
    id: 'haramain_makkah_247_live',
    title: 'Makkah Al-Mukarramah 4K Live — Masjid Al-Haram & Holy Kaaba',
    url: 'https://www.youtube.com/channel/UC4_o6i_FfF6r7q9_y6pT7vg/live',
    embedUrl: 'https://www.youtube-nocookie.com/embed/live_stream?channel=UC4_o6i_FfF6r7q9_y6pT7vg&autoplay=1&rel=0',
    thumbnailUrl: 'https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?auto=format&fit=crop&q=80&w=1000',
    category: 'makkah_live',
    categoryLabel: 'Makkah 4K Live',
    speaker: 'Masjid Al-Haram Official Broadcast',
    locationLabel: 'Makkah Al-Mukarramah',
    description:
      'Continuous ultra-clear 24/7 live stream from the courtyard of the Holy Kaaba and Mataf in Makkah.',
    duration: 'LIVE 4K',
    featured: true,
    isLive: true,
    likes: 0,
    hearts: 0,
    views: 0,
    shares: 0,
    commentsCount: 0,
    createdAt: new Date(Date.now() - 86400000 * 14).toISOString(),
    addedBy: 'Sanctuary Admin',
  },
  {
    id: 'haramain_madinah_247_live',
    title: "Madinah Al-Munawwarah 4K Live — Al-Masjid An-Nabawi & Green Dome",
    url: 'https://www.youtube.com/channel/UC_wG9fP9jJ3v8cT6gH_6u4w/live',
    embedUrl: 'https://www.youtube-nocookie.com/embed/live_stream?channel=UC_wG9fP9jJ3v8cT6gH_6u4w&autoplay=1&rel=0',
    thumbnailUrl: 'https://images.unsplash.com/photo-1584551246679-0daf3d275d0f?auto=format&fit=crop&q=80&w=1000',
    category: 'madinah_live',
    categoryLabel: 'Madinah 4K Live',
    speaker: 'Al-Masjid An-Nabawi Official Broadcast',
    locationLabel: 'Madinah Al-Munawwarah',
    description:
      "Serene 24/7 live view of the Prophet's Mosque courtyard, shaded umbrellas, and the blessed Green Dome.",
    duration: 'LIVE 4K',
    featured: true,
    isLive: true,
    likes: 0,
    hearts: 0,
    views: 0,
    shares: 0,
    commentsCount: 0,
    createdAt: new Date(Date.now() - 86400000 * 13).toISOString(),
    addedBy: 'Sanctuary Admin',
  },
  {
    id: 'haramain_yt_kYvj7f6V7R0',
    youtubeId: 'kYvj7f6V7R0',
    title: 'Makkah Masjid Al-Haram Fajr Recitation & Peaceful Mataf',
    url: 'https://www.youtube.com/watch?v=kYvj7f6V7R0',
    embedUrl: 'https://www.youtube-nocookie.com/embed/kYvj7f6V7R0?rel=0&modestbranding=1',
    thumbnailUrl: 'https://img.youtube.com/vi/kYvj7f6V7R0/hqdefault.jpg',
    category: 'adhan',
    categoryLabel: 'Haramain Adhan Calls',
    speaker: 'Haramain Recitation Archive',
    locationLabel: 'Makkah Courtyard',
    description:
      'Soul-soothing Fajr recitation and dawn serenity echoing across the grand courtyard of Masjid Al-Haram.',
    duration: '12:40',
    featured: false,
    isLive: false,
    likes: 0,
    hearts: 0,
    views: 0,
    shares: 0,
    commentsCount: 0,
    createdAt: new Date(Date.now() - 86400000 * 9).toISOString(),
    addedBy: 'Sanctuary Admin',
  },
  {
    id: 'haramain_yt_d_Z_G-L7Ew8',
    youtubeId: 'd_Z_G-L7Ew8',
    title: 'Evening Dua & Night Prayer Reflections in the Haramain',
    url: 'https://www.youtube.com/watch?v=d_Z_G-L7Ew8',
    embedUrl: 'https://www.youtube-nocookie.com/embed/d_Z_G-L7Ew8?rel=0&modestbranding=1',
    thumbnailUrl: 'https://img.youtube.com/vi/d_Z_G-L7Ew8/hqdefault.jpg',
    category: 'taraweeh',
    categoryLabel: 'Taraweeh & Tahajjud',
    speaker: 'Imams of the Two Holy Mosques',
    locationLabel: 'Makkah & Madinah',
    description:
      'Heartfelt night Qunut supplications and calm Quranic recitation from the blessed Haramain nights.',
    duration: '18:15',
    featured: false,
    isLive: false,
    likes: 0,
    hearts: 0,
    views: 0,
    shares: 0,
    commentsCount: 0,
    createdAt: new Date(Date.now() - 86400000 * 6).toISOString(),
    addedBy: 'Sanctuary Admin',
  },
];

export class HaramainVideoService {
  static getCategoryLabel(cat: HaramainVideoCategory | string): string {
    const map: Record<string, string> = {
      makkah_live: 'Makkah 4K Live',
      madinah_live: 'Madinah 4K Live',
      taraweeh: 'Taraweeh & Tahajjud',
      adhan: 'Haramain Adhan Calls',
      jumuah: "Jumu'ah Khutbah",
      haram_clips: 'Sacred Moments',
    };
    return map[cat] || 'Haramain 4K Broadcast';
  }

  static parseVideoUrl(inputUrl: string): {
    isValid: boolean;
    youtubeId: string | null;
    embedUrl: string;
    thumbnailUrl: string;
    isLiveCandidate: boolean;
  } {
    const url = (inputUrl || '').trim();
    if (!url) {
      return { isValid: false, youtubeId: null, embedUrl: '', thumbnailUrl: '', isLiveCandidate: false };
    }

    // Support direct YouTube live channel links (e.g. youtube.com/channel/UC.../live or embed/live_stream?channel=...)
    const channelMatch =
      url.match(/youtube\.com\/channel\/(UC[a-zA-Z0-9_-]+)/i) ||
      url.match(/[?&]channel=(UC[a-zA-Z0-9_-]+)/i);

    if (channelMatch && channelMatch[1]) {
      const channelId = channelMatch[1];
      return {
        isValid: true,
        youtubeId: undefined as unknown as null,
        embedUrl: `https://www.youtube-nocookie.com/embed/live_stream?channel=${channelId}&autoplay=1&rel=0`,
        thumbnailUrl: 'https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?auto=format&fit=crop&q=80&w=1000',
        isLiveCandidate: true,
      };
    }

    // Support /live/VIDEO_ID links cleanly as well as watch/shorts/youtu.be/embed
    const livePathMatch = url.match(/youtube\.com\/live\/([a-zA-Z0-9_-]{11})/i);
    if (livePathMatch && livePathMatch[1]) {
      const vid = livePathMatch[1];
      return {
        isValid: true,
        youtubeId: vid,
        embedUrl: `https://www.youtube-nocookie.com/embed/${vid}?rel=0&modestbranding=1`,
        thumbnailUrl: `https://img.youtube.com/vi/${vid}/hqdefault.jpg`,
        isLiveCandidate: true,
      };
    }

    const parsed = YoutubeBroadcastService.parseVideoUrl(url);
    return {
      isValid: parsed.isValid,
      youtubeId: parsed.youtubeId,
      embedUrl: parsed.embedUrl,
      thumbnailUrl:
        parsed.thumbnailUrl ||
        'https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?auto=format&fit=crop&q=80&w=1000',
      isLiveCandidate: url.toLowerCase().includes('live'),
    };
  }

  static getDeletedVideoIds(): string[] {
    try {
      const raw = localStorage.getItem(DELETED_VIDEOS_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  static markVideoAsDeleted(videoId: string): void {
    try {
      const current = this.getDeletedVideoIds();
      if (!current.includes(videoId)) {
        localStorage.setItem(DELETED_VIDEOS_KEY, JSON.stringify([...current, videoId]));
      }
    } catch {}
  }

  static unmarkVideoAsDeleted(videoId: string): void {
    try {
      const filtered = this.getDeletedVideoIds().filter((id) => id !== videoId);
      localStorage.setItem(DELETED_VIDEOS_KEY, JSON.stringify(filtered));
    } catch {}
  }

  static getLocalVideos(): HaramainVideoItem[] {
    try {
      const deletedIds = new Set(this.getDeletedVideoIds());
      const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          return parsed.filter((v: any) => !deletedIds.has(v.id));
        }
      }
    } catch {}
    const deletedIds = new Set(this.getDeletedVideoIds());
    return DEFAULT_HARAMAIN_VIDEOS.filter((v) => !deletedIds.has(v.id));
  }

  static saveLocalVideos(videos: HaramainVideoItem[]): void {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(videos));
    } catch {}
  }

  private static normalizeDoc(id: string, d: any): HaramainVideoItem {
    return {
      id,
      youtubeId: d.youtubeId || undefined,
      title: d.title || 'Haramain 4K Broadcast',
      url: d.url || '',
      embedUrl: d.embedUrl || '',
      thumbnailUrl:
        d.thumbnailUrl ||
        'https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?auto=format&fit=crop&q=80&w=1000',
      category: (d.category as HaramainVideoCategory) || 'makkah_live',
      categoryLabel: d.categoryLabel || this.getCategoryLabel(d.category || 'makkah_live'),
      speaker: d.speaker || 'Haramain Official Broadcast',
      locationLabel: d.locationLabel || (d.category === 'madinah_live' ? 'Madinah' : 'Makkah'),
      description: d.description || '',
      duration: d.duration || (d.isLive ? 'LIVE 4K' : '15:00'),
      featured: Boolean(d.featured),
      isLive: Boolean(d.isLive),
      likes: Number(d.likes || 0),
      hearts: Number(d.hearts || d.likes || 0),
      reactions: d.reactions || {},
      views: Number(d.views || 0),
      shares: Number(d.shares || 0),
      commentsCount: Number(d.commentsCount || 0),
      createdAt: d.createdAt?.toDate ? d.createdAt.toDate().toISOString() : d.createdAt || new Date().toISOString(),
      addedBy: d.addedBy || 'Sanctuary Admin',
    };
  }

  static subscribeToVideos(callback: (videos: HaramainVideoItem[]) => void): () => void {
    const initial = this.getLocalVideos();
    callback(initial);

    let remoteVideosMap = new Map<string, HaramainVideoItem>();
    let remoteDeletedSet = new Set<string>(this.getDeletedVideoIds());

    const computeMergedAndEmit = () => {
      const mergedMap = new Map<string, HaramainVideoItem>();

      DEFAULT_HARAMAIN_VIDEOS.forEach((v) => {
        if (!remoteDeletedSet.has(v.id)) {
          mergedMap.set(v.id, v);
        }
      });

      this.getLocalVideos().forEach((v) => {
        if (!remoteDeletedSet.has(v.id)) {
          mergedMap.set(v.id, v);
        }
      });

      remoteVideosMap.forEach((v, id) => {
        if (!remoteDeletedSet.has(id)) {
          mergedMap.set(id, v);
        }
      });

      const list = Array.from(mergedMap.values()).sort((a, b) => {
        if (a.featured && !b.featured) return -1;
        if (!a.featured && b.featured) return 1;
        if (a.isLive && !b.isLive) return -1;
        if (!a.isLive && b.isLive) return 1;
        return (Date.parse(b.createdAt) || 0) - (Date.parse(a.createdAt) || 0);
      });

      this.saveLocalVideos(list);
      callback(list);
    };

    let unsubMain: (() => void) | null = null;
    let unsubDel: (() => void) | null = null;

    try {
      const colRef = collection(db, 'haramain_videos');
      unsubMain = onSnapshot(
        colRef,
        (snapshot) => {
          const nextMap = new Map<string, HaramainVideoItem>();
          snapshot.forEach((docSnap) => {
            nextMap.set(docSnap.id, this.normalizeDoc(docSnap.id, docSnap.data()));
          });
          remoteVideosMap = nextMap;
          computeMergedAndEmit();
        },
        (error) => {
          console.warn('Firestore haramain_videos subscription warning:', error?.message || error);
        }
      );

      const delColRef = collection(db, 'deleted_haramain_videos');
      unsubDel = onSnapshot(
        delColRef,
        (delSnap) => {
          const nextDel = new Set<string>(this.getDeletedVideoIds());
          delSnap.forEach((docSnap) => nextDel.add(docSnap.id));
          remoteDeletedSet = nextDel;
          localStorage.setItem(DELETED_VIDEOS_KEY, JSON.stringify(Array.from(nextDel)));
          computeMergedAndEmit();
        },
        () => {}
      );
    } catch (e) {
      console.warn('Haramain videos snapshot fallback:', e);
    }

    const handleLocalUpdate = (ev: any) => {
      if (ev?.detail?.videos) {
        callback(ev.detail.videos);
      } else {
        callback(this.getLocalVideos());
      }
    };
    window.addEventListener('haramain_videos_updated', handleLocalUpdate);

    return () => {
      if (unsubMain) unsubMain();
      if (unsubDel) unsubDel();
      window.removeEventListener('haramain_videos_updated', handleLocalUpdate);
    };
  }

  static async postVideo(
    data: {
      title: string;
      url: string;
      category?: HaramainVideoCategory;
      speaker?: string;
      locationLabel?: string;
      description?: string;
      duration?: string;
      featured?: boolean;
      isLive?: boolean;
      notifyUsers?: boolean;
    },
    adminUser?: any
  ): Promise<{ success: boolean; video?: HaramainVideoItem; error?: string }> {
    const caller = adminUser || auth.currentUser;
    if (!AdminConfigService.isAdminUser(caller)) {
      return { success: false, error: 'Only Sanctuary Administrators may publish Haramain 4K Live videos.' };
    }

    const parsed = this.parseVideoUrl(data.url);
    if (!parsed.isValid) {
      return { success: false, error: 'Please paste a valid YouTube link, live channel URL, or video URL.' };
    }

    const adminName =
      typeof adminUser === 'string'
        ? adminUser
        : adminUser?.displayName || adminUser?.email || 'Sanctuary Admin';
    const category = data.category || 'makkah_live';
    const categoryLabel = this.getCategoryLabel(category);
    const title = data.title?.trim() || `${categoryLabel} Broadcast`;
    const isLive = data.isLive ?? (category === 'makkah_live' || category === 'madinah_live' || parsed.isLiveCandidate);

    const videoId = parsed.youtubeId ? `haramain_yt_${parsed.youtubeId}` : `haramain_${Date.now()}`;
    this.unmarkVideoAsDeleted(videoId);

    const newVideo: HaramainVideoItem = {
      id: videoId,
      youtubeId: parsed.youtubeId || undefined,
      title,
      url: data.url.trim(),
      embedUrl: parsed.embedUrl,
      thumbnailUrl: parsed.thumbnailUrl,
      category,
      categoryLabel,
      speaker: data.speaker?.trim() || 'Haramain Official Broadcast',
      locationLabel: data.locationLabel?.trim() || (category === 'madinah_live' ? 'Madinah Al-Munawwarah' : 'Makkah Al-Mukarramah'),
      description:
        data.description?.trim() ||
        'Live and curated broadcast from the Two Holy Mosques in Makkah & Madinah.',
      duration: data.duration?.trim() || (isLive ? 'LIVE 4K' : '15:00'),
      featured: Boolean(data.featured),
      isLive,
      likes: 0,
      hearts: 0,
      views: 0,
      shares: 0,
      commentsCount: 0,
      createdAt: new Date().toISOString(),
      addedBy: adminName,
    };

    try {
      await setDoc(doc(db, 'haramain_videos', videoId), {
        ...newVideo,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      console.warn('Firestore haramain_videos setDoc fallback:', err);
    }

    if (data.notifyUsers !== false) {
      try {
        await addDoc(collection(db, 'announcements'), {
          title: `🕋 Haramain 4K Live: ${title}`,
          message: newVideo.description || 'Watch the latest sacred Haramain stream now.',
          description: newVideo.description || '',
          type: 'haramain_live',
          videoId,
          targetUrl: `/premium?tab=streams&video=${encodeURIComponent(videoId)}`,
          mediaUrl: newVideo.url,
          thumbnailUrl: newVideo.thumbnailUrl,
          sender: adminName,
          createdAt: serverTimestamp(),
        });
      } catch {}

      try {
        notificationService.notify(
          `🕌 New Haramain 4K Video: ${title}`,
          `${newVideo.speaker} • Tap Haramain 4K Live to watch now.`,
          'system',
          `/premium?tab=streams&video=${encodeURIComponent(videoId)}`,
          { videoId }
        );
      } catch {}
    }

    const updated = [newVideo, ...this.getLocalVideos().filter((v) => v.id !== videoId)];
    this.saveLocalVideos(updated);
    window.dispatchEvent(new CustomEvent('haramain_videos_updated', { detail: { videos: updated } }));

    return { success: true, video: newVideo };
  }

  static async updateVideo(
    videoId: string,
    updates: Partial<HaramainVideoItem> & { notifyAllUsers?: boolean },
    adminUser?: any
  ): Promise<{ success: boolean; video?: HaramainVideoItem; error?: string }> {
    const caller = adminUser || auth.currentUser;
    if (!AdminConfigService.isAdminUser(caller)) {
      return { success: false, error: 'Only Sanctuary Administrators may edit Haramain 4K Live videos.' };
    }

    const existingList = this.getLocalVideos();
    const existing = existingList.find((v) => v.id === videoId) || DEFAULT_HARAMAIN_VIDEOS.find((v) => v.id === videoId);
    const nextUrl = updates.url !== undefined ? updates.url.trim() : existing?.url || '';
    const parsed = this.parseVideoUrl(nextUrl);

    if (updates.url && !parsed.isValid) {
      return { success: false, error: 'Please provide a valid YouTube / live broadcast URL.' };
    }

    const nextCategory = (updates.category || existing?.category || 'makkah_live') as HaramainVideoCategory;
    const updatedItem: HaramainVideoItem = {
      ...(existing || {
        id: videoId,
        title: 'Haramain 4K Broadcast',
        url: nextUrl,
        embedUrl: parsed.embedUrl,
        thumbnailUrl: parsed.thumbnailUrl,
        category: nextCategory,
        createdAt: new Date().toISOString(),
      }),
      ...updates,
      id: videoId,
      url: nextUrl,
      youtubeId: parsed.youtubeId || updates.youtubeId || existing?.youtubeId,
      embedUrl: parsed.isValid ? parsed.embedUrl : updates.embedUrl || existing?.embedUrl || '',
      thumbnailUrl: parsed.isValid ? parsed.thumbnailUrl : updates.thumbnailUrl || existing?.thumbnailUrl || '',
      category: nextCategory,
      categoryLabel: updates.categoryLabel || this.getCategoryLabel(nextCategory),
    };

    try {
      await setDoc(
        doc(db, 'haramain_videos', videoId),
        {
          ...updatedItem,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
    } catch (err) {
      console.warn('Firestore haramain_videos update fallback:', err);
    }

    const updatedList = existingList.some((v) => v.id === videoId)
      ? existingList.map((v) => (v.id === videoId ? updatedItem : v))
      : [updatedItem, ...existingList];
    this.saveLocalVideos(updatedList);
    window.dispatchEvent(new CustomEvent('haramain_videos_updated', { detail: { videos: updatedList } }));

    if (updates.notifyAllUsers) {
      try {
        notificationService.notify(
          `🕌 Updated Haramain Live: ${updatedItem.title}`,
          updatedItem.description || 'Tap Haramain 4K Live to watch the updated broadcast.',
          'system',
          `/premium?tab=streams&video=${encodeURIComponent(videoId)}`,
          { videoId }
        );
      } catch {}
    }

    return { success: true, video: updatedItem };
  }

  static async deleteVideo(videoId: string, adminUser?: any): Promise<{ success: boolean; error?: string }> {
    const caller = adminUser || auth.currentUser;
    if (!AdminConfigService.isAdminUser(caller)) {
      return { success: false, error: 'Only administrators may delete Haramain 4K Live videos.' };
    }

    this.markVideoAsDeleted(videoId);

    try {
      await deleteDoc(doc(db, 'haramain_videos', videoId));
    } catch {}

    try {
      await setDoc(doc(db, 'deleted_haramain_videos', videoId), {
        videoId,
        deletedBy: caller?.displayName || caller?.email || 'Admin',
        deletedAt: serverTimestamp(),
      });
    } catch {}

    const updated = this.getLocalVideos().filter((v) => v.id !== videoId);
    this.saveLocalVideos(updated);
    window.dispatchEvent(new CustomEvent('haramain_videos_updated', { detail: { videos: updated } }));

    return { success: true };
  }

  static async toggleFeatured(videoId: string, currentlyFeatured: boolean, adminUser?: any): Promise<boolean> {
    const caller = adminUser || auth.currentUser;
    if (!AdminConfigService.isAdminUser(caller)) return false;

    const nextFeatured = !currentlyFeatured;
    const updated = this.getLocalVideos().map((v) =>
      v.id === videoId ? { ...v, featured: nextFeatured } : v
    );
    this.saveLocalVideos(updated);
    window.dispatchEvent(new CustomEvent('haramain_videos_updated', { detail: { videos: updated } }));

    try {
      await updateDoc(doc(db, 'haramain_videos', videoId), {
        featured: nextFeatured,
        updatedAt: serverTimestamp(),
      });
    } catch {}
    return true;
  }

  static async restoreDefaults(adminUser?: any): Promise<void> {
    const caller = adminUser || auth.currentUser;
    if (!AdminConfigService.isAdminUser(caller)) return;

    localStorage.removeItem(DELETED_VIDEOS_KEY);
    try {
      const delSnap = await getDocs(collection(db, 'deleted_haramain_videos'));
      await Promise.allSettled(delSnap.docs.map((d) => deleteDoc(doc(db, 'deleted_haramain_videos', d.id))));
    } catch {}

    const current = this.getLocalVideos();
    const map = new Map<string, HaramainVideoItem>();
    DEFAULT_HARAMAIN_VIDEOS.forEach((v) => map.set(v.id, v));
    current.forEach((v) => map.set(v.id, v));
    const merged = Array.from(map.values());
    this.saveLocalVideos(merged);

    for (const v of DEFAULT_HARAMAIN_VIDEOS) {
      try {
        await setDoc(
          doc(db, 'haramain_videos', v.id),
          {
            ...v,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          },
          { merge: true }
        );
      } catch {}
    }

    window.dispatchEvent(new CustomEvent('haramain_videos_updated', { detail: { videos: merged } }));
  }

  static async reactToVideo(
    videoId: string,
    reactionType: 'heart' | 'like' | 'sparkle' | 'dua',
    currentUser?: any
  ): Promise<void> {
    if (!videoId) return;
    const uid = currentUser?.uid || auth.currentUser?.uid || 'guest';
    const userStorageKey = `sanctuary_haramain_reactions_${uid}`;
    let userReactions: Record<string, string> = {};
    try {
      userReactions = JSON.parse(localStorage.getItem(userStorageKey) || '{}');
    } catch {}

    const previous = userReactions[videoId];
    const isRemoving = previous === reactionType;
    if (isRemoving) {
      delete userReactions[videoId];
    } else {
      userReactions[videoId] = reactionType;
    }
    try {
      localStorage.setItem(userStorageKey, JSON.stringify(userReactions));
    } catch {}

    const local = this.getLocalVideos().map((v) => {
      if (v.id !== videoId) return v;
      const reactionsMap = { ...(v.reactions || {}) };
      if (previous && reactionsMap[previous]) {
        reactionsMap[previous] = Math.max(0, reactionsMap[previous] - 1);
      }
      if (!isRemoving) {
        reactionsMap[reactionType] = (reactionsMap[reactionType] || 0) + 1;
      }
      const delta = isRemoving ? -1 : previous ? 0 : 1;
      return {
        ...v,
        likes: Math.max(0, (v.likes || 0) + delta),
        hearts: Math.max(0, (v.hearts || v.likes || 0) + delta),
        reactions: reactionsMap,
      };
    });
    this.saveLocalVideos(local);

    const item = local.find((v) => v.id === videoId);
    if (item && auth.currentUser) {
      try {
        await updateDoc(doc(db, 'haramain_videos', videoId), {
          likes: item.likes || 0,
          hearts: item.hearts || 0,
          reactions: item.reactions || {},
          updatedAt: serverTimestamp(),
        });
      } catch {}
    }
  }

  static async recordView(videoId: string): Promise<void> {
    if (!videoId) return;
    const local = this.getLocalVideos().map((v) =>
      v.id === videoId ? { ...v, views: (v.views || 0) + 1 } : v
    );
    this.saveLocalVideos(local);

    if (auth.currentUser) {
      try {
        await updateDoc(doc(db, 'haramain_videos', videoId), {
          views: increment(1),
        });
      } catch {}
    }
  }

  static shareVideo(video: HaramainVideoItem): void {
    const payload: ShareablePayload = {
      title: `🕋 ${video.title}`,
      text: `${video.speaker ? `${video.speaker}\n` : ''}${video.description || 'Watch 4K live from the Two Holy Mosques.'}`,
      url: video.url,
      imageUrl: video.thumbnailUrl,
      author: video.speaker || 'Haramain Broadcast',
      source: 'Haramain 4K Live • Aloha Sanctuary',
      badge: video.categoryLabel || 'Haramain 4K Live',
      category: video.category,
    };
    shareService.open(payload);

    const local = this.getLocalVideos().map((v) =>
      v.id === video.id ? { ...v, shares: (v.shares || 0) + 1 } : v
    );
    this.saveLocalVideos(local);
    if (auth.currentUser) {
      updateDoc(doc(db, 'haramain_videos', video.id), {
        shares: increment(1),
      }).catch(() => {});
    }
  }

  static async shareToUmmahHub(
    video: HaramainVideoItem,
    user: any,
    commentText?: string
  ): Promise<{ success: boolean; postId?: string; error?: string }> {
    try {
      const content = commentText?.trim()
        ? `${commentText.trim()}\n\n🕋 **${video.title}**\n${video.speaker ? `📍 *${video.speaker}*\n` : ''}${video.description || ''}\n\n🔗 ${video.url}\n\n#Haramain4KLive #Makkah #Madinah`
        : `🕋 **Haramain 4K Live Stream**\n\n🎬 **${video.title}**\n${video.speaker ? `📍 *${video.speaker}*\n` : ''}${video.description || ''}\n\n🔗 ${video.url}\n\n#Haramain4KLive #Makkah #Madinah`;

      const postDoc = await addDoc(collection(db, 'posts'), {
        userId: user?.uid || auth.currentUser?.uid || 'guest',
        authorId: user?.uid || auth.currentUser?.uid || 'guest',
        authorName: user?.displayName || 'Sanctuary Pilgrim',
        authorAvatar: user?.photoURL || '',
        authorRole: user?.role || 'pilgrim',
        content,
        mediaType: 'video',
        mediaUrl: video.url,
        embedUrl: video.embedUrl,
        thumbnailUrl: video.thumbnailUrl,
        category: 'haramain_live',
        likes: [],
        likesCount: 0,
        commentsCount: 0,
        sharesCount: 1,
        createdAt: serverTimestamp(),
        isPinned: false,
      });

      return { success: true, postId: postDoc.id };
    } catch (err: any) {
      return { success: false, error: err?.message || 'Could not post to Ummah Hub.' };
    }
  }

  private static getCommentsStorageKey(videoId: string): string {
    return `sanctuary_haramain_comments_${videoId}`;
  }

  static getLocalComments(videoId: string): HaramainComment[] {
    try {
      const raw = localStorage.getItem(this.getCommentsStorageKey(videoId));
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  private static saveLocalComments(videoId: string, comments: HaramainComment[]): void {
    try {
      localStorage.setItem(this.getCommentsStorageKey(videoId), JSON.stringify(comments));
      const localVideos = this.getLocalVideos().map((v) =>
        v.id === videoId ? { ...v, commentsCount: comments.length } : v
      );
      this.saveLocalVideos(localVideos);
    } catch {}
  }

  static subscribeToComments(videoId: string, callback: (comments: HaramainComment[]) => void): () => void {
    if (!videoId) {
      callback([]);
      return () => {};
    }

    const initialLocal = this.getLocalComments(videoId);
    callback(initialLocal);

    let unsub: (() => void) | null = null;
    try {
      const q = query(collection(db, 'haramain_videos', videoId, 'comments'), orderBy('createdAt', 'asc'));
      unsub = onSnapshot(
        q,
        (snapshot) => {
          const remoteList: HaramainComment[] = [];
          snapshot.forEach((docSnap) => {
            const d = docSnap.data();
            remoteList.push({
              id: docSnap.id,
              videoId,
              userId: d.userId || 'seeker',
              userName: d.userName || 'Sanctuary Seeker',
              userAvatar: d.userAvatar || undefined,
              userRole: d.userRole || undefined,
              text: d.text || '',
              parentCommentId: d.parentCommentId || undefined,
              replyToUser: d.replyToUser || undefined,
              likesCount: Number(d.likesCount || 0),
              ameensCount: Number(d.ameensCount || 0),
              likedBy: Array.isArray(d.likedBy) ? d.likedBy : [],
              ameenedBy: Array.isArray(d.ameenedBy) ? d.ameenedBy : [],
              createdAt: d.createdAt?.toDate ? d.createdAt.toDate().toISOString() : d.createdAt || new Date().toISOString(),
            });
          });

          const mergedMap = new Map<string, HaramainComment>();
          this.getLocalComments(videoId).forEach((c) => mergedMap.set(c.id, c));
          remoteList.forEach((c) => mergedMap.set(c.id, c));
          const merged = Array.from(mergedMap.values()).sort(
            (a, b) => (Date.parse(a.createdAt) || 0) - (Date.parse(b.createdAt) || 0)
          );
          this.saveLocalComments(videoId, merged);
          callback(merged);
        },
        () => {
          callback(this.getLocalComments(videoId));
        }
      );
    } catch {
      callback(initialLocal);
    }

    return () => {
      if (unsub) unsub();
    };
  }

  static async addComment(
    videoId: string,
    payload: {
      text: string;
      user?: any;
      parentCommentId?: string;
      replyToUser?: string;
    }
  ): Promise<HaramainComment | null> {
    const cleanText = payload.text?.trim();
    if (!videoId || !cleanText) return null;

    const uid =
      payload.user?.uid ||
      auth.currentUser?.uid ||
      localStorage.getItem('guest_user_id') ||
      `guest_${Date.now()}`;
    const userName = payload.user?.displayName || auth.currentUser?.displayName || 'Sanctuary Pilgrim';
    const userAvatar = payload.user?.photoURL || auth.currentUser?.photoURL || undefined;
    const isAdmin = AdminConfigService.isAdminUser(payload.user || auth.currentUser);
    const commentId = `hc_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

    const commentObj: HaramainComment = {
      id: commentId,
      videoId,
      userId: uid,
      userName,
      userAvatar,
      userRole: isAdmin ? 'Admin' : payload.user?.role || 'Seeker',
      text: cleanText.slice(0, 2000),
      parentCommentId: payload.parentCommentId,
      replyToUser: payload.replyToUser,
      likesCount: 0,
      ameensCount: 0,
      likedBy: [],
      ameenedBy: [],
      createdAt: new Date().toISOString(),
    };

    const nextLocal = [...this.getLocalComments(videoId), commentObj];
    this.saveLocalComments(videoId, nextLocal);

    if (auth.currentUser) {
      try {
        await setDoc(doc(db, 'haramain_videos', videoId, 'comments', commentId), {
          videoId,
          userId: uid,
          userName,
          userAvatar: userAvatar || null,
          userRole: commentObj.userRole || null,
          text: commentObj.text,
          ...(payload.parentCommentId ? { parentCommentId: payload.parentCommentId } : {}),
          ...(payload.replyToUser ? { replyToUser: payload.replyToUser } : {}),
          likesCount: 0,
          ameensCount: 0,
          likedBy: [],
          ameenedBy: [],
          createdAt: serverTimestamp(),
        });
        await updateDoc(doc(db, 'haramain_videos', videoId), {
          commentsCount: increment(1),
          updatedAt: serverTimestamp(),
        }).catch(() => {});
      } catch (err) {
        console.warn('Haramain comment Firestore write fallback:', err);
      }
    }

    return commentObj;
  }

  static async reactToComment(
    videoId: string,
    commentId: string,
    type: 'like' | 'ameen',
    userId?: string
  ): Promise<void> {
    const uid = userId || auth.currentUser?.uid || localStorage.getItem('guest_user_id') || 'guest';
    let added = false;

    const updated = this.getLocalComments(videoId).map((c) => {
      if (c.id !== commentId) return c;
      if (type === 'ameen') {
        const list = c.ameenedBy || [];
        const has = list.includes(uid);
        added = !has;
        const nextList = has ? list.filter((id) => id !== uid) : [...list, uid];
        return {
          ...c,
          ameenedBy: nextList,
          ameensCount: Math.max(0, (c.ameensCount || 0) + (has ? -1 : 1)),
        };
      }
      const list = c.likedBy || [];
      const has = list.includes(uid);
      added = !has;
      const nextList = has ? list.filter((id) => id !== uid) : [...list, uid];
      return {
        ...c,
        likedBy: nextList,
        likesCount: Math.max(0, (c.likesCount || 0) + (has ? -1 : 1)),
      };
    });
    this.saveLocalComments(videoId, updated);

    if (auth.currentUser) {
      try {
        const ref = doc(db, 'haramain_videos', videoId, 'comments', commentId);
        if (type === 'ameen') {
          await updateDoc(ref, {
            ameenedBy: added ? arrayUnion(uid) : arrayRemove(uid),
            ameensCount: increment(added ? 1 : -1),
          });
        } else {
          await updateDoc(ref, {
            likedBy: added ? arrayUnion(uid) : arrayRemove(uid),
            likesCount: increment(added ? 1 : -1),
          });
        }
      } catch {}
    }
  }

  static async deleteComment(videoId: string, commentId: string, currentUser?: any): Promise<boolean> {
    const comments = this.getLocalComments(videoId);
    const target = comments.find((c) => c.id === commentId);
    const isAdmin = AdminConfigService.isAdminUser(currentUser || auth.currentUser);
    const uid = currentUser?.uid || auth.currentUser?.uid;
    if (target && target.userId !== uid && !isAdmin) return false;

    const filtered = comments.filter((c) => c.id !== commentId && c.parentCommentId !== commentId);
    this.saveLocalComments(videoId, filtered);

    if (auth.currentUser) {
      try {
        await deleteDoc(doc(db, 'haramain_videos', videoId, 'comments', commentId));
        await updateDoc(doc(db, 'haramain_videos', videoId), {
          commentsCount: increment(-1),
          updatedAt: serverTimestamp(),
        }).catch(() => {});
      } catch {}
    }
    return true;
  }
}
