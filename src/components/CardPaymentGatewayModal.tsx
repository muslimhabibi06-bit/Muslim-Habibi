import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  ShieldCheck,
  Lock,
  X,
  Crown,
  ArrowRight,
  Copy,
  Check,
  ExternalLink,
  Zap,
  Globe,
} from 'lucide-react';
import { getPaymentLinkByPlan, redirectToPayTrust } from '../config/paymentLinks';

interface CardPaymentGatewayModalProps {
  plan: 'standard' | 'vip' | 'monthly' | 'vip_monthly' | 'annual';
  onSuccess?: (txnRef: string) => void;
  onClose: () => void;
  currentUser?: any;
}

export default function CardPaymentGatewayModal({
  plan,
  onClose,
  currentUser,
}: CardPaymentGatewayModalProps) {
  const [paymentStep, setPaymentStep] = useState<'checkout' | 'processing'>('checkout');
  const [copiedPaytrustLink, setCopiedPaytrustLink] = useState<boolean>(false);

  const paytrustConfig = getPaymentLinkByPlan(plan);

  // Direct redirect to official PayTrust portal; app auto-activates upon confirmation redirect
  const handleProceedToPayTrust = () => {
    setPaymentStep('processing');
    setTimeout(() => {
      void redirectToPayTrust(paytrustConfig.id, currentUser);
    }, 350);
  };

  const copyPaytrustUrl = () => {
    navigator.clipboard.writeText(paytrustConfig.url);
    setCopiedPaytrustLink(true);
    setTimeout(() => setCopiedPaytrustLink(false), 2500);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/85 backdrop-blur-md overflow-y-auto animate-fade-in">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        className="w-full max-w-lg bg-[#0F172A] border border-amber-400/30 rounded-2xl shadow-2xl overflow-hidden relative"
      >
        {/* Header */}
        <div className="p-6 bg-white/5 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-400 text-brand-depth flex items-center justify-center font-black shadow-lg shadow-amber-400/20">
              <Zap size={20} />
            </div>
            <div>
              <h3 className="text-base font-black text-white">Official PayTrust Gateway</h3>
              <p className="text-[10px] text-slate-400 uppercase font-mono tracking-wider">
                256-Bit SSL Encrypted Checkout
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Plan Summary Badge */}
          <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-500/10 via-brand-surface to-white/5 border border-amber-500/20 flex items-center justify-between">
            <div className="space-y-0.5">
              <div className="flex items-center gap-2">
                <Crown size={14} className="text-amber-400" />
                <span className="text-xs font-black text-white uppercase tracking-wider">{paytrustConfig.title}</span>
              </div>
              <p className="text-[10px] text-amber-400/80 font-mono">
                +{paytrustConfig.hasanatBonus.toLocaleString()} Hasanat • {paytrustConfig.daysGranted} Days Access
              </p>
            </div>
            <div className="text-right">
              <div className="text-xl font-black text-white font-mono">{paytrustConfig.price}</div>
              <div className="text-[9px] text-slate-400 uppercase font-mono tracking-widest">{paytrustConfig.period}</div>
            </div>
          </div>

          {paymentStep === 'checkout' && (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-gradient-to-br from-amber-500/15 via-black/60 to-white/5 border border-amber-500/40 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-lg bg-amber-400/20 border border-amber-400/40 text-amber-400 flex items-center justify-center">
                      <Globe size={15} />
                    </div>
                    <div>
                      <h4 className="text-xs font-black text-white">Direct PayTrust Checkout</h4>
                      <p className="text-[10px] text-slate-400 font-mono">Instant Automatic Redirect Sync</p>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 text-[9px] font-black uppercase">
                    Verified Link
                  </span>
                </div>

                <p className="text-[11px] text-slate-300 leading-relaxed">
                  Proceed to PayTrust to complete your <strong className="text-amber-400">{paytrustConfig.price} USD</strong> payment. Your{' '}
                  <strong className="text-white">{paytrustConfig.title}</strong> will connect and unlock automatically as soon as payment is confirmed via redirect.
                </p>

                {/* Direct Link Preview */}
                <div className="p-3 rounded-xl bg-black/70 border border-white/10 flex items-center justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <span className="text-[9px] text-slate-500 block uppercase font-mono">Destination Payment URL</span>
                    <span className="text-xs text-amber-400 font-mono truncate block">
                      {paytrustConfig.url}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={copyPaytrustUrl}
                    className="shrink-0 p-2 rounded-lg bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white transition-all flex items-center gap-1 text-[10px] font-mono cursor-pointer"
                  >
                    {copiedPaytrustLink ? <Check size={13} className="text-emerald-400" /> : <Copy size={13} />}
                    <span>{copiedPaytrustLink ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleProceedToPayTrust}
                  className="w-full py-4 rounded-2xl bg-gradient-to-r from-amber-400 via-amber-300 to-orange-500 hover:brightness-110 text-brand-depth font-black text-xs uppercase tracking-widest shadow-xl shadow-amber-400/25 transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-95"
                >
                  <ExternalLink size={16} />
                  <span>Proceed to PayTrust ({paytrustConfig.price} USD)</span>
                  <ArrowRight size={16} />
                </button>
              </div>
            </div>
          )}

          {paymentStep === 'processing' && (
            <div className="py-12 flex flex-col items-center justify-center text-center space-y-4 animate-fade-in">
              <div className="relative">
                <div className="w-16 h-16 rounded-full border-4 border-amber-400/20 border-t-amber-400 animate-spin flex items-center justify-center" />
                <Lock size={20} className="absolute inset-0 m-auto text-amber-400" />
              </div>
              <div className="space-y-1">
                <h4 className="text-sm font-bold text-white">Redirecting to PayTrust Portal...</h4>
                <p className="text-[11px] text-slate-400">
                  Opening verified 256-bit encrypted checkout for {paytrustConfig.price} USD. Your plan will auto-activate when confirmed.
                </p>
              </div>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => { void redirectToPayTrust(paytrustConfig.id, currentUser); }}
                  className="text-xs text-amber-400 hover:underline font-mono cursor-pointer"
                >
                  If not redirected automatically, click here &rarr;
                </button>
              </div>
            </div>
          )}

          {/* Security Guarantee Footer */}
          <div className="pt-2 border-t border-white/10 flex items-center justify-between text-[10px] text-slate-500 font-mono">
            <span className="flex items-center gap-1 text-slate-400">
              <ShieldCheck size={12} className="text-emerald-400" /> PayTrust Secured
            </span>
            <span>Auto-Activates on Confirmation</span>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
