import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { AppNotification } from '../services/notificationService.ts';
import { Bell, X, MessageSquare, Sparkles, ArrowRight, Clock, ShoppingBag, Play, Compass, Crown } from 'lucide-react';

export default function HeadsUpNotification() {
  const [activeNotification, setActiveNotification] = useState<AppNotification | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | null = null;
    const handleNotification = (e: any) => {
      const notification = e.detail as AppNotification;
      if (!notification || !notification.title) return;

      setActiveNotification(notification);
      if (timer) clearTimeout(timer);

      const durationMs = notification.actionUrl === '/premium' ? 7500 : 5500;
      timer = setTimeout(() => {
        setActiveNotification(prev => prev?.id === notification.id ? null : prev);
      }, durationMs);
    };

    window.addEventListener('notification_received', handleNotification);
    return () => {
      if (timer) clearTimeout(timer);
      window.removeEventListener('notification_received', handleNotification);
    };
  }, []);

  const isPremiumNotif =
    activeNotification?.actionUrl === '/premium' ||
    (activeNotification?.type === 'system' &&
      /premium|subscription|trial|soon getting done|half/i.test(
        `${activeNotification?.title || ''} ${activeNotification?.body || ''}`
      ));

  const getIcon = (type?: string) => {
    if (isPremiumNotif) return <Crown size={16} className="text-brand-primary" />;
    switch (type) {
      case 'feed': return <Compass size={16} className="text-purple-400" />;
      case 'market': return <ShoppingBag size={16} className="text-emerald-400" />;
      case 'khatam':
      case 'video': return <Play size={16} className="text-red-400" />;
      case 'community': return <MessageSquare size={16} className="text-blue-400" />;
      case 'prayer':
      case 'prayers': return <Clock size={16} className="text-amber-400" />;
      case 'system': return <Sparkles size={16} className="text-brand-primary" />;
      default: return <Bell size={16} className="text-brand-primary" />;
    }
  };

  const getAppLabel = (type?: string) => {
    if (isPremiumNotif) return 'Subscription & VIP';
    switch (type) {
      case 'feed': return 'NoorTalk Feed';
      case 'market': return 'Suq Al-Mubaraki';
      case 'khatam':
      case 'video': return 'Khatam Journey';
      case 'community': return 'Ummah Hub';
      case 'prayer':
      case 'prayers': return 'Prayer Reminder';
      case 'system': return 'Sanctuary OS';
      default: return 'Sanctuary Signal';
    }
  };

  const handleAction = () => {
    if (activeNotification?.actionUrl) {
      const url = activeNotification.actionUrl.startsWith('#')
        ? `/${activeNotification.actionUrl.substring(1)}`
        : activeNotification.actionUrl;
      navigate(url);
    }
    setActiveNotification(null);
  };

  return (
    <AnimatePresence>
      {activeNotification && (
        <div className="fixed top-3 md:top-4 left-0 right-0 z-[999999] flex justify-center px-3 md:px-4 pointer-events-none">
          <motion.div
            initial={{ y: -80, opacity: 0, scale: 0.94 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: -80, opacity: 0, scale: 0.94 }}
            transition={{ type: "spring", stiffness: 450, damping: 30 }}
            className="w-full max-w-md pointer-events-auto bg-brand-sidebar/95 backdrop-blur-2xl border border-brand-primary/40 rounded-2xl sm:rounded-3xl p-3.5 sm:p-4 shadow-[0_20px_50px_rgba(0,0,0,0.85)] relative overflow-hidden"
          >
            {/* Top subtle highlight shimmer */}
            <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-brand-primary to-transparent" />

            <div className="flex items-start gap-3">
              {/* Icon */}
              <div className="w-10 h-10 md:w-11 md:h-11 rounded-2xl bg-brand-primary/15 border border-brand-primary/30 flex items-center justify-center shrink-0 shadow-md shadow-brand-primary/10">
                {getIcon(activeNotification.type)}
              </div>

              {/* Text Body */}
              <div className="flex-1 min-w-0 pr-1 cursor-pointer" onClick={handleAction}>
                <div className="flex items-center justify-between gap-2 mb-0.5">
                  <span className="text-[9px] font-black uppercase tracking-[0.18em] text-brand-primary">
                    {getAppLabel(activeNotification.type)}
                  </span>
                  <span className="text-[9px] font-mono text-slate-400 uppercase">Now</span>
                </div>
                <h4 className="text-xs sm:text-sm font-black text-white leading-tight truncate">
                  {activeNotification.title}
                </h4>
                <p className="text-[11px] sm:text-xs text-slate-200 font-medium line-clamp-2 leading-relaxed mt-0.5">
                  {activeNotification.body}
                </p>
              </div>

              {/* Close Button */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveNotification(null);
                }}
                className="min-w-[34px] min-h-[34px] p-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition-colors border border-white/10 shrink-0 cursor-pointer flex items-center justify-center"
                title="Dismiss"
              >
                <X size={14} />
              </button>
            </div>

            {/* Quick action bar if actionUrl is present */}
            {activeNotification.actionUrl && (
              <div className="mt-2.5 pt-2.5 border-t border-white/10 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setActiveNotification(null)}
                  className="min-h-[36px] px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-300 hover:text-white rounded-xl bg-white/5 hover:bg-white/10 transition-colors cursor-pointer"
                >
                  Dismiss
                </button>
                <button
                  type="button"
                  onClick={handleAction}
                  className="min-h-[36px] px-4 py-1.5 text-[10px] font-black uppercase tracking-wider text-brand-depth bg-brand-primary hover:brightness-110 rounded-xl flex items-center gap-1.5 transition-all shadow-md shadow-brand-primary/25 cursor-pointer"
                >
                  <span>{isPremiumNotif ? 'Pay Premium' : 'Open'}</span>
                  <ArrowRight size={12} />
                </button>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
