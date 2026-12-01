/**
 * Native & Hybrid Audio Bridge for Android APK / AAB (Capacitor WebView) & Mobile Browsers
 * Ensures all non-Quran audio (Adhan, Duas, Hadiths, 99 Names, Baby Names, Notifications, Soundscapes)
 * plays reliably even where Android SystemWebView blocks SpeechSynthesis or cross-origin MediaElementAudioSource.
 */

interface AndroidAudioBridgeInterface {
  isAvailable?: () => boolean;
  isSpeakReady?: () => boolean;
  isSpeaking?: () => boolean;
  openExternalUrl?: (url: string) => boolean;
  consumePendingDeepLink?: () => string | null;
  speak: (text: string, lang: string, rate: number, sessionId: string) => boolean;
  stopSpeak: () => void;
  playUrl: (url: string, volume: number, loop: boolean, sessionId: string) => void;
  setUrlVolume?: (volume: number) => void;
  stopUrl: () => void;
  playNotificationSound: () => void;
  scheduleNativeAlarms?: (alarmsJson: string) => void;
  cancelNativeAlarmsByPrefix?: (prefix: string) => void;
}

const ttsEndCallbacks = new Map<string, () => void>();
const ttsWatchdogs = new Map<string, any>();
const audioEndCallbacks = new Map<string, () => void>();
const audioErrorCallbacks = new Map<string, () => void>();
const deepLinkListeners = new Set<(url: string) => void>();

let sharedAudioCtx: AudioContext | null = null;
let sessionSeq = 0;

function clearTtsWatchdog(sessionId: string) {
  const timer = ttsWatchdogs.get(sessionId);
  if (timer) {
    clearInterval(timer);
    ttsWatchdogs.delete(sessionId);
  }
}

if (typeof window !== 'undefined') {
  (window as any).__onAndroidTtsEnd = (sessionId: string) => {
    clearTtsWatchdog(sessionId);
    const cb = ttsEndCallbacks.get(sessionId);
    if (cb) {
      ttsEndCallbacks.delete(sessionId);
      cb();
    }
  };

  (window as any).__onAndroidAudioEnd = (sessionId: string) => {
    const cb = audioEndCallbacks.get(sessionId);
    audioEndCallbacks.delete(sessionId);
    audioErrorCallbacks.delete(sessionId);
    if (cb) cb();
  };

  (window as any).__onAndroidAudioError = (sessionId: string) => {
    const cb = audioErrorCallbacks.get(sessionId);
    audioEndCallbacks.delete(sessionId);
    audioErrorCallbacks.delete(sessionId);
    if (cb) cb();
  };

  (window as any).__onNativeDeepLink = (url: string) => {
    if (!url) return;
    deepLinkListeners.forEach((fn) => {
      try {
        fn(url);
      } catch (e) {
        console.warn('Deep link listener error:', e);
      }
    });
  };
}

export class NativeAudioBridge {
  static getAndroidBridge(): AndroidAudioBridgeInterface | null {
    if (typeof window === 'undefined') return null;
    const bridge = (window as any).AndroidAudioBridge;
    if (bridge && typeof bridge.speak === 'function') {
      return bridge as AndroidAudioBridgeInterface;
    }
    return null;
  }

  static isAndroidNative(): boolean {
    return this.getAndroidBridge() !== null;
  }

  static isCapacitorEnvironment(): boolean {
    if (typeof window === 'undefined') return false;
    return (
      this.isAndroidNative() ||
      window.location.href.startsWith('capacitor://') ||
      Boolean((window as any).Capacitor?.isNativePlatform?.()) ||
      (window.location.hostname === 'localhost' && !window.location.port) ||
      (window.location.hostname === '127.0.0.1' && !window.location.port)
    );
  }

  static openExternalUrl(url: string): boolean {
    if (!url || (!url.startsWith('https://') && !url.startsWith('http://'))) {
      return false;
    }
    const bridge = this.getAndroidBridge();
    if (bridge?.openExternalUrl) {
      try {
        return Boolean(bridge.openExternalUrl(url));
      } catch {
        return false;
      }
    }
    return false;
  }

  static onDeepLink(listener: (url: string) => void): () => void {
    deepLinkListeners.add(listener);
    const bridge = this.getAndroidBridge();
    if (bridge?.consumePendingDeepLink) {
      try {
        const pending = bridge.consumePendingDeepLink();
        if (pending && pending.startsWith('sanctuary://')) {
          setTimeout(() => listener(pending), 0);
        }
      } catch {}
    }
    return () => {
      deepLinkListeners.delete(listener);
    };
  }

  static isSpeakReadyNative(): boolean {
    const bridge = this.getAndroidBridge();
    if (!bridge) return false;
    try {
      return bridge.isSpeakReady ? Boolean(bridge.isSpeakReady()) : true;
    } catch {
      return false;
    }
  }

  static isSpeakingNative(): boolean {
    const bridge = this.getAndroidBridge();
    if (!bridge) return false;
    try {
      return bridge.isSpeaking ? Boolean(bridge.isSpeaking()) : false;
    } catch {
      return false;
    }
  }

  static getSharedAudioContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return null;
      if (!sharedAudioCtx || sharedAudioCtx.state === 'closed') {
        sharedAudioCtx = new AudioCtx();
      }
      if (sharedAudioCtx.state === 'suspended') {
        sharedAudioCtx.resume().catch(() => {});
      }
      return sharedAudioCtx;
    } catch {
      return null;
    }
  }

  /**
   * Speaks Arabic or English text using native Android TextToSpeech when running inside an APK/AAB.
   * Returns true if native TTS accepted the utterance.
   */
  static speakNative(
    text: string,
    lang: 'ar' | 'en',
    rate: number = 1.0,
    onDone?: () => void
  ): boolean {
    const bridge = this.getAndroidBridge();
    if (!bridge || !text.trim()) return false;

    const sessionId = `tts_${++sessionSeq}_${Date.now()}`;
    if (onDone) {
      ttsEndCallbacks.set(sessionId, onDone);
    }

    try {
      const started = bridge.speak(text, lang, rate, sessionId);
      if (!started) {
        ttsEndCallbacks.delete(sessionId);
        return false;
      }

      // Polling safety watchdog: NEVER interrupt while Android TTS reports active speaking
      const startedAt = Date.now();
      let seenSpeaking = false;
      const timer = setInterval(() => {
        if (!ttsEndCallbacks.has(sessionId)) {
          clearTtsWatchdog(sessionId);
          return;
        }
        const elapsed = Date.now() - startedAt;
        const currentlySpeaking = bridge.isSpeaking ? Boolean(bridge.isSpeaking()) : false;
        if (currentlySpeaking) {
          seenSpeaking = true;
        }
        const finishedQuietly = (seenSpeaking && !currentlySpeaking && elapsed > 1200) || (!currentlySpeaking && elapsed > 4500);
        const hardTimeout = elapsed > 90000;
        if (finishedQuietly || hardTimeout) {
          clearTtsWatchdog(sessionId);
          const pending = ttsEndCallbacks.get(sessionId);
          if (pending) {
            ttsEndCallbacks.delete(sessionId);
            pending();
          }
        }
      }, 650);
      ttsWatchdogs.set(sessionId, timer);

      return true;
    } catch {
      clearTtsWatchdog(sessionId);
      ttsEndCallbacks.delete(sessionId);
      return false;
    }
  }

  static stopNativeSpeak(): void {
    Array.from(ttsWatchdogs.keys()).forEach((id) => clearTtsWatchdog(id));
    ttsEndCallbacks.clear();
    const bridge = this.getAndroidBridge();
    if (bridge) {
      try {
        bridge.stopSpeak();
      } catch {}
    }
  }

  /**
   * Plays an audio URL through Android's native MediaPlayer inside APK/AAB bundles.
   * Bypasses WebView CORS / autoplay restrictions cleanly.
   */
  static playUrlNative(
    url: string,
    options?: {
      volume?: number;
      loop?: boolean;
      onEnd?: () => void;
      onError?: () => void;
    }
  ): boolean {
    const bridge = this.getAndroidBridge();
    if (!bridge || !url) return false;

    const sessionId = `aud_${++sessionSeq}_${Date.now()}`;
    if (options?.onEnd) audioEndCallbacks.set(sessionId, options.onEnd);
    if (options?.onError) audioErrorCallbacks.set(sessionId, options.onError);

    try {
      bridge.playUrl(
        url,
        Math.max(0, Math.min(1, options?.volume ?? 1.0)),
        Boolean(options?.loop),
        sessionId
      );
      return true;
    } catch {
      audioEndCallbacks.delete(sessionId);
      audioErrorCallbacks.delete(sessionId);
      return false;
    }
  }

  static setNativeUrlVolume(volume: number): void {
    const bridge = this.getAndroidBridge();
    if (bridge?.setUrlVolume) {
      try {
        bridge.setUrlVolume(Math.max(0, Math.min(1, volume)));
      } catch {}
    }
  }

  static stopUrlNative(): void {
    audioEndCallbacks.clear();
    audioErrorCallbacks.clear();
    const bridge = this.getAndroidBridge();
    if (bridge) {
      try {
        bridge.stopUrl();
      } catch {}
    }
  }

  static scheduleNativeAlarms(
    alarms: Array<{
      key: string;
      requestCode?: number;
      triggerAtMs: number;
      title: string;
      body: string;
      channelId: string;
      actionUrl?: string;
      prayerName?: string;
      prayerTime?: string;
      isExactPrayerAdhan?: boolean;
    }>
  ): boolean {
    const bridge = this.getAndroidBridge();
    if (!bridge?.scheduleNativeAlarms || !Array.isArray(alarms) || alarms.length === 0) {
      return false;
    }
    try {
      bridge.scheduleNativeAlarms(JSON.stringify(alarms));
      return true;
    } catch {
      return false;
    }
  }

  static cancelNativeAlarmsByPrefix(prefix: string): boolean {
    const bridge = this.getAndroidBridge();
    if (!bridge?.cancelNativeAlarmsByPrefix || !prefix) return false;
    try {
      bridge.cancelNativeAlarmsByPrefix(prefix);
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Crisp Web Audio chime that works 100% offline in browsers and Android WebView.
   */
  static playNotificationChime(volume: number = 0.25): void {
    const bridge = this.getAndroidBridge();
    const ctx = this.getSharedAudioContext();
    if (ctx) {
      try {
        const now = ctx.currentTime;
        const notes = [587.33, 880.0]; // D5 -> A5
        notes.forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, now + idx * 0.11);
          gain.gain.setValueAtTime(0.001, now + idx * 0.11);
          gain.gain.linearRampToValueAtTime(volume, now + idx * 0.11 + 0.02);
          gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.11 + 0.28);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now + idx * 0.11);
          osc.stop(now + idx * 0.11 + 0.3);
        });
        return;
      } catch {}
    }
    if (bridge) {
      try {
        bridge.playNotificationSound();
      } catch {}
    }
  }

  /**
   * Dignified Hijaz Maqam offline Adhan harmonic chime fallback when device is offline without cached MP3.
   */
  static playOfflineAdhanChime(volume: number = 0.5): void {
    const ctx = this.getSharedAudioContext();
    if (!ctx) {
      const bridge = this.getAndroidBridge();
      bridge?.playNotificationSound();
      return;
    }
    try {
      const now = ctx.currentTime;
      const hijazNotes = [
        { freq: 293.66, start: 0.0, dur: 0.7 },  // D4
        { freq: 311.13, start: 0.45, dur: 0.7 }, // Eb4
        { freq: 369.99, start: 0.9, dur: 0.8 },  // F#4
        { freq: 392.00, start: 1.4, dur: 0.9 },  // G4
        { freq: 440.00, start: 1.95, dur: 1.1 }, // A4
        { freq: 587.33, start: 2.6, dur: 1.4 }   // D5
      ];
      hijazNotes.forEach(({ freq, start, dur }) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + start);
        gain.gain.setValueAtTime(0.001, now + start);
        gain.gain.linearRampToValueAtTime(Math.min(0.45, volume * 0.35), now + start + 0.08);
        gain.gain.exponentialRampToValueAtTime(0.001, now + start + dur);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + start);
        osc.stop(now + start + dur + 0.05);
      });
    } catch {}
  }
}
