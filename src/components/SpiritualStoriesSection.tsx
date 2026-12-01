import React, { useState, useEffect, useMemo, memo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, Plus, Grid, Columns, Heart, Eye, 
  Flame, Clock, ChevronRight, Compass, Filter, RefreshCw, MessageCircle
} from 'lucide-react';
import { UserStory } from '../types.ts';

interface SpiritualStoriesSectionProps {
  userStories: UserStory[];
  currentUser: any;
  seenStoryIds: Set<string>;
  onOpenStory: (storyIndex: number) => void;
  onCreateStory: () => void;
  onLikeStory?: (storyId: string) => void;
  isLoading?: boolean;
}

// Fallback high-quality background for stories with broken or missing URLs
const DEFAULT_STORY_BG = 'https://images.unsplash.com/photo-1542810634-71277d95dcbb?auto=format&fit=crop&q=80&w=600';

// Optimized Lazy-Loaded Image with Smooth Fade-in and Error Fallback
const LazyStoryImage = memo(({ 
  src, 
  alt, 
  className = '', 
  fallback = DEFAULT_STORY_BG 
}: { 
  src?: string; 
  alt: string; 
  className?: string; 
  fallback?: string; 
}) => {
  const [loaded, setLoaded] = useState(false);
  const [imgSrc, setImgSrc] = useState(src || fallback);

  useEffect(() => {
    setImgSrc(src || fallback);
    setLoaded(false);
  }, [src, fallback]);

  return (
    <div className={`relative overflow-hidden bg-slate-900 ${className}`}>
      {!loaded && (
        <div className="absolute inset-0 bg-slate-800/80 animate-pulse flex items-center justify-center">
          <Sparkles size={16} className="text-emerald-500/40 animate-spin" />
        </div>
      )}
      <img
        src={imgSrc}
        alt={alt}
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
        onLoad={() => setLoaded(true)}
        onError={() => {
          if (imgSrc !== fallback) {
            setImgSrc(fallback);
          }
          setLoaded(true);
        }}
        className={`w-full h-full object-cover transition-opacity duration-300 ${
          loaded ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </div>
  );
});

LazyStoryImage.displayName = 'LazyStoryImage';

// Memoized Single Story Card for the Grid Layout
const StoryGridCard = memo(({
  story,
  index,
  isSeen,
  onOpen,
  isOwnStory
}: {
  story: UserStory;
  index: number;
  isSeen: boolean;
  onOpen: () => void;
  isOwnStory: boolean;
}) => {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.25 }}
      whileHover={{ y: -4, scale: 1.02 }}
      whileTap={{ scale: 0.97 }}
      onClick={onOpen}
      className={`group relative rounded-3xl overflow-hidden cursor-pointer border transition-all duration-300 flex flex-col justify-between aspect-[3/4] sm:aspect-[4/5] shadow-lg ${
        isSeen 
          ? 'border-white/10 opacity-85 hover:opacity-100 hover:border-emerald-500/40' 
          : 'border-emerald-500/40 shadow-emerald-950/40 hover:border-amber-400/80 hover:shadow-amber-500/10'
      }`}
      style={{ contentVisibility: 'auto', containIntrinsicSize: '200px 260px' }}
    >
      {/* Background Image with Lazy Loading */}
      <div className="absolute inset-0 z-0">
        <LazyStoryImage
          src={story.mediaUrl}
          alt={story.caption || story.userName}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        {/* Dark & Vibrant Multi-Stop Gradient Overlays */}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-black/30" />
      </div>

      {/* Top Header: Category Tag & Status Ring */}
      <div className="relative z-10 p-3 sm:p-3.5 flex items-start justify-between gap-2">
        <span className="px-2.5 py-1 rounded-xl bg-black/60 backdrop-blur-md border border-white/15 text-[10px] font-bold text-amber-300 tracking-wide uppercase truncate max-w-[130px] shadow-sm">
          {story.category || 'Reflection'}
        </span>

        {/* Live Indicator / Seen Badge */}
        {!isSeen && (
          <span className="flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-500/90 text-slate-950 text-[9px] font-black uppercase tracking-wider shadow-sm">
            New
          </span>
        )}
      </div>

      {/* Bottom Content: Author, Caption & Likes */}
      <div className="relative z-10 p-3 sm:p-3.5 space-y-2 bg-gradient-to-t from-slate-950/95 via-slate-950/80 to-transparent pt-6">
        {/* Ayah or Snippet Tag if Present */}
        {story.ayahRef && (
          <div className="flex items-center gap-1 text-[10px] text-amber-300/90 font-medium truncate">
            <Sparkles size={11} className="shrink-0 text-amber-400" />
            <span className="truncate">{story.ayahRef}</span>
          </div>
        )}

        {/* Caption Snippet */}
        {story.caption && (
          <p className="text-xs text-white/95 font-medium line-clamp-2 leading-snug drop-shadow-sm">
            {story.caption}
          </p>
        )}

        {/* Author Avatar & Like Count */}
        <div className="flex items-center justify-between pt-1 border-t border-white/10 text-slate-300">
          <div className="flex items-center gap-2 min-w-0">
            <div className={`w-6 h-6 rounded-full p-[1px] bg-gradient-to-tr ${story.ringStyle || 'from-amber-400 via-rose-500 to-emerald-400'} shrink-0 shadow`}>
              <div className="w-full h-full rounded-full overflow-hidden bg-slate-950 flex items-center justify-center text-[10px] font-black text-amber-300">
                {story.userAvatar ? (
                  <img src={story.userAvatar} alt={story.userName} className="w-full h-full object-cover" loading="lazy" />
                ) : (
                  story.userName ? story.userName[0].toUpperCase() : 'U'
                )}
              </div>
            </div>
            <span className="text-[11px] font-bold text-slate-200 truncate group-hover:text-amber-300 transition-colors">
              {isOwnStory ? 'You' : story.userName}
            </span>
          </div>

          <div className="flex items-center gap-2 text-[10px] font-bold text-slate-300 shrink-0 tabular-nums">
            <span className="inline-flex items-center gap-1 text-emerald-300" title="Views">
              <Eye size={10} />
              <span>{(story.viewsCount || 0).toLocaleString()}</span>
            </span>
            {(story.commentsCount || 0) > 0 && (
              <span className="inline-flex items-center gap-0.5 text-slate-300" title="Comments">
                <MessageCircle size={10} />
                <span>{story.commentsCount}</span>
              </span>
            )}
            {story.likesCount !== undefined && story.likesCount > 0 && (
              <span className="inline-flex items-center gap-0.5 text-rose-300" title="Likes">
                <Heart size={10} className="fill-rose-400 text-rose-400" />
                <span>{story.likesCount}</span>
              </span>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
});

StoryGridCard.displayName = 'StoryGridCard';

// Memoized Single Story Circle for the Horizontal Reel
const StoryReelAvatar = memo(({
  story,
  index,
  isSeen,
  onOpen,
  isOwnStory
}: {
  story: UserStory;
  index: number;
  isSeen: boolean;
  onOpen: () => void;
  isOwnStory: boolean;
}) => {
  return (
    <button
      onClick={onOpen}
      className="flex flex-col items-center gap-1.5 shrink-0 group cursor-pointer touch-manipulation"
      title={`View ${isOwnStory ? 'your story' : story.userName + "'s reflection"}`}
    >
      <div className={`w-14 h-14 sm:w-16 sm:h-16 rounded-full ${
        isSeen
          ? 'p-[2px] bg-slate-700/70 border border-white/10 opacity-75'
          : `p-[2.5px] bg-gradient-to-tr ${story.ringStyle || 'from-amber-400 via-rose-500 to-emerald-400'} shadow-lg shadow-emerald-950/40`
      } group-hover:scale-105 group-hover:opacity-100 transition-all duration-200 relative`}>
        <div className="w-full h-full rounded-full overflow-hidden border-2 border-slate-950 bg-slate-900 flex items-center justify-center font-black text-amber-300 text-sm">
          {story.userAvatar ? (
            <LazyStoryImage src={story.userAvatar} alt={story.userName} className="w-full h-full object-cover" />
          ) : story.mediaUrl ? (
            <LazyStoryImage src={story.mediaUrl} alt={story.userName} className="w-full h-full object-cover" />
          ) : (
            story.userName ? story.userName[0].toUpperCase() : 'U'
          )}
        </div>
        {!isSeen && (
          <span className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-emerald-400 rounded-full border-2 border-slate-950 shadow-sm" />
        )}
      </div>
      <span className="text-[10px] sm:text-[11px] font-bold text-slate-300 truncate max-w-[68px] sm:max-w-[76px] group-hover:text-amber-300 transition-colors">
        {isOwnStory ? 'Your Story' : story.userName}
      </span>
      <span className="text-[9px] text-slate-400 font-semibold tabular-nums flex items-center gap-1">
        <Eye size={9} className="text-emerald-400" />
        <span>{(story.viewsCount || 0).toLocaleString()}</span>
      </span>
    </button>
  );
});

StoryReelAvatar.displayName = 'StoryReelAvatar';

export const SpiritualStoriesSection: React.FC<SpiritualStoriesSectionProps> = ({
  userStories,
  currentUser,
  seenStoryIds,
  onOpenStory,
  onCreateStory,
  onLikeStory,
  isLoading = false
}) => {
  // Mode toggle: 'reel' (horizontal story circles) vs 'grid' (high-performance visual cards)
  const [layoutMode, setLayoutMode] = useState<'reel' | 'grid'>(() => {
    try {
      return (localStorage.getItem('sanctuary_stories_layout_mode') as 'reel' | 'grid') || 'reel';
    } catch {
      return 'reel';
    }
  });

  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  const handleToggleLayout = (mode: 'reel' | 'grid') => {
    setLayoutMode(mode);
    try {
      localStorage.setItem('sanctuary_stories_layout_mode', mode);
    } catch {}
  };

  // Find user's own active story if any
  const myStoryIndex = useMemo(() => {
    return userStories.findIndex(s => s.userId === currentUser?.uid);
  }, [userStories, currentUser?.uid]);

  const hasMyStory = myStoryIndex !== -1;
  const myStory = hasMyStory ? userStories[myStoryIndex] : null;

  // Filtered stories for grid view
  const categories = useMemo(() => {
    const cats = new Set<string>();
    userStories.forEach(s => {
      if (s.category) cats.add(s.category);
    });
    return ['All', ...Array.from(cats)];
  }, [userStories]);

  const filteredStories = useMemo(() => {
    if (selectedCategory === 'All') return userStories;
    return userStories.filter(s => s.category === selectedCategory);
  }, [userStories, selectedCategory]);

  return (
    <div className="pb-5 border-b border-white/10 space-y-3.5 transition-all">
      {/* Header with Title, Count, Add Button and Mode Switcher */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-400" />
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-black uppercase text-amber-300 tracking-wider">
              Spiritual Stories & Moments
            </span>
            <span className="text-[10px] text-slate-400 font-mono font-bold tabular-nums">
              &bull; {userStories.length} active
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Layout Mode Switcher */}
          <div className="flex items-center bg-black/50 p-0.5 rounded-xl border border-white/10">
            <button
              onClick={() => handleToggleLayout('reel')}
              className={`p-1.5 rounded-lg text-xs transition-all cursor-pointer ${
                layoutMode === 'reel'
                  ? 'bg-emerald-500 text-slate-950 shadow font-bold'
                  : 'text-slate-400 hover:text-white'
              }`}
              title="Horizontal Reel View"
            >
              <Columns size={13} />
            </button>
            <button
              onClick={() => handleToggleLayout('grid')}
              className={`p-1.5 rounded-lg text-xs transition-all cursor-pointer ${
                layoutMode === 'grid'
                  ? 'bg-emerald-500 text-slate-950 shadow font-bold'
                  : 'text-slate-400 hover:text-white'
              }`}
              title="Visual Grid View"
            >
              <Grid size={13} />
            </button>
          </div>

          {/* Add Moment Action */}
          <motion.button
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.95 }}
            onClick={onCreateStory}
            className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 text-xs font-black flex items-center gap-1.5 transition-all cursor-pointer shadow-md shadow-emerald-500/20"
          >
            <Plus size={13} className="stroke-[3]" />
            <span>Add Moment</span>
          </motion.button>
        </div>
      </div>

      {/* REEL MODE: Optimized Horizontal Scroll Carousel */}
      {layoutMode === 'reel' && (
        <div className="flex items-center gap-3.5 sm:gap-4 overflow-x-auto pb-1.5 no-scrollbar pt-1 scroll-smooth">
          {/* "Your Story" Slot */}
          {hasMyStory && myStory ? (
            <div key="your-story-active" className="flex flex-col items-center gap-1.5 shrink-0 group relative">
              <div className="relative">
                <button
                  onClick={() => onOpenStory(myStoryIndex)}
                  className={`w-14 h-14 sm:w-16 sm:h-16 rounded-full p-[2.5px] bg-gradient-to-tr ${myStory.ringStyle || 'from-amber-400 via-rose-500 to-emerald-400'} shadow-lg shadow-emerald-950/40 group-hover:scale-105 transition-all cursor-pointer`}
                  title="View your active story"
                >
                  <div className="w-full h-full rounded-full overflow-hidden bg-slate-950 flex items-center justify-center font-black text-amber-300 text-sm border-2 border-slate-950">
                    {currentUser?.photoURL ? (
                      <LazyStoryImage src={currentUser.photoURL} alt={currentUser.displayName || 'You'} className="w-full h-full object-cover" />
                    ) : (
                      currentUser?.displayName ? currentUser.displayName[0].toUpperCase() : 'U'
                    )}
                  </div>
                </button>

                <button
                  onClick={onCreateStory}
                  className="absolute bottom-0 right-0 w-4 h-4 bg-emerald-500 hover:bg-emerald-400 text-slate-950 rounded-full border-2 border-slate-950 flex items-center justify-center transition-all shadow-md cursor-pointer hover:scale-110"
                  title="Add another moment"
                >
                  <Plus size={10} className="stroke-[3]" />
                </button>
              </div>
              <span className="text-[10px] sm:text-[11px] font-bold text-emerald-300 group-hover:text-white">Your Story</span>
              <span className="text-[9px] text-slate-400 font-semibold tabular-nums flex items-center gap-1">
                <Eye size={9} className="text-emerald-400" />
                <span>{(myStory.viewsCount || 0).toLocaleString()}</span>
              </span>
            </div>
          ) : (
            <button
              key="create-your-story"
              onClick={onCreateStory}
              className="flex flex-col items-center gap-1.5 shrink-0 group cursor-pointer"
            >
              <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-emerald-500/10 border-2 border-dashed border-emerald-400/70 flex items-center justify-center text-emerald-300 group-hover:scale-105 group-hover:border-emerald-300 group-hover:bg-emerald-500/20 transition-all shadow-md">
                <Plus size={22} className="stroke-[2.5]" />
              </div>
              <span className="text-[10px] sm:text-[11px] font-bold text-slate-300 group-hover:text-emerald-300">Your Story</span>
            </button>
          )}

          {/* Dynamic Real-Time Stories from other active users */}
          {userStories
            .filter(s => s.userId !== currentUser?.uid)
            .map((story) => {
              const storyIndex = userStories.findIndex(s => s.id === story.id);
              const isSeen = seenStoryIds.has(story.id);

              return (
                <StoryReelAvatar
                  key={story.id}
                  story={story}
                  index={storyIndex >= 0 ? storyIndex : 0}
                  isSeen={isSeen}
                  isOwnStory={false}
                  onOpen={() => onOpenStory(storyIndex >= 0 ? storyIndex : 0)}
                />
              );
            })}

          {/* Empty Prompt if no stories */}
          {userStories.length === 0 && (
            <div 
              onClick={onCreateStory}
              className="flex items-center gap-2.5 px-3 py-2 cursor-pointer text-slate-400 hover:text-emerald-300 transition-all flex-1 min-w-[240px]"
            >
              <Sparkles size={16} className="text-amber-400 shrink-0" />
              <span className="text-xs font-medium">Be the first to share a 24h spiritual moment with the Ummah</span>
            </div>
          )}
        </div>
      )}

      {/* GRID MODE: Responsive Bento / Tile Grid Layout with Lazy-Loaded Previews */}
      {layoutMode === 'grid' && (
        <div className="space-y-3 pt-1">
          {/* Category Filter Chips for Grid */}
          {categories.length > 2 && (
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1 rounded-xl text-[11px] font-bold uppercase tracking-wider transition-all cursor-pointer whitespace-nowrap ${
                    selectedCategory === cat
                      ? 'bg-emerald-500 text-slate-950 shadow-md'
                      : 'bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white border border-white/5'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          )}

          {/* Grid Container */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 sm:gap-4">
            {/* Create Story Card in Grid */}
            <motion.div
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={onCreateStory}
              className="rounded-3xl border-2 border-dashed border-emerald-500/40 hover:border-emerald-400 bg-emerald-950/20 hover:bg-emerald-900/30 p-4 flex flex-col items-center justify-center text-center gap-2 cursor-pointer transition-all aspect-[3/4] sm:aspect-[4/5] shadow-lg group"
            >
              <div className="w-12 h-12 rounded-full bg-emerald-500/20 text-emerald-300 flex items-center justify-center group-hover:scale-110 group-hover:bg-emerald-500 group-hover:text-slate-950 transition-all shadow">
                <Plus size={24} className="stroke-[3]" />
              </div>
              <div>
                <p className="text-xs font-black text-white group-hover:text-emerald-300">Share Moment</p>
                <p className="text-[10px] text-slate-400 mt-0.5">24h Tadabbur & Ayat</p>
              </div>
            </motion.div>

            {/* Render Story Cards */}
            {filteredStories.map((story) => {
              const originalIndex = userStories.findIndex(s => s.id === story.id);
              const isSeen = seenStoryIds.has(story.id);
              const isOwn = story.userId === currentUser?.uid;

              return (
                <StoryGridCard
                  key={story.id}
                  story={story}
                  index={originalIndex >= 0 ? originalIndex : 0}
                  isSeen={isSeen}
                  isOwnStory={isOwn}
                  onOpen={() => onOpenStory(originalIndex >= 0 ? originalIndex : 0)}
                />
              );
            })}
          </div>

          {filteredStories.length === 0 && (
            <div className="text-center py-6 bg-white/5 rounded-2xl border border-white/5">
              <p className="text-xs text-slate-400">No reflections in this category yet.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default SpiritualStoriesSection;
