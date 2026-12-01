import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { Pool } from 'pg';
import { DatabaseSync } from 'node:sqlite';

export type DbEngineType = 'postgresql' | 'sqlite';

export interface DbUserRecord {
  uid: string;
  email: string;
  passwordHash?: string;
  displayName: string;
  photoURL: string;
  bio: string;
  role: string;
  status: string;
  hasanat: number;
  streak: number;
  versesRead: number;
  duaCount: number;
  bookmarks: any[];
  isPremium: boolean;
  subscriptionTier: string;
  premiumExpiresAt: string | null;
  onboardingCompleted: boolean;
  createdAt: string;
  lastSeen: string;
}

export interface DbSessionRecord {
  token: string;
  uid: string;
  email: string;
  displayName: string;
  role: string;
  expiresAt: number;
  createdAt: string;
}

const DEFAULT_ROOMS = [
  {
    id: 'group_firdaws_charity',
    title: 'Firdaus Charity Organisation',
    category: 'Charity',
    roomType: 'group',
    isBusiness: false,
    participants: ['partner_firdaus'],
    createdBy: 'partner_firdaus',
    lastMessage: 'Official Partner: Empowering Lives, Shaping Futures. Join community relief updates.',
  },
  {
    id: 'group_general_circle',
    title: 'Global Ummah Circle',
    category: 'General',
    roomType: 'group',
    isBusiness: false,
    participants: [],
    createdBy: 'system',
    lastMessage: 'Reflections and community unity',
  },
  {
    id: 'group_quran_study',
    title: 'Quran Tafsir & Tadabbur',
    category: 'Quran Study',
    roomType: 'group',
    isBusiness: false,
    participants: [],
    createdBy: 'system',
    lastMessage: 'Sharing deep insights and ayah ponderings',
  },
  {
    id: 'group_market_trade',
    title: 'Suq Al-Mubaraki Trade & Business',
    category: 'Business',
    roomType: 'business',
    isBusiness: true,
    participants: [],
    createdBy: 'system',
    lastMessage: 'Permanent escrow and Halal commerce receipts',
  },
];

export function hashUserPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `scrypt:${salt}:${derived}`;
}

export function verifyUserPassword(password: string, storedHash?: string | null): boolean {
  if (!storedHash) return false;
  if (storedHash.startsWith('scrypt:')) {
    const parts = storedHash.split(':');
    if (parts.length !== 3) return false;
    const [, salt, expectedHex] = parts;
    const derived = crypto.scryptSync(password, salt, 64);
    const expectedBuf = Buffer.from(expectedHex, 'hex');
    if (derived.length !== expectedBuf.length) return false;
    return crypto.timingSafeEqual(derived, expectedBuf);
  }
  // Legacy fallback compatibility for pre-existing SHA-256 records
  const legacy = crypto.createHash('sha256').update(password).digest();
  const expectedLegacy = Buffer.from(storedHash, 'hex');
  if (legacy.length !== expectedLegacy.length) return false;
  return crypto.timingSafeEqual(legacy, expectedLegacy);
}

function safeJsonParse<T>(raw: any, fallback: T): T {
  if (raw === null || raw === undefined) return fallback;
  if (typeof raw !== 'string') return raw as T;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

class SanctuaryDatabase {
  private engine: DbEngineType;
  private pgPool: Pool | null = null;
  private sqliteDb: DatabaseSync | null = null;
  private initPromise: Promise<void> | null = null;
  private sqlitePath: string;

  constructor() {
    const dbUrl = (process.env.DATABASE_URL || '').trim();
    this.sqlitePath = path.join(process.cwd(), '.data', 'sanctuary.db');

    if (dbUrl) {
      this.engine = 'postgresql';
      const useSsl = process.env.DATABASE_SSL !== 'false';
      this.pgPool = new Pool({
        connectionString: dbUrl,
        max: 25,
        idleTimeoutMillis: 30000,
        connectionTimeoutMillis: 10000,
        ssl: useSsl ? { rejectUnauthorized: false } : undefined,
      });
      this.pgPool.on('error', (err) => {
        console.error('[SanctuaryDB] Unexpected PostgreSQL pool error:', err?.message || err);
      });
    } else {
      this.engine = 'sqlite';
      const dir = path.dirname(this.sqlitePath);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      this.sqliteDb = new DatabaseSync(this.sqlitePath);
      this.sqliteDb.exec(`
        PRAGMA journal_mode = WAL;
        PRAGMA synchronous = NORMAL;
        PRAGMA busy_timeout = 5000;
        PRAGMA cache_size = -64000;
        PRAGMA temp_store = MEMORY;
        PRAGMA foreign_keys = ON;
      `);
    }
  }

  getEngine(): DbEngineType {
    return this.engine;
  }

  getSqlitePath(): string {
    return this.sqlitePath;
  }

  private async ensureInitialized(): Promise<void> {
    if (!this.initPromise) {
      this.initPromise = this.initializeSchema().catch((err) => {
        this.initPromise = null;
        throw err;
      });
    }
    return this.initPromise;
  }

  private async initializeSchema(): Promise<void> {
    if (this.engine === 'postgresql' && this.pgPool) {
      await this.pgPool.query(`
        CREATE TABLE IF NOT EXISTS users (
          uid TEXT PRIMARY KEY,
          email TEXT NOT NULL UNIQUE,
          password_hash TEXT,
          display_name TEXT NOT NULL,
          photo_url TEXT NOT NULL DEFAULT '',
          bio TEXT NOT NULL DEFAULT '',
          role TEXT NOT NULL DEFAULT 'user',
          status TEXT NOT NULL DEFAULT 'active',
          hasanat BIGINT NOT NULL DEFAULT 0,
          streak INTEGER NOT NULL DEFAULT 1,
          verses_read INTEGER NOT NULL DEFAULT 0,
          dua_count INTEGER NOT NULL DEFAULT 0,
          bookmarks_json TEXT NOT NULL DEFAULT '[]',
          is_premium BOOLEAN NOT NULL DEFAULT FALSE,
          subscription_tier TEXT NOT NULL DEFAULT 'free',
          premium_expires_at TEXT,
          onboarding_completed BOOLEAN NOT NULL DEFAULT TRUE,
          created_at BIGINT NOT NULL,
          last_seen BIGINT NOT NULL
        );
        CREATE INDEX IF NOT EXISTS idx_users_hasanat_desc ON users (hasanat DESC);
        CREATE INDEX IF NOT EXISTS idx_users_created_at ON users (created_at DESC);
        CREATE INDEX IF NOT EXISTS idx_users_display_name ON users (display_name);

        CREATE TABLE IF NOT EXISTS user_sessions (
          token TEXT PRIMARY KEY,
          uid TEXT NOT NULL,
          email TEXT NOT NULL,
          display_name TEXT NOT NULL,
          role TEXT NOT NULL DEFAULT 'user',
          expires_at BIGINT NOT NULL,
          created_at BIGINT NOT NULL
        );
        CREATE INDEX IF NOT EXISTS idx_sessions_uid ON user_sessions (uid);
        CREATE INDEX IF NOT EXISTS idx_sessions_expires_at ON user_sessions (expires_at);

        CREATE TABLE IF NOT EXISTS posts (
          id TEXT PRIMARY KEY,
          user_id TEXT NOT NULL,
          author_name TEXT NOT NULL,
          content TEXT NOT NULL DEFAULT '',
          caption TEXT NOT NULL DEFAULT '',
          category TEXT NOT NULL DEFAULT 'How I Feel',
          privacy TEXT NOT NULL DEFAULT 'public',
          bg_style TEXT NOT NULL DEFAULT 'default',
          image TEXT,
          poll_json TEXT,
          support_count INTEGER NOT NULL DEFAULT 0,
          reconsider_count INTEGER NOT NULL DEFAULT 0,
          views_count INTEGER NOT NULL DEFAULT 0,
          user_votes_json TEXT NOT NULL DEFAULT '{}',
          comments_json TEXT NOT NULL DEFAULT '[]',
          is_flagged BOOLEAN NOT NULL DEFAULT FALSE,
          approved BOOLEAN NOT NULL DEFAULT TRUE,
          created_at BIGINT NOT NULL
        );
        CREATE INDEX IF NOT EXISTS idx_posts_created_at_desc ON posts (created_at DESC);
        CREATE INDEX IF NOT EXISTS idx_posts_user_id ON posts (user_id);

        CREATE TABLE IF NOT EXISTS stories (
          id TEXT PRIMARY KEY,
          user_id TEXT NOT NULL,
          user_name TEXT NOT NULL,
          user_avatar TEXT,
          user_role TEXT NOT NULL DEFAULT 'Seeker',
          media_url TEXT NOT NULL,
          caption TEXT NOT NULL DEFAULT '',
          ring_style TEXT NOT NULL DEFAULT 'from-amber-400 via-rose-500 to-emerald-400',
          category TEXT NOT NULL DEFAULT 'Daily Reflection',
          ayah_ref TEXT,
          likes_count INTEGER NOT NULL DEFAULT 0,
          views_count INTEGER NOT NULL DEFAULT 0,
          comments_count INTEGER NOT NULL DEFAULT 0,
          liked_by_json TEXT NOT NULL DEFAULT '[]',
          viewed_by_json TEXT NOT NULL DEFAULT '[]',
          created_at BIGINT NOT NULL
        );
        CREATE INDEX IF NOT EXISTS idx_stories_created_at_desc ON stories (created_at DESC);
        CREATE INDEX IF NOT EXISTS idx_stories_user_id ON stories (user_id);

        CREATE TABLE IF NOT EXISTS story_comments (
          id TEXT PRIMARY KEY,
          story_id TEXT NOT NULL,
          user_id TEXT NOT NULL,
          user_name TEXT NOT NULL,
          user_avatar TEXT,
          user_role TEXT NOT NULL DEFAULT 'Seeker',
          text TEXT NOT NULL,
          likes_count INTEGER NOT NULL DEFAULT 0,
          created_at BIGINT NOT NULL
        );
        CREATE INDEX IF NOT EXISTS idx_story_comments_story_id ON story_comments (story_id, created_at ASC);

        CREATE TABLE IF NOT EXISTS chat_rooms (
          id TEXT PRIMARY KEY,
          title TEXT NOT NULL,
          category TEXT NOT NULL DEFAULT 'General',
          room_type TEXT NOT NULL DEFAULT 'group',
          is_business BOOLEAN NOT NULL DEFAULT FALSE,
          participants_json TEXT NOT NULL DEFAULT '[]',
          created_by TEXT NOT NULL DEFAULT 'system',
          last_message TEXT NOT NULL DEFAULT '',
          updated_at BIGINT NOT NULL
        );
        CREATE INDEX IF NOT EXISTS idx_chat_rooms_updated_desc ON chat_rooms (updated_at DESC);

        CREATE TABLE IF NOT EXISTS chat_messages (
          id TEXT PRIMARY KEY,
          room_id TEXT NOT NULL,
          sender_id TEXT NOT NULL,
          sender_name TEXT NOT NULL,
          sender_photo TEXT NOT NULL DEFAULT '',
          text TEXT NOT NULL DEFAULT '',
          msg_type TEXT NOT NULL DEFAULT 'text',
          image_url TEXT,
          audio_url TEXT,
          audio_duration INTEGER,
          reply_to_json TEXT,
          is_business BOOLEAN NOT NULL DEFAULT FALSE,
          created_at BIGINT NOT NULL
        );
        CREATE INDEX IF NOT EXISTS idx_chat_messages_room_time ON chat_messages (room_id, created_at ASC);

        CREATE TABLE IF NOT EXISTS khatam_videos (
          id TEXT PRIMARY KEY,
          data_json TEXT NOT NULL,
          updated_at BIGINT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS gratitude_entries (
          id TEXT PRIMARY KEY,
          user_id TEXT NOT NULL,
          text TEXT NOT NULL,
          category TEXT NOT NULL DEFAULT 'faith',
          mood TEXT NOT NULL DEFAULT 'alhamdulillah',
          date_str TEXT NOT NULL,
          reflection TEXT,
          created_at BIGINT NOT NULL
        );
        CREATE INDEX IF NOT EXISTS idx_gratitude_user_time ON gratitude_entries (user_id, created_at DESC);

        CREATE TABLE IF NOT EXISTS app_kv_records (
          collection_name TEXT NOT NULL,
          doc_id TEXT NOT NULL,
          data_json TEXT NOT NULL,
          updated_at BIGINT NOT NULL,
          PRIMARY KEY (collection_name, doc_id)
        );
        CREATE INDEX IF NOT EXISTS idx_kv_collection_updated ON app_kv_records (collection_name, updated_at DESC);
      `);

      const now = Date.now();
      for (const room of DEFAULT_ROOMS) {
        await this.pgPool.query(
          `INSERT INTO chat_rooms (id, title, category, room_type, is_business, participants_json, created_by, last_message, updated_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
           ON CONFLICT (id) DO NOTHING`,
          [
            room.id,
            room.title,
            room.category,
            room.roomType,
            room.isBusiness,
            JSON.stringify(room.participants),
            room.createdBy,
            room.lastMessage,
            now,
          ]
        );
      }
      return;
    }

    if (this.sqliteDb) {
      this.sqliteDb.exec(`
        CREATE TABLE IF NOT EXISTS users (
          uid TEXT PRIMARY KEY,
          email TEXT NOT NULL UNIQUE,
          password_hash TEXT,
          display_name TEXT NOT NULL,
          photo_url TEXT NOT NULL DEFAULT '',
          bio TEXT NOT NULL DEFAULT '',
          role TEXT NOT NULL DEFAULT 'user',
          status TEXT NOT NULL DEFAULT 'active',
          hasanat INTEGER NOT NULL DEFAULT 0,
          streak INTEGER NOT NULL DEFAULT 1,
          verses_read INTEGER NOT NULL DEFAULT 0,
          dua_count INTEGER NOT NULL DEFAULT 0,
          bookmarks_json TEXT NOT NULL DEFAULT '[]',
          is_premium INTEGER NOT NULL DEFAULT 0,
          subscription_tier TEXT NOT NULL DEFAULT 'free',
          premium_expires_at TEXT,
          onboarding_completed INTEGER NOT NULL DEFAULT 1,
          created_at INTEGER NOT NULL,
          last_seen INTEGER NOT NULL
        );
        CREATE INDEX IF NOT EXISTS idx_users_hasanat_desc ON users (hasanat DESC);
        CREATE INDEX IF NOT EXISTS idx_users_created_at ON users (created_at DESC);
        CREATE INDEX IF NOT EXISTS idx_users_display_name ON users (display_name);

        CREATE TABLE IF NOT EXISTS user_sessions (
          token TEXT PRIMARY KEY,
          uid TEXT NOT NULL,
          email TEXT NOT NULL,
          display_name TEXT NOT NULL,
          role TEXT NOT NULL DEFAULT 'user',
          expires_at INTEGER NOT NULL,
          created_at INTEGER NOT NULL
        );
        CREATE INDEX IF NOT EXISTS idx_sessions_uid ON user_sessions (uid);
        CREATE INDEX IF NOT EXISTS idx_sessions_expires_at ON user_sessions (expires_at);

        CREATE TABLE IF NOT EXISTS posts (
          id TEXT PRIMARY KEY,
          user_id TEXT NOT NULL,
          author_name TEXT NOT NULL,
          content TEXT NOT NULL DEFAULT '',
          caption TEXT NOT NULL DEFAULT '',
          category TEXT NOT NULL DEFAULT 'How I Feel',
          privacy TEXT NOT NULL DEFAULT 'public',
          bg_style TEXT NOT NULL DEFAULT 'default',
          image TEXT,
          poll_json TEXT,
          support_count INTEGER NOT NULL DEFAULT 0,
          reconsider_count INTEGER NOT NULL DEFAULT 0,
          views_count INTEGER NOT NULL DEFAULT 0,
          user_votes_json TEXT NOT NULL DEFAULT '{}',
          comments_json TEXT NOT NULL DEFAULT '[]',
          is_flagged INTEGER NOT NULL DEFAULT 0,
          approved INTEGER NOT NULL DEFAULT 1,
          created_at INTEGER NOT NULL
        );
        CREATE INDEX IF NOT EXISTS idx_posts_created_at_desc ON posts (created_at DESC);
        CREATE INDEX IF NOT EXISTS idx_posts_user_id ON posts (user_id);

        CREATE TABLE IF NOT EXISTS stories (
          id TEXT PRIMARY KEY,
          user_id TEXT NOT NULL,
          user_name TEXT NOT NULL,
          user_avatar TEXT,
          user_role TEXT NOT NULL DEFAULT 'Seeker',
          media_url TEXT NOT NULL,
          caption TEXT NOT NULL DEFAULT '',
          ring_style TEXT NOT NULL DEFAULT 'from-amber-400 via-rose-500 to-emerald-400',
          category TEXT NOT NULL DEFAULT 'Daily Reflection',
          ayah_ref TEXT,
          likes_count INTEGER NOT NULL DEFAULT 0,
          views_count INTEGER NOT NULL DEFAULT 0,
          comments_count INTEGER NOT NULL DEFAULT 0,
          liked_by_json TEXT NOT NULL DEFAULT '[]',
          viewed_by_json TEXT NOT NULL DEFAULT '[]',
          created_at INTEGER NOT NULL
        );
        CREATE INDEX IF NOT EXISTS idx_stories_created_at_desc ON stories (created_at DESC);
        CREATE INDEX IF NOT EXISTS idx_stories_user_id ON stories (user_id);

        CREATE TABLE IF NOT EXISTS story_comments (
          id TEXT PRIMARY KEY,
          story_id TEXT NOT NULL,
          user_id TEXT NOT NULL,
          user_name TEXT NOT NULL,
          user_avatar TEXT,
          user_role TEXT NOT NULL DEFAULT 'Seeker',
          text TEXT NOT NULL,
          likes_count INTEGER NOT NULL DEFAULT 0,
          created_at INTEGER NOT NULL
        );
        CREATE INDEX IF NOT EXISTS idx_story_comments_story_id ON story_comments (story_id, created_at ASC);

        CREATE TABLE IF NOT EXISTS chat_rooms (
          id TEXT PRIMARY KEY,
          title TEXT NOT NULL,
          category TEXT NOT NULL DEFAULT 'General',
          room_type TEXT NOT NULL DEFAULT 'group',
          is_business INTEGER NOT NULL DEFAULT 0,
          participants_json TEXT NOT NULL DEFAULT '[]',
          created_by TEXT NOT NULL DEFAULT 'system',
          last_message TEXT NOT NULL DEFAULT '',
          updated_at INTEGER NOT NULL
        );
        CREATE INDEX IF NOT EXISTS idx_chat_rooms_updated_desc ON chat_rooms (updated_at DESC);

        CREATE TABLE IF NOT EXISTS chat_messages (
          id TEXT PRIMARY KEY,
          room_id TEXT NOT NULL,
          sender_id TEXT NOT NULL,
          sender_name TEXT NOT NULL,
          sender_photo TEXT NOT NULL DEFAULT '',
          text TEXT NOT NULL DEFAULT '',
          msg_type TEXT NOT NULL DEFAULT 'text',
          image_url TEXT,
          audio_url TEXT,
          audio_duration INTEGER,
          reply_to_json TEXT,
          is_business INTEGER NOT NULL DEFAULT 0,
          created_at INTEGER NOT NULL
        );
        CREATE INDEX IF NOT EXISTS idx_chat_messages_room_time ON chat_messages (room_id, created_at ASC);

        CREATE TABLE IF NOT EXISTS khatam_videos (
          id TEXT PRIMARY KEY,
          data_json TEXT NOT NULL,
          updated_at INTEGER NOT NULL
        );

        CREATE TABLE IF NOT EXISTS gratitude_entries (
          id TEXT PRIMARY KEY,
          user_id TEXT NOT NULL,
          text TEXT NOT NULL,
          category TEXT NOT NULL DEFAULT 'faith',
          mood TEXT NOT NULL DEFAULT 'alhamdulillah',
          date_str TEXT NOT NULL,
          reflection TEXT,
          created_at INTEGER NOT NULL
        );
        CREATE INDEX IF NOT EXISTS idx_gratitude_user_time ON gratitude_entries (user_id, created_at DESC);

        CREATE TABLE IF NOT EXISTS app_kv_records (
          collection_name TEXT NOT NULL,
          doc_id TEXT NOT NULL,
          data_json TEXT NOT NULL,
          updated_at INTEGER NOT NULL,
          PRIMARY KEY (collection_name, doc_id)
        );
        CREATE INDEX IF NOT EXISTS idx_kv_collection_updated ON app_kv_records (collection_name, updated_at DESC);
      `);

      const now = Date.now();
      const stmt = this.sqliteDb.prepare(
        `INSERT OR IGNORE INTO chat_rooms (id, title, category, room_type, is_business, participants_json, created_by, last_message, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
      );
      for (const room of DEFAULT_ROOMS) {
        stmt.run(
          room.id,
          room.title,
          room.category,
          room.roomType,
          room.isBusiness ? 1 : 0,
          JSON.stringify(room.participants),
          room.createdBy,
          room.lastMessage,
          now
        );
      }
    }
  }

  private async queryAll<T = any>(pgSql: string, sqliteSql: string, params: any[] = []): Promise<T[]> {
    await this.ensureInitialized();
    if (this.engine === 'postgresql' && this.pgPool) {
      const res = await this.pgPool.query(pgSql, params);
      return res.rows as T[];
    }
    if (this.sqliteDb) {
      const stmt = this.sqliteDb.prepare(sqliteSql);
      return stmt.all(...params) as T[];
    }
    return [];
  }

  private async queryOne<T = any>(pgSql: string, sqliteSql: string, params: any[] = []): Promise<T | null> {
    const rows = await this.queryAll<T>(pgSql, sqliteSql, params);
    return rows.length > 0 ? rows[0] : null;
  }

  private async execute(pgSql: string, sqliteSql: string, params: any[] = []): Promise<void> {
    await this.ensureInitialized();
    if (this.engine === 'postgresql' && this.pgPool) {
      await this.pgPool.query(pgSql, params);
      return;
    }
    if (this.sqliteDb) {
      const stmt = this.sqliteDb.prepare(sqliteSql);
      stmt.run(...params);
    }
  }

  private mapUserRow(row: any, includeHash = false): DbUserRecord | null {
    if (!row) return null;
    const mapped: DbUserRecord = {
      uid: row.uid,
      email: row.email,
      displayName: row.display_name,
      photoURL: row.photo_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${row.uid}`,
      bio: row.bio || '',
      role: row.role || 'user',
      status: row.status || 'active',
      hasanat: Number(row.hasanat || 0),
      streak: Number(row.streak || 0),
      versesRead: Number(row.verses_read || 0),
      duaCount: Number(row.dua_count || 0),
      bookmarks: safeJsonParse<any[]>(row.bookmarks_json, []),
      isPremium: Boolean(row.is_premium),
      subscriptionTier: row.subscription_tier || 'free',
      premiumExpiresAt: row.premium_expires_at || null,
      onboardingCompleted: row.onboarding_completed === undefined ? true : Boolean(row.onboarding_completed),
      createdAt: new Date(Number(row.created_at || Date.now())).toISOString(),
      lastSeen: new Date(Number(row.last_seen || Date.now())).toISOString(),
    };
    if (includeHash && row.password_hash) {
      mapped.passwordHash = row.password_hash;
    }
    return mapped;
  }

  // ==================== USERS & SESSIONS ====================

  async getUserByEmail(email: string, includeHash = false): Promise<DbUserRecord | null> {
    const cleanEmail = email.trim().toLowerCase();
    const row = await this.queryOne(
      'SELECT * FROM users WHERE email = $1 LIMIT 1',
      'SELECT * FROM users WHERE email = ? LIMIT 1',
      [cleanEmail]
    );
    return this.mapUserRow(row, includeHash);
  }

  async getUserByUid(uid: string): Promise<DbUserRecord | null> {
    const row = await this.queryOne(
      'SELECT * FROM users WHERE uid = $1 LIMIT 1',
      'SELECT * FROM users WHERE uid = ? LIMIT 1',
      [uid]
    );
    return this.mapUserRow(row, false);
  }

  async createUser(params: {
    uid: string;
    email: string;
    password?: string;
    displayName: string;
    photoURL?: string;
    role?: string;
  }): Promise<DbUserRecord> {
    const now = Date.now();
    const cleanEmail = params.email.trim().toLowerCase();
    const passwordHash = params.password ? hashUserPassword(params.password) : null;
    const photoURL = params.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${params.uid}`;
    const role = params.role || 'user';

    await this.execute(
      `INSERT INTO users (uid, email, password_hash, display_name, photo_url, role, hasanat, streak, verses_read, dua_count, bookmarks_json, is_premium, subscription_tier, onboarding_completed, created_at, last_seen)
       VALUES ($1, $2, $3, $4, $5, $6, 0, 1, 0, 0, '[]', FALSE, 'free', TRUE, $7, $8)`,
      `INSERT INTO users (uid, email, password_hash, display_name, photo_url, role, hasanat, streak, verses_read, dua_count, bookmarks_json, is_premium, subscription_tier, onboarding_completed, created_at, last_seen)
       VALUES (?, ?, ?, ?, ?, ?, 0, 1, 0, 0, '[]', 0, 'free', 1, ?, ?)`,
      [params.uid, cleanEmail, passwordHash, params.displayName.trim(), photoURL, role, now, now]
    );

    return (await this.getUserByUid(params.uid))!;
  }

  async upsertExternalUser(params: {
    uid: string;
    email: string;
    displayName: string;
    photoURL?: string;
    role?: string;
  }): Promise<DbUserRecord> {
    const existingByUid = await this.getUserByUid(params.uid);
    const now = Date.now();
    if (existingByUid) {
      await this.execute(
        'UPDATE users SET display_name = $1, photo_url = COALESCE(NULLIF($2, \'\'), photo_url), last_seen = $3 WHERE uid = $4',
        'UPDATE users SET display_name = ?, photo_url = COALESCE(NULLIF(?, \'\'), photo_url), last_seen = ? WHERE uid = ?',
        [params.displayName, params.photoURL || '', now, params.uid]
      );
      return (await this.getUserByUid(params.uid))!;
    }

    const cleanEmail = (params.email || `${params.uid}@sanctuary.local`).trim().toLowerCase();
    const existingByEmail = await this.getUserByEmail(cleanEmail);
    if (existingByEmail) {
      await this.execute(
        'UPDATE users SET last_seen = $1 WHERE uid = $2',
        'UPDATE users SET last_seen = ? WHERE uid = ?',
        [now, existingByEmail.uid]
      );
      return existingByEmail;
    }

    return this.createUser({
      uid: params.uid,
      email: cleanEmail,
      displayName: params.displayName,
      photoURL: params.photoURL,
      role: params.role || 'user',
    });
  }

  async syncUserByUid(
    uid: string,
    patch: {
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
  ): Promise<DbUserRecord | null> {
    const existing = await this.getUserByUid(uid);
    if (!existing) return null;

    const nextHasanat = typeof patch.hasanat === 'number' && Number.isFinite(patch.hasanat) ? Math.max(0, Math.floor(patch.hasanat)) : existing.hasanat;
    const nextStreak = typeof patch.streak === 'number' && Number.isFinite(patch.streak) ? Math.max(0, Math.floor(patch.streak)) : existing.streak;
    const nextVerses = typeof patch.versesRead === 'number' && Number.isFinite(patch.versesRead) ? Math.max(0, Math.floor(patch.versesRead)) : existing.versesRead;
    const nextDuas = typeof patch.duaCount === 'number' && Number.isFinite(patch.duaCount) ? Math.max(0, Math.floor(patch.duaCount)) : existing.duaCount;
    const nextBookmarks = Array.isArray(patch.bookmarks) ? patch.bookmarks : existing.bookmarks;
    const nextBio = typeof patch.bio === 'string' ? patch.bio.slice(0, 1000) : existing.bio;
    const nextDisplayName = typeof patch.displayName === 'string' && patch.displayName.trim() ? patch.displayName.trim().slice(0, 120) : existing.displayName;
    const nextPhoto = typeof patch.photoURL === 'string' && patch.photoURL.trim() ? patch.photoURL : existing.photoURL;
    const nextIsPremium = typeof patch.isPremium === 'boolean' ? patch.isPremium : existing.isPremium;
    const nextTier = typeof patch.subscriptionTier === 'string' ? patch.subscriptionTier : existing.subscriptionTier;
    const nextExpires = patch.premiumExpiresAt !== undefined ? patch.premiumExpiresAt : existing.premiumExpiresAt;
    const nextOnboarding = typeof patch.onboardingCompleted === 'boolean' ? patch.onboardingCompleted : existing.onboardingCompleted;
    const now = Date.now();

    await this.execute(
      `UPDATE users SET
        hasanat = $1, streak = $2, verses_read = $3, dua_count = $4, bookmarks_json = $5,
        bio = $6, display_name = $7, photo_url = $8, is_premium = $9, subscription_tier = $10,
        premium_expires_at = $11, onboarding_completed = $12, last_seen = $13
       WHERE uid = $14`,
      `UPDATE users SET
        hasanat = ?, streak = ?, verses_read = ?, dua_count = ?, bookmarks_json = ?,
        bio = ?, display_name = ?, photo_url = ?, is_premium = ?, subscription_tier = ?,
        premium_expires_at = ?, onboarding_completed = ?, last_seen = ?
       WHERE uid = ?`,
      [
        nextHasanat,
        nextStreak,
        nextVerses,
        nextDuas,
        JSON.stringify(nextBookmarks),
        nextBio,
        nextDisplayName,
        nextPhoto,
        this.engine === 'postgresql' ? nextIsPremium : nextIsPremium ? 1 : 0,
        nextTier,
        nextExpires,
        this.engine === 'postgresql' ? nextOnboarding : nextOnboarding ? 1 : 0,
        now,
        uid,
      ]
    );

    return this.getUserByUid(uid);
  }

  async updatePasswordHash(uid: string, passwordHash: string): Promise<void> {
    await this.execute(
      'UPDATE users SET password_hash = $1 WHERE uid = $2',
      'UPDATE users SET password_hash = ? WHERE uid = ?',
      [passwordHash, uid]
    );
  }

  async deleteUserByUid(uid: string): Promise<void> {
    await this.execute('DELETE FROM user_sessions WHERE uid = $1', 'DELETE FROM user_sessions WHERE uid = ?', [uid]);
    await this.execute('DELETE FROM gratitude_entries WHERE user_id = $1', 'DELETE FROM gratitude_entries WHERE user_id = ?', [uid]);
    await this.execute('DELETE FROM app_kv_records WHERE collection_name = $1 AND doc_id = $2', 'DELETE FROM app_kv_records WHERE collection_name = ? AND doc_id = ?', ['user_extras', uid]);
    await this.execute('DELETE FROM users WHERE uid = $1', 'DELETE FROM users WHERE uid = ?', [uid]);
  }

  async createSession(user: { uid: string; email: string; displayName: string; role?: string }): Promise<DbSessionRecord> {
    const token = 'session_' + crypto.randomBytes(32).toString('hex');
    const now = Date.now();
    const expiresAt = now + 30 * 24 * 3600 * 1000;
    const role = user.role || 'user';

    await this.execute(
      `INSERT INTO user_sessions (token, uid, email, display_name, role, expires_at, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      `INSERT INTO user_sessions (token, uid, email, display_name, role, expires_at, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [token, user.uid, user.email.toLowerCase(), user.displayName, role, expiresAt, now]
    );

    return {
      token,
      uid: user.uid,
      email: user.email.toLowerCase(),
      displayName: user.displayName,
      role,
      expiresAt,
      createdAt: new Date(now).toISOString(),
    };
  }

  async getSession(token: string): Promise<DbSessionRecord | null> {
    if (!token) return null;
    const row = await this.queryOne(
      'SELECT * FROM user_sessions WHERE token = $1 LIMIT 1',
      'SELECT * FROM user_sessions WHERE token = ? LIMIT 1',
      [token]
    );
    if (!row) return null;
    if (Number(row.expires_at) < Date.now()) {
      await this.deleteSession(token);
      return null;
    }
    return {
      token: row.token,
      uid: row.uid,
      email: row.email,
      displayName: row.display_name,
      role: row.role || 'user',
      expiresAt: Number(row.expires_at),
      createdAt: new Date(Number(row.created_at)).toISOString(),
    };
  }

  async deleteSession(token: string): Promise<void> {
    if (!token) return;
    await this.execute(
      'DELETE FROM user_sessions WHERE token = $1',
      'DELETE FROM user_sessions WHERE token = ?',
      [token]
    );
  }

  async getLeaderboard(limitCount = 50): Promise<Array<{ uid: string; displayName: string; photoURL: string; hasanat: number; isPremium: boolean; streak: number }>> {
    const safeLimit = Math.max(1, Math.min(100, limitCount));
    const rows = await this.queryAll(
      `SELECT uid, display_name, photo_url, hasanat, is_premium, streak
       FROM users
       WHERE status = 'active'
       ORDER BY hasanat DESC, created_at ASC
       LIMIT $1`,
      `SELECT uid, display_name, photo_url, hasanat, is_premium, streak
       FROM users
       WHERE status = 'active'
       ORDER BY hasanat DESC, created_at ASC
       LIMIT ?`,
      [safeLimit]
    );

    return rows.map((r) => ({
      uid: r.uid,
      displayName: r.display_name,
      photoURL: r.photo_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${r.uid}`,
      hasanat: Number(r.hasanat || 0),
      isPremium: Boolean(r.is_premium),
      streak: Number(r.streak || 0),
    }));
  }

  async queryUsersForStore(
    whereClauses: any[] = [],
    orderByClauses: Array<{ field: string; dir: 'asc' | 'desc' }> = [],
    limitCount = 200
  ): Promise<DbUserRecord[]> {
    const safeLimit = Math.max(1, Math.min(500, limitCount || 200));
    const conditionsPg: string[] = [];
    const conditionsSqlite: string[] = [];
    const params: any[] = [];

    for (const c of whereClauses || []) {
      if (!c || c.kind === 'or' || c.op === 'or') continue;
      if (c.field === 'email' && c.op === '==') {
        const clean = String(c.value || '').trim().toLowerCase();
        params.push(clean);
        conditionsPg.push(`LOWER(email) = $${params.length}`);
        conditionsSqlite.push(`LOWER(email) = ?`);
      } else if (c.field === 'uid' && c.op === '==') {
        params.push(String(c.value || ''));
        conditionsPg.push(`uid = $${params.length}`);
        conditionsSqlite.push(`uid = ?`);
      } else if (c.field === 'role' && c.op === '==') {
        params.push(String(c.value || ''));
        conditionsPg.push(`role = $${params.length}`);
        conditionsSqlite.push(`role = ?`);
      } else if (c.field === 'status' && c.op === '==') {
        params.push(String(c.value || 'active'));
        conditionsPg.push(`status = $${params.length}`);
        conditionsSqlite.push(`status = ?`);
      } else if (c.field === 'isPremium' && c.op === '==') {
        const val = Boolean(c.value);
        params.push(this.engine === 'postgresql' ? val : val ? 1 : 0);
        conditionsPg.push(`is_premium = $${params.length}`);
        conditionsSqlite.push(`is_premium = ?`);
      }
    }

    const orderMap: Record<string, string> = {
      hasanat: 'hasanat',
      streak: 'streak',
      versesRead: 'verses_read',
      duaCount: 'dua_count',
      createdAt: 'created_at',
      lastSeen: 'last_seen',
      displayName: 'display_name',
    };
    const orderParts: string[] = [];
    for (const ob of orderByClauses || []) {
      const col = orderMap[ob.field];
      if (col) {
        orderParts.push(`${col} ${ob.dir === 'asc' ? 'ASC' : 'DESC'}`);
      }
    }
    if (orderParts.length === 0) {
      orderParts.push('created_at DESC');
    }

    const wherePg = conditionsPg.length ? `WHERE ${conditionsPg.join(' AND ')}` : '';
    const whereSqlite = conditionsSqlite.length ? `WHERE ${conditionsSqlite.join(' AND ')}` : '';
    const limitIdx = params.length + 1;
    const rows = await this.queryAll(
      `SELECT * FROM users ${wherePg} ORDER BY ${orderParts.join(', ')} LIMIT $${limitIdx}`,
      `SELECT * FROM users ${whereSqlite} ORDER BY ${orderParts.join(', ')} LIMIT ?`,
      [...params, safeLimit]
    );
    return rows.map((r) => this.mapUserRow(r, false)!).filter(Boolean);
  }

  async getUserDirectory(search = '', limitCount = 50, excludeUid?: string): Promise<Array<{ uid: string; displayName: string; photoURL: string; bio: string; hasanat: number; isPremium: boolean }>> {
    const safeLimit = Math.max(1, Math.min(100, limitCount));
    const q = search.trim().toLowerCase();
    let rows: any[];
    if (q) {
      const pattern = `%${q}%`;
      rows = await this.queryAll(
        `SELECT uid, display_name, photo_url, bio, hasanat, is_premium
         FROM users
         WHERE status = 'active' AND (LOWER(display_name) LIKE $1 OR LOWER(email) LIKE $1)
         ORDER BY hasanat DESC
         LIMIT $2`,
        `SELECT uid, display_name, photo_url, bio, hasanat, is_premium
         FROM users
         WHERE status = 'active' AND (LOWER(display_name) LIKE ? OR LOWER(email) LIKE ?)
         ORDER BY hasanat DESC
         LIMIT ?`,
        this.engine === 'postgresql' ? [pattern, safeLimit] : [pattern, pattern, safeLimit]
      );
    } else {
      rows = await this.queryAll(
        `SELECT uid, display_name, photo_url, bio, hasanat, is_premium
         FROM users
         WHERE status = 'active'
         ORDER BY last_seen DESC
         LIMIT $1`,
        `SELECT uid, display_name, photo_url, bio, hasanat, is_premium
         FROM users
         WHERE status = 'active'
         ORDER BY last_seen DESC
         LIMIT ?`,
        [safeLimit]
      );
    }
    return rows
      .filter((r) => !excludeUid || r.uid !== excludeUid)
      .map((r) => ({
        uid: r.uid,
        displayName: r.display_name,
        photoURL: r.photo_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${r.uid}`,
        bio: r.bio || '',
        hasanat: Number(r.hasanat || 0),
        isPremium: Boolean(r.is_premium),
      }));
  }

  // ==================== FEED POSTS ====================

  private mapPostRow(row: any) {
    if (!row) return null;
    const ts = Number(row.created_at || Date.now());
    return {
      id: row.id,
      userId: row.user_id,
      user: row.author_name,
      content: row.content || '',
      caption: row.caption || '',
      category: row.category || 'How I Feel',
      privacy: row.privacy || 'public',
      bgStyle: row.bg_style || 'default',
      createdAt: { seconds: Math.floor(ts / 1000) },
      time: new Date(ts).toISOString(),
      timeDisplay: new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      supportCount: Number(row.support_count || 0),
      reconsiderCount: Number(row.reconsider_count || 0),
      viewsCount: Number(row.views_count || 0),
      userVotes: safeJsonParse<Record<string, string>>(row.user_votes_json, {}),
      comments: safeJsonParse<any[]>(row.comments_json, []),
      isFlagged: Boolean(row.is_flagged),
      approved: row.approved === undefined ? true : Boolean(row.approved),
      image: row.image || null,
      poll: safeJsonParse<any>(row.poll_json, null),
    };
  }

  async createPost(post: {
    id: string;
    userId: string;
    user: string;
    content: string;
    caption: string;
    category: string;
    privacy: string;
    bgStyle: string;
    image: string | null;
    poll: any;
  }) {
    const now = Date.now();
    await this.execute(
      `INSERT INTO posts (id, user_id, author_name, content, caption, category, privacy, bg_style, image, poll_json, support_count, reconsider_count, views_count, user_votes_json, comments_json, is_flagged, approved, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, 0, 0, 0, '{}', '[]', FALSE, TRUE, $11)`,
      `INSERT INTO posts (id, user_id, author_name, content, caption, category, privacy, bg_style, image, poll_json, support_count, reconsider_count, views_count, user_votes_json, comments_json, is_flagged, approved, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 0, 0, '{}', '[]', 0, 1, ?)`,
      [
        post.id,
        post.userId,
        post.user,
        post.content,
        post.caption,
        post.category,
        post.privacy,
        post.bgStyle,
        post.image,
        post.poll ? JSON.stringify(post.poll) : null,
        now,
      ]
    );
    const row = await this.queryOne('SELECT * FROM posts WHERE id = $1', 'SELECT * FROM posts WHERE id = ?', [post.id]);
    return this.mapPostRow(row);
  }

  async upsertPost(postId: string, post: Record<string, any>) {
    const existing = await this.getPostById(postId);
    const merged: Record<string, any> = { ...(existing || {}), ...(post || {}), id: postId };
    const createdAtMs =
      typeof merged.createdAt === 'number'
        ? merged.createdAt
        : merged.createdAt?.seconds
          ? Number(merged.createdAt.seconds) * 1000
          : typeof merged.createdAt === 'string'
            ? Date.parse(merged.createdAt) || Date.now()
            : Date.now();
    const approvedBool = merged.approved !== false;
    const flaggedBool = Boolean(merged.isFlagged);

    await this.execute(
      `INSERT INTO posts (id, user_id, author_name, content, caption, category, privacy, bg_style, image, poll_json, support_count, reconsider_count, views_count, user_votes_json, comments_json, is_flagged, approved, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18)
       ON CONFLICT (id) DO UPDATE SET
         author_name = EXCLUDED.author_name,
         content = EXCLUDED.content,
         caption = EXCLUDED.caption,
         category = EXCLUDED.category,
         privacy = EXCLUDED.privacy,
         bg_style = EXCLUDED.bg_style,
         image = EXCLUDED.image,
         poll_json = EXCLUDED.poll_json,
         support_count = EXCLUDED.support_count,
         reconsider_count = EXCLUDED.reconsider_count,
         views_count = EXCLUDED.views_count,
         user_votes_json = EXCLUDED.user_votes_json,
         comments_json = EXCLUDED.comments_json,
         is_flagged = EXCLUDED.is_flagged,
         approved = EXCLUDED.approved`,
      `INSERT INTO posts (id, user_id, author_name, content, caption, category, privacy, bg_style, image, poll_json, support_count, reconsider_count, views_count, user_votes_json, comments_json, is_flagged, approved, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT (id) DO UPDATE SET
         author_name = excluded.author_name,
         content = excluded.content,
         caption = excluded.caption,
         category = excluded.category,
         privacy = excluded.privacy,
         bg_style = excluded.bg_style,
         image = excluded.image,
         poll_json = excluded.poll_json,
         support_count = excluded.support_count,
         reconsider_count = excluded.reconsider_count,
         views_count = excluded.views_count,
         user_votes_json = excluded.user_votes_json,
         comments_json = excluded.comments_json,
         is_flagged = excluded.is_flagged,
         approved = excluded.approved`,
      [
        postId,
        merged.userId || 'anonymous',
        merged.user || 'Sanctuary Pilgrim',
        merged.content || '',
        merged.caption || '',
        merged.category || 'Faith Reflection',
        merged.privacy || 'public',
        merged.bgStyle || 'default',
        merged.image || null,
        merged.poll ? JSON.stringify(merged.poll) : null,
        Number(merged.supportCount || 0),
        Number(merged.reconsiderCount || 0),
        Number(merged.viewsCount || 0),
        JSON.stringify(merged.userVotes || {}),
        JSON.stringify(Array.isArray(merged.comments) ? merged.comments : []),
        this.engine === 'postgresql' ? flaggedBool : flaggedBool ? 1 : 0,
        this.engine === 'postgresql' ? approvedBool : approvedBool ? 1 : 0,
        createdAtMs,
      ]
    );
    return this.getPostById(postId);
  }

  async listPosts(limitCount = 50, offset = 0) {
    const safeLimit = Math.max(1, Math.min(100, limitCount));
    const safeOffset = Math.max(0, offset);
    const rows = await this.queryAll(
      'SELECT * FROM posts ORDER BY created_at DESC LIMIT $1 OFFSET $2',
      'SELECT * FROM posts ORDER BY created_at DESC LIMIT ? OFFSET ?',
      [safeLimit, safeOffset]
    );
    return rows.map((r) => this.mapPostRow(r));
  }

  async getPostById(postId: string) {
    const row = await this.queryOne('SELECT * FROM posts WHERE id = $1', 'SELECT * FROM posts WHERE id = ?', [postId]);
    return this.mapPostRow(row);
  }

  async deletePost(postId: string): Promise<void> {
    await this.execute('DELETE FROM posts WHERE id = $1', 'DELETE FROM posts WHERE id = ?', [postId]);
  }

  async votePost(postId: string, voterId: string, type: 'support' | 'reconsider'): Promise<void> {
    const post = await this.getPostById(postId);
    if (!post) return;
    const userVotes = { ...(post.userVotes || {}) };
    const currentVote = userVotes[voterId];
    let supportCount = post.supportCount || 0;
    let reconsiderCount = post.reconsiderCount || 0;

    if (currentVote === type) {
      delete userVotes[voterId];
      if (type === 'support') supportCount = Math.max(0, supportCount - 1);
      else reconsiderCount = Math.max(0, reconsiderCount - 1);
    } else {
      if (currentVote === 'support') supportCount = Math.max(0, supportCount - 1);
      if (currentVote === 'reconsider') reconsiderCount = Math.max(0, reconsiderCount - 1);
      userVotes[voterId] = type;
      if (type === 'support') supportCount += 1;
      else reconsiderCount += 1;
    }

    await this.execute(
      'UPDATE posts SET user_votes_json = $1, support_count = $2, reconsider_count = $3 WHERE id = $4',
      'UPDATE posts SET user_votes_json = ?, support_count = ?, reconsider_count = ? WHERE id = ?',
      [JSON.stringify(userVotes), supportCount, reconsiderCount, postId]
    );
  }

  async incrementPostViews(postId: string): Promise<number> {
    await this.execute(
      'UPDATE posts SET views_count = views_count + 1 WHERE id = $1',
      'UPDATE posts SET views_count = views_count + 1 WHERE id = ?',
      [postId]
    );
    const post = await this.getPostById(postId);
    return post?.viewsCount || 1;
  }

  async updatePostComments(postId: string, comments: any[]): Promise<void> {
    await this.execute(
      'UPDATE posts SET comments_json = $1 WHERE id = $2',
      'UPDATE posts SET comments_json = ? WHERE id = ?',
      [JSON.stringify(comments), postId]
    );
  }

  // ==================== STORIES ====================

  private mapStoryRow(row: any) {
    if (!row) return null;
    const ts = Number(row.created_at || Date.now());
    return {
      id: row.id,
      userId: row.user_id,
      userName: row.user_name,
      userAvatar: row.user_avatar || null,
      userRole: row.user_role || 'Seeker',
      mediaUrl: row.media_url,
      caption: row.caption || '',
      ringStyle: row.ring_style || 'from-amber-400 via-rose-500 to-emerald-400',
      category: row.category || 'Daily Reflection',
      ayahRef: row.ayah_ref || null,
      likesCount: Number(row.likes_count || 0),
      viewsCount: Number(row.views_count || 0),
      commentsCount: Number(row.comments_count || 0),
      likedBy: safeJsonParse<string[]>(row.liked_by_json, []),
      viewedBy: safeJsonParse<string[]>(row.viewed_by_json, []),
      createdAt: { seconds: Math.floor(ts / 1000) },
      timeDisplay: new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
  }

  async upsertStory(story: {
    id: string;
    userId: string;
    userName: string;
    userAvatar: string | null;
    userRole: string;
    mediaUrl: string;
    caption: string;
    ringStyle: string;
    category: string;
    ayahRef: string | null;
    likesCount?: number;
    viewsCount?: number;
    commentsCount?: number;
    likedBy?: string[];
    viewedBy?: string[];
  }) {
    const now = Date.now();
    const likesCount = Number(story.likesCount || 0);
    const viewsCount = Number(story.viewsCount || 0);
    const commentsCount = Number(story.commentsCount || 0);
    const likedByJson = JSON.stringify(Array.isArray(story.likedBy) ? story.likedBy : []);
    const viewedByJson = JSON.stringify(Array.isArray(story.viewedBy) ? story.viewedBy : []);

    await this.execute(
      `INSERT INTO stories (id, user_id, user_name, user_avatar, user_role, media_url, caption, ring_style, category, ayah_ref, likes_count, views_count, comments_count, liked_by_json, viewed_by_json, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16)
       ON CONFLICT (id) DO UPDATE SET
         caption = EXCLUDED.caption,
         media_url = EXCLUDED.media_url,
         ring_style = EXCLUDED.ring_style,
         category = EXCLUDED.category,
         ayah_ref = EXCLUDED.ayah_ref,
         likes_count = EXCLUDED.likes_count,
         views_count = EXCLUDED.views_count,
         comments_count = EXCLUDED.comments_count,
         liked_by_json = EXCLUDED.liked_by_json,
         viewed_by_json = EXCLUDED.viewed_by_json`,
      `INSERT INTO stories (id, user_id, user_name, user_avatar, user_role, media_url, caption, ring_style, category, ayah_ref, likes_count, views_count, comments_count, liked_by_json, viewed_by_json, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT (id) DO UPDATE SET
         caption = excluded.caption,
         media_url = excluded.media_url,
         ring_style = excluded.ring_style,
         category = excluded.category,
         ayah_ref = excluded.ayah_ref,
         likes_count = excluded.likes_count,
         views_count = excluded.views_count,
         comments_count = excluded.comments_count,
         liked_by_json = excluded.liked_by_json,
         viewed_by_json = excluded.viewed_by_json`,
      [
        story.id,
        story.userId,
        story.userName,
        story.userAvatar,
        story.userRole,
        story.mediaUrl,
        story.caption,
        story.ringStyle,
        story.category,
        story.ayahRef,
        likesCount,
        viewsCount,
        commentsCount,
        likedByJson,
        viewedByJson,
        now,
      ]
    );
    const row = await this.queryOne('SELECT * FROM stories WHERE id = $1', 'SELECT * FROM stories WHERE id = ?', [story.id]);
    return this.mapStoryRow(row);
  }

  async listStories(limitCount = 40) {
    const safeLimit = Math.max(1, Math.min(100, limitCount));
    const rows = await this.queryAll(
      'SELECT * FROM stories ORDER BY created_at DESC LIMIT $1',
      'SELECT * FROM stories ORDER BY created_at DESC LIMIT ?',
      [safeLimit]
    );
    return rows.map((r) => this.mapStoryRow(r));
  }

  async getStoryById(storyId: string) {
    const row = await this.queryOne('SELECT * FROM stories WHERE id = $1', 'SELECT * FROM stories WHERE id = ?', [storyId]);
    return this.mapStoryRow(row);
  }

  async deleteStory(storyId: string): Promise<void> {
    await this.execute('DELETE FROM story_comments WHERE story_id = $1', 'DELETE FROM story_comments WHERE story_id = ?', [storyId]);
    await this.execute('DELETE FROM stories WHERE id = $1', 'DELETE FROM stories WHERE id = ?', [storyId]);
  }

  async toggleStoryLike(storyId: string, uid: string): Promise<{ liked: boolean; likesCount: number }> {
    const story = await this.getStoryById(storyId);
    if (!story) return { liked: true, likesCount: 1 };
    const likedBy = Array.isArray(story.likedBy) ? [...story.likedBy] : [];
    const exists = likedBy.includes(uid);
    const nextLikedBy = exists ? likedBy.filter((id) => id !== uid) : [...likedBy, uid];
    const nextCount = nextLikedBy.length;
    await this.execute(
      'UPDATE stories SET liked_by_json = $1, likes_count = $2 WHERE id = $3',
      'UPDATE stories SET liked_by_json = ?, likes_count = ? WHERE id = ?',
      [JSON.stringify(nextLikedBy), nextCount, storyId]
    );
    return { liked: !exists, likesCount: nextCount };
  }

  async recordStoryView(storyId: string, viewerId: string): Promise<number> {
    const story = await this.getStoryById(storyId);
    if (!story) return 1;
    const viewedBy = Array.isArray(story.viewedBy) ? [...story.viewedBy] : [];
    if (viewedBy.includes(viewerId)) return story.viewsCount || viewedBy.length;
    viewedBy.push(viewerId);
    const nextCount = Math.max(viewedBy.length, (story.viewsCount || 0) + 1);
    await this.execute(
      'UPDATE stories SET viewed_by_json = $1, views_count = $2 WHERE id = $3',
      'UPDATE stories SET viewed_by_json = ?, views_count = ? WHERE id = ?',
      [JSON.stringify(viewedBy), nextCount, storyId]
    );
    return nextCount;
  }

  async listStoryComments(storyId: string) {
    const rows = await this.queryAll(
      'SELECT * FROM story_comments WHERE story_id = $1 ORDER BY created_at ASC LIMIT 200',
      'SELECT * FROM story_comments WHERE story_id = ? ORDER BY created_at ASC LIMIT 200',
      [storyId]
    );
    return rows.map((r) => ({
      id: r.id,
      storyId: r.story_id,
      userId: r.user_id,
      userName: r.user_name,
      userAvatar: r.user_avatar || null,
      userRole: r.user_role || 'Seeker',
      text: r.text,
      likesCount: Number(r.likes_count || 0),
      createdAt: new Date(Number(r.created_at || Date.now())).toISOString(),
    }));
  }

  async addStoryComment(comment: {
    id: string;
    storyId: string;
    userId: string;
    userName: string;
    userAvatar: string | null;
    userRole: string;
    text: string;
  }) {
    const now = Date.now();
    await this.execute(
      `INSERT INTO story_comments (id, story_id, user_id, user_name, user_avatar, user_role, text, likes_count, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, 0, $8)
       ON CONFLICT (id) DO NOTHING`,
      `INSERT OR IGNORE INTO story_comments (id, story_id, user_id, user_name, user_avatar, user_role, text, likes_count, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, 0, ?)`,
      [
        comment.id,
        comment.storyId,
        comment.userId,
        comment.userName,
        comment.userAvatar,
        comment.userRole,
        comment.text,
        now,
      ]
    );
    await this.execute(
      'UPDATE stories SET comments_count = comments_count + 1 WHERE id = $1',
      'UPDATE stories SET comments_count = comments_count + 1 WHERE id = ?',
      [comment.storyId]
    );
    return {
      ...comment,
      likesCount: 0,
      createdAt: new Date(now).toISOString(),
    };
  }

  // ==================== CHAT ROOMS & MESSAGES ====================

  async listChatRooms(uid?: string) {
    const rows = await this.queryAll(
      'SELECT * FROM chat_rooms ORDER BY updated_at DESC LIMIT 100',
      'SELECT * FROM chat_rooms ORDER BY updated_at DESC LIMIT 100'
    );
    return rows
      .map((r) => ({
        id: r.id,
        title: r.title,
        name: r.title,
        category: r.category || 'General',
        type: r.room_type || 'group',
        isBusiness: Boolean(r.is_business),
        participants: safeJsonParse<string[]>(r.participants_json, []),
        createdBy: r.created_by,
        lastMessage: r.last_message || '',
        updatedAt: new Date(Number(r.updated_at || Date.now())).toISOString(),
        timestamp: { seconds: Math.floor(Number(r.updated_at || Date.now()) / 1000) },
      }))
      .filter((room) => {
        if (room.type === 'group' || room.type === 'business') return true;
        if (!uid) return false;
        return room.participants.includes(uid) || room.createdBy === uid;
      });
  }

  async createChatRoom(room: {
    id: string;
    title: string;
    category: string;
    type?: string;
    isBusiness?: boolean;
    participants?: string[];
    createdBy: string;
    lastMessage?: string;
  }) {
    const now = Date.now();
    const roomType = room.type || (room.isBusiness ? 'business' : 'group');
    const isBiz = Boolean(room.isBusiness || roomType === 'business');
    const participants = Array.isArray(room.participants) ? room.participants : [];
    const lastMessage = room.lastMessage || 'Room created';

    await this.execute(
      `INSERT INTO chat_rooms (id, title, category, room_type, is_business, participants_json, created_by, last_message, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       ON CONFLICT (id) DO UPDATE SET updated_at = EXCLUDED.updated_at`,
      `INSERT INTO chat_rooms (id, title, category, room_type, is_business, participants_json, created_by, last_message, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT (id) DO UPDATE SET updated_at = excluded.updated_at`,
      [
        room.id,
        room.title,
        room.category || 'General',
        roomType,
        this.engine === 'postgresql' ? isBiz : isBiz ? 1 : 0,
        JSON.stringify(participants),
        room.createdBy,
        lastMessage,
        now,
      ]
    );

    return {
      id: room.id,
      title: room.title,
      name: room.title,
      category: room.category || 'General',
      type: roomType,
      isBusiness: isBiz,
      participants,
      createdBy: room.createdBy,
      lastMessage,
      updatedAt: new Date(now).toISOString(),
      timestamp: { seconds: Math.floor(now / 1000) },
    };
  }

  async deleteChatRoom(roomId: string): Promise<void> {
    await this.execute('DELETE FROM chat_messages WHERE room_id = $1', 'DELETE FROM chat_messages WHERE room_id = ?', [roomId]);
    await this.execute('DELETE FROM chat_rooms WHERE id = $1', 'DELETE FROM chat_rooms WHERE id = ?', [roomId]);
  }

  async listRoomMessages(roomId: string, limitCount = 200) {
    const safeLimit = Math.max(1, Math.min(300, limitCount));
    const rows = await this.queryAll(
      `SELECT * FROM (
         SELECT * FROM chat_messages WHERE room_id = $1 ORDER BY created_at DESC LIMIT $2
       ) sub ORDER BY created_at ASC`,
      `SELECT * FROM (
         SELECT * FROM chat_messages WHERE room_id = ? ORDER BY created_at DESC LIMIT ?
       ) ORDER BY created_at ASC`,
      [roomId, safeLimit]
    );
    return rows.map((r) => ({
      id: r.id,
      roomId: r.room_id,
      userId: r.sender_id,
      senderId: r.sender_id,
      user: r.sender_name,
      senderName: r.sender_name,
      senderPhoto: r.sender_photo || '',
      text: r.text || '',
      type: r.msg_type || 'text',
      imageUrl: r.image_url || undefined,
      audioUrl: r.audio_url || undefined,
      audioDuration: r.audio_duration || undefined,
      replyTo: safeJsonParse<any>(r.reply_to_json, undefined),
      isBusiness: Boolean(r.is_business),
      timestamp: new Date(Number(r.created_at || Date.now())).toISOString(),
    }));
  }

  async addRoomMessage(msg: {
    id: string;
    roomId: string;
    senderId: string;
    senderName: string;
    senderPhoto?: string;
    text: string;
    type?: string;
    imageUrl?: string;
    audioUrl?: string;
    audioDuration?: number;
    replyTo?: any;
    isBusiness?: boolean;
  }) {
    const now = Date.now();
    const isBiz = Boolean(msg.isBusiness);
    await this.execute(
      `INSERT INTO chat_messages (id, room_id, sender_id, sender_name, sender_photo, text, msg_type, image_url, audio_url, audio_duration, reply_to_json, is_business, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)`,
      `INSERT INTO chat_messages (id, room_id, sender_id, sender_name, sender_photo, text, msg_type, image_url, audio_url, audio_duration, reply_to_json, is_business, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        msg.id,
        msg.roomId,
        msg.senderId,
        msg.senderName,
        msg.senderPhoto || '',
        msg.text || '',
        msg.type || 'text',
        msg.imageUrl || null,
        msg.audioUrl || null,
        msg.audioDuration || null,
        msg.replyTo ? JSON.stringify(msg.replyTo) : null,
        this.engine === 'postgresql' ? isBiz : isBiz ? 1 : 0,
        now,
      ]
    );

    const preview = msg.audioUrl ? 'Voice Note' : msg.imageUrl ? 'Photo' : msg.text.slice(0, 140);
    await this.execute(
      'UPDATE chat_rooms SET last_message = $1, updated_at = $2 WHERE id = $3',
      'UPDATE chat_rooms SET last_message = ?, updated_at = ? WHERE id = ?',
      [preview, now, msg.roomId]
    );

    return {
      id: msg.id,
      roomId: msg.roomId,
      userId: msg.senderId,
      senderId: msg.senderId,
      user: msg.senderName,
      senderName: msg.senderName,
      senderPhoto: msg.senderPhoto || '',
      text: msg.text || '',
      type: msg.type || 'text',
      imageUrl: msg.imageUrl || undefined,
      audioUrl: msg.audioUrl || undefined,
      audioDuration: msg.audioDuration || undefined,
      replyTo: msg.replyTo,
      isBusiness: isBiz,
      timestamp: new Date(now).toISOString(),
    };
  }

  async deleteRoomMessage(roomId: string, messageId: string): Promise<void> {
    await this.execute(
      'DELETE FROM chat_messages WHERE room_id = $1 AND id = $2',
      'DELETE FROM chat_messages WHERE room_id = ? AND id = ?',
      [roomId, messageId]
    );
  }

  // ==================== KHATAM VIDEOS ====================

  async listKhatamVideos(): Promise<any[]> {
    const rows = await this.queryAll(
      'SELECT * FROM khatam_videos ORDER BY updated_at DESC',
      'SELECT * FROM khatam_videos ORDER BY updated_at DESC'
    );
    return rows.map((r) => safeJsonParse(r.data_json, { id: r.id }));
  }

  async upsertKhatamVideo(videoId: string, videoData: any) {
    const now = Date.now();
    const existingRow = await this.queryOne(
      'SELECT * FROM khatam_videos WHERE id = $1',
      'SELECT * FROM khatam_videos WHERE id = ?',
      [videoId]
    );
    const existing = existingRow ? safeJsonParse<Record<string, any>>(existingRow.data_json, {}) : {};
    const merged = {
      ...existing,
      ...videoData,
      id: videoId,
      updatedAt: new Date(now).toISOString(),
    };

    await this.execute(
      `INSERT INTO khatam_videos (id, data_json, updated_at) VALUES ($1, $2, $3)
       ON CONFLICT (id) DO UPDATE SET data_json = EXCLUDED.data_json, updated_at = EXCLUDED.updated_at`,
      `INSERT INTO khatam_videos (id, data_json, updated_at) VALUES (?, ?, ?)
       ON CONFLICT (id) DO UPDATE SET data_json = excluded.data_json, updated_at = excluded.updated_at`,
      [videoId, JSON.stringify(merged), now]
    );

    return merged;
  }

  // ==================== GRATITUDE JOURNAL ====================

  async listGratitudeEntries(userId: string) {
    const rows = await this.queryAll(
      'SELECT * FROM gratitude_entries WHERE user_id = $1 ORDER BY created_at DESC LIMIT 200',
      'SELECT * FROM gratitude_entries WHERE user_id = ? ORDER BY created_at DESC LIMIT 200',
      [userId]
    );
    return rows.map((r) => ({
      id: r.id,
      userId: r.user_id,
      text: r.text,
      category: r.category,
      mood: r.mood,
      dateStr: r.date_str,
      reflection: r.reflection || '',
      createdAt: new Date(Number(r.created_at || Date.now())).toISOString(),
    }));
  }

  async addGratitudeEntry(entry: {
    id: string;
    userId: string;
    text: string;
    category: string;
    mood: string;
    dateStr: string;
    reflection?: string;
  }) {
    const now = Date.now();
    await this.execute(
      `INSERT INTO gratitude_entries (id, user_id, text, category, mood, date_str, reflection, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
      `INSERT INTO gratitude_entries (id, user_id, text, category, mood, date_str, reflection, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [entry.id, entry.userId, entry.text, entry.category, entry.mood, entry.dateStr, entry.reflection || '', now]
    );
    return {
      ...entry,
      createdAt: new Date(now).toISOString(),
    };
  }

  async deleteGratitudeEntry(userId: string, entryId: string): Promise<void> {
    await this.execute(
      'DELETE FROM gratitude_entries WHERE id = $1 AND user_id = $2',
      'DELETE FROM gratitude_entries WHERE id = ? AND user_id = ?',
      [entryId, userId]
    );
  }

  // ==================== GENERIC KV / PAYMENT SESSIONS ====================

  async putKvRecord(collectionName: string, docId: string, data: any): Promise<void> {
    const now = Date.now();
    await this.execute(
      `INSERT INTO app_kv_records (collection_name, doc_id, data_json, updated_at) VALUES ($1, $2, $3, $4)
       ON CONFLICT (collection_name, doc_id) DO UPDATE SET data_json = EXCLUDED.data_json, updated_at = EXCLUDED.updated_at`,
      `INSERT INTO app_kv_records (collection_name, doc_id, data_json, updated_at) VALUES (?, ?, ?, ?)
       ON CONFLICT (collection_name, doc_id) DO UPDATE SET data_json = excluded.data_json, updated_at = excluded.updated_at`,
      [collectionName, docId, JSON.stringify(data), now]
    );
  }

  async getKvRecord<T = any>(collectionName: string, docId: string): Promise<T | null> {
    const row = await this.queryOne(
      'SELECT data_json FROM app_kv_records WHERE collection_name = $1 AND doc_id = $2 LIMIT 1',
      'SELECT data_json FROM app_kv_records WHERE collection_name = ? AND doc_id = ? LIMIT 1',
      [collectionName, docId]
    );
    if (!row) return null;
    return safeJsonParse<T | null>(row.data_json, null);
  }

  async listKvCollection<T = any>(collectionName: string, limitCount = 500): Promise<Array<{ id: string; data: T; updatedAt: number }>> {
    const safeLimit = Math.max(1, Math.min(1000, limitCount));
    const rows = await this.queryAll(
      'SELECT doc_id, data_json, updated_at FROM app_kv_records WHERE collection_name = $1 ORDER BY updated_at DESC LIMIT $2',
      'SELECT doc_id, data_json, updated_at FROM app_kv_records WHERE collection_name = ? ORDER BY updated_at DESC LIMIT ?',
      [collectionName, safeLimit]
    );
    return rows.map((r) => ({
      id: r.doc_id,
      data: safeJsonParse<T>(r.data_json, {} as T),
      updatedAt: Number(r.updated_at || Date.now()),
    }));
  }

  async deleteKvRecord(collectionName: string, docId: string): Promise<void> {
    await this.execute(
      'DELETE FROM app_kv_records WHERE collection_name = $1 AND doc_id = $2',
      'DELETE FROM app_kv_records WHERE collection_name = ? AND doc_id = ?',
      [collectionName, docId]
    );
  }

  // ==================== ADMIN STATS & ACCESS ====================

  async getAdminStats() {
    const [uCount, pCount, sCount, rCount, mCount] = await Promise.all([
      this.queryOne('SELECT COUNT(*) AS count FROM users', 'SELECT COUNT(*) AS count FROM users'),
      this.queryOne('SELECT COUNT(*) AS count FROM posts', 'SELECT COUNT(*) AS count FROM posts'),
      this.queryOne('SELECT COUNT(*) AS count FROM stories', 'SELECT COUNT(*) AS count FROM stories'),
      this.queryOne('SELECT COUNT(*) AS count FROM chat_rooms', 'SELECT COUNT(*) AS count FROM chat_rooms'),
      this.queryOne('SELECT COUNT(*) AS count FROM chat_messages', 'SELECT COUNT(*) AS count FROM chat_messages'),
    ]);

    return {
      engine: this.engine,
      storageLocation: this.engine === 'postgresql' ? 'Managed PostgreSQL (DATABASE_URL)' : this.sqlitePath,
      capacityTier: this.engine === 'postgresql' ? '1,000,000+ users (Indexed PostgreSQL + Pool)' : 'Persistent WAL SQLite (Upgradeable to 1M+ users via DATABASE_URL)',
      counts: {
        users: Number(uCount?.count || 0),
        posts: Number(pCount?.count || 0),
        stories: Number(sCount?.count || 0),
        chatRooms: Number(rCount?.count || 0),
        chatMessages: Number(mCount?.count || 0),
      },
    };
  }

  async listUsersPaginated(limitCount = 50, offset = 0, search = '') {
    const safeLimit = Math.max(1, Math.min(200, limitCount));
    const safeOffset = Math.max(0, offset);
    const q = search.trim().toLowerCase();
    let rows: any[];
    if (q) {
      const pattern = `%${q}%`;
      rows = await this.queryAll(
        `SELECT * FROM users
         WHERE LOWER(email) LIKE $1 OR LOWER(display_name) LIKE $1 OR LOWER(uid) LIKE $1
         ORDER BY created_at DESC LIMIT $2 OFFSET $3`,
        `SELECT * FROM users
         WHERE LOWER(email) LIKE ? OR LOWER(display_name) LIKE ? OR LOWER(uid) LIKE ?
         ORDER BY created_at DESC LIMIT ? OFFSET ?`,
        this.engine === 'postgresql' ? [pattern, safeLimit, safeOffset] : [pattern, pattern, pattern, safeLimit, safeOffset]
      );
    } else {
      rows = await this.queryAll(
        'SELECT * FROM users ORDER BY created_at DESC LIMIT $1 OFFSET $2',
        'SELECT * FROM users ORDER BY created_at DESC LIMIT ? OFFSET ?',
        [safeLimit, safeOffset]
      );
    }
    return rows.map((r) => this.mapUserRow(r, false));
  }
}

export const sanctuaryDb = new SanctuaryDatabase();
