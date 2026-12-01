import React, { useEffect, useState } from 'react';
import { Crown, Clock, Sparkles, ArrowRight, CheckCircle2 } from 'lucide-react';
import { trialService, SubscriptionLifecycleMessage, TrialStatus } from '../services/trialService';

interface SubscriptionStatusCardProps {
  currentUser?: any;
  onPayPremium?: () => void;
  compact?: boolean;
}

export default function SubscriptionStatusCard({
  currentUser,
  onPayPremium,
  compact = false
}: SubscriptionStatusCardProps) {
  const [status, setStatus] = useState<TrialStatus>(() => trialService.getStatus(currentUser));
  const [lifecycle, setLifecycle] = useState<SubscriptionLifecycleMessage>(() =>
    trialService.getLifecycleMessage(currentUser)
  );

  useEffect(() => {
    const refresh = () => {
      setStatus(trialService.getStatus(currentUser));
      setLifecycle(trialService.getLifecycleMessage(currentUser));
    };
    refresh();
    const interval = setInterval(refresh, 30000);
    window.addEventListener('sanctuary_user_updated', refresh);
    window.addEventListener('sanctuary_premium_activated', refresh);
    window.addEventListener('sanctuary_gatepass_redeemed', refresh);
    return () => {
      clearInterval(interval);
      window.removeEventListener('sanctuary_user_updated', refresh);
      window.removeEventListener('sanctuary_premium_activated', refresh);
      window.removeEventListener('sanctuary_gatepass_redeemed', refresh);
    };
  }, [currentUser]);

  const toneStyles = {
    rose: {
      border: 'border-rose-500/35',
      surface: 'from-rose-950/50 via-brand-sidebar/90 to-black/70',
      text: 'text-rose-300',
      bar: 'from-rose-400 to-amber-400',
      iconBg: 'bg-rose-500/20 text-rose-300 border-rose-500/35'
    },
    orange: {
      border: 'border-orange-400/40',
      surface: 'from-orange-950/45 via-brand-sidebar/90 to-black/70',
      text: 'text-orange-300',
      bar: 'from-orange-400 to-amber-300',
      iconBg: 'bg-orange-500/20 text-orange-300 border-orange-500/35'
    },
    amber: {
      border: 'border-amber-400/35',
      surface: 'from-amber-950/40 via-brand-sidebar/90 to-black/70',
      text: 'text-amber-300',
      bar: 'from-amber-400 to-emerald-400',
      iconBg: 'bg-amber-500/20 text-amber-300 border-amber-500/35'
    },
    emerald: {
      border: 'border-emerald-500/30',
      surface: 'from-emerald-950/35 via-brand-sidebar/90 to-black/70',
      text: 'text-emerald-300',
      bar: 'from-emerald-400 to-teal-300',
      iconBg: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
    }
  }[lifecycle.tone];

  const handleAction = () => {
    if (onPayPremium) {
      onPayPremium();
    } else {
      window.dispatchEvent(new CustomEvent('app_navigate', { detail: { tab: 'premium' } }));
    }
  };

  return (
    <section
      aria-label="Subscription and Trial Status"
      className={`rounded-2xl bg-gradient-to-br ${toneStyles.surface} border ${toneStyles.border} ${compact ? 'p-4' : 'p-5'} shadow-xl space-y-3`}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0">
          <div className={`w-9 h-9 rounded-full border ${toneStyles.iconBg} flex items-center justify-center shrink-0 mt-0.5`}>
            {lifecycle.phase === 'lifetime' ? (
              <Crown size={17} />
            ) : lifecycle.phase === 'soon_done' || lifecycle.phase === 'expired' ? (
              <Clock size={17} />
            ) : lifecycle.phase === 'active' && status.isPremium ? (
              <CheckCircle2 size={17} />
            ) : (
              <Sparkles size={17} />
            )}
          </div>

          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
              <span className={`font-black uppercase tracking-wider ${toneStyles.text}`}>
                {lifecycle.badge}
              </span>
              <span className="text-slate-500" aria-hidden="true">/</span>
              <span className="text-slate-300 font-mono tabular-nums">
                {lifecycle.remainingLabel}
              </span>
              {lifecycle.phase !== 'lifetime' && (
                <>
                  <span className="text-slate-500" aria-hidden="true">·</span>
                  <span className="text-slate-400 font-mono tabular-nums">
                    {lifecycle.percentUsed}% used
                  </span>
                </>
              )}
            </div>

            <h3 className="text-sm sm:text-base font-black text-white leading-snug">
              {lifecycle.headline}
            </h3>

            <p className="text-xs text-slate-300 leading-relaxed">
              {lifecycle.message}
            </p>
          </div>
        </div>

        {lifecycle.phase !== 'lifetime' && (
          <button
            type="button"
            onClick={handleAction}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-gradient-to-r from-amber-400 to-orange-400 hover:brightness-110 text-brand-depth font-black text-xs uppercase tracking-wider active:scale-95 transition-all flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Crown size={14} />
            <span>{lifecycle.ctaLabel}</span>
            <ArrowRight size={14} />
          </button>
        )}
      </div>

      {lifecycle.phase !== 'lifetime' && (
        <div className="space-y-1.5">
          <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
            <div
              className={`h-full rounded-full bg-gradient-to-r ${toneStyles.bar} transition-all duration-500`}
              style={{ width: `${Math.max(4, Math.min(100, lifecycle.percentUsed))}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-[11px] text-slate-400 font-mono tabular-nums">
            <span>Start (0%)</span>
            <span className={status.isHalfUsed ? 'text-amber-300 font-bold' : ''}>
              Halfway (50%)
            </span>
            <span className={status.isExpiringSoon || status.isTrialExpired ? 'text-orange-300 font-bold' : ''}>
              Ending (100%)
            </span>
          </div>
        </div>
      )}
    </section>
  );
}
