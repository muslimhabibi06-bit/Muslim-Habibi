import { apiFetch } from './api.ts';

export interface RestUser {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  hasanat: number;
  streak: number;
  versesRead?: number;
  duaCount?: number;
  role?: string;
  status?: string;
  isPremium?: boolean;
  subscriptionTier?: string;
  premiumExpiresAt?: string | null;
  onboardingCompleted?: boolean;
  createdAt?: string;
  lastSeen?: string;
  bio?: string;
  bookmarks?: any[];
}

export interface SyncUserPayload {
  hasanat?: number;
  streak?: number;
  versesRead?: number;
  duaCount?: number;
  bookmarks?: any[];
  bio?: string;
  displayName?: string;
  photoURL?: string;
  isPremium?: boolean;
  subscriptionTier?: string;
  premiumExpiresAt?: string | null;
  onboardingCompleted?: boolean;
}

class RestDbClient {
  private static instance: RestDbClient;

  static getInstance() {
    if (!RestDbClient.instance) {
      RestDbClient.instance = new RestDbClient();
    }
    return RestDbClient.instance;
  }

  getToken(): string | null {
    return localStorage.getItem('custom-session-token');
  }

  private async getAuthHeaders(): Promise<Record<string, string>> {
    const restToken = this.getToken();
    if (restToken) {
      return { Authorization: `Bearer ${restToken}` };
    }
    return {};
  }

  isLoggedIn(): boolean {
    return !!this.getToken();
  }

  getUser(): RestUser | null {
    const raw = localStorage.getItem('custom-user-info');
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch {
      return null;
    }
  }

  async register(email: string, pass: string, displayName: string): Promise<RestUser> {
    const res = await apiFetch('/api/db/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password: pass, displayName })
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Failed to register account.');
    }

    localStorage.setItem('custom-session-token', data.token);
    localStorage.setItem('custom-user-info', JSON.stringify(data.user));
    localStorage.setItem('saved-auth-email', data.user.email);
    localStorage.setItem('local-session-active', 'true');

    return data.user;
  }

  async login(email: string, pass: string): Promise<RestUser> {
    const res = await apiFetch('/api/db/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password: pass })
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Failed to login.');
    }

    localStorage.setItem('custom-session-token', data.token);
    localStorage.setItem('custom-user-info', JSON.stringify(data.user));
    localStorage.setItem('saved-auth-email', data.user.email);
    localStorage.setItem('local-session-active', 'true');

    return data.user;
  }

  logout() {
    const token = this.getToken();
    if (token) {
      apiFetch('/api/db/auth/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      }).catch(() => {});
    }
    localStorage.removeItem('custom-session-token');
    localStorage.removeItem('custom-user-info');
    localStorage.removeItem('local-session-active');
  }

  async getProfile(): Promise<RestUser> {
    const headers = await this.getAuthHeaders();
    if (!headers.Authorization) throw new Error('Not logged in');

    const res = await apiFetch('/api/db/user/profile', {
      method: 'GET',
      headers
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Failed to fetch profile');
    }

    if (this.getToken()) {
      localStorage.setItem('custom-user-info', JSON.stringify(data.user));
    }
    return data.user;
  }

  async sync(
    hasanatOrPayload: number | SyncUserPayload,
    streak?: number,
    bookmarks?: any[],
    bio?: string,
    displayName?: string
  ): Promise<boolean> {
    const headers = await this.getAuthHeaders();
    if (!headers.Authorization) return false;

    const payload: SyncUserPayload =
      typeof hasanatOrPayload === 'number'
        ? {
            hasanat: hasanatOrPayload,
            streak,
            bookmarks,
            bio,
            displayName
          }
        : hasanatOrPayload;

    try {
      const res = await apiFetch('/api/db/user/sync', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...headers
        },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (res.ok && data.success && data.user && this.getToken()) {
        localStorage.setItem('custom-user-info', JSON.stringify(data.user));
      }
      return res.ok && data.success;
    } catch (e) {
      console.warn('REST profile synchronization failed. Will retry on next update.', e);
      return false;
    }
  }

  async getLeaderboard(limit = 50): Promise<any[]> {
    const res = await apiFetch(`/api/db/leaderboard?limit=${encodeURIComponent(String(limit))}`, {
      method: 'GET'
    });
    const data = await res.json().catch(() => ({ users: [] }));
    if (!res.ok) {
      throw new Error(data.error || 'Failed to load leaderboard');
    }
    return Array.isArray(data.users) ? data.users : [];
  }

  async getUsersDirectory(search = '', limit = 60): Promise<any[]> {
    const headers = await this.getAuthHeaders();
    if (!headers.Authorization) return [];
    const params = new URLSearchParams({ q: search, limit: String(limit) });
    const res = await apiFetch(`/api/db/users/directory?${params.toString()}`, {
      method: 'GET',
      headers
    });
    if (!res.ok) return [];
    const data = await res.json().catch(() => ({ users: [] }));
    return Array.isArray(data.users) ? data.users : [];
  }

  // Social Feed Endpoints
  async addPost(
    content: string,
    category: string,
    image?: string | null,
    poll?: any,
    privacy: 'public' | 'friends' = 'public',
    bgStyle: string = 'default',
    caption?: string,
    customUser?: string,
    customUserId?: string
  ): Promise<any> {
    const authHeaders = await this.getAuthHeaders();
    const storedUser = localStorage.getItem('salam_user_profile');
    const parsedUser = storedUser ? JSON.parse(storedUser) : null;
    const user = customUser || parsedUser?.displayName || 'Spiritual Soul';
    const userId = customUserId || parsedUser?.uid || localStorage.getItem('guest_user_id') || `guest-${Date.now()}`;

    const res = await apiFetch('/api/db/feed/posts', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...authHeaders
      },
      body: JSON.stringify({ content, category, image, poll, privacy, bgStyle, caption, user, userId })
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Failed to publish post');
    }
    return data;
  }

  async getPosts(): Promise<any[]> {
    const res = await apiFetch('/api/db/feed/posts', {
      method: 'GET'
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Failed to fetch posts');
    }
    return data;
  }

  async votePost(postId: string, type: 'support' | 'reconsider', customUserId?: string): Promise<boolean> {
    const authHeaders = await this.getAuthHeaders();
    const storedUser = localStorage.getItem('salam_user_profile');
    const parsedUser = storedUser ? JSON.parse(storedUser) : null;
    const userId = customUserId || parsedUser?.uid || localStorage.getItem('guest_user_id') || `guest-voter`;

    const res = await apiFetch('/api/db/feed/vote', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...authHeaders
      },
      body: JSON.stringify({ postId, type, userId })
    });

    const data = await res.json();
    return res.ok && data.success;
  }

  async commentPost(
    postId: string,
    text: string,
    replyToCommentId?: string,
    replyToUser?: string,
    parentCommentId?: string,
    imageUrl?: string,
    imageCaption?: string,
    customUser?: string,
    customUserId?: string,
    customRole?: string
  ): Promise<any> {
    const authHeaders = await this.getAuthHeaders();
    const storedUser = localStorage.getItem('salam_user_profile');
    const parsedUser = storedUser ? JSON.parse(storedUser) : null;
    const user = customUser || parsedUser?.displayName || 'Spiritual Seeker';
    const userId = customUserId || parsedUser?.uid || localStorage.getItem('guest_user_id') || `guest-${Date.now()}`;
    const userRole = customRole || parsedUser?.role || 'member';

    const res = await apiFetch(`/api/db/feed/posts/${postId}/comments`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...authHeaders
      },
      body: JSON.stringify({ text, replyToCommentId, replyToUser, parentCommentId, imageUrl, imageCaption, user, userId, userRole })
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Failed to submit comment');
    }
    return data.comment;
  }

  async deletePost(postId: string): Promise<boolean> {
    const headers = await this.getAuthHeaders();
    const res = await apiFetch(`/api/db/feed/posts/${postId}`, {
      method: 'DELETE',
      headers
    });
    const data = await res.json();
    return res.ok && data.success;
  }

  async deleteComment(postId: string, commentId: string): Promise<boolean> {
    const headers = await this.getAuthHeaders();
    const res = await apiFetch(`/api/db/feed/posts/${postId}/comments/${commentId}`, {
      method: 'DELETE',
      headers
    });
    const data = await res.json();
    return res.ok && data.success;
  }

  async reactToComment(postId: string, commentId: string, reactionType: 'ameen' | 'heart' | 'like' = 'ameen', customUserId?: string): Promise<any> {
    const authHeaders = await this.getAuthHeaders();
    const storedUser = localStorage.getItem('salam_user_profile');
    const parsedUser = storedUser ? JSON.parse(storedUser) : null;
    const userId = customUserId || parsedUser?.uid || localStorage.getItem('guest_user_id') || `guest-reactor`;

    const res = await apiFetch(`/api/db/feed/posts/${postId}/comments/${commentId}/react`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...authHeaders
      },
      body: JSON.stringify({ reactionType, userId })
    });
    const data = await res.json();
    return res.ok && data.success;
  }

  // Spiritual Stories & Moments
  async getStories(): Promise<any[]> {
    const res = await apiFetch('/api/db/feed/stories', {
      method: 'GET'
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Failed to fetch stories');
    }
    return data;
  }

  async addStory(storyData: {
    id?: string;
    mediaUrl: string;
    caption: string;
    ringStyle?: string;
    category?: string;
    ayahRef?: string;
    user?: string;
    userId?: string;
    userRole?: string;
    userAvatar?: string;
  }): Promise<any> {
    const authHeaders = await this.getAuthHeaders();

    const res = await apiFetch('/api/db/feed/stories', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...authHeaders
      },
      body: JSON.stringify(storyData)
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Failed to publish story');
    }
    return data;
  }

  async deleteStory(storyId: string): Promise<boolean> {
    const headers = await this.getAuthHeaders();
    const res = await apiFetch(`/api/db/feed/stories/${storyId}`, {
      method: 'DELETE',
      headers
    });
    const data = await res.json();
    return res.ok && data.success;
  }

  async likeStory(storyId: string, customUserId?: string): Promise<any> {
    const authHeaders = await this.getAuthHeaders();
    const res = await apiFetch(`/api/db/feed/stories/${storyId}/like`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...authHeaders
      },
      body: JSON.stringify({ userId: customUserId })
    });
    return res.json();
  }

  async recordStoryView(storyId: string, viewerId?: string): Promise<any> {
    const authHeaders = await this.getAuthHeaders();
    const res = await apiFetch(`/api/db/feed/stories/${storyId}/view`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...authHeaders
      },
      body: JSON.stringify({ viewerId })
    });
    return res.json().catch(() => ({ success: true }));
  }

  async getStoryComments(storyId: string): Promise<any[]> {
    const res = await apiFetch(`/api/db/feed/stories/${storyId}/comments`, {
      method: 'GET'
    });
    if (!res.ok) return [];
    const data = await res.json().catch(() => []);
    return Array.isArray(data) ? data : [];
  }

  async addStoryComment(storyId: string, payload: {
    id?: string;
    text: string;
    userId?: string;
    userName?: string;
    userAvatar?: string;
    userRole?: string;
  }): Promise<any> {
    const authHeaders = await this.getAuthHeaders();
    const res = await apiFetch(`/api/db/feed/stories/${storyId}/comments`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...authHeaders
      },
      body: JSON.stringify(payload)
    });
    return res.json().catch(() => ({ success: false }));
  }

  async recordPostView(postId: string): Promise<void> {
    const authHeaders = await this.getAuthHeaders();
    await apiFetch(`/api/db/feed/posts/${postId}/view`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...authHeaders
      }
    }).catch(() => {});
  }

  // Chat Endpoints
  async getRooms(): Promise<any[]> {
    const headers = await this.getAuthHeaders();
    const res = await apiFetch('/api/db/chat/rooms', {
      method: 'GET',
      headers
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Failed to fetch chat rooms');
    }
    return data;
  }

  async createRoom(
    titleOrPayload:
      | string
      | {
          id?: string;
          title?: string;
          name?: string;
          category?: string;
          type?: string;
          isBusiness?: boolean;
          participants?: string[];
          lastMessage?: string;
        }
  ): Promise<any> {
    const headers = await this.getAuthHeaders();
    if (!headers.Authorization) throw new Error('Not logged in');

    const body = typeof titleOrPayload === 'string' ? { title: titleOrPayload } : titleOrPayload;
    const res = await apiFetch('/api/db/chat/rooms', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...headers
      },
      body: JSON.stringify(body)
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Failed to create room');
    }
    return data;
  }

  async deleteRoom(roomId: string): Promise<boolean> {
    const headers = await this.getAuthHeaders();
    if (!headers.Authorization) return false;
    const res = await apiFetch(`/api/db/chat/rooms/${roomId}`, {
      method: 'DELETE',
      headers
    });
    const data = await res.json().catch(() => ({}));
    return res.ok && !!data.success;
  }

  async getRoomMessages(roomId: string): Promise<any[]> {
    const res = await apiFetch(`/api/db/chat/rooms/${roomId}/messages`, {
      method: 'GET'
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Failed to fetch room messages');
    }
    return data;
  }

  async sendRoomMessage(
    roomId: string,
    textOrPayload:
      | string
      | {
          text: string;
          type?: string;
          imageUrl?: string;
          audioUrl?: string;
          audioDuration?: number;
          replyTo?: any;
          isBusiness?: boolean;
          senderPhoto?: string;
          senderName?: string;
        },
    type: string = 'text'
  ): Promise<any> {
    const headers = await this.getAuthHeaders();
    if (!headers.Authorization) throw new Error('Not logged in');

    const body =
      typeof textOrPayload === 'string'
        ? { text: textOrPayload, type }
        : { type: 'text', ...textOrPayload };

    const res = await apiFetch(`/api/db/chat/rooms/${roomId}/messages`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...headers
      },
      body: JSON.stringify(body)
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Failed to send message');
    }
    return data;
  }

  async deleteRoomMessage(roomId: string, messageId: string): Promise<boolean> {
    const headers = await this.getAuthHeaders();
    if (!headers.Authorization) return false;
    const res = await apiFetch(`/api/db/chat/rooms/${roomId}/messages/${messageId}`, {
      method: 'DELETE',
      headers
    });
    const data = await res.json().catch(() => ({}));
    return res.ok && !!data.success;
  }

  // Gratitude Journal Endpoints
  async getGratitudeEntries(): Promise<any[]> {
    const headers = await this.getAuthHeaders();
    if (!headers.Authorization) return [];
    const res = await apiFetch('/api/db/gratitude', { method: 'GET', headers });
    if (!res.ok) return [];
    const data = await res.json().catch(() => ({ entries: [] }));
    return Array.isArray(data.entries) ? data.entries : [];
  }

  async addGratitudeEntry(payload: {
    text: string;
    category?: string;
    mood?: string;
    dateStr?: string;
    reflection?: string;
  }): Promise<any> {
    const headers = await this.getAuthHeaders();
    if (!headers.Authorization) throw new Error('Not logged in');
    const res = await apiFetch('/api/db/gratitude', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...headers
      },
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to save gratitude entry');
    return data.entry;
  }

  async deleteGratitudeEntry(entryId: string): Promise<boolean> {
    const headers = await this.getAuthHeaders();
    if (!headers.Authorization) return false;
    const res = await apiFetch(`/api/db/gratitude/${entryId}`, {
      method: 'DELETE',
      headers
    });
    const data = await res.json().catch(() => ({}));
    return res.ok && !!data.success;
  }

  // Admin Database Console Endpoints
  async getAdminStats(): Promise<any | null> {
    const headers = await this.getAuthHeaders();
    if (!headers.Authorization) return null;
    const res = await apiFetch('/api/db/admin/stats', { method: 'GET', headers });
    if (!res.ok) return null;
    return res.json();
  }

  async getAdminUsers(limit = 50, offset = 0, search = ''): Promise<any[]> {
    const headers = await this.getAuthHeaders();
    if (!headers.Authorization) return [];
    const params = new URLSearchParams({ limit: String(limit), offset: String(offset), search });
    const res = await apiFetch(`/api/db/admin/users?${params.toString()}`, { method: 'GET', headers });
    if (!res.ok) return [];
    const data = await res.json().catch(() => ({ users: [] }));
    return Array.isArray(data.users) ? data.users : [];
  }
}

export const restDbClient = RestDbClient.getInstance();
