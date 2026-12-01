import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Baby, 
  Search, 
  Heart, 
  Sparkles, 
  BookOpen, 
  Check, 
  Share2, 
  Volume2, 
  Filter, 
  X,
  Star
} from 'lucide-react';
import { ISLAMIC_BABY_NAMES, BabyNameItem } from '../data/islamicBabyNamesData';
import { VoiceService } from '../services/voiceService';

interface BabyNamesViewProps {
  onBack?: () => void;
  addHasanat?: (amount: number) => void;
}

export default function BabyNamesView({ onBack, addHasanat }: BabyNamesViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGender, setSelectedGender] = useState<'all' | 'boy' | 'girl'>('all');
  const [quranicOnly, setQuranicOnly] = useState(false);
  const [selectedLetter, setSelectedLetter] = useState<string>('ALL');
  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('sanctuary_fav_baby_names');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [speakingId, setSpeakingId] = useState<string | null>(null);

  const toggleFavorite = (id: string) => {
    setFavorites(prev => {
      const next = prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id];
      localStorage.setItem('sanctuary_fav_baby_names', JSON.stringify(next));
      return next;
    });
    if (addHasanat && !favorites.includes(id)) {
      addHasanat(1);
    }
  };

  const handleSpeak = (name: string, arabic: string, id: string) => {
    if (speakingId === id) {
      VoiceService.stop();
      setSpeakingId(null);
      return;
    }
    setSpeakingId(id);
    if (arabic) {
      VoiceService.speakBoth(arabic, name, `baby-${id}`, () => setSpeakingId(null));
    } else {
      VoiceService.speakEnglish(name, `baby-${id}`, () => setSpeakingId(null));
    }
  };

  const handleCopy = (item: BabyNameItem) => {
    navigator.clipboard.writeText(`${item.name} (${item.arabic}) - ${item.meaning}. Origin: ${item.origin}`);
    setCopiedId(item.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Alphabet list for quick letter filtering
  const letters = ['ALL', ...Array.from(new Set(ISLAMIC_BABY_NAMES.map(n => n.name[0].toUpperCase()))).sort()];

  const filteredNames = useMemo(() => {
    return ISLAMIC_BABY_NAMES.filter(item => {
      const matchesGender = selectedGender === 'all' || item.gender === selectedGender;
      const matchesQuranic = !quranicOnly || item.isQuranic;
      const matchesLetter = selectedLetter === 'ALL' || item.name.toUpperCase().startsWith(selectedLetter);
      
      const q = searchQuery.toLowerCase().trim();
      const matchesQuery = !q || 
        item.name.toLowerCase().includes(q) ||
        item.arabic.includes(q) ||
        item.meaning.toLowerCase().includes(q) ||
        item.origin.toLowerCase().includes(q) ||
        item.pronunciation.toLowerCase().includes(q);

      return matchesGender && matchesQuranic && matchesLetter && matchesQuery;
    });
  }, [searchQuery, selectedGender, quranicOnly, selectedLetter]);

  const boyCount = ISLAMIC_BABY_NAMES.filter(n => n.gender === 'boy').length;
  const girlCount = ISLAMIC_BABY_NAMES.filter(n => n.gender === 'girl').length;

  return (
    <div className="space-y-8 max-w-7xl mx-auto px-2 sm:px-4 pb-20">
      {/* Header Section */}
      <div className="p-5 sm:p-7 rounded-3xl bg-gradient-to-br from-brand-sidebar/85 via-[#081a28]/80 to-brand-depth/95 border border-white/10 shadow-2xl space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="flex items-start sm:items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-brand-primary/15 flex items-center justify-center text-brand-primary shrink-0">
              <Baby size={26} />
            </div>
            <div>
              <p className="text-[11px] font-black uppercase tracking-[0.2em] text-brand-primary mb-1">
                {ISLAMIC_BABY_NAMES.length} Verified Names &bull; Boys ({boyCount}) &bull; Girls ({girlCount})
              </p>
              <h1 className="text-2xl sm:text-4xl font-black text-white tracking-tight">
                Sacred Islamic Baby Names
              </h1>
              <p className="text-xs sm:text-sm text-slate-400 max-w-xl font-medium mt-1">
                Prophetic, Quranic, and Sahaba names with authentic Arabic typography, noble meanings, and pronunciation guides.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 self-start md:self-auto">
            <button
              onClick={() => setQuranicOnly(!quranicOnly)}
              className={`px-4 py-2.5 rounded-xl border font-black text-xs uppercase tracking-wider transition-all cursor-pointer flex items-center gap-2 ${
                quranicOnly 
                  ? 'bg-amber-500/20 border-amber-400/50 text-amber-200' 
                  : 'bg-white/5 border-white/10 text-slate-400 hover:text-white'
              }`}
            >
              <BookOpen size={14} />
              <span>Quranic Names Only</span>
            </button>
          </div>
        </div>

        {/* Search Bar */}
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by English name, Arabic (مُحَمَّد), meaning, or Sahaba origin..."
            className="w-full pl-12 pr-10 py-3.5 bg-white/[0.04] border border-white/10 rounded-xl text-white placeholder-slate-500 text-sm focus:outline-none focus:border-brand-primary/50 transition-all"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
            >
              <X size={16} />
            </button>
          )}
        </div>

        {/* Gender Filter Underline Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10">
          <div className="flex items-center gap-6 overflow-x-auto scrollbar-none">
            {[
              { id: 'all', label: `All Names (${ISLAMIC_BABY_NAMES.length})` },
              { id: 'boy', label: `Boys (${boyCount})` },
              { id: 'girl', label: `Girls (${girlCount})` }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setSelectedGender(tab.id as any)}
                className={`pb-3 text-xs sm:text-sm font-black uppercase tracking-wider transition-all cursor-pointer border-b-2 whitespace-nowrap ${
                  selectedGender === tab.id
                    ? 'border-brand-primary text-brand-primary'
                    : 'border-transparent text-slate-400 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {favorites.length > 0 && (
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedGender('all');
                setSelectedLetter('ALL');
              }}
              className="pb-3 text-pink-300 text-xs font-bold flex items-center gap-1.5 cursor-pointer hover:text-pink-200"
            >
              <Heart size={14} className="fill-pink-400" />
              <span className="tabular-nums">{favorites.length} Saved</span>
            </button>
          )}
        </div>

        {/* Alphabet Letter Filter */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
          {letters.map((l) => (
            <button
              key={l}
              onClick={() => setSelectedLetter(l)}
              className={`px-2.5 py-1 rounded-lg text-xs font-black transition-all cursor-pointer shrink-0 ${
                selectedLetter === l
                  ? 'bg-brand-primary text-brand-depth'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              {l}
            </button>
          ))}
        </div>
      </div>

      {/* Grid of Baby Names */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <AnimatePresence>
          {filteredNames.map((item) => {
            const isFav = favorites.includes(item.id);
            const isBoy = item.gender === 'boy';

            return (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className={`p-5 rounded-2xl border flex flex-col justify-between space-y-3 group shadow-lg transition-colors ${
                  isBoy
                    ? 'bg-gradient-to-br from-[#0b1d2e]/85 via-brand-sidebar/75 to-brand-depth/90 border-sky-400/20 hover:border-sky-400/45'
                    : 'bg-gradient-to-br from-[#231224]/75 via-brand-sidebar/75 to-brand-depth/90 border-pink-400/20 hover:border-pink-400/45'
                }`}
              >
                <div className="space-y-3">
                  {/* Top Row: Transliteration + Arabic Typography */}
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className={`text-xl font-black tracking-tight ${isBoy ? 'text-sky-200' : 'text-pink-200'}`}>
                          {item.name}
                        </h3>
                        {item.isQuranic && (
                          <span className="text-[10px] font-black uppercase tracking-wider text-amber-300">
                            &bull; Quranic
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-400 font-mono mt-0.5">
                        {item.pronunciation}
                      </p>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="text-2xl font-serif font-black text-amber-300 font-arabic" dir="rtl">
                        {item.arabic}
                      </span>
                    </div>
                  </div>

                  {/* Meaning & Details */}
                  <div className="space-y-1">
                    <p className="text-xs font-bold text-slate-200 leading-relaxed">
                      <span className="text-slate-500 font-medium">Meaning: </span>
                      {item.meaning}
                    </p>
                    <p className="text-[11px] text-slate-400 font-medium">
                      <span className="text-slate-500">Origin: </span>
                      {item.origin}
                    </p>
                    {item.virtue && (
                      <p className="text-[11px] text-emerald-300/90 font-medium">
                        <span className="text-emerald-400/80">Virtue: </span>
                        {item.virtue}
                      </p>
                    )}
                  </div>
                </div>

                {/* Bottom Actions */}
                <div className="pt-2 flex items-center justify-between">
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleSpeak(item.name, item.arabic, item.id)}
                      className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
                      title="Pronounce Name"
                    >
                      <Volume2 size={15} className={speakingId === item.id ? 'text-emerald-400' : ''} />
                    </button>
                    <button
                      onClick={() => handleCopy(item)}
                      className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
                      title="Copy Name Details"
                    >
                      {copiedId === item.id ? <Check size={15} className="text-emerald-400" /> : <Share2 size={15} />}
                    </button>
                  </div>

                  <button
                    onClick={() => toggleFavorite(item.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                      isFav
                        ? 'text-pink-300 bg-pink-500/10'
                        : 'text-slate-400 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    <Heart size={14} className={isFav ? 'fill-pink-400 text-pink-400' : ''} />
                    <span>{isFav ? 'Saved' : 'Save'}</span>
                  </button>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {filteredNames.length === 0 && (
        <div className="text-center py-16 border-y border-white/10 space-y-3">
          <Baby size={36} className="text-slate-500 mx-auto opacity-50" />
          <h4 className="text-lg font-black text-white">No names match "{searchQuery}"</h4>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            Try adjusting your search query, selecting "All Names", or clearing the letter filters.
          </p>
          <button
            onClick={() => {
              setSearchQuery('');
              setSelectedGender('all');
              setSelectedLetter('ALL');
              setQuranicOnly(false);
            }}
            className="px-5 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white font-bold text-xs cursor-pointer"
          >
            Clear All Filters
          </button>
        </div>
      )}
    </div>
  );
}
