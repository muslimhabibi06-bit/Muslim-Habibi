/* eslint-disable no-restricted-globals */

// Cache Name for offline audio and prayer assets
const CACHE_NAME = 'sanctuary-athan-v4';
const APP_ICON = '/habibi-logo.png';
const APP_BADGE = '/habibi-logo.png';
const ADHAN_ASSETS = [
  '/',
  '/index.html',
  '/habibi-logo.png',
  'https://assets.mixkit.co/active_storage/sfx/2358/2358-preview.mp3'
];

let scheduledTimers = [];

// Open IndexedDB for offline alarm persistence in background
function openAlarmDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('sanctuary_sw_alarms_db', 1);
    request.onupgradeneeded = (e) => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains('scheduled_alarms')) {
        db.createObjectStore('scheduled_alarms', { keyPath: 'id' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function replaceAlarmsByType(alarmType, alarms) {
  try {
    const db = await openAlarmDB();
    const tx = db.transaction('scheduled_alarms', 'readwrite');
    const store = tx.objectStore('scheduled_alarms');
    const getAllReq = store.getAll();
    getAllReq.onsuccess = () => {
      const existing = getAllReq.result || [];
      existing.forEach((entry) => {
        if (entry.type === alarmType && !entry.triggered) {
          store.delete(entry.id);
        }
      });
      alarms.forEach((alarm) => store.put(alarm));
    };
    return new Promise((res) => {
      tx.oncomplete = () => res(true);
      tx.onerror = () => res(false);
    });
  } catch (e) {
    console.warn('Error replacing alarms in SW DB:', e);
    return false;
  }
}

function getActionsForType(type) {
  if (type === 'athan' || type === 'next_prayer') {
    return [
      { action: 'listen_athan', title: '🔊 Listen Adhan & Du\'a' },
      { action: 'open_qibla', title: '🧭 Qibla Compass' },
      { action: 'mark_prayed', title: '🤲 Claim +50 Hasanat' }
    ];
  }
  if (type === 'tahajjud') {
    return [
      { action: 'open_tahajjud', title: '🤲 Read Tahajjud Duas' },
      { action: 'open_quran', title: '📖 Quran Recitation' }
    ];
  }
  if (type === 'whitedays') {
    return [
      { action: 'open_fasting', title: '🌙 Set Fasting Intention' },
      { action: 'open_calendar', title: '📅 Islamic Calendar' }
    ];
  }
  return [];
}

function buildNotificationOptions(item, overrideBody, overrideTitle) {
  const type = item.type || 'system';
  const prayerName = item.prayerName || item.prayer || 'Prayer';
  const prayerTime = item.prayerTime || item.displayTime || '';
  return {
    title: overrideTitle || item.title || '🕌 Habibi Sanctuary',
    options: {
      body: overrideBody || item.body || 'Reminder from Habibi Islamic Sanctuary',
      icon: APP_ICON,
      badge: APP_BADGE,
      tag: item.tag || `${type}-${item.id || Date.now()}`,
      vibrate: [500, 150, 500, 150, 450, 150],
      requireInteraction: type === 'athan' || type === 'tahajjud' || type === 'next_prayer',
      renotify: true,
      silent: false,
      data: {
        actionUrl: item.actionUrl || '/#/prayers',
        prayerName,
        prayerTime,
        type
      },
      actions: getActionsForType(type)
    }
  };
}

function showAdhanNotification(prayerName, prayerTime, adhanVoice, tagOverride) {
  const prayerIcons = {
    Fajr: '🌅',
    Sunrise: '🌄',
    Dhuhr: '☀️',
    Asr: '🌤️',
    Maghrib: '🌇',
    Isha: '🌌',
    Jummah: '🕌'
  };

  const iconEmoji = prayerIcons[prayerName] || '🕌';
  const title = `${iconEmoji} Time for ${prayerName} Prayer (${prayerTime})`;
  const body = `The sacred call to prayer has begun (${adhanVoice}). Answer the call: "Hayya 'ala as-Salah, Hayya 'ala al-Falah."`;

  const options = {
    body,
    icon: APP_ICON,
    badge: APP_BADGE,
    tag: tagOverride || `athan-${prayerName}-${prayerTime}`,
    vibrate: [500, 150, 500, 150, 450, 150, 200, 100, 170, 50, 450, 150, 200, 100, 170, 50],
    requireInteraction: true,
    renotify: true,
    silent: false,
    data: {
      actionUrl: `/?athan=${encodeURIComponent(prayerName)}&time=${encodeURIComponent(prayerTime)}#/adhan`,
      prayerName,
      prayerTime,
      type: 'athan'
    },
    actions: getActionsForType('athan')
  };

  return self.registration.showNotification(title, options);
}

// Schedule OS-level notification trigger if browser supports Notification Triggers API (TimestampTrigger)
async function scheduleNativeWebTrigger(item) {
  try {
    if (
      typeof self !== 'undefined' &&
      'Notification' in self &&
      'showTrigger' in Notification.prototype &&
      typeof self.TimestampTrigger === 'function'
    ) {
      const ts = new Date(item.time).getTime();
      if (!Number.isFinite(ts) || ts <= Date.now()) return false;

      let built;
      if (item.type === 'athan') {
        built = buildNotificationOptions(
          item,
          `The sacred call to prayer has begun (${item.adhanVoice || 'Makkah Al-Mukarramah'}).`,
          `🕌 Time for ${item.prayer} Prayer (${item.displayTime || ''})`
        );
      } else {
        built = buildNotificationOptions(item);
      }

      built.options.showTrigger = new self.TimestampTrigger(ts);
      await self.registration.showNotification(built.title, built.options);
      return true;
    }
  } catch (e) {
    console.warn('TimestampTrigger scheduling unavailable:', e);
  }
  return false;
}

async function checkAndTriggerDueAlarms() {
  try {
    const db = await openAlarmDB();
    const tx = db.transaction('scheduled_alarms', 'readwrite');
    const store = tx.objectStore('scheduled_alarms');
    const request = store.getAll();
    request.onsuccess = () => {
      const alarms = request.result || [];
      const now = Date.now();
      alarms.forEach((item) => {
        const itemTime = new Date(item.time).getTime();
        if (!Number.isFinite(itemTime)) return;

        // Prune very old alarms (> 24 hours past)
        if (now - itemTime > 24 * 60 * 60 * 1000) {
          store.delete(item.id);
          return;
        }

        // Trigger if due within the last 15 minutes and not yet triggered
        if (itemTime <= now && now - itemTime < 15 * 60 * 1000 && !item.triggered) {
          item.triggered = true;
          store.put(item);
          if (item.type === 'athan') {
            showAdhanNotification(
              item.prayer,
              item.displayTime,
              item.adhanVoice || 'Makkah Al-Mukarramah',
              item.id
            );
          } else {
            const built = buildNotificationOptions(item);
            self.registration.showNotification(built.title, built.options);
          }
        }
      });
    };
  } catch (e) {
    console.warn('Check due alarms failed:', e);
  }
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ADHAN_ASSETS).catch((err) => {
        console.warn('Pre-caching some assets failed non-fatally:', err);
      });
    }).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    Promise.all([
      caches.keys().then((keys) => {
        return Promise.all(
          keys.map((key) => {
            if (key !== CACHE_NAME) {
              return caches.delete(key);
            }
          })
        );
      }),
      self.clients.claim(),
      checkAndTriggerDueAlarms()
    ])
  );
});

function scheduleInMemoryFallbackTimers(dbItems) {
  dbItems.forEach((item) => {
    const delayMs = new Date(item.time).getTime() - Date.now();
    // Schedule OS TimestampTrigger when supported, and short-horizon setTimeout when within 12h
    scheduleNativeWebTrigger(item);
    if (delayMs > 0 && delayMs < 12 * 60 * 60 * 1000) {
      const timerId = setTimeout(() => {
        checkAndTriggerDueAlarms();
      }, delayMs + 250);
      scheduledTimers.push(timerId);
    }
  });
}

// Listen for messages from web application
self.addEventListener('message', (event) => {
  const data = event.data;
  if (!data) return;

  if (data.type === 'CHECK_DUE_ALARMS') {
    event.waitUntil ? event.waitUntil(checkAndTriggerDueAlarms()) : checkAndTriggerDueAlarms();
    return;
  }

  if (data.type === 'SCHEDULE_PRAYER_NOTIFICATIONS') {
    scheduledTimers.forEach((t) => clearTimeout(t));
    scheduledTimers = [];

    const schedule = data.schedule || [];
    const adhanVoice = data.adhanVoice || 'Makkah Al-Mukarramah';

    const dbItems = schedule.map((item) => ({
      id: item.id || `prayer-${item.prayer}-${new Date(item.time).getTime()}`,
      prayer: item.prayer,
      prayerName: item.prayer,
      prayerTime: item.displayTime,
      time: item.time,
      displayTime: item.displayTime,
      adhanVoice,
      type: 'athan',
      actionUrl: `/?athan=${encodeURIComponent(item.prayer)}&time=${encodeURIComponent(item.displayTime)}#/adhan`,
      triggered: false
    }));

    replaceAlarmsByType('athan', dbItems).then(() => {
      scheduleInMemoryFallbackTimers(dbItems);
    });
    return;
  }

  if (data.type === 'SCHEDULE_NEXT_PRAYER_NOTIFICATIONS') {
    const schedule = data.schedule || [];
    const dbItems = schedule.map((item) => ({
      id: item.id || `next-prayer-${item.prayerName}-${new Date(item.time).getTime()}`,
      prayer: item.prayerName,
      prayerName: item.prayerName,
      prayerTime: item.prayerTime,
      time: item.time,
      title: item.title || `⏳ Next Prayer: ${item.prayerName} in 15 min (${item.prayerTime})`,
      body: item.body || `Prepare Wudu: ${item.prayerName} enters at ${item.prayerTime}.`,
      type: 'next_prayer',
      actionUrl: item.actionUrl || '/#/prayers',
      triggered: false
    }));

    replaceAlarmsByType('next_prayer', dbItems).then(() => {
      scheduleInMemoryFallbackTimers(dbItems);
    });
    return;
  }

  if (data.type === 'SCHEDULE_TAHAJJUD_NOTIFICATIONS') {
    const schedule = data.schedule || [];
    const dbItems = schedule.map((item) => ({
      id: `tahajjud-${new Date(item.time).getTime()}`,
      title: item.title || '🌌 Tahajjud & Qiyam Al-Layl',
      body: item.body || 'The Lord descends to the lowest heaven in the last third of the night. Stand in Qiyam.',
      time: item.time,
      type: 'tahajjud',
      actionUrl: item.actionUrl || '/#/resources',
      triggered: false
    }));
    replaceAlarmsByType('tahajjud', dbItems).then(() => {
      scheduleInMemoryFallbackTimers(dbItems);
    });
    return;
  }

  if (data.type === 'SCHEDULE_WHITEDAYS_NOTIFICATIONS') {
    const schedule = data.schedule || [];
    const dbItems = schedule.map((item) => ({
      id: `whitedays-${new Date(item.time).getTime()}`,
      title: item.title || '🌙 White Days Sunnah Fast',
      body: item.body || 'Reminder for Ayyam al-Beed Sunnah Fasting (13th, 14th, 15th of the lunar month).',
      time: item.time,
      type: 'whitedays',
      actionUrl: item.actionUrl || '/#/resources',
      triggered: false
    }));
    replaceAlarmsByType('whitedays', dbItems).then(() => {
      scheduleInMemoryFallbackTimers(dbItems);
    });
    return;
  }

  if (data.type === 'SCHEDULE_ADHKAR_NOTIFICATIONS') {
    const schedule = data.schedule || [];
    const dbItems = schedule.map((item) => ({
      id: `adhkar-${new Date(item.time).getTime()}`,
      title: item.title || '📿 Daily Adhkar & Remembrance',
      body: item.body || 'Begin your remembrance of Allah.',
      time: item.time,
      type: 'adhkar',
      actionUrl: item.actionUrl || '/#/resources',
      triggered: false
    }));
    replaceAlarmsByType('adhkar', dbItems).then(() => {
      scheduleInMemoryFallbackTimers(dbItems);
    });
    return;
  }

  if (data.type === 'SCHEDULE_RAMADAN_NOTIFICATIONS') {
    const schedule = data.schedule || [];
    const dbItems = schedule.map((item) => ({
      id: item.id || `ramadan-${new Date(item.time).getTime()}`,
      title: item.title || '🌙 Ramadan Sanctuary Reminder',
      body: item.body || 'Stay mindful of Suhoor, Iftar, and night prayers.',
      time: item.time,
      type: 'ramadan',
      actionUrl: item.actionUrl || '/#/ramadan',
      triggered: false
    }));
    replaceAlarmsByType('ramadan', dbItems).then(() => {
      scheduleInMemoryFallbackTimers(dbItems);
    });
    return;
  }

  if (data.type === 'TEST_PRAYER_ALARM') {
    const delayMs = data.delayMs || 3000;
    const prayerName = data.prayerName || 'Asr';
    const prayerTime = data.prayerTime || '16:30';
    const adhanVoice = data.adhanVoice || 'Makkah Al-Mukarramah';

    setTimeout(() => {
      showAdhanNotification(prayerName, prayerTime, adhanVoice, `athan-test-${Date.now()}`);
    }, delayMs);
    return;
  }

  if (data.type === 'TEST_CUSTOM_ALARM') {
    const delayMs = data.delayMs || 3000;
    const title = data.title || '🔔 Islamic Reminder Alarm';
    const body = data.body || 'Habibi Islamic Sanctuary reminder.';
    const tag = data.tag || `custom-${Date.now()}`;

    setTimeout(() => {
      self.registration.showNotification(title, {
        body,
        icon: APP_ICON,
        badge: APP_BADGE,
        vibrate: [500, 150, 500, 150, 400, 100],
        requireInteraction: true,
        renotify: true,
        tag,
        data: { actionUrl: data.actionUrl || '/#/notifications' }
      });
    }, delayMs);
  }
});

// Push notification event for true locked-screen / closed-app cloud-triggered delivery
self.addEventListener('push', (event) => {
  let data = {
    title: '🕌 Sacred Call to Prayer',
    body: 'Time for prayer. Come to prayer, come to success.',
    type: 'prayer',
    prayerName: 'Prayer',
    prayerTime: '',
    actionUrl: '/#/prayers'
  };
  try {
    if (event.data) {
      data = { ...data, ...event.data.json() };
    }
  } catch (e) {
    if (event.data) {
      data.body = event.data.text();
    }
  }

  const prayerName = data.prayerName || 'Prayer';
  const prayerTime = data.prayerTime || '';
  const notifType = data.type || 'athan';
  const actionUrl = data.actionUrl || (prayerName ? `/?athan=${encodeURIComponent(prayerName)}#/adhan` : '/#/prayers');

  const options = {
    body: data.body,
    icon: APP_ICON,
    badge: APP_BADGE,
    vibrate: [500, 150, 500, 150, 450, 150, 200, 100, 170, 50, 450, 150, 200, 100, 170, 50],
    tag: `${notifType}-${prayerName}-${Date.now()}`,
    requireInteraction: true,
    renotify: true,
    silent: false,
    data: {
      actionUrl,
      prayerName,
      prayerTime,
      type: notifType
    },
    actions: getActionsForType(notifType === 'prayer' ? 'athan' : notifType)
  };

  event.waitUntil(
    Promise.all([
      self.registration.showNotification(data.title, options),
      checkAndTriggerDueAlarms()
    ])
  );
});

// Periodic & one-off background sync events
self.addEventListener('periodicsync', (event) => {
  event.waitUntil(checkAndTriggerDueAlarms());
});

self.addEventListener('sync', (event) => {
  event.waitUntil(checkAndTriggerDueAlarms());
});

// Rich notification click and action engagement handling for HashRouter
self.addEventListener('notificationclick', (event) => {
  const notification = event.notification;
  const action = event.action;
  const data = notification.data || {};

  notification.close();

  const rawActionUrl = data.actionUrl || '/#/notifications';
  let targetPath = rawActionUrl;
  if (rawActionUrl.startsWith('/') && !rawActionUrl.startsWith('/#/') && !rawActionUrl.startsWith('/?')) {
    targetPath = `/#${rawActionUrl}`;
  } else if (rawActionUrl.startsWith('#/')) {
    targetPath = `/${rawActionUrl}`;
  }

  const prayerName = data.prayerName || 'Prayer';

  if (action === 'listen_athan') {
    targetPath = `/?athan=${encodeURIComponent(prayerName)}&autoplay=true#/adhan`;
  } else if (action === 'open_qibla') {
    targetPath = '/#/qibla';
  } else if (action === 'mark_prayed') {
    targetPath = `/?claimed_prayer=${encodeURIComponent(prayerName)}&hasanat=50#/prayers`;
  } else if (action === 'open_tahajjud') {
    targetPath = '/#/resources?resId=adhkar';
  } else if (action === 'open_calendar' || action === 'open_fasting') {
    targetPath = '/#/resources?resId=calendar';
  } else if (action === 'open_quran') {
    targetPath = '/#/resources?resId=quran';
  }

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((windowClients) => {
      for (let i = 0; i < windowClients.length; i++) {
        const client = windowClients[i];
        if ('focus' in client) {
          client.postMessage({
            type: 'ATHAN_NOTIFICATION_CLICKED',
            action,
            prayerName,
            targetPath,
            data: {
              ...data,
              title: notification.title,
              body: notification.body,
              actionUrl: targetPath
            }
          });
          return client.focus();
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow(targetPath);
      }
    })
  );
});
