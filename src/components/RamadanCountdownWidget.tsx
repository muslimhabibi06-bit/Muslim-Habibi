import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Moon, 
  Sparkles, 
  Clock, 
  Calendar, 
  Heart, 
  BookOpen, 
  Sun, 
  Star, 
  ChevronRight, 
  Share2, 
  Volume2, 
  Flame, 
  Award,
  X
} from 'lucide-react';
import { getRamadanStatus, RamadanStatus } from '../services/islamicScheduleService.ts';
import { VoiceService } from '../services/voiceService.ts';

interface RamadanCountdownWidgetProps {
  currentTime?: Date;
  onNavigate?: (tab: string, extra?: any) => void;
  addHasanat?: (amount: number) => void;
  onActivateRamadanMode?: () => void;
  onClosePreview?: () => void;
}

export default function RamadanCountdownWidget({
  currentTime,
  onNavigate,
  addHasanat,
  onActivateRamadanMode,
  onClosePreview
}: RamadanCountdownWidgetProps) {
  const [status, setStatus] = useState<RamadanStatus>(() => getRamadanStatus(currentTime));
  const [showPrepModal, setShowPrepModal] = useState(false);
  const [showDuaModal, setShowDuaModal] = useState(false);
  const [copiedShare, setCopiedShare] = useState(false);
  const [playingAudio, setPlayingAudio] = useState(false);

  useEffect(() => {
    const update = () => {
      setStatus(getRamadanStatus(currentTime));
    };
    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, [currentTime]);

  const handleShare = async () => {
    const text = `🌙 The Blessed Month of Ramadan is arriving in ${status.daysUntilRamadan} days, ${status.hoursUntilRamadan} hours! May Allah allow us to reach Ramadan in faith and good health. Join me in preparing on Muslim Deen Sanctuary!`;
    if (navigator.share) {
      try {
        await navigator.share({ title: 'Ramadan Countdown', text });
      } catch {}
    } else {
      navigator.clipboard.writeText(text);
      setCopiedShare(true);
      setTimeout(() => setCopiedShare(false), 2200);
    }
  };

  const playWelcomeDua = () => {
    if (playingAudio) {
      VoiceService.stop();
      setPlayingAudio(false);
      return;
    }
    const dua = "Allahumma ballighna Ramadan. O Allah, let us reach Ramadan in good health and strong faith.";
    setPlayingAudio(true);
    VoiceService.speakEnglish(dua, 'ramadan-countdown-dua', () => {
      setPlayingAudio(false);
    });
  };

  return (
    <section
      id="ramadan-countdown-widget"
      className="py-5 border-b border-white/10 space-y-5"
    >
      {/* Top Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-amber-500/15 flex items-center justify-center text-amber-300 shrink-0">
            <Moon size={20} className="fill-current" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-lg sm:text-xl font-bold text-white tracking-tight">
                Countdown to Ramadan
              </h3>
              <span className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
                · Holy Month Approaching
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Expected 1st of Ramadan {status.currentHijriYear} AH · {status.nextRamadanStartStr}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          <button
            type="button"
            onClick={() => setShowDuaModal(true)}
            className="min-h-[36px] px-3 py-1.5 rounded-lg bg-white/[0.04] hover:bg-white/10 text-amber-200 text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Heart size={13} className="text-amber-400" />
            <span>Welcoming Du'a</span>
          </button>

          <button
            type="button"
            onClick={() => setShowPrepModal(true)}
            className="min-h-[36px] px-3 py-1.5 rounded-lg bg-white/[0.04] hover:bg-white/10 text-emerald-300 text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <BookOpen size={13} />
            <span>Prep Checklist</span>
          </button>

          {onActivateRamadanMode && (
            <button
              type="button"
              onClick={onActivateRamadanMode}
              className="min-h-[36px] px-3.5 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <Sparkles size={13} />
              <span>Preview Ramadan Mode</span>
            </button>
          )}

          {onClosePreview && (
            <button
              type="button"
              onClick={onClosePreview}
              className="min-h-[36px] min-w-[36px] p-1.5 rounded-lg bg-white/[0.04] hover:bg-white/10 text-slate-300 hover:text-white transition-colors cursor-pointer flex items-center justify-center"
              title="Close Countdown Preview"
            >
              <X size={16} />
            </button>
          )}
        </div>
      </div>

      {/* Main Countdown Open Strip */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 py-2">
        <div className="space-y-1 max-w-md">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-300">
            <Clock size={14} />
            <span>Time Remaining Until 1st Ramadan</span>
          </div>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            "When Ramadan begins, the gates of Paradise are opened, the gates of Hell are closed, and the devils are chained." <span className="text-slate-500">— Sahih al-Bukhari</span>
          </p>
        </div>

        <div className="flex items-center gap-6 sm:gap-8 font-mono tabular-nums">
          <div>
            <span className="text-2xl sm:text-3xl font-black text-amber-300 block leading-none">
              {String(status.daysUntilRamadan).padStart(2, '0')}
            </span>
            <span className="text-[10px] uppercase tracking-wider text-slate-500 font-sans">Days</span>
          </div>
          <div>
            <span className="text-2xl sm:text-3xl font-black text-white block leading-none">
              {String(status.hoursUntilRamadan).padStart(2, '0')}
            </span>
            <span className="text-[10px] uppercase tracking-wider text-slate-500 font-sans">Hours</span>
          </div>
          <div>
            <span className="text-2xl sm:text-3xl font-black text-white block leading-none">
              {String(status.minutesUntilRamadan).padStart(2, '0')}
            </span>
            <span className="text-[10px] uppercase tracking-wider text-slate-500 font-sans">Mins</span>
          </div>
          <div>
            <span className="text-2xl sm:text-3xl font-black text-amber-400 block leading-none">
              {String(status.secondsUntilRamadan).padStart(2, '0')}
            </span>
            <span className="text-[10px] uppercase tracking-wider text-slate-500 font-sans">Secs</span>
          </div>
        </div>
      </div>

      {/* Pre-Ramadan Spiritual Roadmap (Hairline divided columns) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-0 sm:divide-x sm:divide-white/10 border-t border-white/[0.06] pt-4">
        <div className="sm:pr-4 space-y-1">
          <div className="flex items-center gap-2 text-amber-300">
            <BookOpen size={15} />
            <h4 className="text-xs font-bold uppercase tracking-wider">Khatam Quran Goal</h4>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            Recite 1 Juz (20 pages) daily to complete the entire Holy Quran during the blessed 30 days.
          </p>
        </div>

        <div className="sm:px-4 space-y-1">
          <div className="flex items-center gap-2 text-emerald-400">
            <Flame size={15} />
            <h4 className="text-xs font-bold uppercase tracking-wider">Sha'ban Sunnah Fasts</h4>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            Build your spiritual momentum by fasting Mondays, Thursdays, and the lunar White Days.
          </p>
        </div>

        <div className="sm:pl-4 space-y-1">
          <div className="flex items-center gap-2 text-purple-400">
            <Heart size={15} />
            <h4 className="text-xs font-bold uppercase tracking-wider">Heart Purification</h4>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            Seek forgiveness, restore ties with family, and make frequent Tawbah before the holy month.
          </p>
        </div>
      </div>

      {/* Bottom Footer Actions */}
      <div className="flex items-center justify-between text-xs pt-2 border-t border-white/[0.06] flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleShare}
            className="min-h-[34px] px-3 py-1 rounded-lg bg-white/[0.04] hover:bg-white/10 text-slate-300 hover:text-white text-[11px] font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Share2 size={12} />
            <span>{copiedShare ? 'Copied' : 'Share Countdown'}</span>
          </button>

          <button
            type="button"
            onClick={playWelcomeDua}
            className="min-h-[34px] px-3 py-1 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 text-[11px] font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Volume2 size={12} />
            <span>Listen Ramadan Du'a</span>
          </button>
        </div>

        <span className="text-[11px] text-slate-400 italic">
          "Allahumma Sallimna li-Ramadan" · O Allah, preserve us for Ramadan
        </span>
      </div>

      {/* Welcoming Du'a Modal */}
      <AnimatePresence>
        {showDuaModal && (
          <div key="ramadan-welcoming-dua-overlay" className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
            <motion.div
              key="ramadan-welcoming-dua-modal"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-lg rounded-3xl bg-[#14101e] border border-amber-400/40 p-6 sm:p-7 shadow-2xl space-y-5 text-left"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-amber-500/20 text-amber-300">
                    <Heart size={20} />
                  </div>
                  <div>
                    <h4 className="text-lg font-black text-white">Welcoming Ramadan Supplication</h4>
                    <p className="text-xs text-amber-200/70">Prophetic and Salaf Du'as</p>
                  </div>
                </div>
                <button
                  onClick={() => setShowDuaModal(false)}
                  className="p-1.5 rounded-full bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="space-y-4">
                <div className="p-4 rounded-2xl bg-black/50 border border-amber-500/20 space-y-2">
                  <p className="arabic-text text-xl text-amber-200 font-bold dir-rtl text-right leading-loose">
                    اللَّهُمَّ بَلِّغْنَا رَمَضَانَ وَسَلِّمْنَا إِلَى رَمَضَانَ وَتَسَلَّمْهُ مِنَّا مُتَقَبَّلاً
                  </p>
                  <p className="text-xs text-slate-300 italic">
                    "Allahumma ballighna Ramadan wa sallimna ila Ramadan wa tasallamhu minna mutaqabbala."
                  </p>
                  <p className="text-xs text-amber-300/90 font-medium">
                    "O Allah, allow us to reach Ramadan, hand us over safely to Ramadan, and accept it from us." (Yahya ibn Abi Kathir)
                  </p>
                </div>
              </div>

              <button
                onClick={() => setShowDuaModal(false)}
                className="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-black text-xs uppercase tracking-wider transition-all"
              >
                Close & Ameen
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Ramadan Preparation Modal */}
      <AnimatePresence>
        {showPrepModal && (
          <div key="ramadan-prep-blueprint-overlay" className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
            <motion.div
              key="ramadan-prep-blueprint-modal"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-lg rounded-3xl bg-[#14101e] border border-emerald-500/40 p-6 sm:p-7 shadow-2xl space-y-5 text-left max-h-[85vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-emerald-500/20 text-emerald-300">
                    <BookOpen size={20} />
                  </div>
                  <div>
                    <h4 className="text-lg font-black text-white">Ramadan Preparation Blueprint</h4>
                    <p className="text-xs text-emerald-200/70">5 Essential Steps for the Believer</p>
                  </div>
                </div>
                <button
                  onClick={() => setShowPrepModal(false)}
                  className="p-1.5 rounded-full bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="space-y-3 text-xs text-slate-300">
                {[
                  { num: '1', title: 'Make Up Missed Fasts (Qada)', desc: 'Prioritize paying back any missed days from past years before Ramadan arrives.' },
                  { num: '2', title: 'Set Daily Quran Khatam Goals', desc: '4 pages after each of the 5 prayers equals 1 full Juz daily = 30 Juz completion.' },
                  { num: '3', title: 'Habituate Night Prayers (Tahajjud)', desc: 'Wake up 20 minutes before Fajr starting now to prepare for Qiyam and Suhoor.' },
                  { num: '4', title: 'Allocate Ramadan Sadaqah', desc: 'Prepare daily small acts of charity to multiply your Hasanat in the month of generosity.' },
                  { num: '5', title: 'Digital Detox & Intention', desc: 'Clear distractions and establish a sincere niyyah for spiritual renewal.' }
                ].map((step) => (
                  <div key={step.num} className="p-3.5 rounded-2xl bg-black/40 border border-white/10 flex items-start gap-3">
                    <div className="w-6 h-6 rounded-lg bg-emerald-500/20 text-emerald-300 font-black flex items-center justify-center text-xs shrink-0 mt-0.5">
                      {step.num}
                    </div>
                    <div className="space-y-0.5">
                      <p className="font-bold text-white">{step.title}</p>
                      <p className="text-slate-400 text-[11px] leading-relaxed">{step.desc}</p>
                    </div>
                  </div>
                ))}
              </div>

              <button
                onClick={() => setShowPrepModal(false)}
                className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-black text-xs uppercase tracking-wider transition-all"
              >
                Let's Prepare Insha'Allah
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}
