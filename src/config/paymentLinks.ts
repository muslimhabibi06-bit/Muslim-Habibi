import { getApiBaseUrl } from '../lib/api';
import { NativeAudioBridge } from '../services/nativeAudioService';

/**
 * Aloha Sanctuary Official Payment Links
 *
 * Upper Link ($21 USD): VIP All-Access Pass (365 Days) -> https://paytrust.wrst.app/pay/5YLT0YCVWC
 * Lower Link ($3 USD): Standard Monthly Pass (30 Days) -> https://paytrust.wrst.app/pay/7K07ITTQV3
 */

export interface PaymentLinkConfig {
  id: 'vip' | 'standard';
  tier: 'vip_yearly' | 'standard_monthly';
  title: string;
  shortTitle: string;
  price: string;
  amount: number;
  currency: string;
  period: string;
  daysGranted: number;
  url: string;
  linkCode: string;
  hasanatBonus: number;
  badge: string;
  description: string;
}

export const PAYMENT_LINKS: {
  vip: PaymentLinkConfig;
  standard: PaymentLinkConfig;
} = {
  // Upper Link - $21.00 USD (365 Days)
  vip: {
    id: 'vip',
    tier: 'vip_yearly',
    title: 'VIP All-Access Pass (365 Days)',
    shortTitle: 'VIP Pass',
    price: '$21.00',
    amount: 21.0,
    currency: 'USD',
    period: '/ 365 Days',
    daysGranted: 365,
    url: 'https://paytrust.wrst.app/pay/5YLT0YCVWC',
    linkCode: '5YLT0YCVWC',
    hasanatBonus: 7500,
    badge: '365 DAYS VIP',
    description: 'Comprehensive spiritual power suite • AI Tajweed & 4K Streams • 365 Days VIP',
  },
  // Lower Link - $3.00 USD (30 Days)
  standard: {
    id: 'standard',
    tier: 'standard_monthly',
    title: 'Standard Sanctuary Pass (30 Days)',
    shortTitle: 'Standard Pass',
    price: '$3.00',
    amount: 3.0,
    currency: 'USD',
    period: '/ 30 Days',
    daysGranted: 30,
    url: 'https://paytrust.wrst.app/pay/7K07ITTQV3',
    linkCode: '7K07ITTQV3',
    hasanatBonus: 1000,
    badge: '30 DAYS PASS',
    description: 'Essential spiritual devotion suite • Ad-free & Audio Library • 30 Days Access',
  },
};

export function resolvePlanConfig(input: {
  amount?: number | string | null;
  plan?: string | null;
  tier?: string | null;
  linkId?: string | null;
  defaultPlan?: 'vip' | 'standard';
}): PaymentLinkConfig {
  // 1. Explicit USD amount always takes top priority ($3 = 30 days vs $21 = 365 days)
  if (input.amount !== undefined && input.amount !== null && String(input.amount).trim() !== '') {
    const cleaned = String(input.amount).replace(/[^0-9.]/g, '');
    const parsed = Number(cleaned);
    if (Number.isFinite(parsed) && parsed > 0) {
      if (parsed === 3 || parsed === 300 || (parsed < 15 && parsed !== 21)) {
        return PAYMENT_LINKS.standard;
      }
      if (parsed === 21 || parsed === 2100 || parsed >= 15) {
        return PAYMENT_LINKS.vip;
      }
    }
  }

  // 2. PayTrust link code match
  const linkVal = String(input.linkId || '').toUpperCase();
  if (linkVal.includes(PAYMENT_LINKS.vip.linkCode)) return PAYMENT_LINKS.vip;
  if (linkVal.includes(PAYMENT_LINKS.standard.linkCode)) return PAYMENT_LINKS.standard;

  // 3. Explicit plan/tier identifier match
  const candidates = [input.plan, input.tier]
    .filter(Boolean)
    .map((v) => String(v).trim().toLowerCase());

  for (const c of candidates) {
    if (
      c === 'vip' ||
      c === 'vip_monthly' ||
      c === 'vip_yearly' ||
      c === 'vip_365' ||
      c === 'annual' ||
      c === '21' ||
      c === '21.00' ||
      c.includes('vip')
    ) {
      return PAYMENT_LINKS.vip;
    }
    if (
      c === 'standard' ||
      c === 'standard_monthly' ||
      c === 'standard_annual' ||
      c === 'standard_30' ||
      c === 'standard_3' ||
      c === 'monthly' ||
      c === '3' ||
      c === '3.00' ||
      c.includes('standard')
    ) {
      return PAYMENT_LINKS.standard;
    }
  }

  return input.defaultPlan === 'vip' ? PAYMENT_LINKS.vip : PAYMENT_LINKS.standard;
}

export const getPaymentLinkByPlan = (
  plan:
    | 'monthly'
    | 'vip_monthly'
    | 'annual'
    | 'vip'
    | 'standard'
    | 'standard_monthly'
    | 'standard_annual'
    | 'vip_yearly'
    | string
): PaymentLinkConfig => {
  return resolvePlanConfig({ plan, defaultPlan: 'standard' });
};

export function isVipPlanTier(tier?: string | null, paidAmount?: number | string | null): boolean {
  if (paidAmount !== undefined && paidAmount !== null && String(paidAmount).trim() !== '') {
    const num = Number(paidAmount);
    if (Number.isFinite(num) && num > 0) {
      if (num === 3 || num === 300 || num < 15) return false;
      if (num === 21 || num === 2100 || num >= 15) return true;
    }
  }
  const lower = String(tier || '').toLowerCase();
  return (
    lower.includes('vip') ||
    lower.includes('lifetime') ||
    lower.includes('unlimited') ||
    lower.includes('master')
  );
}

export const PENDING_CHECKOUT_KEY = 'sanctuary_pending_checkout';

export interface PendingCheckoutMetadata {
  planId: 'vip' | 'standard';
  amount: number;
  price: string;
  title: string;
  tier: string;
  hasanatBonus: number;
  daysGranted: number;
  checkoutToken: string;
  uid?: string;
  email?: string;
  platform: 'apk' | 'web';
  initiatedAt: number;
  status: 'pending' | 'paid' | 'cancelled' | 'failed';
}

export function getPublicBackendOrigin(): string {
  if (typeof window === 'undefined') {
    return 'https://ais-dev-p6nimnue2dep6nfjkp4jd6-520387765455.europe-west2.run.app';
  }
  const isCapacitor = NativeAudioBridge.isCapacitorEnvironment();
  if (isCapacitor) {
    const apiBase = getApiBaseUrl();
    if (apiBase && apiBase.startsWith('https://')) return apiBase;
    return 'https://ais-dev-p6nimnue2dep6nfjkp4jd6-520387765455.europe-west2.run.app';
  }
  const origin = window.location.origin;
  const isLocalCapacitorOrigin =
    origin === 'https://localhost' ||
    origin === 'http://localhost' ||
    origin.startsWith('capacitor://');
  if (!isLocalCapacitorOrigin && (origin.startsWith('https://') || origin.startsWith('http://localhost:') || origin.startsWith('http://127.0.0.1:'))) {
    return origin;
  }
  return getApiBaseUrl() || 'https://ais-dev-p6nimnue2dep6nfjkp4jd6-520387765455.europe-west2.run.app';
}

export async function checkServerCheckoutStatus(checkoutToken: string): Promise<{
  found?: boolean;
  status: 'pending' | 'paid' | 'cancelled' | 'failed';
  planId?: 'vip' | 'standard';
  tier?: string;
  amount?: number;
  daysGranted?: number;
  hasanatBonus?: number;
  expiresAt?: string;
  activatedAt?: string;
  transactionId?: string;
} | null> {
  if (!checkoutToken) return null;
  const baseUrl = getPublicBackendOrigin();
  try {
    const resp = await fetch(
      `${baseUrl}/api/payments/checkout-status?token=${encodeURIComponent(checkoutToken)}`,
      { method: 'GET', cache: 'no-store' }
    );
    if (!resp.ok) return null;
    return await resp.json();
  } catch {
    return null;
  }
}

export async function verifyCheckoutWithReference(
  checkoutToken: string,
  transactionRef: string
): Promise<{
  success: boolean;
  status?: 'pending' | 'paid' | 'cancelled' | 'failed';
  planId?: 'vip' | 'standard';
  tier?: string;
  amount?: number;
  daysGranted?: number;
  hasanatBonus?: number;
  expiresAt?: string;
  activatedAt?: string;
  transactionId?: string;
  message?: string;
} | null> {
  if (!checkoutToken && !transactionRef) return null;
  const baseUrl = getPublicBackendOrigin();
  try {
    const resp = await fetch(`${baseUrl}/api/payments/confirm-checkout`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        checkoutToken,
        transactionId: transactionRef,
      }),
    });
    if (!resp.ok) return null;
    return await resp.json();
  } catch {
    return null;
  }
}

/**
 * Initiates verified server-tracked checkout with PayTrust and launches either the
 * external Android browser/Custom Tab (in APK, returning via sanctuary:// deep link)
 * or direct web redirect, guaranteeing accurate verification on return.
 */
export async function redirectToPayTrust(
  plan:
    | 'monthly'
    | 'vip_monthly'
    | 'annual'
    | 'vip'
    | 'standard'
    | 'standard_monthly'
    | 'standard_annual'
    | 'vip_yearly'
    | string,
  userHint?: { uid?: string; email?: string; displayName?: string } | null
): Promise<void> {
  const config = getPaymentLinkByPlan(plan);
  const checkoutToken = `chk_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
  const isNativeApk = NativeAudioBridge.isCapacitorEnvironment();
  const platform: 'apk' | 'web' = isNativeApk ? 'apk' : 'web';

  let uid = userHint?.uid;
  let email = userHint?.email;
  try {
    if (!uid || !email) {
      const localRaw = localStorage.getItem('sanctuary_local_user');
      if (localRaw) {
        const parsed = JSON.parse(localRaw);
        uid = uid || parsed?.uid;
        email = email || parsed?.email;
      }
      email = email || localStorage.getItem('saved-auth-email') || undefined;
    }
  } catch {}

  const pendingData: PendingCheckoutMetadata = {
    planId: config.id,
    amount: config.amount,
    price: config.price,
    title: config.title,
    tier: config.tier,
    hasanatBonus: config.hasanatBonus,
    daysGranted: config.daysGranted,
    checkoutToken,
    uid,
    email,
    platform,
    initiatedAt: Date.now(),
    status: 'pending',
  };

  try {
    localStorage.setItem(PENDING_CHECKOUT_KEY, JSON.stringify(pendingData));
    window.dispatchEvent(new CustomEvent('sanctuary_checkout_initiated', { detail: pendingData }));
  } catch (e) {
    console.warn('Could not save pending checkout:', e);
  }

  const backendOrigin = getPublicBackendOrigin();

  // Register checkout session on backend BEFORE leaving app so both APK and Web verify payment truth
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 2200);
    await fetch(`${backendOrigin}/api/payments/checkout-session`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        checkoutToken,
        planId: config.id,
        tier: config.tier,
        amount: config.amount,
        daysGranted: config.daysGranted,
        hasanatBonus: config.hasanatBonus,
        uid,
        email,
        platform,
      }),
    });
    clearTimeout(timeoutId);
  } catch (e) {
    console.warn('Checkout session pre-registration warning:', e);
  }

  const successCallbackParams = new URLSearchParams({
    checkout_token: checkoutToken,
    plan: config.id,
    tier: config.tier,
    amount: String(config.amount),
    platform,
    event: 'success',
  }).toString();

  const cancelCallbackParams = new URLSearchParams({
    checkout_token: checkoutToken,
    plan: config.id,
    amount: String(config.amount),
    platform,
    event: 'cancelled',
  }).toString();

  const successCallbackUrl = `${backendOrigin}/api/payments/paytrust-callback?${successCallbackParams}`;
  const cancelCallbackUrl = `${backendOrigin}/api/payments/paytrust-callback?${cancelCallbackParams}`;

  const destination = new URL(config.url);
  if (destination.protocol !== 'https:' || destination.hostname !== 'paytrust.wrst.app') {
    throw new Error('Invalid payment destination');
  }

  destination.searchParams.set('redirect_url', successCallbackUrl);
  destination.searchParams.set('return_url', successCallbackUrl);
  destination.searchParams.set('success_url', successCallbackUrl);
  destination.searchParams.set('cancel_url', cancelCallbackUrl);
  destination.searchParams.set('checkout_token', checkoutToken);
  destination.searchParams.set('reference', checkoutToken);
  destination.searchParams.set('client_reference_id', checkoutToken);
  destination.searchParams.set('amount', String(config.amount));
  destination.searchParams.set('plan', config.id);

  const finalUrl = destination.toString();

  if (NativeAudioBridge.isAndroidNative() && NativeAudioBridge.openExternalUrl(finalUrl)) {
    return;
  }

  if (isNativeApk) {
    const opened = window.open(finalUrl, '_system');
    if (opened) return;
  }

  window.location.href = finalUrl;
}
