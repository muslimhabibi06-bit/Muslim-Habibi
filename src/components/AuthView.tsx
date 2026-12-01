import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Mail, 
  ArrowRight, 
  AlertCircle, 
  UserCheck, 
  User, 
  RefreshCw, 
  Moon, 
  HelpCircle, 
  Compass, 
  CheckCircle2, 
  Zap, 
  Globe, 
  Key, 
  ShieldCheck, 
  Lock, 
  Unlock,
  Eye,
  EyeOff,
  Send
} from 'lucide-react';
import {
  signInAnon,
  sendPasswordReset
} from '../lib/sanctuaryAuth.ts';
import { restDbClient } from '../lib/restDbClient.ts';
import { db, doc, setDoc, serverTimestamp } from '../lib/sanctuaryStore.ts';
import { AdminConfigService } from '../services/adminConfigService.ts';
import kaabaDuaThemeBg from '../assets/images/kaaba_dua_theme_bg_1786900551467.jpg';

interface AuthViewProps {
  onSuccess: (user?: any) => void;
}

type AuthMode = 'signin' | 'signup' | 'reset';

export default function AuthView({ onSuccess }: AuthViewProps) {
  const [authMode, setAuthMode] = useState<AuthMode>('signin');
  const [email, setEmail] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showAdminMode, setShowAdminMode] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [offlineCandidateEmail, setOfflineCandidateEmail] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [rememberMe, setRememberMe] = useState<boolean>(() => {
    try {
      const stored = localStorage.getItem('sanctuary_remember_me');
      return stored === null ? true : stored === 'true';
    } catch {
      return true;
    }
  });
  const [secretClickCount, setSecretClickCount] = useState(0);

  // Hidden admin trigger via icon tapping
  const handleSecretCompassTap = () => {
    const nextCount = secretClickCount + 1;
    setSecretClickCount(nextCount);
    if (nextCount >= 3) {
      setShowAdminMode(true);
      setError(null);
      setSuccessMessage(null);
    }
  };

  useEffect(() => {
    // Check URL parameters for preloaded invitation data
    const params = new URLSearchParams(window.location.search);
    const inviteEmail = params.get('invite_email') || params.get('email');
    const inviteName = params.get('invite_name') || params.get('name');
    const adminParam = params.get('admin');
    
    if (adminParam === '1' || adminParam === 'true') {
      setShowAdminMode(true);
    }

    if (inviteEmail) {
      setEmail(inviteEmail.trim().toLowerCase());
      localStorage.setItem('saved-auth-email', inviteEmail.trim().toLowerCase());
      if (inviteName) {
        setDisplayName(inviteName);
        localStorage.setItem('temp_onboarding_name', inviteName);
      }
    } else {
      const saved = localStorage.getItem('saved-auth-email');
      if (saved) {
        setEmail(saved);
      }
    }
  }, []);

  // Admin Authentication Handler verified dynamically via Firestore 'admin_config/security_settings'
  const handleAdminAuthentication = async (inputUser: string, inputPass: string) => {
    setLoading(true);
    setError(null);
    try {
      const result = await AdminConfigService.verifyAdminCredentials(inputUser, inputPass);
      if (!result.success || !result.userPayload) {
        setError(result.error || 'Authentication Denied: Invalid Admin Identification or Security Key.');
        return false;
      }

      const superAdminUser = result.userPayload;

      localStorage.setItem('sanctuary_admin_logged_in', 'true');
      localStorage.setItem('sanctuary_local_user', JSON.stringify(superAdminUser));
      localStorage.setItem('saved-auth-email', superAdminUser.email || 'admin@sanctuary.app');
      localStorage.setItem('local-session-active', 'true');
      localStorage.setItem('sanctuary_tour_completed', 'true');
      
      // Update in Firestore
      try {
        const userRef = doc(db, 'users', superAdminUser.uid);
        await setDoc(userRef, {
          uid: superAdminUser.uid,
          displayName: superAdminUser.displayName,
          email: superAdminUser.email,
          role: superAdminUser.role,
          isPremium: true,
          hasanat: superAdminUser.hasanat || 99999,
          streak: 30,
          level: 99,
          rank: 'Legacy of Light',
          status: 'active',
          updatedAt: serverTimestamp()
        }, { merge: true });
      } catch (fErr) {
        console.warn("Firestore superadmin doc write warning:", fErr);
      }

      window.dispatchEvent(new CustomEvent('sanctuary_auth_state_change', { detail: { user: superAdminUser } }));
      onSuccess(superAdminUser);
      return true;
    } catch (err: any) {
      setError(err.message || 'Failed to initialize Admin session');
      return false;
    } finally {
      setLoading(false);
    }
  };

  // Handle Form Submission for Email Auth (Sign In / Sign Up / Reset / Admin)
  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMessage(null);

    const cleanEmail = email.trim().toLowerCase();

    const config = AdminConfigService.getConfig();
    const allowedAdminKeys = [
      ...config.allowedAdminUids.map(u => u.toLowerCase()),
      ...config.allowedAdminEmails.map(e => e.toLowerCase()),
      'admin',
      'hamloria',
      '0207',
      '0214'
    ];

    // Explicit Overseer portal authentication (or Admin ID entry when not signing in with normal Firebase email/password)
    if (showAdminMode || (allowedAdminKeys.includes(cleanEmail) && !cleanEmail.includes('@'))) {
      if (!password) {
        setShowAdminMode(true);
        setError('Admin identification detected. Please enter your Security Passcode.');
        return;
      }
      const success = await handleAdminAuthentication(cleanEmail, password);
      if (success) return;
      return;
    }

    if (!cleanEmail) {
      setError('Please provide your email address.');
      return;
    }

    // Password Reset Flow
    if (authMode === 'reset') {
      try {
        setLoading(true);
        await sendPasswordReset(cleanEmail);
        setSuccessMessage('Password reset link sent! Check your inbox or spam folder to choose a new password.');
      } catch (err: any) {
        setError(err.message || 'Failed to send password reset email.');
      } finally {
        setLoading(false);
      }
      return;
    }

    if (!password) {
      setError('Please enter your password.');
      return;
    }

    try {
      setLoading(true);
      if (rememberMe) {
        localStorage.setItem('saved-auth-email', cleanEmail);
      } else {
        localStorage.removeItem('saved-auth-email');
      }

      if (authMode === 'signup') {
        const finalName = displayName.trim() || cleanEmail.split('@')[0] || 'Sanctuary Pilgrim';
        const user = await restDbClient.register(cleanEmail, password, finalName);

        const localUserPayload = {
          uid: user.uid,
          email: user.email || cleanEmail,
          displayName: user.displayName || finalName,
          photoURL: user.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.uid}`,
          role: user.role || 'user',
          isAnonymous: false,
          isRest: true
        };
        localStorage.setItem('sanctuary_local_user', JSON.stringify(localUserPayload));
        localStorage.setItem('local-session-active', 'true');
        localStorage.setItem('saved-auth-email', cleanEmail);
        if (
          localStorage.getItem('sanctuary_tour_completed') !== 'true' &&
          localStorage.getItem(`sanctuary_tour_completed_${user.uid}`) !== 'true'
        ) {
          localStorage.setItem(`sanctuary_is_new_user_${user.uid}`, 'true');
          localStorage.setItem(`sanctuary_tour_pending_${user.uid}`, 'true');
        }
        window.dispatchEvent(new CustomEvent('rest_auth_updated'));
        window.dispatchEvent(new CustomEvent('sanctuary_auth_state_change', { detail: { user: localUserPayload } }));
        onSuccess(localUserPayload);
      } else {
        const user = await restDbClient.login(cleanEmail, password);

        const localUserPayload = {
          uid: user.uid,
          email: user.email || cleanEmail,
          displayName: user.displayName || cleanEmail.split('@')[0] || 'Sanctuary Pilgrim',
          photoURL: user.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.uid}`,
          role: user.role || 'user',
          isAnonymous: false,
          isRest: true
        };
        localStorage.setItem('sanctuary_local_user', JSON.stringify(localUserPayload));
        localStorage.setItem('local-session-active', 'true');
        localStorage.setItem('saved-auth-email', cleanEmail);
        window.dispatchEvent(new CustomEvent('rest_auth_updated'));
        window.dispatchEvent(new CustomEvent('sanctuary_auth_state_change', { detail: { user: localUserPayload } }));
        onSuccess(localUserPayload);
      }
    } catch (err: any) {
      const msg = err?.message || 'Authentication failed. Please verify your email and password.';
      setError(msg);
      if (msg.toLowerCase().includes('network') || msg.toLowerCase().includes('fetch')) {
        setOfflineCandidateEmail(cleanEmail);
      } else {
        setOfflineCandidateEmail(null);
      }
    } finally {
      setLoading(false);
    }
  };

  // SQL-backed Email & Password Authentication (No external Firebase dependencies)

  // 1-Tap Fast Guest Entry
  const handleFastGuestAccess = async () => {
    try {
      setLoading(true);
      setError(null);
      setSuccessMessage(null);
      
      let user: any = null;
      try {
        user = await signInAnon();
      } catch (e) {
        console.warn("signInAnon fallback:", e);
      }

      if (!user) {
        const fallbackLocalUid = 'guest_' + Math.random().toString(36).substring(2, 11);
        user = {
          uid: fallbackLocalUid,
          email: null,
          displayName: 'Spiritual Pilgrim',
          isAnonymous: true,
          photoURL: `https://api.dicebear.com/7.x/avataaars/svg?seed=${fallbackLocalUid}`
        };
      }

      localStorage.setItem('sanctuary_local_user', JSON.stringify(user));
      localStorage.setItem('local-session-active', 'true');
      if (
        user?.uid &&
        localStorage.getItem('sanctuary_tour_completed') !== 'true' &&
        localStorage.getItem(`sanctuary_tour_completed_${user.uid}`) !== 'true'
      ) {
        localStorage.setItem(`sanctuary_is_new_user_${user.uid}`, 'true');
        localStorage.setItem(`sanctuary_tour_pending_${user.uid}`, 'true');
      }
      window.dispatchEvent(new CustomEvent('sanctuary_auth_state_change', { detail: { user } }));
      onSuccess(user);
    } catch (err: any) {
      console.warn("Using offline instant session:", err);
      const fallbackLocalUid = 'guest_' + Math.random().toString(36).substring(2, 11);
      const user = {
        uid: fallbackLocalUid,
        email: null,
        displayName: 'Spiritual Pilgrim',
        isAnonymous: true,
        photoURL: `https://api.dicebear.com/7.x/avataaars/svg?seed=${fallbackLocalUid}`
      };
      localStorage.setItem('sanctuary_local_user', JSON.stringify(user));
      localStorage.setItem('local-session-active', 'true');
      if (
        localStorage.getItem('sanctuary_tour_completed') !== 'true' &&
        localStorage.getItem(`sanctuary_tour_completed_${user.uid}`) !== 'true'
      ) {
        localStorage.setItem(`sanctuary_is_new_user_${user.uid}`, 'true');
        localStorage.setItem(`sanctuary_tour_pending_${user.uid}`, 'true');
      }
      window.dispatchEvent(new CustomEvent('sanctuary_auth_state_change', { detail: { user } }));
      onSuccess(user);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full flex flex-col items-center justify-center p-4 sm:p-6 overflow-x-clip">
      {/* Spiritual Kaaba Dua Ambient Background */}
      <div 
        className="fixed inset-0 pointer-events-none bg-cover bg-center bg-no-repeat opacity-30 scale-105 transform-gpu z-0"
        style={{ backgroundImage: `url(${kaabaDuaThemeBg})` }}
      />
      <div className="fixed inset-0 pointer-events-none bg-gradient-to-t from-brand-depth via-brand-depth/85 to-brand-depth/70 z-0" />

      {/* Main Glassmorphic Auth Card */}
      <motion.div 
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 w-full max-w-md my-auto bg-brand-depth/80 backdrop-blur-2xl border-y sm:border border-white/10 sm:rounded-3xl p-6 sm:p-8 flex flex-col gap-6"
      >
        {/* Header Branding with Secret Admin Unlock on 3 Taps */}
        <div className="flex flex-col items-center text-center gap-3">
          <button 
            type="button"
            onClick={handleSecretCompassTap}
            className="relative w-16 h-16 rounded-3xl bg-brand-primary/15 border border-brand-primary/30 flex items-center justify-center shadow-xl shadow-brand-primary/20 hover:scale-105 active:scale-95 transition-all cursor-pointer"
            title="Habibi Sanctuary"
          >
            <Moon size={32} className="text-brand-primary fill-brand-primary/20 -rotate-12" />
            {showAdminMode && (
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-red-500 border-2 border-brand-sidebar flex items-center justify-center text-[8px] font-black text-white">
                ★
              </span>
            )}
          </button>
          <div className="space-y-1">
            <h2 className="text-3xl font-black text-white italic uppercase tracking-tight">
              Habibi Sanctuary
            </h2>
            <p className="text-slate-400 font-bold uppercase text-[9px] tracking-[0.3em]">
              {showAdminMode 
                ? 'Super Admin Portal' 
                : authMode === 'signup' 
                  ? 'Create Spiritual Account' 
                  : authMode === 'reset' 
                    ? 'Password Recovery' 
                    : 'Sign In to Your Sanctuary'}
            </p>
          </div>
        </div>

        {/* Error Alert Display */}
        <AnimatePresence>
          {error && (
            <motion.div 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="bg-red-500/10 border border-red-500/20 text-red-300 p-4 rounded-2xl text-xs flex items-start gap-3"
            >
              <AlertCircle size={16} className="text-red-400 shrink-0 mt-0.5" />
              <div className="flex-1 space-y-2">
                <p className="leading-relaxed font-medium">{error}</p>
                {offlineCandidateEmail && (
                  <button
                    type="button"
                    onClick={() => {
                      const uid = 'local_' + btoa(offlineCandidateEmail).replace(/[^a-zA-Z0-9]/g, '').substring(0, 12);
                      const userObj = {
                        uid,
                        email: offlineCandidateEmail,
                        displayName: displayName.trim() || offlineCandidateEmail.split('@')[0],
                        photoURL: `https://api.dicebear.com/7.x/avataaars/svg?seed=${uid}`,
                        isAnonymous: false
                      };
                      localStorage.setItem('local-session-active', 'true');
                      localStorage.setItem('saved-auth-email', offlineCandidateEmail);
                      localStorage.setItem('sanctuary_local_user', JSON.stringify(userObj));
                      window.dispatchEvent(new CustomEvent('sanctuary_auth_state_change', {
                        detail: { user: userObj }
                      }));
                      onSuccess(userObj);
                    }}
                    className="text-[10px] font-black uppercase tracking-wider bg-brand-primary text-brand-depth px-3.5 py-1.5 rounded-xl hover:opacity-90 active:scale-95 cursor-pointer flex items-center gap-1.5 transition-all shadow-md"
                  >
                    <Zap size={12} />
                    <span>Enter in Instant Offline Mode</span>
                  </button>
                )}
              </div>
            </motion.div>
          )}
          {successMessage && (
            <motion.div 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 p-4 rounded-2xl text-xs flex items-start gap-3"
            >
              <CheckCircle2 size={16} className="text-emerald-400 shrink-0 mt-0.5" />
              <p className="leading-relaxed font-medium">{successMessage}</p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* SECTION 1: Sign In / Create Account Mode Switcher */}
        {!showAdminMode && (
          <div className="space-y-3">
            {/* Auth Mode Tabs (Sign In / Sign Up) */}
            <div className="grid grid-cols-2 p-1 bg-black/40 border border-white/10 rounded-2xl">
              <button
                type="button"
                onClick={() => {
                  setAuthMode('signin');
                  setError(null);
                  setSuccessMessage(null);
                }}
                className={`py-2 text-[10px] font-black uppercase tracking-wider rounded-xl transition-all ${
                  authMode === 'signin'
                    ? 'bg-brand-primary text-brand-depth shadow-md shadow-brand-primary/20'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthMode('signup');
                  setError(null);
                  setSuccessMessage(null);
                }}
                className={`py-2 text-[10px] font-black uppercase tracking-wider rounded-xl transition-all ${
                  authMode === 'signup'
                    ? 'bg-brand-primary text-brand-depth shadow-md shadow-brand-primary/20'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Create Account
              </button>
            </div>
          </div>
        )}

        {/* SECTION 2: Email & Password Form */}
        <form onSubmit={handleEmailAuth} className="space-y-4">
          {/* Pilgrim Full Name (Only for Sign Up) */}
          {authMode === 'signup' && !showAdminMode && (
            <motion.div 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="space-y-1.5"
            >
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-1">
                Pilgrim Name (Optional)
              </label>
              <div className="relative group">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-brand-primary transition-colors" size={16} />
                <input 
                  type="text" 
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="e.g. Abdullah, Fatima"
                  className="w-full bg-black/40 border border-white/10 rounded-2xl py-3.5 pl-11 pr-4 text-white placeholder-slate-500 font-medium outline-none focus:border-brand-primary transition-all text-xs"
                />
              </div>
            </motion.div>
          )}

          {/* Email Input Field */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between pl-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                {showAdminMode ? 'Overseer Identifier / Email' : 'Email Address'}
              </label>
              <button 
                type="button" 
                onClick={() => {
                  setShowAdminMode(!showAdminMode);
                  setError(null);
                  setSuccessMessage(null);
                }}
                className="text-[9px] font-black text-brand-primary uppercase hover:underline cursor-pointer flex items-center gap-1"
              >
                <Lock size={10} />
                <span>{showAdminMode ? 'Standard Login' : 'Overseer Portal'}</span>
              </button>
            </div>
            
            <div className="relative group">
              {showAdminMode ? (
                <ShieldCheck className="absolute left-4 top-1/2 -translate-y-1/2 text-brand-primary" size={16} />
              ) : (
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-brand-primary transition-colors" size={16} />
              )}
              <input 
                required
                type="text" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={showAdminMode ? "Enter Overseer ID / Email" : "name@domain.com"}
                className="w-full bg-black/40 border border-white/10 rounded-2xl py-3.5 pl-11 pr-4 text-white placeholder-slate-500 font-medium outline-none focus:border-brand-primary transition-all text-xs"
              />
            </div>
          </div>

          {/* Password Field (Hidden during Reset Mode) */}
          {authMode !== 'reset' && (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between pl-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                  {showAdminMode ? 'Overseer Security Key' : 'Password'}
                </label>
                {!showAdminMode && authMode === 'signin' && (
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode('reset');
                      setError(null);
                      setSuccessMessage(null);
                    }}
                    className="text-[9px] font-semibold text-brand-primary hover:underline cursor-pointer"
                  >
                    Forgot Password?
                  </button>
                )}
              </div>
              <div className="relative group">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-brand-primary transition-colors" size={16} />
                <input 
                  required
                  type={showPassword ? "text" : "password"} 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={authMode === 'signup' ? "Minimum 6 characters" : "••••••••"}
                  className="w-full bg-black/40 border border-white/10 rounded-2xl py-3.5 pl-11 pr-11 text-white placeholder-slate-500 font-medium outline-none focus:border-brand-primary transition-all text-xs"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors cursor-pointer"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
          )}

          {/* Reset Mode Cancel Button */}
          {authMode === 'reset' && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => {
                  setAuthMode('signin');
                  setError(null);
                  setSuccessMessage(null);
                }}
                className="text-[10px] font-bold text-slate-400 hover:text-white transition-colors"
              >
                ← Back to Sign In
              </button>
            </div>
          )}

          {/* Remember Me Session Persistence Toggle */}
          {!showAdminMode && authMode !== 'reset' && (
            <div className="flex items-center justify-between px-1 py-1">
              <label className="flex items-center gap-2 text-xs font-semibold text-slate-300 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => {
                    const val = e.target.checked;
                    setRememberMe(val);
                    localStorage.setItem('sanctuary_remember_me', String(val));
                    if (!val) {
                      localStorage.removeItem('saved-auth-email');
                    } else if (email.trim()) {
                      localStorage.setItem('saved-auth-email', email.trim().toLowerCase());
                    }
                  }}
                  className="w-4 h-4 rounded border-white/20 bg-black/40 accent-brand-primary cursor-pointer transition-all"
                />
                <span className="text-[11px] text-slate-300">Remember Me</span>
              </label>

              <span className="text-[10px] text-brand-primary/80 font-mono font-bold">
                {rememberMe ? '🔒 Persist Session' : '⚡ 1-Session'}
              </span>
            </div>
          )}

          {/* Submit Button */}
          <button 
            disabled={loading}
            type="submit"
            className={`w-full font-black py-3.5 rounded-2xl flex items-center justify-center gap-2 border active:scale-[0.98] transition-all disabled:opacity-50 text-xs uppercase tracking-widest cursor-pointer ${
              showAdminMode
                ? 'bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border-amber-500/40 shadow-lg shadow-amber-500/10'
                : 'bg-brand-primary hover:bg-brand-secondary text-brand-depth border-brand-primary shadow-lg shadow-brand-primary/20'
            }`}
          >
            {loading ? (
              <RefreshCw size={14} className="animate-spin" />
            ) : (
              <>
                <span>
                  {showAdminMode
                    ? 'Enter Super Admin Console'
                    : authMode === 'signup'
                      ? 'Create Sanctuary Account'
                      : authMode === 'reset'
                        ? 'Send Password Reset Link'
                        : 'Sign In to Sanctuary'
                  }
                </span>
                <ArrowRight size={14} />
              </>
            )}
          </button>
        </form>

        {/* SECTION 3: 1-Tap Fast Guest Entry */}
        {!showAdminMode && (
          <div className="pt-2 border-t border-white/10 space-y-2 text-center">
            <button
              onClick={handleFastGuestAccess}
              disabled={loading}
              className="w-full py-3 px-4 bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 hover:text-white font-bold text-xs uppercase tracking-wider rounded-2xl flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50"
            >
              <Zap size={14} className="text-amber-400" />
              <span>Instant Guest Entry (Skip Sign In)</span>
            </button>
            <p className="text-[10px] text-slate-500 font-medium">
              Access Quran, Athkar, Duas, and Prayer Times immediately without registering.
            </p>
          </div>
        )}
      </motion.div>
    </div>
  );
}
