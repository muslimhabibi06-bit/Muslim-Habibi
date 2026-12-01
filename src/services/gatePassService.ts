import { 
  doc, 
  getDoc, 
  setDoc, 
  updateDoc, 
  serverTimestamp, 
  collection, 
  getDocs,
  query,
  orderBy,
  limit,
  arrayUnion,
  db
} from '../lib/sanctuaryStore.ts';

export interface RedeemedPassRecord {
  code: string;
  redeemedBy: string;
  userEmail?: string;
  userName?: string;
  redeemedAt: any;
  validUntil: string;
  durationDays: number;
}

export interface GatePassResult {
  success: boolean;
  message: string;
  daysGranted?: number;
  validUntil?: string;
}

class GatePassService {
  private static LOCAL_REDEEMED_KEY = 'sanctuary_redeemed_gate_passes';
  private static PREFIX = 'MH-VIP';
  public static MASTER_VIP_CODE = 'MH-VIP-2214';

  /**
   * Checks if a code is the master VIP code for unlimited premium access
   */
  public isMasterCode(rawCode: string): boolean {
    const sanitized = this.sanitizeCode(rawCode);
    return (
      sanitized === 'MH-VIP-2214' ||
      sanitized === 'MH-VIP2214' ||
      sanitized === 'MHVIP2214' ||
      sanitized === 'MH_VIP_2214'
    );
  }

  /**
   * Sanitizes the input code into standard uppercase without spaces.
   */
  public sanitizeCode(rawCode: string): string {
    return (rawCode || '').trim().toUpperCase().replace(/\s+/g, '');
  }

  /**
   * Checks if a code is a 15-character MH pass including "-" (strictly 1-Month / 30-Day access).
   */
  public isFifteenCharMonthlyMhCode(rawCode: string): boolean {
    const sanitized = this.sanitizeCode(rawCode);
    return (
      sanitized.startsWith('MH') &&
      sanitized.includes('-') &&
      sanitized.length === 15 &&
      /^[A-Z0-9-]+$/.test(sanitized)
    );
  }

  /**
   * Validates if a code adheres to the MH-VIP pattern or the 15-character MH-... format.
   * Accepts 15-character codes starting with MH including "-" (e.g. MH-VIP-7K9P3M2X, MH-2026-1234-56)
   * as well as the permanent Master Code MH-VIP-2214 and legacy MH-VIP passes.
   */
  public isValidCodeFormat(code: string): boolean {
    const sanitized = this.sanitizeCode(code);
    if (this.isMasterCode(sanitized)) {
      return true;
    }
    if (this.isFifteenCharMonthlyMhCode(sanitized)) {
      return true;
    }
    if (!sanitized.startsWith(GatePassService.PREFIX)) {
      return false;
    }
    const suffix = sanitized.replace(/^MH-VIP[-_]?/, '');
    return suffix.length >= 2;
  }

  /**
   * Checks locally or in Firestore if a pass has already been used.
   */
  public async isCodeRedeemed(code: string): Promise<boolean> {
    const sanitized = this.sanitizeCode(code);

    // 1. Check local storage blacklist
    try {
      const localRedeemed = JSON.parse(localStorage.getItem(GatePassService.LOCAL_REDEEMED_KEY) || '[]');
      if (Array.isArray(localRedeemed) && localRedeemed.includes(sanitized)) {
        return true;
      }
    } catch {
      // ignore
    }

    // 2. Check Firestore redeemed collection
    try {
      const passRef = doc(db, 'redeemed_gate_passes', sanitized);
      const passSnap = await getDoc(passRef);
      if (passSnap.exists()) {
        return true;
      }
    } catch (err) {
      console.warn("Firestore pass existence check warning:", err);
    }

    return false;
  }

  /**
   * Redeems an MH gate pass:
   * - Master code MH-VIP-2214 grants permanent lifetime access.
   * - Any code starting with MH and having 15 characters including "-" (and single-use MH passes) activates strictly for 1 Month (30 Days).
   */
  public async redeemGatePass(rawCode: string, currentUser: any): Promise<GatePassResult> {
    const sanitized = this.sanitizeCode(rawCode);

    if (!sanitized) {
      return {
        success: false,
        message: 'Please enter a valid Gate Pass code starting with MH.'
      };
    }

    if (!this.isValidCodeFormat(sanitized)) {
      return {
        success: false,
        message: `Invalid format. Gate Passes must start with "MH" and contain "-" with 15 characters (e.g. MH-VIP-7K9P3M2X).`
      };
    }

    if (!currentUser || !currentUser.uid) {
      return {
        success: false,
        message: 'You must be signed in to redeem a Gate Pass.'
      };
    }

    const isMaster = this.isMasterCode(sanitized);

    // If it's the Master Code MH-VIP-2214, grant permanent UNLIMITED VIP Access (lifetime / no expiry)
    if (isMaster) {
      const durationDays = 36500;
      const now = new Date();
      const expiryDate = new Date('2099-12-31T23:59:59.999Z');

      try {
        localStorage.setItem('sanctuary_is_premium', 'true');
        localStorage.setItem('sanctuary_premium_tier', 'lifetime');
        localStorage.setItem('sanctuary_premium_expires_at', expiryDate.toISOString());

        const localProfileKey = `sanctuary_profile_${currentUser.uid}`;
        const cached = localStorage.getItem(localProfileKey);
        if (cached) {
          const parsed = JSON.parse(cached);
          parsed.isPremium = true;
          parsed.subscriptionTier = 'lifetime';
          parsed.unlimitedVip = true;
          parsed.masterCodeRedeemed = true;
          parsed.premiumActivatedAt = now.toISOString();
          parsed.premiumExpiresAt = expiryDate.toISOString();
          parsed.redeemedPasses = [...(parsed.redeemedPasses || []), 'MH-VIP-2214'];
          localStorage.setItem(localProfileKey, JSON.stringify(parsed));
        }
      } catch (e) {
        console.warn("Local storage master code update warning", e);
      }

      const masterProfileFields = {
        isPremium: true,
        subscriptionTier: 'lifetime',
        unlimitedVip: true,
        masterCodeUsed: 'MH-VIP-2214',
        premiumActivatedAt: serverTimestamp(),
        premiumExpiresAt: expiryDate.toISOString(),
        redeemedPasses: arrayUnion('MH-VIP-2214')
      };

      if (!currentUser.uid.startsWith('local_') && !currentUser.uid.startsWith('guest_')) {
        try {
          const userRef = doc(db, 'users', currentUser.uid);
          await updateDoc(userRef, masterProfileFields);
        } catch (err) {
          console.warn("Failed to update user doc with master code in Firestore:", err);
        }
      }

      try {
        const passRef = doc(db, 'redeemed_gate_passes', `MH-VIP-2214_${currentUser.uid}`);
        await setDoc(passRef, {
          code: 'MH-VIP-2214',
          redeemedBy: currentUser.uid,
          userEmail: currentUser.email || 'master_user',
          userName: currentUser.displayName || 'Master VIP Seeker',
          redeemedAt: serverTimestamp(),
          validUntil: expiryDate.toISOString(),
          durationDays: 36500,
          isMasterCode: true
        });
      } catch (err) {
        console.warn("Firestore master pass write log:", err);
      }

      window.dispatchEvent(new CustomEvent('sanctuary_user_updated', {
        detail: {
          uid: currentUser.uid,
          isPremium: true,
          subscriptionTier: 'lifetime',
          unlimitedVip: true,
          premiumActivatedAt: now.toISOString()
        }
      }));

      window.dispatchEvent(new CustomEvent('sanctuary_gatepass_redeemed', {
        detail: {
          code: 'MH-VIP-2214',
          durationDays: 36500,
          isMaster: true
        }
      }));

      window.dispatchEvent(new CustomEvent('sanctuary_premium_activated', {
        detail: {
          tier: 'lifetime',
          days: 36500
        }
      }));

      return {
        success: true,
        daysGranted: 36500,
        validUntil: 'Lifetime Permanent Access',
        message: `Master VIP Code verified! Unlimited Lifetime Sanctuary Elite Access permanently unlocked.`
      };
    }

    // Standard single-use MH Pass flow: Check if code has already been redeemed anywhere
    const alreadyUsed = await this.isCodeRedeemed(sanitized);
    if (alreadyUsed) {
      return {
        success: false,
        message: `This Gate Pass (${sanitized}) has already been redeemed and cannot be used again.`
      };
    }

    // All single-use MH codes (especially 15-character MH-... passes) strictly activate for 1 Month (30 Days)
    const durationDays = 30;
    const assignedTier = 'standard_monthly';
    const now = new Date();
    const expiryDate = new Date(now.getTime() + durationDays * 24 * 60 * 60 * 1000);

    // 1. Save to local storage redeemed array
    try {
      const localRedeemed = JSON.parse(localStorage.getItem(GatePassService.LOCAL_REDEEMED_KEY) || '[]');
      if (!localRedeemed.includes(sanitized)) {
        localRedeemed.push(sanitized);
        localStorage.setItem(GatePassService.LOCAL_REDEEMED_KEY, JSON.stringify(localRedeemed));
      }
    } catch (e) {
      console.warn("Local storage update warning", e);
    }

    // 2. Mark redeemed in Firestore collection (atomic single-use lock)
    try {
      const passRef = doc(db, 'redeemed_gate_passes', sanitized);
      await setDoc(passRef, {
        code: sanitized,
        redeemedBy: currentUser.uid,
        userEmail: currentUser.email || 'guest',
        userName: currentUser.displayName || 'Seeker',
        redeemedAt: serverTimestamp(),
        validUntil: expiryDate.toISOString(),
        durationDays
      });
    } catch (err) {
      console.warn("Firestore pass doc write fallback:", err);
    }

    // 3. Upgrade user document to Premium for 1 Month (30 Days)
    const updatedProfileFields = {
      isPremium: true,
      subscriptionExpired: false,
      subscriptionTier: assignedTier,
      premiumActivatedAt: serverTimestamp(),
      premiumExpiresAt: expiryDate.toISOString(),
      redeemedPasses: arrayUnion(sanitized)
    };

    if (!currentUser.uid.startsWith('local_') && !currentUser.uid.startsWith('guest_')) {
      try {
        const userRef = doc(db, 'users', currentUser.uid);
        await updateDoc(userRef, updatedProfileFields);
      } catch (err) {
        console.warn("Failed to update user doc in Firestore, updating local cache:", err);
      }
    }

    // 4. Update local session & profile cache
    try {
      localStorage.setItem('sanctuary_is_premium', 'true');
      localStorage.setItem('sanctuary_premium_tier', assignedTier);
      localStorage.setItem('sanctuary_premium_started_at', now.toISOString());
      localStorage.setItem('sanctuary_premium_expires_at', expiryDate.toISOString());
      localStorage.removeItem('sanctuary_paid_amount');
      localStorage.setItem('sanctuary_subscription_expired', 'false');

      const localProfileKey = `sanctuary_profile_${currentUser.uid}`;
      const cached = localStorage.getItem(localProfileKey);
      if (cached) {
        const parsed = JSON.parse(cached);
        parsed.isPremium = true;
        parsed.subscriptionExpired = false;
        parsed.subscriptionTier = assignedTier;
        parsed.premiumActivatedAt = now.toISOString();
        parsed.premiumExpiresAt = expiryDate.toISOString();
        delete parsed.paidAmount;
        parsed.redeemedPasses = [...(parsed.redeemedPasses || []), sanitized];
        localStorage.setItem(localProfileKey, JSON.stringify(parsed));
      }
    } catch {
      // ignore
    }

    // 5. Fire global UI event to update components immediately
    window.dispatchEvent(new CustomEvent('sanctuary_user_updated', {
      detail: {
        uid: currentUser.uid,
        isPremium: true,
        subscriptionTier: assignedTier,
        premiumActivatedAt: now.toISOString(),
        premiumExpiresAt: expiryDate.toISOString()
      }
    }));

    window.dispatchEvent(new CustomEvent('sanctuary_gatepass_redeemed', {
      detail: {
        code: sanitized,
        durationDays
      }
    }));

    window.dispatchEvent(new CustomEvent('sanctuary_premium_activated', {
      detail: {
        tier: assignedTier,
        days: durationDays
      }
    }));

    return {
      success: true,
      daysGranted: durationDays,
      validUntil: expiryDate.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }),
      message: `Masha'Allah! Gate Pass (${sanitized}) redeemed! 1 Month (30 Days) of Sanctuary Premium has been unlocked.`
    };
  }


  /**
   * Generates a 15-character MH gate pass including "-" (7-char prefix MH-VIP- + 8 alphanumeric chars = 15 chars total)
   * which strictly unlocks 1 Month (30 Days) of Sanctuary Premium.
   */
  public generatePassCode(): string {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let suffix = '';
    for (let i = 0; i < 8; i++) {
      suffix += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return `MH-VIP-${suffix}`;
  }

  /**
   * Retrieves list of all redeemed passes for admin oversight.
   */
  public async getRedeemedPasses(): Promise<RedeemedPassRecord[]> {
    try {
      const coll = collection(db, 'redeemed_gate_passes');
      const q = query(coll, orderBy('redeemedAt', 'desc'), limit(100));
      const snap = await getDocs(q);
      const list: RedeemedPassRecord[] = [];
      snap.forEach(docSnap => {
        list.push({ ...docSnap.data() } as RedeemedPassRecord);
      });
      return list;
    } catch (err) {
      console.warn("Could not fetch remote redeemed passes:", err);
      return [];
    }
  }
}

export const gatePassService = new GatePassService();
