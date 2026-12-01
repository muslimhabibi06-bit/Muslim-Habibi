import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  addDoc,
  onSnapshot,
  query,
  where,
  orderBy,
  limit,
  serverTimestamp,
  increment,
  db,
} from '../lib/sanctuaryStore.ts';
import { auth } from '../lib/sanctuaryAuth.ts';
import { deductStoredCoins } from '../components/CoinShopModal';

export type CampaignCategory = 'water' | 'orphans' | 'food' | 'education' | 'medical' | 'mosque';
export type CampaignStatus = 'active' | 'completed' | 'paused';
export type DonationPaymentMethod = 'noor_coins' | 'hasanat_waqf' | 'mobile_money' | 'bank_transfer' | 'pledge';
export type DonationStatus = 'pending' | 'verified' | 'rejected';

export interface FirdausCharityConfig {
  groupTitle: string;
  tagline: string;
  description: string;
  bannerAnnouncement: string;
  isVerified: boolean;
  isPaused: boolean;
  chatLocked: boolean;
  contactEmail: string;
  contactPhone: string;
  whatsappLink: string;
  paymentInstructions: string;
  donationMethods: string[];
  totalRaisedUsd: number;
  totalGoalUsd: number;
  totalCoinsDonated: number;
  beneficiariesCount: number;
  deletedDefaultIds?: string[];
  updatedAt?: any;
  updatedBy?: string;
}

export interface FirdausCharityCampaign {
  id: string;
  title: string;
  category: CampaignCategory;
  summary: string;
  location: string;
  imageUrl?: string;
  goalUsd: number;
  raisedUsd: number;
  coinsContributed: number;
  donorsCount: number;
  status: CampaignStatus;
  featured: boolean;
  isDefaultSeed?: boolean;
  createdAt?: any;
  updatedAt?: any;
  createdBy?: string;
}

export interface FirdausCharityDonation {
  id: string;
  campaignId: string;
  campaignTitle: string;
  donorId: string;
  donorName: string;
  amountUsd: number;
  coinsAmount: number;
  paymentMethod: DonationPaymentMethod;
  note?: string;
  status: DonationStatus;
  createdAt?: any;
  updatedAt?: any;
}

const CONFIG_STORAGE_KEY = 'sanctuary_firdaus_config';
const CAMPAIGNS_STORAGE_KEY = 'sanctuary_firdaus_campaigns';
const DONATIONS_STORAGE_KEY = 'sanctuary_firdaus_donations';

export const DEFAULT_FIRDAUS_CONFIG: FirdausCharityConfig = {
  groupTitle: 'Firdaus Charity Organisation',
  tagline: 'Empowering Lives, Shaping Futures',
  description:
    'Official Strategic Humanitarian Partner Hub — verified relief initiatives, clean water boreholes, orphan education sponsorship, Ramadan food packs, and masjid construction led in partnership with Habibi Islamic Sanctuary.',
  bannerAnnouncement:
    'Active Drive: Solar Clean Water Boreholes & Orphan Education — Contribute Noor Coins or submit verified pledges directly from this hub.',
  isVerified: true,
  isPaused: false,
  chatLocked: false,
  contactEmail: 'muslimhabibi06@gmail.com',
  contactPhone: '+256 700 412 890',
  whatsappLink: 'https://wa.me/256700412890',
  paymentInstructions:
    'Include your Sanctuary display name and campaign title in the transfer memo so administrators can verify your pledge promptly.',
  donationMethods: ['Noor Coin Sadaqah', 'Mobile Money (MTN / Airtel)', 'Bank / SWIFT Transfer', 'Direct Pledge'],
  totalRaisedUsd: 18450,
  totalGoalUsd: 35000,
  totalCoinsDonated: 42500,
  beneficiariesCount: 3200,
  deletedDefaultIds: [],
};

export const DEFAULT_FIRDAUS_CAMPAIGNS: FirdausCharityCampaign[] = [
  {
    id: 'camp_water_uganda',
    title: 'Solar Clean Water Borehole — Rural Communities',
    category: 'water',
    summary:
      'Drilling deep solar-powered boreholes to deliver clean, safe drinking water for over 900 villagers and students daily.',
    location: 'Eastern Uganda',
    goalUsd: 8500,
    raisedUsd: 5400,
    coinsContributed: 14200,
    donorsCount: 84,
    status: 'active',
    featured: true,
    isDefaultSeed: true,
  },
  {
    id: 'camp_orphans_edu',
    title: 'Orphan Tuition, Uniforms & Warm Meals Sponsorship',
    category: 'orphans',
    summary:
      'Full annual academic sponsorship, daily nutritious meals, Quran literacy books, and healthcare checkups for orphans.',
    location: 'Kampala & Jinja Districts',
    goalUsd: 12000,
    raisedUsd: 7900,
    coinsContributed: 18500,
    donorsCount: 112,
    status: 'active',
    featured: true,
    isDefaultSeed: true,
  },
  {
    id: 'camp_masjid_roof',
    title: 'Community Masjid & Quran Madrasah Expansion',
    category: 'mosque',
    summary:
      'Expanding prayer hall capacity, solar lighting, wudu stations, and classrooms for evening Hifz students.',
    location: 'East Africa Region',
    goalUsd: 14500,
    raisedUsd: 5150,
    coinsContributed: 9800,
    donorsCount: 59,
    status: 'active',
    featured: false,
    isDefaultSeed: true,
  },
];

export const FIRDAUS_CATEGORY_META: Record<CampaignCategory, { label: string; color: string }> = {
  water: { label: 'Clean Water', color: '#0ea5e9' },
  orphans: { label: 'Orphan Care', color: '#10b981' },
  food: { label: 'Food Relief', color: '#f59e0b' },
  education: { label: 'Education', color: '#8b5cf6' },
  medical: { label: 'Medical Aid', color: '#f43f5e' },
  mosque: { label: 'Masjid Build', color: '#d4af37' },
};

const readLocal = <T>(key: string, fallback: T): T => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
};

const writeLocal = (key: string, value: any) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore quota issues
  }
};

export const firdausCharityService = {
  getCachedConfig(): FirdausCharityConfig {
    return { ...DEFAULT_FIRDAUS_CONFIG, ...readLocal<Partial<FirdausCharityConfig>>(CONFIG_STORAGE_KEY, {}) };
  },

  getCachedCampaigns(): FirdausCharityCampaign[] {
    const cfg = this.getCachedConfig();
    const deletedSet = new Set(cfg.deletedDefaultIds || []);
    const stored = readLocal<FirdausCharityCampaign[]>(CAMPAIGNS_STORAGE_KEY, []);
    if (stored.length > 0) return stored.filter((c) => !deletedSet.has(c.id));
    return DEFAULT_FIRDAUS_CAMPAIGNS.filter((c) => !deletedSet.has(c.id));
  },

  subscribeConfig(onUpdate: (cfg: FirdausCharityConfig) => void): () => void {
    onUpdate(this.getCachedConfig());
    const unsub = onSnapshot(
      doc(db, 'firdaus_charity_config', 'main'),
      (snap) => {
        if (snap.exists()) {
          const merged = { ...DEFAULT_FIRDAUS_CONFIG, ...(snap.data() as Partial<FirdausCharityConfig>) };
          writeLocal(CONFIG_STORAGE_KEY, merged);
          onUpdate(merged);
        } else {
          onUpdate(this.getCachedConfig());
        }
      },
      () => {
        onUpdate(this.getCachedConfig());
      }
    );
    return unsub;
  },

  subscribeCampaigns(
    onUpdate: (campaigns: FirdausCharityCampaign[]) => void,
    deletedIdsRef?: { current: string[] }
  ): () => void {
    onUpdate(this.getCachedCampaigns());
    const unsub = onSnapshot(
      collection(db, 'firdaus_charity_campaigns'),
      (snap) => {
        const deletedIds = new Set(
          deletedIdsRef?.current || this.getCachedConfig().deletedDefaultIds || []
        );
        const firestoreMap: Record<string, FirdausCharityCampaign> = {};
        snap.forEach((d) => {
          firestoreMap[d.id] = { id: d.id, ...(d.data() as any) };
        });

        const mergedList: FirdausCharityCampaign[] = [];
        for (const seed of DEFAULT_FIRDAUS_CAMPAIGNS) {
          if (deletedIds.has(seed.id)) continue;
          mergedList.push(firestoreMap[seed.id] ? { ...seed, ...firestoreMap[seed.id] } : seed);
          delete firestoreMap[seed.id];
        }
        Object.values(firestoreMap).forEach((item) => {
          if (!deletedIds.has(item.id)) mergedList.push(item);
        });

        mergedList.sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));
        writeLocal(CAMPAIGNS_STORAGE_KEY, mergedList);
        onUpdate(mergedList);
      },
      () => {
        onUpdate(this.getCachedCampaigns());
      }
    );
    return unsub;
  },

  subscribeDonations(
    userId: string | undefined,
    isAdmin: boolean,
    onUpdate: (donations: FirdausCharityDonation[]) => void
  ): () => void {
    const localDonations = readLocal<FirdausCharityDonation[]>(DONATIONS_STORAGE_KEY, []);
    onUpdate(
      isAdmin ? localDonations : localDonations.filter((d) => !userId || d.donorId === userId)
    );

    if (!auth.currentUser && (!userId || userId.startsWith('local_'))) {
      return () => {};
    }

    const uid = auth.currentUser?.uid || userId || '';
    const q = isAdmin
      ? query(collection(db, 'firdaus_charity_donations'), orderBy('createdAt', 'desc'), limit(120))
      : query(
          collection(db, 'firdaus_charity_donations'),
          where('donorId', '==', uid),
          orderBy('createdAt', 'desc'),
          limit(60)
        );

    const unsub = onSnapshot(
      q,
      (snap) => {
        const list: FirdausCharityDonation[] = [];
        snap.forEach((d) => list.push({ id: d.id, ...(d.data() as any) }));
        if (isAdmin) {
          writeLocal(DONATIONS_STORAGE_KEY, list);
        }
        onUpdate(list);
      },
      () => {
        // Fallback to unordered query if needed
        if (!isAdmin && uid) {
          const fallbackQ = query(collection(db, 'firdaus_charity_donations'), where('donorId', '==', uid));
          getDoc(doc(db, 'firdaus_charity_config', 'main')).catch(() => {});
          getDocs(fallbackQ)
            .then((s) => {
              const rows: FirdausCharityDonation[] = [];
              s.forEach((d) => rows.push({ id: d.id, ...(d.data() as any) }));
              onUpdate(rows);
            })
            .catch(() => {});
        }
      }
    );
    return unsub;
  },

  async saveConfig(partial: Partial<FirdausCharityConfig>, adminUser?: any): Promise<void> {
    const current = this.getCachedConfig();
    const next: FirdausCharityConfig = {
      ...current,
      ...partial,
      updatedBy: adminUser?.displayName || adminUser?.email || 'Sanctuary Admin',
      updatedAt: new Date().toISOString(),
    };
    writeLocal(CONFIG_STORAGE_KEY, next);
    window.dispatchEvent(new CustomEvent('sanctuary_firdaus_updated', { detail: next }));

    await setDoc(
      doc(db, 'firdaus_charity_config', 'main'),
      {
        ...next,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );

    // Keep official partner chat room metadata aligned in Firestore
    try {
      await setDoc(
        doc(db, 'rooms', 'group_firdaws_charity'),
        {
          id: 'group_firdaws_charity',
          name: next.groupTitle || 'Firdaus Charity Organisation',
          type: 'group',
          isPartner: true,
          verified: next.isVerified,
          description: next.description,
          chatLocked: next.chatLocked,
          isPaused: next.isPaused,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
    } catch {
      // ignore if user lacks room sync permission or offline
    }
  },

  async upsertCampaign(
    campaign: Omit<FirdausCharityCampaign, 'id'> & { id?: string },
    adminUser?: any
  ): Promise<string> {
    const campaignId = campaign.id?.trim() || `camp_${Date.now()}`;
    const payload: FirdausCharityCampaign = {
      id: campaignId,
      title: campaign.title.trim(),
      category: campaign.category,
      summary: campaign.summary.trim(),
      location: campaign.location.trim(),
      imageUrl: campaign.imageUrl?.trim() || '',
      goalUsd: Math.max(10, Number(campaign.goalUsd) || 1000),
      raisedUsd: Math.max(0, Number(campaign.raisedUsd) || 0),
      coinsContributed: Math.max(0, Number(campaign.coinsContributed) || 0),
      donorsCount: Math.max(0, Number(campaign.donorsCount) || 0),
      status: campaign.status || 'active',
      featured: Boolean(campaign.featured),
      createdBy: campaign.createdBy || adminUser?.displayName || adminUser?.email || 'Admin',
      updatedAt: new Date().toISOString(),
      createdAt: campaign.createdAt || new Date().toISOString(),
    };

    const existing = this.getCachedCampaigns();
    const idx = existing.findIndex((c) => c.id === campaignId);
    const updatedList = idx > -1 ? existing.map((c) => (c.id === campaignId ? payload : c)) : [payload, ...existing];
    writeLocal(CAMPAIGNS_STORAGE_KEY, updatedList);
    window.dispatchEvent(new CustomEvent('sanctuary_firdaus_updated'));

    await setDoc(
      doc(db, 'firdaus_charity_campaigns', campaignId),
      {
        ...payload,
        updatedAt: serverTimestamp(),
        createdAt: campaign.createdAt || serverTimestamp(),
      },
      { merge: true }
    );
    return campaignId;
  },

  async deleteCampaign(campaignId: string, adminUser?: any): Promise<void> {
    const existing = this.getCachedCampaigns().filter((c) => c.id !== campaignId);
    writeLocal(CAMPAIGNS_STORAGE_KEY, existing);

    const isSeed = DEFAULT_FIRDAUS_CAMPAIGNS.some((c) => c.id === campaignId);
    if (isSeed) {
      const cfg = this.getCachedConfig();
      const deleted = Array.from(new Set([...(cfg.deletedDefaultIds || []), campaignId]));
      await this.saveConfig({ deletedDefaultIds: deleted }, adminUser);
    }

    try {
      await deleteDoc(doc(db, 'firdaus_charity_campaigns', campaignId));
    } catch {
      // ignore if seed doc only lived locally
    }
    window.dispatchEvent(new CustomEvent('sanctuary_firdaus_updated'));
  },

  async submitCoinDonation(params: {
    campaign: FirdausCharityCampaign;
    user: any;
    coinsAmount: number;
    note?: string;
  }): Promise<{ success: boolean; message: string }> {
    const amount = Math.floor(params.coinsAmount);
    if (!Number.isFinite(amount) || amount < 10) {
      return { success: false, message: 'Minimum Noor Coin contribution is 10 Coins.' };
    }

    const ok = deductStoredCoins(amount, params.user);
    if (!ok) {
      return {
        success: false,
        message: 'Insufficient Noor Coins balance. Exchange Hasanat or visit Coin Shop first.',
      };
    }

    const donationId = `don_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const uid = auth.currentUser?.uid || params.user?.uid || `local_${Date.now()}`;
    const donorName = params.user?.displayName || params.user?.email?.split('@')[0] || 'Sanctuary Pilgrim';
    const usdEquiv = Number((amount / 100).toFixed(2));

    const donation: FirdausCharityDonation = {
      id: donationId,
      campaignId: params.campaign.id,
      campaignTitle: params.campaign.title,
      donorId: uid,
      donorName,
      amountUsd: usdEquiv,
      coinsAmount: amount,
      paymentMethod: 'noor_coins',
      note: params.note?.trim() || 'Sadaqah via Noor Coins',
      status: 'verified',
      createdAt: new Date().toISOString(),
    };

    const cachedDonations = readLocal<FirdausCharityDonation[]>(DONATIONS_STORAGE_KEY, []);
    writeLocal(DONATIONS_STORAGE_KEY, [donation, ...cachedDonations]);

    // Update local campaign counters immediately
    const campaigns = this.getCachedCampaigns().map((c) =>
      c.id === params.campaign.id
        ? {
            ...c,
            coinsContributed: (c.coinsContributed || 0) + amount,
            donorsCount: (c.donorsCount || 0) + 1,
            raisedUsd: Number(((c.raisedUsd || 0) + usdEquiv).toFixed(2)),
          }
        : c
    );
    writeLocal(CAMPAIGNS_STORAGE_KEY, campaigns);

    const cfg = this.getCachedConfig();
    writeLocal(CONFIG_STORAGE_KEY, {
      ...cfg,
      totalCoinsDonated: (cfg.totalCoinsDonated || 0) + amount,
      totalRaisedUsd: Number(((cfg.totalRaisedUsd || 0) + usdEquiv).toFixed(2)),
    });

    if (auth.currentUser && !uid.startsWith('local_')) {
      try {
        await setDoc(doc(db, 'firdaus_charity_donations', donationId), {
          ...donation,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (e) {
        console.warn('Could not persist coin donation to Firestore:', e);
      }
      try {
        await updateDoc(doc(db, 'firdaus_charity_campaigns', params.campaign.id), {
          coinsContributed: increment(amount),
          donorsCount: increment(1),
          raisedUsd: increment(usdEquiv),
          updatedAt: serverTimestamp(),
        });
      } catch {
        // campaign doc may not exist in Firestore yet if untouched seed; admin sync or rule handles
      }
    }

    window.dispatchEvent(new CustomEvent('sanctuary_firdaus_updated'));
    return {
      success: true,
      message: `JazakAllahu Khairan! Contributed ${amount.toLocaleString()} Noor Coins (~$${usdEquiv.toFixed(2)}) toward "${params.campaign.title}".`,
    };
  },

  async submitFinancialPledge(params: {
    campaign: FirdausCharityCampaign;
    user: any;
    amountUsd: number;
    paymentMethod: DonationPaymentMethod;
    note?: string;
  }): Promise<{ success: boolean; message: string }> {
    const usd = Number(params.amountUsd);
    if (!Number.isFinite(usd) || usd < 1) {
      return { success: false, message: 'Minimum financial pledge is $1 USD.' };
    }

    const donationId = `plg_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const uid = auth.currentUser?.uid || params.user?.uid || `local_${Date.now()}`;
    const donorName = params.user?.displayName || params.user?.email?.split('@')[0] || 'Sanctuary Pilgrim';

    const donation: FirdausCharityDonation = {
      id: donationId,
      campaignId: params.campaign.id,
      campaignTitle: params.campaign.title,
      donorId: uid,
      donorName,
      amountUsd: Number(usd.toFixed(2)),
      coinsAmount: 0,
      paymentMethod: params.paymentMethod,
      note: params.note?.trim() || 'Charity Pledge',
      status: 'pending',
      createdAt: new Date().toISOString(),
    };

    const cachedDonations = readLocal<FirdausCharityDonation[]>(DONATIONS_STORAGE_KEY, []);
    writeLocal(DONATIONS_STORAGE_KEY, [donation, ...cachedDonations]);

    if (auth.currentUser && !uid.startsWith('local_')) {
      await setDoc(doc(db, 'firdaus_charity_donations', donationId), {
        ...donation,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    window.dispatchEvent(new CustomEvent('sanctuary_firdaus_updated'));
    return {
      success: true,
      message: `Your $${usd.toFixed(2)} USD pledge for "${params.campaign.title}" has been logged for Firdaus Admin verification.`,
    };
  },

  async verifyDonation(
    donation: FirdausCharityDonation,
    nextStatus: 'verified' | 'rejected',
    adminUser?: any
  ): Promise<void> {
    const prevStatus = donation.status;
    if (prevStatus === nextStatus) return;

    const cached = readLocal<FirdausCharityDonation[]>(DONATIONS_STORAGE_KEY, []).map((d) =>
      d.id === donation.id ? { ...d, status: nextStatus, updatedAt: new Date().toISOString() } : d
    );
    writeLocal(DONATIONS_STORAGE_KEY, cached);

    await updateDoc(doc(db, 'firdaus_charity_donations', donation.id), {
      status: nextStatus,
      updatedAt: serverTimestamp(),
    });

    if (nextStatus === 'verified' && prevStatus !== 'verified') {
      const campaigns = this.getCachedCampaigns();
      const targetCampaign = campaigns.find((c) => c.id === donation.campaignId);
      if (targetCampaign) {
        await this.upsertCampaign(
          {
            ...targetCampaign,
            raisedUsd: Number(((targetCampaign.raisedUsd || 0) + (donation.amountUsd || 0)).toFixed(2)),
            donorsCount: (targetCampaign.donorsCount || 0) + 1,
          },
          adminUser
        );
      }
      const cfg = this.getCachedConfig();
      await this.saveConfig(
        {
          totalRaisedUsd: Number(((cfg.totalRaisedUsd || 0) + (donation.amountUsd || 0)).toFixed(2)),
        },
        adminUser
      );
    }

    window.dispatchEvent(new CustomEvent('sanctuary_firdaus_updated'));
  },

  async postOfficialRoomUpdate(params: {
    text: string;
    pinToTop?: boolean;
    adminUser?: any;
  }): Promise<void> {
    const cleanText = params.text.trim();
    if (!cleanText) return;

    const senderName = 'Firdaus Charity Organisation (Official)';
    const msgPayload = {
      senderId: 'partner_firdaus',
      senderName,
      text: cleanText,
      timestamp: serverTimestamp(),
      isBusiness: false,
      isPinned: Boolean(params.pinToTop),
    };

    // Ensure official room doc exists
    const cfg = this.getCachedConfig();
    await setDoc(
      doc(db, 'rooms', 'group_firdaws_charity'),
      {
        id: 'group_firdaws_charity',
        name: cfg.groupTitle || 'Firdaus Charity Organisation',
        type: 'group',
        isPartner: true,
        verified: cfg.isVerified,
        description: cfg.description,
        chatLocked: cfg.chatLocked,
        lastMessage: cleanText.slice(0, 140),
        updatedAt: serverTimestamp(),
        ...(params.pinToTop
          ? {
              pinnedMessage: {
                id: `pin_${Date.now()}`,
                senderId: 'partner_firdaus',
                senderName,
                text: cleanText,
                timestamp: new Date().toISOString(),
              },
            }
          : {}),
      },
      { merge: true }
    );

    await addDoc(collection(db, 'rooms/group_firdaws_charity/messages'), msgPayload);

    if (params.pinToTop) {
      await this.saveConfig({ bannerAnnouncement: cleanText.slice(0, 260) }, params.adminUser);
    }
  },
};
