import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Crown,
  ShieldCheck,
  ArrowRight,
  CheckCircle2,
  X,
  Sparkles,
  Zap,
  Video,
  BookOpen,
  Brain,
  Compass,
  DollarSign,
  Users,
  Ticket,
  AlertCircle,
  KeyRound,
  ExternalLink,
  Lock,
} from 'lucide-react';
import { gatePassService } from '../services/gatePassService.ts';
import { trialService } from '../services/trialService.ts';
import CardPaymentGatewayModal from './CardPaymentGatewayModal';
import { PAYMENT_LINKS, redirectToPayTrust } from '../config/paymentLinks';

export interface PremiumActivationDetails {
  planId: 'standard' | 'vip';
  tier: string;
  amount: number;
  days: number;
  hasanatBonus: number;
}

interface PremiumGatewayProps {
  onActivate: (details?: PremiumActivationDetails) => void;
  onClose?: () => void;
  currentUser?: any;
  lockedFeatureName?: string;
}

export default function PremiumGateway({
  onActivate,
  onClose,
  currentUser,
  lockedFeatureName,
}: PremiumGatewayProps) {
  const [selectedPlan, setSelectedPlan] = useState<'standard' | 'vip'>('vip');
  const [showCardModal, setShowCardModal] = useState<boolean>(false);

  const subStatus = trialService.getStatus(currentUser);
  const isSubscriptionExpired = !subStatus.isPremium && subStatus.subscriptionExpired;
  const isTrialExpired = !subStatus.isPremium && subStatus.isTrialExpired && !subStatus.subscriptionExpired;
  const isLockedRenewalState = isSubscriptionExpired || isTrialExpired;

  // VIP Gate Pass Redemption state
  const [gatePassCode, setGatePassCode] = useState<string>('');
  const [gatePassStatus, setGatePassStatus] = useState<{
    type: 'idle' | 'loading' | 'success' | 'error';
    message: string;
  }>({ type: 'idle', message: '' });

  const handleRedeemPass = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!gatePassCode.trim()) {
      setGatePassStatus({
        type: 'error',
        message: 'Please enter your Gate Pass code (15-char MH-... or MH-VIP).',
      });
      return;
    }

    setGatePassStatus({ type: 'loading', message: 'Validating Gate Pass...' });

    try {
      const result = await gatePassService.redeemGatePass(
        gatePassCode,
        currentUser || { uid: 'guest_' + Date.now() }
      );
      if (result.success) {
        setGatePassStatus({
          type: 'success',
          message: result.message,
        });
        const grantedDays = result.daysGranted ?? 30;
        const isLifetime = grantedDays > 365;
        const isAnnual = grantedDays >= 365 && grantedDays <= 366;
        setTimeout(() => {
          onActivate({
            planId: isLifetime || isAnnual ? 'vip' : 'standard',
            tier: isLifetime ? 'lifetime' : isAnnual ? 'vip_yearly' : 'standard_monthly',
            amount: 0,
            days: grantedDays,
            hasanatBonus: isLifetime ? 7500 : isAnnual ? 7500 : 1500,
          });
          if (onClose) onClose();
        }, 1200);
      } else {
        setGatePassStatus({
          type: 'error',
          message: result.message,
        });
      }
    } catch (err: any) {
      setGatePassStatus({
        type: 'error',
        message: err?.message || 'Failed to redeem pass. Please try again.',
      });
    }
  };

  const activeConfig = selectedPlan === 'standard' ? PAYMENT_LINKS.standard : PAYMENT_LINKS.vip;

  const lockedFeatures = [
    {
      label: 'Halal Marketplace (Suq Al-Mubaraki)',
      desc: 'Full peer-to-peer bazaar, artisan products, and Hasanat store',
      icon: DollarSign,
      tag: 'MARKET',
    },
    {
      label: 'Khatam Journey & Video Reflections',
      desc: 'Full 30-Juz completion roadmaps, scholarly talks & broadcasts',
      icon: BookOpen,
      tag: 'KHATAM',
    },
    {
      label: 'Google Gemini Pro AI Tajweed Masterclass',
      desc: 'Deep AI recitation audits, Makharij evaluation & live Hifz coaching',
      icon: Brain,
      tag: 'AI PRO',
    },
    {
      label: 'Holy Aliyah Spiritual AI Companion',
      desc: 'Unlimited Quranic counseling, voice reflections & spiritual chat',
      icon: Sparkles,
      tag: 'VOICE AI',
    },
    {
      label: '3D Interactive Hajj & Umrah Pilgrimage Tour',
      desc: '360° virtual Mecca/Madina routes & GPS step-by-step guidance',
      icon: Compass,
      tag: '3D VIRTUAL',
    },
    {
      label: '24/7 Haramain 4K Live Streams & Soundscapes',
      desc: 'Direct Kaaba broadcast & ambient Tawaf rain meditation',
      icon: Video,
      tag: '4K ULTRA',
    },
    {
      label: 'Ummah VIP Circle & Priority Dua Request',
      desc: 'Gold verified Voyager badge & priority global community prayers',
      icon: Users,
      tag: 'COMMUNITY',
    },
    {
      label: '2X Hasanat Spiritual Velocity & Zero Ads',
      desc: 'Double reward points on every verse & completely distraction-free',
      icon: Zap,
      tag: '2X HASANAT',
    },
  ];

  return (
    <div className="fixed inset-0 z-[200] bg-black/85 backdrop-blur-2xl flex flex-col items-center justify-start sm:justify-center p-3 md:p-6 overflow-y-auto">
      <div className="z-0 absolute inset-0 islamic-pattern opacity-10 pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, scale: 0.92, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.92, y: 20 }}
        className="relative z-10 w-full max-w-5xl bg-brand-sidebar/95 border border-amber-500/30 rounded-[2rem] md:rounded-[3rem] overflow-hidden shadow-[0_0_120px_rgba(245,158,11,0.2)] flex flex-col lg:flex-row my-auto"
      >
        {onClose && (
          <button
            onClick={onClose}
            className="absolute top-5 right-5 z-20 w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white flex items-center justify-center transition-all cursor-pointer"
          >
            <X size={18} />
          </button>
        )}

        {/* Left Side: Status & Locked Features Showcase */}
        <div className="flex-1 p-6 md:p-10 bg-gradient-to-br from-amber-500/15 via-brand-depth to-transparent border-b lg:border-b-0 lg:border-r border-white/10 space-y-6">
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <div
                className={`w-14 h-14 rounded-2xl flex items-center justify-center shadow-xl ${
                  isLockedRenewalState
                    ? 'bg-gradient-to-tr from-rose-500 to-amber-500 text-white shadow-rose-500/25'
                    : 'bg-gradient-to-tr from-amber-400 to-orange-500 text-brand-depth shadow-amber-500/20'
                }`}
              >
                {isLockedRenewalState ? <Lock size={26} /> : <Crown size={28} />}
              </div>
              <div>
                <span
                  className={`text-[10px] font-black uppercase tracking-[0.28em] ${
                    isLockedRenewalState ? 'text-rose-400' : 'text-amber-400'
                  }`}
                >
                  {isSubscriptionExpired
                    ? 'Subscription Expired • Renewal Required'
                    : isTrialExpired
                    ? 'Free Trial Concluded • Upgrade Required'
                    : 'Sacred VIP Ascension'}
                </span>
                <h2 className="text-2xl md:text-3xl font-black text-white italic">
                  {isSubscriptionExpired
                    ? 'Renew Your Sanctuary Pass'
                    : isTrialExpired
                    ? 'Unlock Sanctuary Premium'
                    : 'Sanctuary Elite VIP Pass'}
                </h2>
              </div>
            </div>

            {isLockedRenewalState && (
              <div className="p-3.5 rounded-2xl bg-rose-500/15 border border-rose-500/35 text-xs text-rose-100 leading-relaxed flex items-start gap-2.5">
                <Lock size={16} className="text-rose-400 shrink-0 mt-0.5" />
                <span>
                  {lockedFeatureName
                    ? `Access to ${lockedFeatureName} is locked because your ${
                        isSubscriptionExpired ? 'subscription period has expired' : 'free trial has ended'
                      }. Select the $3.00 Standard or $21.00 VIP plan to renew access immediately.`
                    : `Your ${
                        isSubscriptionExpired ? 'subscription period has ended' : 'free trial has ended'
                      }. Premium modules (Halal Market, Khatam Journey, Aliyah AI, Hadith & 4K Streams) are locked until you renew.`}
                </span>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[380px] overflow-y-auto custom-scrollbar pr-1">
            {lockedFeatures.map((f, i) => (
              <div
                key={i}
                className="p-3 rounded-2xl bg-white/5 border border-white/5 hover:border-amber-500/20 transition-all flex items-start gap-2.5"
              >
                <div className="w-7 h-7 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 shrink-0 mt-0.5">
                  <f.icon size={14} />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <p className="text-xs font-black text-white truncate">{f.label}</p>
                  </div>
                  <p className="text-[10px] text-slate-400 leading-snug line-clamp-2">{f.desc}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center gap-3">
            <ShieldCheck size={20} className="text-amber-400 shrink-0" />
            <p className="text-[10px] text-amber-200/90 leading-relaxed font-medium">
              Automatic Instant Activation: once your PayTrust checkout is confirmed and redirected back, your chosen $3.00 or $21.00 plan unlocks across all devices automatically.
            </p>
          </div>
        </div>

        {/* Right Side: Tier Selector ($3 vs $21), Automatic PayTrust Redirect & Gate Pass Redemption */}
        <div className="flex-1 p-6 md:p-10 space-y-5 bg-black/40 flex flex-col justify-between">
          <div className="space-y-4">
            {/* VIP Gate Pass Redemption Box (MH-VIP Code System) */}
            <div className="p-4 rounded-2xl bg-gradient-to-br from-amber-500/10 via-brand-depth to-purple-900/20 border border-amber-500/30 space-y-2.5 shadow-lg">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-amber-400">
                  <Ticket size={16} />
                  <span className="text-xs font-black uppercase tracking-wider text-white">
                    Have a VIP Gate Pass Code?
                  </span>
                </div>
                <span className="px-2 py-0.5 rounded-md bg-amber-500/20 text-amber-300 text-[9px] font-bold uppercase tracking-wider">
                  VIP Access
                </span>
              </div>
              <p className="text-[10px] text-slate-300 leading-tight">
                Enter any 15-character code starting with <strong className="text-amber-400 font-mono">MH</strong> (including <strong className="text-amber-400 font-mono">-</strong>) for 1 Month Sanctuary access.
              </p>

              <form onSubmit={handleRedeemPass} className="space-y-2">
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <KeyRound size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-amber-400" />
                    <input
                      type="text"
                      value={gatePassCode}
                      onChange={(e) => {
                        setGatePassCode(e.target.value.toUpperCase());
                        if (gatePassStatus.type !== 'idle') {
                          setGatePassStatus({ type: 'idle', message: '' });
                        }
                      }}
                      placeholder="e.g. MH-VIP-7K9P3M2X"
                      className="w-full bg-black/50 border border-amber-500/30 focus:border-amber-400 rounded-xl py-2 pl-9 pr-3 text-xs text-white uppercase font-mono tracking-wider placeholder:text-slate-500 outline-none transition-all"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={gatePassStatus.type === 'loading'}
                    className="px-4 py-2 bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-300 hover:to-orange-400 text-brand-depth font-black text-xs uppercase tracking-wider rounded-xl shadow-md transition-all active:scale-95 cursor-pointer disabled:opacity-50 shrink-0"
                  >
                    {gatePassStatus.type === 'loading' ? 'Checking...' : 'Redeem'}
                  </button>
                </div>

                <AnimatePresence>
                  {gatePassStatus.message && (
                    <motion.div
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      className={`p-2.5 rounded-xl text-[11px] font-medium flex items-center gap-2 ${
                        gatePassStatus.type === 'success'
                          ? 'bg-emerald-500/20 border border-emerald-500/40 text-emerald-300'
                          : 'bg-red-500/20 border border-red-500/40 text-red-300'
                      }`}
                    >
                      {gatePassStatus.type === 'success' ? (
                        <CheckCircle2 size={14} className="shrink-0 text-emerald-400" />
                      ) : (
                        <AlertCircle size={14} className="shrink-0 text-red-400" />
                      )}
                      <span>{gatePassStatus.message}</span>
                    </motion.div>
                  )}
                </AnimatePresence>
              </form>
            </div>

            <div className="flex items-center justify-between pt-1">
              <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                {isLockedRenewalState ? 'Select Renewal Plan' : 'Select Membership Pass'}
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 text-[9px] font-black uppercase font-mono">
                AUTO-ACTIVATES ON CONFIRM
              </span>
            </div>

            {/* Tier Selectors: Strictly $21 VIP vs $3 Standard */}
            <div className="space-y-2.5">
              <div
                onClick={() => setSelectedPlan('vip')}
                className={`p-3.5 rounded-2xl border-2 transition-all cursor-pointer relative flex items-center justify-between ${
                  selectedPlan === 'vip'
                    ? 'border-amber-400 bg-amber-500/15 shadow-xl shadow-amber-500/10'
                    : 'border-white/10 bg-white/5 hover:border-white/20'
                }`}
              >
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-black text-white uppercase tracking-wider">
                      VIP All-Access Pass (365 Days)
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-amber-400 text-brand-depth text-[8px] font-black uppercase tracking-widest">
                      RECOMMENDED
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-300">
                    +7,500 Hasanat Bonus • AI Tajweed & 4K Streams • 365 Days VIP
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-base font-black text-amber-400 font-mono">$21.00</span>
                  <span className="text-[8px] text-amber-300 block font-bold">/ 365 days</span>
                </div>
              </div>

              <div
                onClick={() => setSelectedPlan('standard')}
                className={`p-3.5 rounded-2xl border-2 transition-all cursor-pointer flex items-center justify-between ${
                  selectedPlan === 'standard'
                    ? 'border-emerald-400 bg-emerald-500/10 shadow-xl'
                    : 'border-white/10 bg-white/5 hover:border-white/20'
                }`}
              >
                <div className="space-y-0.5">
                  <span className="text-xs font-black text-white uppercase tracking-wider">
                    Standard Sanctuary Pass (30 Days)
                  </span>
                  <p className="text-[10px] text-slate-400">
                    +1,000 Hasanat Bonus • Essential Ad-Free & Audio Library • 30 Days
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-base font-black text-white font-mono">$3.00</span>
                  <span className="text-[8px] text-slate-400 block font-medium">/ 30 days</span>
                </div>
              </div>
            </div>

            {/* Official PayTrust Gateway Info Box */}
            <div className="p-3.5 bg-gradient-to-r from-white/[0.04] to-amber-500/[0.03] border border-amber-500/20 rounded-2xl space-y-2.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-black uppercase text-slate-300 flex items-center gap-1.5">
                  <ShieldCheck size={13} className="text-emerald-400" />
                  <span>Official Payment Gateway</span>
                </span>
                <span className="text-[9px] font-bold uppercase tracking-wider text-amber-400 bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 rounded-full">
                  PayTrust Verified
                </span>
              </div>

              <button
                type="button"
                onClick={() => setShowCardModal(true)}
                className="w-full p-3 bg-black/40 hover:bg-black/60 border border-amber-500/30 hover:border-amber-400 rounded-xl flex items-center justify-between cursor-pointer transition-all group text-left"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-amber-500/20 group-hover:bg-amber-400 group-hover:text-brand-depth border border-amber-500/40 flex items-center justify-center text-amber-400 transition-all">
                    <Zap size={18} />
                  </div>
                  <div>
                    <p className="text-xs font-black text-white group-hover:text-amber-300 transition-colors">
                      Pay {activeConfig.price} USD via PayTrust
                    </p>
                    <p className="text-[10px] text-slate-400 font-mono">
                      {activeConfig.title} • 256-Bit SSL
                    </p>
                  </div>
                </div>
                <span className="px-2 py-0.5 bg-amber-500/20 text-amber-300 font-mono text-[9px] font-bold rounded">
                  CHECKOUT
                </span>
              </button>

              <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1 border-t border-white/5">
                <span className="flex items-center gap-1">
                  <ShieldCheck size={12} className="text-emerald-400" /> 256-Bit SSL Encrypted Checkout
                </span>
                <span className="text-emerald-400 font-medium">Auto-Connects on Redirect</span>
              </div>
            </div>
          </div>

          <div className="space-y-2 pt-1">
            <button
              type="button"
              onClick={() => { void redirectToPayTrust(selectedPlan, currentUser); }}
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-amber-400 via-amber-300 to-orange-500 hover:brightness-110 text-brand-depth font-black text-xs uppercase tracking-widest shadow-xl shadow-amber-500/25 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <ExternalLink size={16} />
              <span>
                {isLockedRenewalState ? 'Renew via PayTrust' : 'Proceed to PayTrust'} ({activeConfig.price} USD)
              </span>
              <ArrowRight size={16} />
            </button>

            <p className="text-[9px] text-center text-slate-500 uppercase font-bold tracking-widest">
              Instant Automatic Activation Upon Payment Confirmation • 100% Secure
            </p>
          </div>
        </div>
      </motion.div>

      {showCardModal && (
        <CardPaymentGatewayModal
          plan={selectedPlan}
          currentUser={currentUser}
          onClose={() => setShowCardModal(false)}
        />
      )}
    </div>
  );
}
