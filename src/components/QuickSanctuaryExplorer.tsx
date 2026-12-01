import React, { useState } from 'react';
import { Search, X } from 'lucide-react';
import { SanctuaryMedallionButton } from './SanctuaryMedallionIcons.tsx';

interface QuickExplorerItem {
  id: string;
  iconId?: string;
  name: string;
  section: 'core' | 'community';
  category: 'worship' | 'learning' | 'community' | 'lifestyle';
  isPremium?: boolean;
  action: () => void;
  keywords: string[];
}

interface QuickSanctuaryExplorerProps {
  onNavigate: (tab: string, extra?: any) => void;
  currentTheme?: string;
  setTheme?: (theme: string) => void;
  isPremium?: boolean;
  onShowPremium?: () => void;
}

export default function QuickSanctuaryExplorer({
  onNavigate,
  isPremium = false,
  onShowPremium,
}: QuickSanctuaryExplorerProps) {
  const [filterQuery, setFilterQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'core' | 'community' | 'all'>('core');

  const handleItemClick = (item: QuickExplorerItem) => {
    if (item.isPremium && !isPremium) {
      if (onShowPremium) {
        onShowPremium();
      } else {
        onNavigate('premium');
      }
      return;
    }
    item.action();
  };

  const EXPLORER_ITEMS: QuickExplorerItem[] = [
    {
      id: 'quran',
      name: 'AL Quran',
      section: 'core',
      category: 'worship',
      isPremium: false,
      action: () => onNavigate('quran'),
      keywords: ['quran', 'al quran', 'surah', 'ayah', 'juz', 'recitation', 'mushaf', 'ibn bashiir'],
    },
    {
      id: 'hadith',
      name: 'Hadith',
      section: 'core',
      category: 'learning',
      isPremium: true,
      action: () => onNavigate('resources', { resId: 'hadith' }),
      keywords: ['hadith', 'bukhari', 'muslim', 'sunnah', 'kutub sittah', 'traditions'],
    },
    {
      id: 'adhkar',
      name: 'Dua',
      section: 'core',
      category: 'worship',
      isPremium: false,
      action: () => onNavigate('resources', { resId: 'adhkar' }),
      keywords: ['dua', 'duas', 'adhkar', 'supplications', 'hisn', 'morning', 'evening'],
    },
    {
      id: 'zakat',
      name: 'Zakat',
      section: 'core',
      category: 'lifestyle',
      isPremium: true,
      action: () => onNavigate('resources', { resId: 'zakat' }),
      keywords: ['zakat', 'charity', 'nisab', 'calculator', 'wealth', 'sadaqah'],
    },
    {
      id: 'prayers',
      name: 'Prayer',
      section: 'core',
      category: 'worship',
      isPremium: false,
      action: () => onNavigate('prayers'),
      keywords: ['prayer', 'salah', 'namaz', 'athan', 'adhan', 'fajr', 'dhuhr', 'asr', 'maghrib', 'isha'],
    },
    {
      id: 'qibla',
      name: 'Qibla',
      section: 'core',
      category: 'worship',
      isPremium: false,
      action: () => onNavigate('qibla'),
      keywords: ['qibla', 'kaaba', 'makkah', 'compass', 'direction'],
    },
    {
      id: 'tasbih',
      name: 'Tasbeeh',
      section: 'core',
      category: 'worship',
      isPremium: false,
      action: () => onNavigate('resources', { resId: 'tasbih' }),
      keywords: ['tasbeeh', 'tasbih', 'dhikr', 'subhanallah', 'alhamdulillah', 'allahuakbar', 'counter'],
    },
    {
      id: 'names',
      name: 'Name',
      section: 'core',
      category: 'learning',
      isPremium: true,
      action: () => onNavigate('resources', { resId: 'names' }),
      keywords: ['name', '99 names', 'allah', 'asma', 'asmaulhusna', 'attributes'],
    },
    {
      id: 'ramadan',
      name: 'Ramadan Planner',
      section: 'core',
      category: 'worship',
      isPremium: false,
      action: () => onNavigate('ramadan'),
      keywords: ['ramadan', 'planner', 'fasting', 'suhoor', 'iftar', 'taraweeh', 'laylatul qadr'],
    },
    {
      id: 'hajj_umrah',
      name: 'Hajj & Umrah',
      section: 'core',
      category: 'learning',
      isPremium: true,
      action: () => onNavigate('resources', { resId: 'hajj_umrah' }),
      keywords: ['hajj', 'umrah', 'tawaf', 'sai', 'ihram', 'pilgrimage'],
    },
    {
      id: 'makkah_madina',
      name: 'Makkah & Madina',
      section: 'core',
      category: 'worship',
      isPremium: false,
      action: () => onNavigate('premium', { tab: 'streams' }),
      keywords: ['makkah', 'madina', 'madinah', 'haramain', 'kaaba', 'live stream', 'haram'],
    },
    {
      id: 'khatam',
      iconId: 'islamic_video',
      name: 'Islamic Video',
      section: 'core',
      category: 'learning',
      isPremium: true,
      action: () => onNavigate('khatam'),
      keywords: ['video', 'islamic video', 'khatam', 'broadcast', 'youtube', 'lectures'],
    },
    {
      id: 'babynames',
      name: 'Islamic Name',
      section: 'core',
      category: 'lifestyle',
      isPremium: true,
      action: () => onNavigate('babynames'),
      keywords: ['islamic name', 'baby names', 'muslim names', 'meaning', 'boys', 'girls'],
    },
    {
      id: 'mosques',
      name: 'Find Mosque',
      section: 'core',
      category: 'lifestyle',
      isPremium: false,
      action: () => onNavigate('resources', { resId: 'mosques' }),
      keywords: ['mosque', 'masjid', 'find mosque', 'nearby', 'map', 'sanctuary'],
    },
    {
      id: 'calendar_view',
      name: 'Islamic Events',
      section: 'core',
      category: 'lifestyle',
      isPremium: false,
      action: () => onNavigate('resources', { resId: 'calendar_view' }),
      keywords: ['events', 'islamic events', 'calendar', 'hijri', 'eid', 'white days', 'ashura'],
    },
    {
      id: 'prayers_guide',
      name: 'Prayer Guide',
      section: 'core',
      category: 'learning',
      isPremium: false,
      action: () => onNavigate('prayers-guide'),
      keywords: ['prayer guide', 'how to pray', 'wudu', 'rakaat', 'salah guide'],
    },
    {
      id: 'khatam_journey',
      iconId: 'khatam',
      name: 'Khatam Journey',
      section: 'community',
      category: 'learning',
      isPremium: true,
      action: () => onNavigate('khatam'),
      keywords: ['khatam', 'journey', 'completion', '30 juz'],
    },
    {
      id: 'immerse',
      name: 'Immersion',
      section: 'community',
      category: 'worship',
      isPremium: false,
      action: () => onNavigate('resources', { resId: 'immerse' }),
      keywords: ['immersion', 'focus', 'reflection'],
    },
    {
      id: 'memorise',
      name: 'Aliyah Memorise',
      section: 'community',
      category: 'learning',
      isPremium: true,
      action: () => onNavigate('memorise'),
      keywords: ['aliyah', 'memorise', 'hifz', 'memorization'],
    },
    {
      id: 'games',
      name: 'Ilm Games',
      section: 'community',
      category: 'learning',
      isPremium: false,
      action: () => onNavigate('resources', { resId: 'games' }),
      keywords: ['ilm', 'games', 'quiz', 'trivia', 'knowledge'],
    },
    {
      id: 'five_pillars',
      name: '5 Pillars',
      section: 'community',
      category: 'learning',
      isPremium: false,
      action: () => onNavigate('resources', { resId: 'five_pillars' }),
      keywords: ['pillars', '5 pillars', 'shahada', 'salah', 'zakat', 'sawm', 'hajj'],
    },
    {
      id: 'wisdom',
      name: 'Islamic Wisdom',
      section: 'community',
      category: 'learning',
      isPremium: true,
      action: () => onNavigate('wisdom'),
      keywords: ['wisdom', 'akhlaq', 'teachings', 'pearls'],
    },
    {
      id: 'feed',
      name: 'NoorTalk Feed',
      section: 'community',
      category: 'community',
      isPremium: false,
      action: () => onNavigate('feed'),
      keywords: ['feed', 'noortalk', 'community', 'ummah', 'posts'],
    },
    {
      id: 'companion',
      name: 'Habibi Scholar',
      section: 'community',
      category: 'learning',
      isPremium: true,
      action: () => onNavigate('companion'),
      keywords: ['ai', 'scholar', 'habibi', 'ask', 'guidance', 'aliyah'],
    },
    {
      id: 'market',
      name: 'Halal Suq',
      section: 'community',
      category: 'lifestyle',
      isPremium: true,
      action: () => onNavigate('market'),
      keywords: ['market', 'suq', 'shop', 'halal'],
    },
  ];

  const query = filterQuery.toLowerCase().trim();
  const filtered = EXPLORER_ITEMS.filter((item) => {
    if (query) {
      return (
        item.name.toLowerCase().includes(query) ||
        item.keywords.some((k) => k.toLowerCase().includes(query))
      );
    }
    if (activeTab === 'all') return true;
    return item.section === activeTab;
  });

  return (
    <section id="quick-sanctuary-explorer" className="w-full py-3 sm:py-4 border-b border-white/10 space-y-5">
      {/* Container-Free Search & View Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 min-w-0">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-brand-primary" />
          <input
            type="text"
            placeholder="Search Quran, Dua, Qibla, Mosque, Ilm Games..."
            value={filterQuery}
            onChange={(e) => setFilterQuery(e.target.value)}
            className="w-full min-h-[44px] bg-white/[0.04] border-b border-white/15 rounded-xl pl-10 pr-10 py-2 text-xs sm:text-sm text-white placeholder:text-app-text-dim focus:outline-none focus:border-brand-primary transition-colors"
          />
          {filterQuery && (
            <button
              type="button"
              onClick={() => setFilterQuery('')}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 min-w-[36px] min-h-[36px] flex items-center justify-center text-app-text-muted hover:text-white cursor-pointer"
            >
              <X size={14} />
            </button>
          )}
        </div>

        <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-white/[0.04] self-start sm:self-auto">
          {[
            { id: 'core', label: 'Sanctuary' },
            { id: 'community', label: 'Community & AI' },
            { id: 'all', label: 'All' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as any)}
              className={`min-h-[36px] px-3.5 py-1.5 rounded-lg text-[11px] font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                activeTab === tab.id
                  ? 'bg-brand-primary text-brand-depth shadow-md shadow-brand-primary/25 font-black'
                  : 'text-app-text-muted hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* 4-Column Theme-Matched Circular Medallion Grid (No Outer Container) */}
      <div className="grid grid-cols-4 sm:grid-cols-6 lg:grid-cols-8 gap-x-2 gap-y-5 sm:gap-x-5 sm:gap-y-6 pt-1">
        {filtered.map((item) => (
          <SanctuaryMedallionButton
            key={item.id}
            id={item.iconId || item.id}
            label={item.name}
            locked={!!item.isPremium && !isPremium}
            onClick={() => handleItemClick(item)}
          />
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="py-8 text-center space-y-2.5">
          <p className="text-sm font-medium text-app-text-muted">No feature matching "{filterQuery}"</p>
          <button
            type="button"
            onClick={() => {
              setFilterQuery('');
              setActiveTab('core');
            }}
            className="min-h-[40px] px-4 py-2 rounded-xl bg-brand-primary/20 text-brand-accent text-xs font-bold cursor-pointer hover:bg-brand-primary/30 transition-colors"
          >
            Show Sanctuary Features
          </button>
        </div>
      )}
    </section>
  );
}
