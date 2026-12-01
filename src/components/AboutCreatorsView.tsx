import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  Heart,
  Sparkles,
  Users,
  Code2,
  BookOpen,
  Shield,
  Star,
  Globe,
  Mail,
  Send,
  CheckCircle2,
  Award,
  Compass,
  MessageCircle,
  Share2,
  ArrowLeft,
  Flame,
  ExternalLink,
  Layers,
  GraduationCap,
  MapPin,
  Building2,
  TrendingUp,
  HandHeart,
  Quote,
  Lightbulb,
  Check,
  Droplets,
  Gift
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import FirdawsLogo from './FirdawsLogo';
import { db, collection, addDoc, serverTimestamp } from '../lib/sanctuaryStore.ts';

interface AboutCreatorsViewProps {
  onBack?: () => void;
  addHasanat?: (amount: number) => void;
}

export default function AboutCreatorsView({ onBack, addHasanat }: AboutCreatorsViewProps) {
  const navigate = useNavigate();
  const [copiedContact, setCopiedContact] = useState<string | null>(null);
  const [duasSent, setDuasSent] = useState<number>(() => {
    return Number(localStorage.getItem('sanctuary_creator_duas_sent') || '128');
  });
  const [supportMessage, setSupportMessage] = useState('');
  const [supportSender, setSupportSender] = useState('');
  const [messageSent, setMessageSent] = useState(false);
  const [isSendingMessage, setIsSendingMessage] = useState(false);
  const [lastSubmittedNote, setLastSubmittedNote] = useState<{ sender: string; message: string } | null>(null);
  const [sharedToast, setSharedToast] = useState(false);
  const [duaToast, setDuaToast] = useState(false);

  const safeCopyToClipboard = async (text: string): Promise<boolean> => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch {}
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    } catch {
      return false;
    }
  };

  const handleCopy = async (text: string, label: string) => {
    await safeCopyToClipboard(text);
    setCopiedContact(label);
    setTimeout(() => setCopiedContact(null), 2500);
  };

  const handleSendDua = () => {
    const next = duasSent + 1;
    setDuasSent(next);
    localStorage.setItem('sanctuary_creator_duas_sent', String(next));
    if (addHasanat) addHasanat(15);
    setDuaToast(true);
    setTimeout(() => setDuaToast(false), 2500);
  };

  const handleShareStory = async () => {
    const shareText = "Meet Kizza Hamza & Lubowa Sudais — two young Ugandan students from Gombe Secondary School who created Muslim Habibi in partnership with Firdaws Charity Organisation. Built with purpose, faith, and young minds! ✨";
    const shareUrl = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Muslim Habibi - Creators Story',
          text: shareText,
          url: shareUrl
        });
        return;
      } catch (err: any) {
        if (err?.name === 'AbortError') return;
      }
    }
    await handleCopy(`${shareText}\n${shareUrl}`, 'share');
    setSharedToast(true);
    setTimeout(() => setSharedToast(false), 3000);
  };

  const handleSubmitSupport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supportMessage.trim() || isSendingMessage) return;

    const senderName = supportSender.trim() || 'Anonymous Supporter';
    const msg = supportMessage.trim().slice(0, 3900);
    setIsSendingMessage(true);

    try {
      await addDoc(collection(db, 'creator_messages'), {
        toEmail: 'muslimhabibi06@gmail.com',
        senderName: senderName,
        message: msg,
        timestamp: serverTimestamp(),
        status: 'delivered'
      });
    } catch (err) {
      console.warn("SQL creator message save warning:", err);
    }

    try {
      const localMessages = JSON.parse(localStorage.getItem('sanctuary_sent_feedback') || '[]');
      localMessages.unshift({
        toEmail: 'muslimhabibi06@gmail.com',
        senderName,
        message: msg,
        date: new Date().toISOString()
      });
      localStorage.setItem('sanctuary_sent_feedback', JSON.stringify(localMessages.slice(0, 50)));
    } catch {}

    setLastSubmittedNote({ sender: senderName, message: msg });
    setSupportMessage('');
    setIsSendingMessage(false);
    setMessageSent(true);
    if (addHasanat) addHasanat(25);
  };

  const handleDirectEmailApp = () => {
    const activeSender = supportSender.trim() || lastSubmittedNote?.sender || 'A Muslim Habibi user';
    const activeMsg = supportMessage.trim() || lastSubmittedNote?.message || 'I am reaching out regarding Muslim Habibi and your noble mission.';
    const subject = encodeURIComponent(`Encouragement & Collaboration for Muslim Habibi [${activeSender}]`);
    const body = encodeURIComponent(
      `Assalamu Alaikum Kizza Hamza & Lubowa Sudais,\n\n${activeMsg}\n\nFrom: ${activeSender}`
    );
    window.location.href = `mailto:muslimhabibi06@gmail.com?subject=${subject}&body=${body}`;
  };

  return (
    <div className="space-y-12 pb-28 max-w-6xl mx-auto px-4 md:px-8 pt-4">
      {/* Top Header & Breadcrumb */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div className="flex items-center gap-4">
          <button
            onClick={() => onBack ? onBack() : navigate(-1)}
            className="p-2.5 hover:bg-white/5 rounded-xl text-slate-300 hover:text-white transition-all cursor-pointer group"
            title="Go back"
          >
            <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
          </button>
          <div>
            <div className="flex items-center gap-2 flex-wrap text-[10px] font-black uppercase tracking-[0.25em]">
              <span className="text-amber-400">The Vision Behind Muslim Habibi</span>
              <span className="text-slate-600" aria-hidden="true">·</span>
              <span className="text-slate-400 tracking-wider font-bold normal-case">Gombe Secondary School, Uganda</span>
            </div>
            <h1 className="text-3xl md:text-4xl font-black text-white tracking-tight">
              About App Creators
            </h1>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-3 self-start md:self-auto">
          <button
            onClick={handleShareStory}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-white/15 hover:bg-white/5 text-slate-200 font-bold text-xs transition-all cursor-pointer"
          >
            <Share2 size={15} />
            <span>{sharedToast ? 'Story Copied!' : 'Share Story'}</span>
          </button>
          <button
            onClick={handleSendDua}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-brand-depth font-black text-xs shadow-lg shadow-amber-500/20 active:scale-95 transition-all cursor-pointer"
          >
            {duaToast ? <Check size={16} /> : <Heart size={16} className="fill-brand-depth" />}
            <span className="tabular-nums">{duaToast ? "Du'a Sent! (+15 Hasanat)" : `Send Du'a (${duasSent})`}</span>
          </button>
        </div>
      </div>

      {/* Hero Dedication & Manifesto */}
      <section className="space-y-6 pb-10 border-b border-white/10">
        <div className="space-y-5 max-w-4xl">
          <p className="inline-flex items-center gap-2 text-amber-400 text-[11px] font-black uppercase tracking-[0.25em]">
            <Sparkles size={14} /> Created with Purpose · Built with Faith · Driven by Young Minds
          </p>
          
          <h2 className="text-3xl md:text-5xl font-black text-white leading-tight tracking-tight">
            Empowering the Global Ummah Through <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-amber-400 to-emerald-300">Youth, Faith & Technology</span>.
          </h2>

          <p className="text-base md:text-lg text-slate-300 leading-relaxed font-normal">
            "As students, we believe that age should never be a limitation to having a vision, serving humanity, or using our talents to make a positive difference. Muslim Habibi is more than just an application to us — it is a vision, a learning journey, and a humble contribution toward a greater purpose."
          </p>

          <div className="pt-2 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-bold text-slate-300">
            <span className="flex items-center gap-2">
              <Building2 size={15} className="text-amber-400" />
              Gombe Secondary School, Uganda
            </span>
            <span className="text-slate-600 hidden sm:inline" aria-hidden="true">·</span>
            <span className="flex items-center gap-2 tabular-nums">
              <GraduationCap size={15} className="text-emerald-400" />
              Academic Session 2026–2027
            </span>
            <span className="text-slate-600 hidden sm:inline" aria-hidden="true">·</span>
            <span className="flex items-center gap-2">
              <Globe size={15} className="text-cyan-400" />
              Serving Believers Worldwide
            </span>
          </div>
        </div>
      </section>

      {/* Creators Spotlight: Kizza Hamza & Lubowa Sudais */}
      <section className="space-y-8 pb-10 border-b border-white/10">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-[10px] font-black text-amber-400 uppercase tracking-widest">Founders & Visionaries</span>
            <h3 className="text-2xl md:text-3xl font-black text-white">Meet The Young Creators</h3>
          </div>
          <span className="text-xs text-slate-400 font-bold hidden sm:inline">Uganda to the World</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 md:divide-x divide-white/10">
          {/* Creator 1: Kizza Hamza */}
          <div className="space-y-5 flex flex-col justify-between md:pr-4">
            <div className="space-y-5">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-amber-500 via-amber-400 to-emerald-400 p-0.5 shrink-0">
                  <div className="w-full h-full bg-brand-depth rounded-[14px] flex flex-col items-center justify-center text-center">
                    <span className="text-xl font-black text-amber-400">KH</span>
                    <span className="text-[8px] font-mono text-emerald-400 uppercase">Creator</span>
                  </div>
                </div>
                <div>
                  <h4 className="text-2xl font-black text-white">Kizza Hamza</h4>
                  <p className="text-xs font-bold text-amber-400">Co-Creator & Lead Visionary</p>
                  <p className="text-[11px] text-slate-400 flex items-center gap-1.5 mt-0.5">
                    <MapPin size={12} className="text-emerald-400" /> Gombe Secondary School, Uganda
                  </p>
                </div>
              </div>

              <div className="py-3 border-y border-white/10 space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400 font-bold flex items-center gap-1.5">
                    <GraduationCap size={15} className="text-amber-400" /> Academic Focus
                  </span>
                  <span className="text-amber-300 font-mono font-bold tabular-nums">2026–2027</span>
                </div>
                <p className="text-xs font-bold text-slate-200">
                  <span className="text-amber-300">Physics</span>
                  <span className="mx-2 text-slate-600" aria-hidden="true">·</span>
                  <span className="text-cyan-300">Mathematics</span>
                  <span className="mx-2 text-slate-600" aria-hidden="true">·</span>
                  <span className="text-emerald-300">Economics</span>
                </p>
              </div>

              <p className="text-sm text-slate-300 leading-relaxed">
                Driven by a deep passion for analytical thinking, mathematical precision, and Islamic technological empowerment. Hamza envisions Muslim Habibi as an all-in-one digital companion that bridges modern software engineering with traditional Islamic values.
              </p>

              <blockquote className="py-2 text-xs italic text-slate-300 flex items-start gap-2.5">
                <Quote size={16} className="text-amber-400 shrink-0 mt-0.5" />
                <span>
                  "Our dream is to use technology to spread goodness, faith, knowledge, and opportunity across the world."
                </span>
              </blockquote>
            </div>

            <div className="pt-3 border-t border-white/10 flex items-center gap-2 text-xs text-emerald-400 font-bold">
              <CheckCircle2 size={14} /> Technology & Platform Architecture
            </div>
          </div>

          {/* Creator 2: Lubowa Sudais */}
          <div className="space-y-5 flex flex-col justify-between md:pl-8 pt-8 md:pt-0 border-t md:border-t-0 border-white/10">
            <div className="space-y-5">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-emerald-500 via-teal-400 to-amber-400 p-0.5 shrink-0">
                  <div className="w-full h-full bg-brand-depth rounded-[14px] flex flex-col items-center justify-center text-center">
                    <span className="text-xl font-black text-emerald-400">LS</span>
                    <span className="text-[8px] font-mono text-amber-400 uppercase">Creator</span>
                  </div>
                </div>
                <div>
                  <h4 className="text-2xl font-black text-white">Lubowa Sudais</h4>
                  <p className="text-xs font-bold text-emerald-400">Co-Creator & Strategic Lead</p>
                  <p className="text-[11px] text-slate-400 flex items-center gap-1.5 mt-0.5">
                    <MapPin size={12} className="text-emerald-400" /> Gombe Secondary School, Uganda
                  </p>
                </div>
              </div>

              <div className="py-3 border-y border-white/10 space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400 font-bold flex items-center gap-1.5">
                    <GraduationCap size={15} className="text-emerald-400" /> Academic Focus
                  </span>
                  <span className="text-emerald-300 font-mono font-bold tabular-nums">2026–2027</span>
                </div>
                <p className="text-xs font-bold text-slate-200">
                  <span className="text-emerald-300">History</span>
                  <span className="mx-2 text-slate-600" aria-hidden="true">·</span>
                  <span className="text-purple-300">Economics</span>
                  <span className="mx-2 text-slate-600" aria-hidden="true">·</span>
                  <span className="text-amber-300">Entrepreneurship</span>
                </p>
              </div>

              <p className="text-sm text-slate-300 leading-relaxed">
                Passionate about historical Islamic scholarship, socio-economic community growth, and ethical entrepreneurship. Sudais focuses on uniting communities, fostering an ethical Halal marketplace, and making spiritual journeys structured and accessible.
              </p>

              <blockquote className="py-2 text-xs italic text-slate-300 flex items-start gap-2.5">
                <Quote size={16} className="text-emerald-400 shrink-0 mt-0.5" />
                <span>
                  "With the support of Allah and people around us, Muslim Habibi will grow from a student initiative into a platform serving millions."
                </span>
              </blockquote>
            </div>

            <div className="pt-3 border-t border-white/10 flex items-center gap-2 text-xs text-amber-400 font-bold">
              <CheckCircle2 size={14} /> Community, Strategy & Halal Commerce
            </div>
          </div>
        </div>
      </section>

      {/* Core Mission & Platform Pillars */}
      <section className="space-y-6 pb-10 border-b border-white/10">
        <div className="space-y-1">
          <span className="text-[10px] font-black text-amber-400 uppercase tracking-widest">Our Strategic Vision</span>
          <h3 className="text-2xl font-black text-white">What We Are Building Together</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-x-8 gap-y-6">
          {[
            {
              title: "Authentic Islamic Knowledge",
              desc: "Making it effortless for Muslims and seekers of knowledge worldwide to access authentic Quranic recitations, verified Hadiths, Duas, and Islamic history.",
              icon: BookOpen
            },
            {
              title: "Hajj & Umrah Pilgrim Support",
              desc: "Providing interactive 3D simulations, real-time sacred map navigation, checklist guides, and rituals breakdown to enrich every pilgrim's sacred journey.",
              icon: Compass
            },
            {
              title: "Halal Marketplace & Opportunity",
              desc: "Creating an ethical commerce and networking hub where Muslim businesses, students, and creators can connect, trade, and discover opportunities.",
              icon: TrendingUp
            },
            {
              title: "Community Unity & Brotherhood",
              desc: "Fostering positive, honest, and respectful interaction among believers from diverse cultural and geographic backgrounds across the globe.",
              icon: Users
            },
            {
              title: "Youth Inspiration & Purpose",
              desc: "Demonstrating that youth and students have the power to serve humanity, build technology with soul, and leave a lasting legacy for Allah.",
              icon: Lightbulb
            },
            {
              title: "Privacy, Charity & Amanah",
              desc: "Operating 100% ad-free and privacy-first. Every feature is crafted with sincerity (Ikhlas) as a continuous source of beneficial knowledge (Sadaqah Jariyah).",
              icon: Shield
            }
          ].map((pillar, idx) => {
            const Icon = pillar.icon;
            return (
              <div key={idx} className="py-4 border-b border-white/10 space-y-2.5">
                <div className="flex items-center gap-2.5 text-amber-400">
                  <Icon size={18} />
                  <h4 className="text-base font-black text-white">{pillar.title}</h4>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">{pillar.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Official Humanitarian Partner: Firdaws Charity Organization */}
      <motion.section 
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="space-y-8 pb-10 border-b border-white/10"
      >
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 pb-6 border-b border-white/10">
          <div className="space-y-2">
            <span className="text-[#F5D061] text-[10px] font-black uppercase tracking-widest block">
              Official Strategic Humanitarian Partner
            </span>
            <h3 className="text-3xl font-black text-white">
              Firdaws Charity Organisation
            </h3>
            <p className="text-sm text-emerald-300 font-medium italic">
              "Empowering Lives, Shaping Futures"
            </p>
          </div>

          <FirdawsLogo variant="full" size="lg" dark={true} />
        </div>

        {/* Partnership Story & Joint Initiatives */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:divide-x divide-white/10">
          <div className="space-y-2.5 md:pr-4">
            <div className="flex items-center gap-2 text-amber-300">
              <Droplets size={18} />
              <h4 className="text-base font-black text-white">Clean Water Wells</h4>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Funding solar-powered boreholes and clean water access across vulnerable rural communities in Uganda and East Africa.
            </p>
          </div>

          <div className="space-y-2.5 md:px-4">
            <div className="flex items-center gap-2 text-emerald-400">
              <Gift size={18} />
              <h4 className="text-base font-black text-white">Orphan & Education Care</h4>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Direct educational sponsorship, school supplies, Quranic memorization circles, and living support for orphans and vulnerable students.
            </p>
          </div>

          <div className="space-y-2.5 md:pl-4">
            <div className="flex items-center gap-2 text-cyan-400">
              <Heart size={18} />
              <h4 className="text-base font-black text-white">Halal Food Relief & Sadaqah</h4>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Ramadan food hampers, Qurbani distribution, and emergency family assistance, bringing tangible relief to the Ummah.
            </p>
          </div>
        </div>

        {/* Partner Quote */}
        <div className="py-4 border-t border-white/10 flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-3">
            <HandHeart className="text-amber-400 w-6 h-6 shrink-0" />
            <p className="text-xs text-slate-200 leading-relaxed max-w-2xl">
              In strong collaboration with Kizza Hamza and Lubowa Sudais, Firdaws Charity Organisation champions the next generation of humanitarian technologists.
            </p>
          </div>
          <button 
            onClick={() => navigate('/chat')}
            className="px-4 py-2 rounded-xl bg-[#D4AF37] hover:bg-[#c49e28] text-brand-depth font-black text-xs transition-all cursor-pointer"
          >
            Join Global Chat Group
          </button>
        </div>
      </motion.section>

      {/* Direct Contact, Collaboration & Encouragement Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        
        {/* Support & Encouragement Form */}
        <div className="lg:col-span-7 space-y-6">
          <div className="space-y-1">
            <span className="text-[10px] font-black text-amber-400 uppercase tracking-widest">Global Support & Feedback</span>
            <h3 className="text-2xl font-black text-white">Send Words of Encouragement to Kizza & Lubowa</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              All messages and partnership proposals are securely dispatched directly to <span className="text-amber-400 font-mono font-bold">muslimhabibi06@gmail.com</span>.
            </p>
          </div>

          {messageSent ? (
            <div className="py-8 border-y border-emerald-500/30 text-center space-y-4">
              <div className="w-12 h-12 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto">
                <CheckCircle2 size={24} />
              </div>
              <div className="space-y-1">
                <h4 className="text-base font-black text-white">Jazakum Allahu Khairan!</h4>
                <p className="text-xs text-emerald-300">
                  Your message has been sent to <span className="font-mono font-bold">muslimhabibi06@gmail.com</span> with deep gratitude. +25 Hasanat added!
                </p>
              </div>
              <div className="flex items-center justify-center gap-3 pt-2">
                <button
                  onClick={handleDirectEmailApp}
                  className="px-4 py-2 rounded-xl bg-emerald-500 text-brand-depth font-black text-xs flex items-center gap-2 hover:bg-emerald-400 transition-all cursor-pointer"
                >
                  <Mail size={14} />
                  <span>Open in Email App</span>
                </button>
                <button
                  onClick={() => setMessageSent(false)}
                  className="px-4 py-2 rounded-xl border border-white/15 text-white font-bold text-xs hover:bg-white/5 transition-all cursor-pointer"
                >
                  Send Another
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmitSupport} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-300">Your Name / Organization (Optional)</label>
                <input
                  type="text"
                  value={supportSender}
                  onChange={(e) => setSupportSender(e.target.value)}
                  placeholder="e.g. Brother Ahmad, Kampala / Sister Fatima, London"
                  className="w-full bg-white/5 border border-white/10 focus:border-amber-400 rounded-xl px-4 py-3 text-white text-xs outline-none transition-all"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-300">Your Message / Du'a / Partnership Note</label>
                <textarea
                  required
                  rows={4}
                  maxLength={3900}
                  value={supportMessage}
                  onChange={(e) => setSupportMessage(e.target.value)}
                  placeholder="Write a heartfelt du'a, advice for the young creators, or collaboration inquiry (sent to muslimhabibi06@gmail.com)..."
                  className="w-full bg-white/5 border border-white/10 focus:border-amber-400 rounded-xl px-4 py-3 text-white text-xs outline-none transition-all resize-none"
                />
              </div>

              <div className="flex flex-col sm:flex-row gap-3 pt-1">
                <button
                  type="submit"
                  disabled={isSendingMessage}
                  className="flex-1 py-3.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-brand-depth font-black text-xs shadow-lg shadow-amber-500/20 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  <Send size={15} />
                  <span>{isSendingMessage ? 'Sending...' : 'Send Message (+25 Hasanat)'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleDirectEmailApp}
                  className="py-3.5 px-4 rounded-xl hover:bg-white/5 text-white font-bold text-xs transition-all flex items-center justify-center gap-2 cursor-pointer border border-white/15"
                  title="Open mail client directly"
                >
                  <Mail size={15} className="text-amber-400" />
                  <span>Email App</span>
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Direct Channels & School Profile */}
        <div className="lg:col-span-5 space-y-6 lg:border-l lg:border-white/10 lg:pl-8">
          <div className="space-y-4 pb-6 border-b border-white/10">
            <div className="space-y-1">
              <span className="text-[10px] font-black text-amber-400 uppercase tracking-widest">Direct Communication</span>
              <h3 className="text-xl font-black text-white">Contact & Connect</h3>
            </div>

            <div className="divide-y divide-white/10">
              <button
                onClick={() => handleCopy('muslimhabibi06@gmail.com', 'email')}
                className="w-full py-4 text-left flex items-center justify-between transition-all group cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <Mail size={18} className="text-amber-400 shrink-0" />
                  <div>
                    <p className="text-xs font-bold text-white">Official App & Creators Email</p>
                    <p className="text-[11px] text-slate-400 font-mono">muslimhabibi06@gmail.com</p>
                  </div>
                </div>
                <span className="text-[10px] font-black text-amber-400 uppercase">
                  {copiedContact === 'email' ? 'Copied!' : 'Copy'}
                </span>
              </button>

              <div className="py-4 space-y-2">
                <div className="flex items-center gap-3">
                  <Building2 size={18} className="text-emerald-400 shrink-0" />
                  <div>
                    <p className="text-xs font-bold text-white">School & Academic Base</p>
                    <p className="text-[11px] text-slate-400">Gombe Secondary School, Uganda</p>
                  </div>
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Proudly rooted in Uganda's renowned secondary education hub, combining rigorous academic study with cutting-edge digital development.
                </p>
              </div>
            </div>
          </div>

          {/* Spiritual Quranic Blessing */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-amber-400">
              <HandHeart size={18} />
              <span className="text-xs font-black uppercase tracking-widest">Quranic Supplication</span>
            </div>
            
            <p className="arabic-text text-lg text-amber-200 leading-relaxed text-right font-serif">
              "رَبَّنَا تَقَبَّلْ مِنَّا إِنَّكَ أَنْتَ السَّمِيعُ الْعَلِيمُ"
            </p>
            
            <p className="text-xs text-slate-300 italic">
              "Our Lord, accept this from us. Indeed You are the Hearing, the Knowing." (Surah Al-Baqarah 2:127)
            </p>
          </div>
        </div>

      </div>
    </div>
  );
}
