import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ShieldCheck,
  HeartHandshake,
  Coins,
  DollarSign,
  Users,
  MessageCircle,
  ArrowLeft,
  Megaphone,
  CheckCircle2,
  MapPin,
  Mail,
  Phone,
  Lock,
  Sparkles,
} from 'lucide-react';
import FirdawsLogo from './FirdawsLogo';
import { auth } from '../lib/sanctuaryAuth.ts';
import { getStoredCoins } from './CoinShopModal';
import {
  firdausCharityService,
  FirdausCharityConfig,
  FirdausCharityCampaign,
  FirdausCharityDonation,
  FIRDAUS_CATEGORY_META,
  DonationPaymentMethod,
} from '../services/firdausCharityService';

interface FirdausCharityViewProps {
  currentUser?: any;
  addHasanat?: (amount: number) => void;
  onBack?: () => void;
  onOpenChatRoom?: () => void;
  embedded?: boolean;
}

export default function FirdausCharityView({
  currentUser,
  addHasanat,
  onBack,
  onOpenChatRoom,
  embedded = false,
}: FirdausCharityViewProps) {
  const navigate = useNavigate();
  const [config, setConfig] = useState<FirdausCharityConfig>(() => firdausCharityService.getCachedConfig());
  const [campaigns, setCampaigns] = useState<FirdausCharityCampaign[]>(() =>
    firdausCharityService.getCachedCampaigns()
  );
  const [myDonations, setMyDonations] = useState<FirdausCharityDonation[]>([]);
  const [coinsBalance, setCoinsBalance] = useState<number>(() => getStoredCoins());

  const [selectedCampaign, setSelectedCampaign] = useState<FirdausCharityCampaign | null>(null);
  const [donateMode, setDonateMode] = useState<'coins' | 'pledge'>('coins');
  const [coinAmount, setCoinAmount] = useState<string>('100');
  const [pledgeUsd, setPledgeUsd] = useState<string>('25');
  const [pledgeMethod, setPledgeMethod] = useState<DonationPaymentMethod>('mobile_money');
  const [donateNote, setDonateNote] = useState<string>('');
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [feedback, setFeedback] = useState<{ text: string; tone: 'ok' | 'err' } | null>(null);

  const isAdmin =
    Boolean(currentUser?.role === 'admin' || currentUser?.role === 'superadmin') ||
    ['muslimhabibi06@gmail.com', 'ssalilukia9@gmail.com', 'admin@sanctuary.app', 'hamloria@sanctuary.app'].includes(
      String(currentUser?.email || auth.currentUser?.email || '').toLowerCase()
    );

  useEffect(() => {
    const unsubCfg = firdausCharityService.subscribeConfig(setConfig);
    const unsubCamp = firdausCharityService.subscribeCampaigns(setCampaigns);
    const unsubDon = firdausCharityService.subscribeDonations(
      currentUser?.uid || auth.currentUser?.uid,
      isAdmin,
      setMyDonations
    );
    const onCoinSync = (e: any) => {
      if (e.detail?.coins !== undefined) setCoinsBalance(e.detail.coins);
    };
    window.addEventListener('sanctuary_coins_updated', onCoinSync);
    return () => {
      unsubCfg();
      unsubCamp();
      unsubDon();
      window.removeEventListener('sanctuary_coins_updated', onCoinSync);
    };
  }, [currentUser?.uid, isAdmin]);

  const activeCampaigns = useMemo(
    () => campaigns.filter((c) => c.status !== 'paused'),
    [campaigns]
  );

  useEffect(() => {
    if (!selectedCampaign && activeCampaigns.length > 0) {
      setSelectedCampaign(activeCampaigns[0]);
    }
  }, [activeCampaigns, selectedCampaign]);

  const showToast = (text: string, tone: 'ok' | 'err' = 'ok') => {
    setFeedback({ text, tone });
    setTimeout(() => {
      setFeedback((prev) => (prev?.text === text ? null : prev));
    }, 4500);
  };

  const handleSubmitSupport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCampaign) return;
    if (config.isPaused) {
      showToast('Donations are temporarily paused by Firdaus Charity administration.', 'err');
      return;
    }

    setSubmitting(true);
    try {
      if (donateMode === 'coins') {
        const res = await firdausCharityService.submitCoinDonation({
          campaign: selectedCampaign,
          user: currentUser || auth.currentUser,
          coinsAmount: Number(coinAmount),
          note: donateNote,
        });
        if (res.success) {
          setCoinsBalance(getStoredCoins());
          if (addHasanat) addHasanat(100);
          setDonateNote('');
          showToast(res.message, 'ok');
        } else {
          showToast(res.message, 'err');
        }
      } else {
        const res = await firdausCharityService.submitFinancialPledge({
          campaign: selectedCampaign,
          user: currentUser || auth.currentUser,
          amountUsd: Number(pledgeUsd),
          paymentMethod: pledgeMethod,
          note: donateNote,
        });
        if (res.success) {
          setDonateNote('');
          showToast(res.message, 'ok');
        } else {
          showToast(res.message, 'err');
        }
      }
    } catch (err: any) {
      showToast(err?.message || 'Could not submit contribution.', 'err');
    } finally {
      setSubmitting(false);
    }
  };

  const goalPct = Math.min(
    100,
    Math.round(((config.totalRaisedUsd || 0) / Math.max(1, config.totalGoalUsd || 1)) * 100)
  );

  return (
    <div className={embedded ? 'space-y-6' : 'max-w-6xl mx-auto px-4 sm:px-6 pb-28 pt-2 space-y-8'}>
      {feedback && (
        <div
          className={`fixed bottom-24 right-4 sm:right-8 z-[130] max-w-sm px-4 py-3 rounded-xl border text-xs font-bold shadow-2xl backdrop-blur-xl ${
            feedback.tone === 'err'
              ? 'bg-rose-950/95 border-rose-500/40 text-rose-100'
              : 'bg-brand-depth/95 border-emerald-500/40 text-emerald-100'
          }`}
        >
          {feedback.text}
        </div>
      )}

      {/* Partner Hero Card */}
      <section className="rounded-3xl bg-gradient-to-br from-brand-sidebar/95 via-[#081a24] to-brand-depth border border-white/10 p-6 sm:p-8 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 border-b border-white/10 pb-6">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-2xl bg-emerald-950/90 border border-brand-primary/40 flex items-center justify-center p-2 shrink-0">
              <FirdawsLogo variant="icon" size="sm" dark={true} className="w-full h-full object-contain" />
            </div>
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2 text-[11px] font-black uppercase tracking-widest">
                {onBack && (
                  <button
                    type="button"
                    onClick={onBack}
                    className="inline-flex items-center gap-1 text-slate-300 hover:text-white cursor-pointer mr-1"
                  >
                    <ArrowLeft size={14} />
                    <span>Back</span>
                  </button>
                )}
                {config.isVerified && (
                  <span className="text-emerald-400 flex items-center gap-1">
                    <ShieldCheck size={14} /> Verified Partner Hub
                  </span>
                )}
                <span className="text-white/25">·</span>
                <span className="text-amber-300">{config.tagline}</span>
                {config.chatLocked && (
                  <>
                    <span className="text-white/25">·</span>
                    <span className="text-amber-200 flex items-center gap-1">
                      <Lock size={12} /> Broadcast Mode
                    </span>
                  </>
                )}
              </div>
              <h1 className="text-2xl sm:text-4xl font-black text-white tracking-tight">
                {config.groupTitle}
              </h1>
              <p className="text-xs sm:text-sm text-slate-300 max-w-3xl leading-relaxed">
                {config.description}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                if (onOpenChatRoom) {
                  onOpenChatRoom();
                } else {
                  navigate('/chat');
                }
              }}
              className="min-h-[44px] px-4 py-2.5 rounded-xl bg-brand-primary hover:opacity-90 text-brand-depth font-black text-xs uppercase tracking-wider flex items-center gap-2 cursor-pointer"
            >
              <MessageCircle size={15} />
              <span>Open Group Chat</span>
            </button>
            {isAdmin && (
              <button
                type="button"
                onClick={() => navigate('/admin')}
                className="min-h-[44px] px-4 py-2.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-amber-300 font-black text-xs uppercase tracking-wider cursor-pointer"
              >
                Admin Control
              </button>
            )}
          </div>
        </div>

        {/* Live Pinned Announcement Banner */}
        {config.bannerAnnouncement && (
          <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-start gap-3">
            <Megaphone size={18} className="text-amber-400 shrink-0 mt-0.5" />
            <div className="space-y-0.5">
              <p className="text-[10px] font-black uppercase tracking-widest text-amber-300">
                Official Announcement
              </p>
              <p className="text-xs sm:text-sm text-white leading-relaxed">{config.bannerAnnouncement}</p>
            </div>
          </div>
        )}

        {/* Impact Metrics Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-white/10">
          <div className="py-3 pr-4 space-y-1">
            <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">
              Verified Relief Raised
            </span>
            <p className="text-2xl font-black text-emerald-400 font-mono tabular-nums">
              ${(config.totalRaisedUsd || 0).toLocaleString()}
            </p>
            <p className="text-[11px] text-slate-400 font-mono tabular-nums">
              {goalPct}% of ${(config.totalGoalUsd || 0).toLocaleString()} target
            </p>
          </div>
          <div className="py-3 lg:px-5 space-y-1">
            <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">
              Noor Coins Donated
            </span>
            <p className="text-2xl font-black text-amber-400 font-mono tabular-nums">
              {(config.totalCoinsDonated || 0).toLocaleString()}
            </p>
            <p className="text-[11px] text-slate-400">Across Ummah supporters</p>
          </div>
          <div className="py-3 lg:px-5 space-y-1">
            <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">
              Lives Impacted
            </span>
            <p className="text-2xl font-black text-white font-mono tabular-nums">
              {(config.beneficiariesCount || 0).toLocaleString()}+
            </p>
            <p className="text-[11px] text-slate-400">Clean water, meals &amp; school</p>
          </div>
          <div className="py-3 lg:pl-5 space-y-1">
            <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">
              Active Causes
            </span>
            <p className="text-2xl font-black text-cyan-300 font-mono tabular-nums">
              {activeCampaigns.length}
            </p>
            <p className="text-[11px] text-slate-400">Managed in Admin Dashboard</p>
          </div>
        </div>
      </section>

      {/* Main Split: Active Campaigns + Instant Contribution Drawer */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Active Campaigns */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-black text-white">Active Humanitarian Drives</h2>
            <span className="text-xs text-slate-400 font-mono tabular-nums">
              Select any campaign to support
            </span>
          </div>

          <div className="space-y-4">
            {activeCampaigns.map((camp) => {
              const pct = Math.min(100, Math.round(((camp.raisedUsd || 0) / Math.max(1, camp.goalUsd)) * 100));
              const isSelected = selectedCampaign?.id === camp.id;
              const catMeta = FIRDAUS_CATEGORY_META[camp.category] || { label: camp.category, color: '#10b981' };

              return (
                <button
                  key={camp.id}
                  type="button"
                  onClick={() => setSelectedCampaign(camp)}
                  className={`w-full text-left p-5 rounded-2xl border transition-all cursor-pointer space-y-3 ${
                    isSelected
                      ? 'bg-brand-primary/10 border-brand-primary/50'
                      : 'bg-brand-sidebar/75 border-white/10 hover:border-white/25'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-black uppercase tracking-wider">
                    <span style={{ color: catMeta.color }}>{catMeta.label}</span>
                    <span className="text-slate-400 flex items-center gap-1 font-semibold normal-case">
                      <MapPin size={12} /> {camp.location}
                    </span>
                  </div>

                  <div className="space-y-1">
                    <h3 className="text-base sm:text-lg font-black text-white leading-snug">{camp.title}</h3>
                    <p className="text-xs text-slate-300 leading-relaxed">{camp.summary}</p>
                  </div>

                  <div className="space-y-1.5 pt-1">
                    <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-emerald-400 transition-all duration-300"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <div className="flex flex-wrap items-center justify-between text-xs font-mono tabular-nums">
                      <span className="text-emerald-300 font-bold">
                        ${(camp.raisedUsd || 0).toLocaleString()} raised of ${camp.goalUsd.toLocaleString()} ({pct}%)
                      </span>
                      <span className="text-amber-300">
                        {(camp.coinsContributed || 0).toLocaleString()} Coins · {camp.donorsCount || 0} Supporters
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Donate Noor Coins or Submit Financial Pledge */}
        <div className="lg:col-span-5 space-y-5">
          <form
            onSubmit={handleSubmitSupport}
            className="p-6 rounded-3xl bg-brand-sidebar/90 border border-white/10 space-y-5"
          >
            <div className="space-y-1 border-b border-white/10 pb-4">
              <span className="text-[10px] font-black uppercase tracking-widest text-emerald-400">
                Direct Sadaqah &amp; Pledges
              </span>
              <h3 className="text-lg font-black text-white">
                {selectedCampaign ? selectedCampaign.title : 'Support Firdaus Charity'}
              </h3>
              <p className="text-xs text-slate-400 font-mono tabular-nums">
                Your Balance: <strong className="text-amber-400">{coinsBalance.toLocaleString()} Noor Coins</strong>
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setDonateMode('coins')}
                className={`min-h-[42px] px-3 py-2 rounded-xl text-xs font-black uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer ${
                  donateMode === 'coins'
                    ? 'bg-amber-500 text-slate-950'
                    : 'bg-white/5 text-slate-300 border border-white/10'
                }`}
              >
                <Coins size={14} />
                <span>Donate Coins</span>
              </button>
              <button
                type="button"
                onClick={() => setDonateMode('pledge')}
                className={`min-h-[42px] px-3 py-2 rounded-xl text-xs font-black uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer ${
                  donateMode === 'pledge'
                    ? 'bg-emerald-500 text-slate-950'
                    : 'bg-white/5 text-slate-300 border border-white/10'
                }`}
              >
                <DollarSign size={14} />
                <span>USD Pledge</span>
              </button>
            </div>

            {donateMode === 'coins' ? (
              <div className="space-y-3">
                <div className="flex flex-wrap gap-2">
                  {[25, 50, 100, 250, 500].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setCoinAmount(String(preset))}
                      className={`min-h-[36px] px-3 rounded-lg text-xs font-mono font-bold cursor-pointer border ${
                        coinAmount === String(preset)
                          ? 'bg-amber-500/20 border-amber-400 text-amber-300'
                          : 'bg-white/5 border-white/10 text-slate-300'
                      }`}
                    >
                      {preset} Coins
                    </button>
                  ))}
                </div>
                <input
                  type="number"
                  min={10}
                  value={coinAmount}
                  onChange={(e) => setCoinAmount(e.target.value)}
                  className="w-full min-h-[44px] bg-black/40 border border-white/15 rounded-xl px-4 text-xs text-white font-mono outline-none focus:border-amber-400"
                  placeholder="Enter Noor Coins (min 10)"
                />
                <p className="text-[11px] text-slate-400">
                  Instant verification · Awards +100 Hasanat &amp; updates campaign counters live.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                <input
                  type="number"
                  min={1}
                  step="0.01"
                  value={pledgeUsd}
                  onChange={(e) => setPledgeUsd(e.target.value)}
                  className="w-full min-h-[44px] bg-black/40 border border-white/15 rounded-xl px-4 text-xs text-white font-mono outline-none focus:border-emerald-400"
                  placeholder="Pledge amount in USD"
                />
                <select
                  value={pledgeMethod}
                  onChange={(e) => setPledgeMethod(e.target.value as DonationPaymentMethod)}
                  className="w-full min-h-[44px] bg-slate-950 border border-white/15 rounded-xl px-3 text-xs text-white font-semibold outline-none focus:border-emerald-400"
                >
                  <option value="mobile_money">Mobile Money (MTN / Airtel)</option>
                  <option value="bank_transfer">Bank / SWIFT Transfer</option>
                  <option value="pledge">Direct Community Pledge</option>
                </select>
                {config.paymentInstructions && (
                  <p className="text-[11px] text-slate-300 bg-white/[0.04] border border-white/10 rounded-xl p-3 leading-relaxed">
                    {config.paymentInstructions}
                  </p>
                )}
              </div>
            )}

            <input
              type="text"
              value={donateNote}
              onChange={(e) => setDonateNote(e.target.value)}
              placeholder="Optional Dua intention or transfer reference..."
              className="w-full min-h-[44px] bg-black/40 border border-white/15 rounded-xl px-4 text-xs text-white outline-none focus:border-brand-primary"
            />

            <button
              type="submit"
              disabled={submitting || config.isPaused || !selectedCampaign}
              className="min-h-[46px] w-full rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:brightness-110 disabled:opacity-50 text-slate-950 font-black text-xs uppercase tracking-widest cursor-pointer flex items-center justify-center gap-2"
            >
              <HeartHandshake size={16} />
              <span>
                {submitting
                  ? 'Recording...'
                  : donateMode === 'coins'
                    ? `Send ${coinAmount || 0} Noor Coins Sadaqah`
                    : `Submit $${pledgeUsd || 0} USD Pledge`}
              </span>
            </button>
          </form>

          {/* Official Contact & Recent Activity */}
          <div className="p-5 rounded-2xl bg-brand-sidebar/75 border border-white/10 space-y-3 text-xs">
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">
              Official Contact &amp; Verification
            </p>
            {config.contactEmail && (
              <p className="flex items-center gap-2 text-slate-300">
                <Mail size={14} className="text-brand-primary shrink-0" />
                <span>{config.contactEmail}</span>
              </p>
            )}
            {config.contactPhone && (
              <p className="flex items-center gap-2 text-slate-300">
                <Phone size={14} className="text-emerald-400 shrink-0" />
                <span>{config.contactPhone}</span>
              </p>
            )}
            {myDonations.length > 0 && (
              <div className="pt-3 border-t border-white/10 space-y-2">
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                  Recent Contributions ({myDonations.length})
                </p>
                {myDonations.slice(0, 4).map((d) => (
                  <div key={d.id} className="flex items-center justify-between text-[11px] gap-2">
                    <span className="text-slate-200 truncate">{d.campaignTitle}</span>
                    <span
                      className={`font-mono font-bold shrink-0 ${
                        d.status === 'verified'
                          ? 'text-emerald-400'
                          : d.status === 'rejected'
                            ? 'text-rose-400'
                            : 'text-amber-300'
                      }`}
                    >
                      {d.coinsAmount > 0 ? `${d.coinsAmount} Coins` : `$${d.amountUsd}`} · {d.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
