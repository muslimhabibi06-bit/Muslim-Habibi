import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  Store,
  Globe,
  Clock,
  Truck,
  Users,
  ClipboardCheck,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  MapPin,
  ShieldCheck
} from 'lucide-react';
import { doc, setDoc, serverTimestamp, db } from '../lib/sanctuaryStore.ts';
import { auth } from '../lib/sanctuaryAuth.ts';

export const SUPERMARKET_AISLES = [
  'Worship & Prayer',
  'Quran & Books',
  'Attar & Fragrance',
  'Modest Fashion',
  'Organic Pantry & Dates',
  'Home & Decor',
  'Wellness & Sunnah Care',
  'Digital Resources',
  'Gifts & Hampers'
] as const;

export const SHIPPING_COUNTRIES_CATALOG = [
  'Worldwide',
  'United Arab Emirates',
  'Saudi Arabia',
  'United Kingdom',
  'United States',
  'Canada',
  'Uganda',
  'Kenya',
  'Nigeria',
  'South Africa',
  'Malaysia',
  'Indonesia',
  'Turkey',
  'Egypt',
  'Qatar',
  'Kuwait',
  'Pakistan',
  'India',
  'Germany',
  'France',
  'Australia'
] as const;

export const DELIVERY_CHANNELS = [
  'Door-to-Door Courier (DHL / FedEx / Aramex)',
  'Local Same-Day Express Rider',
  'Sanctuary Pickup Counter / Masjid Hub',
  'Cash on Delivery / Escrow Protected',
  'Postal Tracked Parcel',
  'Instant Digital Delivery (0s)'
] as const;

export interface SellerProfile {
  sellerId: string;
  sellerName?: string;
  storeName: string;
  primaryAisle: string;
  whatsappNumber: string;
  howOrdersMade: string;
  confirmationSla: string;
  prepTime: string;
  localDeliveryTime: string;
  intlDeliveryTime: string;
  worldwideShipping: boolean;
  countriesServed: string[];
  dispatchCity: string;
  dispatchCountry: string;
  partners?: string;
  deliveryMethods: string[];
  packagingPolicy: string;
  returnPolicy: string;
  verifiedPremium: boolean;
  completedAt: string;
  updatedAt?: string;
}

interface SellerQuestionnaireModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: any;
  isPremiumUser: boolean;
  isAdmin: boolean;
  existingProfile?: SellerProfile | null;
  onCompleted: (profile: SellerProfile) => void;
}

export function getLocalSellerProfile(uid?: string): SellerProfile | null {
  if (!uid) return null;
  try {
    const raw = localStorage.getItem(`sanctuary_seller_profile_${uid}`);
    return raw ? (JSON.parse(raw) as SellerProfile) : null;
  } catch {
    return null;
  }
}

export const SellerQuestionnaireModal: React.FC<SellerQuestionnaireModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  isPremiumUser,
  isAdmin,
  existingProfile,
  onCompleted
}) => {
  const [storeName, setStoreName] = useState('');
  const [primaryAisle, setPrimaryAisle] = useState<string>(SUPERMARKET_AISLES[0]);
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [howOrdersMade, setHowOrdersMade] = useState('');
  const [confirmationSla, setConfirmationSla] = useState('Within 2 hours');
  const [prepTime, setPrepTime] = useState('Same day / Within 24 hours');
  const [localDeliveryTime, setLocalDeliveryTime] = useState('1–2 business days');
  const [intlDeliveryTime, setIntlDeliveryTime] = useState('4–7 business days');
  const [dispatchCity, setDispatchCity] = useState('');
  const [dispatchCountry, setDispatchCountry] = useState('');
  const [worldwideShipping, setWorldwideShipping] = useState(false);
  const [countriesServed, setCountriesServed] = useState<string[]>([]);
  const [customCountry, setCustomCountry] = useState('');
  const [partners, setPartners] = useState('');
  const [deliveryMethods, setDeliveryMethods] = useState<string[]>([
    'Door-to-Door Courier (DHL / FedEx / Aramex)'
  ]);
  const [packagingPolicy, setPackagingPolicy] = useState(
    'Sealed halal-compliant protective packaging with order invoice & tracking code.'
  );
  const [returnPolicy, setReturnPolicy] = useState(
    '7-day unopened return or replacement for damaged parcels.'
  );
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setErrorMsg(null);
    if (existingProfile) {
      setStoreName(existingProfile.storeName || '');
      setPrimaryAisle(existingProfile.primaryAisle || SUPERMARKET_AISLES[0]);
      setWhatsappNumber(existingProfile.whatsappNumber || '');
      setHowOrdersMade(existingProfile.howOrdersMade || '');
      setConfirmationSla(existingProfile.confirmationSla || 'Within 2 hours');
      setPrepTime(existingProfile.prepTime || 'Same day / Within 24 hours');
      setLocalDeliveryTime(existingProfile.localDeliveryTime || '1–2 business days');
      setIntlDeliveryTime(existingProfile.intlDeliveryTime || '4–7 business days');
      setDispatchCity(existingProfile.dispatchCity || '');
      setDispatchCountry(existingProfile.dispatchCountry || '');
      setWorldwideShipping(Boolean(existingProfile.worldwideShipping));
      setCountriesServed(existingProfile.countriesServed || []);
      setPartners(existingProfile.partners || '');
      setDeliveryMethods(
        existingProfile.deliveryMethods?.length
          ? existingProfile.deliveryMethods
          : ['Door-to-Door Courier (DHL / FedEx / Aramex)']
      );
      setPackagingPolicy(
        existingProfile.packagingPolicy ||
          'Sealed halal-compliant protective packaging with order invoice & tracking code.'
      );
      setReturnPolicy(
        existingProfile.returnPolicy ||
          '7-day unopened return or replacement for damaged parcels.'
      );
    } else if (currentUser?.displayName) {
      setStoreName(`${currentUser.displayName}'s Halal Market`);
    }
  }, [isOpen, existingProfile, currentUser?.displayName]);

  if (!isOpen) return null;

  const toggleCountry = (country: string) => {
    if (country === 'Worldwide') {
      const next = !worldwideShipping;
      setWorldwideShipping(next);
      if (next) {
        setCountriesServed((prev) => (prev.includes('Worldwide') ? prev : ['Worldwide', ...prev]));
      } else {
        setCountriesServed((prev) => prev.filter((c) => c !== 'Worldwide'));
      }
      return;
    }
    setCountriesServed((prev) =>
      prev.includes(country) ? prev.filter((c) => c !== country) : [...prev, country]
    );
  };

  const handleAddCustomCountry = () => {
    const clean = customCountry.trim();
    if (!clean) return;
    if (!countriesServed.some((c) => c.toLowerCase() === clean.toLowerCase())) {
      setCountriesServed((prev) => [...prev, clean]);
    }
    setCustomCountry('');
  };

  const toggleDeliveryMethod = (method: string) => {
    setDeliveryMethods((prev) =>
      prev.includes(method) ? prev.filter((m) => m !== method) : [...prev, method]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!isPremiumUser && !isAdmin) {
      setErrorMsg('An active Premium membership is required to register as a marketplace seller.');
      return;
    }
    if (storeName.trim().length < 2) {
      setErrorMsg('Please enter your Storefront Name (minimum 2 characters).');
      return;
    }
    if (!whatsappNumber.trim()) {
      setErrorMsg('Please enter a WhatsApp or direct store contact number for buyer orders.');
      return;
    }
    if (howOrdersMade.trim().length < 10) {
      setErrorMsg('Please describe how orders are made and processed in your store (at least 10 characters).');
      return;
    }
    if (!dispatchCity.trim() || !dispatchCountry.trim()) {
      setErrorMsg('Please enter your Dispatch Hub City and Country.');
      return;
    }
    const effectiveCountries = worldwideShipping
      ? Array.from(new Set(['Worldwide', ...countriesServed]))
      : countriesServed;

    if (effectiveCountries.length === 0) {
      setErrorMsg('Please select at least one country you can sell and deliver to (or choose Worldwide).');
      return;
    }
    if (deliveryMethods.length === 0) {
      setErrorMsg('Please select at least one fulfillment method showing how goods reach a buyer.');
      return;
    }

    const uid = auth.currentUser?.uid || currentUser?.uid || `seller_${Date.now()}`;
    const nowIso = new Date().toISOString();

    const profile: SellerProfile = {
      sellerId: uid,
      sellerName: currentUser?.displayName || 'Verified Seller',
      storeName: storeName.trim(),
      primaryAisle,
      whatsappNumber: whatsappNumber.trim(),
      howOrdersMade: howOrdersMade.trim(),
      confirmationSla,
      prepTime,
      localDeliveryTime,
      intlDeliveryTime,
      worldwideShipping,
      countriesServed: effectiveCountries,
      dispatchCity: dispatchCity.trim(),
      dispatchCountry: dispatchCountry.trim(),
      partners: partners.trim() || '',
      deliveryMethods,
      packagingPolicy: packagingPolicy.trim(),
      returnPolicy: returnPolicy.trim(),
      verifiedPremium: Boolean(isPremiumUser || isAdmin),
      completedAt: existingProfile?.completedAt || nowIso,
      updatedAt: nowIso
    };

    setIsSaving(true);
    try {
      try {
        localStorage.setItem(`sanctuary_seller_profile_${uid}`, JSON.stringify(profile));
      } catch {}

      if (auth.currentUser && !uid.startsWith('local_') && !uid.startsWith('rest_') && !uid.startsWith('guest_')) {
        // Ensure Firestore user doc has isPremium flag synced when user holds active subscription
        if (isPremiumUser) {
          await setDoc(
            doc(db, 'users', auth.currentUser.uid),
            {
              uid: auth.currentUser.uid,
              isPremium: true,
              subscriptionExpired: false,
              updatedAt: serverTimestamp()
            },
            { merge: true }
          ).catch(() => {});
        }

        await setDoc(
          doc(db, 'seller_profiles', auth.currentUser.uid),
          {
            ...profile,
            sellerId: auth.currentUser.uid,
            updatedAt: serverTimestamp()
          },
          { merge: true }
        );
      }

      onCompleted(profile);
    } catch (err: any) {
      console.error('Failed to save seller profile:', err);
      setErrorMsg(
        err?.message?.includes('permission')
          ? 'Please confirm your Premium account is active and signed in cleanly, then try saving again.'
          : 'Could not save seller questionnaire right now. Please try again.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[140] flex items-center justify-center p-3 sm:p-5">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-black/85 backdrop-blur-xl"
        />

        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 16 }}
          className="relative w-full max-w-2xl bg-slate-950 border border-amber-500/35 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]"
        >
          {/* Header */}
          <div className="px-6 py-5 border-b border-white/10 bg-gradient-to-r from-amber-500/10 via-slate-900 to-emerald-500/10 flex items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-amber-400/15 border border-amber-400/30 text-amber-300 flex items-center justify-center shrink-0">
                <Store size={20} />
              </div>
              <div>
                <p className="text-[10px] font-black text-amber-400 uppercase tracking-widest flex items-center gap-1.5">
                  <ShieldCheck size={12} /> Premium Supermarket Verification
                </p>
                <h3 className="text-base sm:text-lg font-black text-white">
                  {existingProfile ? 'Update Store Fulfillment & Seller Profile' : 'Seller Onboarding Questionnaire'}
                </h3>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white flex items-center justify-center cursor-pointer transition-colors"
              aria-label="Close seller questionnaire"
            >
              <X size={18} />
            </button>
          </div>

          {/* Scrollable Form Body */}
          <form onSubmit={handleSubmit} className="overflow-y-auto p-5 sm:p-7 space-y-6 no-scrollbar">
            <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/25 text-xs text-emerald-200 flex items-start gap-2.5">
              <ClipboardCheck size={16} className="text-emerald-400 shrink-0 mt-0.5" />
              <p className="leading-relaxed">
                Complete this supermarket fulfillment questionnaire once to unlock your verified seller storefront. Buyers will see your exact order workflow, dispatch times, delivery countries, and optional partners before placing orders.
              </p>
            </div>

            {errorMsg && (
              <div className="p-3.5 rounded-2xl bg-rose-500/15 border border-rose-500/40 text-xs font-bold text-rose-200 flex items-center gap-2">
                <AlertCircle size={15} className="text-rose-400 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Section 1: Store Identity */}
            <div className="space-y-4">
              <h4 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-2">
                <Store size={14} className="text-amber-400" />
                <span>1. Supermarket Storefront Identity</span>
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-slate-300">Store / Brand Name *</label>
                  <input
                    required
                    type="text"
                    value={storeName}
                    onChange={(e) => setStoreName(e.target.value)}
                    placeholder="e.g. Al-Barakah Organic Mart"
                    className="w-full min-h-[44px] bg-black/50 border border-white/15 rounded-xl px-3.5 text-xs text-white focus:border-amber-400 outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-slate-300">Primary Supermarket Aisle *</label>
                  <select
                    value={primaryAisle}
                    onChange={(e) => setPrimaryAisle(e.target.value)}
                    className="w-full min-h-[44px] bg-black/50 border border-white/15 rounded-xl px-3.5 text-xs text-white focus:border-amber-400 outline-none"
                  >
                    {SUPERMARKET_AISLES.map((aisle) => (
                      <option key={aisle} value={aisle}>
                        {aisle}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-slate-300">Store WhatsApp / Phone *</label>
                  <input
                    required
                    type="tel"
                    value={whatsappNumber}
                    onChange={(e) => setWhatsappNumber(e.target.value)}
                    placeholder="+971 50 123 4567"
                    className="w-full min-h-[44px] bg-black/50 border border-white/15 rounded-xl px-3.5 text-xs text-white font-mono focus:border-amber-400 outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-slate-300">Dispatch City *</label>
                  <input
                    required
                    type="text"
                    value={dispatchCity}
                    onChange={(e) => setDispatchCity(e.target.value)}
                    placeholder="e.g. Dubai / Kampala / London"
                    className="w-full min-h-[44px] bg-black/50 border border-white/15 rounded-xl px-3.5 text-xs text-white focus:border-amber-400 outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-slate-300">Dispatch Country *</label>
                  <input
                    required
                    type="text"
                    value={dispatchCountry}
                    onChange={(e) => setDispatchCountry(e.target.value)}
                    placeholder="e.g. United Arab Emirates"
                    className="w-full min-h-[44px] bg-black/50 border border-white/15 rounded-xl px-3.5 text-xs text-white focus:border-amber-400 outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Section 2: How Orders Are Made */}
            <div className="space-y-2.5 pt-3 border-t border-white/10">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <h4 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-2">
                  <Sparkles size={14} className="text-emerald-400" />
                  <span>2. How Orders Are Made & Processed *</span>
                </h4>
                <button
                  type="button"
                  onClick={() =>
                    setHowOrdersMade(
                      '1. Buyer adds items to Supermarket Cart or contacts via WhatsApp.\n2. Store verifies item stock & weight within 2 hours.\n3. Order invoice & tracking ID issued prior to sealed dispatch.'
                    )
                  }
                  className="text-[10px] font-bold text-amber-400 hover:text-amber-300 underline cursor-pointer"
                >
                  Use Standard Template
                </button>
              </div>
              <textarea
                required
                rows={3}
                value={howOrdersMade}
                onChange={(e) => setHowOrdersMade(e.target.value)}
                placeholder="Explain step-by-step how a buyer places an order with you, how payment/stock is verified, and how order updates are shared..."
                className="w-full bg-black/50 border border-white/15 rounded-2xl p-3.5 text-xs text-white focus:border-amber-400 outline-none resize-none leading-relaxed"
              />
            </div>

            {/* Section 3: Time-Bounds */}
            <div className="space-y-3 pt-3 border-t border-white/10">
              <h4 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-2">
                <Clock size={14} className="text-sky-400" />
                <span>3. Time-Bounds & Fulfillment SLA *</span>
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-slate-300">Order Confirmation Window</label>
                  <select
                    value={confirmationSla}
                    onChange={(e) => setConfirmationSla(e.target.value)}
                    className="w-full min-h-[44px] bg-black/50 border border-white/15 rounded-xl px-3 text-xs text-white focus:border-amber-400 outline-none"
                  >
                    <option value="Within 30 minutes">Within 30 minutes</option>
                    <option value="Within 2 hours">Within 2 hours</option>
                    <option value="Within 6 hours">Within 6 hours</option>
                    <option value="Within 24 hours">Within 24 hours</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-slate-300">Packaging & Dispatch Prep Time</label>
                  <select
                    value={prepTime}
                    onChange={(e) => setPrepTime(e.target.value)}
                    className="w-full min-h-[44px] bg-black/50 border border-white/15 rounded-xl px-3 text-xs text-white focus:border-amber-400 outline-none"
                  >
                    <option value="Instant (0s Digital)">Instant (0s Digital)</option>
                    <option value="Same day / Within 24 hours">Same day / Within 24 hours</option>
                    <option value="1–2 business days">1–2 business days</option>
                    <option value="3–5 business days (Made to order)">3–5 business days (Made to order)</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-slate-300">Local Delivery Time-Bound</label>
                  <input
                    type="text"
                    value={localDeliveryTime}
                    onChange={(e) => setLocalDeliveryTime(e.target.value)}
                    placeholder="e.g. Same day or 1–2 business days"
                    className="w-full min-h-[44px] bg-black/50 border border-white/15 rounded-xl px-3 text-xs text-white focus:border-amber-400 outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-slate-300">International Delivery Time-Bound</label>
                  <input
                    type="text"
                    value={intlDeliveryTime}
                    onChange={(e) => setIntlDeliveryTime(e.target.value)}
                    placeholder="e.g. 4–7 business days air freight"
                    className="w-full min-h-[44px] bg-black/50 border border-white/15 rounded-xl px-3 text-xs text-white focus:border-amber-400 outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Section 4: Countries Served */}
            <div className="space-y-3 pt-3 border-t border-white/10">
              <div className="flex items-center justify-between gap-2">
                <h4 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-2">
                  <Globe size={14} className="text-emerald-400" />
                  <span>4. Countries You Can Sell & Ship To *</span>
                </h4>
                <span className="text-[11px] font-mono text-amber-300 tabular-nums">
                  {worldwideShipping ? 'Worldwide' : `${countriesServed.length} selected`}
                </span>
              </div>

              <div className="flex flex-wrap gap-2">
                {SHIPPING_COUNTRIES_CATALOG.map((country) => {
                  const selected =
                    country === 'Worldwide' ? worldwideShipping : countriesServed.includes(country);
                  return (
                    <button
                      key={country}
                      type="button"
                      onClick={() => toggleCountry(country)}
                      className={`min-h-[36px] px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                        selected
                          ? 'bg-emerald-500 text-slate-950 border-emerald-400 shadow-sm'
                          : 'bg-white/5 text-slate-300 border-white/10 hover:border-white/25'
                      }`}
                    >
                      {country === 'Worldwide' ? '🌍 Worldwide' : country}
                    </button>
                  );
                })}
              </div>

              <div className="flex gap-2 pt-1">
                <input
                  type="text"
                  value={customCountry}
                  onChange={(e) => setCustomCountry(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddCustomCountry();
                    }
                  }}
                  placeholder="Add another country (e.g. Morocco, Singapore)..."
                  className="flex-1 min-h-[42px] bg-black/50 border border-white/15 rounded-xl px-3 text-xs text-white focus:border-emerald-400 outline-none"
                />
                <button
                  type="button"
                  onClick={handleAddCustomCountry}
                  className="px-4 min-h-[42px] rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold cursor-pointer shrink-0"
                >
                  Add Country
                </button>
              </div>
            </div>

            {/* Section 5: Partners (Optional) */}
            <div className="space-y-2 pt-3 border-t border-white/10">
              <h4 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-2">
                <Users size={14} className="text-purple-400" />
                <span>5. Suppliers, Co-Vendors or Courier Partners (Optional)</span>
              </h4>
              <input
                type="text"
                value={partners}
                onChange={(e) => setPartners(e.target.value)}
                placeholder="Optional: e.g. Aramex Global, Madinah Date Farms Cooperative, Local Rider Fleet..."
                className="w-full min-h-[44px] bg-black/50 border border-white/15 rounded-xl px-3.5 text-xs text-white focus:border-purple-400 outline-none"
              />
            </div>

            {/* Section 6: How Goods Reach Buyers */}
            <div className="space-y-3 pt-3 border-t border-white/10">
              <h4 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-2">
                <Truck size={14} className="text-amber-400" />
                <span>6. How Goods Reach the Buyer *</span>
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {DELIVERY_CHANNELS.map((channel) => {
                  const active = deliveryMethods.includes(channel);
                  return (
                    <button
                      key={channel}
                      type="button"
                      onClick={() => toggleDeliveryMethod(channel)}
                      className={`min-h-[44px] px-3.5 py-2.5 rounded-xl text-left text-xs font-bold border flex items-center justify-between gap-2 transition-all cursor-pointer ${
                        active
                          ? 'bg-amber-400/20 text-amber-200 border-amber-400/50'
                          : 'bg-white/[0.03] text-slate-300 border-white/10 hover:border-white/20'
                      }`}
                    >
                      <span className="leading-snug">{channel}</span>
                      {active && <CheckCircle2 size={15} className="text-amber-400 shrink-0" />}
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-slate-300 flex items-center gap-1">
                    <MapPin size={12} className="text-emerald-400" /> Packaging & Handover Standard
                  </label>
                  <input
                    type="text"
                    value={packagingPolicy}
                    onChange={(e) => setPackagingPolicy(e.target.value)}
                    className="w-full min-h-[42px] bg-black/50 border border-white/15 rounded-xl px-3 text-xs text-white focus:border-amber-400 outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-slate-300">Return & Replacement Policy</label>
                  <input
                    type="text"
                    value={returnPolicy}
                    onChange={(e) => setReturnPolicy(e.target.value)}
                    className="w-full min-h-[42px] bg-black/50 border border-white/15 rounded-xl px-3 text-xs text-white focus:border-amber-400 outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Submit Bar */}
            <div className="pt-4 border-t border-white/10 flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={onClose}
                className="sm:w-1/3 min-h-[46px] rounded-2xl bg-white/5 hover:bg-white/10 text-slate-300 font-bold text-xs uppercase tracking-wider cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSaving}
                className="flex-1 min-h-[46px] rounded-2xl bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 font-black text-xs uppercase tracking-wider shadow-xl shadow-amber-500/20 hover:brightness-105 active:scale-[0.99] transition-all cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <CheckCircle2 size={16} />
                <span>
                  {isSaving
                    ? 'Saving Verified Seller Profile...'
                    : existingProfile
                      ? 'Save Seller Profile Updates'
                      : 'Complete Verification & Open Seller Store'}
                </span>
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
