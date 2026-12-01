import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Sparkles,
  Moon,
  Sun,
  Palette,
  CheckCircle2,
  Sliders,
  Eye,
  Heart,
  Compass,
  Waves,
  RefreshCw,
  Plus,
  Trash2,
  Share2,
  Copy,
  Check,
  ArrowLeft,
  Volume2,
  BookOpen,
  Radio,
  Flame,
  Shield,
  HelpCircle,
  Wand2,
  Layers,
  ChevronRight,
  Zap,
  Info
} from 'lucide-react';
import {
  CURATED_THEMES,
  SPIRITUAL_MOODS,
  ThemeService,
  SpiritualTheme,
  CustomThemeConfig,
  SpiritualMoodOption
} from '../services/themeService.ts';
import islamicGeometryBg from '../assets/images/resource_islamic_geometry_1795771957337.jpg';

interface ThemeCustomizerViewProps {
  theme: string;
  setTheme: (val: string) => void;
  onBack?: () => void;
}

const PRESET_ACCENT_COLORS = [
  { name: 'Imperial Desert Gold', hex: '#d4af37' },
  { name: 'Aloha Bronze Gold', hex: '#c58f54' },
  { name: 'Imperial Emerald', hex: '#10b981' },
  { name: 'Makkah Amber', hex: '#f59e0b' },
  { name: 'Sultani Sapphire', hex: '#38bdf8' },
  { name: 'Velvet Kiswah Rose', hex: '#fb7185' },
  { name: 'Celestial Lavender', hex: '#a855f7' },
  { name: 'Fajr Dawn Coral', hex: '#fb923c' },
  { name: 'Sham Olive Sage', hex: '#84cc16' },
  { name: 'Samarkand Turquoise', hex: '#06b6d4' },
  { name: 'Al-Aqsa Pure Gold', hex: '#eab308' },
  { name: 'Andalusian Crimson', hex: '#e11d48' },
  { name: 'Royal Violet', hex: '#8b5cf6' }
];

const PRESET_DEPTH_COLORS = [
  { name: 'Aloha Night Obsidian', hex: '#0b1a28' },
  { name: 'Oceanic Obsidian', hex: '#0a1c2a' },
  { name: 'Imperial Forest', hex: '#041913' },
  { name: 'Desert Night', hex: '#170f06' },
  { name: 'Sapphire Abyss', hex: '#061022' },
  { name: 'Kiswah Velvet', hex: '#19050d' },
  { name: 'Ethereal Violet Night', hex: '#090314' },
  { name: 'Dawn Horizon', hex: '#180a06' },
  { name: 'Olive Midnight', hex: '#0d1506' },
  { name: 'Pure Obsidian Slate', hex: '#090d12' }
];

export default function ThemeCustomizerView({
  theme,
  setTheme,
  onBack
}: ThemeCustomizerViewProps) {
  // Tab: 'curated' | 'mood' | 'builder' | 'saved'
  const [activeStudioTab, setActiveStudioTab] = useState<'curated' | 'mood' | 'builder' | 'saved'>('curated');

  // Category filter for curated themes
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  // Selected spiritual mood
  const [selectedMood, setSelectedMood] = useState<SpiritualMoodOption | null>(SPIRITUAL_MOODS[0]);

  // Saved custom themes
  const [savedThemes, setSavedThemes] = useState<CustomThemeConfig[]>(() => {
    return ThemeService.getSavedCustomThemes();
  });

  // Active custom config
  const [activeCustomConfig, setActiveCustomConfig] = useState<CustomThemeConfig | null>(() => {
    return ThemeService.getActiveCustomThemeData();
  });

  // Custom theme builder form state
  const [customForm, setCustomForm] = useState<CustomThemeConfig>(() => {
    if (activeCustomConfig) return activeCustomConfig;
    return {
      id: `custom_${Date.now()}`,
      name: 'My Spiritual Sanctuary',
      arabicTitle: 'واحتي الروحية',
      moodDescription: 'Personalized sacred atmosphere crafted for contemplation.',
      primary: '#c58f54',
      secondary: '#1b4d6e',
      accent: '#e2b789',
      depth: '#0a1c2a',
      sidebar: '#06121c',
      glowIntensity: 'radiant',
      patternType: 'star_quds',
      glassOpacity: 0.12,
      createdAt: Date.now()
    };
  });

  // Copied state indicator
  const [copiedCode, setCopiedCode] = useState(false);
  const [appliedNotification, setAppliedNotification] = useState<string | null>(null);

  // Interactive Tasbih preview counter
  const [previewDhikrCount, setPreviewDhikrCount] = useState<number>(33);
  const [previewDhikrPhrase, setPreviewDhikrPhrase] = useState<string>('سُبْحَانَ اللَّهِ');

  // Active preview theme state for the interactive canvas
  const currentThemeData = CURATED_THEMES.find(t => t.id === theme) || CURATED_THEMES[0];

  const handleApplyCuratedTheme = (themeId: string) => {
    setTheme(themeId);
    ThemeService.applyTheme(themeId);
    const selected = CURATED_THEMES.find(t => t.id === themeId);
    if (selected) {
      triggerAppliedToast(`Atmosphere set to: ${selected.name} (${selected.arabicTitle})`);
    }
  };

  const handleApplyMoodTheme = (mood: SpiritualMoodOption) => {
    setSelectedMood(mood);
    handleApplyCuratedTheme(mood.recommendedThemeId);
  };

  const handleSaveAndApplyCustomTheme = () => {
    const newConfig: CustomThemeConfig = {
      ...customForm,
      id: customForm.id.startsWith('custom_') ? customForm.id : `custom_${Date.now()}`,
      createdAt: Date.now()
    };

    ThemeService.saveCustomTheme(newConfig);
    setSavedThemes(ThemeService.getSavedCustomThemes());
    setActiveCustomConfig(newConfig);

    setTheme('custom');
    ThemeService.applyTheme('custom', newConfig);
    triggerAppliedToast(`Custom theme "${newConfig.name}" saved and applied!`);
  };

  const handleApplySavedCustom = (config: CustomThemeConfig) => {
    setActiveCustomConfig(config);
    setCustomForm(config);
    setTheme('custom');
    ThemeService.applyTheme('custom', config);
    triggerAppliedToast(`Applied custom preset: ${config.name}`);
  };

  const handleDeleteSavedCustom = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm('Are you sure you want to delete this custom theme preset?')) {
      ThemeService.deleteCustomTheme(id);
      setSavedThemes(ThemeService.getSavedCustomThemes());
      if (theme === 'custom' && activeCustomConfig?.id === id) {
        handleApplyCuratedTheme('aloha');
      }
    }
  };

  const triggerAppliedToast = (msg: string) => {
    setAppliedNotification(msg);
    setTimeout(() => {
      setAppliedNotification(null);
    }, 4000);
  };

  const copyThemeShareCode = () => {
    const configToShare = theme === 'custom' && activeCustomConfig 
      ? activeCustomConfig 
      : currentThemeData;
    
    navigator.clipboard.writeText(JSON.stringify(configToShare, null, 2));
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2500);
  };

  const randomizeCustomPalette = () => {
    const randomAccent = PRESET_ACCENT_COLORS[Math.floor(Math.random() * PRESET_ACCENT_COLORS.length)];
    const randomDepth = PRESET_DEPTH_COLORS[Math.floor(Math.random() * PRESET_DEPTH_COLORS.length)];
    
    setCustomForm(prev => ({
      ...prev,
      primary: randomAccent.hex,
      accent: randomAccent.hex,
      depth: randomDepth.hex,
      sidebar: '#050a0f'
    }));
  };

  const filteredCuratedThemes = selectedCategory === 'all'
    ? CURATED_THEMES
    : CURATED_THEMES.filter(t => t.category === selectedCategory);

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-24 animate-in fade-in duration-500">
      
      {/* Toast Notification Banner */}
      <AnimatePresence>
        {appliedNotification && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className="fixed top-6 right-6 z-50 p-4 rounded-2xl bg-brand-primary text-black font-bold text-xs shadow-2xl shadow-brand-primary/40 flex items-center gap-3 border border-white/20"
          >
            <Sparkles size={18} className="animate-spin" />
            <span>{appliedNotification}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 1. HERO HEADER: SANCTUARY THEME & SPIRITUAL ATMOSPHERE STUDIO */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-sidebar/90 via-[#081b28]/85 to-brand-depth/95 border border-white/10 p-6 sm:p-8 shadow-2xl space-y-5">
        <img
          src={islamicGeometryBg}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover opacity-15 pointer-events-none select-none"
        />
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            {onBack && (
              <button
                onClick={onBack}
                className="min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center text-slate-300 hover:text-white bg-black/30 border border-white/15 hover:border-brand-primary transition-all cursor-pointer shrink-0"
                title="Return to Previous Screen"
              >
                <ArrowLeft size={18} />
              </button>
            )}

            <div className="space-y-1.5">
              <div className="flex items-center gap-2 flex-wrap text-xs text-slate-400">
                <Palette size={13} className="text-brand-primary" />
                <span className="font-semibold text-brand-primary">Spiritual Aesthetics &amp; Atmosphere Studio</span>
                <span aria-hidden="true">·</span>
                <span>Active: <strong className="text-white">{theme === 'custom' ? 'Custom Studio Palette' : currentThemeData.name}</strong></span>
              </div>
              <h1 className="text-2xl sm:text-4xl font-black text-white tracking-tight text-balance">
                Sanctuary Theme Customizer
              </h1>
              <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
                Personalize your digital sanctuary with curated Islamic spiritual palettes or design a bespoke aesthetic reflecting your heart's mood.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 w-full md:w-auto shrink-0 flex-wrap">
            <button
              onClick={copyThemeShareCode}
              className="flex-1 md:flex-initial py-2.5 px-4 rounded-xl bg-black/30 border border-white/15 hover:border-brand-primary text-slate-200 hover:text-white text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer whitespace-nowrap"
              title="Copy Theme Configuration JSON"
            >
              {copiedCode ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
              <span>{copiedCode ? 'Palette Copied!' : 'Share Theme'}</span>
            </button>

            <button
              onClick={() => handleApplyCuratedTheme('aloha')}
              className="flex-1 md:flex-initial py-2.5 px-4 rounded-xl bg-black/30 border border-white/15 hover:border-brand-primary text-slate-300 hover:text-white text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer whitespace-nowrap"
              title="Reset to Aloha Oceanic Gold default"
            >
              <RefreshCw size={14} />
              <span>Reset Default</span>
            </button>
          </div>
        </div>

        {/* Sacred Quote Callout */}
        <div className="relative z-10 pt-4 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-300 font-serif italic">
          <span>«إِنَّ اللَّهَ جَمِيلٌ يُحِبُّ الْجَمَالَ» — «Indeed, Allah is Beautiful and He loves beauty.» (Sahih Muslim)</span>
          <span className="text-xs font-sans text-brand-primary not-italic font-medium">Instant Live Re-skinning</span>
        </div>
      </div>

      {/* 2. STUDIO NAVIGATION TABS */}
      <div className="flex border-b border-white/10 gap-6 overflow-x-auto scrollbar-none font-sans">
        {[
          { id: 'curated', label: 'Curated Palettes', icon: Sparkles, count: CURATED_THEMES.length },
          { id: 'mood', label: 'Mood Matcher', icon: Heart, count: SPIRITUAL_MOODS.length },
          { id: 'builder', label: 'Custom Studio', icon: Sliders },
          { id: 'saved', label: 'Saved Presets', icon: Layers, count: savedThemes.length }
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeStudioTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveStudioTab(tab.id as any)}
              className={`min-h-[44px] pb-3 border-b-2 text-xs font-bold flex items-center gap-2 transition-all cursor-pointer shrink-0 whitespace-nowrap ${
                isActive
                  ? 'border-brand-primary text-brand-primary'
                  : 'border-transparent text-slate-400 hover:text-white'
              }`}
            >
              <Icon size={14} />
              <span>{tab.label}</span>
              {tab.count !== undefined && (
                <span className="text-xs font-mono tabular-nums opacity-70">({tab.count})</span>
              )}
            </button>
          );
        })}
      </div>

      {/* ------------------------------------------------------------------ */}
      {/* TAB 1: CURATED SPIRITUAL THEMES */}
      {/* ------------------------------------------------------------------ */}
      {activeStudioTab === 'curated' && (
        <div className="space-y-6 animate-in fade-in duration-300">
          
          {/* Category Filter Bar */}
          <div className="flex items-center gap-4 overflow-x-auto pb-2 border-b border-white/10 scrollbar-none">
            {[
              { id: 'all', label: 'All Palettes' },
              { id: 'light', label: 'Lighter & Cool' },
              { id: 'tranquility', label: 'Peace & Tranquility' },
              { id: 'devotion', label: 'Devotion & Sacred' },
              { id: 'focus', label: 'Solitude & Night' },
              { id: 'dawn', label: 'Dawn & Barakah' },
              { id: 'heritage', label: 'Islamic Heritage' }
            ].map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`py-2 px-1 border-b-2 text-xs font-bold whitespace-nowrap transition-all cursor-pointer shrink-0 ${
                  selectedCategory === cat.id
                    ? 'border-brand-primary text-white'
                    : 'border-transparent text-slate-400 hover:text-white'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {/* Curated Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredCuratedThemes.map((item) => {
              const isSelected = theme === item.id;
              return (
                <div
                  key={item.id}
                  onClick={() => handleApplyCuratedTheme(item.id)}
                  className={`p-5 rounded-2xl bg-gradient-to-br from-brand-sidebar/85 via-[#081b28]/80 to-brand-depth/95 border transition-all flex flex-col justify-between gap-4 group cursor-pointer shadow-xl ${
                    isSelected
                      ? 'border-brand-primary ring-1 ring-brand-primary/35'
                      : 'border-white/10 hover:border-brand-primary/35'
                  }`}
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-400 capitalize">
                        {item.category}
                      </span>
                      {isSelected ? (
                        <span className="text-brand-primary font-bold flex items-center gap-1">
                          <CheckCircle2 size={13} /> Active Atmosphere
                        </span>
                      ) : (
                        <span className="text-slate-500 group-hover:text-white transition-colors flex items-center gap-1">
                          Apply <ChevronRight size={12} />
                        </span>
                      )}
                    </div>

                    <div>
                      <div className="flex items-baseline justify-between gap-2">
                        <h3 className="text-lg font-black text-white group-hover:text-brand-primary transition-colors">
                          {item.name}
                        </h3>
                        <span className="arabic-text text-base font-bold text-amber-300/90">
                          {item.arabicTitle}
                        </span>
                      </div>
                      <p className="text-xs text-brand-primary font-bold mt-0.5">
                        {item.mood}
                      </p>
                      <p className="text-xs text-slate-300 mt-1.5 line-clamp-2 leading-relaxed">
                        {item.moodDescription}
                      </p>
                    </div>
                  </div>

                  {/* Palette Swatches Row */}
                  <div className="space-y-2.5 pt-2">
                    <div className="flex items-center gap-2">
                      <div
                        className="w-7 h-7 rounded-lg border border-white/20 flex items-center justify-center text-white"
                        style={{ backgroundColor: item.colors.primary }}
                        title={`Primary Accent: ${item.colors.primary}`}
                      >
                        <Sparkles size={11} />
                      </div>
                      <div
                        className="w-7 h-7 rounded-lg border border-white/20 flex items-center justify-center text-white"
                        style={{ backgroundColor: item.colors.secondary }}
                        title={`Secondary Hue: ${item.colors.secondary}`}
                      >
                        <Waves size={11} />
                      </div>
                      <div
                        className="w-7 h-7 rounded-lg border border-white/20 flex items-center justify-center text-white"
                        style={{ backgroundColor: item.colors.depth }}
                        title={`Background Depth: ${item.colors.depth}`}
                      >
                        <Moon size={11} />
                      </div>

                      <span className="ml-auto font-mono text-xs tabular-nums text-slate-400">
                        {item.colors.primary}
                      </span>
                    </div>

                    <p className="text-xs font-serif italic text-slate-400 line-clamp-2">
                      {item.reflection}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------------ */}
      {/* TAB 2: SPIRITUAL HEART STATE & MOOD MATCHER */}
      {/* ------------------------------------------------------------------ */}
      {activeStudioTab === 'mood' && (
        <div className="space-y-6 animate-in fade-in duration-300">
          <div className="pb-4 border-b border-white/10 space-y-1.5">
            <h3 className="text-base font-black text-white flex items-center gap-2">
              <Heart size={18} className="text-brand-primary" /> How is your heart feeling today?
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed max-w-2xl">
              Select your current spiritual intention or emotional state. Sanctuary will harmonize your atmosphere with colors and verses chosen to comfort, elevate, and inspire your soul.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {SPIRITUAL_MOODS.map((mood) => {
              const isMoodSelected = selectedMood?.id === mood.id;
              const matchingTheme = CURATED_THEMES.find(t => t.id === mood.recommendedThemeId);

              return (
                <div
                  key={mood.id}
                  onClick={() => handleApplyMoodTheme(mood)}
                  className={`p-5 rounded-2xl bg-gradient-to-br from-brand-sidebar/85 via-[#081b28]/80 to-brand-depth/95 border transition-all flex flex-col justify-between gap-4 cursor-pointer shadow-xl ${
                    isMoodSelected
                      ? 'border-brand-primary ring-1 ring-brand-primary/35'
                      : 'border-white/10 hover:border-brand-primary/35'
                  }`}
                >
                  <div className="flex items-start gap-4">
                    <div className="text-2xl pt-0.5 shrink-0">
                      {mood.icon}
                    </div>

                    <div className="space-y-1 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <h4 className="text-base font-black text-white">{mood.label}</h4>
                        {theme === mood.recommendedThemeId && (
                          <span className="text-emerald-400 text-xs font-bold">Active</span>
                        )}
                      </div>
                      <p className="arabic-text text-sm font-bold text-amber-300/80">
                        {mood.arabicLabel}
                      </p>
                      <p className="text-xs text-slate-300 leading-relaxed mt-1">
                        {mood.description}
                      </p>
                    </div>
                  </div>

                  <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2 text-slate-400">
                      <span>Recommended:</span>
                      <span className="font-bold text-brand-primary">{matchingTheme?.name}</span>
                    </div>

                    <button
                      type="button"
                      className="px-4 py-1.5 bg-brand-primary text-black font-black text-xs rounded-lg transition-all hover:brightness-110 cursor-pointer whitespace-nowrap self-start sm:self-auto"
                    >
                      Apply Mood
                    </button>
                  </div>

                  {/* Quranic Reflection Verse */}
                  <p className="text-xs font-serif italic text-amber-200/80 pt-2 border-t border-white/5">
                    {mood.quranVerse}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------------ */}
      {/* TAB 3: CUSTOM PALETTE STUDIO / COLOR MIXER */}
      {/* ------------------------------------------------------------------ */}
      {activeStudioTab === 'builder' && (
        <div className="space-y-8 animate-in fade-in duration-300">
          
          <div className="rounded-3xl bg-gradient-to-br from-brand-sidebar/90 via-[#081b28]/85 to-brand-depth/95 border border-white/10 p-6 sm:p-8 shadow-2xl space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-lg font-black text-white flex items-center gap-2">
                  <Sliders size={18} className="text-brand-primary" /> Personalized Palette Mixer
                </h3>
                <p className="text-xs text-slate-300">
                  Select bespoke colors for your primary brand illumination, midnight background depth, and glass panels.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={randomizeCustomPalette}
                  className="px-3 py-2 bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer"
                >
                  <Wand2 size={14} className="text-amber-400" /> Randomize Harmony
                </button>

                <button
                  type="button"
                  onClick={handleSaveAndApplyCustomTheme}
                  className="px-5 py-2 bg-brand-primary text-black font-black text-xs uppercase tracking-wider rounded-xl shadow-lg shadow-brand-primary/30 transition-all hover:scale-105 cursor-pointer"
                >
                  Save & Apply Custom Theme
                </button>
              </div>
            </div>

            {/* Custom Theme Name Input */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                  Custom Preset Title
                </label>
                <input
                  type="text"
                  value={customForm.name || ''}
                  onChange={(e) => setCustomForm({ ...customForm, name: e.target.value })}
                  placeholder="e.g. My Tahajjud Oasis"
                  className="w-full bg-black/50 border border-white/15 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-brand-primary"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                  Arabic Aesthetic Name (Optional)
                </label>
                <input
                  type="text"
                  value={customForm.arabicTitle || ''}
                  onChange={(e) => setCustomForm({ ...customForm, arabicTitle: e.target.value })}
                  placeholder="e.g. واحة التهجد"
                  className="w-full bg-black/50 border border-white/15 rounded-xl px-4 py-2.5 text-xs text-white arabic-text focus:outline-none focus:border-brand-primary"
                />
              </div>
            </div>

            {/* 1. Primary Accent Color Mixer */}
            <div className="space-y-3 pt-4 border-t border-white/10">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full" style={{ backgroundColor: customForm.primary || '#c58f54' }} />
                  Primary Brand Illumination Color
                </label>
                <span className="font-mono text-xs text-slate-400 bg-black/40 px-2 py-0.5 rounded border border-white/5">
                  {customForm.primary || '#c58f54'}
                </span>
              </div>

              {/* Preset Swatches */}
              <div className="flex items-center gap-2 flex-wrap">
                {PRESET_ACCENT_COLORS.map((col) => (
                  <button
                    key={col.hex}
                    type="button"
                    onClick={() => setCustomForm({ ...customForm, primary: col.hex, accent: col.hex })}
                    className={`w-9 h-9 rounded-xl border transition-all cursor-pointer relative flex items-center justify-center ${
                      (customForm.primary || '').toLowerCase() === col.hex.toLowerCase()
                        ? 'ring-2 ring-white scale-110 border-white'
                        : 'border-white/10 hover:scale-105'
                    }`}
                    style={{ backgroundColor: col.hex }}
                    title={col.name}
                  >
                    {(customForm.primary || '').toLowerCase() === col.hex.toLowerCase() && (
                      <Check size={14} className="text-black" />
                    )}
                  </button>
                ))}

                {/* Custom Color Input */}
                <div className="flex items-center gap-2 ml-auto">
                  <span className="text-[10px] font-bold text-slate-400">Custom:</span>
                  <input
                    type="color"
                    value={customForm.primary || '#c58f54'}
                    onChange={(e) => setCustomForm({ ...customForm, primary: e.target.value, accent: e.target.value })}
                    className="w-9 h-9 bg-transparent border-0 rounded cursor-pointer"
                  />
                </div>
              </div>
            </div>

            {/* 2. Secondary Supporting Hue */}
            <div className="space-y-3 pt-4 border-t border-white/10">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full" style={{ backgroundColor: customForm.secondary || '#1b4d6e' }} />
                  Secondary Glow & Ambient Hue
                </label>
                <span className="font-mono text-xs text-slate-400 bg-black/40 px-2 py-0.5 rounded border border-white/5">
                  {customForm.secondary || '#1b4d6e'}
                </span>
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                {PRESET_ACCENT_COLORS.map((col) => (
                  <button
                    key={col.hex}
                    type="button"
                    onClick={() => setCustomForm({ ...customForm, secondary: col.hex })}
                    className={`w-9 h-9 rounded-xl border transition-all cursor-pointer relative flex items-center justify-center ${
                      (customForm.secondary || '').toLowerCase() === col.hex.toLowerCase()
                        ? 'ring-2 ring-white scale-110 border-white'
                        : 'border-white/10 hover:scale-105'
                    }`}
                    style={{ backgroundColor: col.hex }}
                    title={col.name}
                  >
                    {(customForm.secondary || '').toLowerCase() === col.hex.toLowerCase() && (
                      <Check size={14} className="text-black" />
                    )}
                  </button>
                ))}

                <div className="flex items-center gap-2 ml-auto">
                  <span className="text-[10px] font-bold text-slate-400">Custom:</span>
                  <input
                    type="color"
                    value={customForm.secondary || '#1b4d6e'}
                    onChange={(e) => setCustomForm({ ...customForm, secondary: e.target.value })}
                    className="w-9 h-9 bg-transparent border-0 rounded cursor-pointer"
                  />
                </div>
              </div>
            </div>

            {/* 3. Midnight Background Depth */}
            <div className="space-y-3 pt-4 border-t border-white/10">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full" style={{ backgroundColor: customForm.depth || '#0a1c2a' }} />
                  Midnight Background Depth Tone
                </label>
                <span className="font-mono text-xs text-slate-400 bg-black/40 px-2 py-0.5 rounded border border-white/5">
                  {customForm.depth || '#0a1c2a'}
                </span>
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                {PRESET_DEPTH_COLORS.map((col) => (
                  <button
                    key={col.hex}
                    type="button"
                    onClick={() => setCustomForm({ ...customForm, depth: col.hex })}
                    className={`w-9 h-9 rounded-xl border transition-all cursor-pointer relative flex items-center justify-center ${
                      (customForm.depth || '').toLowerCase() === col.hex.toLowerCase()
                        ? 'ring-2 ring-white scale-110 border-white'
                        : 'border-white/10 hover:scale-105'
                    }`}
                    style={{ backgroundColor: col.hex }}
                    title={col.name}
                  >
                    {(customForm.depth || '').toLowerCase() === col.hex.toLowerCase() && (
                      <Check size={14} className="text-white" />
                    )}
                  </button>
                ))}

                <div className="flex items-center gap-2 ml-auto">
                  <span className="text-[10px] font-bold text-slate-400">Custom:</span>
                  <input
                    type="color"
                    value={customForm.depth || '#0a1c2a'}
                    onChange={(e) => setCustomForm({ ...customForm, depth: e.target.value })}
                    className="w-9 h-9 bg-transparent border-0 rounded cursor-pointer"
                  />
                </div>
              </div>
            </div>

            {/* 4. Glow Intensity & Pattern Style */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-white/10">
              <div className="space-y-2">
                <label className="text-xs font-bold text-white uppercase tracking-wider">
                  Spiritual Aura & Glow Intensity
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {(['subtle', 'balanced', 'radiant', 'celestial'] as const).map((intensity) => (
                    <button
                      key={intensity}
                      type="button"
                      onClick={() => setCustomForm({ ...customForm, glowIntensity: intensity })}
                      className={`py-2 rounded-xl text-[10px] font-black uppercase transition-all cursor-pointer ${
                        customForm.glowIntensity === intensity
                          ? 'bg-brand-primary text-black font-black shadow-md'
                          : 'bg-white/5 text-slate-400 hover:text-white'
                      }`}
                    >
                      {intensity}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-white uppercase tracking-wider">
                  Islamic Pattern Subtle Overlay
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {[
                    { id: 'star_quds', label: 'Al-Quds' },
                    { id: 'arabesque', label: 'Arabesque' },
                    { id: 'mashrabiya', label: 'Mashrabiya' },
                    { id: 'minimal', label: 'Minimal' }
                  ].map((pat) => (
                    <button
                      key={pat.id}
                      type="button"
                      onClick={() => setCustomForm({ ...customForm, patternType: pat.id as any })}
                      className={`py-2 rounded-xl text-[10px] font-black uppercase transition-all cursor-pointer ${
                        customForm.patternType === pat.id
                          ? 'bg-brand-primary text-black font-black shadow-md'
                          : 'bg-white/5 text-slate-400 hover:text-white'
                      }`}
                    >
                      {pat.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------------ */}
      {/* TAB 4: MY SAVED CUSTOM PRESETS */}
      {/* ------------------------------------------------------------------ */}
      {activeStudioTab === 'saved' && (
        <div className="space-y-6 animate-in fade-in duration-300">
          {savedThemes.length === 0 ? (
            <div className="rounded-3xl bg-gradient-to-br from-brand-sidebar/85 via-[#081b28]/80 to-brand-depth/95 border border-white/10 p-12 text-center space-y-4">
              <Palette size={28} className="text-brand-primary mx-auto opacity-80" />
              <h3 className="text-lg font-black text-white">No Custom Themes Saved Yet</h3>
              <p className="text-xs text-slate-400 max-w-md mx-auto">
                You haven't created any custom palettes yet. Visit the Custom Palette Studio to mix your own colors and save them here!
              </p>
              <button
                type="button"
                onClick={() => setActiveStudioTab('builder')}
                className="px-5 py-2.5 bg-brand-primary text-black font-black text-xs uppercase tracking-wider rounded-xl transition-all hover:brightness-110 cursor-pointer"
              >
                Open Custom Palette Studio
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {savedThemes.map((st) => {
                const isActive = theme === 'custom' && activeCustomConfig?.id === st.id;
                return (
                  <div
                    key={st.id}
                    onClick={() => handleApplySavedCustom(st)}
                    className={`p-5 rounded-2xl bg-gradient-to-br from-brand-sidebar/85 via-[#081b28]/80 to-brand-depth/95 border transition-all flex flex-col justify-between gap-4 cursor-pointer group shadow-xl ${
                      isActive
                        ? 'border-brand-primary ring-1 ring-brand-primary/35'
                        : 'border-white/10 hover:border-brand-primary/35'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="text-base font-black text-white group-hover:text-brand-primary transition-colors">
                            {st.name}
                          </h4>
                          {isActive && (
                            <span className="text-brand-primary font-bold text-xs">· Active</span>
                          )}
                        </div>
                        {st.arabicTitle && (
                          <p className="arabic-text text-sm font-bold text-amber-300/80">
                            {st.arabicTitle}
                          </p>
                        )}
                        <p className="text-xs text-slate-400 font-mono tabular-nums mt-1">
                          Created {new Date(st.createdAt).toLocaleDateString()}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={(e) => handleDeleteSavedCustom(st.id, e)}
                        className="min-h-[40px] min-w-[40px] flex items-center justify-center text-slate-400 hover:text-red-400 transition-colors cursor-pointer"
                        title="Delete custom preset"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>

                    <div className="flex items-center gap-2 pt-2">
                      <div className="w-7 h-7 rounded-lg" style={{ backgroundColor: st.primary }} title="Primary" />
                      <div className="w-7 h-7 rounded-lg" style={{ backgroundColor: st.secondary }} title="Secondary" />
                      <div className="w-7 h-7 rounded-lg" style={{ backgroundColor: st.depth }} title="Depth" />

                      <button
                        type="button"
                        className="ml-auto px-4 py-1.5 bg-brand-primary text-black font-black text-xs rounded-lg hover:brightness-110 transition-all cursor-pointer"
                      >
                        Activate
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ------------------------------------------------------------------ */}
      {/* 5. LIVE INTERACTIVE SANCTUARY SIMULATOR & PREVIEW CANVAS */}
      {/* ------------------------------------------------------------------ */}
      <div className="pt-4 border-t border-white/10 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-white/10">
          <div className="flex items-center gap-3">
            <Eye size={18} className="text-brand-primary" />
            <div>
              <span className="text-xs font-bold text-brand-primary block">Live Canvas</span>
              <h3 className="text-base font-black text-white">Interactive Sanctuary Preview</h3>
            </div>
          </div>

          <span className="text-xs font-mono text-slate-400">
            Simulating live components with active CSS variables
          </span>
        </div>

        {/* Mock Interface Canvas */}
        <div className="p-5 sm:p-6 rounded-3xl border border-brand-primary/30 bg-gradient-to-br from-brand-sidebar/90 via-[#081b28]/85 to-brand-depth/95 shadow-2xl space-y-5">
          
          {/* Mock Top Navigation */}
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-brand-primary flex items-center justify-center text-brand-depth font-black">
                <BookOpen size={16} />
              </div>
              <div>
                <p className="text-xs font-black text-white">Habibi Sanctuary</p>
                <p className="text-xs text-brand-primary font-semibold">
                  {theme === 'custom' ? customForm.name : currentThemeData.name}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 text-xs font-mono tabular-nums text-brand-primary font-bold">
              <span>1,420 Hasanat</span>
            </div>
          </div>

          {/* Mock Main Dashboard Widgets Strip */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:divide-x divide-white/10">
            
            {/* Widget 1: Next Prayer */}
            <div className="space-y-2 md:pr-4">
              <span className="text-xs font-semibold text-slate-400">Next Prayer</span>
              <div className="flex items-baseline justify-between">
                <h4 className="text-base font-black text-white">Asr Prayer</h4>
                <span className="text-xs font-mono tabular-nums font-bold text-brand-primary">in 42m</span>
              </div>
              <div className="w-full bg-white/10 h-1.5 overflow-hidden">
                <div className="bg-brand-primary h-full w-3/4" />
              </div>
            </div>

            {/* Widget 2: Interactive Digital Tasbih Bead */}
            <div className="flex items-center justify-between md:px-4">
              <div>
                <span className="text-xs font-semibold text-slate-400">Interactive Tasbih</span>
                <p className="arabic-text text-sm font-bold text-amber-300">{previewDhikrPhrase}</p>
                <p className="text-xs text-slate-400 font-mono tabular-nums">Count: {previewDhikrCount}</p>
              </div>

              <button
                type="button"
                onClick={() => setPreviewDhikrCount(prev => prev + 1)}
                className="w-11 h-11 rounded-full bg-brand-primary text-black font-black text-xs flex items-center justify-center active:scale-90 transition-transform cursor-pointer"
                title="Tap to count Dhikr"
              >
                +1
              </button>
            </div>

            {/* Widget 3: Live Audio Bar */}
            <div className="flex items-center justify-between md:pl-4">
              <div className="space-y-0.5">
                <span className="text-xs font-semibold text-brand-primary flex items-center gap-1">
                  <Volume2 size={12} /> Recitation Audio
                </span>
                <p className="text-xs font-bold text-white truncate max-w-[160px]">Surah Ar-Rahman</p>
                <p className="text-xs text-slate-400 font-mono">Mishary Alafasy</p>
              </div>

              <Radio size={18} className="text-brand-primary shrink-0" />
            </div>
          </div>

          {/* Widget 4: Quranic Ayah Open Callout */}
          <div className="pt-4 border-t border-white/10 space-y-2 text-center">
            <div className="arabic-text text-2xl sm:text-3xl font-bold text-white leading-loose">
              «فَإِنَّ مَعَ الْعُسْرِ يُسْرًا • إِنَّ مَعَ الْعُسْرِ يُسْرًا»
            </div>
            <p className="text-xs text-slate-300 font-medium">
              “For indeed, with hardship comes ease. Indeed, with hardship comes ease.” (Ash-Sharh 94:5-6 · Ayah 5-6)
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
