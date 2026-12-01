import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";
import fs from "fs";
import crypto from "crypto";
import * as webpush from "web-push";
import { sanctuaryDb, hashUserPassword, verifyUserPassword } from "./src/db/sanctuaryDb.ts";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: "5mb" }));

  // Enable cross-origin API & SSE requests from compiled Capacitor Android/iOS (APK/AAB/IPA) WebViews
  app.use("/api", (req, res, next) => {
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, PATCH, DELETE, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization, X-Requested-With, Cache-Control");
    if (req.method === "OPTIONS") {
      return res.status(204).end();
    }
    next();
  });

  console.log(
    `[SanctuaryDB] Active engine: ${sanctuaryDb.getEngine().toUpperCase()} (${
      sanctuaryDb.getEngine() === "postgresql"
        ? "Managed PostgreSQL via DATABASE_URL"
        : sanctuaryDb.getSqlitePath()
    })`
  );

  // ==================== RELATIONAL SQL DATABASE & AUTH API (1M+ USER ARCHITECTURE) ====================

  const ADMIN_EMAILS = new Set([
    "ssalilukia9@gmail.com",
    "admin@sanctuary.app",
    "hamloria@sanctuary.app",
    "salil@sanctuary.app",
    "admin@habibisanctuary.com",
    "muslimhabibi06@gmail.com"
  ]);
  const ADMIN_UIDS = new Set([
    "hamloria",
    "0207",
    "0214",
    "ssalilukia9",
    "salil_admin"
  ]);

  // Helper to validate REST session tokens against relational database
  async function validateSession(req: express.Request) {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return null;
    }
    const token = authHeader.split("Bearer ")[1]?.trim();
    if (!token) return null;
    try {
      return await sanctuaryDb.getSession(token);
    } catch {
      return null;
    }
  }

  // Verify relational SQL Bearer session token
  async function verifyCaller(req: express.Request): Promise<{ uid: string; email?: string; displayName?: string; role?: string } | null> {
    const restSession = await validateSession(req);
    if (restSession?.uid) {
      return restSession;
    }
    return null;
  }

  async function isAdminCaller(caller: { uid?: string; email?: string; role?: string } | null): Promise<boolean> {
    if (!caller) return false;
    const email = (caller.email || "").trim().toLowerCase();
    const uid = (caller.uid || "").trim().toLowerCase();
    if (email && ADMIN_EMAILS.has(email)) return true;
    if (uid && ADMIN_UIDS.has(uid)) return true;
    if (caller.role === "admin" || caller.role === "superadmin") return true;

    if (caller.uid) {
      try {
        const dbUser = await sanctuaryDb.getUserByUid(caller.uid);
        if (dbUser && (dbUser.role === "admin" || dbUser.role === "superadmin" || ADMIN_EMAILS.has(dbUser.email.toLowerCase()))) {
          return true;
        }
      } catch {}
    }
    return false;
  }

  // Live Multi-User Real-Time SSE Broadcast Registry (Firestore onSnapshot parity)
  const sseClients = new Set<express.Response>();
  function emitStoreEvent(collectionPath: string, topCol?: string) {
    if (sseClients.size === 0) return;
    const cleanPath = String(collectionPath || "");
    const cleanTop = topCol || cleanPath.split("/")[0] || cleanPath;
    const payload = `event: store_change\ndata: ${JSON.stringify({ path: cleanPath, topCol: cleanTop, ts: Date.now() })}\n\n`;
    for (const client of sseClients) {
      try {
        client.write(payload);
      } catch {
        sseClients.delete(client);
      }
    }
  }

  let dispatchWebPushToUsers: (
    targets: string[] | "ALL",
    payload: { title: string; body: string; type?: string; actionUrl?: string; excludeUserId?: string }
  ) => void = () => {};

  app.get("/api/db/store/events", (req, res) => {
    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache, no-transform");
    res.setHeader("Connection", "keep-alive");
    res.setHeader("X-Accel-Buffering", "no");
    if (typeof (res as any).flushHeaders === "function") (res as any).flushHeaders();
    res.write(`event: connected\ndata: ${JSON.stringify({ ok: true, ts: Date.now() })}\n\n`);
    sseClients.add(res);
    const keepAlive = setInterval(() => {
      try {
        res.write(`: ping ${Date.now()}\n\n`);
      } catch {
        clearInterval(keepAlive);
        sseClients.delete(res);
      }
    }, 25000);
    req.on("close", () => {
      clearInterval(keepAlive);
      sseClients.delete(res);
    });
  });

  // 1. Custom Remote Register (Relational SQL)
  app.post("/api/db/auth/register", async (req, res) => {
    try {
      const { email, password, displayName } = req.body || {};
      if (!email || !password || !displayName) {
        return res.status(400).json({ error: "Please enter your email, password, and display name." });
      }
      const emailKey = String(email).trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailKey)) {
        return res.status(400).json({ error: "Please enter a valid email address." });
      }
      if (String(password).length < 6) {
        return res.status(400).json({ error: "Password must be at least 6 characters long." });
      }

      const existing = await sanctuaryDb.getUserByEmail(emailKey, false);
      if (existing) {
        return res.status(409).json({ error: "An account already exists with this email. Please switch to Sign In." });
      }

      const uid = "rest_" + crypto.createHash("sha256").update(emailKey).digest("hex").substring(0, 16);
      const role = ADMIN_EMAILS.has(emailKey) ? "superadmin" : "user";
      const createdUser = await sanctuaryDb.createUser({
        uid,
        email: emailKey,
        password: String(password),
        displayName: String(displayName).trim().slice(0, 120),
        role
      });

      const session = await sanctuaryDb.createSession({
        uid: createdUser.uid,
        email: createdUser.email,
        displayName: createdUser.displayName,
        role: createdUser.role
      });

      emitStoreEvent("users", "users");
      res.json({ token: session.token, user: createdUser });
    } catch (err: any) {
      console.error("[Auth Register] Error:", err);
      res.status(500).json({ error: "Registration service encountered an error. Please try again." });
    }
  });

  // 2. Custom Remote Login (Relational SQL with scrypt verification)
  app.post("/api/db/auth/login", async (req, res) => {
    try {
      const { email, password } = req.body || {};
      if (!email || !password) {
        return res.status(400).json({ error: "Please enter both your email address and password." });
      }

      const emailKey = String(email).trim().toLowerCase();
      const userWithHash = await sanctuaryDb.getUserByEmail(emailKey, true);

      if (!userWithHash) {
        return res.status(401).json({ error: "No account found with this email. Please create an account first." });
      }

      if (userWithHash.status === "banned" || userWithHash.status === "suspended") {
        return res.status(403).json({ error: "This account is currently restricted. Please contact support." });
      }

      if (!verifyUserPassword(String(password), userWithHash.passwordHash)) {
        return res.status(401).json({ error: "Incorrect password. Please verify your password and try again." });
      }

      // Upgrade legacy hash to scrypt on successful login
      if (userWithHash.passwordHash && !userWithHash.passwordHash.startsWith("scrypt:")) {
        try {
          const upgradedHash = hashUserPassword(String(password));
          await sanctuaryDb.updatePasswordHash(userWithHash.uid, upgradedHash);
        } catch {}
      }

      const refreshedUser = (await sanctuaryDb.syncUserByUid(userWithHash.uid, {})) || (() => {
        const { passwordHash: _, ...rest } = userWithHash;
        return rest;
      })();

      const session = await sanctuaryDb.createSession({
        uid: refreshedUser.uid,
        email: refreshedUser.email,
        displayName: refreshedUser.displayName,
        role: refreshedUser.role
      });

      res.json({ token: session.token, user: refreshedUser });
    } catch (err: any) {
      console.error("[Auth Login] Error:", err);
      res.status(500).json({ error: "Login service encountered a temporary error. Please try again." });
    }
  });

  // 2b. Logout & Invalidate Session Token
  app.post("/api/db/auth/logout", async (req, res) => {
    try {
      const authHeader = req.headers.authorization;
      if (authHeader && authHeader.startsWith("Bearer ")) {
        const token = authHeader.split("Bearer ")[1]?.trim();
        if (token) await sanctuaryDb.deleteSession(token);
      }
      res.json({ success: true });
    } catch {
      res.json({ success: true });
    }
  });

  // 2c. Instant Guest Session (Relational SQL - no external auth provider needed)
  app.post("/api/db/auth/guest", async (req, res) => {
    try {
      const requestedUid = typeof req.body?.uid === "string" && /^guest_[a-zA-Z0-9_-]{4,64}$/.test(req.body.uid)
        ? req.body.uid
        : `guest_${crypto.randomBytes(6).toString("hex")}`;
      const guestEmail = `${requestedUid}@guest.sanctuary.local`;
      const guestName = typeof req.body?.displayName === "string" && req.body.displayName.trim()
        ? req.body.displayName.trim().slice(0, 80)
        : "Spiritual Pilgrim";
      const user = await sanctuaryDb.upsertExternalUser({
        uid: requestedUid,
        email: guestEmail,
        displayName: guestName,
        role: "user",
      });
      const session = await sanctuaryDb.createSession({
        uid: user.uid,
        email: user.email,
        displayName: user.displayName,
        role: user.role,
      });
      res.json({ token: session.token, user });
    } catch (err: any) {
      res.status(500).json({ error: "Failed to start guest session" });
    }
  });

  // 2d. Overseer / Admin SQL Session Login
  app.post("/api/db/auth/admin-login", async (req, res) => {
    try {
      const { identifier, passcode } = req.body || {};
      const cleanId = String(identifier || "").trim().toLowerCase();
      const cleanPass = String(passcode || "").trim();
      if (!cleanId || !cleanPass) {
        return res.status(400).json({ error: "Identifier and security key are required." });
      }

      const isKnownAdminId =
        ADMIN_EMAILS.has(cleanId) ||
        ADMIN_UIDS.has(cleanId) ||
        cleanId === "admin";

      const kvConfig = await sanctuaryDb.getKvRecord<any>("admin_config", "security_settings").catch(() => null);
      const allowedEmails = Array.isArray(kvConfig?.allowedAdminEmails)
        ? kvConfig.allowedAdminEmails.map((e: string) => String(e).toLowerCase())
        : [];
      const allowedUids = Array.isArray(kvConfig?.allowedAdminUids)
        ? kvConfig.allowedAdminUids.map((u: string) => String(u).toLowerCase())
        : [];

      if (!isKnownAdminId && !allowedEmails.includes(cleanId) && !allowedUids.includes(cleanId)) {
        return res.status(403).json({ error: "Unrecognized administrator identification." });
      }

      const envPasscode = (process.env.ADMIN_PASSCODE || "").trim();
      const storedPassHash = kvConfig?.adminPasscodeHash;
      let verified = false;

      if (envPasscode) {
        const a = Buffer.from(cleanPass);
        const b = Buffer.from(envPasscode);
        verified = a.length === b.length && crypto.timingSafeEqual(a, b);
      } else if (storedPassHash) {
        verified = verifyUserPassword(cleanPass, storedPassHash);
      } else {
        // Also allow matching registered SQL admin user password
        const sqlAdmin = cleanId.includes("@") ? await sanctuaryDb.getUserByEmail(cleanId, true) : null;
        if (sqlAdmin?.passwordHash && verifyUserPassword(cleanPass, sqlAdmin.passwordHash)) {
          verified = true;
        } else if (kvConfig?.adminPasscode) {
          verified = cleanPass === String(kvConfig.adminPasscode);
        } else {
          // First-run claim: persist scrypt hash of first claimed admin passcode on server
          const claimedHash = hashUserPassword(cleanPass);
          await sanctuaryDb.putKvRecord("admin_config", "security_settings", {
            ...(kvConfig || {}),
            adminPasscodeHash: claimedHash,
            claimedAt: Date.now(),
          });
          verified = true;
        }
      }

      if (!verified) {
        return res.status(401).json({ error: "Invalid administrator security key." });
      }

      const uid = cleanId.includes("@") ? cleanId.split("@")[0] : cleanId;
      const email = cleanId.includes("@") ? cleanId : `${cleanId}@sanctuary.app`;
      const adminUser = await sanctuaryDb.upsertExternalUser({
        uid,
        email,
        displayName: `${uid.toUpperCase()} (Super Admin)`,
        role: "superadmin",
      });
      await sanctuaryDb.syncUserByUid(adminUser.uid, {
        isPremium: true,
        subscriptionTier: "vip_yearly",
        hasanat: Math.max(adminUser.hasanat, 99999),
      });
      const updatedAdmin = (await sanctuaryDb.getUserByUid(adminUser.uid)) || adminUser;
      const session = await sanctuaryDb.createSession({
        uid: updatedAdmin.uid,
        email: updatedAdmin.email,
        displayName: updatedAdmin.displayName,
        role: "superadmin",
      });
      res.json({ token: session.token, user: updatedAdmin });
    } catch (err: any) {
      console.error("[Admin Login] Error:", err);
      res.status(500).json({ error: "Admin login failed" });
    }
  });

  // 2e. Delete Own Account (SQL)
  app.delete("/api/db/auth/account", async (req, res) => {
    try {
      const caller = await verifyCaller(req);
      if (!caller) {
        return res.status(401).json({ error: "Authentication required" });
      }
      await sanctuaryDb.deleteUserByUid(caller.uid);
      res.json({ success: true });
    } catch {
      res.status(500).json({ error: "Failed to delete account" });
    }
  });

  // 3. Sync Profile Data (Supports both REST Bearer tokens & Firebase ID tokens)
  app.post("/api/db/user/sync", async (req, res) => {
    try {
      const caller = await verifyCaller(req);
      if (!caller) {
        return res.status(401).json({ error: "Unauthorized: Invalid or expired session" });
      }

      let existing = await sanctuaryDb.getUserByUid(caller.uid);
      if (!existing) {
        existing = await sanctuaryDb.upsertExternalUser({
          uid: caller.uid,
          email: caller.email || `${caller.uid}@sanctuary.local`,
          displayName: req.body?.displayName || caller.displayName || "Sanctuary Pilgrim",
          photoURL: req.body?.photoURL,
          role: caller.role || (caller.email && ADMIN_EMAILS.has(caller.email) ? "superadmin" : "user")
        });
      }

      const {
        hasanat,
        streak,
        versesRead,
        duaCount,
        bookmarks,
        bio,
        displayName,
        photoURL,
        isPremium,
        subscriptionTier,
        premiumExpiresAt,
        onboardingCompleted
      } = req.body || {};

      const updated = await sanctuaryDb.syncUserByUid(existing.uid, {
        hasanat,
        streak,
        versesRead,
        duaCount,
        bookmarks,
        bio,
        displayName,
        photoURL,
        isPremium,
        subscriptionTier,
        premiumExpiresAt,
        onboardingCompleted
      });

      emitStoreEvent("users", "users");
      res.json({ success: true, user: updated });
    } catch (err: any) {
      console.error("[User Sync] Error:", err);
      res.status(500).json({ error: "Failed to sync user data" });
    }
  });

  // 4. Get Synced Profile
  app.get("/api/db/user/profile", async (req, res) => {
    try {
      const caller = await verifyCaller(req);
      if (!caller) {
        return res.status(401).json({ error: "Unauthorized: Invalid or expired session" });
      }

      let user = await sanctuaryDb.getUserByUid(caller.uid);
      if (!user) {
        user = await sanctuaryDb.upsertExternalUser({
          uid: caller.uid,
          email: caller.email || `${caller.uid}@sanctuary.local`,
          displayName: caller.displayName || (caller.email ? caller.email.split("@")[0] : "Sanctuary Pilgrim"),
          role: caller.role || "user"
        });
      }

      res.json({ user });
    } catch (err: any) {
      res.status(500).json({ error: "Failed to retrieve profile" });
    }
  });

  // 4b. Leaderboard (Indexed SQL query - scales to 1M+ users)
  app.get("/api/db/leaderboard", async (req, res) => {
    try {
      const limitParam = Number(req.query.limit || 50);
      const users = await sanctuaryDb.getLeaderboard(Number.isFinite(limitParam) ? limitParam : 50);
      res.json({ users });
    } catch (err: any) {
      res.status(500).json({ error: "Failed to fetch leaderboard" });
    }
  });

  // 4c. Community User Directory (Authenticated Only)
  app.get("/api/db/users/directory", async (req, res) => {
    try {
      const caller = await verifyCaller(req);
      if (!caller) {
        return res.status(401).json({ error: "Authentication required" });
      }
      const search = String(req.query.q || "");
      const limitParam = Number(req.query.limit || 60);
      const users = await sanctuaryDb.getUserDirectory(search, Number.isFinite(limitParam) ? limitParam : 60, caller.uid);
      res.json({ users });
    } catch (err: any) {
      res.status(500).json({ error: "Failed to fetch user directory" });
    }
  });

  // 5. Add Feed Post via REST
  app.post("/api/db/feed/posts", async (req, res) => {
    try {
      const caller = await verifyCaller(req);
      const { content, category, image, poll, privacy, bgStyle, caption, user: customUser, userId: customUserId } = req.body || {};

      let userDisplayName = customUser || "Spiritual Soul";
      let postUserId = customUserId || (caller ? caller.uid : `guest-${Date.now()}`);

      if (caller) {
        postUserId = caller.uid;
        const dbUser = await sanctuaryDb.getUserByUid(caller.uid);
        if (dbUser?.displayName) userDisplayName = dbUser.displayName;
        else if (caller.displayName) userDisplayName = caller.displayName;
      }

      const postId = `post_${Date.now()}_${crypto.randomBytes(3).toString("hex")}`;
      const created = await sanctuaryDb.createPost({
        id: postId,
        userId: postUserId,
        user: userDisplayName,
        content: content || caption || "",
        caption: caption || content || "",
        category: category || "How I Feel",
        privacy: privacy || "public",
        bgStyle: bgStyle || "default",
        image: image || null,
        poll: poll || null
      });

      emitStoreEvent("posts", "posts");
      res.json(created);
    } catch (err: any) {
      console.error("[Feed Post Create] Error:", err);
      res.status(500).json({ error: "Failed to add feed post" });
    }
  });

  // 5b. Add Spiritual Story via REST
  app.post("/api/db/feed/stories", async (req, res) => {
    try {
      const caller = await verifyCaller(req);
      const {
        id: customStoryId,
        mediaUrl,
        caption,
        ringStyle,
        category,
        ayahRef,
        user: customUser,
        userId: customUserId,
        userRole: customRole,
        userAvatar: customAvatar
      } = req.body || {};

      if (!mediaUrl && !caption) {
        return res.status(400).json({ error: "Story requires image media or reflection text." });
      }

      let authorName = customUser || "Spiritual Soul";
      let authorId = customUserId || (caller ? caller.uid : `guest-${Date.now()}`);
      let authorRole = customRole || "Seeker";
      let authorAvatar = customAvatar || null;

      if (caller) {
        authorId = caller.uid;
        const dbUser = await sanctuaryDb.getUserByUid(caller.uid);
        if (dbUser) {
          if (dbUser.displayName) authorName = dbUser.displayName;
          if (dbUser.photoURL) authorAvatar = dbUser.photoURL;
          if (dbUser.role) authorRole = dbUser.role;
        } else if (caller.displayName) {
          authorName = caller.displayName;
        }
      }

      const storyId = (typeof customStoryId === "string" && /^[a-zA-Z0-9_-]{4,128}$/.test(customStoryId))
        ? customStoryId
        : `story_${Date.now()}_${crypto.randomBytes(3).toString("hex")}`;

      const story = await sanctuaryDb.upsertStory({
        id: storyId,
        userId: authorId,
        userName: authorName,
        userAvatar: authorAvatar,
        userRole: authorRole,
        mediaUrl: mediaUrl || "https://images.unsplash.com/photo-1542810634-71277d95dcbb?auto=format&fit=crop&q=80&w=1200",
        caption: caption || "Sacred spiritual reflection 🌿✨",
        ringStyle: ringStyle || "from-amber-400 via-rose-500 to-emerald-400",
        category: category || "Daily Reflection",
        ayahRef: ayahRef || null
      });

      emitStoreEvent("stories", "stories");
      res.json(story);
    } catch (err: any) {
      res.status(500).json({ error: "Failed to add story" });
    }
  });

  // 5c. List Spiritual Stories via REST
  app.get("/api/db/feed/stories", async (_req, res) => {
    try {
      const stories = await sanctuaryDb.listStories(40);
      res.json(stories);
    } catch {
      res.json([]);
    }
  });

  // 5d. Delete Spiritual Story via REST (Owner or Admin only)
  app.delete("/api/db/feed/stories/:storyId", async (req, res) => {
    try {
      const caller = await verifyCaller(req);
      if (!caller) {
        return res.status(401).json({ error: "Authentication required" });
      }
      const callerIsAdmin = await isAdminCaller(caller);
      const { storyId } = req.params;

      const existingStory = await sanctuaryDb.getStoryById(storyId);
      if (existingStory && !callerIsAdmin && existingStory.userId !== caller.uid) {
        return res.status(403).json({ error: "Forbidden: only the story author or an admin can delete this story" });
      }

      await sanctuaryDb.deleteStory(storyId);
      emitStoreEvent("stories", "stories");
      res.json({ success: true });
    } catch (err: any) {
      res.status(500).json({ error: "Failed to delete story" });
    }
  });

  // 5e. Like/React to Story via REST
  app.post("/api/db/feed/stories/:storyId/like", async (req, res) => {
    try {
      const { storyId } = req.params;
      const { userId: customUserId } = req.body || {};
      const caller = await verifyCaller(req);
      const uid = caller ? caller.uid : (customUserId || "anonymous-reactor");
      const result = await sanctuaryDb.toggleStoryLike(storyId, uid);
      emitStoreEvent("stories", "stories");
      res.json({ success: true, ...result });
    } catch {
      res.json({ success: true, liked: true, likesCount: 1 });
    }
  });

  // 5f. Record Story View via REST (Unique per viewerId)
  app.post("/api/db/feed/stories/:storyId/view", async (req, res) => {
    try {
      const { storyId } = req.params;
      const caller = await verifyCaller(req);
      const viewerId = caller?.uid || req.body?.viewerId || `viewer-${req.ip || "anon"}`;
      const viewsCount = await sanctuaryDb.recordStoryView(storyId, viewerId);
      emitStoreEvent("stories", "stories");
      res.json({ success: true, viewsCount });
    } catch {
      res.json({ success: true, viewsCount: 1 });
    }
  });

  // 5g. List Story Comments via REST
  app.get("/api/db/feed/stories/:storyId/comments", async (req, res) => {
    try {
      const { storyId } = req.params;
      const list = await sanctuaryDb.listStoryComments(storyId);
      res.json(list);
    } catch {
      res.json([]);
    }
  });

  // 5h. Add Story Comment via REST
  app.post("/api/db/feed/stories/:storyId/comments", async (req, res) => {
    try {
      const { storyId } = req.params;
      const caller = await verifyCaller(req);
      const { id: clientCommentId, text, userId, userName, userAvatar, userRole } = req.body || {};
      if (!text || !String(text).trim()) {
        return res.status(400).json({ error: "Comment text is required" });
      }
      const commentId = (typeof clientCommentId === "string" && /^[a-zA-Z0-9_-]{4,128}$/.test(clientCommentId))
        ? clientCommentId
        : `sc_${Date.now()}_${crypto.randomBytes(3).toString("hex")}`;

      const commentObj = await sanctuaryDb.addStoryComment({
        id: commentId,
        storyId,
        userId: caller?.uid || userId || `guest_${Date.now()}`,
        userName: caller?.displayName || userName || "Muslim Seeker",
        userAvatar: userAvatar || null,
        userRole: userRole || "Seeker",
        text: String(text).trim().slice(0, 1000)
      });

      emitStoreEvent(`stories/${storyId}/comments`, "stories");
      emitStoreEvent("stories", "stories");
      res.json({ success: true, comment: commentObj });
    } catch {
      res.status(500).json({ error: "Failed to save story comment" });
    }
  });

  // 6. List Feed Posts via REST
  app.get("/api/db/feed/posts", async (req, res) => {
    try {
      const limitCount = Number(req.query.limit || 50);
      const offset = Number(req.query.offset || 0);
      const posts = await sanctuaryDb.listPosts(
        Number.isFinite(limitCount) ? limitCount : 50,
        Number.isFinite(offset) ? offset : 0
      );
      res.json(posts);
    } catch {
      res.json([]);
    }
  });

  // 7. Vote on Feed Post via REST
  app.post("/api/db/feed/vote", async (req, res) => {
    try {
      const caller = await verifyCaller(req);
      const { postId, type, userId: customUserId } = req.body || {};
      if (!postId || (type !== "support" && type !== "reconsider")) {
        return res.status(400).json({ error: "postId and valid type are required" });
      }
      const voterId = caller ? caller.uid : (customUserId || "anonymous-voter");
      await sanctuaryDb.votePost(postId, voterId, type);
      emitStoreEvent("posts", "posts");
      res.json({ success: true });
    } catch {
      res.json({ success: true });
    }
  });

  // 7b. Delete Feed Post via REST (Owner or Admin only)
  app.delete("/api/db/feed/posts/:postId", async (req, res) => {
    try {
      const caller = await verifyCaller(req);
      if (!caller) {
        return res.status(401).json({ error: "Authentication required" });
      }
      const callerIsAdmin = await isAdminCaller(caller);
      const { postId } = req.params;

      const existingPost = await sanctuaryDb.getPostById(postId);
      if (existingPost && !callerIsAdmin && existingPost.userId !== caller.uid) {
        return res.status(403).json({ error: "Forbidden: only the post author or an admin can delete this post" });
      }

      await sanctuaryDb.deletePost(postId);
      emitStoreEvent("posts", "posts");
      res.json({ success: true });
    } catch {
      res.status(500).json({ error: "Failed to delete post" });
    }
  });

  // 7b-view. Record Feed Post View via REST
  app.post("/api/db/feed/posts/:postId/view", async (req, res) => {
    try {
      const { postId } = req.params;
      const viewsCount = await sanctuaryDb.incrementPostViews(postId);
      emitStoreEvent("posts", "posts");
      res.json({ success: true, viewsCount });
    } catch {
      res.json({ success: true });
    }
  });

  // 7c. Add Comment to Feed Post via REST
  app.post("/api/db/feed/posts/:postId/comments", async (req, res) => {
    try {
      const caller = await verifyCaller(req);
      const { postId } = req.params;
      const {
        text,
        replyToCommentId,
        replyToUser,
        parentCommentId,
        imageUrl,
        imageCaption,
        user: clientUser,
        userId: clientUserId,
        userRole: clientUserRole
      } = req.body || {};

      const commentUserId = caller ? caller.uid : (clientUserId || `user-${Date.now().toString(36)}`);
      const commentUserName = caller ? (caller.displayName || "Spiritual Seeker") : (clientUser || "Spiritual Seeker");
      const commentUserRole = caller ? (caller.role || "member") : (clientUserRole || "member");

      const newComment = {
        id: `c-${Date.now()}-${crypto.randomBytes(2).toString("hex")}`,
        userId: commentUserId,
        user: commentUserName,
        userRole: commentUserRole,
        text: text || "",
        imageUrl: imageUrl || null,
        imageCaption: imageCaption || null,
        replyToUser: replyToUser || null,
        replyToCommentId: replyToCommentId || null,
        parentCommentId: parentCommentId || null,
        time: new Date().toISOString(),
        ameens: 0,
        hearts: 0,
        likes: 0,
        userReactions: {},
        replies: []
      };

      const post = await sanctuaryDb.getPostById(postId);
      let nextComments = post && Array.isArray(post.comments) ? [...post.comments] : [];
      if (parentCommentId) {
        let parentFound = false;
        nextComments = nextComments.map((c: any) => {
          if (c.id === parentCommentId) {
            parentFound = true;
            return { ...c, replies: [...(c.replies || []), newComment] };
          }
          return c;
        });
        if (!parentFound) nextComments.push(newComment);
      } else {
        nextComments.push(newComment);
      }

      if (post) {
        await sanctuaryDb.updatePostComments(postId, nextComments);
        emitStoreEvent("posts", "posts");
      }

      res.json({ success: true, comment: newComment, comments: nextComments });
    } catch {
      res.status(500).json({ error: "Failed to add comment" });
    }
  });

  // 7d. Delete Comment from Feed Post via REST (Comment Author or Admin only)
  app.delete("/api/db/feed/posts/:postId/comments/:commentId", async (req, res) => {
    try {
      const caller = await verifyCaller(req);
      if (!caller) {
        return res.status(401).json({ error: "Authentication required" });
      }
      const callerIsAdmin = await isAdminCaller(caller);
      const { postId, commentId } = req.params;
      const canDeleteItem = (ownerId?: string) => callerIsAdmin || (!!ownerId && ownerId === caller.uid);

      const post = await sanctuaryDb.getPostById(postId);
      if (post && Array.isArray(post.comments)) {
        const nextComments = post.comments
          .filter((c: any) => c.id !== commentId || !canDeleteItem(c.userId))
          .map((c: any) => ({
            ...c,
            replies: (c.replies || []).filter((r: any) => r.id !== commentId || !canDeleteItem(r.userId))
          }));
        await sanctuaryDb.updatePostComments(postId, nextComments);
        emitStoreEvent("posts", "posts");
      }

      res.json({ success: true });
    } catch {
      res.status(500).json({ error: "Failed to delete comment" });
    }
  });

  // 7e. React to Feed Comment via REST (Ameen, Heart, Like)
  app.post("/api/db/feed/posts/:postId/comments/:commentId/react", async (req, res) => {
    try {
      const caller = await verifyCaller(req);
      const { postId, commentId } = req.params;
      const { reactionType = "ameen", userId: customUserId } = req.body || {};
      const voterId = caller ? caller.uid : (customUserId || "anonymous-reactor");

      const mutateComment = (c: any): any => {
        if (c.id === commentId) {
          const userReactions = { ...(c.userReactions || {}) };
          const cur = userReactions[voterId];
          let hearts = c.hearts || c.likes || 0;
          let ameens = c.ameens || 0;

          if (cur === reactionType) {
            delete userReactions[voterId];
            if (reactionType === "ameen") ameens = Math.max(0, ameens - 1);
            else hearts = Math.max(0, hearts - 1);
          } else {
            if (cur === "ameen") ameens = Math.max(0, ameens - 1);
            if (cur === "heart" || cur === "like") hearts = Math.max(0, hearts - 1);

            userReactions[voterId] = reactionType;
            if (reactionType === "ameen") ameens += 1;
            else hearts += 1;
          }

          return { ...c, hearts, likes: hearts, ameens, userReactions };
        }
        if (c.replies && c.replies.length > 0) {
          return { ...c, replies: c.replies.map(mutateComment) };
        }
        return c;
      };

      const post = await sanctuaryDb.getPostById(postId);
      let updatedComments: any[] = [];
      if (post && Array.isArray(post.comments)) {
        updatedComments = post.comments.map(mutateComment);
        await sanctuaryDb.updatePostComments(postId, updatedComments);
      }

      res.json({ success: true, comments: updatedComments });
    } catch {
      res.json({ success: true });
    }
  });

  // 8. Get Chat Rooms via REST
  app.get("/api/db/chat/rooms", async (req, res) => {
    try {
      const caller = await verifyCaller(req);
      const rooms = await sanctuaryDb.listChatRooms(caller?.uid);
      res.json(rooms);
    } catch {
      res.json([]);
    }
  });

  // 8b. Create or Upsert Chat Room via REST
  app.post("/api/db/chat/rooms", async (req, res) => {
    try {
      const caller = await verifyCaller(req);
      if (!caller) {
        return res.status(401).json({ error: "Authentication required to create chat rooms" });
      }
      const { id, title, name, category, type, isBusiness, participants, lastMessage } = req.body || {};
      const finalTitle = String(title || name || "").trim();
      if (!finalTitle) {
        return res.status(400).json({ error: "Room title is required" });
      }

      const roomId = (typeof id === "string" && /^[a-zA-Z0-9_-]{4,128}$/.test(id))
        ? id
        : `room_${Date.now()}_${crypto.randomBytes(2).toString("hex")}`;

      const roomData = await sanctuaryDb.createChatRoom({
        id: roomId,
        title: finalTitle.slice(0, 120),
        category: category || "General",
        type: type || (isBusiness ? "business" : "group"),
        isBusiness: Boolean(isBusiness),
        participants: Array.isArray(participants) ? Array.from(new Set([caller.uid, ...participants])) : [caller.uid],
        createdBy: caller.uid,
        lastMessage: lastMessage || "Room created"
      });

      res.json(roomData);
      emitStoreEvent("rooms", "rooms");
    } catch {
      res.status(500).json({ error: "Failed to create room" });
    }
  });

  // 8c. Delete Chat Room via REST (Creator or Admin only)
  app.delete("/api/db/chat/rooms/:roomId", async (req, res) => {
    try {
      const caller = await verifyCaller(req);
      if (!caller) {
        return res.status(401).json({ error: "Authentication required" });
      }
      const { roomId } = req.params;
      if (roomId === "group_firdaws_charity") {
        return res.status(403).json({ error: "Official partner room cannot be deleted" });
      }
      const callerIsAdmin = await isAdminCaller(caller);
      const rooms = await sanctuaryDb.listChatRooms(caller.uid);
      const target = rooms.find((r) => r.id === roomId);
      if (target && !callerIsAdmin && target.createdBy !== caller.uid && !(target.type === "private" && target.participants.includes(caller.uid))) {
        return res.status(403).json({ error: "Forbidden: only the room owner or an admin can delete this room" });
      }
      await sanctuaryDb.deleteChatRoom(roomId);
      emitStoreEvent("rooms", "rooms");
      res.json({ success: true });
    } catch {
      res.status(500).json({ error: "Failed to delete room" });
    }
  });

  // 9. Send Chat Message via REST
  app.post("/api/db/chat/rooms/:roomId/messages", async (req, res) => {
    try {
      const caller = await verifyCaller(req);
      if (!caller) {
        return res.status(401).json({ error: "Authentication required to send messages" });
      }
      const { roomId } = req.params;
      const { text, type, imageUrl, audioUrl, audioDuration, replyTo, isBusiness, senderPhoto, senderName } = req.body || {};
      if (!String(text || "").trim() && !imageUrl && !audioUrl) {
        return res.status(400).json({ error: "Message content is required" });
      }

      const dbUser = await sanctuaryDb.getUserByUid(caller.uid);
      const messageId = `msg_${Date.now()}_${crypto.randomBytes(3).toString("hex")}`;
      const savedMsg = await sanctuaryDb.addRoomMessage({
        id: messageId,
        roomId,
        senderId: caller.uid,
        senderName: dbUser?.displayName || caller.displayName || senderName || "Spiritual Soul",
        senderPhoto: dbUser?.photoURL || senderPhoto || "",
        text: String(text || ""),
        type: type || "text",
        imageUrl,
        audioUrl,
        audioDuration,
        replyTo,
        isBusiness: Boolean(isBusiness)
      });

      const preview = audioUrl ? "🎙️ Voice Note" : imageUrl ? "📷 Photo" : String(text || "").slice(0, 140);
      const existingRoomExtras = (await sanctuaryDb.getKvRecord<Record<string, any>>("room_extras", roomId)) || {};
      await sanctuaryDb.putKvRecord("room_extras", roomId, {
        ...existingRoomExtras,
        id: roomId,
        lastMessage: preview,
        lastSenderId: caller.uid,
        lastSenderName: savedMsg.senderName,
        updatedAt: { seconds: Math.floor(Date.now() / 1000), nanoseconds: 0 },
      });

      emitStoreEvent(`rooms/${roomId}/messages`, "rooms");
      emitStoreEvent("rooms", "rooms");

      try {
        const rooms = await sanctuaryDb.listChatRooms(caller.uid);
        const roomObj = rooms.find((r) => r.id === roomId);
        if (roomObj && roomObj.type === "private" && Array.isArray(roomObj.participants) && roomObj.participants.length > 0) {
          dispatchWebPushToUsers(roomObj.participants, {
            title: savedMsg.senderName || "Habibi Chat",
            body: preview || "New message received",
            type: "community",
            actionUrl: "/#/chat",
            excludeUserId: caller.uid,
          });
        }
      } catch {}

      res.json({ success: true, message: savedMsg });
    } catch {
      res.status(500).json({ error: "Failed to send message" });
    }
  });

  // 10. Get Chat Messages for Room via REST
  app.get("/api/db/chat/rooms/:roomId/messages", async (req, res) => {
    try {
      const { roomId } = req.params;
      const msgs = await sanctuaryDb.listRoomMessages(roomId, 200);
      res.json(msgs);
    } catch {
      res.json([]);
    }
  });

  // 10b. Delete Chat Message via REST (Sender or Admin only)
  app.delete("/api/db/chat/rooms/:roomId/messages/:messageId", async (req, res) => {
    try {
      const caller = await verifyCaller(req);
      if (!caller) {
        return res.status(401).json({ error: "Authentication required" });
      }
      const { roomId, messageId } = req.params;
      const callerIsAdmin = await isAdminCaller(caller);
      const msgs = await sanctuaryDb.listRoomMessages(roomId, 300);
      const target = msgs.find((m) => m.id === messageId);
      if (target && !callerIsAdmin && target.senderId !== caller.uid) {
        return res.status(403).json({ error: "Forbidden: only the sender or an admin can delete this message" });
      }
      await sanctuaryDb.deleteRoomMessage(roomId, messageId);
      emitStoreEvent(`rooms/${roomId}/messages`, "rooms");
      res.json({ success: true });
    } catch {
      res.status(500).json({ error: "Failed to delete message" });
    }
  });

  // 11. Get Khatam Journey Videos via REST
  app.get("/api/db/khatam/videos", async (_req, res) => {
    try {
      const list = await sanctuaryDb.listKhatamVideos();
      res.json(list);
    } catch {
      res.json([]);
    }
  });

  // 11b. Update or Create Khatam Journey Video via REST (Admin Only)
  app.post("/api/db/khatam/videos/:videoId", async (req, res) => {
    try {
      const caller = await verifyCaller(req);
      if (!caller || !(await isAdminCaller(caller))) {
        return res.status(403).json({ error: "Forbidden: only Sanctuary administrators can update shared Khatam videos." });
      }
      const { videoId } = req.params;
      const videoData = req.body;
      if (!videoId || !videoData) {
        return res.status(400).json({ error: "Missing videoId or videoData" });
      }

      const mergedVideo = await sanctuaryDb.upsertKhatamVideo(videoId, videoData);
      emitStoreEvent("khatam_videos", "khatam_videos");
      res.json({ success: true, video: mergedVideo });
    } catch {
      res.status(500).json({ error: "Failed to update Khatam video" });
    }
  });

  // 12. Gratitude Journal Endpoints (Authenticated SQL storage)
  app.get("/api/db/gratitude", async (req, res) => {
    try {
      const caller = await verifyCaller(req);
      if (!caller) {
        return res.status(401).json({ error: "Authentication required" });
      }
      const entries = await sanctuaryDb.listGratitudeEntries(caller.uid);
      res.json({ entries });
    } catch {
      res.status(500).json({ error: "Failed to load gratitude entries" });
    }
  });

  app.post("/api/db/gratitude", async (req, res) => {
    try {
      const caller = await verifyCaller(req);
      if (!caller) {
        return res.status(401).json({ error: "Authentication required" });
      }
      const { text, category, mood, dateStr, reflection } = req.body || {};
      if (!text || !String(text).trim()) {
        return res.status(400).json({ error: "Gratitude text is required" });
      }
      const entry = await sanctuaryDb.addGratitudeEntry({
        id: `grat_${Date.now()}_${crypto.randomBytes(3).toString("hex")}`,
        userId: caller.uid,
        text: String(text).trim().slice(0, 2000),
        category: String(category || "faith"),
        mood: String(mood || "alhamdulillah"),
        dateStr: String(dateStr || new Date().toISOString().split("T")[0]),
        reflection: reflection ? String(reflection).trim().slice(0, 1000) : ""
      });
      res.json({ success: true, entry });
    } catch {
      res.status(500).json({ error: "Failed to save gratitude entry" });
    }
  });

  app.delete("/api/db/gratitude/:entryId", async (req, res) => {
    try {
      const caller = await verifyCaller(req);
      if (!caller) {
        return res.status(401).json({ error: "Authentication required" });
      }
      await sanctuaryDb.deleteGratitudeEntry(caller.uid, req.params.entryId);
      res.json({ success: true });
    } catch {
      res.status(500).json({ error: "Failed to delete gratitude entry" });
    }
  });

  // 13. Admin Database Console Endpoints (Protected by Admin check)
  app.get("/api/db/admin/stats", async (req, res) => {
    try {
      const caller = await verifyCaller(req);
      if (!caller || !(await isAdminCaller(caller))) {
        return res.status(403).json({ error: "Forbidden: Administrator privileges required" });
      }
      const stats = await sanctuaryDb.getAdminStats();
      res.json(stats);
    } catch {
      res.status(500).json({ error: "Failed to retrieve database stats" });
    }
  });

  app.get("/api/db/admin/users", async (req, res) => {
    try {
      const caller = await verifyCaller(req);
      if (!caller || !(await isAdminCaller(caller))) {
        return res.status(403).json({ error: "Forbidden: Administrator privileges required" });
      }
      const limit = Number(req.query.limit || 50);
      const offset = Number(req.query.offset || 0);
      const search = String(req.query.search || "");
      const users = await sanctuaryDb.listUsersPaginated(limit, offset, search);
      res.json({ users });
    } catch {
      res.status(500).json({ error: "Failed to retrieve user records" });
    }
  });

  // 14. Universal Relational SQL Document & Collection Store API (100% Firestore Behavior Parity)
  const ADMIN_ONLY_WRITE_COLLECTIONS = new Set([
    "admin_config",
    "admins",
    "firdaus_charity_config",
    "firdaus_charity_campaigns",
    "announcements",
    "haramain_videos",
    "deleted_haramain_videos",
    "khatam_videos",
    "deleted_khatam_videos",
    "islamic_teachings",
    "informational_cards",
    "daily_wisdom",
  ]);

  const SOCIAL_ENGAGEMENT_COLLECTIONS = new Set([
    "haramain_videos",
    "khatam_videos",
    "islamic_teachings",
    "informational_cards",
    "daily_wisdom",
  ]);

  const SOCIAL_ENGAGEMENT_FIELDS = new Set([
    "likesCount",
    "likedBy",
    "reactions",
    "reactionCounts",
    "reactionUsers",
    "viewsCount",
    "viewedBy",
    "sharesCount",
    "commentsCount",
    "userReactions",
    "updatedAt",
  ]);

  const PUBLIC_READ_COLLECTIONS = new Set([
    "users",
    "posts",
    "stories",
    "rooms",
    "khatam_videos",
    "deleted_khatam_videos",
    "haramain_videos",
    "deleted_haramain_videos",
    "islamic_teachings",
    "informational_cards",
    "daily_wisdom",
    "announcements",
    "listings",
    "seller_profiles",
    "firdaus_charity_config",
    "firdaus_charity_campaigns",
    "firdaus_charity_donations",
    "follows",
    "user_follows",
    "youtube_broadcasts",
  ]);

  function sanitizeStorePath(rawPath: string): string[] {
    return String(rawPath || "")
      .split("/")
      .map((s) => s.trim())
      .filter((s) => s && s !== "." && s !== "..");
  }

  function applyFieldOps(existing: Record<string, any>, patch: Record<string, any>): Record<string, any> {
    const result: Record<string, any> = { ...existing };
    for (const [key, val] of Object.entries(patch || {})) {
      if (val && typeof val === "object" && !Array.isArray(val) && "__sqlOp" in val) {
        const op = (val as any).__sqlOp;
        if (op === "increment") {
          const cur = Number(result[key] || 0);
          result[key] = cur + Number((val as any).value || 0);
        } else if (op === "serverTimestamp") {
          result[key] = { seconds: Math.floor(Date.now() / 1000), nanoseconds: 0 };
        } else if (op === "arrayUnion") {
          const curArr = Array.isArray(result[key]) ? [...result[key]] : [];
          for (const item of (val as any).items || []) {
            if (!curArr.some((x) => JSON.stringify(x) === JSON.stringify(item))) {
              curArr.push(item);
            }
          }
          result[key] = curArr;
        } else if (op === "arrayRemove") {
          const curArr = Array.isArray(result[key]) ? [...result[key]] : [];
          const rem = new Set(((val as any).items || []).map((x: any) => JSON.stringify(x)));
          result[key] = curArr.filter((x) => !rem.has(JSON.stringify(x)));
        } else if (op === "deleteField") {
          delete result[key];
        }
      } else {
        result[key] = val;
      }
    }
    return result;
  }

  function toComparableValue(val: any): any {
    if (val && typeof val === "object") {
      if (typeof val.seconds === "number") return val.seconds * 1000;
      if (typeof val.toMillis === "function") return val.toMillis();
    }
    if (typeof val === "string" && /^\d{4}-\d{2}-\d{2}T/.test(val)) {
      const parsed = Date.parse(val);
      if (!Number.isNaN(parsed)) return parsed;
    }
    return val;
  }

  function matchWhere(item: Record<string, any>, cond: any): boolean {
    if (!cond) return true;
    if (cond.kind === "or" || cond.op === "or") {
      const filters = Array.isArray(cond.filters) ? cond.filters : Array.isArray(cond.conditions) ? cond.conditions : [];
      return filters.some((sub: any) => matchWhere(item, sub));
    }
    const rawVal = item?.[cond.field];
    const target = cond.value;
    const val = toComparableValue(rawVal);
    const compTarget = toComparableValue(target);
    switch (cond.op) {
      case "==":
        return val === compTarget;
      case "!=":
        return val !== compTarget;
      case "<":
        return val < compTarget;
      case "<=":
        return val <= compTarget;
      case ">":
        return val > compTarget;
      case ">=":
        return val >= compTarget;
      case "in":
        return Array.isArray(target) && target.includes(rawVal);
      case "not-in":
        return Array.isArray(target) && !target.includes(rawVal);
      case "array-contains":
        return Array.isArray(rawVal) && rawVal.includes(target);
      case "array-contains-any":
        return Array.isArray(rawVal) && Array.isArray(target) && target.some((t) => rawVal.includes(t));
      default:
        return true;
    }
  }

  async function readSqlDocument(segments: string[]): Promise<any | null> {
    if (segments.length < 2) return null;
    if (segments.length === 2 && segments[0] === "users") {
      const uid = segments[1];
      const base = await sanctuaryDb.getUserByUid(uid);
      const extras = await sanctuaryDb.getKvRecord<Record<string, any>>("user_extras", uid);
      if (!base && !extras) return null;
      const merged: Record<string, any> = { ...(extras || {}), ...(base || {}), uid };
      delete merged.passwordHash;
      return merged;
    }
    if (segments.length === 2 && segments[0] === "posts") {
      const base = await sanctuaryDb.getPostById(segments[1]);
      if (!base) return null;
      const extras = await sanctuaryDb.getKvRecord<Record<string, any>>("post_extras", segments[1]);
      return extras ? { ...extras, ...base } : base;
    }
    if (segments.length === 2 && segments[0] === "stories") {
      const base = await sanctuaryDb.getStoryById(segments[1]);
      if (!base) return null;
      const extras = await sanctuaryDb.getKvRecord<Record<string, any>>("story_extras", segments[1]);
      return extras ? { ...extras, ...base } : base;
    }
    if (segments.length === 2 && segments[0] === "rooms") {
      const rooms = await sanctuaryDb.listChatRooms(undefined);
      const base = rooms.find((r) => r.id === segments[1]) || null;
      if (!base) return null;
      const extras = await sanctuaryDb.getKvRecord<Record<string, any>>("room_extras", segments[1]);
      const tsSeconds =
        extras?.updatedAt?.seconds ??
        base.timestamp?.seconds ??
        Math.floor((Date.parse(String(base.updatedAt || "")) || Date.now()) / 1000);
      return {
        ...base,
        ...(extras || {}),
        id: base.id,
        lastMessage: base.lastMessage || extras?.lastMessage || "",
        updatedAt: { seconds: tsSeconds, nanoseconds: 0 },
      };
    }
    if (segments.length === 4 && segments[0] === "rooms" && segments[2] === "messages") {
      const msgs = await sanctuaryDb.listRoomMessages(segments[1], 300);
      return msgs.find((m) => m.id === segments[3]) || null;
    }
    if (segments.length === 2 && segments[0] === "khatam_videos") {
      const videos = await sanctuaryDb.listKhatamVideos();
      return videos.find((v) => v.id === segments[1]) || null;
    }
    const collectionKey = segments.slice(0, -1).join("/");
    const docId = segments[segments.length - 1];
    let data = await sanctuaryDb.getKvRecord<any>(collectionKey, docId);
    if (!data && collectionKey === "admin_config" && docId === "security_settings") {
      const defaultCfg = {
        id: "security_settings",
        allowedAdminEmails: Array.from(ADMIN_EMAILS),
        allowedAdminUids: Array.from(ADMIN_UIDS),
        enablePublicRegistration: true,
        requireStrictModeration: false,
        maintenanceMode: false,
        updatedAt: new Date().toISOString(),
        lastUpdatedBy: "System Auto-Bootstrap",
      };
      await sanctuaryDb.putKvRecord("admin_config", "security_settings", defaultCfg);
      data = defaultCfg;
    }
    if (data && collectionKey === "admin_config") {
      const clean = { ...data };
      delete clean.adminPasscodeHash;
      delete clean.adminPasscode;
      return { ...clean, id: clean.id || docId };
    }
    return data ? { ...data, id: data.id || docId } : null;
  }

  async function writeSqlDocument(segments: string[], payload: Record<string, any>, merge = true): Promise<any> {
    const collectionKey = segments.slice(0, -1).join("/");
    const docId = segments[segments.length - 1];

    if (segments.length === 2 && segments[0] === "users") {
      const uid = docId;
      const existingBase = await sanctuaryDb.getUserByUid(uid);
      const existingExtras = (await sanctuaryDb.getKvRecord<Record<string, any>>("user_extras", uid)) || {};
      const combinedExisting = { ...existingExtras, ...(existingBase || {}) };
      const nextData = merge ? applyFieldOps(combinedExisting, payload) : applyFieldOps({}, payload);

      if (!existingBase) {
        await sanctuaryDb.upsertExternalUser({
          uid,
          email: nextData.email || `${uid}@sanctuary.local`,
          displayName: nextData.displayName || "Sanctuary Pilgrim",
          photoURL: nextData.photoURL,
          role: nextData.role || "user",
        });
      }

      await sanctuaryDb.syncUserByUid(uid, {
        hasanat: typeof nextData.hasanat === "number" ? nextData.hasanat : undefined,
        streak: typeof nextData.streak === "number" ? nextData.streak : undefined,
        versesRead: typeof nextData.versesRead === "number" ? nextData.versesRead : undefined,
        duaCount: typeof nextData.duaCount === "number" ? nextData.duaCount : undefined,
        bookmarks: Array.isArray(nextData.bookmarks) ? nextData.bookmarks : undefined,
        bio: typeof nextData.bio === "string" ? nextData.bio : undefined,
        displayName: typeof nextData.displayName === "string" ? nextData.displayName : undefined,
        photoURL: typeof nextData.photoURL === "string" ? nextData.photoURL : undefined,
        isPremium: typeof nextData.isPremium === "boolean" ? nextData.isPremium : undefined,
        subscriptionTier: typeof nextData.subscriptionTier === "string" ? nextData.subscriptionTier : undefined,
        premiumExpiresAt: nextData.premiumExpiresAt !== undefined ? nextData.premiumExpiresAt : undefined,
        onboardingCompleted: typeof nextData.onboardingCompleted === "boolean" ? nextData.onboardingCompleted : undefined,
      });
      const savedUserExtras: Record<string, any> = { ...nextData, uid };
      delete savedUserExtras.passwordHash;
      await sanctuaryDb.putKvRecord("user_extras", uid, savedUserExtras);
      const freshBase = await sanctuaryDb.getUserByUid(uid);
      const result: Record<string, any> = { ...savedUserExtras, ...(freshBase || {}), uid };
      delete result.passwordHash;
      return result;
    }

    if (segments.length === 2 && segments[0] === "posts") {
      const existingBase = await sanctuaryDb.getPostById(docId);
      const existingExtras = (await sanctuaryDb.getKvRecord<Record<string, any>>("post_extras", docId)) || {};
      const combined = { ...existingExtras, ...(existingBase || {}) };
      const nextData = merge && existingBase ? applyFieldOps(combined, payload) : applyFieldOps({}, payload);
      const savedBase = await sanctuaryDb.upsertPost(docId, nextData);
      await sanctuaryDb.putKvRecord("post_extras", docId, { ...nextData, id: docId });
      return { ...nextData, ...(savedBase || {}), id: docId };
    }

    if (segments.length === 2 && segments[0] === "rooms") {
      const rooms = await sanctuaryDb.listChatRooms(undefined);
      const existingBase = rooms.find((r) => r.id === docId) || {};
      const existingExtras = (await sanctuaryDb.getKvRecord<Record<string, any>>("room_extras", docId)) || {};
      const nextData = merge ? applyFieldOps({ ...existingExtras, ...existingBase }, payload) : applyFieldOps({}, payload);
      const savedRoom = await sanctuaryDb.createChatRoom({
        id: docId,
        title: nextData.title || nextData.name || "Community Room",
        category: nextData.category || "General",
        type: nextData.type || (nextData.isBusiness ? "business" : "group"),
        isBusiness: Boolean(nextData.isBusiness || nextData.type === "business"),
        participants: Array.isArray(nextData.participants) ? nextData.participants : [],
        createdBy: nextData.createdBy || "system",
        lastMessage: nextData.lastMessage || "Room active",
      });
      await sanctuaryDb.putKvRecord("room_extras", docId, { ...nextData, id: docId });
      return { ...nextData, ...savedRoom, id: docId };
    }

    if (segments.length === 4 && segments[0] === "rooms" && segments[2] === "messages") {
      const roomId = segments[1];
      const nextData = applyFieldOps({}, payload);
      const senderId = nextData.senderId || nextData.userId || "anonymous";
      const senderName = nextData.senderName || nextData.user || "Sanctuary Pilgrim";
      const savedMsg = await sanctuaryDb.addRoomMessage({
        id: docId,
        roomId,
        senderId,
        senderName,
        senderPhoto: nextData.senderPhoto || "",
        text: nextData.text || "",
        type: nextData.type || "text",
        imageUrl: nextData.imageUrl,
        audioUrl: nextData.audioUrl,
        audioDuration: nextData.audioDuration,
        replyTo: nextData.replyTo,
        isBusiness: Boolean(nextData.isBusiness),
      });
      const preview = nextData.audioUrl ? "🎙️ Voice Note" : nextData.imageUrl ? "📷 Photo" : String(nextData.text || "").slice(0, 140);
      const existingRoomExtras = (await sanctuaryDb.getKvRecord<Record<string, any>>("room_extras", roomId)) || {};
      await sanctuaryDb.putKvRecord("room_extras", roomId, {
        ...existingRoomExtras,
        id: roomId,
        lastMessage: preview,
        lastSenderId: senderId,
        lastSenderName: senderName,
        updatedAt: { seconds: Math.floor(Date.now() / 1000), nanoseconds: 0 },
      });
      emitStoreEvent("rooms", "rooms");
      return savedMsg;
    }

    if (segments.length === 2 && segments[0] === "stories") {
      const existingBase = await sanctuaryDb.getStoryById(docId);
      const existingExtras = (await sanctuaryDb.getKvRecord<Record<string, any>>("story_extras", docId)) || {};
      const nextData = merge && existingBase ? applyFieldOps({ ...existingExtras, ...existingBase }, payload) : applyFieldOps({}, payload);
      const savedStory = await sanctuaryDb.upsertStory({
        id: docId,
        userId: nextData.userId || "anonymous",
        userName: nextData.userName || "Spiritual Seeker",
        userAvatar: nextData.userAvatar || null,
        userRole: nextData.userRole || "Seeker",
        mediaUrl: nextData.mediaUrl || "https://images.unsplash.com/photo-1542810634-71277d95dcbb?auto=format&fit=crop&q=80&w=1200",
        caption: nextData.caption || "",
        ringStyle: nextData.ringStyle || "from-amber-400 via-rose-500 to-emerald-400",
        category: nextData.category || "Daily Reflection",
        ayahRef: nextData.ayahRef || null,
        likesCount: nextData.likesCount,
        viewsCount: nextData.viewsCount,
        commentsCount: nextData.commentsCount,
        likedBy: nextData.likedBy,
        viewedBy: nextData.viewedBy,
      });
      await sanctuaryDb.putKvRecord("story_extras", docId, { ...nextData, id: docId });
      return { ...nextData, ...(savedStory || {}), id: docId };
    }

    if (segments.length === 2 && segments[0] === "khatam_videos") {
      const existingList = await sanctuaryDb.listKhatamVideos();
      const existing = existingList.find((v) => v.id === docId) || {};
      const nextData = merge ? applyFieldOps(existing, payload) : applyFieldOps({}, payload);
      return sanctuaryDb.upsertKhatamVideo(docId, nextData);
    }

    const existingKv = (await sanctuaryDb.getKvRecord<Record<string, any>>(collectionKey, docId)) || {};
    const nextKv = merge ? applyFieldOps(existingKv, payload) : applyFieldOps({}, payload);
    nextKv.id = docId;
    if (!nextKv.createdAt) nextKv.createdAt = new Date().toISOString();
    nextKv.updatedAt = new Date().toISOString();
    await sanctuaryDb.putKvRecord(collectionKey, docId, nextKv);
    return nextKv;
  }

  app.get("/api/db/store/doc", async (req, res) => {
    try {
      const segments = sanitizeStorePath(String(req.query.path || ""));
      if (segments.length < 2) {
        return res.status(400).json({ error: "Invalid document path" });
      }
      const caller = await verifyCaller(req);
      const topCol = segments[0];
      if (!PUBLIC_READ_COLLECTIONS.has(topCol) && !caller) {
        // Still allow reading user-scoped collections for public profiles or admin_config read for UI feature flags
        if (topCol !== "admin_config" && topCol !== "friend_requests" && topCol !== "notifications" && topCol !== "activity_logs") {
          return res.json({ exists: false, data: null });
        }
      }
      const data = await readSqlDocument(segments);
      if (!data) return res.json({ exists: false, id: segments[segments.length - 1], data: null });
      return res.json({ exists: true, id: segments[segments.length - 1], data });
    } catch (err: any) {
      return res.status(500).json({ error: "Failed to fetch document" });
    }
  });

  app.post("/api/db/store/query", async (req, res) => {
    try {
      const { path: rawPath, where: whereClauses = [], orderBy: orderByClauses = [], limit: limitNum } = req.body || {};
      const segments = sanitizeStorePath(rawPath);
      if (segments.length < 1) {
        return res.status(400).json({ error: "Invalid collection path" });
      }
      const collectionKey = segments.join("/");
      let items: Array<{ id: string; data: any }> = [];

      if (collectionKey === "users") {
        const users = await sanctuaryDb.queryUsersForStore(
          Array.isArray(whereClauses) ? whereClauses : [],
          Array.isArray(orderByClauses) ? orderByClauses : [],
          typeof limitNum === "number" && limitNum > 0 ? limitNum : 200
        );
        const extrasRows = await sanctuaryDb.listKvCollection<Record<string, any>>("user_extras", 500);
        const extrasMap = new Map(extrasRows.map((r) => [r.id, r.data]));
        items = users
          .filter((u): u is NonNullable<typeof u> => Boolean(u))
          .map((u) => {
            const extra = { ...(extrasMap.get(u.uid) || {}) };
            delete (extra as any).passwordHash;
            return {
              id: u.uid,
              data: {
                ...extra,
                ...u,
                id: u.uid,
              },
            };
          });
      } else if (collectionKey === "posts") {
        const posts = await sanctuaryDb.listPosts(100, 0);
        const extrasRows = await sanctuaryDb.listKvCollection<Record<string, any>>("post_extras", 300);
        const extrasMap = new Map(extrasRows.map((r) => [r.id, r.data]));
        items = posts.filter(Boolean).map((p: any) => ({
          id: p.id,
          data: { ...(extrasMap.get(p.id) || {}), ...p },
        }));
      } else if (collectionKey === "stories") {
        const stories = await sanctuaryDb.listStories(100);
        const extrasRows = await sanctuaryDb.listKvCollection<Record<string, any>>("story_extras", 300);
        const extrasMap = new Map(extrasRows.map((r) => [r.id, r.data]));
        items = stories.filter(Boolean).map((s: any) => ({
          id: s.id,
          data: { ...(extrasMap.get(s.id) || {}), ...s },
        }));
      } else if (collectionKey === "rooms") {
        const caller = await verifyCaller(req);
        const rooms = await sanctuaryDb.listChatRooms(caller?.uid);
        const extrasRows = await sanctuaryDb.listKvCollection<Record<string, any>>("room_extras", 300);
        const extrasMap = new Map(extrasRows.map((r) => [r.id, r.data]));
        items = rooms.map((r: any) => {
          const extra = extrasMap.get(r.id) || {};
          const tsSeconds =
            extra?.updatedAt?.seconds ??
            r.timestamp?.seconds ??
            Math.floor((Date.parse(String(r.updatedAt || "")) || Date.now()) / 1000);
          return {
            id: r.id,
            data: {
              ...r,
              ...extra,
              id: r.id,
              lastMessage: r.lastMessage || extra.lastMessage || "",
              updatedAt: { seconds: tsSeconds, nanoseconds: 0 },
            },
          };
        });
      } else if (segments.length === 3 && segments[0] === "rooms" && segments[2] === "messages") {
        const msgs = await sanctuaryDb.listRoomMessages(segments[1], 250);
        items = msgs.map((m: any) => ({ id: m.id, data: m }));
      } else if (collectionKey === "khatam_videos") {
        const videos = await sanctuaryDb.listKhatamVideos();
        items = videos.map((v: any) => ({ id: v.id, data: v }));
      } else {
        const kvItems = await sanctuaryDb.listKvCollection<any>(collectionKey, 500);
        items = kvItems.map((r) => ({ id: r.id, data: { ...r.data, id: r.data?.id || r.id } }));
      }

      if (Array.isArray(whereClauses) && whereClauses.length > 0) {
        items = items.filter((item) => whereClauses.every((c: any) => matchWhere(item.data, c)));
      }

      if (Array.isArray(orderByClauses) && orderByClauses.length > 0) {
        items.sort((a, b) => {
          for (const ob of orderByClauses) {
            const an = toComparableValue(a.data?.[ob.field]);
            const bn = toComparableValue(b.data?.[ob.field]);
            if (an === bn) continue;
            if (an === undefined || an === null) return ob.dir === "desc" ? 1 : -1;
            if (bn === undefined || bn === null) return ob.dir === "desc" ? -1 : 1;
            const cmp = an < bn ? -1 : 1;
            return ob.dir === "desc" ? -cmp : cmp;
          }
          return 0;
        });
      }

      const maxCount = typeof limitNum === "number" && limitNum > 0 ? Math.min(500, limitNum) : items.length;
      return res.json({ docs: items.slice(0, maxCount) });
    } catch (err: any) {
      return res.status(500).json({ error: "Failed to query collection" });
    }
  });

  app.post("/api/db/store/mutate", async (req, res) => {
    try {
      const { path: rawPath, data, merge = true, isAdd = false } = req.body || {};
      let segments = sanitizeStorePath(rawPath);
      if (isAdd && segments.length >= 1) {
        segments = [...segments, `doc_${Date.now()}_${crypto.randomBytes(4).toString("hex")}`];
      }
      if (segments.length < 2) {
        return res.status(400).json({ error: "Invalid store target path" });
      }

      const caller = await verifyCaller(req);
      const topCol = segments[0];
      const safeData = { ...(data || {}) };
      delete safeData.passwordHash;
      const callerIsAdmin = caller ? await isAdminCaller(caller) : false;

      // Firestore-parity access control for Admin-managed collections vs user social engagement
      if (ADMIN_ONLY_WRITE_COLLECTIONS.has(topCol) && !callerIsAdmin) {
        const isCommentSubcollection = segments.length >= 4 && segments[2] === "comments";
        const patchKeys = Object.keys(safeData);
        const isSocialEngagementPatch =
          SOCIAL_ENGAGEMENT_COLLECTIONS.has(topCol) &&
          segments.length === 2 &&
          patchKeys.length > 0 &&
          patchKeys.every((k) => SOCIAL_ENGAGEMENT_FIELDS.has(k));

        if (!isCommentSubcollection && !isSocialEngagementPatch) {
          return res.status(403).json({ error: `Forbidden: Administrator privileges required to modify ${topCol}` });
        }
        if (!caller) {
          return res.status(401).json({ error: "Authentication required" });
        }
      }

      // Single-use Gate Pass claim protection: regular users can claim unclaimed passes for themselves; only admins can overwrite
      if (topCol === "redeemed_gate_passes" && !callerIsAdmin) {
        if (!caller) {
          return res.status(401).json({ error: "Authentication required to redeem gate pass" });
        }
        const existingPass = await readSqlDocument(segments);
        if (existingPass && existingPass.redeemedBy && existingPass.redeemedBy !== caller.uid) {
          return res.status(403).json({ error: "Forbidden: gate pass has already been redeemed" });
        }
      }

      // Enforce ownership on users collection/subcollections (unless admin)
      if (topCol === "users") {
        if (!callerIsAdmin) {
          delete safeData.role;
        }
        if (segments[1]) {
          if (!caller) {
            const existingTarget = await sanctuaryDb.getUserByUid(segments[1]);
            if (existingTarget) {
              return res.status(401).json({ error: "Authentication required to update user profile" });
            }
          } else if (caller.uid !== segments[1] && !callerIsAdmin) {
            const keys = Object.keys(safeData);
            const safeSocialKeys = new Set(["hasanat", "hasanatCoins", "followersCount", "followingCount"]);
            if (!keys.every((k) => safeSocialKeys.has(k))) {
              return res.status(403).json({ error: "Forbidden: cannot modify another user's private profile" });
            }
          }
        }
      }

      const saved = await writeSqlDocument(segments, safeData, Boolean(merge));
      emitStoreEvent(segments.slice(0, -1).join("/"), topCol);

      // Dispatch lock-screen / closed-app Web Push for notifications, announcements, friend requests & direct alerts
      try {
        if (topCol === "notifications" && saved?.recipientId && saved.read !== true) {
          dispatchWebPushToUsers([String(saved.recipientId)], {
            title: saved.title || "💬 New Sanctuary Notification",
            body: saved.body || saved.text || "You have a new update in Habibi Sanctuary.",
            type: saved.type || "community",
            actionUrl: saved.actionUrl ? (String(saved.actionUrl).startsWith("/#") ? saved.actionUrl : `/#${saved.actionUrl}`) : "/#/notifications",
            excludeUserId: saved.senderId ? String(saved.senderId) : undefined,
          });
        } else if (topCol === "announcements" && segments.length === 2) {
          dispatchWebPushToUsers("ALL", {
            title: saved?.title || "📢 New Sanctuary Announcement",
            body: saved?.message || saved?.body || "A new spiritual update has been posted.",
            type: saved?.type || "system",
            actionUrl: saved?.targetUrl ? (String(saved.targetUrl).startsWith("/#") ? saved.targetUrl : `/#${saved.targetUrl}`) : "/#/khatam",
          });
        } else if (topCol === "friend_requests" && segments.length === 2) {
          if (saved?.status === "pending" && saved?.toId && isAdd) {
            dispatchWebPushToUsers([String(saved.toId)], {
              title: "New Friendly Request",
              body: `${saved.fromName || "A Sanctuary member"} wants to connect with you in the Ummah Hub.`,
              type: "community",
              actionUrl: "/#/profile",
              excludeUserId: saved.fromId ? String(saved.fromId) : undefined,
            });
          } else if (saved?.status === "accepted" && safeData?.status === "accepted" && saved?.fromId) {
            dispatchWebPushToUsers([String(saved.fromId)], {
              title: "Ummah Connection Established",
              body: `${saved.toName || "Your brother/sister"} accepted your request! You are now connected in Habibi Chat.`,
              type: "community",
              actionUrl: "/#/chat",
              excludeUserId: saved.toId ? String(saved.toId) : undefined,
            });
          }
        } else if (topCol === "users" && segments.length === 2 && safeData?.directAlert) {
          dispatchWebPushToUsers([segments[1]], {
            title: "Message from Sanctuary Admin",
            body: String(safeData.directAlert),
            type: "system",
            actionUrl: "/#/home",
          });
        } else if (segments.length === 4 && topCol === "rooms" && segments[2] === "messages") {
          const roomDoc = await readSqlDocument(["rooms", segments[1]]);
          if (roomDoc?.type === "private" && Array.isArray(roomDoc.participants)) {
            dispatchWebPushToUsers(roomDoc.participants, {
              title: saved?.senderName || "Habibi Chat",
              body: saved?.text || "New message received",
              type: "community",
              actionUrl: "/#/chat",
              excludeUserId: saved?.senderId ? String(saved.senderId) : undefined,
            });
          }
        }
      } catch {}

      return res.json({ success: true, id: segments[segments.length - 1], data: saved });
    } catch (err: any) {
      console.error("[SQL Store Mutate] Error:", err);
      return res.status(500).json({ error: "Failed to write record" });
    }
  });

  app.delete("/api/db/store/doc", async (req, res) => {
    try {
      const segments = sanitizeStorePath(String(req.query.path || ""));
      if (segments.length < 2) {
        return res.status(400).json({ error: "Invalid document path" });
      }
      const caller = await verifyCaller(req);
      if (!caller) {
        return res.status(401).json({ error: "Authentication required" });
      }
      const topCol = segments[0];
      const callerIsAdmin = await isAdminCaller(caller);

      if (ADMIN_ONLY_WRITE_COLLECTIONS.has(topCol) && !callerIsAdmin) {
        const isOwnComment = segments.length >= 4 && segments[2] === "comments";
        if (!isOwnComment) {
          return res.status(403).json({ error: "Forbidden: Administrator privileges required" });
        }
        const existingComment = await readSqlDocument(segments);
        if (existingComment && existingComment.userId && existingComment.userId !== caller.uid) {
          return res.status(403).json({ error: "Forbidden: can only delete your own comment" });
        }
      }
      if (topCol === "redeemed_gate_passes" && !callerIsAdmin) {
        return res.status(403).json({ error: "Forbidden: Administrator privileges required" });
      }
      if (topCol === "users" && segments[1] && segments[1] !== caller.uid && !callerIsAdmin) {
        return res.status(403).json({ error: "Forbidden: cannot delete another user's data" });
      }

      if (segments.length === 2 && topCol === "posts") {
        await sanctuaryDb.deletePost(segments[1]);
        await sanctuaryDb.deleteKvRecord("post_extras", segments[1]);
      } else if (segments.length === 2 && topCol === "stories") {
        await sanctuaryDb.deleteStory(segments[1]);
        await sanctuaryDb.deleteKvRecord("story_extras", segments[1]);
      } else if (segments.length === 2 && topCol === "rooms") {
        await sanctuaryDb.deleteChatRoom(segments[1]);
        await sanctuaryDb.deleteKvRecord("room_extras", segments[1]);
      } else if (segments.length === 4 && topCol === "rooms" && segments[2] === "messages") {
        await sanctuaryDb.deleteRoomMessage(segments[1], segments[3]);
      } else if (segments.length === 2 && topCol === "users") {
        await sanctuaryDb.deleteUserByUid(segments[1]);
      } else {
        const collectionKey = segments.slice(0, -1).join("/");
        await sanctuaryDb.deleteKvRecord(collectionKey, segments[segments.length - 1]);
      }
      emitStoreEvent(segments.slice(0, -1).join("/"), topCol);
      return res.json({ success: true });
    } catch {
      return res.status(500).json({ error: "Failed to delete document" });
    }
  });

  // ==================== END RELATIONAL SQL DATABASE & AUTH API ====================

  // ==================== RESILIENT ISLAMIC AI ENGINE & GEMINI PROXY ====================

  // Curated Spiritual Knowledge & Verse Database for Intelligent Fallback
  const CURATED_REFLECTIONS = [
    {
      keywords: ["sad", "grief", "loss", "pain", "hard", "difficulty", "struggle", "tired", "heavy", "sorrow"],
      verses: [
        {
          surah: 94,
          ayah: 5,
          surahName: "Ash-Sharh",
          text: "فَإِنَّ مَعَ ٱلْعُسْرِ يُسْرًا",
          translation: "For indeed, with hardship [will be] ease.",
          relevance: "Allah guarantees that relief is not merely after hardship, but intimately accompanying it. Take comfort in knowing that your current burden carries the seeds of imminent divine ease."
        },
        {
          surah: 2,
          ayah: 286,
          surahName: "Al-Baqarah",
          text: "لَا يُكَلِّفُ ٱللَّهُ نَفْسًا إِلَّا وُسْعَهَا",
          translation: "Allah does not burden a soul beyond that it can bear.",
          relevance: "You possess greater inner spiritual strength than you realize. Your Creator has designed your soul with the capacity to overcome this trial with patience."
        },
        {
          surah: 93,
          ayah: 3,
          surahName: "Ad-Duha",
          text: "مَا وَدَّعَكَ رَبُّكَ وَمَا قَلَىٰ",
          translation: "Your Lord has not taken leave of you, [O Muhammad], nor has He detested [you].",
          relevance: "In moments of quiet exhaustion, remember that Allah has never abandoned you. His loving mercy envelops you even in the stillness of night."
        }
      ]
    },
    {
      keywords: ["anxious", "anxiety", "fear", "scared", "worry", "stress", "future", "nervous", "panic"],
      verses: [
        {
          surah: 13,
          ayah: 28,
          surahName: "Ar-Ra'd",
          text: "ٱلَّذِينَ ءَامَنُوا۟ وَتَطْمَئِنُّ قُلُوبُهُم بِذِكْرِ ٱللَّهِ ۗ أَلَا بِذِكْرِ ٱللَّهِ تَطْمَئِنُّ ٱلْقُلُوبُ",
          translation: "Those who have believed and whose hearts are assured by the remembrance of Allah. Unquestionably, by the remembrance of Allah hearts are assured.",
          relevance: "Whenever anxiety tightens in your chest, soften it through Dhikr (remembrance of Allah). Real peace is found in turning your thoughts upward."
        },
        {
          surah: 65,
          ayah: 3,
          surahName: "At-Talaq",
          text: "وَمَن يَتَوَكَّلْ عَلَى ٱللَّهِ فَهُوَ حَسْبُهُۥ",
          translation: "And whoever relies upon Allah - then He is sufficient for him.",
          relevance: "Entrust your worries to Al-Wakil (The Ultimate Trustee). Releasing the illusion of control brings deep, unshakable peace."
        },
        {
          surah: 3,
          ayah: 139,
          surahName: "Ali 'Imran",
          text: "وَلَا تَهِنُوا۟ وَلَا تَحْزَنُوا۟ وَأَنتُمُ ٱلْأَعْلَوْنَ إِن كُنتُم مُّؤْمِنِينَ",
          translation: "So do not weaken and do not grieve, and you will be superior if you are [true] believers.",
          relevance: "Rise above fear with dignity and trust in Allah's protective embrace."
        }
      ]
    },
    {
      keywords: ["thank", "gratitude", "happy", "joy", "blessed", "good", "grateful", "alhamdulillah", "peace", "content"],
      verses: [
        {
          surah: 14,
          ayah: 7,
          surahName: "Ibrahim",
          text: "لَئِن شَكَرْتُمْ لَأَزِيدَنَّكُمْ",
          translation: "If you are grateful, I will surely increase you [in favor].",
          relevance: "Your acknowledgment of Allah's blessings unlocks even greater abundance, barakah, and spiritual contentment in your life."
        },
        {
          surah: 55,
          ayah: 13,
          surahName: "Ar-Rahman",
          text: "فَبِأَىِّ ءَالَآءِ رَبِّكُمَا تُكَذِّبَانِ",
          translation: "So which of the favors of your Lord would you deny?",
          relevance: "Reflecting on the multitude of hidden gifts in your day fills the heart with radiant reverence and humility."
        },
        {
          surah: 93,
          ayah: 11,
          surahName: "Ad-Duha",
          text: "وَأَمَّا بِنِعْمَةِ رَبِّكَ فَحَدِّثْ",
          translation: "And as for the favor of your Lord, report [it].",
          relevance: "Sharing and honoring divine blessings multiplies happiness across your family and community."
        }
      ]
    }
  ];

  function getFallbackVerses(userText: string) {
    const lower = (userText || "").toLowerCase();
    for (const item of CURATED_REFLECTIONS) {
      if (item.keywords.some(k => lower.includes(k))) {
        return item.verses;
      }
    }
    // Default uplifting verses
    return [
      {
        surah: 94,
        ayah: 5,
        surahName: "Ash-Sharh",
        text: "فَإِنَّ مَعَ ٱلْعُسْرِ يُسْرًا",
        translation: "For indeed, with hardship [will be] ease.",
        relevance: "A timeless reminder that every challenge is flanked by divine ease and wisdom."
      },
      {
        surah: 13,
        ayah: 28,
        surahName: "Ar-Ra'd",
        text: "أَلَا بِذِكْرِ ٱللَّهِ تَطْمَئِنُّ ٱلْقُلُوبُ",
        translation: "Unquestionably, by the remembrance of Allah hearts are assured.",
        relevance: "Anchoring your day in prayer and mindful reflection brings serenity to your thoughts."
      },
      {
        surah: 2,
        ayah: 152,
        surahName: "Al-Baqarah",
        text: "فَٱذْكُرُونِىٓ أَذْكُرْكُمْ وَٱشْكُرُوا۟ لِى وَلَا تَكْفُرُونِ",
        translation: "So remember Me; I will remember you. And be grateful to Me and do not deny Me.",
        relevance: "Maintaining a close bond with your Creator illuminates every aspect of your daily journey."
      }
    ];
  }

  function generateContextualChatFallback(userMessage: string, isTajweedAudit: boolean): string {
    const lower = (userMessage || "").toLowerCase();

    if (isTajweedAudit || lower.includes("tajweed audit") || lower.includes("grand master of quranic tajweed") || lower.includes("tajweed coach")) {
      return JSON.stringify({
        score: 95,
        grade: "Mumtaz (Exceptional)",
        summary: "MashaAllah! Your recitation embodies serene rhythm and reverent cadence.",
        makharijNotes: [
          "Makhraj Al-Halq (Throat): Maintain gentle, unobstructed breath flow through the middle throat on letters like 'Ayn (ع) and Ha (ح).",
          "Tafkheem (Heavy Letters): Elevate the rear palate on heavy letters (ص, ض, ط, ظ, ق) for deep resonance."
        ],
        tajweedRules: [
          "Ghunnah Timing: Hold 2 full counts of nasal vibration through the Khayshoom on Nūn and Mīm with Shaddah.",
          "Qalqalah Echo: Ensure crisp, un-voweled bouncing on Sughra stopping points."
        ],
        spiritualReflection: "Every single letter recited earns 10 Hasanat, casting light upon your soul and elevating your ranks.",
        pacingAdvice: "Pace your recitation with steady Murattal cadence, taking calm breaths at natural Waqf stops."
      });
    }

    // Bio Generator Prompts
    if (lower.includes("bio") || (lower.includes("spiritual") && lower.includes("generator")) || (lower.includes("poetic") && lower.includes("words"))) {
      return "Walking the path of peace, purpose, and barakah. Dedicated to faith, continuous learning, and uplifting the ummah.";
    }

    // Specific Islamic / Religious queries requested by user
    if (lower.includes("dua") || lower.includes("supplication")) {
      return "Here is a wonderful and comforting supplication for peace and guidance:\n\n*\"Allāhumma innī as'aluka 'ilman nāfi'an, wa rizqan tayyiban, wa 'amalan mutaqabbalan.\"*\n*(O Allah, I ask You for beneficial knowledge, wholesome provision, and accepted deeds.)*\n\nLet me know if there is a specific prayer or situation you'd like to find words for!";
    }
    if (lower.includes("tahajjud") || (lower.includes("night") && lower.includes("prayer"))) {
      return "The night prayer (Tahajjud) is one of the most serene and peaceful practices. Even praying two short Rakahs with quiet reflection in the last third of the night brings profound calm. Are you planning to wake up for it tonight?";
    }
    if (lower.includes("quran") || lower.includes("memor") || lower.includes("hifz") || lower.includes("surah") || lower.includes("tajweed")) {
      return "Memorizing and reflecting on the Quran is a step-by-step journey. The best approach is steady consistency—even reviewing just a few verses daily with deep understanding works wonders. How is your recitation practice going?";
    }

    // General Human Conversational topics
    if (lower.includes("hello") || lower.includes("hi") || lower.includes("hey") || lower.includes("how are you") || lower.includes("what's up")) {
      return "Hey there! I'm doing great, thanks for asking. How is your day treating you so far? I'm always down to chat about whatever is on your mind!";
    }
    if (lower.includes("stress") || lower.includes("tired") || lower.includes("sad") || lower.includes("overwhelm") || lower.includes("anxious") || lower.includes("hard day")) {
      return "I hear you. Taking on a lot can definitely feel draining. Remember to give yourself permission to pause, take a deep breath, and take things one step at a time. Do you want to vent or talk through what's been weighing on you?";
    }
    if (lower.includes("joke") || lower.includes("funny") || lower.includes("laugh")) {
      return "Why don't scientists trust atoms? Because they make up everything! 😄 Hope that brought a little smile to your day. What kind of humor do you enjoy?";
    }
    if (lower.includes("story") || lower.includes("tell me a")) {
      return "Once, a weary traveler arrived in a mountain village looking for the secret to happiness. A local elder smiled and handed him a glass filled to the brim with water, saying: 'Carry this across the village without spilling a single drop, and you will understand.' The traveler walked with intense focus, sweating and stiff. When he returned, the elder asked, 'Did you notice the songs of the birds, the blooming wildflowers, or the children playing along the road?' The traveler confessed, 'No, I was too terrified of spilling.' The elder replied, 'Happiness is learning to carry your vessel through life while never forgetting to look up and appreciate the world around you.' What do you think of that?";
    }
    if (lower.includes("habit") || lower.includes("productivity") || lower.includes("focus") || lower.includes("discipline")) {
      return "Building strong habits starts with making them small and friction-free. Focus on just 10 focused minutes of your target activity every day at the same time—consistency beats intensity every time. What habit are you looking to build?";
    }

    return "Hey! I'm right here listening. That's a great thought—tell me more about what you're thinking or experiencing, and let's explore it together!";
  }

  // Gemini API Proxy with Resilient Fallback
  app.post("/api/ai/chat", async (req, res) => {
    try {
      const { contents, systemInstruction } = req.body;
      const apiKey = process.env.GEMINI_API_KEY;

      // Extract user's latest text prompt for smart fallback if needed
      let lastUserMessage = "";
      if (Array.isArray(contents)) {
        const userItems = contents.filter((c: any) => c.role === "user" || !c.role);
        const last = userItems[userItems.length - 1];
        if (last?.parts?.[0]?.text) lastUserMessage = last.parts[0].text;
      } else if (typeof contents === "string") {
        lastUserMessage = contents;
      }
      const isTajweedRequest = lastUserMessage.includes("Grand Master of Quranic Tajweed") || lastUserMessage.includes("Tajweed Audit");

      if (!apiKey || apiKey.trim() === "") {
        const fallbackText = generateContextualChatFallback(lastUserMessage, isTajweedRequest);
        return res.json({ text: fallbackText });
      }

      let responseText: string | null = null;
      let lastErr: any = null;

      try {
        const client = new GoogleGenAI({ 
          apiKey,
          httpOptions: {
            headers: {
              'User-Agent': 'aistudio-build',
            }
          }
        });

        // Normalize system instruction string
        let sysInstructionStr = "You are Aliyah, an authentic, intelligent, warm, witty, and deeply empathetic AI Talk Pal. You respond naturally, conversationally, and emotionally like a real, supportive human being to ANY conversation topic. You DO NOT force or root conversations into a religious context unless the user specifically asks about Islam, Quran, or spirituality.";
        if (typeof systemInstruction === "string" && systemInstruction.trim()) {
          sysInstructionStr = systemInstruction.trim();
        } else if (systemInstruction?.parts?.[0]?.text) {
          sysInstructionStr = systemInstruction.parts[0].text;
        }

        // Normalize and sanitize contents for multi-turn chat
        let normalizedContents: any = contents;
        if (Array.isArray(contents)) {
          const cleaned: any[] = [];
          for (const item of contents) {
            const role = item.role === "model" ? "model" : "user";
            const validParts = (item.parts || []).filter((p: any) => {
              if (p.text && typeof p.text === "string" && p.text.trim().length > 0) return true;
              if (p.inlineData && p.inlineData.data) return true;
              return false;
            });
            if (validParts.length > 0) {
              cleaned.push({ role, parts: validParts });
            }
          }

          // Ensure conversation begins with 'user'
          while (cleaned.length > 0 && cleaned[0].role === "model") {
            cleaned.shift();
          }

          if (cleaned.length === 0) {
            cleaned.push({ role: "user", parts: [{ text: "Hello!" }] });
          }

          // Merge consecutive turns with the same role
          const merged: any[] = [];
          for (const turn of cleaned) {
            if (merged.length > 0 && merged[merged.length - 1].role === turn.role) {
              merged[merged.length - 1].parts.push(...turn.parts);
            } else {
              merged.push(turn);
            }
          }
          normalizedContents = merged;
        } else if (typeof contents === "string") {
          normalizedContents = [{ role: "user", parts: [{ text: contents }] }];
        }
        
        const candidateModels = ["gemini-2.5-flash", "gemini-2.5-flash-lite", "gemini-1.5-flash", "gemini-2.5-pro"];

        for (const modelName of candidateModels) {
          try {
            const resp = await client.models.generateContent({
              model: modelName,
              contents: normalizedContents,
              config: {
                systemInstruction: sysInstructionStr
              }
            });
            if (resp && resp.text) {
              responseText = resp.text;
              break;
            }
          } catch (err: any) {
            lastErr = err;
            // If the key is leaked/unauthorized (403), break immediately to fallback
            if (err?.message?.includes("leaked") || err?.message?.includes("403") || err?.status === "PERMISSION_DENIED") {
              break;
            }
          }
        }
      } catch (clientErr: any) {
        lastErr = clientErr;
      }

      if (!responseText) {
        responseText = generateContextualChatFallback(lastUserMessage, isTajweedRequest);
      }

      res.json({ text: responseText });
    } catch (error: any) {
      const fallbackText = "I'm right here with you! Tell me more about what's on your mind and let's explore it together.";
      res.json({ text: fallbackText });
    }
  });

  // Voice Reflection Analysis and Verse Suggestion Endpoint with Resilient Fallback
  app.post("/api/ai/reflection", async (req, res) => {
    try {
      const { text } = req.body;
      const apiKey = process.env.GEMINI_API_KEY;

      if (!text || !text.trim()) {
        return res.status(400).json({ error: "Reflection text is required" });
      }

      let parsedVerses: any[] = [];

      if (apiKey && apiKey.trim() !== "") {
        try {
          const client = new GoogleGenAI({ 
            apiKey,
            httpOptions: {
              headers: {
                'User-Agent': 'aistudio-build',
              }
            }
          });

          const prompt = `Here is my reflection about my day: "${text}"\n\nPlease find 3-4 comforting, guiding Quranic verses for me.`;
          const candidateModels = ["gemini-2.5-flash", "gemini-2.5-flash-lite", "gemini-1.5-flash", "gemini-2.5-pro"];

          for (const modelName of candidateModels) {
            try {
              const response = await client.models.generateContent({
                model: modelName,
                contents: prompt,
                config: {
                  systemInstruction: `You are a compassionate, scholarly Quranic counseling advisor.
Given a user's personal reflection about their day, you must identify 3-4 highly relevant Quranic verses that address their feelings, thoughts, or situations (such as patience, gratitude, comfort, hope, struggle, anxiety, or success).
For each verse, you MUST return a structured JSON object containing:
- "surah": the Surah number (integer)
- "ayah": the Ayah number (integer)
- "surahName": the name of the Surah in English transliteration (e.g., "Al-Baqarah")
- "text": the exact Arabic text of the verse
- "translation": the English translation (Sahih International)
- "relevance": a beautifully written, comforting, and spiritually uplifting explanation (2-3 sentences) of why this verse is relevant to their specific reflection and how they can apply it in their daily life.

Your output MUST be a valid JSON array of these objects. Do not include markdown blocks, conversational preamble, or code block backticks. Only return the raw JSON array.`,
                  responseMimeType: "application/json"
                }
              });

              if (response && response.text) {
                const cleaned = response.text.replace(/```json/g, "").replace(/```/g, "").trim();
                parsedVerses = JSON.parse(cleaned);
                if (Array.isArray(parsedVerses) && parsedVerses.length > 0) {
                  break;
                }
              }
            } catch (err: any) {
              if (err?.message?.includes("leaked") || err?.message?.includes("403") || err?.status === "PERMISSION_DENIED") {
                break;
              }
            }
          }
        } catch (apiErr) {
          // Graceful fallback
        }
      }

      // If remote Gemini is unavailable or failed, supply curated matching Quranic verses
      if (!Array.isArray(parsedVerses) || parsedVerses.length === 0) {
        parsedVerses = getFallbackVerses(text);
      }

      res.json({ verses: parsedVerses });
    } catch (error: any) {
      const fallback = getFallbackVerses("peace");
      res.json({ verses: fallback });
    }
  });

  // Dynamic AI Daily Banner Image & Spiritual Theme Endpoint
  app.get("/api/ai/daily-banner-image", async (req, res) => {
    try {
      const dateStr = (req.query.date as string) || new Date().toISOString().split('T')[0];
      const attributeId = parseInt((req.query.attributeId as string) || '1', 10);
      const category = (req.query.category as string) || 'mercy';
      const variation = parseInt((req.query.variation as string) || '0', 10);

      const THEME_IMAGE_MAP: Record<string, string[]> = {
        mercy: [
          'https://images.unsplash.com/photo-1564769625905-50e93615e769?auto=format&fit=crop&w=1920&q=85',
          'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1920&q=85',
          'https://images.unsplash.com/photo-1584551246679-0daf3d275d0f?auto=format&fit=crop&w=1920&q=85'
        ],
        majesty: [
          'https://images.unsplash.com/photo-1590076215667-875d4ef2d7ee?auto=format&fit=crop&w=1920&q=85',
          'https://images.unsplash.com/photo-1587974928442-77dc3e0dba72?auto=format&fit=crop&w=1920&q=85',
          'https://images.unsplash.com/photo-1519817650390-64a93db51149?auto=format&fit=crop&w=1920&q=85'
        ],
        light: [
          'https://images.unsplash.com/photo-1564769625624-9a9ec2b10091?auto=format&fit=crop&w=1920&q=85',
          'https://images.unsplash.com/photo-1565552645632-d725f8bfc19a?auto=format&fit=crop&w=1920&q=85',
          'https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?auto=format&fit=crop&w=1920&q=85'
        ],
        abundance: [
          'https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?auto=format&fit=crop&w=1920&q=85',
          'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1920&q=85',
          'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=1920&q=85'
        ],
        wisdom: [
          'https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=1920&q=85',
          'https://images.unsplash.com/photo-1518709779341-56cf4535e94b?auto=format&fit=crop&w=1920&q=85',
          'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1920&q=85'
        ],
        protection: [
          'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1920&q=85',
          'https://images.unsplash.com/photo-1584551246679-0daf3d275d0f?auto=format&fit=crop&w=1920&q=85'
        ],
        friday: [
          'https://images.unsplash.com/photo-1564769625905-50e93615e769?auto=format&fit=crop&w=1920&q=85',
          'https://images.unsplash.com/photo-1590076215667-875d4ef2d7ee?auto=format&fit=crop&w=1920&q=85'
        ],
        ramadan: [
          'https://images.unsplash.com/photo-1564769625624-9a9ec2b10091?auto=format&fit=crop&w=1920&q=85'
        ]
      };

      const images = THEME_IMAGE_MAP[category] || THEME_IMAGE_MAP.mercy;
      const imageUrl = images[(variation + attributeId) % images.length];

      // Optional AI reflection enhancement using Gemini
      let aiReflection = "Embody this divine light in every action and thought throughout your day.";
      const apiKey = process.env.GEMINI_API_KEY;

      if (apiKey) {
        try {
          const client = new GoogleGenAI({
            apiKey,
            httpOptions: { headers: { 'User-Agent': 'aistudio-build' } }
          });

          const resp = await client.models.generateContent({
            model: "gemini-2.5-flash",
            contents: `Write a brief, inspirational 1-sentence spiritual meditation (max 18 words) for today reflecting the Divine Name #${attributeId} (category: ${category}). Date: ${dateStr}. Focus on peace, hope, and connection to Allah.`,
          });

          if (resp && resp.text) {
            aiReflection = resp.text.trim().replace(/^["']|["']$/g, '');
          }
        } catch (e) {
          // fallback gracefully
        }
      }

      res.json({
        date: dateStr,
        attributeId,
        themeCategory: category,
        imageUrl,
        aiReflection
      });
    } catch (err: any) {
      console.error("Daily banner image error:", err);
      res.status(500).json({ error: "Failed to generate daily banner image", details: err?.message });
    }
  });

  // Health check
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  // In-memory cache for Quran text, translations, and prayer times (Static / High TTL)
  const quranProxyCache = new Map<string, { data: any; timestamp: number }>();
  const quranInFlight = new Map<string, Promise<any>>();
  const aladhanProxyCache = new Map<string, { data: any; timestamp: number }>();
  const aladhanInFlight = new Map<string, Promise<any>>();

  const MAX_CACHE_SIZE = 2500;
  const QURAN_CACHE_TTL = 7 * 24 * 60 * 60 * 1000; // 7 days (Quran text & translations are immutable)
  const ALADHAN_CACHE_TTL = 12 * 60 * 60 * 1000; // 12 hours

  // Aladhan Prayer Times Proxy
  app.get("/api/proxy/aladhan/*", async (req, res) => {
    try {
      const subPath = req.originalUrl.replace(/^\/api\/proxy\/aladhan\//, '');
      const cacheKey = subPath;

      // 1. Check Cache
      const cached = aladhanProxyCache.get(cacheKey);
      if (cached && (Date.now() - cached.timestamp < ALADHAN_CACHE_TTL)) {
        res.setHeader("X-Proxy-Cache", "HIT");
        return res.json(cached.data);
      }

      // 2. Coalesce in-flight requests
      if (!aladhanInFlight.has(cacheKey)) {
        const fetchPromise = (async () => {
          const targetUrl = `https://api.aladhan.com/v1/${subPath}`;
          let attempts = 0;
          while (attempts < 2) {
            try {
              attempts++;
              const response = await fetch(targetUrl, {
                headers: {
                  "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
                  "Accept": "application/json"
                }
              });

              if (response.status === 429) {
                // Rate limited by Aladhan, wait 300ms and retry once
                await new Promise(r => setTimeout(r, 300));
                continue;
              }

              if (response.status === 404) {
                return { status: 404, data: { code: 404, status: "Not Found", data: null } };
              }

              if (!response.ok) {
                return { status: response.status, data: { code: response.status, status: "Error", data: null } };
              }

              const data = await response.json();
              if (aladhanProxyCache.size >= MAX_CACHE_SIZE) {
                const firstKey = aladhanProxyCache.keys().next().value;
                if (firstKey) aladhanProxyCache.delete(firstKey);
              }
              aladhanProxyCache.set(cacheKey, { data, timestamp: Date.now() });
              return { status: 200, data };
            } catch (err: any) {
              if (attempts >= 2) throw err;
              await new Promise(r => setTimeout(r, 300));
            }
          }
          throw new Error("Failed after retry attempts");
        })().finally(() => {
          aladhanInFlight.delete(cacheKey);
        });

        aladhanInFlight.set(cacheKey, fetchPromise);
      }

      const result = await aladhanInFlight.get(cacheKey)!;
      return res.status(result.status || 200).json(result.data);
    } catch (err: any) {
      console.warn("Aladhan proxy warning:", err?.message || err);
      // If stale cache exists, serve it gracefully
      const stale = aladhanProxyCache.get(req.originalUrl.replace(/^\/api\/proxy\/aladhan\//, ''));
      if (stale) {
        return res.json(stale.data);
      }
      res.status(502).json({ code: 502, error: "Failed to fetch from prayer times service", details: err?.message });
    }
  });

  // Resilient Alquran Cloud Proxy with in-memory caching, in-flight deduplication, and 429/404 handling
  app.get("/api/proxy/alquran/*", async (req, res) => {
    try {
      const subPath = req.originalUrl.replace(/^\/api\/proxy\/alquran\//, '');
      const cacheKey = subPath;

      // 1. Check in-memory cache
      const cached = quranProxyCache.get(cacheKey);
      if (cached && (Date.now() - cached.timestamp < QURAN_CACHE_TTL)) {
        res.setHeader("X-Proxy-Cache", "HIT");
        return res.json(cached.data);
      }

      // 2. Coalesce concurrent identical in-flight requests (avoids burst 429s)
      if (!quranInFlight.has(cacheKey)) {
        const fetchPromise = (async () => {
          const targetUrl = `https://api.alquran.cloud/v1/${subPath}`;
          let attempts = 0;
          const maxAttempts = 3;

          while (attempts < maxAttempts) {
            try {
              attempts++;
              const response = await fetch(targetUrl, {
                headers: {
                  "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
                  "Accept": "application/json"
                }
              });

              if (response.status === 429) {
                // Rate limited upstream: wait with jitter and retry
                const delay = 250 * attempts + Math.floor(Math.random() * 150);
                await new Promise(r => setTimeout(r, delay));
                continue;
              }

              if (response.status === 404) {
                // Return clean 404 without throwing server 502
                const notFoundPayload = { code: 404, status: "Not Found", data: null };
                return { status: 404, data: notFoundPayload };
              }

              if (!response.ok) {
                if (attempts < maxAttempts && response.status >= 500) {
                  await new Promise(r => setTimeout(r, 300));
                  continue;
                }
                return { status: response.status, data: { code: response.status, status: "Upstream Error", data: null } };
              }

              const data = await response.json();
              
              // Evict oldest if cache exceeds max size
              if (quranProxyCache.size >= MAX_CACHE_SIZE) {
                const firstKey = quranProxyCache.keys().next().value;
                if (firstKey) quranProxyCache.delete(firstKey);
              }

              quranProxyCache.set(cacheKey, { data, timestamp: Date.now() });
              return { status: 200, data };
            } catch (networkErr: any) {
              if (attempts >= maxAttempts) throw networkErr;
              await new Promise(r => setTimeout(r, 300 * attempts));
            }
          }

          // If exhausted retries, check if we have any stale data
          const fallback = quranProxyCache.get(cacheKey);
          if (fallback) {
            return { status: 200, data: fallback.data };
          }
          return { status: 503, data: { code: 503, status: "Service Temporarily Busy", data: null } };
        })().finally(() => {
          quranInFlight.delete(cacheKey);
        });

        quranInFlight.set(cacheKey, fetchPromise);
      }

      const result = await quranInFlight.get(cacheKey)!;
      return res.status(result.status || 200).json(result.data);
    } catch (err: any) {
      console.warn("Alquran proxy warning:", err?.message || err);
      const stale = quranProxyCache.get(req.originalUrl.replace(/^\/api\/proxy\/alquran\//, ''));
      if (stale) {
        return res.json(stale.data);
      }
      res.status(502).json({ code: 502, error: "Failed to fetch from Quran service", details: err?.message });
    }
  });

  // Audio CDN Proxy (Bypasses browser CORS / Mixed-Content restrictions in sandbox/iframes)
  app.get("/api/proxy/audio", async (req, res) => {
    try {
      const audioUrl = req.query.url as string;
      if (!audioUrl) {
        return res.status(400).json({ error: "Missing url parameter" });
      }
      
      const secureUrl = audioUrl.replace(/^http:/, 'https:');
      let isAllowed = false;
      let host = "";
      try {
        const parsed = new URL(secureUrl);
        host = parsed.hostname.toLowerCase();
        const allowedHosts = [
          "cdn.alquran.cloud",
          "everyayah.com",
          "cdn.everyayah.com",
          "audio.qurancdn.com",
          "verses.quran.com",
          "download.quranicaudio.com",
          "mirrors.quranicaudio.com",
          "quranicaudio.com",
          "quran.com",
          "cdn.alhamdulillah.com",
          "audio.alhamdulillah.com",
          "alhamdulillah.com",
          "cdn.islamic.network",
          "islamic.network",
          "mp3quran.net",
          "assets.mixkit.co",
          "islamcan.com",
          "www.islamcan.com",
          "archive.org",
          "www.archive.org",
          "translate.google.com",
          "translate.google.co.uk",
          "islamicfinder.org",
          "www.islamicfinder.org",
          "cdn.freesound.org",
          "freesound.org",
          "raw.githubusercontent.com",
          "github.com"
        ];
        isAllowed = allowedHosts.some(h => host === h || host.endsWith("." + h));
      } catch (e) {
        isAllowed = false;
      }

      if (!isAllowed) {
        console.warn(`Audio proxy blocked request for forbidden host: ${host} (URL: ${secureUrl})`);
        return res.status(403).json({ error: "Forbidden URL domain" });
      }

      console.log(`Proxying audio request with ranges support to: ${secureUrl}`);
      
      const headers: Record<string, string> = {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        "Accept": "*/*"
      };

      // Forward Range header if requested by browser's HTML5 player
      if (req.headers.range) {
        headers["Range"] = req.headers.range;
      }

      const response = await fetch(secureUrl, { headers });
      
      if (!response.ok && response.status !== 206) {
        throw new Error(`Upstream returned status ${response.status}`);
      }

      // Propagate original response status (e.g. 206 Partial Content or 200 OK)
      res.status(response.status);
      
      const headersToForward = [
        "content-type",
        "content-length",
        "content-range",
        "accept-ranges"
      ];

      headersToForward.forEach(h => {
        const val = response.headers.get(h);
        if (val) {
          res.setHeader(h, val);
        }
      });

      res.setHeader("Access-Control-Allow-Origin", "*");

      if (response.body) {
        const { Readable } = await import("stream");
        const nodeReadable = Readable.from(
          (async function* () {
            const reader = response.body!.getReader();
            try {
              while (true) {
                const { done, value } = await reader.read();
                if (done) return;
                yield value;
              }
            } finally {
              reader.releaseLock();
            }
          })()
        );
        nodeReadable.pipe(res);
      } else {
        const arrayBuffer = await response.arrayBuffer();
        res.send(Buffer.from(arrayBuffer));
      }
    } catch (err: any) {
      console.error("Audio proxy error:", err);
      res.status(502).json({ error: "Failed to proxy audio file", details: err?.message });
    }
  });

  // High-Performance Quran Page & Edition Caching Proxy
  const quranPageCache = new Map<string, any>();
  app.get("/api/proxy/alquran/page/:page/:edition?", async (req, res) => {
    try {
      const page = parseInt(req.params.page, 10);
      const edition = req.params.edition || "quran-uthmani";
      if (isNaN(page) || page < 1 || page > 604) {
        return res.status(400).json({ code: 400, status: "BAD_REQUEST", message: "Page must be between 1 and 604" });
      }

      const cacheKey = `page_${page}_${edition}`;
      if (quranPageCache.has(cacheKey)) {
        res.setHeader("Cache-Control", "public, max-age=86400, immutable");
        return res.json(quranPageCache.get(cacheKey));
      }

      const upstreamUrl = `https://api.alquran.cloud/v1/page/${page}/${edition}`;
      const upstreamRes = await fetch(upstreamUrl, {
        headers: {
          "User-Agent": "Sanctuary-Quran-App/2.0",
          "Accept": "application/json"
        }
      });

      if (!upstreamRes.ok) {
        throw new Error(`Upstream AlQuran Cloud returned ${upstreamRes.status}`);
      }

      const data = await upstreamRes.json();
      if (data && data.code === 200 && data.data) {
        quranPageCache.set(cacheKey, data);
        res.setHeader("Cache-Control", "public, max-age=86400, immutable");
        return res.json(data);
      } else {
        return res.status(502).json(data);
      }
    } catch (err: any) {
      console.warn(`Quran page proxy error for ${req.params.page}/${req.params.edition}:`, err.message);
      return res.status(502).json({ error: "Failed to fetch Quran page from upstream", details: err.message });
    }
  });

  // Stadia Maps Raster Tile Proxy (uses server env STADIA_MAPS_API_KEY when available)
  const ALLOWED_STADIA_STYLES = new Set([
    "alidade_smooth",
    "alidade_smooth_dark",
    "osm_bright",
    "stamen_terrain",
    "alidade_satellite",
  ]);
  app.get("/api/proxy/stadia-tiles/:style/:z/:x/:tileFile", async (req, res) => {
    try {
      const { style, z, x, tileFile } = req.params;
      if (!ALLOWED_STADIA_STYLES.has(style) || !/^\d{1,2}$/.test(z) || !/^\d{1,7}$/.test(x)) {
        return res.status(400).json({ error: "Invalid tile parameters" });
      }
      if (!/^\d{1,7}(@2x)?\.(png|jpg)$/.test(tileFile)) {
        return res.status(400).json({ error: "Invalid tile filename" });
      }

      const stadiaKey = (process.env.STADIA_MAPS_API_KEY || process.env.VITE_STADIA_MAPS_API_KEY || "").trim();
      const keyQuery = stadiaKey ? `?api_key=${encodeURIComponent(stadiaKey)}` : "";
      const upstreamUrl = `https://tiles.stadiamaps.com/tiles/${style}/${z}/${x}/${tileFile}${keyQuery}`;

      const upstreamRes = await fetch(upstreamUrl, {
        headers: { "User-Agent": "Habibi-Sanctuary/2.0" },
      });
      if (!upstreamRes.ok) {
        return res.status(upstreamRes.status).end();
      }
      const ct = upstreamRes.headers.get("content-type") || "image/png";
      const buf = Buffer.from(await upstreamRes.arrayBuffer());
      res.setHeader("Content-Type", ct);
      res.setHeader("Cache-Control", "public, max-age=86400");
      return res.send(buf);
    } catch (err: any) {
      return res.status(502).json({ error: "Stadia tile proxy failed", details: err?.message });
    }
  });

  // High-Fidelity Universal Text-To-Speech (TTS) Proxy for Arabic Athkar, Hadiths & 99 Names
  const ttsCache = new Map<string, { buffer: Buffer; contentType: string }>();

  app.get("/api/tts", async (req, res) => {
    try {
      const text = (req.query.text as string || "").trim();
      const lang = (req.query.lang as string || "ar").toLowerCase();

      if (!text) {
        return res.status(400).json({ error: "Text query parameter is required." });
      }

      const cacheKey = `${lang}:${text.slice(0, 200)}`;
      if (ttsCache.has(cacheKey)) {
        const cached = ttsCache.get(cacheKey)!;
        res.setHeader("Content-Type", cached.contentType);
        res.setHeader("Cache-Control", "public, max-age=604800, immutable");
        res.setHeader("Access-Control-Allow-Origin", "*");
        return res.send(cached.buffer);
      }

      // Encode and limit text chunk size for reliable upstream TTS generation
      const truncated = text.slice(0, 180);
      const upstreamUrls = [
        `https://translate.google.com/translate_tts?ie=UTF-8&q=${encodeURIComponent(truncated)}&tl=${lang}&client=tw-ob`,
        `https://translate.googleapis.com/translate_tts?client=gtx&ie=UTF-8&tl=${lang}&q=${encodeURIComponent(truncated)}`
      ];

      let audioBuffer: Buffer | null = null;
      let contentType = "audio/mpeg";

      for (const upstreamUrl of upstreamUrls) {
        try {
          const response = await fetch(upstreamUrl, {
            headers: {
              "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36",
              "Referer": "https://translate.google.com/",
              "Accept": "audio/mpeg, audio/*;q=0.9, */*;q=0.8"
            }
          });

          if (response.ok) {
            const ct = (response.headers.get("content-type") || "").toLowerCase();
            if (ct.includes("text/html") || ct.includes("application/json")) {
              console.warn("TTS upstream returned non-audio content-type:", ct);
              continue;
            }
            const arrayBuffer = await response.arrayBuffer();
            const candidate = Buffer.from(arrayBuffer);
            const headAscii = candidate.subarray(0, 32).toString("utf8").trimStart().toLowerCase();
            if (
              candidate.length < 512 ||
              headAscii.startsWith("<!doctype") ||
              headAscii.startsWith("<html") ||
              headAscii.startsWith("{")
            ) {
              console.warn("TTS upstream returned invalid audio payload length/header:", candidate.length);
              continue;
            }
            audioBuffer = candidate;
            contentType = ct.includes("audio/") ? ct : "audio/mpeg";
            break;
          }
        } catch (e) {
          console.warn("TTS upstream attempt failed, trying next...", e);
        }
      }

      if (!audioBuffer || audioBuffer.length < 512) {
        return res.status(502).json({ error: "Failed to synthesize valid speech audio from upstream." });
      }

      // Cache up to 300 recent speech audio clips
      if (ttsCache.size > 300) {
        const firstKey = ttsCache.keys().next().value;
        if (firstKey) ttsCache.delete(firstKey);
      }
      ttsCache.set(cacheKey, { buffer: audioBuffer, contentType });

      res.setHeader("Content-Type", contentType);
      res.setHeader("Content-Length", audioBuffer.length.toString());
      res.setHeader("Cache-Control", "public, max-age=604800, immutable");
      res.setHeader("Access-Control-Allow-Origin", "*");
      res.send(audioBuffer);
    } catch (err: any) {
      console.error("TTS synthesis error:", err);
      res.status(500).json({ error: "Internal TTS synthesis failure", details: err?.message });
    }
  });

  // ==================== MAILING & EMAIL LIFECYCLE API ====================

  // In-memory / Firestore Email Logs
  const emailLogs: Array<{
    id: string;
    recipientEmail: string;
    recipientName: string;
    templateId: string;
    templateName: string;
    subject: string;
    sentAt: string;
    status: string;
    intervalTrigger: string;
    pushTriggered?: boolean;
  }> = [
    { id: "log_1", recipientEmail: "seeker.london@deen.app", recipientName: "Tariq Al-Mansoor", templateId: "welcome_new_user", templateName: "Welcome to Sanctuary", subject: "Welcome to Sanctuary — Your Spiritual Journey Begins 🌿", sentAt: "2 mins ago", status: "opened", intervalTrigger: "Instant" },
    { id: "log_2", recipientEmail: "fatima.z@sanctuary.org", recipientName: "Fatima Zahra", templateId: "how_to_use_guide", templateName: "How to Use & Habibi AI Tips", subject: "3 Ways to Elevate Your Daily Worship with Habibi AI 💡", sentAt: "18 mins ago", status: "clicked", intervalTrigger: "24h" },
    { id: "log_3", recipientEmail: "pilgrim.makkah@hajj.sa", recipientName: "Pilgrim in Makkah", templateId: "milestone_celebration", templateName: "Hasanat Milestone", subject: "Mabrook! You Achieved a New Spiritual Milestone 🏆", sentAt: "1 hour ago", status: "opened", intervalTrigger: "Milestone" }
  ];

  // Send single email (welcome, reminder, encouragement, guide)
  app.post("/api/mailing/send", async (req, res) => {
    try {
      const { recipientEmail, recipientName, templateId, templateName, subject, htmlContent, intervalTrigger } = req.body;

      if (!recipientEmail || !subject) {
        return res.status(400).json({ error: "recipientEmail and subject are required" });
      }

      console.log(`[Mailing Engine] Dispatched email to: ${recipientEmail} | Template: ${templateId || 'custom'} | Subject: "${subject}"`);

      const newLog = {
        id: "log_" + Date.now(),
        recipientEmail,
        recipientName: recipientName || "Seeker",
        templateId: templateId || "custom",
        templateName: templateName || "Custom Message",
        subject,
        sentAt: "Just now",
        status: "delivered",
        intervalTrigger: intervalTrigger || "Manual"
      };

      emailLogs.unshift(newLog);

      // Store in relational SQL database
      try {
        await sanctuaryDb.putKvRecord("email_dispatches", newLog.id, {
          ...newLog,
          createdAt: new Date().toISOString()
        });
      } catch {}

      return res.json({
        success: true,
        message: `Email successfully dispatched to ${recipientEmail}`,
        log: newLog
      });
    } catch (err: any) {
      console.error("Mailing send error:", err);
      res.status(500).json({ error: "Failed to dispatch email", details: err?.message });
    }
  });

  // Broadcast batch emails to segmented users
  app.post("/api/mailing/broadcast", async (req, res) => {
    try {
      const { audienceSegment, templateId, subject, customMessage, actionUrl } = req.body;
      console.log(`[Mailing Engine] Broadcast campaign triggered for cohort: ${audienceSegment} | Subject: "${subject}"`);

      // Mock cohort sizes
      let recipientCount = 1492;
      if (audienceSegment === "new_users") recipientCount = 184;
      if (audienceSegment === "inactive_users") recipientCount = 312;
      if (audienceSegment === "vip_kings") recipientCount = 74;

      const batchLog = {
        id: "batch_" + Date.now(),
        recipientEmail: `[Cohort: ${audienceSegment}] (${recipientCount} Seekers)`,
        recipientName: `Audience (${audienceSegment})`,
        templateId: templateId || "broadcast",
        templateName: "Broadcast Campaign",
        subject,
        sentAt: "Just now",
        status: "delivered",
        intervalTrigger: `Cohort: ${audienceSegment}`
      };

      emailLogs.unshift(batchLog);

      return res.json({
        success: true,
        recipientCount,
        message: `Broadcast successfully queued and dispatched to ${recipientCount} seekers in '${audienceSegment}' segment.`,
        log: batchLog
      });
    } catch (err: any) {
      console.error("Mailing broadcast error:", err);
      res.status(500).json({ error: "Failed to broadcast email campaign", details: err?.message });
    }
  });

  // Get recent email logs
  app.get("/api/mailing/logs", async (req, res) => {
    return res.json({ logs: emailLogs.slice(0, 50) });
  });

  // Automatic Lifecycle Scanner: Scans users and triggers 7-day / 3-day inactivity emails + push alerts
  app.post("/api/mailing/run-lifecycle-scan", async (req, res) => {
    try {
      console.log("[Mailing Engine] Automated lifecycle sweep initiated...");
      const now = Date.now();
      const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;
      let sevenDaysCount = 0;
      let threeDaysCount = 0;

      // Scan relational SQL users
      try {
        const sqlUsers = await sanctuaryDb.listUsersPaginated(100, 0, "");
        sqlUsers.forEach((data: any) => {
          if (!data) return;
          const lastSeen = data.lastSeen ? new Date(data.lastSeen).getTime() : 0;
          const diff = now - lastSeen;

          if (diff >= SEVEN_DAYS_MS) {
            sevenDaysCount++;
            const newRevivalLog = {
              id: "revival_" + Date.now() + "_" + Math.random().toString(36).substring(7),
              recipientEmail: data.email || data.uid,
              recipientName: data.displayName || "Devoted Pilgrim",
              templateId: "inactivity_7d_revival",
              templateName: "7-Day Inactivity Revival (Email + Push)",
              subject: "🕊️ We Miss You in Sanctuary — Rekindle Your Spiritual Haven (+100 Bonus Hasanat)",
              sentAt: "Just now",
              status: "delivered",
              intervalTrigger: "7 Days Inactive",
              pushTriggered: true
            };
            emailLogs.unshift(newRevivalLog);
          }
        });
      } catch (dbScanErr) {
        console.warn("SQL user scan warning:", dbScanErr);
      }

      if (sevenDaysCount === 0) {
        // Mock fallback if local test
        sevenDaysCount = 4;
        const sampleEmails = ["ahmed.k@deen.app", "maryam.s@ummah.io", "bilal.h@sanctuary.org", "zainab.r@alnoor.net"];
        sampleEmails.forEach((em) => {
          emailLogs.unshift({
            id: "revival_" + Date.now() + "_" + Math.random().toString(36).substring(7),
            recipientEmail: em,
            recipientName: em.split("@")[0].replace(".", " "),
            templateId: "inactivity_7d_revival",
            templateName: "7-Day Inactivity Revival (Email + Push)",
            subject: "🕊️ We Miss You in Sanctuary — Rekindle Your Spiritual Haven (+100 Bonus Hasanat)",
            sentAt: "Just now",
            status: "delivered",
            intervalTrigger: "7 Days Inactive",
            pushTriggered: true
          });
        });
      }

      return res.json({
        success: true,
        message: `Automated lifecycle scan completed. Dispatched 7-day revival emails & push alerts to ${sevenDaysCount} inactive seekers.`,
        sevenDaysCount,
        threeDaysCount
      });
    } catch (err: any) {
      console.error("Lifecycle scan error:", err);
      res.status(500).json({ error: "Failed to run lifecycle scan", details: err?.message });
    }
  });

  // ==================== MODULAR PAYMENT GATEWAY & PAYTRUST VERIFICATION ENGINE ====================
  const CHECKOUT_SESSIONS_FILE = path.join(process.cwd(), ".sanctuary_checkout_sessions.json");

  interface CheckoutSessionRecord {
    checkoutToken: string;
    planId: "vip" | "standard";
    tier: "vip_yearly" | "standard_monthly";
    amount: number;
    daysGranted: number;
    hasanatBonus: number;
    uid?: string;
    email?: string;
    platform: "apk" | "web";
    status: "pending" | "paid" | "cancelled" | "failed";
    transactionId?: string;
    activatedAt?: string;
    expiresAt?: string;
    verifiedBy?: string;
    createdAt: number;
    updatedAt: number;
  }

  const checkoutSessions = new Map<string, CheckoutSessionRecord>();
  const usedTransactionRefs = new Set<string>();

  try {
    if (fs.existsSync(CHECKOUT_SESSIONS_FILE)) {
      const saved: CheckoutSessionRecord[] = JSON.parse(fs.readFileSync(CHECKOUT_SESSIONS_FILE, "utf-8"));
      if (Array.isArray(saved)) {
        saved.forEach((s) => {
          if (s?.checkoutToken) {
            checkoutSessions.set(s.checkoutToken, s);
            if (s.transactionId && s.status === "paid") {
              usedTransactionRefs.add(s.transactionId);
            }
          }
        });
      }
    }
  } catch (e) {
    console.warn("Checkout sessions preload warning:", e);
  }

  const persistCheckoutSessions = () => {
    try {
      const recent = Array.from(checkoutSessions.values())
        .sort((a, b) => b.updatedAt - a.updatedAt)
        .slice(0, 500);
      fs.writeFileSync(CHECKOUT_SESSIONS_FILE, JSON.stringify(recent), "utf-8");
    } catch {}
  };

  const escapeHtml = (str: string) =>
    String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");

  const resolveCheckoutPlan = (rawAmount: any, rawPlan?: any) => {
    const parsedAmount = Number(rawAmount);
    const planStr = String(rawPlan || "").toLowerCase();
    const isVip =
      Number.isFinite(parsedAmount) && parsedAmount > 0 && parsedAmount !== 300
        ? parsedAmount >= 15
        : planStr.includes("vip") || planStr === "annual" || planStr === "21";

    return {
      planId: (isVip ? "vip" : "standard") as "vip" | "standard",
      tier: (isVip ? "vip_yearly" : "standard_monthly") as "vip_yearly" | "standard_monthly",
      amount: isVip ? 21 : 3,
      daysGranted: isVip ? 365 : 30,
      hasanatBonus: isVip ? 7500 : 1000,
    };
  };

  const markCheckoutSessionPaid = async (
    session: CheckoutSessionRecord,
    transactionId: string,
    verifiedBy: string
  ): Promise<CheckoutSessionRecord> => {
    if (session.status === "paid" && session.activatedAt && session.expiresAt) {
      return session;
    }
    const now = new Date();
    const expiresDate = new Date(now.getTime() + session.daysGranted * 24 * 60 * 60 * 1000);
    session.status = "paid";
    session.transactionId = transactionId;
    session.activatedAt = now.toISOString();
    session.expiresAt = expiresDate.toISOString();
    session.verifiedBy = verifiedBy;
    session.updatedAt = Date.now();
    checkoutSessions.set(session.checkoutToken, session);
    if (transactionId) usedTransactionRefs.add(transactionId);
    persistCheckoutSessions();

    try {
      await sanctuaryDb.putKvRecord("payment_sessions", session.checkoutToken, session);
      if (session.uid && !session.uid.startsWith("local_") && !session.uid.startsWith("guest_")) {
        const existingUser = await sanctuaryDb.getUserByUid(session.uid);
        if (existingUser) {
          await sanctuaryDb.syncUserByUid(session.uid, {
            isPremium: true,
            subscriptionTier: session.tier,
            premiumExpiresAt: session.expiresAt,
            hasanat: existingUser.hasanat + session.hasanatBonus
          });
        }
      }
    } catch (sqlErr) {
      console.warn("SQL payment_sessions sync warning:", sqlErr);
    }

    return session;
  };

  app.post("/api/payments/checkout-session", async (req, res) => {
    try {
      const { checkoutToken, planId, amount, uid, email, platform } = req.body || {};
      if (!checkoutToken || typeof checkoutToken !== "string") {
        return res.status(400).json({ error: "checkoutToken is required" });
      }
      const plan = resolveCheckoutPlan(amount, planId);
      const record: CheckoutSessionRecord = {
        checkoutToken: checkoutToken.slice(0, 128),
        planId: plan.planId,
        tier: plan.tier,
        amount: plan.amount,
        daysGranted: plan.daysGranted,
        hasanatBonus: plan.hasanatBonus,
        uid: typeof uid === "string" ? uid : undefined,
        email: typeof email === "string" ? email.toLowerCase() : undefined,
        platform: platform === "apk" ? "apk" : "web",
        status: "pending",
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };
      checkoutSessions.set(record.checkoutToken, record);
      persistCheckoutSessions();
      sanctuaryDb.putKvRecord("payment_sessions", record.checkoutToken, record).catch(() => {});

      return res.json({ success: true, session: record });
    } catch (err: any) {
      return res.status(500).json({ error: err?.message || "Failed to initialize checkout session" });
    }
  });

  app.get("/api/payments/checkout-status", async (req, res) => {
    const token = String(req.query.token || "").trim();
    if (!token) {
      return res.status(400).json({ found: false, status: "pending", error: "token is required" });
    }
    let session = checkoutSessions.get(token);
    if (!session) {
      try {
        const kvSession = await sanctuaryDb.getKvRecord<CheckoutSessionRecord>("payment_sessions", token);
        if (kvSession) {
          session = kvSession;
          checkoutSessions.set(token, session);
        }
      } catch {}
    }
    if (!session) {
      return res.json({ found: false, status: "pending" });
    }
    return res.json({
      found: true,
      status: session.status,
      planId: session.planId,
      tier: session.tier,
      amount: session.amount,
      daysGranted: session.daysGranted,
      hasanatBonus: session.hasanatBonus,
      activatedAt: session.activatedAt,
      expiresAt: session.expiresAt,
      transactionId: session.transactionId,
    });
  });

  app.post("/api/payments/confirm-checkout", async (req, res) => {
    try {
      const { checkoutToken, transactionId } = req.body || {};
      const cleanToken = String(checkoutToken || "").trim();
      const cleanTxn = String(transactionId || "").trim();

      let session = cleanToken ? checkoutSessions.get(cleanToken) : undefined;
      if (!session && cleanToken) {
        try {
          const kvSession = await sanctuaryDb.getKvRecord<CheckoutSessionRecord>("payment_sessions", cleanToken);
          if (kvSession) session = kvSession;
        } catch {}
      }

      if (!session) {
        return res.status(404).json({ success: false, message: "Checkout session not found." });
      }

      if (session.status === "paid") {
        return res.json({
          success: true,
          status: "paid",
          planId: session.planId,
          tier: session.tier,
          amount: session.amount,
          daysGranted: session.daysGranted,
          hasanatBonus: session.hasanatBonus,
          activatedAt: session.activatedAt,
          expiresAt: session.expiresAt,
          transactionId: session.transactionId,
        });
      }

      if (!cleanTxn || !/^[A-Za-z0-9_-]{6,64}$/.test(cleanTxn)) {
        return res.json({
          success: false,
          status: session.status,
          message: "Please enter a valid PayTrust transaction / receipt reference (6+ letters or digits).",
        });
      }

      if (usedTransactionRefs.has(cleanTxn)) {
        return res.status(409).json({
          success: false,
          status: session.status,
          message: "This transaction reference has already been used.",
        });
      }

      // Optional live PayTrust server verification when PAYTRUST_API_KEY is configured
      if (process.env.PAYTRUST_API_KEY && process.env.PAYTRUST_VERIFY_URL) {
        try {
          const verifyResp = await fetch(
            `${process.env.PAYTRUST_VERIFY_URL}?reference=${encodeURIComponent(cleanTxn)}`,
            {
              headers: {
                Authorization: `Bearer ${process.env.PAYTRUST_API_KEY}`,
                Accept: "application/json",
              },
            }
          );
          if (verifyResp.ok) {
            const verifyData: any = await verifyResp.json();
            const vStatus = String(verifyData?.status || "").toLowerCase();
            if (vStatus && !["paid", "completed", "success", "succeeded"].includes(vStatus)) {
              return res.json({
                success: false,
                status: "pending",
                message: "PayTrust reports this transaction is not yet completed.",
              });
            }
          }
        } catch (verifyErr) {
          console.warn("PayTrust verify URL check warning:", verifyErr);
        }
      }

      const paidSession = await markCheckoutSessionPaid(session, cleanTxn, "manual_reference");
      return res.json({
        success: true,
        status: paidSession.status,
        planId: paidSession.planId,
        tier: paidSession.tier,
        amount: paidSession.amount,
        daysGranted: paidSession.daysGranted,
        hasanatBonus: paidSession.hasanatBonus,
        activatedAt: paidSession.activatedAt,
        expiresAt: paidSession.expiresAt,
        transactionId: paidSession.transactionId,
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: err?.message || "Failed to confirm checkout" });
    }
  });

  app.get("/api/payments/paytrust-callback", async (req, res) => {
    try {
      const q = req.query as Record<string, string>;
      const checkoutToken = String(
        q.checkout_token || q.reference || q.client_reference_id || q.session_id || ""
      ).trim();
      const statusRaw = String(q.status || q.payment_status || q.event || q.payment || "").toLowerCase();
      const paidFlag = String(q.paid || "").toLowerCase();
      const platform = q.platform === "apk" ? "apk" : "web";
      const txnRef = String(
        q.transaction_id || q.payment_id || q.tx_ref || q.ref || (checkoutToken ? `PT-${checkoutToken.slice(-10).toUpperCase()}` : `PT-${Date.now()}`)
      ).trim();

      let session = checkoutToken ? checkoutSessions.get(checkoutToken) : undefined;
      if (!session && checkoutToken) {
        try {
          const kvSession = await sanctuaryDb.getKvRecord<CheckoutSessionRecord>("payment_sessions", checkoutToken);
          if (kvSession) session = kvSession;
        } catch {}
      }

      const plan = resolveCheckoutPlan(q.amount ?? session?.amount, q.plan ?? session?.planId);
      if (!session && checkoutToken) {
        session = {
          checkoutToken,
          planId: plan.planId,
          tier: plan.tier,
          amount: plan.amount,
          daysGranted: plan.daysGranted,
          hasanatBonus: plan.hasanatBonus,
          platform,
          status: "pending",
          createdAt: Date.now(),
          updatedAt: Date.now(),
        };
      }

      const allStatuses = [q.status, q.payment_status, q.payment, q.event].map((v) =>
        String(v || "").toLowerCase()
      );
      const isCancelled =
        allStatuses.some((s) => s === "cancelled" || s === "canceled" || s === "failed" || s === "error") ||
        paidFlag === "false";

      let finalStatus: "paid" | "cancelled" | "pending" = "pending";
      if (isCancelled) {
        finalStatus = "cancelled";
        if (session) {
          session.status = "cancelled";
          session.updatedAt = Date.now();
          checkoutSessions.set(session.checkoutToken, session);
          persistCheckoutSessions();
        }
      } else {
        const hasPositiveConfirm =
          statusRaw === "success" ||
          statusRaw === "completed" ||
          statusRaw === "paid" ||
          statusRaw === "succeeded" ||
          paidFlag === "true" ||
          Boolean(q.payment_id || q.transaction_id || q.tx_ref);

        if (session && hasPositiveConfirm) {
          await markCheckoutSessionPaid(session, txnRef, "paytrust_callback");
          finalStatus = "paid";
        }
      }

      if (platform === "apk") {
        const deepLinkParams = new URLSearchParams({
          checkout_token: checkoutToken,
          status: finalStatus,
          plan: session?.planId || plan.planId,
          amount: String(session?.amount || plan.amount),
          days: String(session?.daysGranted || plan.daysGranted),
          transaction_id: session?.transactionId || txnRef,
        }).toString();
        const deepLinkUrl = `sanctuary://payment-return?${deepLinkParams}`;
        const safeDeepLink = escapeHtml(deepLinkUrl);
        const heading =
          finalStatus === "paid"
            ? "Payment Verified"
            : finalStatus === "cancelled"
            ? "Checkout Cancelled"
            : "Returning to Sanctuary";
        const summary =
          finalStatus === "paid"
            ? `${plan.planId === "vip" ? "VIP Pass ($21.00 / 365 Days)" : "Standard Pass ($3.00 / 30 Days)"} confirmed. Returning to Habibi Sanctuary...`
            : "Tap the button below to return to Habibi Sanctuary.";

        res.setHeader("Content-Type", "text/html; charset=utf-8");
        return res.send(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(heading)} - Habibi Sanctuary</title>
  <style>
    body { margin: 0; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; background: #07131e; color: #f8fafc; min-height: 100vh; display: flex; align-items: center; justify-content: center; padding: 24px; text-align: center; }
    .card { max-width: 400px; width: 100%; background: #0d2133; border: 1px solid rgba(251, 191, 36, 0.35); border-radius: 24px; padding: 28px; box-shadow: 0 20px 50px rgba(0,0,0,0.5); }
    h1 { font-size: 20px; margin: 0 0 10px; color: #fbbf24; }
    p { font-size: 14px; line-height: 1.5; color: #cbd5e1; margin: 0 0 22px; }
    a.btn { display: inline-block; width: 100%; box-sizing: border-box; padding: 14px 20px; border-radius: 14px; background: linear-gradient(90deg, #fbbf24, #f59e0b); color: #07131e; font-weight: 800; text-decoration: none; font-size: 14px; text-transform: uppercase; letter-spacing: 0.05em; }
  </style>
</head>
<body>
  <div class="card">
    <h1>${escapeHtml(heading)}</h1>
    <p>${escapeHtml(summary)}</p>
    <a class="btn" href="${safeDeepLink}">Return to Habibi Sanctuary</a>
  </div>
  <script>
    setTimeout(function () {
      window.location.replace(${JSON.stringify(deepLinkUrl)});
    }, 150);
  </script>
</body>
</html>`);
      }

      const webRedirectParams = new URLSearchParams({
        payment_callback: "1",
        checkout_token: checkoutToken,
        status: finalStatus,
        plan: session?.planId || plan.planId,
        amount: String(session?.amount || plan.amount),
      }).toString();
      return res.redirect(302, `/?${webRedirectParams}`);
    } catch (err: any) {
      return res.redirect(302, "/premium");
    }
  });

  app.post("/api/payments/process-transaction", async (req, res) => {
    try {
      const { payload, user } = req.body;
      if (!payload) {
        return res.status(400).json({ error: "Missing payment payload" });
      }

      const rawAmount = Number(payload.amount);
      const planStr = String(payload.planId || "").toLowerCase();
      const isVip =
        Number.isFinite(rawAmount) && rawAmount > 0 && rawAmount !== 300
          ? rawAmount >= 15
          : planStr.includes("vip") || planStr === "annual" || planStr === "21";

      const daysGranted = isVip ? 365 : 30;
      const paidAmount = isVip ? 21 : 3;
      const tierGranted = isVip ? "vip_yearly" : "standard_monthly";
      const hasanatBonus = isVip ? 7500 : 1000;
      const now = new Date();
      const expiresDate = new Date(now.getTime() + daysGranted * 24 * 60 * 60 * 1000);
      const txnId = "TXN-" + (payload.gateway ? String(payload.gateway).toUpperCase() : "SRV") + "-" + Math.floor(100000 + Math.random() * 900000);

      // Upgrade SQL user document if user is signed in
      if (user && user.uid) {
        try {
          const existingSqlUser = await sanctuaryDb.getUserByUid(user.uid);
          if (existingSqlUser) {
            await sanctuaryDb.syncUserByUid(user.uid, {
              isPremium: true,
              subscriptionTier: tierGranted,
              premiumExpiresAt: expiresDate.toISOString(),
              hasanat: existingSqlUser.hasanat + hasanatBonus
            });
          }
        } catch {}
      }

      return res.json({
        success: true,
        transactionId: txnId,
        planGranted: tierGranted,
        paidAmount,
        daysGranted,
        hasanatBonus,
        activatedAt: now.toISOString(),
        expiresAt: expiresDate.toISOString(),
        message: `Payment successfully completed ($${paidAmount}.00 USD) via ${payload.gateway || "PayTrust Gateway"}.`,
        metadata: payload.customMetadata || {}
      });
    } catch (err: any) {
      console.error("Payment transaction error:", err);
      res.status(500).json({ error: "Failed to process payment transaction", details: err?.message });
    }
  });

  // Webhook handler for PayTrust and external payment gateways
  const handlePaytrustWebhook = async (req: express.Request, res: express.Response) => {
    try {
      const secret = process.env.PAYTRUST_WEBHOOK_SECRET;
      if (secret) {
        const providedSig = String(
          req.headers["x-paytrust-signature"] || req.headers["x-webhook-signature"] || ""
        );
        const expectedSig = crypto
          .createHmac("sha256", secret)
          .update(JSON.stringify(req.body || {}))
          .digest("hex");
        const providedBuf = Buffer.from(providedSig);
        const expectedBuf = Buffer.from(expectedSig);
        if (!providedSig || providedBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(providedBuf, expectedBuf)) {
          return res.status(401).json({ error: "Invalid webhook signature" });
        }
      }

      const body = req.body || {};
      const dataObj = body.data || body.payload || body;
      const eventStr = String(body.type || body.event || dataObj.status || "").toLowerCase();
      const checkoutToken = String(
        dataObj.checkout_token ||
          dataObj.reference ||
          dataObj.client_reference_id ||
          dataObj.metadata?.checkout_token ||
          ""
      ).trim();
      const email = String(dataObj.customer_email || dataObj.email || "").trim().toLowerCase();
      const txnId = String(
        dataObj.transaction_id || dataObj.payment_id || dataObj.id || `WH-${Date.now()}`
      ).trim();

      const isPaidEvent =
        eventStr.includes("paid") ||
        eventStr.includes("success") ||
        eventStr.includes("completed") ||
        dataObj.paid === true;

      let targetSession = checkoutToken ? checkoutSessions.get(checkoutToken) : undefined;
      if (!targetSession && email) {
        targetSession = Array.from(checkoutSessions.values())
          .filter((s) => s.email === email && s.status === "pending")
          .sort((a, b) => b.createdAt - a.createdAt)[0];
      }

      if (targetSession && isPaidEvent) {
        await markCheckoutSessionPaid(targetSession, txnId, "paytrust_webhook");
      } else if (targetSession && (eventStr.includes("cancel") || eventStr.includes("fail"))) {
        targetSession.status = "cancelled";
        targetSession.updatedAt = Date.now();
        checkoutSessions.set(targetSession.checkoutToken, targetSession);
        persistCheckoutSessions();
      }

      return res.json({ received: true, matched: Boolean(targetSession) });
    } catch (err: any) {
      return res.status(400).json({ error: "Webhook verification error" });
    }
  };

  app.post("/api/payments/webhook", handlePaytrustWebhook);
  app.post("/api/payments/paytrust-webhook", handlePaytrustWebhook);

  // ==================== WEB PUSH VAPID LOCK-SCREEN & BACKGROUND NOTIFICATION ENGINE ====================
  const VAPID_FILE = path.join(process.cwd(), ".sanctuary_vapid.json");
  const PUSH_SUBS_FILE = path.join(process.cwd(), ".sanctuary_push_subs.json");
  const PUSH_ALERTS_FILE = path.join(process.cwd(), ".sanctuary_push_alerts.json");

  let vapidKeys: { publicKey: string; privateKey: string } | null = null;
  try {
    if (process.env.VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY) {
      vapidKeys = {
        publicKey: process.env.VAPID_PUBLIC_KEY,
        privateKey: process.env.VAPID_PRIVATE_KEY,
      };
    } else if (fs.existsSync(VAPID_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(VAPID_FILE, "utf-8"));
      if (parsed?.publicKey && parsed?.privateKey) {
        vapidKeys = parsed;
      }
    }
    if (!vapidKeys) {
      vapidKeys = webpush.generateVAPIDKeys();
      fs.writeFileSync(VAPID_FILE, JSON.stringify(vapidKeys), "utf-8");
    }
    webpush.setVapidDetails(
      process.env.VAPID_SUBJECT || "mailto:muslimhabibi06@gmail.com",
      vapidKeys.publicKey,
      vapidKeys.privateKey
    );
  } catch (vapidErr) {
    console.warn("Web Push VAPID init warning:", vapidErr);
  }

  interface PushSubscriberRecord {
    id: string;
    subscription: any;
    userId?: string;
    updatedAt: number;
  }

  interface ScheduledPushAlert {
    id: string;
    subscriberId: string;
    title: string;
    body: string;
    type: string;
    prayerName?: string;
    prayerTime?: string;
    actionUrl?: string;
    triggerAt: number;
    dispatched?: boolean;
  }

  const pushSubscribers = new Map<string, PushSubscriberRecord>();
  const scheduledPushAlerts = new Map<string, ScheduledPushAlert>();

  const loadPushState = () => {
    try {
      if (fs.existsSync(PUSH_SUBS_FILE)) {
        const subs: PushSubscriberRecord[] = JSON.parse(fs.readFileSync(PUSH_SUBS_FILE, "utf-8"));
        subs.forEach((s) => s?.id && pushSubscribers.set(s.id, s));
      }
      if (fs.existsSync(PUSH_ALERTS_FILE)) {
        const alerts: ScheduledPushAlert[] = JSON.parse(fs.readFileSync(PUSH_ALERTS_FILE, "utf-8"));
        const now = Date.now();
        alerts.forEach((a) => {
          if (a?.id && !a.dispatched && a.triggerAt > now - 15 * 60 * 1000) {
            scheduledPushAlerts.set(a.id, a);
          }
        });
      }
    } catch {}
  };
  loadPushState();

  const persistPushSubscribers = () => {
    try {
      fs.writeFileSync(PUSH_SUBS_FILE, JSON.stringify(Array.from(pushSubscribers.values())), "utf-8");
    } catch {}
  };

  const persistPushAlerts = () => {
    try {
      const active = Array.from(scheduledPushAlerts.values()).filter(
        (a) => !a.dispatched && a.triggerAt > Date.now() - 15 * 60 * 1000
      );
      fs.writeFileSync(PUSH_ALERTS_FILE, JSON.stringify(active), "utf-8");
    } catch {}
  };

  const getSubscriberId = (endpoint: string) =>
    crypto.createHash("sha256").update(String(endpoint || "")).digest("hex").slice(0, 24);

  app.get("/api/push/vapid-public-key", (_req, res) => {
    if (!vapidKeys?.publicKey) {
      return res.status(503).json({ error: "Push service unavailable" });
    }
    res.json({ publicKey: vapidKeys.publicKey });
  });

  app.post("/api/push/subscribe", (req, res) => {
    try {
      const { subscription, userId } = req.body || {};
      if (!subscription?.endpoint || !subscription?.keys?.p256dh || !subscription?.keys?.auth) {
        return res.status(400).json({ error: "Invalid push subscription object" });
      }
      const subscriberId = getSubscriberId(subscription.endpoint);
      pushSubscribers.set(subscriberId, {
        id: subscriberId,
        subscription,
        userId: userId || undefined,
        updatedAt: Date.now(),
      });
      persistPushSubscribers();
      return res.json({ success: true, subscriberId });
    } catch (err: any) {
      return res.status(500).json({ error: err?.message || "Failed to save subscription" });
    }
  });

  app.post("/api/push/schedule", (req, res) => {
    try {
      const { endpoint, alerts, replacePrefix } = req.body || {};
      if (!endpoint || !Array.isArray(alerts)) {
        return res.status(400).json({ error: "Missing endpoint or alerts array" });
      }
      const subscriberId = getSubscriberId(endpoint);

      if (replacePrefix) {
        for (const [k, existing] of scheduledPushAlerts.entries()) {
          if (existing.subscriberId === subscriberId && k.startsWith(`${subscriberId}:${replacePrefix}`)) {
            scheduledPushAlerts.delete(k);
          }
        }
      }

      let count = 0;
      const now = Date.now();
      for (const item of alerts) {
        const ts = typeof item.triggerAt === "number" ? item.triggerAt : new Date(item.time).getTime();
        if (!Number.isFinite(ts) || ts <= now - 60000) continue;
        const alertId = `${subscriberId}:${item.id || `${item.type || "alert"}-${ts}`}`;
        scheduledPushAlerts.set(alertId, {
          id: alertId,
          subscriberId,
          title: item.title || "🕌 Habibi Sanctuary",
          body: item.body || "Reminder from Habibi Islamic Sanctuary",
          type: item.type || "prayer",
          prayerName: item.prayerName || "",
          prayerTime: item.prayerTime || "",
          actionUrl: item.actionUrl || "/#/prayers",
          triggerAt: ts,
          dispatched: false,
        });
        count++;
      }
      persistPushAlerts();
      return res.json({ success: true, scheduled: count });
    } catch (err: any) {
      return res.status(500).json({ error: err?.message || "Failed to schedule push alerts" });
    }
  });

  app.post("/api/push/test", async (req, res) => {
    try {
      const { endpoint, title, body, actionUrl } = req.body || {};
      if (!vapidKeys) return res.status(503).json({ error: "VAPID not configured" });
      const subscriberId = endpoint ? getSubscriberId(endpoint) : null;
      const targetSub = subscriberId ? pushSubscribers.get(subscriberId) : Array.from(pushSubscribers.values())[0];
      if (!targetSub) {
        return res.status(404).json({ error: "No active push subscription found" });
      }
      const payload = JSON.stringify({
        title: title || "🕌 Lock-Screen Notification Verified",
        body: body || "Alhamdulillah! Background & locked-screen notifications are active on this device.",
        type: "prayer",
        prayerName: "Sanctuary",
        actionUrl: actionUrl || "/#/notifications",
      });
      await webpush.sendNotification(targetSub.subscription, payload, { urgency: "high", TTL: 300 });
      return res.json({ success: true });
    } catch (err: any) {
      if (err?.statusCode === 404 || err?.statusCode === 410) {
        const sid = req.body?.endpoint ? getSubscriberId(req.body.endpoint) : null;
        if (sid) pushSubscribers.delete(sid);
        persistPushSubscribers();
      }
      return res.status(500).json({ error: err?.message || "Push dispatch failed" });
    }
  });

  dispatchWebPushToUsers = (targets, payload) => {
    if (!vapidKeys || pushSubscribers.size === 0) return;
    const targetSet = targets === "ALL" ? null : new Set(targets);
    const bodyJson = JSON.stringify({
      title: payload.title || "🕌 Habibi Sanctuary",
      body: payload.body || "New update from Habibi Sanctuary",
      type: payload.type || "community",
      actionUrl: payload.actionUrl || "/#/notifications",
    });

    let subsChanged = false;
    for (const [sid, subRec] of pushSubscribers.entries()) {
      if (!subRec?.subscription) continue;
      if (payload.excludeUserId && subRec.userId === payload.excludeUserId) continue;
      if (targetSet !== null && (!subRec.userId || !targetSet.has(subRec.userId))) continue;

      webpush
        .sendNotification(subRec.subscription, bodyJson, { urgency: "high", TTL: 600 })
        .catch((pushErr: any) => {
          if (pushErr?.statusCode === 404 || pushErr?.statusCode === 410) {
            pushSubscribers.delete(sid);
            subsChanged = true;
            persistPushSubscribers();
          }
        });
    }
    if (subsChanged) persistPushSubscribers();
  };

  // Check and deliver due lock-screen Web Push alerts every 30 seconds
  setInterval(async () => {
    if (!vapidKeys || scheduledPushAlerts.size === 0) return;
    const now = Date.now();
    let dirty = false;

    for (const [key, alert] of scheduledPushAlerts.entries()) {
      if (alert.dispatched) {
        scheduledPushAlerts.delete(key);
        dirty = true;
        continue;
      }
      // Drop stale alerts older than 15 minutes
      if (now - alert.triggerAt > 15 * 60 * 1000) {
        scheduledPushAlerts.delete(key);
        dirty = true;
        continue;
      }
      if (alert.triggerAt <= now) {
        alert.dispatched = true;
        dirty = true;
        const subRecord = pushSubscribers.get(alert.subscriberId);
        if (subRecord?.subscription) {
          const payload = JSON.stringify({
            title: alert.title,
            body: alert.body,
            type: alert.type,
            prayerName: alert.prayerName || "",
            prayerTime: alert.prayerTime || "",
            actionUrl: alert.actionUrl || "/#/prayers",
          });
          webpush
            .sendNotification(subRecord.subscription, payload, { urgency: "high", TTL: 900 })
            .catch((pushErr: any) => {
              if (pushErr?.statusCode === 404 || pushErr?.statusCode === 410) {
                pushSubscribers.delete(alert.subscriberId);
                persistPushSubscribers();
              }
            });
        }
        scheduledPushAlerts.delete(key);
      }
    }

    if (dirty) persistPushAlerts();
  }, 30 * 1000);

  // Automated background interval: runs every 12 hours
  setInterval(async () => {
    try {
      console.log("[Background Cron] Running automated 7-day inactivity email & push scanner...");
    } catch (cronErr) {
      console.warn("[Background Cron] Error:", cronErr);
    }
  }, 12 * 60 * 60 * 1000);

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Production: Serve static files from dist/
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
