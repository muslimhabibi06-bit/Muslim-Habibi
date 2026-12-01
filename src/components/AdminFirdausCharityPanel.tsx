import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  HeartHandshake,
  ShieldCheck,
  Lock,
  Unlock,
  PauseCircle,
  PlayCircle,
  Megaphone,
  Plus,
  Trash2,
  Edit3,
  CheckCircle2,
  XCircle,
  Send,
  ExternalLink,
  Save,
  Star,
} from 'lucide-react';
import {
  firdausCharityService,
  FirdausCharityConfig,
  FirdausCharityCampaign,
  FirdausCharityDonation,
  CampaignCategory,
  CampaignStatus,
  FIRDAUS_CATEGORY_META,
} from '../services/firdausCharityService';

interface AdminFirdausCharityPanelProps {
  currentUser?: any;
  showActionFeedback: (msg: string) => void;
  logActivity: (type: string, description: string, actor?: string, badge?: string) => void;
}

export default function AdminFirdausCharityPanel({
  currentUser,
  showActionFeedback,
  logActivity,
}: AdminFirdausCharityPanelProps) {
  const navigate = useNavigate();
  const [config, setConfig] = useState<FirdausCharityConfig>(() => firdausCharityService.getCachedConfig());
  const [campaigns, setCampaigns] = useState<FirdausCharityCampaign[]>(() =>
    firdausCharityService.getCachedCampaigns()
  );
  const [donations, setDonations] = useState<FirdausCharityDonation[]>([]);

  const [savingConfig, setSavingConfig] = useState(false);
  const [broadcastText, setBroadcastText] = useState('');
  const [pinBroadcast, setPinBroadcast] = useState(true);
  const [sendingBroadcast, setSendingBroadcast] = useState(false);

  // New / Edit Campaign Form State
  const [editingId, setEditingId] = useState<string | null>(null);
  const [campTitle, setCampTitle] = useState('');
  const [campCategory, setCampCategory] = useState<CampaignCategory>('water');
  const [campLocation, setCampLocation] = useState('Kampala, Uganda');
  const [campGoalUsd, setCampGoalUsd] = useState('5000');
  const [campRaisedUsd, setCampRaisedUsd] = useState('0');
  const [campSummary, setCampSummary] = useState('');
  const [campStatus, setCampStatus] = useState<CampaignStatus>('active');
  const [campFeatured, setCampFeatured] = useState(true);
  const [savingCampaign, setSavingCampaign] = useState(false);

  useEffect(() => {
    const unsubCfg = firdausCharityService.subscribeConfig(setConfig);
    const unsubCamp = firdausCharityService.subscribeCampaigns(setCampaigns);
    const unsubDon = firdausCharityService.subscribeDonations(currentUser?.uid, true, setDonations);
    return () => {
      unsubCfg();
      unsubCamp();
      unsubDon();
    };
  }, [currentUser?.uid]);

  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingConfig(true);
    try {
      await firdausCharityService.saveConfig(config, currentUser);
      showActionFeedback('Firdaus Charity Organisation settings saved & synced live.');
      logActivity(
        'charity',
        `Updated Firdaus Charity configuration (${config.groupTitle})`,
        currentUser?.displayName || 'Admin',
        'FIRDAUS CONFIG'
      );
    } catch (err: any) {
      showActionFeedback(err?.message || 'Saved locally; check Firestore admin permissions.');
    } finally {
      setSavingConfig(false);
    }
  };

  const handleQuickToggle = async (field: 'chatLocked' | 'isPaused' | 'isVerified') => {
    const nextValue = !config[field];
    const nextConfig = { ...config, [field]: nextValue };
    setConfig(nextConfig);
    try {
      await firdausCharityService.saveConfig({ [field]: nextValue }, currentUser);
      const label =
        field === 'chatLocked'
          ? nextValue
            ? 'Group chat locked (Admin Broadcast-Only)'
            : 'Group chat unlocked for all members'
          : field === 'isPaused'
            ? nextValue
              ? 'Donations paused'
              : 'Donations resumed'
            : nextValue
              ? 'Verified Partner badge enabled'
              : 'Verified badge hidden';
      showActionFeedback(label);
    } catch (err: any) {
      showActionFeedback(err?.message || 'Could not update setting in Firestore.');
    }
  };

  const handlePublishRoomUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!broadcastText.trim()) return;
    setSendingBroadcast(true);
    try {
      await firdausCharityService.postOfficialRoomUpdate({
        text: broadcastText.trim(),
        pinToTop: pinBroadcast,
        adminUser: currentUser,
      });
      setBroadcastText('');
      showActionFeedback('Official update published to Firdaus Charity Group chat.');
      logActivity('charity', 'Published official Firdaus Charity room announcement', currentUser?.displayName || 'Admin', 'FIRDAUS POST');
    } catch (err: any) {
      showActionFeedback(err?.message || 'Failed to publish to group chat.');
    } finally {
      setSendingBroadcast(false);
    }
  };

  const resetCampaignForm = () => {
    setEditingId(null);
    setCampTitle('');
    setCampCategory('water');
    setCampLocation('Kampala, Uganda');
    setCampGoalUsd('5000');
    setCampRaisedUsd('0');
    setCampSummary('');
    setCampStatus('active');
    setCampFeatured(true);
  };

  const handleStartEditCampaign = (c: FirdausCharityCampaign) => {
    setEditingId(c.id);
    setCampTitle(c.title);
    setCampCategory(c.category);
    setCampLocation(c.location);
    setCampGoalUsd(String(c.goalUsd));
    setCampRaisedUsd(String(c.raisedUsd));
    setCampSummary(c.summary);
    setCampStatus(c.status);
    setCampFeatured(Boolean(c.featured));
  };

  const handleSaveCampaign = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!campTitle.trim() || !campSummary.trim()) return;
    setSavingCampaign(true);
    try {
      const existing = editingId ? campaigns.find((c) => c.id === editingId) : undefined;
      await firdausCharityService.upsertCampaign(
        {
          id: editingId || undefined,
          title: campTitle.trim(),
          category: campCategory,
          location: campLocation.trim() || 'Global',
          goalUsd: Number(campGoalUsd) || 5000,
          raisedUsd: Number(campRaisedUsd) || 0,
          coinsContributed: existing?.coinsContributed || 0,
          donorsCount: existing?.donorsCount || 0,
          summary: campSummary.trim(),
          status: campStatus,
          featured: campFeatured,
        },
        currentUser
      );
      showActionFeedback(editingId ? `Campaign "${campTitle}" updated.` : `Campaign "${campTitle}" created.`);
      logActivity(
        'charity',
        `${editingId ? 'Updated' : 'Created'} Firdaus Campaign: ${campTitle}`,
        currentUser?.displayName || 'Admin',
        'CAMPAIGN'
      );
      resetCampaignForm();
    } catch (err: any) {
      showActionFeedback(err?.message || 'Failed to save campaign.');
    } finally {
      setSavingCampaign(false);
    }
  };

  const handleVerifyDonation = async (d: FirdausCharityDonation, status: 'verified' | 'rejected') => {
    try {
      await firdausCharityService.verifyDonation(d, status, currentUser);
      showActionFeedback(
        status === 'verified'
          ? `Verified donation from ${d.donorName} ($${d.amountUsd}). Campaign progress updated.`
          : `Marked donation from ${d.donorName} as rejected.`
      );
    } catch (err: any) {
      showActionFeedback(err?.message || 'Could not update donation status.');
    }
  };

  const pendingDonations = donations.filter((d) => d.status === 'pending');

  return (
    <div className="space-y-8">
      {/* Header Strip */}
      <div className="pb-6 border-b border-white/10 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-emerald-400">
            <HeartHandshake size={14} />
            <span>Humanitarian Partner Command</span>
            <span className="text-white/25">·</span>
            <span className="text-amber-300 tabular-nums">{campaigns.length} Campaigns</span>
            <span className="text-white/25">·</span>
            <span className="text-rose-300 tabular-nums">{pendingDonations.length} Pending Pledges</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-white">
            Firdaus Charity Group Control
          </h2>
          <p className="text-xs text-slate-400 max-w-2xl">
            Control Firdaus Charity Organisation campaigns, announcements, group chat lock mode, and verify pilgrim donations in real time.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => void handleQuickToggle('chatLocked')}
            className={`min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-black uppercase tracking-wider flex items-center gap-1.5 border cursor-pointer ${
              config.chatLocked
                ? 'bg-amber-500/20 border-amber-500/40 text-amber-300'
                : 'bg-white/5 border-white/15 text-slate-200 hover:bg-white/10'
            }`}
          >
            {config.chatLocked ? <Lock size={14} /> : <Unlock size={14} />}
            <span>{config.chatLocked ? 'Chat: Broadcast Only' : 'Chat: Open to Members'}</span>
          </button>

          <button
            type="button"
            onClick={() => void handleQuickToggle('isPaused')}
            className={`min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-black uppercase tracking-wider flex items-center gap-1.5 border cursor-pointer ${
              config.isPaused
                ? 'bg-rose-500/20 border-rose-500/40 text-rose-300'
                : 'bg-emerald-500/15 border-emerald-500/35 text-emerald-300'
            }`}
          >
            {config.isPaused ? <PauseCircle size={14} /> : <PlayCircle size={14} />}
            <span>{config.isPaused ? 'Donations Paused' : 'Donations Active'}</span>
          </button>

          <button
            type="button"
            onClick={() => navigate('/firdaus-charity')}
            className="min-h-[40px] px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <span>View Public Hub</span>
            <ExternalLink size={13} />
          </button>
        </div>
      </div>

      {/* Section 1: Group Settings & Official Chat Post */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form
          onSubmit={handleSaveConfig}
          className="lg:col-span-7 p-6 rounded-3xl bg-white/[0.03] border border-white/10 space-y-4"
        >
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <h3 className="text-sm font-black uppercase tracking-wider text-white">
              Group Profile &amp; Financial Counters
            </h3>
            <button
              type="button"
              onClick={() => void handleQuickToggle('isVerified')}
              className={`text-[11px] font-bold flex items-center gap-1 cursor-pointer ${
                config.isVerified ? 'text-emerald-400' : 'text-slate-400'
              }`}
            >
              <ShieldCheck size={14} />
              <span>{config.isVerified ? 'Verified Partner Active' : 'Mark Unverified'}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-[10px] font-bold uppercase text-slate-400">Organisation / Group Title</label>
              <input
                type="text"
                value={config.groupTitle}
                onChange={(e) => setConfig({ ...config, groupTitle: e.target.value })}
                className="w-full min-h-[40px] bg-black/40 border border-white/15 rounded-xl px-3 text-xs text-white outline-none focus:border-emerald-400"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold uppercase text-slate-400">Tagline</label>
              <input
                type="text"
                value={config.tagline}
                onChange={(e) => setConfig({ ...config, tagline: e.target.value })}
                className="w-full min-h-[40px] bg-black/40 border border-white/15 rounded-xl px-3 text-xs text-white outline-none focus:border-emerald-400"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-bold uppercase text-slate-400">Pinned Hub Announcement Banner</label>
            <input
              type="text"
              value={config.bannerAnnouncement}
              onChange={(e) => setConfig({ ...config, bannerAnnouncement: e.target.value })}
              className="w-full min-h-[40px] bg-black/40 border border-white/15 rounded-xl px-3 text-xs text-white outline-none focus:border-emerald-400"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-bold uppercase text-slate-400">Mission &amp; Group Description</label>
            <textarea
              rows={2}
              value={config.description}
              onChange={(e) => setConfig({ ...config, description: e.target.value })}
              className="w-full bg-black/40 border border-white/15 rounded-xl p-3 text-xs text-white outline-none focus:border-emerald-400"
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="space-y-1">
              <label className="text-[10px] font-bold uppercase text-slate-400">Total Raised ($)</label>
              <input
                type="number"
                value={config.totalRaisedUsd}
                onChange={(e) => setConfig({ ...config, totalRaisedUsd: Number(e.target.value) || 0 })}
                className="w-full min-h-[40px] bg-black/40 border border-white/15 rounded-xl px-3 text-xs text-emerald-400 font-mono outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold uppercase text-slate-400">Target Goal ($)</label>
              <input
                type="number"
                value={config.totalGoalUsd}
                onChange={(e) => setConfig({ ...config, totalGoalUsd: Number(e.target.value) || 1000 })}
                className="w-full min-h-[40px] bg-black/40 border border-white/15 rounded-xl px-3 text-xs text-white font-mono outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold uppercase text-slate-400">Beneficiaries</label>
              <input
                type="number"
                value={config.beneficiariesCount}
                onChange={(e) => setConfig({ ...config, beneficiariesCount: Number(e.target.value) || 0 })}
                className="w-full min-h-[40px] bg-black/40 border border-white/15 rounded-xl px-3 text-xs text-white font-mono outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-[10px] font-bold uppercase text-slate-400">Contact Email</label>
              <input
                type="text"
                value={config.contactEmail}
                onChange={(e) => setConfig({ ...config, contactEmail: e.target.value })}
                className="w-full min-h-[40px] bg-black/40 border border-white/15 rounded-xl px-3 text-xs text-white outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold uppercase text-slate-400">Contact Phone / Mobile Money</label>
              <input
                type="text"
                value={config.contactPhone}
                onChange={(e) => setConfig({ ...config, contactPhone: e.target.value })}
                className="w-full min-h-[40px] bg-black/40 border border-white/15 rounded-xl px-3 text-xs text-white outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={savingConfig}
            className="min-h-[44px] px-5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs uppercase tracking-wider flex items-center gap-2 cursor-pointer"
          >
            <Save size={15} />
            <span>{savingConfig ? 'Saving...' : 'Save Firdaus Settings & Sync Room'}</span>
          </button>
        </form>

        {/* Official Chat Announcement Composer */}
        <form
          onSubmit={handlePublishRoomUpdate}
          className="lg:col-span-5 p-6 rounded-3xl bg-white/[0.03] border border-white/10 space-y-4 flex flex-col justify-between"
        >
          <div className="space-y-4">
            <div className="flex items-center gap-2 border-b border-white/10 pb-3">
              <Megaphone size={16} className="text-amber-400" />
              <h3 className="text-sm font-black uppercase tracking-wider text-white">
                Post to Firdaus Group Chat
              </h3>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Send an official update directly inside the <strong className="text-white">Firdaus Charity Organisation</strong> room in Habibi Chat and optionally pin it to the top banner.
            </p>
            <textarea
              rows={5}
              value={broadcastText}
              onChange={(e) => setBroadcastText(e.target.value)}
              placeholder="Write verified field report, borehole progress, or Ramadan appeal..."
              className="w-full bg-black/40 border border-white/15 rounded-xl p-3 text-xs text-white outline-none focus:border-amber-400"
            />
            <label className="flex items-center gap-2 text-xs text-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={pinBroadcast}
                onChange={(e) => setPinBroadcast(e.target.checked)}
                className="rounded"
              />
              <span>Pin announcement in chat &amp; update Hub banner</span>
            </label>
          </div>

          <button
            type="submit"
            disabled={sendingBroadcast || !broadcastText.trim()}
            className="min-h-[44px] w-full rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer"
          >
            <Send size={15} />
            <span>{sendingBroadcast ? 'Publishing...' : 'Broadcast Official Update'}</span>
          </button>
        </form>
      </div>

      {/* Section 2: Humanitarian Campaigns Manager */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form
          onSubmit={handleSaveCampaign}
          className="lg:col-span-5 p-6 rounded-3xl bg-white/[0.03] border border-white/10 space-y-4"
        >
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <h3 className="text-sm font-black uppercase tracking-wider text-white flex items-center gap-2">
              <Plus size={15} className="text-emerald-400" />
              <span>{editingId ? 'Edit Campaign' : 'Create Firdaus Campaign'}</span>
            </h3>
            {editingId && (
              <button
                type="button"
                onClick={resetCampaignForm}
                className="text-[11px] font-bold text-slate-400 hover:text-white cursor-pointer"
              >
                Cancel Edit
              </button>
            )}
          </div>

          <input
            type="text"
            required
            value={campTitle}
            onChange={(e) => setCampTitle(e.target.value)}
            placeholder="Campaign title (e.g. Borehole #14 in Jinja)..."
            className="w-full min-h-[42px] bg-black/40 border border-white/15 rounded-xl px-3 text-xs text-white outline-none focus:border-emerald-400"
          />

          <div className="grid grid-cols-2 gap-3">
            <select
              value={campCategory}
              onChange={(e) => setCampCategory(e.target.value as CampaignCategory)}
              className="min-h-[42px] bg-slate-950 border border-white/15 rounded-xl px-3 text-xs text-white outline-none"
            >
              {Object.entries(FIRDAUS_CATEGORY_META).map(([k, v]) => (
                <option key={k} value={k}>
                  {v.label}
                </option>
              ))}
            </select>
            <select
              value={campStatus}
              onChange={(e) => setCampStatus(e.target.value as CampaignStatus)}
              className="min-h-[42px] bg-slate-950 border border-white/15 rounded-xl px-3 text-xs text-white outline-none"
            >
              <option value="active">Active</option>
              <option value="completed">Completed</option>
              <option value="paused">Paused</option>
            </select>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <input
              type="text"
              value={campLocation}
              onChange={(e) => setCampLocation(e.target.value)}
              placeholder="Location"
              className="col-span-1 min-h-[42px] bg-black/40 border border-white/15 rounded-xl px-3 text-xs text-white outline-none"
            />
            <input
              type="number"
              min={10}
              value={campGoalUsd}
              onChange={(e) => setCampGoalUsd(e.target.value)}
              placeholder="Goal USD"
              className="min-h-[42px] bg-black/40 border border-white/15 rounded-xl px-3 text-xs text-white font-mono outline-none"
            />
            <input
              type="number"
              min={0}
              value={campRaisedUsd}
              onChange={(e) => setCampRaisedUsd(e.target.value)}
              placeholder="Raised USD"
              className="min-h-[42px] bg-black/40 border border-white/15 rounded-xl px-3 text-xs text-emerald-400 font-mono outline-none"
            />
          </div>

          <textarea
            rows={3}
            required
            value={campSummary}
            onChange={(e) => setCampSummary(e.target.value)}
            placeholder="Campaign impact details & distribution plan..."
            className="w-full bg-black/40 border border-white/15 rounded-xl p-3 text-xs text-white outline-none focus:border-emerald-400"
          />

          <label className="flex items-center gap-2 text-xs text-slate-200 cursor-pointer">
            <input
              type="checkbox"
              checked={campFeatured}
              onChange={(e) => setCampFeatured(e.target.checked)}
            />
            <span>Feature campaign at the top of Firdaus Charity Hub</span>
          </label>

          <button
            type="submit"
            disabled={savingCampaign}
            className="min-h-[44px] w-full rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs uppercase tracking-wider cursor-pointer"
          >
            {savingCampaign ? 'Saving...' : editingId ? 'Save Campaign Update' : 'Publish Campaign'}
          </button>
        </form>

        {/* Active Campaigns List */}
        <div className="lg:col-span-7 space-y-3">
          <h3 className="text-sm font-black uppercase tracking-wider text-white">
            Live Campaigns ({campaigns.length})
          </h3>
          <div className="space-y-3">
            {campaigns.map((camp) => {
              const pct = Math.min(100, Math.round(((camp.raisedUsd || 0) / Math.max(1, camp.goalUsd)) * 100));
              return (
                <div
                  key={camp.id}
                  className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1 min-w-0 flex-1">
                    <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-wider">
                      <span className="text-emerald-400">{FIRDAUS_CATEGORY_META[camp.category]?.label || camp.category}</span>
                      <span className="text-white/25">·</span>
                      <span className={camp.status === 'active' ? 'text-emerald-300' : 'text-amber-300'}>
                        {camp.status}
                      </span>
                      {camp.featured && (
                        <>
                          <span className="text-white/25">·</span>
                          <span className="text-amber-400 flex items-center gap-1">
                            <Star size={11} /> Featured
                          </span>
                        </>
                      )}
                    </div>
                    <p className="text-sm font-black text-white truncate">{camp.title}</p>
                    <p className="text-xs text-slate-400 font-mono tabular-nums">
                      ${(camp.raisedUsd || 0).toLocaleString()} / ${camp.goalUsd.toLocaleString()} ({pct}%) ·{' '}
                      {(camp.coinsContributed || 0).toLocaleString()} Coins
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleStartEditCampaign(camp)}
                      className="min-h-[38px] px-3 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <Edit3 size={13} />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => void firdausCharityService.deleteCampaign(camp.id, currentUser)}
                      className="min-h-[38px] px-3 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 text-rose-300 text-xs font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 size={13} />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Section 3: Donations & Pledges Verification Ledger */}
      <div className="space-y-3 pt-2 border-t border-white/10">
        <h3 className="text-sm font-black uppercase tracking-wider text-white">
          Donations &amp; Pledges Verification Queue ({donations.length})
        </h3>
        {donations.length === 0 ? (
          <p className="text-xs text-slate-400 py-6 border-y border-white/10">
            No pledges or Noor Coin donations recorded yet. Supporters can contribute from the Firdaus Charity Hub or Coin Shop.
          </p>
        ) : (
          <div className="overflow-x-auto border-y border-white/10">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-white/10 bg-white/5 text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                  <th className="py-3 px-4">Supporter</th>
                  <th className="py-3 px-4">Campaign</th>
                  <th className="py-3 px-4">Method</th>
                  <th className="py-3 px-4">Amount</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Admin Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {donations.map((d) => (
                  <tr key={d.id} className="hover:bg-white/[0.02]">
                    <td className="py-3 px-4 font-bold text-white">{d.donorName}</td>
                    <td className="py-3 px-4 text-slate-300 max-w-[220px] truncate">{d.campaignTitle}</td>
                    <td className="py-3 px-4 text-slate-400 font-mono text-[11px]">{d.paymentMethod}</td>
                    <td className="py-3 px-4 font-mono font-bold text-amber-300 tabular-nums">
                      {d.coinsAmount > 0 ? `${d.coinsAmount} Coins ($${d.amountUsd})` : `$${d.amountUsd} USD`}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`text-[10px] font-black uppercase ${
                          d.status === 'verified'
                            ? 'text-emerald-400'
                            : d.status === 'rejected'
                              ? 'text-rose-400'
                              : 'text-amber-300'
                        }`}
                      >
                        {d.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        {d.status !== 'verified' && (
                          <button
                            type="button"
                            onClick={() => void handleVerifyDonation(d, 'verified')}
                            className="px-2.5 py-1.5 rounded-lg bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-[10px] font-black uppercase cursor-pointer inline-flex items-center gap-1"
                          >
                            <CheckCircle2 size={12} /> Verify
                          </button>
                        )}
                        {d.status !== 'rejected' && (
                          <button
                            type="button"
                            onClick={() => void handleVerifyDonation(d, 'rejected')}
                            className="px-2.5 py-1.5 rounded-lg bg-rose-500/15 border border-rose-500/30 text-rose-300 text-[10px] font-black uppercase cursor-pointer inline-flex items-center gap-1"
                          >
                            <XCircle size={12} /> Reject
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
