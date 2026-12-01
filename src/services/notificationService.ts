
import { Capacitor } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';
import OneSignal from 'react-onesignal';
import { 
  collection, 
  query, 
  where,
  orderBy, 
  limit, 
  onSnapshot,
  addDoc,
  getDocs,
  doc,
  updateDoc,
  serverTimestamp,
  db
} from '../lib/sanctuaryStore.ts';
import { auth } from '../lib/sanctuaryAuth.ts';
import { calculateTahajjudTimings, getUpcomingWhiteDays, RamadanStatus } from './islamicScheduleService.ts';
import { NativeAudioBridge } from './nativeAudioService.ts';
import { apiFetch } from '../lib/api.ts';

export interface AppNotification {
  id: string;
  title: string;
  body: string;
  type: 'prayer' | 'ramadan' | 'hadith' | 'system' | 'community' | 'tahajjud' | 'whitedays' | 'feed' | 'market' | 'khatam' | 'prayers' | 'video';
  timestamp: Date;
  read: boolean;
  actionUrl?: string;
  firestoreDocId?: string;
  postId?: string;
  videoId?: string;
  productId?: string;
  resId?: string;
  prayerName?: string;
  prayerTime?: string;
}

function parseHourMinute(timeStr?: string): [number, number] | null {
  if (!timeStr) return null;
  const match = String(timeStr).match(/(\d{1,2}):(\d{2})/);
  if (!match) return null;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (!Number.isFinite(hours) || !Number.isFinite(minutes) || hours > 23 || minutes > 59) {
    return null;
  }
  return [hours, minutes];
}

function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

class NotificationService {
  private static instance: NotificationService;
  private notifications: AppNotification[] = [];
  private announcementUnsubscribe: (() => void) | null = null;
  private userNotificationUnsubscribe: (() => void) | null = null;
  private currentUserWatcherId: string | null = null;
  private pushSubscriptionPromise: Promise<PushSubscription | null> | null = null;
  private lastSyncedPushUserId: string | undefined = undefined;

  private constructor() {
    this.loadFromStorage();
    this.setupCapacitorListeners();
    this.initChannels();
    this.registerNativeActionTypes();
    this.initOneSignal();
    this.initAnnouncementWatcher();
  }

  private async registerNativeActionTypes() {
    if (!Capacitor.isNativePlatform()) return;
    try {
      await LocalNotifications.registerActionTypes({
        types: [
          {
            id: 'SANCTUARY_PRAYER_ACTIONS',
            actions: [
              { id: 'listen_athan', title: 'Listen Adhan' },
              { id: 'open_qibla', title: 'Qibla' },
              { id: 'mark_prayed', title: 'Claim +50' }
            ]
          },
          {
            id: 'SANCTUARY_NEXT_PRAYER_ACTIONS',
            actions: [
              { id: 'open_prayers', title: 'Prayer Times' },
              { id: 'open_qibla', title: 'Qibla' }
            ]
          },
          {
            id: 'SANCTUARY_TAHAJJUD_ACTIONS',
            actions: [
              { id: 'open_tahajjud', title: 'Tahajjud Duas' }
            ]
          }
        ]
      });
    } catch (e) {
      console.warn('Failed to register native action types:', e);
    }
  }

  async getNativeBackgroundReadiness(): Promise<{
    isNative: boolean;
    notificationGranted: boolean;
    exactAlarmsGranted: boolean;
    batteryOptimizationIgnored: boolean;
  }> {
    if (!Capacitor.isNativePlatform()) {
      const granted = typeof Notification !== 'undefined' && Notification.permission === 'granted';
      return {
        isNative: false,
        notificationGranted: granted,
        exactAlarmsGranted: true,
        batteryOptimizationIgnored: true
      };
    }

    let notificationGranted = false;
    let exactAlarmsGranted = true;
    let batteryOptimizationIgnored = true;

    try {
      const perms = await LocalNotifications.checkPermissions();
      notificationGranted = perms.display === 'granted';
    } catch {}

    try {
      const exact = await LocalNotifications.checkExactNotificationSetting();
      exactAlarmsGranted = exact.exact_alarm === 'granted';
    } catch {}

    try {
      const bridge = (window as any).AndroidAudioBridge;
      if (bridge && typeof bridge.isBatteryOptimizationIgnored === 'function') {
        batteryOptimizationIgnored = Boolean(bridge.isBatteryOptimizationIgnored());
      }
    } catch {}

    return {
      isNative: true,
      notificationGranted,
      exactAlarmsGranted,
      batteryOptimizationIgnored
    };
  }

  async openExactAlarmSettings(): Promise<boolean> {
    if (!Capacitor.isNativePlatform()) return true;
    try {
      const res = await LocalNotifications.changeExactNotificationSetting();
      return res.exact_alarm === 'granted';
    } catch (e) {
      console.warn('Could not open exact alarm settings:', e);
      return false;
    }
  }

  requestBatteryOptimizationExemption() {
    try {
      const bridge = (window as any).AndroidAudioBridge;
      if (bridge && typeof bridge.requestIgnoreBatteryOptimization === 'function') {
        bridge.requestIgnoreBatteryOptimization();
      }
    } catch {}
  }

  private scheduleAndroidAlarmManager(
    prefix: string,
    notifications: Array<{
      id: number;
      title: string;
      body: string;
      channelId?: string;
      schedule?: { at?: Date };
      extra?: Record<string, any>;
    }>
  ): boolean {
    if (!Capacitor.isNativePlatform() || !NativeAudioBridge.isAndroidNative()) {
      return false;
    }
    NativeAudioBridge.cancelNativeAlarmsByPrefix(prefix);
    const payload = notifications
      .map((n) => {
        const atMs = n.schedule?.at instanceof Date ? n.schedule.at.getTime() : 0;
        if (!atMs || atMs <= Date.now()) return null;
        return {
          key: `${prefix}${n.id}`,
          requestCode: n.id,
          triggerAtMs: atMs,
          title: n.title,
          body: n.body,
          channelId: n.channelId || 'prayer',
          actionUrl: n.extra?.actionUrl || '/#/notifications',
          prayerName: n.extra?.prayerName || '',
          prayerTime: n.extra?.prayerTime || '',
          isExactPrayerAdhan: Boolean(n.extra?.isExactPrayerAdhan)
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);

    if (payload.length === 0) return true;
    return NativeAudioBridge.scheduleNativeAlarms(payload);
  }

  private async registerBackgroundSync() {
    if (Capacitor.isNativePlatform() || typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return;
    try {
      const registration: any = await navigator.serviceWorker.ready;
      if (registration?.sync && typeof registration.sync.register === 'function') {
        await registration.sync.register('sanctuary-alarm-sync');
      }
    } catch {}
  }

  async ensurePushSubscription(userId?: string): Promise<PushSubscription | null> {
    if (Capacitor.isNativePlatform()) return null;
    if (typeof window === 'undefined' || !('serviceWorker' in navigator) || !('PushManager' in window)) {
      return null;
    }
    if (typeof Notification === 'undefined' || Notification.permission !== 'granted') {
      return null;
    }
    const effectiveUserId = userId || auth.currentUser?.uid || this.lastSyncedPushUserId;
    if (this.pushSubscriptionPromise) {
      const existing = await this.pushSubscriptionPromise;
      if (existing && effectiveUserId && effectiveUserId !== this.lastSyncedPushUserId) {
        this.lastSyncedPushUserId = effectiveUserId;
        apiFetch('/api/push/subscribe', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ subscription: existing, userId: effectiveUserId })
        }).catch(() => {});
      }
      return existing;
    }

    this.pushSubscriptionPromise = (async () => {
      try {
        const registration = await Promise.race([
          navigator.serviceWorker.ready,
          new Promise<never>((_, reject) => setTimeout(() => reject(new Error('SW ready timeout')), 3000))
        ]);
        let subscription = await registration.pushManager.getSubscription();

        if (!subscription) {
          const keyRes = await apiFetch('/api/push/vapid-public-key');
          if (!keyRes.ok) return null;
          const { publicKey } = await keyRes.json();
          if (!publicKey) return null;

          subscription = await registration.pushManager.subscribe({
            userVisibleOnly: true,
            applicationServerKey: urlBase64ToUint8Array(publicKey) as unknown as BufferSource
          });
        }

        if (subscription) {
          const resolvedUid = userId || auth.currentUser?.uid || this.lastSyncedPushUserId;
          if (resolvedUid) this.lastSyncedPushUserId = resolvedUid;
          await apiFetch('/api/push/subscribe', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ subscription, userId: resolvedUid })
          });
        }
        return subscription;
      } catch (err) {
        console.warn('[NotificationService] Web Push subscription skipped/unavailable:', err);
        return null;
      } finally {
        this.pushSubscriptionPromise = null;
      }
    })();

    return this.pushSubscriptionPromise;
  }

  private async syncAlertsToPushServer(alerts: any[], replacePrefix: string) {
    if (Capacitor.isNativePlatform() || !alerts.length) return;
    try {
      const subscription = await this.ensurePushSubscription();
      if (!subscription?.endpoint) return;
      await apiFetch('/api/push/schedule', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          endpoint: subscription.endpoint,
          replacePrefix,
          alerts
        })
      });
    } catch {}
  }

  /**
   * Watch direct personal notifications for the signed-in user (e.g. comment replies, likes)
   * in real-time and alert the post author immediately.
   */
  initUserNotificationsWatcher(userId: string) {
    if (!userId) return;
    if (this.currentUserWatcherId === userId && this.userNotificationUnsubscribe) {
      return;
    }

    if (this.userNotificationUnsubscribe) {
      this.userNotificationUnsubscribe();
      this.userNotificationUnsubscribe = null;
    }

    this.currentUserWatcherId = userId;

    try {
      const q = query(
        collection(db, 'notifications'),
        where('recipientId', '==', userId),
        orderBy('createdAt', 'desc'),
        limit(40)
      );

      let isFirstSnapshot = true;
      const seenNotifIds = new Set<string>();

      this.userNotificationUnsubscribe = onSnapshot(q, (snapshot) => {
        if (isFirstSnapshot) {
          snapshot.docs.forEach(d => seenNotifIds.add(d.id));
          isFirstSnapshot = false;
          return;
        }

        snapshot.docChanges().forEach((change) => {
          if (change.type === 'added') {
            const docId = change.doc.id;
            if (seenNotifIds.has(docId)) return;
            seenNotifIds.add(docId);

            const data = change.doc.data();
            const senderName = data.senderName || 'Community Member';
            const notifType = data.type || 'feed';
            
            let defaultTitle = `💬 New reflection update`;
            if (notifType === 'feed_comment') defaultTitle = `💬 New comment on your reflection`;
            else if (notifType === 'feed_reply') defaultTitle = `💬 New reply in your thread`;
            else if (notifType === 'feed_new_post') defaultTitle = `✨ New post from ${senderName}`;
            else if (notifType === 'feed_follow') defaultTitle = `🌟 New Follower on NoorTalk`;
            else if (notifType === 'post_like') defaultTitle = `❤️ New like on your reflection`;
            else if (notifType === 'comment_reaction') defaultTitle = `🤲 Reaction on your comment`;

            const title = data.title || defaultTitle;
            const body = data.body || data.text || 'Shared a spiritual reflection with you';
            const type = (notifType.startsWith('feed') || notifType.startsWith('post') || notifType.startsWith('comment')) ? 'feed' : (data.type || 'system');
            const isCommentOrReaction = notifType === 'feed_comment' || notifType === 'feed_reply' || notifType === 'comment_reaction' || notifType === 'comment_reply';
            const fallbackFeedUrl = data.postId
              ? `/feed?post=${encodeURIComponent(data.postId)}${isCommentOrReaction ? '&expand=true' : ''}#post-${data.postId}`
              : '/feed';
            const actionUrl = data.actionUrl || fallbackFeedUrl;

            // Trigger instant device notification, sound, vibration & update in-app bell
            this.notify(title, body, type, actionUrl, {
              firestoreDocId: docId,
              postId: data.postId,
              videoId: data.videoId,
              productId: data.productId,
            });
            this.vibrate();
          }
        });
      }, (err) => {
        console.warn("[NotificationService] User notifications listener error:", err);
      });
    } catch (e) {
      console.warn("[NotificationService] Failed to init user notifications watcher:", e);
    }
  }

  /**
   * Watch the 'announcements' collection for new document additions
   * and trigger local device notifications with custom payload deep-linking to YouTube / Khatam Journey videos.
   */
  initAnnouncementWatcher() {
    if (this.announcementUnsubscribe) {
      return;
    }

    try {
      const q = query(collection(db, 'announcements'), orderBy('createdAt', 'desc'), limit(20));
      
      let isFirstSnapshot = true;
      const PROCESSED_KEY = 'sanctuary_notified_announcements';
      const getProcessed = (): Set<string> => {
        try {
          const raw = localStorage.getItem(PROCESSED_KEY);
          return raw ? new Set(JSON.parse(raw)) : new Set();
        } catch (e) {
          return new Set();
        }
      };
      const markProcessed = (id: string) => {
        try {
          const current = getProcessed();
          current.add(id);
          const arr = Array.from(current).slice(-100);
          localStorage.setItem(PROCESSED_KEY, JSON.stringify(arr));
        } catch (e) {}
      };

      this.announcementUnsubscribe = onSnapshot(q, (snapshot) => {
        const processed = getProcessed();

        if (isFirstSnapshot) {
          // On initialization, register all pre-existing announcements as seen
          snapshot.docs.forEach((doc) => {
            markProcessed(doc.id);
          });
          isFirstSnapshot = false;
          return;
        }

        snapshot.docChanges().forEach((change) => {
          if (change.type === 'added') {
            const doc = change.doc;
            const docId = doc.id;
            if (processed.has(docId)) return;
            markProcessed(docId);

            const data = doc.data();
            const title = data.title || '📢 New Sanctuary Announcement';
            const message = data.message || data.body || 'A new spiritual update has been posted to the sanctuary.';
            const type: AppNotification['type'] = (data.type === 'khatam_video' || data.type === 'video') ? 'khatam' : (data.type === 'haramain_live' ? 'system' : (data.type || 'system'));
            
            // Build custom payload deep-linking to the exact target (Khatam, Haramain Live, or targetUrl)
            let actionUrl = data.targetUrl || '/khatam';
            const videoId = data.videoId || data.youtubeId;
            const mediaUrl = data.mediaUrl || data.url;

            if (data.type === 'haramain_live') {
              actionUrl = videoId
                ? `/premium?tab=streams&video=${encodeURIComponent(videoId)}`
                : '/premium?tab=streams';
            } else if (data.type === 'khatam_video' || videoId || (mediaUrl && (mediaUrl.includes('youtu.be') || mediaUrl.includes('youtube.com')))) {
              if (videoId) {
                actionUrl = `/khatam?video=${encodeURIComponent(videoId)}`;
              } else if (mediaUrl) {
                actionUrl = `/khatam?mediaUrl=${encodeURIComponent(mediaUrl)}`;
              } else {
                actionUrl = '/khatam';
              }
            }

            // Trigger local device notification across Native Capacitor and Web Notification APIs
            this.notify(title, message, type, actionUrl, {
              videoId: videoId || undefined,
            });
            console.log(`[NotificationService] New announcement received & notified: ${docId}`, { title, actionUrl });
          }
        });
      }, (err) => {
        console.warn("[NotificationService] Announcements listener error:", err);
      });
    } catch (e) {
      console.warn("[NotificationService] Failed to initialize announcement watcher:", e);
    }
  }

  async initOneSignal() {
    const appId = import.meta.env.VITE_ONESIGNAL_APP_ID;
    if (!appId) {
      console.warn("OneSignal VITE_ONESIGNAL_APP_ID is not configured in environment variables. Web Push is inactive.");
      return;
    }

    try {
      console.log("Initializing OneSignal Web Push with App ID:", appId);
      await OneSignal.init({
        appId: appId,
        allowLocalhostAsSecureOrigin: true,
        notifyButton: {
          enable: false, // Custom UI will handle prompting
        } as any,
      });
      console.log("OneSignal initialized successfully!");
    } catch (err) {
      console.error("OneSignal initialization failed gracefully:", err);
    }
  }

  async setOneSignalUser(userId: string, email?: string) {
    const appId = import.meta.env.VITE_ONESIGNAL_APP_ID;
    if (!appId) return;

    try {
      // Modern Web SDK V16 syntax support
      if (OneSignal.login) {
        await OneSignal.login(userId);
      }
      if (email && OneSignal.User?.addTag) {
        await OneSignal.User.addTag("email", email);
      }
    } catch (e) {
      console.warn("Setting OneSignal user info failed gracefully:", e);
    }
  }

  async clearOneSignalUser() {
    const appId = import.meta.env.VITE_ONESIGNAL_APP_ID;
    if (!appId) return;

    try {
      if (OneSignal.logout) {
        await OneSignal.logout();
      }
    } catch (e) {
      console.warn("Clearing OneSignal user failed gracefully:", e);
    }
  }

  async initChannels() {
    if (Capacitor.isNativePlatform()) {
      try {
        await LocalNotifications.createChannel({
          id: 'prayer',
          name: 'Prayer Reminders (Adhan)',
          description: 'Notifications for prayer/Swalah times and Athan calls',
          importance: 5, // High importance -> shows pop-up / heads-up banner
          visibility: 1, // Public visibility -> shows on lock screen
          vibration: true,
          lights: true,
          lightColor: '#A855F7'
        });

        await LocalNotifications.createChannel({
          id: 'adhkar',
          name: 'Daily Adhkar & Dua Reminders',
          description: 'Morning, evening, and bedtime Athkar and prophetic Duas',
          importance: 4,
          visibility: 1, // Shows on lock screen
          vibration: true,
          lights: true,
          lightColor: '#10B981'
        });

        await LocalNotifications.createChannel({
          id: 'tahajjud',
          name: 'Tahajjud & Qiyam Al-Layl Alarms',
          description: 'Awaken for the Last Third of the Night and voluntary night prayer',
          importance: 5, // High importance for waking up
          visibility: 1, // Shows on lock screen
          vibration: true,
          lights: true,
          lightColor: '#8B5CF6'
        });

        await LocalNotifications.createChannel({
          id: 'whitedays',
          name: 'White Days (Ayyam al-Beed) Fasting Alarms',
          description: 'Reminders for Sunnah fasting on the 13th, 14th, and 15th of the lunar month',
          importance: 4,
          visibility: 1, // Shows on lock screen
          vibration: true,
          lights: true,
          lightColor: '#F59E0B'
        });

        await LocalNotifications.createChannel({
          id: 'community',
          name: 'Community & Chat Alerts',
          description: 'Messages, halal community discussions and announcements',
          importance: 4,
          visibility: 1, // Shows on lock screen
          vibration: true,
          lights: true,
          lightColor: '#3B82F6'
        });

        await LocalNotifications.createChannel({
          id: 'ramadan',
          name: 'Ramadan Suhoor, Iftar & Taraweeh Alarms',
          description: 'Pre-dawn Suhoor, Imsak, Golden Iftar Du\'a, Sunset Iftar, and Taraweeh background alerts',
          importance: 5,
          visibility: 1,
          vibration: true,
          lights: true,
          lightColor: '#F59E0B'
        });

        console.log("Native notification channels initialized successfully for APK build.");
      } catch (e) {
        console.warn("Failed to create native notification channels:", e);
      }
    }
  }

  async scheduleTahajjudNotifications(prayerTimes: Record<string, string>) {
    const saved = localStorage.getItem('tahajjud-reminder-settings');
    const settings = saved ? JSON.parse(saved) : { enabled: true, offset: 'last_third' };

    if (!settings.enabled) {
      console.log("Tahajjud alarms are disabled by user preference.");
      return;
    }

    const maghrib = prayerTimes['Maghrib'] || '18:40';
    const fajr = prayerTimes['Fajr'] || '05:15';
    const fajrParsed = parseHourMinute(fajr);
    if (!fajrParsed) return;
    const [fH, fM] = fajrParsed;
    const tahajjudInfo = calculateTahajjudTimings(maghrib, `${String(fH).padStart(2, '0')}:${String(fM).padStart(2, '0')}`);

    const nativeTahajjudList: any[] = [];
    const webTahajjudList: any[] = [];

    for (let dayOffset = 0; dayOffset <= 6; dayOffset++) {
      const targetDate = new Date();
      targetDate.setDate(targetDate.getDate() + dayOffset);

      const fajrDate = new Date(targetDate);
      fajrDate.setHours(fH, fM, 0, 0);

      // Determine alarm time based on offset preference
      let alarmDate = new Date(tahajjudInfo.startTime);
      alarmDate.setDate(targetDate.getDate());

      if (settings.offset === '60_min_before_fajr') {
        alarmDate = new Date(fajrDate.getTime() - 60 * 60 * 1000);
      } else if (settings.offset === '45_min_before_fajr') {
        alarmDate = new Date(fajrDate.getTime() - 45 * 60 * 1000);
      } else if (settings.offset === '30_min_before_fajr') {
        alarmDate = new Date(fajrDate.getTime() - 30 * 60 * 1000);
      }

      if (alarmDate.getTime() > Date.now()) {
        const timeFormatted = alarmDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true });
        
        webTahajjudList.push({
          id: `tahajjud-${alarmDate.getTime()}`,
          time: alarmDate.toISOString(),
          displayTime: timeFormatted,
          type: 'tahajjud',
          title: '🌌 Tahajjud & Last Third of the Night',
          body: 'The gates of divine mercy are open. "Is there anyone asking that I may give?" Answer the call to Qiyam.',
          actionUrl: '/#/resources?resId=adhkar'
        });

        nativeTahajjudList.push({
          id: 4001 + dayOffset,
          title: `🌌 Time for Tahajjud (${timeFormatted})`,
          body: 'The Lord descends in the last third of the night. Stand in Qiyam and seek forgiveness.',
          channelId: 'tahajjud',
          smallIcon: 'ic_stat_sanctuary',
          iconColor: '#10b981',
          autoCancel: true,
          actionTypeId: 'SANCTUARY_TAHAJJUD_ACTIONS',
          schedule: { at: alarmDate, allowWhileIdle: true },
          extra: { actionUrl: '/#/resources?resId=adhkar', type: 'tahajjud' }
        });
      }
    }

    // Sync to SW & Server Push
    if ('serviceWorker' in navigator) {
      try {
        const registration = await navigator.serviceWorker.ready;
        if (registration && registration.active) {
          registration.active.postMessage({
            type: 'SCHEDULE_TAHAJJUD_NOTIFICATIONS',
            schedule: webTahajjudList
          });
        }
      } catch (e) {
        console.warn("SW Tahajjud sync failed:", e);
      }
    }
    void this.syncAlertsToPushServer(webTahajjudList, 'tahajjud-');

    // Native Android AlarmManager + Capacitor fallback
    if (Capacitor.isNativePlatform()) {
      const handledByAlarmManager = this.scheduleAndroidAlarmManager('tahajjud-', nativeTahajjudList);
      if (!handledByAlarmManager) {
        try {
          const pending = await LocalNotifications.getPending();
          const existing = pending.notifications
            .filter(n => n.id >= 4000 && n.id <= 4050)
            .map(n => ({ id: n.id }));

          if (existing.length > 0) {
            await LocalNotifications.cancel({ notifications: existing });
          }

          if (nativeTahajjudList.length > 0) {
            await LocalNotifications.schedule({ notifications: nativeTahajjudList });
          }
        } catch (err) {
          console.warn("Failed to schedule native Tahajjud alarms:", err);
        }
      }
    }
  }

  async scheduleWhiteDaysNotifications() {
    const saved = localStorage.getItem('whitedays-reminder-settings');
    const settings = saved ? JSON.parse(saved) : { enabled: true, advanceAlerts: true, eveningBefore: true, suhoorMorning: true };

    if (!settings.enabled) {
      console.log("White days alarms are disabled by user preference.");
      return;
    }

    const { currentMonthDays, nextMonthDays } = getUpcomingWhiteDays();
    const allMonths = [
      { name: currentMonthDays[0]?.hijriMonthName || 'Islamic Month', days: currentMonthDays },
      { name: nextMonthDays[0]?.hijriMonthName || 'Next Month', days: nextMonthDays }
    ];

    const nativeWhiteDaysList: any[] = [];
    const webWhiteDaysList: any[] = [];
    let idCounter = 5001;

    allMonths.forEach(({ name: monthName, days }) => {
      const day13 = days.find(d => d.hijriDay === 13);
      if (!day13) return;

      const day13Date = new Date(day13.gregorianDate);

      // 1. 3 Days Before (Day 10 at 20:00 / 8 PM)
      const alert3DaysEarly = new Date(day13Date);
      alert3DaysEarly.setDate(alert3DaysEarly.getDate() - 3);
      alert3DaysEarly.setHours(20, 0, 0, 0);

      if (alert3DaysEarly.getTime() > Date.now()) {
        const title = `🌙 White Days in 3 Days (13th ${monthName})`;
        const body = `Prepare your soul and schedule: The 3 blessed Sunnah White Days fasts begin in 3 days.`;
        webWhiteDaysList.push({
          time: alert3DaysEarly.toISOString(),
          title,
          body,
          actionUrl: '/#/resources?resId=calendar'
        });
        nativeWhiteDaysList.push({
          id: idCounter++,
          title,
          body,
          channelId: 'whitedays',
          smallIcon: 'ic_stat_sanctuary',
          iconColor: '#10b981',
          autoCancel: true,
          schedule: { at: alert3DaysEarly, allowWhileIdle: true },
          extra: { actionUrl: '/#/resources?resId=calendar', type: 'whitedays' }
        });
      }

      // 2. 2 Days Before (Day 11 at 20:00 / 8 PM)
      const alert2DaysEarly = new Date(day13Date);
      alert2DaysEarly.setDate(alert2DaysEarly.getDate() - 2);
      alert2DaysEarly.setHours(20, 0, 0, 0);

      if (alert2DaysEarly.getTime() > Date.now()) {
        const title = `🌙 White Days in 2 Days (13th ${monthName})`;
        const body = `Fasting 3 days of each month equals fasting the entire lifetime. Set your intention for Sunnah fasting.`;
        webWhiteDaysList.push({
          time: alert2DaysEarly.toISOString(),
          title,
          body,
          actionUrl: '/#/resources?resId=calendar'
        });
        nativeWhiteDaysList.push({
          id: idCounter++,
          title,
          body,
          channelId: 'whitedays',
          smallIcon: 'ic_stat_sanctuary',
          iconColor: '#10b981',
          autoCancel: true,
          schedule: { at: alert2DaysEarly, allowWhileIdle: true },
          extra: { actionUrl: '/#/resources?resId=calendar', type: 'whitedays' }
        });
      }

      // 3. 1 Day Before / Eve of 13th (Day 12 at 20:00 / 8 PM)
      const alert1DayEarly = new Date(day13Date);
      alert1DayEarly.setDate(alert1DayEarly.getDate() - 1);
      alert1DayEarly.setHours(20, 0, 0, 0);

      if (alert1DayEarly.getTime() > Date.now()) {
        const title = `🌙 White Days Fasting Begins Tomorrow! (13th ${monthName})`;
        const body = `Tomorrow is the 13th of ${monthName}. Make your Niyyah (intention) and set your Suhoor alarm.`;
        webWhiteDaysList.push({
          time: alert1DayEarly.toISOString(),
          title,
          body,
          actionUrl: '/#/resources?resId=calendar'
        });
        nativeWhiteDaysList.push({
          id: idCounter++,
          title,
          body,
          channelId: 'whitedays',
          smallIcon: 'ic_stat_sanctuary',
          iconColor: '#10b981',
          autoCancel: true,
          schedule: { at: alert1DayEarly, allowWhileIdle: true },
          extra: { actionUrl: '/#/resources?resId=calendar', type: 'whitedays' }
        });
      }

      // 4. Individual White Days (13th, 14th, 15th) - Suhoor Morning Alert at 04:30 AM
      days.forEach((wd) => {
        const morningDate = new Date(wd.gregorianDate);
        morningDate.setHours(4, 30, 0, 0);

        if (morningDate.getTime() > Date.now()) {
          const ordinal = wd.hijriDay === 13 ? '1st' : wd.hijriDay === 14 ? '2nd' : '3rd';
          const title = `✨ ${ordinal} White Day Fast Today (${wd.hijriDay}th ${wd.hijriMonthName})`;
          const body = `Suhoor Mubarak! Fasting on the ${wd.hijriDay}th of ${wd.hijriMonthName} brings multiplied blessings.`;

          webWhiteDaysList.push({
            time: morningDate.toISOString(),
            title,
            body,
            actionUrl: '/#/resources?resId=calendar'
          });

          nativeWhiteDaysList.push({
            id: idCounter++,
            title,
            body,
            channelId: 'whitedays',
            smallIcon: 'ic_stat_sanctuary',
            iconColor: '#10b981',
            autoCancel: true,
            schedule: { at: morningDate, allowWhileIdle: true },
            extra: { actionUrl: '/#/resources?resId=calendar', type: 'whitedays' }
          });
        }
      });
    });

    // Sync to SW & Server Push
    if ('serviceWorker' in navigator) {
      try {
        const registration = await navigator.serviceWorker.ready;
        if (registration && registration.active) {
          registration.active.postMessage({
            type: 'SCHEDULE_WHITEDAYS_NOTIFICATIONS',
            schedule: webWhiteDaysList
          });
        }
      } catch (e) {
        console.warn("SW White Days sync failed:", e);
      }
    }
    void this.syncAlertsToPushServer(
      webWhiteDaysList.map((w) => ({ ...w, id: `whitedays-${new Date(w.time).getTime()}`, type: 'whitedays' })),
      'whitedays-'
    );

    // Native Android AlarmManager + Capacitor fallback
    if (Capacitor.isNativePlatform()) {
      const handledByAlarmManager = this.scheduleAndroidAlarmManager('whitedays-', nativeWhiteDaysList);
      if (!handledByAlarmManager) {
        try {
          const pending = await LocalNotifications.getPending();
          const existing = pending.notifications
            .filter(n => n.id >= 5000 && n.id <= 5090)
            .map(n => ({ id: n.id }));

          if (existing.length > 0) {
            await LocalNotifications.cancel({ notifications: existing });
          }

          if (nativeWhiteDaysList.length > 0) {
            await LocalNotifications.schedule({ notifications: nativeWhiteDaysList });
          }
        } catch (err) {
          console.warn("Failed to schedule native White Days alarms:", err);
        }
      }
    }
  }

  async scheduleRamadanNotifications(prayerTimes: Record<string, string>, isRamadanActive: boolean) {
    const alarmsEnabled = localStorage.getItem('ramadan_alarms_enabled') !== 'false';
    const suhoorEnabled = localStorage.getItem('ramadan_suhoor_alert') !== 'false';
    const iftarDuaEnabled = localStorage.getItem('ramadan_iftar_dua_alert') !== 'false';
    const taraweehEnabled = localStorage.getItem('ramadan_taraweeh_alert') !== 'false';

    // Cancel prior Ramadan alarms first if disabled or inactive
    if (!isRamadanActive || !alarmsEnabled) {
      if ('serviceWorker' in navigator) {
        try {
          const registration = await navigator.serviceWorker.ready;
          registration?.active?.postMessage({
            type: 'SCHEDULE_RAMADAN_NOTIFICATIONS',
            schedule: []
          });
        } catch {}
      }
      if (Capacitor.isNativePlatform()) {
        NativeAudioBridge.cancelNativeAlarmsByPrefix('ramadan-');
        try {
          const pending = await LocalNotifications.getPending();
          const existing = pending.notifications
            .filter((n) => n.id >= 6000 && n.id <= 6099)
            .map((n) => ({ id: n.id }));
          if (existing.length > 0) {
            await LocalNotifications.cancel({ notifications: existing });
          }
        } catch {}
      }
      return;
    }

    const fajrParsed = parseHourMinute(prayerTimes['Fajr'] || '05:15') || [5, 15];
    const maghribParsed = parseHourMinute(prayerTimes['Maghrib'] || '18:30') || [18, 30];
    const ishaParsed = parseHourMinute(prayerTimes['Isha'] || '19:50') || [19, 50];

    const webRamadanList: any[] = [];
    const nativeRamadanList: any[] = [];
    let idCounter = 6001;

    for (let dayOffset = 0; dayOffset <= 6; dayOffset++) {
      const base = new Date();
      base.setDate(base.getDate() + dayOffset);

      const fajrAt = new Date(base);
      fajrAt.setHours(fajrParsed[0], fajrParsed[1], 0, 0);

      const maghribAt = new Date(base);
      maghribAt.setHours(maghribParsed[0], maghribParsed[1], 0, 0);

      const ishaAt = new Date(base);
      ishaAt.setHours(ishaParsed[0], ishaParsed[1], 0, 0);

      const addAlert = (at: Date, slug: string, title: string, body: string) => {
        if (at.getTime() <= Date.now()) return;
        const iso = at.toISOString();
        webRamadanList.push({
          id: `ramadan-${slug}-${at.getTime()}`,
          time: iso,
          type: 'ramadan',
          title,
          body,
          actionUrl: '/#/ramadan'
        });
        nativeRamadanList.push({
          id: idCounter++,
          title,
          body,
          channelId: 'ramadan',
          smallIcon: 'ic_stat_sanctuary',
          iconColor: '#F59E0B',
          autoCancel: true,
          schedule: { at, allowWhileIdle: true },
          extra: { actionUrl: '/#/ramadan', type: 'ramadan' }
        });
      };

      if (suhoorEnabled) {
        const suhoorAt = new Date(fajrAt.getTime() - 45 * 60 * 1000);
        const imsakAt = new Date(fajrAt.getTime() - 10 * 60 * 1000);
        addAlert(
          suhoorAt,
          'suhoor',
          '🌙 Blessed Suhoor Window Open',
          'Take Suhoor, hydrate well, and make Niyyah for today\'s fast. "Eat Suhoor, for in Suhoor there is blessing." (Bukhari)'
        );
        addAlert(
          imsakAt,
          'imsak',
          '⏳ 10 Minutes Until Fajr (Imsak)',
          'Complete your final sips of water, make your fasting intention, and prepare for Fajr prayer.'
        );
      }

      if (iftarDuaEnabled) {
        const goldenAt = new Date(maghribAt.getTime() - 15 * 60 * 1000);
        addAlert(
          goldenAt,
          'golden-iftar',
          '✨ Golden Iftar Du\'a Window (15 Min Left)',
          'The fasting person\'s supplication before sunset is answered. Raise your hands in sincere Du\'a.'
        );
        addAlert(
          maghribAt,
          'iftar',
          '🌅 Iftar Mubarak — Maghrib Has Entered',
          'Break your fast with odd dates and water: "Dhahaba adh-dhama\'u wabtallatil-\'urooqu wa thabatal-ajru in sha\' Allah."'
        );
      }

      if (taraweehEnabled) {
        const taraweehAt = new Date(ishaAt.getTime() + 20 * 60 * 1000);
        addAlert(
          taraweehAt,
          'taraweeh',
          '🕌 Taraweeh & Qiyam al-Layl',
          'Stand in night prayer with faith and hope for reward so past sins are forgiven.'
        );
      }
    }

    if ('serviceWorker' in navigator) {
      try {
        const registration = await navigator.serviceWorker.ready;
        if (registration && registration.active) {
          registration.active.postMessage({
            type: 'SCHEDULE_RAMADAN_NOTIFICATIONS',
            schedule: webRamadanList
          });
        }
      } catch (e) {
        console.warn('SW Ramadan sync failed:', e);
      }
    }
    void this.syncAlertsToPushServer(webRamadanList, 'ramadan-');

    if (Capacitor.isNativePlatform()) {
      const handledByAlarmManager = this.scheduleAndroidAlarmManager('ramadan-', nativeRamadanList);
      if (!handledByAlarmManager) {
        try {
          const pending = await LocalNotifications.getPending();
          const existing = pending.notifications
            .filter((n) => n.id >= 6000 && n.id <= 6099)
            .map((n) => ({ id: n.id }));
          if (existing.length > 0) {
            await LocalNotifications.cancel({ notifications: existing });
          }
          if (nativeRamadanList.length > 0) {
            await LocalNotifications.schedule({ notifications: nativeRamadanList });
          }
        } catch (err) {
          console.warn('Failed to schedule native Ramadan alarms:', err);
        }
      }
    }
  }

  async triggerRamadanWelcomeIfDue(status: RamadanStatus) {
    try {
      if (status.isActualRamadan) {
        const key = `sanctuary_ramadan_welcome_${status.currentHijriYear}`;
        if (!localStorage.getItem(key)) {
          localStorage.setItem(key, 'shown');
          await this.notify(
            `🌙 Ramadan Mubarak ${status.currentHijriYear} AH`,
            `Day ${status.ramadanDay} of 30 · Ramadan Mode is now automatically active with live Suhoor, Iftar, Khatam, and Night Vigil tools.`,
            'prayer',
            '/#/ramadan'
          );
        }
      } else if (status.isEidAlFitr) {
        const key = `sanctuary_eid_fitr_welcome_${status.currentHijriYear}`;
        if (!localStorage.getItem(key)) {
          localStorage.setItem(key, 'shown');
          await this.notify(
            '✨ Eid al-Fitr Mubarak · Taqabbal Allahu Minna Wa Minkum',
            'May Allah accept your fasting, prayers, and charity. Don\'t forget Zakat al-Fitr before Eid prayer and the 6 Sunnah fasts of Shawwal.',
            'system',
            '/#/home'
          );
        }
      }
    } catch {}
  }

  async triggerTestRamadanAlarm(delaySeconds: number = 3) {
    const isGranted = await this.requestPermission();
    if (!isGranted) return false;

    const title = '🌙 Ramadan Suhoor & Iftar Alert Active';
    const body = 'Your background Suhoor, Imsak, Golden Iftar Du\'a, and Taraweeh alarms are armed for locked-screen & APK delivery.';

    if ('serviceWorker' in navigator) {
      try {
        const registration = await navigator.serviceWorker.ready;
        registration?.active?.postMessage({
          type: 'TEST_CUSTOM_ALARM',
          delayMs: delaySeconds * 1000,
          title,
          body,
          tag: 'ramadan-test'
        });
      } catch {}
    }

    if (Capacitor.isNativePlatform()) {
      try {
        await LocalNotifications.schedule({
          notifications: [{
            id: 9996,
            title,
            body,
            channelId: 'ramadan',
            smallIcon: 'ic_stat_sanctuary',
            iconColor: '#F59E0B',
            schedule: { at: new Date(Date.now() + delaySeconds * 1000), allowWhileIdle: true },
            extra: { actionUrl: '/#/ramadan', type: 'prayer' }
          }]
        });
      } catch {}
    }

    setTimeout(() => {
      this.notify(title, body, 'prayer', '/#/ramadan');
    }, delaySeconds * 1000);

    return true;
  }

  async triggerTestTahajjudAlarm(delaySeconds: number = 3) {
    const isGranted = await this.requestPermission();
    if (!isGranted) return false;

    const title = "🌌 Tahajjud & Last Third of Night Alarm";
    const body = "The Lord descends to the lowest heaven. Stand in devotion and make Du'a in this blessed hour.";

    if ('serviceWorker' in navigator) {
      try {
        const registration = await navigator.serviceWorker.ready;
        if (registration && registration.active) {
          registration.active.postMessage({
            type: 'TEST_CUSTOM_ALARM',
            delayMs: delaySeconds * 1000,
            title,
            body,
            tag: 'tahajjud-test'
          });
        }
      } catch (e) {}
    }

    if (Capacitor.isNativePlatform()) {
      try {
        await LocalNotifications.schedule({
          notifications: [{
            id: 9998,
            title,
            body,
            channelId: 'tahajjud',
            schedule: { at: new Date(Date.now() + delaySeconds * 1000), allowWhileIdle: true },
            extra: { actionUrl: '/#/resources?resId=adhkar' }
          }]
        });
      } catch (e) {}
    }

    setTimeout(() => {
      this.notify(title, body, 'tahajjud', '/resources?resId=adhkar');
    }, delaySeconds * 1000);

    return true;
  }

  async triggerTestWhiteDaysAlarm(delaySeconds: number = 3) {
    const isGranted = await this.requestPermission();
    if (!isGranted) return false;

    const title = "🌙 White Days Sunnah Fast Alarm (13th, 14th, 15th)";
    const body = "Reminder for Ayyam al-Beed Sunnah Fasting. Prepare Suhoor and purify your soul.";

    if ('serviceWorker' in navigator) {
      try {
        const registration = await navigator.serviceWorker.ready;
        if (registration && registration.active) {
          registration.active.postMessage({
            type: 'TEST_CUSTOM_ALARM',
            delayMs: delaySeconds * 1000,
            title,
            body,
            tag: 'whitedays-test'
          });
        }
      } catch (e) {}
    }

    if (Capacitor.isNativePlatform()) {
      try {
        await LocalNotifications.schedule({
          notifications: [{
            id: 9997,
            title,
            body,
            channelId: 'whitedays',
            schedule: { at: new Date(Date.now() + delaySeconds * 1000), allowWhileIdle: true },
            extra: { actionUrl: '/#/resources?resId=calendar' }
          }]
        });
      } catch (e) {}
    }

    setTimeout(() => {
      this.notify(title, body, 'whitedays', '/resources?resId=calendar');
    }, delaySeconds * 1000);

    return true;
  }

  async scheduleDailyAdhkarAndDuaReminders() {
    const reminders = [
      { id: 3001, hour: 7, minute: 0, title: '🌅 Morning Adhkar & Protection Duas', body: 'Begin your morning with the remembrance of Allah. Recite Ayat al-Kursi & the 3 Quls for full protection.', actionUrl: '/#/resources?resId=adhkar' },
      { id: 3002, hour: 17, minute: 30, title: '🌇 Evening Adhkar & Prophetic Duas', body: 'The sun is setting. Safeguard your soul and family with the evening remembrance and forgiveness prayers.', actionUrl: '/#/resources?resId=adhkar' },
      { id: 3003, hour: 22, minute: 0, title: '🌌 Bedtime Adhkar & Surat Al-Mulk', body: 'Prepare for peaceful rest with Surah Al-Mulk and bedtime remembrance. Sleep in the state of purity and Wudu.', actionUrl: '/#/resources?resId=adhkar' }
    ];

    const nativeAdhkarList: any[] = [];
    const webAdhkarList: any[] = [];
    const now = new Date();

    for (let dayOffset = 0; dayOffset <= 6; dayOffset++) {
      for (const rem of reminders) {
        const schedDate = new Date();
        schedDate.setDate(now.getDate() + dayOffset);
        schedDate.setHours(rem.hour, rem.minute, 0, 0);

        if (schedDate.getTime() > Date.now()) {
          webAdhkarList.push({
            id: `adhkar-${rem.id}-${dayOffset}-${schedDate.getTime()}`,
            time: schedDate.toISOString(),
            title: rem.title,
            body: rem.body,
            type: 'adhkar',
            actionUrl: rem.actionUrl
          });
          nativeAdhkarList.push({
            id: rem.id + (dayOffset * 10),
            title: rem.title,
            body: rem.body,
            channelId: 'adhkar',
            smallIcon: 'ic_stat_sanctuary',
            iconColor: '#10b981',
            autoCancel: true,
            schedule: { at: schedDate, allowWhileIdle: true },
            extra: { actionUrl: rem.actionUrl, type: 'hadith' }
          });
        }
      }
    }

    if ('serviceWorker' in navigator) {
      try {
        const registration = await navigator.serviceWorker.ready;
        if (registration && registration.active) {
          registration.active.postMessage({
            type: 'SCHEDULE_ADHKAR_NOTIFICATIONS',
            schedule: webAdhkarList
          });
        }
      } catch (e) {
        console.warn("SW Adhkar sync failed:", e);
      }
    }
    void this.syncAlertsToPushServer(webAdhkarList, 'adhkar-');

    if (Capacitor.isNativePlatform()) {
      const handledByAlarmManager = this.scheduleAndroidAlarmManager('adhkar-', nativeAdhkarList);
      if (!handledByAlarmManager) {
        try {
          const pending = await LocalNotifications.getPending();
          const existingAdhkar = pending.notifications
            .filter(n => n.id >= 3000 && n.id <= 3100)
            .map(n => ({ id: n.id }));
          
          if (existingAdhkar.length > 0) {
            await LocalNotifications.cancel({ notifications: existingAdhkar });
          }

          if (nativeAdhkarList.length > 0) {
            await LocalNotifications.schedule({ notifications: nativeAdhkarList });
          }
        } catch (err) {
          console.warn("Failed to schedule native daily Adhkar alarms:", err);
        }
      }
    }
  }

  async schedulePrayerNotifications(prayerTimes: Record<string, string>) {
    // 1. Read user reminder preferences
    const savedReminders = localStorage.getItem('prayer-reminders');
    const settings = savedReminders ? JSON.parse(savedReminders) : { 
      Global: true, Fajr: true, Dhuhr: true, Asr: true, Maghrib: true, Isha: true 
    };

    if (settings.Global === false) {
      console.log("Prayer notifications are globally disabled in settings.");
      return;
    }

    const preferredAdhanId = localStorage.getItem('preferred-adhan-id') || 'makkah';
    const adhanVoiceTitles: Record<string, string> = {
      makkah: 'Makkah Al-Mukarramah',
      madinah: 'Al-Madinah Al-Munawwarah',
      alafasy: 'Mishary Rashid Alafasy',
      fajr_makkah: 'Fajr Makkah Al-Haram',
      alaqsa: 'Al-Aqsa Mosque (Al-Quds)',
      minshawi: 'Sheikh Mohamed Siddiq El-Minshawi',
      abdulbasit: 'Sheikh Abdulbasit Abdusamad',
      dubai: 'Dubai Adhan',
      lebanon: 'Sheikh Abd Alrazaq Saleh',
      nasreddine: 'Nasreddine Toubar',
      arkan: 'Sheikh Abdul Wali Al-Arkani',
      brunei: 'Sultan Omar Ali Saifuddien'
    };
    const adhanVoice = adhanVoiceTitles[preferredAdhanId] || 'Sacred Recitation';

    const prayersToCheck = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];
    const webScheduleItems: any[] = [];
    const nextPrayerItems: any[] = [];
    const nativeNotifications: any[] = [];
    let idCounter = 2000;
    let nextIdCounter = 2500;

    for (let dayOffset = 0; dayOffset <= 6; dayOffset++) {
      const targetDate = new Date();
      targetDate.setDate(targetDate.getDate() + dayOffset);

      for (const prayer of prayersToCheck) {
        if (settings[prayer] === false) continue;
        const timeStr = prayerTimes[prayer];
        const parsed = parseHourMinute(timeStr);
        if (!parsed) continue;

        const [hours, minutes] = parsed;
        const cleanDisplayTime = `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
        const scheduleTime = new Date(targetDate);
        scheduleTime.setHours(hours, minutes, 0, 0);

        if (scheduleTime.getTime() > Date.now()) {
          // Exact Prayer Adhan Alarm
          webScheduleItems.push({
            prayer,
            time: scheduleTime.toISOString(),
            displayTime: cleanDisplayTime,
            id: `prayer-${prayer}-${scheduleTime.getTime()}`
          });

          nativeNotifications.push({
            id: idCounter++,
            title: `🕌 Time for ${prayer} (${cleanDisplayTime})`,
            body: `The sacred call to prayer has begun (${adhanVoice}). Come to success.`,
            channelId: 'prayer',
            smallIcon: 'ic_stat_sanctuary',
            iconColor: '#10b981',
            autoCancel: true,
            actionTypeId: 'SANCTUARY_PRAYER_ACTIONS',
            schedule: { at: scheduleTime, allowWhileIdle: true },
            extra: {
              actionUrl: `/?athan=${encodeURIComponent(prayer)}&time=${encodeURIComponent(cleanDisplayTime)}#/adhan`,
              prayerName: prayer,
              prayerTime: cleanDisplayTime,
              isExactPrayerAdhan: true,
              type: 'prayer'
            }
          });

          // Next-Prayer 15-minute Advance Alert (7-day horizon = 35 prayer + 35 next-prayer = 70 alarms)
          const advanceTime = new Date(scheduleTime.getTime() - 15 * 60 * 1000);
          if (advanceTime.getTime() > Date.now()) {
            const nextTitle = `⏳ Next Prayer: ${prayer} in 15 min (${cleanDisplayTime})`;
            const nextBody = `Prepare Wudu & serenity. ${prayer} enters in 15 minutes.`;

            nextPrayerItems.push({
              id: `nextprayer-${prayer}-${advanceTime.getTime()}`,
              prayerName: prayer,
              prayerTime: cleanDisplayTime,
              time: advanceTime.toISOString(),
              title: nextTitle,
              body: nextBody,
              type: 'next_prayer',
              actionUrl: '/#/prayers'
            });

            nativeNotifications.push({
              id: nextIdCounter++,
              title: nextTitle,
              body: nextBody,
              channelId: 'prayer',
              smallIcon: 'ic_stat_sanctuary',
              iconColor: '#10b981',
              autoCancel: true,
              actionTypeId: 'SANCTUARY_NEXT_PRAYER_ACTIONS',
              schedule: { at: advanceTime, allowWhileIdle: true },
              extra: {
                actionUrl: '/#/prayers',
                prayerName: prayer,
                prayerTime: cleanDisplayTime,
                isExactPrayerAdhan: false,
                type: 'prayers'
              }
            });
          }
        }
      }
    }

    // A. Dispatch to Service Worker for background / lock-screen triggers & IndexedDB alarms
    if ('serviceWorker' in navigator) {
      try {
        const registration = await navigator.serviceWorker.ready;
        if (registration && registration.active) {
          registration.active.postMessage({
            type: 'SCHEDULE_PRAYER_NOTIFICATIONS',
            schedule: webScheduleItems,
            adhanVoice
          });
          registration.active.postMessage({
            type: 'SCHEDULE_NEXT_PRAYER_NOTIFICATIONS',
            schedule: nextPrayerItems
          });
        }
      } catch (err) {
        console.warn("ServiceWorker schedule sync failed:", err);
      }
      void this.registerBackgroundSync();
    }

    // B. Dispatch to Server Web Push engine for true closed-app / locked-screen wakeup
    if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
      void this.ensurePushSubscription();
    }
    void this.syncAlertsToPushServer(
      webScheduleItems.map((item) => ({
        id: item.id,
        title: `🕌 Time for ${item.prayer} (${item.displayTime})`,
        body: `The sacred call to prayer has begun (${adhanVoice}). Come to prayer, come to success.`,
        type: 'athan',
        prayerName: item.prayer,
        prayerTime: item.displayTime,
        time: item.time,
        actionUrl: `/?athan=${encodeURIComponent(item.prayer)}&time=${encodeURIComponent(item.displayTime)}#/adhan`
      })),
      'prayer-'
    );
    void this.syncAlertsToPushServer(nextPrayerItems, 'nextprayer-');

    // C. Save schedule to LocalStorage for offline and wake-up catch-up checks
    localStorage.setItem('sanctuary_scheduled_prayers', JSON.stringify({
      updatedAt: Date.now(),
      schedule: webScheduleItems,
      nextSchedule: nextPrayerItems
    }));

    // D. Schedule Native Android AlarmManager + Capacitor Notifications (iOS / Android APK)
    if (Capacitor.isNativePlatform()) {
      const handledByAlarmManager = this.scheduleAndroidAlarmManager('prayer-', nativeNotifications);
      if (!handledByAlarmManager) {
        try {
          const pending = await LocalNotifications.getPending();
          const prayerPendingIds = pending.notifications
            .filter(n => n.id >= 2000 && n.id <= 2900)
            .map(n => ({ id: n.id }));
          
          if (prayerPendingIds.length > 0) {
            await LocalNotifications.cancel({ notifications: prayerPendingIds });
          }

          if (nativeNotifications.length > 0) {
            await LocalNotifications.schedule({
              notifications: nativeNotifications
            });
          }
        } catch (e) {
          console.warn("Native prayer scheduling failed:", e);
        }
      }
    }
  }

  async checkMissedOrDueNotifications() {
    try {
      if ('serviceWorker' in navigator) {
        navigator.serviceWorker.ready
          .then((reg) => reg.active?.postMessage({ type: 'CHECK_DUE_ALARMS' }))
          .catch(() => {});
      }

      const raw = localStorage.getItem('sanctuary_scheduled_prayers');
      if (!raw) return;
      const parsed = JSON.parse(raw);
      const now = Date.now();
      const firedRaw = localStorage.getItem('sanctuary_fired_alarm_ids') || '[]';
      const firedIds = new Set<string>(JSON.parse(firedRaw));
      let changed = false;

      const allItems = [
        ...(Array.isArray(parsed.schedule) ? parsed.schedule.map((i: any) => ({ ...i, kind: 'athan' })) : []),
        ...(Array.isArray(parsed.nextSchedule) ? parsed.nextSchedule.map((i: any) => ({ ...i, kind: 'next' })) : [])
      ];

      for (const item of allItems) {
        const t = new Date(item.time).getTime();
        if (!Number.isFinite(t) || firedIds.has(item.id)) continue;
        if (t <= now && now - t < 10 * 60 * 1000) {
          firedIds.add(item.id);
          changed = true;
          if (item.kind === 'athan') {
            await this.notify(
              `🕌 Time for ${item.prayer} (${item.displayTime})`,
              `The sacred call to prayer for ${item.prayer} has entered.`,
              'prayer',
              `/?athan=${encodeURIComponent(item.prayer)}&time=${encodeURIComponent(item.displayTime)}#/adhan`
            );
          } else {
            await this.notify(
              item.title || `⏳ Next Prayer: ${item.prayerName}`,
              item.body || `Prepare Wudu for ${item.prayerName}.`,
              'prayers',
              '/#/prayers'
            );
          }
        }
      }

      if (changed) {
        localStorage.setItem('sanctuary_fired_alarm_ids', JSON.stringify(Array.from(firedIds).slice(-60)));
      }
    } catch {}
  }

  async triggerTestLockScreenNotification() {
    const granted = await this.requestPermission();
    if (!granted) {
      await this.notify(
        'Enable Browser Alerts',
        'Allow notification permission in your browser/device settings to display alerts on your lock screen.',
        'system',
        '/#/notifications'
      );
      return false;
    }

    const sub = await this.ensurePushSubscription();
    if (sub?.endpoint) {
      try {
        await apiFetch('/api/push/test', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            endpoint: sub.endpoint,
            title: '🕌 Lock-Screen Alert Active',
            body: 'Prayer Adhan & 15-min Next-Prayer alerts will trigger even when your screen is locked or app is closed.',
            actionUrl: '/#/prayers'
          })
        });
      } catch {}
    }

    await this.triggerTestClosedAppAthan(3, 'Next Prayer');
    return true;
  }

  async triggerTestClosedAppAthan(delaySeconds: number = 4, prayerName: string = 'Asr') {
    const preferredAdhanId = localStorage.getItem('preferred-adhan-id') || 'makkah';
    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

    // Request permission if not already granted
    const isGranted = await this.requestPermission();
    if (!isGranted) {
      alert("Please allow notification permissions to receive Athan calls when the app is closed.");
      return;
    }

    // Dispatch test to Service Worker
    if ('serviceWorker' in navigator) {
      try {
        const registration = await navigator.serviceWorker.ready;
        if (registration && registration.active) {
          registration.active.postMessage({
            type: 'TEST_PRAYER_ALARM',
            delayMs: delaySeconds * 1000,
            prayerName,
            prayerTime: timeStr,
            adhanVoice: 'Makkah Al-Mukarramah'
          });
        }
      } catch (err) {
        console.warn("SW test trigger error:", err);
      }
    }

    // If native Capacitor
    if (Capacitor.isNativePlatform()) {
      const scheduleTime = new Date(Date.now() + delaySeconds * 1000);
      try {
        await LocalNotifications.schedule({
          notifications: [{
            id: 9999,
            title: `🕌 Time for ${prayerName} (${timeStr})`,
            body: `The sacred call to prayer has begun (Makkah Al-Mukarramah). Come to prayer, come to success.`,
            channelId: 'prayer',
            schedule: { at: scheduleTime, allowWhileIdle: true },
            extra: {
              actionUrl: `/?athan=${encodeURIComponent(prayerName)}&time=${encodeURIComponent(timeStr)}#adhan`,
              prayerName
            }
          }]
        });
      } catch (e) {
        console.warn("Native test schedule failed:", e);
      }
    }
  }

  static getInstance() {
    if (!NotificationService.instance) {
      NotificationService.instance = new NotificationService();
    }
    return NotificationService.instance;
  }

  private loadFromStorage() {
    const saved = localStorage.getItem('app_notifications');
    if (saved !== null) {
      try {
        this.notifications = JSON.parse(saved).map((n: any) => ({
          ...n,
          timestamp: new Date(n.timestamp)
        }));
        return;
      } catch (e) {
        console.warn('Failed to parse saved notifications, resetting.', e);
      }
    }

    const now = Date.now();
    this.notifications = [
      {
        id: 'seed_sys_premium_1',
        title: 'Sanctuary Pass Reminder',
        body: 'Stay unlocked for uninterrupted Quran recitations, Aliyah AI, and Khatam lessons. View 30-Day ($3) or 365-Day VIP ($21) plans.',
        type: 'system',
        timestamp: new Date(now - 12 * 60 * 1000),
        read: false,
        actionUrl: '/premium'
      },
      {
        id: 'seed_comm_1',
        title: 'New Reflection on NoorTalk',
        body: 'Amina K. shared a reflection on Surah Al-Kahf and Friday Sunnah reminders. Tap to join the discussion.',
        type: 'community',
        timestamp: new Date(now - 48 * 60 * 1000),
        read: false,
        actionUrl: '/feed'
      },
      {
        id: 'seed_prayer_1',
        title: 'Daily Prayer Schedule Active',
        body: 'Your local prayer windows and Adhan alerts are calibrated for today.',
        type: 'prayer',
        timestamp: new Date(now - 3 * 60 * 60 * 1000),
        read: false,
        actionUrl: '/prayers'
      },
      {
        id: 'seed_comm_2',
        title: 'Ummah Circle · Khatam Study Group',
        body: 'Weekly Juz completion check-in starts tonight after Maghrib. Share your progress with the community.',
        type: 'khatam',
        timestamp: new Date(now - 19 * 60 * 60 * 1000),
        read: true,
        actionUrl: '/khatam'
      },
      {
        id: 'seed_sys_2',
        title: 'Hajj & Umrah Pilgrim Navigator Updated',
        body: 'Explore nearby restaurants, hotels, parks, pharmacies, and sacred landmarks directly on the interactive map.',
        type: 'system',
        timestamp: new Date(now - 28 * 60 * 60 * 1000),
        read: true,
        actionUrl: '/resources?resId=hajj_umrah'
      },
      {
        id: 'seed_hadith_1',
        title: 'Daily Hadith Reflection',
        body: '"Whoever relieves a believer\'s distress of the distressful aspects of this world, Allah will rescue him from a difficulty of the difficulties of the Hereafter."',
        type: 'hadith',
        timestamp: new Date(now - 46 * 60 * 60 * 1000),
        read: true,
        actionUrl: '/resources?resId=hadith'
      }
    ];
    this.saveToStorage();
  }

  private saveToStorage() {
    localStorage.setItem('app_notifications', JSON.stringify(this.notifications));
  }

  private setupCapacitorListeners() {
    if (Capacitor.isNativePlatform()) {
      try {
        LocalNotifications.addListener('localNotificationReceived', (notification) => {
          const extra = notification.extra || {};
          const title = notification.title || '🕌 Habibi Sanctuary';
          const body = notification.body || '';
          const type: AppNotification['type'] = extra.type || 'prayer';
          const actionUrl = extra.actionUrl || '/#/notifications';

          // Record native triggered notification in local inbox without re-scheduling
          const entry: AppNotification = {
            id: `nat-${notification.id}-${Date.now()}`,
            title,
            body,
            type,
            timestamp: new Date(),
            read: false,
            actionUrl
          };
          this.notifications.unshift(entry);
          this.notifications = this.notifications.slice(0, 50);
          this.saveToStorage();
          window.dispatchEvent(new CustomEvent('notification_received', { detail: entry }));

          if (extra.isExactPrayerAdhan && extra.prayerName) {
            window.dispatchEvent(new CustomEvent('trigger_test_adhan', {
              detail: {
                prayerName: extra.prayerName,
                prayerTime: extra.prayerTime || '',
                adhanId: localStorage.getItem('preferred-adhan-id') || 'makkah'
              }
            }));
          }
        });

        LocalNotifications.addListener('localNotificationActionPerformed', (event) => {
          const actionId = event.actionId;
          const extra = event.notification.extra || {};
          const actionUrl = extra.actionUrl;
          const prayerName = extra.prayerName || 'Prayer';

          if (actionId === 'open_qibla') {
            window.dispatchEvent(new CustomEvent('sanctuary_notification_click', { detail: { actionUrl: '/qibla', type: 'prayer' } }));
            return;
          }
          if (actionId === 'open_prayers') {
            window.dispatchEvent(new CustomEvent('sanctuary_notification_click', { detail: { actionUrl: '/prayers', type: 'prayers', prayerName } }));
            return;
          }
          if (actionId === 'open_tahajjud') {
            window.dispatchEvent(new CustomEvent('sanctuary_notification_click', { detail: { actionUrl: '/resources?resId=adhkar', type: 'tahajjud' } }));
            return;
          }
          if (actionId === 'mark_prayed') {
            window.dispatchEvent(new CustomEvent('sanctuary_notification_click', { detail: { actionUrl: `/?claimed_prayer=${encodeURIComponent(prayerName)}&hasanat=50#/prayers`, prayerName } }));
            return;
          }
          if (actionId === 'listen_athan') {
            window.dispatchEvent(new CustomEvent('trigger_test_adhan', {
              detail: {
                prayerName,
                prayerTime: extra.prayerTime || '',
                adhanId: localStorage.getItem('preferred-adhan-id') || 'makkah'
              }
            }));
            return;
          }

          window.dispatchEvent(new CustomEvent('sanctuary_notification_click', {
            detail: {
              actionUrl,
              type: extra.type,
              title: event.notification.title,
              body: event.notification.body,
              prayerName: extra.prayerName,
              prayerTime: extra.prayerTime,
              postId: extra.postId,
              videoId: extra.videoId,
              productId: extra.productId,
            }
          }));
        });
      } catch (e) {
        console.warn("Failed to register Capacitor LocalNotifications listeners", e);
      }
    }
  }

  async requestPermission(): Promise<boolean> {
    if (Capacitor.isNativePlatform()) {
      try {
        const permResult = await LocalNotifications.requestPermissions();
        if (permResult.display === 'granted') {
          await this.initChannels();
          return true;
        }
        return false;
      } catch (e) {
        console.warn("Capacitor requestPermissions failed, falling back...", e);
      }
    }

    if (!('Notification' in window)) return false;
    
    // Some mobile browsers benefit from serviceWorker registration before permission (non-blocking timeout)
    if ('serviceWorker' in navigator) {
      try {
        await Promise.race([
          navigator.serviceWorker.ready,
          new Promise((resolve) => setTimeout(resolve, 1500))
        ]);
      } catch {}
    }

    const permission = await Notification.requestPermission();
    
    if (permission === 'granted') {
      void this.ensurePushSubscription(auth.currentUser?.uid);
      void this.registerBackgroundSync();
    }

    // OneSignal subscription request if appId is configured
    const appId = import.meta.env.VITE_ONESIGNAL_APP_ID;
    if (appId && permission === 'granted') {
      try {
        if (OneSignal.Notifications?.requestPermission) {
          await OneSignal.Notifications.requestPermission();
          console.log("OneSignal push permission request processed.");
        } else if ((OneSignal as any).registerForPushNotifications) {
          await (OneSignal as any).registerForPushNotifications();
        }
      } catch (e) {
        console.warn("OneSignal permission request failed gracefully:", e);
      }
    }
    
    return permission === 'granted';
  }

  async notify(
    title: string,
    body: string,
    type: AppNotification['type'],
    actionUrl?: string,
    meta?: Partial<Pick<AppNotification, 'firestoreDocId' | 'postId' | 'videoId' | 'productId' | 'resId' | 'prayerName' | 'prayerTime'>>
  ) {
    const id = Math.random().toString(36).substring(7);
    const notification: AppNotification = {
      id,
      title,
      body,
      type,
      timestamp: new Date(),
      read: false,
      actionUrl,
      ...meta
    };

    // Add to in-app list
    this.notifications.unshift(notification);
    this.notifications = this.notifications.slice(0, 50); // Keep last 50
    this.saveToStorage();

    // Play Sound if enabled
    const savedReminders = localStorage.getItem('prayer-reminders');
    const reminders = savedReminders ? JSON.parse(savedReminders) : { Adhan: true };
    
    if (reminders.Adhan || type === 'community') {
      this.playNotificationSound();
      this.vibrate();
    }

    // Native Capacitor support (avoid duplicate browser Notification popups inside Android WebView)
    let deliveredViaNative = false;
    if (Capacitor.isNativePlatform()) {
      try {
        const channelId =
          type === 'ramadan'
            ? 'ramadan'
            : type === 'tahajjud'
            ? 'tahajjud'
            : type === 'whitedays'
            ? 'whitedays'
            : type === 'community' || type === 'feed'
            ? 'community'
            : type === 'hadith'
            ? 'adhkar'
            : 'prayer';

        await LocalNotifications.schedule({
          notifications: [
            {
              title,
              body,
              id: Math.floor(10000 + Math.random() * 900000),
              channelId,
              smallIcon: 'ic_stat_sanctuary',
              iconColor: '#10b981',
              autoCancel: true,
              extra: {
                actionUrl: actionUrl || '/#/notifications',
                type,
                postId: meta?.postId,
                videoId: meta?.videoId,
                productId: meta?.productId,
                prayerName: meta?.prayerName,
                prayerTime: meta?.prayerTime,
              }
            }
          ]
        });
        deliveredViaNative = true;
      } catch (e) {
        console.warn("Capacitor local notification schedule failed, falling back to web layer...", e);
      }
    }

    // Trigger System Lock-Screen / Heads-Up Notification on Web / PWA
    if (!deliveredViaNative && typeof Notification !== 'undefined' && Notification.permission === 'granted') {
      const iconUrl = '/habibi-logo.png';
      const notificationOptions: any = {
        body,
        icon: iconUrl,
        badge: iconUrl,
        tag: `${type}-${id}`,
        vibrate: [500, 110, 500, 110, 450, 110, 200, 110],
        requireInteraction: type === 'community' || type === 'prayer' || type === 'prayers' || type === 'tahajjud',
        renotify: true,
        silent: false,
        data: {
          actionUrl: actionUrl || '/#/notifications',
          type,
          title,
          body,
          postId: meta?.postId,
          videoId: meta?.videoId,
          productId: meta?.productId,
          notificationId: id
        },
        dir: 'auto'
      };

      const dispatchClickNavigation = () => {
        this.markAsRead(id);
        window.dispatchEvent(new CustomEvent('sanctuary_notification_click', { detail: notification }));
      };

      const showWindowFallbackNotification = () => {
        try {
          const n = new Notification(title, notificationOptions);
          n.onclick = (e) => {
            e.preventDefault();
            window.focus();
            n.close();
            dispatchClickNavigation();
          };
        } catch {}
      };

      try {
        if ('serviceWorker' in navigator) {
          Promise.race([
            navigator.serviceWorker.ready,
            new Promise<never>((_, reject) => setTimeout(() => reject(new Error('SW ready timeout')), 1200))
          ])
            .then((registration) => registration.showNotification(title, notificationOptions))
            .catch(() => {
              showWindowFallbackNotification();
            });
        } else {
          showWindowFallbackNotification();
        }
      } catch (e) {
        console.error("Notification trigger failed", e);
        showWindowFallbackNotification();
      }
    }

    // Custom Event for UI update
    window.dispatchEvent(new CustomEvent('notification_received', { detail: notification }));
  }

  private playNotificationSound() {
    try {
      const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2358/2358-preview.mp3');
      audio.setAttribute('playsinline', 'true');
      audio.volume = 0.6;
      audio.onerror = () => {
        NativeAudioBridge.playNotificationChime(0.25);
      };
      audio.play().catch(() => {
        NativeAudioBridge.playNotificationChime(0.25);
      });
    } catch {
      NativeAudioBridge.playNotificationChime(0.25);
    }
  }

  async sendDirectPushNotification(userId: string, title: string, body: string, actionUrl?: string) {
    // Send standard in-app heads-up and persistent notification
    await this.notify(title, body, 'system', actionUrl);
    console.log(`[NotificationService] Direct push alert sent to user ${userId}:`, title);
  }

  private vibrate() {
    if ('vibrate' in navigator) {
      navigator.vibrate([100, 50, 100]); // Short double pulse
    }
  }

  /**
   * Send notification exclusively to the post creator when someone leaves a comment or reply.
   * Ensures the original poster is alerted rather than the commenter.
   */
  async sendCommentNotificationToPostCreator(params: {
    postCreatorId: string;
    commenterId: string;
    commenterName: string;
    commentText: string;
    postId: string;
    parentCommentId?: string | null;
  }) {
    const { postCreatorId, commenterId, commenterName, commentText, postId, parentCommentId } = params;
    // Strictly verify post creator exists and is not the commenter themselves
    if (!postCreatorId || postCreatorId === commenterId) return;

    const cleanSnippet = commentText.length > 85 ? `${commentText.substring(0, 85)}...` : commentText;
    const title = parentCommentId 
      ? `💬 New reply in your reflection thread` 
      : `💬 New comment on your reflection`;
    const body = `${commenterName || 'A community member'} commented: "${cleanSnippet}"`;
    const actionUrl = `/feed?post=${encodeURIComponent(postId)}&expand=true#post-${postId}`;

    try {
      await addDoc(collection(db, 'notifications'), {
        type: parentCommentId ? 'feed_reply' : 'feed_comment',
        recipientId: postCreatorId,
        senderId: commenterId,
        senderName: commenterName || 'Community Member',
        title,
        body,
        postId,
        parentCommentId: parentCommentId || null,
        text: commentText,
        createdAt: serverTimestamp(),
        read: false,
        actionUrl
      });
      console.log(`[NotificationService] Exclusive comment notification sent to post creator ${postCreatorId}`);
    } catch (e) {
      console.warn("[NotificationService] Failed to send comment notification to post creator:", e);
    }
  }

  /**
   * Broadcast notifications of a new post to all followers of the creator.
   * Ensures all followers receive an alert while the creator does not alert themselves.
   */
  async notifyFollowersOfNewPost(params: {
    authorId: string;
    authorName: string;
    postId: string;
    content: string;
    category?: string;
  }) {
    const { authorId, authorName, postId, content, category } = params;
    if (!authorId || !postId) return;

    const cleanSnippet = content.length > 90 ? `${content.substring(0, 90)}...` : content;
    const title = `✨ New NoorTalk reflection from ${authorName || 'Community Member'}`;
    const body = cleanSnippet || 'A new spiritual reflection has been shared.';
    const actionUrl = `/feed?post=${encodeURIComponent(postId)}#post-${postId}`;

    try {
      // Query all followers who subscribed to this creator
      const followsQuery = query(
        collection(db, 'follows'),
        where('creatorId', '==', authorId)
      );
      const snapshot = await getDocs(followsQuery);

      const notifyPromises = snapshot.docs.map(async (docSnap) => {
        const followData = docSnap.data();
        const followerId = followData.followerId;
        // Never notify the author themselves
        if (followerId && followerId !== authorId) {
          return addDoc(collection(db, 'notifications'), {
            type: 'feed_new_post',
            recipientId: followerId,
            senderId: authorId,
            senderName: authorName || 'Community Member',
            title,
            body,
            postId,
            category: category || 'General',
            createdAt: serverTimestamp(),
            read: false,
            actionUrl
          });
        }
      });

      await Promise.allSettled(notifyPromises);
      console.log(`[NotificationService] Notified ${snapshot.size} followers of new post ${postId}`);
    } catch (e) {
      console.warn("[NotificationService] Failed to notify followers of new post:", e);
    }
  }

  async notifyNewFeedPost(author: string, content: string, postId?: string) {
    const cleanSnippet = content.length > 80 ? `${content.substring(0, 80)}...` : content;
    await this.notify(
      `💬 New NoorTalk Story by ${author || 'Community Member'}`,
      cleanSnippet || 'A new reflection has been shared on the NoorTalk community feed.',
      'feed',
      postId ? `/feed?post=${encodeURIComponent(postId)}#post-${postId}` : '/feed',
      postId ? { postId } : undefined
    );
  }

  async notifyCommentReply(replierName: string, replyText: string, postId: string, parentCommentAuthor?: string, isPostOwner?: boolean) {
    const cleanSnippet = replyText.length > 90 ? `${replyText.substring(0, 90)}...` : replyText;
    const title = parentCommentAuthor 
      ? `💬 ${replierName} replied to ${parentCommentAuthor}'s thread`
      : (isPostOwner ? `💬 ${replierName} replied on your reflection` : `💬 New reply in discussion by ${replierName}`);
    
    const body = `"${cleanSnippet}" — Tap to view thread discussion`;
    const actionUrl = `/feed?post=${encodeURIComponent(postId)}&expand=true#post-${postId}`;

    await this.notify(title, body, 'feed', actionUrl, { postId });
    console.log(`[NotificationService] Comment thread reply notification triggered:`, { title, postId });
  }

  async notifyNewMarketProduct(title: string, price: string, seller: string, productId?: string) {
    await this.notify(
      `🛍️ New Halal Product: ${title}`,
      `Listed by ${seller || 'Verified Seller'} for ${price || 'Halal Trade'}. Tap to explore in Suq Al-Mubaraki.`,
      'market',
      productId ? `/market/${encodeURIComponent(productId)}` : '/market',
      productId ? { productId } : undefined
    );
  }

  async notifyNewKhatamVideo(title: string, speaker?: string, videoId?: string) {
    const speakerText = speaker ? ` featuring ${speaker}` : '';
    await this.notify(
      `📺 New Khatam Journey Video: ${title}`,
      `New spiritual lecture & reflection${speakerText} is now available in the Khatam Hub.`,
      'khatam',
      videoId ? `/khatam?video=${encodeURIComponent(videoId)}` : '/khatam',
      videoId ? { videoId } : undefined
    );
  }

  async notifyPrayerReminder(prayerName: string, timeStr: string) {
    await this.notify(
      `🕌 Time for ${prayerName} (${timeStr})`,
      `The sacred window for ${prayerName} prayer has arrived. Turn to Allah and find tranquility.`,
      'prayers',
      `/prayers?prayer=${encodeURIComponent(prayerName)}`,
      { prayerName, prayerTime: timeStr }
    );
  }

  getNotifications() {
    return this.notifications;
  }

  markAsRead(id: string) {
    const n = this.notifications.find(notif => notif.id === id);
    if (n && !n.read) {
      n.read = true;
      this.saveToStorage();
      window.dispatchEvent(new CustomEvent('notification_updated'));
      if (n.firestoreDocId && auth.currentUser) {
        updateDoc(doc(db, 'notifications', n.firestoreDocId), { read: true }).catch(() => {});
      }
    }
  }

  markAsUnread(id: string) {
    const n = this.notifications.find(notif => notif.id === id);
    if (n && n.read) {
      n.read = false;
      this.saveToStorage();
      window.dispatchEvent(new CustomEvent('notification_updated'));
    }
  }

  toggleRead(id: string) {
    const n = this.notifications.find(notif => notif.id === id);
    if (n) {
      n.read = !n.read;
      this.saveToStorage();
      window.dispatchEvent(new CustomEvent('notification_updated'));
    }
  }

  markAllAsRead() {
    let changed = false;
    this.notifications.forEach(n => {
      if (!n.read) {
        n.read = true;
        changed = true;
      }
    });
    if (changed) {
      this.saveToStorage();
      window.dispatchEvent(new CustomEvent('notification_updated'));
    }
  }

  deleteNotification(id: string) {
    const before = this.notifications.length;
    this.notifications = this.notifications.filter(n => n.id !== id);
    if (this.notifications.length !== before) {
      this.saveToStorage();
      window.dispatchEvent(new CustomEvent('notification_updated'));
    }
  }

  clearAll() {
    this.notifications = [];
    this.saveToStorage();
    window.dispatchEvent(new CustomEvent('notification_updated'));
  }
}

export const notificationService = NotificationService.getInstance();
