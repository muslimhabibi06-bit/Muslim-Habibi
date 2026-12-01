import { doc, getDoc, updateDoc, serverTimestamp, setDoc, db } from '../lib/sanctuaryStore.ts';
import { gatePassService } from './gatePassService.ts';

export type SubscriptionLifecyclePhase =
  | 'lifetime'
  | 'active'
  | 'half_used'
  | 'soon_done'
  | 'expired';

export interface TrialStatus {
  isPremium: boolean;
  isTrialActive: boolean;
  isTrialExpired: boolean;
  subscriptionExpired: boolean;
  trialStartMs: number;
  trialExpiresAtMs: number;
  premiumExpiresAtMs: number | null;
  totalDays: number;
  percentUsed: number;
  isHalfUsed: boolean;
  isExpiringSoon: boolean;
  lifecyclePhase: SubscriptionLifecyclePhase;
  daysRemaining: number;
  hoursRemaining: number;
  minutesRemaining: number;
  tier: string;
}

export interface SubscriptionLifecycleMessage {
  phase: SubscriptionLifecyclePhase;
  badge: string;
  headline: string;
  message: string;
  shortPillText: string;
  ctaLabel: string;
  tone: 'amber' | 'orange' | 'rose' | 'emerald';
  percentUsed: number;
  remainingLabel: string;
}

export interface PromoCodeResult {
  success: boolean;
  message: string;
  tierGranted?: string;
  daysGranted?: number;
}

// Strictly permitted free resources when trial is expired:
// 1. Qibla
// 2. Prayer Times
// 3. Tasbih
// 4. Hijri Calendar
// 5. Daily Athkar / Adhkar
export const EXPLICIT_FREE_RESOURCES = [
  'qibla',
  'prayer_times',
  'prayer-times',
  'prayers',
  'five_prayers',
  'prayers_guide',
  'five_pillars',
  'pillars',
  'arkan',
  'tasbih',
  'calendar',
  'calendar_view',
  'hijri-calendar',
  'adhkar',
  'daily_athkar',
  'athkar'
] as const;

export function isPermittedFreeResource(resourceIdOrPath: string): boolean {
  if (!resourceIdOrPath) return false;
  const clean = resourceIdOrPath.toLowerCase().replace(/^\//, '').replace(/-/g, '_').trim();
  const rawClean = resourceIdOrPath.toLowerCase().replace(/^\//, '').trim();
  return EXPLICIT_FREE_RESOURCES.some(f => {
    const fClean = f.toLowerCase().replace(/-/g, '_');
    return clean === fClean || rawClean === f || clean === f;
  });
}

const TRIAL_DURATION_DAYS = 3;
const TRIAL_DURATION_MS = TRIAL_DURATION_DAYS * 24 * 60 * 60 * 1000;
const STORAGE_TRIAL_START_KEY = 'sanctuary_trial_start_timestamp';
const STORAGE_PROMO_REDEEMED_KEY = 'sanctuary_promo_redeemed_list';
const STORAGE_PREMIUM_KEY = 'sanctuary_is_premium';
const STORAGE_PREMIUM_TIER_KEY = 'sanctuary_premium_tier';
const STORAGE_PREMIUM_EXPIRES_KEY = 'sanctuary_premium_expires_at';
const STORAGE_PREMIUM_STARTED_KEY = 'sanctuary_premium_started_at';
const STORAGE_PAID_AMOUNT_KEY = 'sanctuary_paid_amount';
const STORAGE_SUBSCRIPTION_EXPIRED_KEY = 'sanctuary_subscription_expired';
const CONFIRMED_PAYMENT_SYNC_KEY = 'sanctuary_confirmed_payment_sync';

function parseTimestampMs(raw: unknown): number | null {
  if (!raw) return null;
  if (typeof raw === 'number') return Number.isFinite(raw) ? raw : null;
  if (raw instanceof Date) {
    const t = raw.getTime();
    return Number.isFinite(t) ? t : null;
  }
  if (typeof (raw as any)?.toDate === 'function') {
    const t = (raw as any).toDate().getTime();
    return Number.isFinite(t) ? t : null;
  }
  if (typeof (raw as any)?.seconds === 'number') {
    const t = (raw as any).seconds * 1000;
    return Number.isFinite(t) ? t : null;
  }
  if (typeof raw === 'string') {
    const trimmed = raw.trim();
    if (!trimmed) return null;
    const asNum = Number(trimmed);
    const t = Number.isFinite(asNum) && /^\d+$/.test(trimmed) ? asNum : new Date(trimmed).getTime();
    return Number.isFinite(t) ? t : null;
  }
  return null;
}

// Team inserted promo & VIP activation codes
const SYSTEM_PROMO_CODES: Record<string, { tier: string; days: number; desc: string }> = {
  'MH-VIP-2214': { tier: 'lifetime', days: 36500, desc: 'Master Sanctuary VIP - Permanent Unlimited Lifetime Access' },
  'MH-VIP2214': { tier: 'lifetime', days: 36500, desc: 'Master Sanctuary VIP - Permanent Unlimited Lifetime Access' },
  'MHVIP2214': { tier: 'lifetime', days: 36500, desc: 'Master Sanctuary VIP - Permanent Unlimited Lifetime Access' },
  'UMMAH2026': { tier: 'vip_yearly', days: 365, desc: '1 Year Free Ummah Global Access' },
  'RAMADAN': { tier: 'lifetime', days: 3650, desc: 'Ramadan Mubarak Lifetime Haven Access' },
  'BARAKAH': { tier: 'lifetime', days: 3650, desc: 'Lifetime Divine Barakah Pass' },
  'VIPPASS': { tier: 'vip_yearly', days: 365, desc: '365 Days (1 Full Year) Elite Sanctuary VIP Pass' },
  'ISLAMICHERO': { tier: 'lifetime', days: 3650, desc: 'Spiritual Champion Lifetime Access' },
  'SPECIALGUEST': { tier: 'lifetime', days: 3650, desc: 'VIP Honored Guest Pass' },
  'SALAM2026': { tier: 'lifetime', days: 3650, desc: 'Salam Peace Lifetime Access' },
  'DEEN2026': { tier: 'vip_yearly', days: 365, desc: '1 Year Deen Spiritual Pass' },
  'ALHAMDULILLAH': { tier: 'lifetime', days: 3650, desc: 'Gratitude Lifetime Access' },
  'HABIBI2026': { tier: 'lifetime', days: 3650, desc: 'Deen Habibi Special Lifetime Pass' },
  'TEST30': { tier: 'vip_yearly', days: 365, desc: '365 Days Sanctuary VIP Pass' }
};

class TrialService {
  /**
   * Initializes or returns the trial start timestamp
   */
  public getTrialStartTime(): number {
    try {
      const stored = localStorage.getItem(STORAGE_TRIAL_START_KEY);
      if (stored) {
        const parsed = parseInt(stored, 10);
        if (!isNaN(parsed) && parsed > 0) return parsed;
      }
      const now = Date.now();
      localStorage.setItem(STORAGE_TRIAL_START_KEY, now.toString());
      return now;
    } catch {
      return Date.now();
    }
  }

  /**
   * Clears cached local premium flags whenever a subscription period expires.
   */
  public clearExpiredLocalPremium(uid?: string): void {
    try {
      localStorage.removeItem(STORAGE_PREMIUM_KEY);
      localStorage.removeItem(STORAGE_PREMIUM_TIER_KEY);
      localStorage.removeItem(STORAGE_PREMIUM_EXPIRES_KEY);
      localStorage.removeItem(STORAGE_PREMIUM_STARTED_KEY);
      localStorage.removeItem(STORAGE_PAID_AMOUNT_KEY);
      localStorage.removeItem(CONFIRMED_PAYMENT_SYNC_KEY);
      localStorage.setItem(STORAGE_SUBSCRIPTION_EXPIRED_KEY, 'true');

      const updateCachedProfile = (key: string) => {
        const raw = localStorage.getItem(key);
        if (!raw) return;
        const parsed = JSON.parse(raw);
        if (parsed && parsed.isPremium) {
          parsed.isPremium = false;
          parsed.subscriptionTier = 'free';
          localStorage.setItem(key, JSON.stringify(parsed));
        }
      };

      updateCachedProfile('sanctuary_local_user');
      if (uid) updateCachedProfile(`sanctuary_profile_${uid}`);
    } catch {
      // ignore storage errors
    }
  }

  /**
   * Computes the current trial and premium status including lifecycle phase
   */
  public getStatus(currentUser?: any): TrialStatus {
    const trialStartMs = this.getTrialStartTime();
    const trialExpiresAtMs = trialStartMs + TRIAL_DURATION_MS;
    const now = Date.now();

    const isLocalPremium = localStorage.getItem(STORAGE_PREMIUM_KEY) === 'true';
    const localTier = localStorage.getItem(STORAGE_PREMIUM_TIER_KEY) || 'free';
    const localExpiresMs = parseTimestampMs(localStorage.getItem(STORAGE_PREMIUM_EXPIRES_KEY));
    const userExpiresMs = parseTimestampMs(currentUser?.premiumExpiresAt);

    let hasPendingConfirmedSync = false;
    try {
      const rawSync = localStorage.getItem(CONFIRMED_PAYMENT_SYNC_KEY);
      if (rawSync) {
        const parsedSync = JSON.parse(rawSync);
        const syncExp = parseTimestampMs(parsedSync?.expiresAt);
        if (syncExp !== null && syncExp > now) {
          hasPendingConfirmedSync = true;
        }
      }
    } catch {
      hasPendingConfirmedSync = false;
    }

    const explicitlyLockedServerSide =
      currentUser &&
      currentUser.isPremium === false &&
      (currentUser.subscriptionTier === 'free' || currentUser.subscriptionExpired === true) &&
      !hasPendingConfirmedSync;

    let isPremium = explicitlyLockedServerSide
      ? false
      : isLocalPremium || (currentUser && currentUser.isPremium === true);
    let tier = explicitlyLockedServerSide
      ? 'free'
      : (currentUser && currentUser.subscriptionTier) || localTier || 'free';

    if (explicitlyLockedServerSide && isLocalPremium) {
      this.clearExpiredLocalPremium(currentUser?.uid);
    }

    const lowerTier = String(tier).toLowerCase();
    const storedPaidAmount = (() => {
      if (currentUser?.paidAmount !== undefined && currentUser?.paidAmount !== null) {
        return Number(currentUser.paidAmount);
      }
      try {
        const raw = localStorage.getItem(STORAGE_PAID_AMOUNT_KEY);
        return raw ? Number(raw) : NaN;
      } catch {
        return NaN;
      }
    })();

    const isLifetimeTier =
      !explicitlyLockedServerSide &&
      (lowerTier === 'lifetime' ||
        lowerTier.includes('lifetime') ||
        lowerTier.includes('barakah') ||
        lowerTier.includes('special') ||
        currentUser?.unlimitedVip === true);

    const isExplicitStandard30 =
      (Number.isFinite(storedPaidAmount) && storedPaidAmount > 0 && storedPaidAmount < 15) ||
      lowerTier.includes('standard') ||
      lowerTier.includes('monthly') ||
      lowerTier.includes('30');

    const inferredDays = isExplicitStandard30
      ? 30
      : lowerTier.includes('vip') ||
        lowerTier.includes('annual') ||
        lowerTier.includes('yearly') ||
        lowerTier.includes('365')
      ? 365
      : 30;
    const totalMs = inferredDays * 86400000;

    const storedStartedMs = parseTimestampMs(localStorage.getItem(STORAGE_PREMIUM_STARTED_KEY));
    const userActivatedMs = parseTimestampMs(currentUser?.premiumActivatedAt);
    const resolvedStartedMs = userActivatedMs ?? storedStartedMs;

    // Prefer explicit expiry timestamp; fallback to activation timestamp + plan duration for date-bound plans
    let premiumExpiresAtMs: number | null = userExpiresMs ?? localExpiresMs;
    if (premiumExpiresAtMs === null && isPremium && !isLifetimeTier && resolvedStartedMs !== null) {
      premiumExpiresAtMs = resolvedStartedMs + totalMs;
    }

    let subscriptionExpired = false;
    try {
      subscriptionExpired = localStorage.getItem(STORAGE_SUBSCRIPTION_EXPIRED_KEY) === 'true';
    } catch {
      subscriptionExpired = false;
    }

    if (currentUser?.subscriptionExpired === true) {
      subscriptionExpired = true;
    }

    // Strict expiration lock: once the given plan period has elapsed, lock immediately
    if (isPremium && !isLifetimeTier && premiumExpiresAtMs !== null && now >= premiumExpiresAtMs) {
      isPremium = false;
      tier = 'free';
      subscriptionExpired = true;
      this.clearExpiredLocalPremium(currentUser?.uid);
    } else if (!isPremium && premiumExpiresAtMs !== null && now >= premiumExpiresAtMs && !isLifetimeTier) {
      subscriptionExpired = true;
    }

    if (isPremium) {
      if (isLifetimeTier || (premiumExpiresAtMs && premiumExpiresAtMs - now > 730 * 86400000)) {
        return {
          isPremium: true,
          isTrialActive: false,
          isTrialExpired: false,
          subscriptionExpired: false,
          trialStartMs,
          trialExpiresAtMs,
          premiumExpiresAtMs,
          totalDays: 3650,
          percentUsed: 0,
          isHalfUsed: false,
          isExpiringSoon: false,
          lifecyclePhase: 'lifetime',
          daysRemaining: 999,
          hoursRemaining: 23,
          minutesRemaining: 59,
          tier: tier || 'lifetime'
        };
      }

      const resolvedExpiresAtMs =
        premiumExpiresAtMs ??
        (resolvedStartedMs !== null ? resolvedStartedMs + totalMs : now + totalMs);
      const resolvedStartMs = resolvedStartedMs ?? (resolvedExpiresAtMs - totalMs);
      const durationMs = Math.max(60000, resolvedExpiresAtMs - resolvedStartMs);
      const remainingMs = Math.max(0, resolvedExpiresAtMs - now);
      const elapsedMs = Math.max(0, durationMs - remainingMs);
      const percentUsed = Math.min(100, Math.max(0, Math.round((elapsedMs / durationMs) * 100)));

      const daysRemaining = Math.max(0, Math.floor(remainingMs / 86400000));
      const hoursRemaining = Math.max(0, Math.floor((remainingMs % 86400000) / 3600000));
      const minutesRemaining = Math.max(0, Math.floor((remainingMs % 3600000) / 60000));

      const soonThresholdMs = inferredDays >= 365 ? 14 * 86400000 : 5 * 86400000;
      const isExpiringSoon = remainingMs > 0 && remainingMs <= soonThresholdMs;
      const isHalfUsed = percentUsed >= 50 && remainingMs > 0;
      const lifecyclePhase: SubscriptionLifecyclePhase =
        remainingMs <= 0
          ? 'expired'
          : isExpiringSoon
          ? 'soon_done'
          : isHalfUsed
          ? 'half_used'
          : 'active';

      return {
        isPremium: remainingMs > 0,
        isTrialActive: false,
        isTrialExpired: remainingMs <= 0,
        subscriptionExpired: remainingMs <= 0,
        trialStartMs,
        trialExpiresAtMs,
        premiumExpiresAtMs: resolvedExpiresAtMs,
        totalDays: Math.max(1, Math.round(durationMs / 86400000)),
        percentUsed,
        isHalfUsed,
        isExpiringSoon,
        lifecyclePhase,
        daysRemaining,
        hoursRemaining,
        minutesRemaining,
        tier: tier || (inferredDays >= 365 ? 'annual' : 'monthly')
      };
    }

    const diffMs = trialExpiresAtMs - now;
    const isTrialActive = !subscriptionExpired && diffMs > 0;
    const isTrialExpired = subscriptionExpired || diffMs <= 0;

    const daysRemaining = isTrialExpired ? 0 : Math.max(0, Math.floor(diffMs / (1000 * 60 * 60 * 24)));
    const hoursRemaining = isTrialExpired ? 0 : Math.max(0, Math.floor((diffMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)));
    const minutesRemaining = isTrialExpired ? 0 : Math.max(0, Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60)));

    const elapsedMs = isTrialExpired ? TRIAL_DURATION_MS : Math.min(TRIAL_DURATION_MS, Math.max(0, now - trialStartMs));
    const percentUsed = isTrialExpired
      ? 100
      : Math.min(99, Math.max(0, Math.round((elapsedMs / TRIAL_DURATION_MS) * 100)));
    const isExpiringSoon = isTrialActive && diffMs <= 24 * 60 * 60 * 1000;
    const isHalfUsed = isTrialActive && percentUsed >= 50;
    const lifecyclePhase: SubscriptionLifecyclePhase = isTrialExpired
      ? 'expired'
      : isExpiringSoon
      ? 'soon_done'
      : isHalfUsed
      ? 'half_used'
      : 'active';

    return {
      isPremium: false,
      isTrialActive,
      isTrialExpired,
      subscriptionExpired,
      trialStartMs,
      trialExpiresAtMs,
      premiumExpiresAtMs,
      totalDays: TRIAL_DURATION_DAYS,
      percentUsed,
      isHalfUsed,
      isExpiringSoon,
      lifecyclePhase,
      daysRemaining,
      hoursRemaining,
      minutesRemaining,
      tier: 'free_trial'
    };
  }

  /**
   * Synchronizes expired subscription lock back to Firestore and dispatches UI refresh if needed.
   */
  public async syncExpiration(currentUser?: any): Promise<TrialStatus> {
    const hadRemotePremium = Boolean(currentUser?.isPremium);
    const status = this.getStatus(currentUser);

    if (hadRemotePremium && !status.isPremium) {
      this.clearExpiredLocalPremium(currentUser?.uid);
      if (currentUser?.uid && !currentUser.uid.startsWith('local_') && !currentUser.uid.startsWith('guest_')) {
        try {
          await updateDoc(doc(db, 'users', currentUser.uid), {
            isPremium: false,
            subscriptionTier: 'free',
            subscriptionExpired: true
          });
        } catch (err) {
          console.warn('Firestore auto-expiration sync warning:', err);
        }
      }
      window.dispatchEvent(new CustomEvent('sanctuary_user_updated', {
        detail: {
          uid: currentUser?.uid,
          isPremium: false,
          subscriptionTier: 'free',
          subscriptionExpired: true
        }
      }));
    }

    return status;
  }

  /**
   * Returns user-facing lifecycle messaging (Pay Premium, Soon Getting Done, Use Half of Subscription)
   */
  public getLifecycleMessage(currentUser?: any): SubscriptionLifecycleMessage {
    const status = this.getStatus(currentUser);
    const remainingLabel =
      status.lifecyclePhase === 'lifetime'
        ? 'Unlimited'
        : status.daysRemaining > 0
        ? `${status.daysRemaining}d ${status.hoursRemaining}h left`
        : status.hoursRemaining > 0 || status.minutesRemaining > 0
        ? `${status.hoursRemaining}h ${status.minutesRemaining}m left`
        : 'Ended';

    if (status.lifecyclePhase === 'lifetime') {
      return {
        phase: 'lifetime',
        badge: 'Master VIP',
        headline: 'Permanent Sanctuary VIP Active',
        message: 'Your lifetime Sanctuary pass is active across Quran audio, Aliyah AI, Khatam Journey, and all sacred tools.',
        shortPillText: 'Master VIP Active',
        ctaLabel: 'View Pass',
        tone: 'amber',
        percentUsed: 0,
        remainingLabel
      };
    }

    if (status.lifecyclePhase === 'expired') {
      if (status.subscriptionExpired) {
        return {
          phase: 'expired',
          badge: 'Plan Expired',
          headline: 'Your Subscription Period Has Ended',
          message: 'Your subscription period has ended and premium plans are now locked. Renew ($3.00 or $21.00 USD) or redeem a valid pass to unlock VIP access again.',
          shortPillText: 'Plan Expired • Renew',
          ctaLabel: 'Renew Premium',
          tone: 'rose',
          percentUsed: 100,
          remainingLabel: '0d left'
        };
      }
      return {
        phase: 'expired',
        badge: 'Pay Premium',
        headline: 'Pay Premium to Unlock All Sanctuary Features',
        message: 'Your free trial is finished. Pay Premium now ($3.00 or $21.00 USD) to restore Aliyah AI, Khatam Journey, Hifz Studio, and VIP streams.',
        shortPillText: 'Pay Premium • Trial Ended',
        ctaLabel: 'Pay Premium',
        tone: 'rose',
        percentUsed: 100,
        remainingLabel: '0d left'
      };
    }

    if (status.lifecyclePhase === 'soon_done') {
      return {
        phase: 'soon_done',
        badge: 'Soon Getting Done',
        headline: status.isPremium
          ? 'Your Subscription Is Soon Getting Done'
          : 'Your Free Trial Is Soon Getting Done',
        message: `Only ${remainingLabel} (${status.percentUsed}% used). Pay Premium now so your Khatam tracking, Aliyah AI, and VIP streams stay active without interruption.`,
        shortPillText: `Soon Getting Done • ${remainingLabel}`,
        ctaLabel: 'Pay Premium',
        tone: 'orange',
        percentUsed: status.percentUsed,
        remainingLabel
      };
    }

    if (status.lifecyclePhase === 'half_used') {
      return {
        phase: 'half_used',
        badge: 'Half Used',
        headline: status.isPremium
          ? `You've Used Half of Your Subscription (${status.percentUsed}%)`
          : `You've Used Half of Your Free Trial (${status.percentUsed}%)`,
        message: status.isPremium
          ? `You are halfway through your ${status.totalDays}-day Sanctuary subscription (${remainingLabel}). Make full use of Khatam, Hifz & Aliyah AI, or extend anytime.`
          : `Half of your 3-day free trial is used (${remainingLabel}). Enjoy every sacred tool now or choose a 30-day ($3) or 365-day ($21) pass.`,
        shortPillText: `Half Used (${status.percentUsed}%) • ${remainingLabel}`,
        ctaLabel: status.isPremium ? 'Extend Pass' : 'Pay Premium',
        tone: 'amber',
        percentUsed: status.percentUsed,
        remainingLabel
      };
    }

    return {
      phase: 'active',
      badge: status.isPremium ? 'Premium Active' : 'Trial Active',
      headline: status.isPremium
        ? `Sanctuary Subscription Active (${remainingLabel})`
        : `3-Day Free Trial Active (${remainingLabel})`,
      message: status.isPremium
        ? `Your ${status.totalDays}-day pass is active (${status.percentUsed}% used). All VIP Quran, AI & Khatam features are unlocked.`
        : `All Sanctuary tools are open during your trial (${status.percentUsed}% used). Choose the $3 (30-day) or $21 (365-day) pass anytime.`,
      shortPillText: status.isPremium
        ? `Premium • ${remainingLabel}`
        : `Trial • ${remainingLabel}`,
      ctaLabel: status.isPremium ? 'Manage Pass' : 'Pay Premium',
      tone: 'emerald',
      percentUsed: status.percentUsed,
      remainingLabel
    };
  }

  /**
   * Redeems a promo or activation code
   */
  public async redeemCode(rawCode: string, currentUser?: any): Promise<PromoCodeResult> {
    const code = (rawCode || '').trim().toUpperCase().replace(/\s+/g, '');

    if (!code) {
      return {
        success: false,
        message: 'Please enter a valid activation or promo code.'
      };
    }

    // Check if it's an MH Gate Pass code (15-char MH-... or MH-VIP...)
    if (gatePassService.isValidCodeFormat(code) || code.startsWith('MH-VIP') || code.startsWith('MHVIP')) {
      const result = await gatePassService.redeemGatePass(code, currentUser || { uid: 'guest_' + Date.now() });
      const days = result.daysGranted ?? 30;
      const tier = days > 365 ? 'lifetime' : days >= 365 ? 'vip_yearly' : 'standard_monthly';
      if (result.success) {
        this.applyPremium(tier, days);
        if (currentUser && currentUser.uid && !currentUser.uid.startsWith('local_') && !currentUser.uid.startsWith('guest_')) {
          try {
            const userRef = doc(db, 'users', currentUser.uid);
            await updateDoc(userRef, {
              isPremium: true,
              subscriptionExpired: false,
              subscriptionTier: tier,
              premiumActivatedAt: serverTimestamp(),
              premiumExpiresAt: new Date(Date.now() + days * 86400000).toISOString(),
              gatePassUsed: code
            });
          } catch (err) {
            console.warn("Firestore gate pass sync warning:", err);
          }
        }
      }
      return {
        success: result.success,
        message: result.message,
        tierGranted: tier,
        daysGranted: days
      };
    }

    // Check if it matches our system promo codes
    const promo = SYSTEM_PROMO_CODES[code];
    if (!promo) {
      return {
        success: false,
        message: `Invalid code "${code}". Please check your code or contact support.`
      };
    }

    // Check if user already redeemed this promo code
    try {
      const redeemedList = JSON.parse(localStorage.getItem(STORAGE_PROMO_REDEEMED_KEY) || '[]');
      if (redeemedList.includes(code)) {
        return {
          success: false,
          message: `Code "${code}" has already been redeemed on this device.`
        };
      }
      redeemedList.push(code);
      localStorage.setItem(STORAGE_PROMO_REDEEMED_KEY, JSON.stringify(redeemedList));
    } catch {}

    // Apply Premium
    this.applyPremium(promo.tier, promo.days);

    // Sync to Firestore if user is authenticated
    if (currentUser && currentUser.uid && !currentUser.uid.startsWith('local_') && !currentUser.uid.startsWith('guest_')) {
      try {
        const userRef = doc(db, 'users', currentUser.uid);
        await updateDoc(userRef, {
          isPremium: true,
          subscriptionTier: promo.tier,
          premiumActivatedAt: serverTimestamp(),
          premiumExpiresAt: new Date(Date.now() + promo.days * 86400000).toISOString(),
          promoCodeUsed: code
        });
      } catch (err) {
        console.warn("Firestore promo sync warning:", err);
      }
    }

    return {
      success: true,
      message: `🎉 Masha'Allah! Code "${code}" successfully verified! ${promo.desc} unlocked.`,
      tierGranted: promo.tier,
      daysGranted: promo.days
    };
  }

  /**
   * Applies premium status locally and dispatches global event
   */
  public applyPremium(tier: string = 'lifetime', days: number = 3650, paidAmount?: number): void {
    const now = Date.now();
    const startedIso = new Date(now).toISOString();
    const expiresDate = new Date(now + days * 86400000).toISOString();
    localStorage.removeItem(STORAGE_SUBSCRIPTION_EXPIRED_KEY);
    localStorage.setItem(STORAGE_PREMIUM_KEY, 'true');
    localStorage.setItem(STORAGE_PREMIUM_TIER_KEY, tier);
    localStorage.setItem(STORAGE_PREMIUM_EXPIRES_KEY, expiresDate);
    localStorage.setItem(STORAGE_PREMIUM_STARTED_KEY, now.toString());
    if (typeof paidAmount === 'number' && Number.isFinite(paidAmount) && paidAmount > 0) {
      localStorage.setItem(STORAGE_PAID_AMOUNT_KEY, String(paidAmount));
    } else {
      localStorage.removeItem(STORAGE_PAID_AMOUNT_KEY);
    }

    try {
      const localRaw = localStorage.getItem('sanctuary_local_user');
      if (localRaw) {
        const parsed = JSON.parse(localRaw);
        parsed.isPremium = true;
        parsed.subscriptionExpired = false;
        parsed.subscriptionTier = tier;
        parsed.premiumActivatedAt = startedIso;
        parsed.premiumExpiresAt = expiresDate;
        if (typeof paidAmount === 'number' && Number.isFinite(paidAmount) && paidAmount > 0) {
          parsed.paidAmount = paidAmount;
        }
        localStorage.setItem('sanctuary_local_user', JSON.stringify(parsed));
      }
    } catch {
      // ignore storage errors
    }

    // Dispatch global event for immediate reactivity
    window.dispatchEvent(new CustomEvent('sanctuary_user_updated', {
      detail: {
        isPremium: true,
        subscriptionExpired: false,
        subscriptionTier: tier,
        paidAmount,
        premiumActivatedAt: startedIso,
        premiumExpiresAt: expiresDate
      }
    }));

    window.dispatchEvent(new CustomEvent('sanctuary_premium_activated', {
      detail: {
        tier,
        days,
        paidAmount,
        expiresAt: expiresDate
      }
    }));
  }

  /**
   * Helper to reset trial for testing or demonstration
   */
  public resetTrialForTesting(): void {
    localStorage.removeItem(STORAGE_SUBSCRIPTION_EXPIRED_KEY);
    localStorage.removeItem(STORAGE_PREMIUM_KEY);
    localStorage.removeItem(STORAGE_PREMIUM_TIER_KEY);
    localStorage.removeItem(STORAGE_PREMIUM_EXPIRES_KEY);
    localStorage.removeItem(STORAGE_PREMIUM_STARTED_KEY);
    localStorage.setItem(STORAGE_TRIAL_START_KEY, Date.now().toString());
    window.dispatchEvent(new CustomEvent('sanctuary_user_updated', {
      detail: { isPremium: false, subscriptionTier: 'free' }
    }));
  }

  /**
   * Helper to force expire trial for testing paywall lock screen
   */
  public forceExpireTrialForTesting(): void {
    this.clearExpiredLocalPremium();
    // Set trial start to 4 days ago
    const past = Date.now() - (4 * 24 * 60 * 60 * 1000);
    localStorage.setItem(STORAGE_TRIAL_START_KEY, past.toString());
    window.dispatchEvent(new CustomEvent('sanctuary_user_updated', {
      detail: { isPremium: false, subscriptionTier: 'free' }
    }));
  }
}

export const trialService = new TrialService();
