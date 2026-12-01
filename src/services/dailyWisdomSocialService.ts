import {
  collection,
  doc,
  addDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  query,
  orderBy,
  runTransaction,
  serverTimestamp,
  increment,
  arrayUnion,
  arrayRemove,
  db
} from '../lib/sanctuaryStore.ts';
import { auth } from '../lib/sanctuaryAuth.ts';
import { handleFirestoreError, OperationType } from '../lib/utils.ts';
import { AdminConfigService } from './adminConfigService.ts';
import { notificationService } from './notificationService.ts';
import { DailyWisdomSummary, WisdomMode } from './dailyWisdomService.ts';

export type WisdomReactionType = 'heart' | 'like' | 'sparkle' | 'dua';

export interface WisdomLikerPreview {
  uid: string;
  name: string;
  photoURL?: string;
  reaction?: WisdomReactionType;
  likedAt?: string;
}

export interface DailyWisdomEngagement {
  id: string;
  likesCount: number;
  hearts: number;
  likedBy: string[];
  recentLikers: WisdomLikerPreview[];
  reactions: Record<WisdomReactionType, number>;
  userReactions: Record<string, WisdomReactionType>;
  sharesCount: number;
  commentsCount: number;
}

export interface DailyWisdomComment {
  id: string;
  wisdomId: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  userRole?: string;
  text: string;
  parentCommentId?: string;
  replyToUser?: string;
  likesCount: number;
  ameensCount: number;
  likedBy?: string[];
  ameenedBy?: string[];
  createdAt: string;
}

const ENGAGEMENT_CACHE_PREFIX = 'sanctuary_daily_wisdom_eng_v1_';
const COMMENTS_CACHE_PREFIX = 'sanctuary_daily_wisdom_comments_v1_';

export function getDailyWisdomDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getDailyWisdomDocId(mode: WisdomMode, date: Date = new Date()): string {
  return `${getDailyWisdomDateKey(date)}_${mode}`;
}

function emptyEngagement(wisdomId: string): DailyWisdomEngagement {
  return {
    id: wisdomId,
    likesCount: 0,
    hearts: 0,
    likedBy: [],
    recentLikers: [],
    reactions: { heart: 0, like: 0, sparkle: 0, dua: 0 },
    userReactions: {},
    sharesCount: 0,
    commentsCount: 0
  };
}

function buildSeedFields(wisdomId: string, summary: DailyWisdomSummary, date: Date = new Date()) {
  const titleLabel =
    summary.mode === 'ayah'
      ? 'Ayah of the Day'
      : summary.mode === 'hadith'
      ? 'Hadith of the Day'
      : 'Quote of the Day';

  return {
    id: wisdomId,
    dateKey: getDailyWisdomDateKey(date),
    mode: summary.mode,
    badge: (summary.badge || titleLabel).slice(0, 280),
    title: titleLabel,
    arabic: summary.arabic ? summary.arabic.slice(0, 3800) : null,
    mainText: (summary.mainText || '').slice(0, 3800),
    source: (summary.source || '').slice(0, 280),
    author: (summary.author || '').slice(0, 180),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp()
  };
}

export class DailyWisdomSocialService {
  static getCachedEngagement(wisdomId: string): DailyWisdomEngagement {
    try {
      const raw = localStorage.getItem(`${ENGAGEMENT_CACHE_PREFIX}${wisdomId}`);
      if (!raw) return emptyEngagement(wisdomId);
      const parsed = JSON.parse(raw);
      return {
        ...emptyEngagement(wisdomId),
        ...parsed,
        id: wisdomId,
        likedBy: Array.isArray(parsed.likedBy) ? parsed.likedBy : [],
        recentLikers: Array.isArray(parsed.recentLikers) ? parsed.recentLikers : [],
        reactions: {
          heart: Number(parsed.reactions?.heart || 0),
          like: Number(parsed.reactions?.like || 0),
          sparkle: Number(parsed.reactions?.sparkle || 0),
          dua: Number(parsed.reactions?.dua || 0)
        },
        userReactions: parsed.userReactions && typeof parsed.userReactions === 'object' ? parsed.userReactions : {}
      };
    } catch {
      return emptyEngagement(wisdomId);
    }
  }

  private static saveCachedEngagement(wisdomId: string, engagement: DailyWisdomEngagement): void {
    try {
      localStorage.setItem(`${ENGAGEMENT_CACHE_PREFIX}${wisdomId}`, JSON.stringify(engagement));
      window.dispatchEvent(new CustomEvent('daily_wisdom_engagement_updated', { detail: { wisdomId, engagement } }));
    } catch {}
  }

  static getLocalComments(wisdomId: string): DailyWisdomComment[] {
    try {
      const raw = localStorage.getItem(`${COMMENTS_CACHE_PREFIX}${wisdomId}`);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  private static saveLocalComments(wisdomId: string, comments: DailyWisdomComment[]): void {
    try {
      localStorage.setItem(`${COMMENTS_CACHE_PREFIX}${wisdomId}`, JSON.stringify(comments));
      const eng = this.getCachedEngagement(wisdomId);
      if (comments.length > eng.commentsCount) {
        this.saveCachedEngagement(wisdomId, { ...eng, commentsCount: comments.length });
      }
    } catch {}
  }

  static subscribeToEngagement(
    wisdomId: string,
    callback: (engagement: DailyWisdomEngagement) => void
  ): () => void {
    if (!wisdomId) {
      callback(emptyEngagement(''));
      return () => {};
    }

    callback(this.getCachedEngagement(wisdomId));

    const handleLocalUpdate = (e: Event) => {
      const detail = (e as CustomEvent).detail;
      if (detail?.wisdomId === wisdomId && detail?.engagement) {
        callback(detail.engagement);
      }
    };
    window.addEventListener('daily_wisdom_engagement_updated', handleLocalUpdate);

    let unsubFirestore: (() => void) | null = null;
    if (auth.currentUser) {
      try {
        const ref = doc(db, 'daily_wisdom', wisdomId);
        unsubFirestore = onSnapshot(
          ref,
          (snap) => {
            if (!snap.exists()) {
              callback(this.getCachedEngagement(wisdomId));
              return;
            }
            const d = snap.data();
            const likedBy = Array.isArray(d.likedBy) ? d.likedBy : [];
            const recentLikers: WisdomLikerPreview[] = Array.isArray(d.recentLikers)
              ? d.recentLikers.filter((l: any) => l && typeof l.uid === 'string')
              : [];
            const eng: DailyWisdomEngagement = {
              id: wisdomId,
              likesCount: Math.max(Number(d.likesCount || 0), likedBy.length),
              hearts: Number(d.hearts || d.reactions?.heart || 0),
              likedBy,
              recentLikers,
              reactions: {
                heart: Number(d.reactions?.heart || 0),
                like: Number(d.reactions?.like || 0),
                sparkle: Number(d.reactions?.sparkle || 0),
                dua: Number(d.reactions?.dua || 0)
              },
              userReactions: d.userReactions && typeof d.userReactions === 'object' ? d.userReactions : {},
              sharesCount: Number(d.sharesCount || d.shares || 0),
              commentsCount: Number(d.commentsCount || 0)
            };
            this.saveCachedEngagement(wisdomId, eng);
            callback(eng);
          },
          (err) => {
            handleFirestoreError(err, OperationType.GET, `daily_wisdom/${wisdomId}`);
          }
        );
      } catch (err) {
        handleFirestoreError(err, OperationType.GET, `daily_wisdom/${wisdomId}`);
      }
    }

    return () => {
      window.removeEventListener('daily_wisdom_engagement_updated', handleLocalUpdate);
      if (unsubFirestore) unsubFirestore();
    };
  }

  static async reactToWisdom(
    wisdomId: string,
    summary: DailyWisdomSummary,
    reactionType: WisdomReactionType,
    user: any,
    date: Date = new Date()
  ): Promise<{ added: boolean; engagement: DailyWisdomEngagement }> {
    const uid = user?.uid || auth.currentUser?.uid || localStorage.getItem('guest_user_id') || 'guest_seeker';
    const displayName = (user?.displayName || auth.currentUser?.displayName || 'Sanctuary Seeker').slice(0, 80);
    const photoURL = user?.photoURL || auth.currentUser?.photoURL || undefined;

    const current = this.getCachedEngagement(wisdomId);
    const existingReaction = current.userReactions[uid];
    const isRemoving = existingReaction === reactionType;
    const added = !isRemoving && !existingReaction;

    const nextUserReactions = { ...current.userReactions };
    const nextReactions = { ...current.reactions };

    if (isRemoving) {
      delete nextUserReactions[uid];
      nextReactions[reactionType] = Math.max(0, (nextReactions[reactionType] || 0) - 1);
    } else {
      if (existingReaction) {
        nextReactions[existingReaction] = Math.max(0, (nextReactions[existingReaction] || 0) - 1);
      }
      nextUserReactions[uid] = reactionType;
      nextReactions[reactionType] = (nextReactions[reactionType] || 0) + 1;
    }

    const nextLikedBy = isRemoving
      ? current.likedBy.filter(id => id !== uid)
      : Array.from(new Set([...current.likedBy, uid]));

    const filteredLikers = current.recentLikers.filter(l => l.uid !== uid);
    const nextRecentLikers: WisdomLikerPreview[] = isRemoving
      ? filteredLikers.slice(0, 50)
      : [
          {
            uid,
            name: displayName,
            ...(photoURL ? { photoURL } : {}),
            reaction: reactionType,
            likedAt: new Date().toISOString()
          },
          ...filteredLikers
        ].slice(0, 50);

    const optimistic: DailyWisdomEngagement = {
      ...current,
      likesCount: nextLikedBy.length,
      hearts: nextReactions.heart,
      likedBy: nextLikedBy,
      recentLikers: nextRecentLikers,
      reactions: nextReactions,
      userReactions: nextUserReactions
    };
    this.saveCachedEngagement(wisdomId, optimistic);

    if (auth.currentUser) {
      const ref = doc(db, 'daily_wisdom', wisdomId);
      try {
        await runTransaction(db, async (tx) => {
          const snap = await tx.get(ref);
          const remoteData = snap.exists() ? snap.data() : {};
          const remoteUserReactions: Record<string, WisdomReactionType> =
            remoteData.userReactions && typeof remoteData.userReactions === 'object'
              ? { ...remoteData.userReactions }
              : {};
          const remoteReactions: Record<WisdomReactionType, number> = {
            heart: Number(remoteData.reactions?.heart || 0),
            like: Number(remoteData.reactions?.like || 0),
            sparkle: Number(remoteData.reactions?.sparkle || 0),
            dua: Number(remoteData.reactions?.dua || 0)
          };
          const prevRemote = remoteUserReactions[uid];
          const removeRemote = prevRemote === reactionType;

          if (removeRemote) {
            delete remoteUserReactions[uid];
            remoteReactions[reactionType] = Math.max(0, remoteReactions[reactionType] - 1);
          } else {
            if (prevRemote) {
              remoteReactions[prevRemote] = Math.max(0, remoteReactions[prevRemote] - 1);
            }
            remoteUserReactions[uid] = reactionType;
            remoteReactions[reactionType] = remoteReactions[reactionType] + 1;
          }

          const remoteLikedBy: string[] = Array.isArray(remoteData.likedBy) ? [...remoteData.likedBy] : [];
          const finalLikedBy = removeRemote
            ? remoteLikedBy.filter(id => id !== uid)
            : Array.from(new Set([...remoteLikedBy, uid]));

          const remoteRecent: WisdomLikerPreview[] = Array.isArray(remoteData.recentLikers)
            ? remoteData.recentLikers.filter((l: any) => l && l.uid !== uid)
            : [];
          const finalRecent = removeRemote
            ? remoteRecent.slice(0, 50)
            : [
                {
                  uid,
                  name: displayName,
                  ...(photoURL ? { photoURL } : {}),
                  reaction: reactionType,
                  likedAt: new Date().toISOString()
                },
                ...remoteRecent
              ].slice(0, 50);

          const engagementPatch = {
            likesCount: finalLikedBy.length,
            hearts: remoteReactions.heart,
            likedBy: finalLikedBy,
            recentLikers: finalRecent,
            reactions: remoteReactions,
            userReactions: remoteUserReactions,
            updatedAt: serverTimestamp()
          };

          if (!snap.exists()) {
            tx.set(ref, {
              ...buildSeedFields(wisdomId, summary, date),
              sharesCount: 0,
              commentsCount: 0,
              ...engagementPatch
            });
          } else {
            tx.update(ref, engagementPatch);
          }
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `daily_wisdom/${wisdomId}`);
      }
    }

    return { added, engagement: optimistic };
  }

  static async recordShare(
    wisdomId: string,
    summary: DailyWisdomSummary,
    date: Date = new Date()
  ): Promise<void> {
    const current = this.getCachedEngagement(wisdomId);
    const optimistic: DailyWisdomEngagement = {
      ...current,
      sharesCount: (current.sharesCount || 0) + 1
    };
    this.saveCachedEngagement(wisdomId, optimistic);

    if (auth.currentUser) {
      const ref = doc(db, 'daily_wisdom', wisdomId);
      try {
        await runTransaction(db, async (tx) => {
          const snap = await tx.get(ref);
          if (!snap.exists()) {
            tx.set(ref, {
              ...buildSeedFields(wisdomId, summary, date),
              likesCount: 0,
              hearts: 0,
              likedBy: [],
              recentLikers: [],
              reactions: { heart: 0, like: 0, sparkle: 0, dua: 0 },
              userReactions: {},
              sharesCount: 1,
              commentsCount: 0
            });
          } else {
            const curShares = Number(snap.data().sharesCount || snap.data().shares || 0);
            tx.update(ref, {
              sharesCount: curShares + 1,
              updatedAt: serverTimestamp()
            });
          }
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `daily_wisdom/${wisdomId}`);
      }
    }
  }

  static async shareWisdomToNoor(
    wisdomId: string,
    summary: DailyWisdomSummary,
    user: any,
    reflectionNote?: string,
    date: Date = new Date()
  ): Promise<{ success: boolean; postId?: string; error?: string }> {
    const uid = user?.uid || auth.currentUser?.uid;
    if (!uid || !auth.currentUser) {
      return { success: false, error: 'Please sign in to share this reflection to Noor Talk.' };
    }

    const label =
      summary.mode === 'ayah'
        ? 'Ayah of the Day'
        : summary.mode === 'hadith'
        ? 'Hadith of the Day'
        : 'Quote of the Day';

    const category =
      summary.mode === 'ayah'
        ? 'Quran Reflection'
        : summary.mode === 'hadith'
        ? 'Hadith Wisdom'
        : 'Daily Inspiration';

    const note = reflectionNote?.trim();
    const contentLines = [
      note ? `${note}\n` : '',
      `✨ ${label}`,
      summary.arabic ? `\n${summary.arabic}\n` : '',
      `"${summary.mainText}"`,
      `— ${summary.source}${summary.author ? ` (${summary.author})` : ''}`,
      summary.reflection ? `\n💡 ${summary.reflection}` : ''
    ]
      .filter(Boolean)
      .join('\n')
      .slice(0, 7500);

    try {
      const postRef = await addDoc(collection(db, 'posts'), {
        userId: uid,
        user: user?.displayName || auth.currentUser.displayName || 'Sanctuary Seeker',
        content: contentLines,
        caption: summary.badge,
        category,
        privacy: 'public',
        time: serverTimestamp(),
        supportCount: 0,
        reconsiderCount: 0,
        viewsCount: 0,
        sharesCount: 0,
        userVotes: {},
        comments: [],
        isFlagged: false,
        approved: true,
        image: null,
        bgStyle: summary.mode === 'hadith' ? 'amber' : summary.mode === 'ayah' ? 'emerald' : 'sky'
      });

      await this.recordShare(wisdomId, summary, date);

      notificationService
        .notifyFollowersOfNewPost({
          authorId: uid,
          authorName: user?.displayName || auth.currentUser.displayName || 'Community Member',
          postId: postRef.id,
          content: contentLines,
          category
        })
        .catch(() => {});

      return { success: true, postId: postRef.id };
    } catch (err: any) {
      handleFirestoreError(err, OperationType.CREATE, 'posts');
      return { success: false, error: err?.message || 'Could not post to Noor Talk.' };
    }
  }

  static subscribeToComments(
    wisdomId: string,
    callback: (comments: DailyWisdomComment[]) => void
  ): () => void {
    if (!wisdomId) {
      callback([]);
      return () => {};
    }

    const initialLocal = this.getLocalComments(wisdomId);
    callback(initialLocal);

    let unsub: (() => void) | null = null;
    if (auth.currentUser) {
      try {
        const q = query(
          collection(db, 'daily_wisdom', wisdomId, 'comments'),
          orderBy('createdAt', 'asc')
        );
        unsub = onSnapshot(
          q,
          (snapshot) => {
            const remoteList: DailyWisdomComment[] = [];
            snapshot.forEach((docSnap) => {
              const d = docSnap.data();
              remoteList.push({
                id: docSnap.id,
                wisdomId,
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
                createdAt: d.createdAt?.toDate
                  ? d.createdAt.toDate().toISOString()
                  : d.createdAt || new Date().toISOString()
              });
            });
            const mergedMap = new Map<string, DailyWisdomComment>();
            this.getLocalComments(wisdomId)
              .filter(c => c.userId?.startsWith('guest_'))
              .forEach(c => mergedMap.set(c.id, c));
            remoteList.forEach(c => mergedMap.set(c.id, c));
            const merged = Array.from(mergedMap.values()).sort(
              (a, b) => (Date.parse(a.createdAt) || 0) - (Date.parse(b.createdAt) || 0)
            );
            this.saveLocalComments(wisdomId, merged);
            callback(merged);
          },
          (err) => {
            handleFirestoreError(err, OperationType.LIST, `daily_wisdom/${wisdomId}/comments`);
            callback(this.getLocalComments(wisdomId));
          }
        );
      } catch (err) {
        handleFirestoreError(err, OperationType.LIST, `daily_wisdom/${wisdomId}/comments`);
      }
    }

    return () => {
      if (unsub) unsub();
    };
  }

  static async addComment(
    wisdomId: string,
    summary: DailyWisdomSummary,
    payload: {
      text: string;
      user?: any;
      parentCommentId?: string;
      replyToUser?: string;
      replyToUserId?: string;
    },
    date: Date = new Date()
  ): Promise<DailyWisdomComment | null> {
    const cleanText = payload.text?.trim();
    if (!wisdomId || !cleanText) return null;

    const uid =
      payload.user?.uid ||
      auth.currentUser?.uid ||
      localStorage.getItem('guest_user_id') ||
      `guest_${Date.now()}`;
    const userName = (payload.user?.displayName || auth.currentUser?.displayName || 'Sanctuary Seeker').slice(0, 100);
    const userAvatar = payload.user?.photoURL || auth.currentUser?.photoURL || undefined;
    const isAdmin = AdminConfigService.isAdminUser(payload.user || auth.currentUser);
    const commentId = `dwc_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

    const commentObj: DailyWisdomComment = {
      id: commentId,
      wisdomId,
      userId: uid,
      userName,
      userAvatar,
      userRole: isAdmin ? 'Admin' : (payload.user?.role || 'Seeker'),
      text: cleanText.slice(0, 2000),
      parentCommentId: payload.parentCommentId,
      replyToUser: payload.replyToUser,
      likesCount: 0,
      ameensCount: 0,
      likedBy: [],
      ameenedBy: [],
      createdAt: new Date().toISOString()
    };

    const nextLocal = [...this.getLocalComments(wisdomId), commentObj];
    this.saveLocalComments(wisdomId, nextLocal);

    if (auth.currentUser) {
      const parentRef = doc(db, 'daily_wisdom', wisdomId);
      try {
        await runTransaction(db, async (tx) => {
          const parentSnap = await tx.get(parentRef);
          if (!parentSnap.exists()) {
            tx.set(parentRef, {
              ...buildSeedFields(wisdomId, summary, date),
              likesCount: 0,
              hearts: 0,
              likedBy: [],
              recentLikers: [],
              reactions: { heart: 0, like: 0, sparkle: 0, dua: 0 },
              userReactions: {},
              sharesCount: 0,
              commentsCount: 1
            });
          } else {
            const curCount = Number(parentSnap.data().commentsCount || 0);
            tx.update(parentRef, {
              commentsCount: curCount + 1,
              updatedAt: serverTimestamp()
            });
          }
        });

        await setDoc(doc(db, 'daily_wisdom', wisdomId, 'comments', commentId), {
          wisdomId,
          userId: auth.currentUser.uid,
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
          createdAt: serverTimestamp()
        });

        if (payload.replyToUserId && payload.replyToUserId !== auth.currentUser.uid) {
          addDoc(collection(db, 'notifications'), {
            type: 'comment_reply',
            recipientId: payload.replyToUserId,
            senderId: auth.currentUser.uid,
            senderName: userName,
            title: `💬 Reply on ${summary.mode === 'ayah' ? 'Ayah' : summary.mode === 'hadith' ? 'Hadith' : 'Quote'} of the Day`,
            body: `${userName} replied: "${commentObj.text.slice(0, 60)}"`,
            text: commentObj.text.slice(0, 120),
            read: false,
            actionUrl: `/home?wisdomSection=daily&wisdomMode=${encodeURIComponent(summary.mode)}&expandWisdomComments=true#tour-salam-soul`,
            createdAt: serverTimestamp()
          }).catch(() => {});
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `daily_wisdom/${wisdomId}/comments/${commentId}`);
      }
    }

    return commentObj;
  }

  static async reactToComment(
    wisdomId: string,
    commentId: string,
    type: 'like' | 'ameen',
    userId?: string
  ): Promise<void> {
    const uid = userId || auth.currentUser?.uid || localStorage.getItem('guest_user_id') || 'guest';
    let added = false;

    const updated = this.getLocalComments(wisdomId).map(c => {
      if (c.id !== commentId) return c;
      if (type === 'ameen') {
        const list = c.ameenedBy || [];
        const has = list.includes(uid);
        added = !has;
        const nextList = has ? list.filter(id => id !== uid) : [...list, uid];
        return {
          ...c,
          ameenedBy: nextList,
          ameensCount: Math.max(0, (c.ameensCount || 0) + (has ? -1 : 1))
        };
      } else {
        const list = c.likedBy || [];
        const has = list.includes(uid);
        added = !has;
        const nextList = has ? list.filter(id => id !== uid) : [...list, uid];
        return {
          ...c,
          likedBy: nextList,
          likesCount: Math.max(0, (c.likesCount || 0) + (has ? -1 : 1))
        };
      }
    });
    this.saveLocalComments(wisdomId, updated);

    if (auth.currentUser) {
      try {
        const ref = doc(db, 'daily_wisdom', wisdomId, 'comments', commentId);
        if (type === 'ameen') {
          await updateDoc(ref, {
            ameenedBy: added ? arrayUnion(uid) : arrayRemove(uid),
            ameensCount: increment(added ? 1 : -1)
          });
        } else {
          await updateDoc(ref, {
            likedBy: added ? arrayUnion(uid) : arrayRemove(uid),
            likesCount: increment(added ? 1 : -1)
          });
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `daily_wisdom/${wisdomId}/comments/${commentId}`);
      }
    }
  }

  static async deleteComment(
    wisdomId: string,
    commentId: string,
    currentUser?: any
  ): Promise<boolean> {
    const comments = this.getLocalComments(wisdomId);
    const target = comments.find(c => c.id === commentId);
    const isAdmin = AdminConfigService.isAdminUser(currentUser || auth.currentUser);
    const uid = currentUser?.uid || auth.currentUser?.uid;
    if (target && target.userId !== uid && !isAdmin) return false;

    const filtered = comments.filter(c => c.id !== commentId && c.parentCommentId !== commentId);
    this.saveLocalComments(wisdomId, filtered);

    if (auth.currentUser) {
      try {
        await deleteDoc(doc(db, 'daily_wisdom', wisdomId, 'comments', commentId));
        await updateDoc(doc(db, 'daily_wisdom', wisdomId), {
          commentsCount: increment(-1),
          updatedAt: serverTimestamp()
        }).catch(() => {});
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `daily_wisdom/${wisdomId}/comments/${commentId}`);
      }
    }
    return true;
  }
}
