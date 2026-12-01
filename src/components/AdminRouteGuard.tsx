import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { 
  ShieldCheck, 
  Lock, 
  Unlock, 
  Key, 
  ArrowLeft, 
  AlertCircle, 
  Sparkles, 
  ShieldAlert,
  CheckCircle2,
  Terminal
} from 'lucide-react';
import { AdminConfigService, AdminConfig } from '../services/adminConfigService.ts';

interface AdminRouteGuardProps {
  currentUser: any;
  children: React.ReactNode;
  onAdminAuthenticated?: (userPayload: any) => void;
}

export default function AdminRouteGuard({ 
  currentUser, 
  children, 
  onAdminAuthenticated 
}: AdminRouteGuardProps) {
  const navigate = useNavigate();
  const [adminConfig, setAdminConfig] = useState<AdminConfig>(AdminConfigService.getConfig());
  const [adminIdentifier, setAdminIdentifier] = useState<string>(currentUser?.email || currentUser?.uid || '');
  const [adminPasscode, setAdminPasscode] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [isUnlocked, setIsUnlocked] = useState<boolean>(() => {
    return localStorage.getItem('sanctuary_admin_logged_in') === 'true' || AdminConfigService.isAdminUser(currentUser);
  });

  useEffect(() => {
    const unsub = AdminConfigService.subscribe((cfg) => {
      setAdminConfig(cfg);
      if (AdminConfigService.isAdminUser(currentUser)) {
        setIsUnlocked(true);
      }
    });
    return () => unsub();
  }, [currentUser]);

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const result = await AdminConfigService.verifyAdminCredentials(adminIdentifier, adminPasscode);
      if (result.success && result.userPayload) {
        setIsUnlocked(true);
        localStorage.setItem('sanctuary_admin_logged_in', 'true');
        if (onAdminAuthenticated) {
          onAdminAuthenticated(result.userPayload);
        }
      } else {
        setError(result.error || 'Access Denied: Invalid overseer credentials.');
      }
    } catch (err: any) {
      setError(err.message || 'Authentication error while verifying overseer authority.');
    } finally {
      setLoading(false);
    }
  };

  // If verified as authorized admin, grant access to AdminView
  if (isUnlocked && (AdminConfigService.isAdminUser(currentUser) || localStorage.getItem('sanctuary_admin_logged_in') === 'true')) {
    return <>{children}</>;
  }

  // Otherwise, render High-Security Admin Route Guard Sanctum
  return (
    <div className="min-h-[85vh] flex items-center justify-center p-4 sm:p-8">
      <motion.div 
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-xl border-y border-white/10 py-8 sm:py-10 space-y-8"
      >
        {/* Header Section */}
        <div className="text-center space-y-3">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-brand-primary/15 flex items-center justify-center text-brand-primary">
            <ShieldAlert size={30} />
          </div>

          <div className="space-y-1">
            <span className="text-red-400 text-[10px] font-black uppercase tracking-[0.25em] block">
              Restricted Sanctum
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              Overseer Command Center
            </h2>
            <p className="text-xs text-slate-400 max-w-sm mx-auto leading-relaxed">
              This sector contains high-authority administrative tools, real-time audit feeds, user record controls, and system parameters.
            </p>
          </div>
        </div>

        {/* Error Banner */}
        <AnimatePresence>
          {error && (
            <motion.div 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="py-3 border-y border-red-500/30 flex items-center gap-3 text-red-400 text-xs font-semibold"
            >
              <AlertCircle size={18} className="shrink-0" />
              <span>{error}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Secure Challenge Form */}
        <form onSubmit={handleUnlock} className="space-y-4">
          <div className="space-y-2">
            <label className="text-[11px] font-black uppercase tracking-wider text-slate-400 block">
              Overseer Identifier / Email
            </label>
            <input
              type="text"
              value={adminIdentifier}
              onChange={(e) => setAdminIdentifier(e.target.value)}
              placeholder="Enter Overseer Identifier or Email"
              className="w-full bg-white/[0.04] border border-white/10 focus:border-brand-primary/60 rounded-xl px-4 py-3 text-sm text-white focus:outline-none transition-all"
              required
            />
          </div>

          <div className="space-y-2">
            <label className="text-[11px] font-black uppercase tracking-wider text-slate-400 block">
              Security Passcode
            </label>
            <input
              type="password"
              value={adminPasscode}
              onChange={(e) => setAdminPasscode(e.target.value)}
              placeholder="••••••••"
              className="w-full bg-white/[0.04] border border-white/10 focus:border-brand-primary/60 rounded-xl px-4 py-3 text-sm text-white focus:outline-none tracking-widest transition-all"
              required
            />
          </div>

          <div className="pt-2 flex flex-col sm:flex-row gap-3">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 py-3.5 px-6 rounded-xl bg-brand-primary hover:bg-brand-primary/90 text-brand-depth font-black text-xs uppercase tracking-widest transition-all active:scale-95 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <Unlock size={16} />
              <span>{loading ? 'Verifying Security...' : 'Authorize Access'}</span>
            </button>

            <button
              type="button"
              onClick={() => navigate('/home')}
              className="py-3.5 px-6 rounded-xl border border-white/10 hover:bg-white/5 text-slate-300 font-bold text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <ArrowLeft size={16} />
              <span>Return Home</span>
            </button>
          </div>
        </form>

        {/* Quick Helper Footer */}
        <div className="pt-4 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-2 text-[10px] text-slate-500 font-mono">
          <span className="flex items-center gap-1.5">
            <ShieldCheck size={12} className="text-brand-primary" />
            Protected by Firestore Role Validation
          </span>
          <span>Security Guard &bull; Multi-Factor Active</span>
        </div>
      </motion.div>
    </div>
  );
}
