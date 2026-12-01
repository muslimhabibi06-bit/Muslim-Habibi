import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Heart, 
  Users, 
  Sparkles, 
  Volume2, 
  VolumeX, 
  Check, 
  Copy, 
  BookOpen, 
  Share2, 
  Search, 
  Filter, 
  Flame, 
  Bookmark, 
  RotateCcw,
  ShieldCheck,
  Languages,
  CheckCircle2
} from 'lucide-react';
import { ALL_ADHKAR_CATEGORIES, DhikrItem } from '../data/adhkarData.ts';
import { VoiceService, VoicePlaybackState } from '../services/voiceService.ts';
import duaTasbihBg from '../assets/images/resource_dua_tasbih_1795771956284.jpg';

interface MarriageDuasCategoryViewProps {
  addHasanat: (amount: number) => void;
  incrementDua: () => void;
  searchQuery?: string;
  initialSubCategory?: 'all' | 'seeking_marriage' | 'married_couples' | 'prophets_duas';
}

export interface MarriageDuaItemExtended extends DhikrItem {
  categoryType: 'seeking_marriage' | 'married_couples' | 'prophets_duas';
  categoryTitle: string;
  categoryArabic: string;
  hadithSource?: string;
}

export default function MarriageDuasCategoryView({
  addHasanat,
  incrementDua,
  searchQuery: externalQuery = '',
  initialSubCategory = 'all'
}: MarriageDuasCategoryViewProps) {
  const [selectedSubTab, setSelectedSubTab] = useState<'all' | 'seeking_marriage' | 'married_couples' | 'prophets_duas'>(initialSubCategory);
  const [internalSearch, setInternalSearch] = useState<string>('');
  const [completedMap, setCompletedMap] = useState<Record<string, boolean>>({});
  const [counterMap, setCounterMap] = useState<Record<string, number>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [fontSizeScale, setFontSizeScale] = useState<'sm' | 'md' | 'lg'>('md');
  const [showTransliteration, setShowTransliteration] = useState<boolean>(true);
  const [playbackState, setPlaybackState] = useState<VoicePlaybackState>(VoiceService.getState());

  // Extract relevant marriage and couple supplications
  const allDuas = useMemo<MarriageDuaItemExtended[]>(() => {
    const list: MarriageDuaItemExtended[] = [];

    const seekingCat = ALL_ADHKAR_CATEGORIES.find(c => c.id === 'seeking_marriage');
    if (seekingCat) {
      seekingCat.items.forEach(item => {
        list.push({
          ...item,
          categoryType: 'seeking_marriage',
          categoryTitle: 'Duas for Seeking a Righteous Spouse',
          categoryArabic: 'أدعية تيسير الزواج والزوج الصالح',
          hadithSource: item.english.includes('(') ? item.english.match(/\(([^)]+)\)/)?.[1] : 'Sunnah & Quran'
        });
      });
    }

    const marriedCat = ALL_ADHKAR_CATEGORIES.find(c => c.id === 'married_couples');
    if (marriedCat) {
      marriedCat.items.forEach(item => {
        list.push({
          ...item,
          categoryType: 'married_couples',
          categoryTitle: 'Duas for Married Couples & Peace Between Spouses',
          categoryArabic: 'أدعية المتزوجين والسكينة بين الزوجين',
          hadithSource: item.english.includes('(') ? item.english.match(/\(([^)]+)\)/)?.[1] : 'Sunnah & Hadith'
        });
      });
    }

    // Additional prophetic marriage & family gems
    const prophetsCat = ALL_ADHKAR_CATEGORIES.find(c => c.id === 'prophets_duas');
    if (prophetsCat) {
      const familyProphets = prophetsCat.items.filter(i => i.id === 'pd6' || i.id === 'pd8' || i.id === 'pd4');
      familyProphets.forEach(item => {
        list.push({
          ...item,
          categoryType: 'prophets_duas',
          categoryTitle: 'Prophetic Duas for Family & Provision',
          categoryArabic: 'أدعية الأنبياء للأهل والذرية والرزق',
          hadithSource: 'Holy Quran & Prophetic Sunnah'
        });
      });
    }

    return list;
  }, []);

  const query = (internalSearch || externalQuery).trim().toLowerCase();

  const filteredDuas = useMemo(() => {
    return allDuas.filter(item => {
      const matchesTab = selectedSubTab === 'all' || item.categoryType === selectedSubTab;
      if (!matchesTab) return false;
      if (!query) return true;

      return (
        item.arabic.includes(query) ||
        item.english.toLowerCase().includes(query) ||
        item.benefit.toLowerCase().includes(query) ||
        (item.transliteration && item.transliteration.toLowerCase().includes(query)) ||
        (item.hadithSource && item.hadithSource.toLowerCase().includes(query))
      );
    });
  }, [allDuas, selectedSubTab, query]);

  const handlePlayAudio = (dua: MarriageDuaItemExtended, e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (playbackState.isPlaying && playbackState.activeId === dua.id) {
      VoiceService.stop();
    } else {
      VoiceService.speakBoth(dua.arabic, dua.english, dua.id);
    }
  };

  const handleIncrement = (dua: MarriageDuaItemExtended, e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      try { navigator.vibrate(25); } catch {}
    }

    const cur = counterMap[dua.id] || 0;
    const next = cur + 1;
    const isFinished = next >= dua.targetCount;

    setCounterMap(prev => ({
      ...prev,
      [dua.id]: isFinished ? dua.targetCount : next
    }));

    if (isFinished && !completedMap[dua.id]) {
      setCompletedMap(prev => ({ ...prev, [dua.id]: true }));
      addHasanat(5);
      incrementDua();
    }
  };

  const handleCopy = (dua: MarriageDuaItemExtended, e?: React.MouseEvent) => {
    e?.stopPropagation();
    const text = `${dua.arabic}\n\n${dua.transliteration || ''}\n\n"${dua.english}"\n\nBenefit & Hadith: ${dua.benefit}\n(Habibi Sanctuary • Duas for Marriage)`;
    navigator.clipboard.writeText(text);
    setCopiedId(dua.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const fontClass = fontSizeScale === 'lg' ? 'text-3xl sm:text-4xl' : fontSizeScale === 'sm' ? 'text-xl sm:text-2xl' : 'text-2xl sm:text-3xl';

  return (
    <div className="space-y-8 animate-in fade-in duration-300 pb-20">
      {/* Atmospheric Hero */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-rose-950/60 via-[#081b28]/90 to-brand-depth/95 border border-rose-500/20 p-6 sm:p-8 shadow-2xl space-y-4">
        <img
          src={duaTasbihBg}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover opacity-20 pointer-events-none select-none"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-brand-depth/95 via-brand-depth/75 to-transparent pointer-events-none" />
        <div className="relative z-10 space-y-4">
          <p className="text-[11px] font-black uppercase tracking-[0.2em] text-pink-300 flex items-center gap-2">
            <Heart size={13} className="fill-pink-400/40 text-pink-400" />
            <span>Sacred Marital Bond &bull; Hadith &amp; Quranic Supplications</span>
          </p>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-5">
            <div className="space-y-2">
              <h2 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
                Duas for <span className="text-brand-primary">Marriage &amp; Spousal Harmony</span>
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 max-w-2xl font-light leading-relaxed">
                Authentic prayers from the Noble Quran and established Hadith collections (Bukhari, Muslim, Tirmidhi, Abu Dawud) for those seeking a righteous spouse, easing marital arrangements, and nurturing enduring love, affection (Mawaddah), and tranquility (Sakinah) in the home.
              </p>
            </div>

            <div className="flex items-center gap-3 shrink-0 px-4 py-3 rounded-2xl bg-black/35 border border-rose-400/20">
              <Users size={20} className="text-pink-400 shrink-0" />
              <div>
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Authentic Duas</p>
                <p className="text-lg font-black text-white tabular-nums">{allDuas.length} Supplications</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Subcategory Tabs & Search Controls */}
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4 p-4 rounded-2xl bg-gradient-to-r from-brand-sidebar/80 via-[#081b28]/75 to-brand-depth/90 border border-white/10 shadow-lg">
        {/* Underline Tabs */}
        <div className="flex gap-6 overflow-x-auto scrollbar-hide">
          {[
            { id: 'all', label: 'All Marriage Duas', count: allDuas.length, icon: Sparkles },
            { id: 'seeking_marriage', label: 'Seeking a Spouse', count: allDuas.filter(d => d.categoryType === 'seeking_marriage').length, icon: Heart },
            { id: 'married_couples', label: 'Spousal Love & Peace', count: allDuas.filter(d => d.categoryType === 'married_couples').length, icon: Users },
            { id: 'prophets_duas', label: 'Prophets on Family', count: allDuas.filter(d => d.categoryType === 'prophets_duas').length, icon: BookOpen }
          ].map(tab => {
            const Icon = tab.icon;
            const isSelected = selectedSubTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setSelectedSubTab(tab.id as any)}
                className={`pb-2.5 text-xs font-black whitespace-nowrap transition-all border-b-2 shrink-0 flex items-center gap-2 cursor-pointer ${
                  isSelected
                    ? 'border-brand-primary text-brand-primary'
                    : 'border-transparent text-slate-400 hover:text-white'
                }`}
              >
                <Icon size={14} />
                <span>{tab.label}</span>
                <span className="text-[11px] opacity-75 tabular-nums">({tab.count})</span>
              </button>
            );
          })}
        </div>

        {/* Controls: Search & Font Size */}
        <div className="flex items-center gap-3">
          <div className="relative flex-1 md:w-64">
            <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search marriage duas..."
              value={internalSearch}
              onChange={(e) => setInternalSearch(e.target.value)}
              className="w-full bg-white/[0.04] border border-white/10 rounded-xl pl-9 pr-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-brand-primary"
            />
          </div>

          <button
            onClick={() => setShowTransliteration(!showTransliteration)}
            className={`px-3 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
              showTransliteration ? 'bg-white/10 border-white/20 text-white' : 'bg-white/5 border-white/5 text-slate-500'
            }`}
            title="Toggle Transliteration"
          >
            Abc
          </button>

          <div className="flex items-center border-l border-white/10 pl-3 gap-1 text-xs font-bold text-slate-400">
            {(['sm', 'md', 'lg'] as const).map(s => (
              <button
                key={s}
                onClick={() => setFontSizeScale(s)}
                className={`px-2 py-1 rounded-lg transition-colors uppercase cursor-pointer ${fontSizeScale === s ? 'bg-brand-primary text-brand-depth font-black' : 'hover:text-white'}`}
              >
                {s === 'sm' ? 'A-' : s === 'md' ? 'A' : 'A+'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Duas Atmospheric Card Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <AnimatePresence>
          {filteredDuas.map((dua, index) => {
            const count = counterMap[dua.id] || 0;
            const isCompleted = completedMap[dua.id] || count >= dua.targetCount;
            const isPlaying = playbackState.isPlaying && playbackState.activeId === dua.id;

            return (
              <motion.div
                key={dua.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2, delay: index * 0.03 }}
                className={`p-5 sm:p-6 rounded-2xl border flex flex-col justify-between group shadow-xl transition-all ${
                  isCompleted
                    ? 'bg-gradient-to-br from-emerald-950/60 via-[#081b28]/85 to-brand-depth/95 border-emerald-500/35'
                    : 'bg-gradient-to-br from-brand-sidebar/80 via-[#081b28]/75 to-brand-depth/90 border-white/10 hover:border-rose-400/35'
                }`}
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-3">
                    <span className={`text-[10px] font-black uppercase tracking-wider flex items-center gap-1.5 ${
                      dua.categoryType === 'seeking_marriage'
                        ? 'text-pink-300'
                        : dua.categoryType === 'married_couples'
                        ? 'text-rose-300'
                        : 'text-amber-300'
                    }`}>
                      {dua.categoryType === 'seeking_marriage' ? <Heart size={12} className="fill-current" /> : <Users size={12} />}
                      <span>{dua.categoryType === 'seeking_marriage' ? 'Seeking a Spouse' : dua.categoryType === 'married_couples' ? 'Spousal Harmony' : 'Prophetic Gem'}</span>
                    </span>

                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-mono font-bold text-slate-400 tabular-nums">
                        {count} / {dua.targetCount}x
                      </span>
                      {isCompleted && (
                        <span className="flex items-center gap-1 text-emerald-400 text-[10px] font-bold">
                          <CheckCircle2 size={14} /> Done
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Arabic Calligraphy */}
                  <div className="py-2 text-right">
                    <p className={`font-arabic font-bold text-slate-100 leading-loose select-all ${fontClass}`} dir="rtl">
                      {dua.arabic}
                    </p>
                  </div>

                  {/* Transliteration */}
                  {showTransliteration && dua.transliteration && (
                    <p className="text-xs sm:text-sm text-pink-200/90 italic font-medium leading-relaxed">
                      "{dua.transliteration}"
                    </p>
                  )}

                  {/* English Translation */}
                  <p className="text-xs sm:text-sm text-slate-200 font-normal leading-relaxed">
                    {dua.english}
                  </p>

                  {/* Benefit & Sunnah Source Context */}
                  {dua.benefit && (
                    <div className="pt-2 border-t border-white/5 space-y-1">
                      <p className="text-[10px] font-black uppercase tracking-wider text-pink-400 flex items-center gap-1.5">
                        <ShieldCheck size={12} />
                        <span>Virtue & Hadith Context</span>
                      </p>
                      <p className="text-[11px] text-slate-400 leading-normal">
                        {dua.benefit}
                      </p>
                    </div>
                  )}
                </div>

                {/* Bottom Action Footer */}
                <div className="pt-5 mt-4 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={(e) => handlePlayAudio(dua, e)}
                      className={`p-2 rounded-lg transition-all cursor-pointer ${
                        isPlaying
                          ? 'bg-pink-500 text-white'
                          : 'text-slate-300 hover:text-white hover:bg-white/10'
                      }`}
                      title={isPlaying ? 'Stop Audio' : 'Listen with Audio Recitation'}
                    >
                      {isPlaying ? <VolumeX size={15} /> : <Volume2 size={15} />}
                    </button>

                    <button
                      onClick={(e) => handleCopy(dua, e)}
                      className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-all cursor-pointer"
                      title="Copy Supplication"
                    >
                      {copiedId === dua.id ? <Check size={15} className="text-emerald-400" /> : <Copy size={15} />}
                    </button>

                    {count > 0 && (
                      <button
                        onClick={() => setCounterMap(prev => ({ ...prev, [dua.id]: 0 }))}
                        className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-all cursor-pointer"
                        title="Reset Counter"
                      >
                        <RotateCcw size={14} />
                      </button>
                    )}
                  </div>

                  <button
                    onClick={(e) => handleIncrement(dua, e)}
                    className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider flex items-center gap-2 transition-all active:scale-95 cursor-pointer tabular-nums ${
                      isCompleted
                        ? 'bg-emerald-500/15 text-emerald-300'
                        : 'bg-brand-primary text-brand-depth hover:opacity-90'
                    }`}
                  >
                    <Flame size={14} />
                    <span>{isCompleted ? 'Recited ✓' : `Tap (${count}/${dua.targetCount})`}</span>
                  </button>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {filteredDuas.length === 0 && (
        <div className="text-center py-16 rounded-3xl bg-gradient-to-br from-brand-sidebar/80 via-[#081b28]/75 to-brand-depth/90 border border-white/10 space-y-3 shadow-xl">
          <Heart size={36} className="mx-auto text-slate-600" />
          <p className="text-base font-bold text-white">No marriage supplications matched your search</p>
          <p className="text-xs text-slate-500">Try clearing your search query or selecting "All Marriage Duas"</p>
        </div>
      )}
    </div>
  );
}
