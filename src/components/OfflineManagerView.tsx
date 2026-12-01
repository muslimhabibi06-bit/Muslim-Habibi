import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Download, 
  Trash2, 
  Wifi, 
  WifiOff, 
  CheckCircle2, 
  Loader2, 
  ShieldCheck, 
  HardDrive,
  RefreshCcw,
  Volume2,
  X,
  AlertCircle,
  CloudLightning,
  CloudRain,
  CloudOff,
  Cloudy,
  Server
} from 'lucide-react';
import { RECITERS } from '../constants.ts';
import { offlineService, SyncProgress } from '../services/offlineService';
import { notificationService } from '../services/notificationService';
import { db, doc, setDoc, deleteDoc, getDocs, collection } from '../lib/sanctuaryStore.ts';

interface OfflineManagerViewProps {
  selectedReciter: number;
  currentUser?: any;
}

export default function OfflineManagerView({ selectedReciter, currentUser }: OfflineManagerViewProps) {
  const [cacheSize, setCacheSize] = useState('0 KB');
  const [downloadedSurahs, setDownloadedSurahs] = useState<Record<string, any>>({});
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncType, setSyncType] = useState<'text' | 'audio'>('text');
  const [syncProgress, setSyncProgress] = useState<SyncProgress | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeReciterId, setActiveReciterId] = useState<number | 'default'>(selectedReciter);
  const [offlineMode, setOfflineMode] = useState(() => localStorage.getItem('offline-mode') === 'true');

  const activeReciter = RECITERS.find(r => r.id === (activeReciterId === 'default' ? selectedReciter : activeReciterId));

  const filteredSurahs = Object.entries(downloadedSurahs)
    .filter(([key, _]) => {
      const [surahNum, recId] = key.split('_');
      if (searchQuery && !surahNum.includes(searchQuery)) return false;
      if (activeReciterId !== 'default' && recId !== activeReciterId.toString() && recId !== 'default') return false;
      return true;
    });

  const [cloudSyncedCount, setCloudSyncedCount] = useState<number | null>(null);
  const [isCloudSyncing, setIsCloudSyncing] = useState(false);

  const loadCloudStatus = async () => {
    if (!currentUser || currentUser.uid.startsWith('local_')) {
      setCloudSyncedCount(null);
      return;
    }
    try {
      const querySnapshot = await getDocs(collection(db, 'users', currentUser.uid, 'downloadedSurahs'));
      setCloudSyncedCount(querySnapshot.size);
    } catch (e) {
      console.error('Error fetching cloud sync status:', e);
    }
  };

  const loadStatus = async () => {
    const size = await offlineService.getCacheSize();
    const metadata = await offlineService.getAllDownloadedSurahs();
    setCacheSize(size);
    setDownloadedSurahs(metadata);
    await loadCloudStatus();
  };

  useEffect(() => {
    loadStatus();
  }, [currentUser]);

  const backupToCloud = async () => {
    if (!currentUser || currentUser.uid.startsWith('local_')) {
      alert('Please log in to back up your downloads to the cloud!');
      return;
    }
    setIsCloudSyncing(true);
    try {
      const metadata = await offlineService.getAllDownloadedSurahs();
      let count = 0;
      for (const [key, meta] of Object.entries(metadata)) {
        const [surahNum, recId] = key.split('_');
        const surahNumber = Number(surahNum);
        const reciterName = RECITERS.find(r => r.id === (recId === 'default' ? selectedReciter : Number(recId)))?.name || 'Text Core';
        
        const docRef = doc(db, 'users', currentUser.uid, 'downloadedSurahs', key);
        await setDoc(docRef, {
          surahNumber,
          surahName: `Surah ${surahNumber}`,
          reciterId: recId,
          reciterName,
          syncedAt: new Date().toISOString()
        }, { merge: true });
        count++;
      }
      await loadStatus();
      notificationService.notify(
        'Cloud Sync Successful',
        `Masha'Allah! ${count} downloads have been safely backed up to your Sanctuary SQL Cloud.`,
        'system'
      );
    } catch (e) {
      console.error('Cloud backup failed:', e);
      alert('Cloud backup failed. Please try again.');
    } finally {
      setIsCloudSyncing(false);
    }
  };

  const toggleOfflineMode = () => {
    const newVal = !offlineMode;
    setOfflineMode(newVal);
    localStorage.setItem('offline-mode', newVal.toString());
    window.dispatchEvent(new Event('offline_mode_toggled'));
    notificationService.notify(
      newVal ? 'Offline Mode Active' : 'Online Mode',
      newVal ? 'The app will prioritize cached data.' : 'The app will fetch live data when available.',
      'system'
    );
  };

  const handleFullSync = async () => {
    if (isSyncing) return;
    setIsSyncing(true);
    setSyncType('text');
    
    await offlineService.syncFullQuran((progress) => {
      setSyncProgress(progress);
      if (progress.status === 'completed') {
        setIsSyncing(false);
        loadStatus();
        notificationService.notify('Sync Complete', 'The entire Quran text is now offline.', 'system');
      } else if (progress.status === 'error') {
        setIsSyncing(false);
      }
    });
  };

  const handleAudioSync = async () => {
    if (isSyncing) return;
    if (!confirm(`Warning: This will download audio for all 114 Surahs for ${activeReciter?.name}. Estimated size: 1.2GB. Continue?`)) return;
    
    setIsSyncing(true);
    setSyncType('audio');
    
    await offlineService.syncFullReciter(selectedReciter, (progress) => {
      setSyncProgress(progress);
      if (progress.status === 'completed') {
        setIsSyncing(false);
        loadStatus();
        notificationService.notify('Audio cached', `${activeReciter?.name}'s recitation is now fully offline.`, 'system');
      } else if (progress.status === 'error') {
        setIsSyncing(false);
      }
    });
  };

  const clearCache = async () => {
    if (confirm('Are you sure you want to delete all offline Quran data and audio?')) {
      await offlineService.clearCache();
      loadStatus();
      notificationService.notify('Cache Cleared', 'All offline data has been removed.', 'system');
    }
  };

  return (
    <div className="space-y-8 pb-20">
      {/* Header */}
      <header className="rounded-3xl bg-gradient-to-br from-brand-sidebar/90 via-[#081b28]/85 to-brand-depth/95 border border-white/10 p-6 sm:p-7 shadow-2xl flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1.5">
          <div className="flex items-center gap-3">
             <HardDrive size={20} className="text-brand-primary" />
             <h2 className="text-2xl font-black text-white tracking-tight">Storage &amp; Offline</h2>
          </div>
          <p className="text-slate-300 text-sm font-medium">Manage your sacred downloads and offline access.</p>
        </div>

        <button 
          onClick={toggleOfflineMode}
          className={`flex items-center gap-3 py-2.5 px-4 rounded-xl border transition-all cursor-pointer whitespace-nowrap self-start md:self-auto ${
            offlineMode 
            ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-300' 
            : 'bg-black/30 border-white/15 text-slate-300 hover:text-white'
          }`}
        >
          <div className="flex flex-col items-end">
            <span className="text-xs font-semibold leading-none opacity-75">Offline Protocol</span>
            <span className="text-xs font-bold mt-1">{offlineMode ? 'Mandatory Cache' : 'Dynamic Live'}</span>
          </div>
          {offlineMode ? <WifiOff size={20} /> : <Wifi size={20} />}
        </button>
      </header>

      {/* Sync Status Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="rounded-3xl bg-gradient-to-br from-brand-sidebar/85 via-[#081b28]/80 to-brand-depth/95 border border-white/10 p-6 shadow-xl space-y-5 flex flex-col justify-between">
           <div className="space-y-1">
             <h3 className="text-lg font-bold text-white tracking-tight">Full Quran Sync</h3>
             <p className="text-xs text-slate-400 font-medium">Download text and basic metadata for all 114 Surahs.</p>
           </div>

           <div className="flex flex-col gap-3">
             {isSyncing ? (
               <div className="space-y-3">
                  <div className="flex justify-between items-end">
                     <div className="flex items-center gap-2 text-brand-primary">
                        <Loader2 size={16} className="animate-spin" />
                        <span className="text-xs font-bold tabular-nums">
                          {syncType === 'text' ? `Syncing Text ${syncProgress?.current}/114` : `Syncing Audio ${syncProgress?.current}/114`}
                        </span>
                     </div>
                     <span className="text-sm font-bold text-white tabular-nums">{Math.round((syncProgress?.current || 0) / 114 * 100)}%</span>
                  </div>
                  <div className="h-1.5 bg-white/10 overflow-hidden">
                     <motion.div 
                       initial={{ width: 0 }}
                       animate={{ width: `${(syncProgress?.current || 0) / 114 * 100}%` }}
                       className="h-full bg-brand-primary"
                     />
                  </div>
               </div>
             ) : (
               <div className="flex flex-wrap gap-3">
                 <button 
                   onClick={handleFullSync}
                   className="flex-1 border border-white/15 text-slate-200 font-bold py-3 px-4 rounded-xl text-xs hover:bg-white/5 transition-all cursor-pointer whitespace-nowrap"
                 >
                   Sync Text Only
                 </button>
                 <button 
                   onClick={handleAudioSync}
                   className="flex-1 bg-brand-primary text-brand-depth font-black py-3 px-4 rounded-xl text-xs hover:brightness-110 transition-all cursor-pointer flex flex-col items-center justify-center leading-tight whitespace-nowrap"
                 >
                   <span>Download Audio</span>
                   <span className="text-[10px] opacity-75">{activeReciter?.name.split(' ').pop()}</span>
                 </button>
               </div>
             )}
           </div>

           <div className="flex items-start gap-2.5 pt-2 text-xs text-slate-400 leading-relaxed italic">
              <AlertCircle size={15} className="text-slate-500 shrink-0 mt-0.5" />
              <p>
                Syncs Arabic script and translation. Manage individual reciter audio from the reader view.
              </p>
           </div>
        </div>

        <div className="rounded-3xl bg-gradient-to-br from-brand-sidebar/85 via-[#081b28]/80 to-brand-depth/95 border border-white/10 p-6 shadow-xl space-y-5 flex flex-col justify-between">
           <div className="space-y-4">
              <div className="flex justify-between items-start">
                 <div className="space-y-1">
                    <p className="text-xs font-semibold text-slate-400">Local Sanctuary Data</p>
                    <h3 className="text-3xl font-black text-white tabular-nums">{cacheSize}</h3>
                 </div>
                 <HardDrive size={22} className="text-slate-400" />
              </div>

              <div className="space-y-2">
                 <div className="flex justify-between items-center text-xs font-bold">
                    <span className="text-slate-400">Recitation Cache</span>
                    <span className="text-brand-primary tabular-nums">{Object.keys(downloadedSurahs).filter(k => k.includes('_')).length} Surahs</span>
                 </div>
                 <div className="h-1 bg-white/10 overflow-hidden">
                    <div className="h-full bg-brand-primary/50 w-1/3" />
                 </div>
              </div>
           </div>

           <button 
             onClick={clearCache}
             className="w-full py-3 text-rose-400 font-bold text-xs hover:bg-rose-500/10 rounded-xl transition-all border border-rose-500/25 cursor-pointer"
           >
             Flush Offline Storage
           </button>
        </div>

        {/* CLOUD COLUMN */}
        <div className="rounded-3xl bg-gradient-to-br from-brand-sidebar/85 via-[#081b28]/80 to-brand-depth/95 border border-white/10 p-6 shadow-xl space-y-5 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex justify-between items-start">
              <div className="space-y-1">
                <p className="text-xs font-semibold text-slate-400">Cloud Sync Console</p>
                <h3 className="text-3xl font-black text-white tabular-nums">
                  {cloudSyncedCount !== null ? `${cloudSyncedCount} Synced` : 'Guest Mode'}
                </h3>
              </div>
              <Server size={22} className={`text-slate-400 ${isCloudSyncing ? 'animate-bounce' : ''}`} />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs font-bold">
                <span className="text-slate-400">Cloud Register</span>
                <span className="text-brand-primary font-mono text-xs">
                  {currentUser && !currentUser.uid.startsWith('local_') ? 'Registered' : 'Offline Profile'}
                </span>
              </div>
              <div className="h-1 bg-white/10 overflow-hidden">
                <div className={`h-full ${currentUser && !currentUser.uid.startsWith('local_') ? 'bg-emerald-500' : 'bg-amber-500'} w-full`} />
              </div>
            </div>
          </div>

          {currentUser && !currentUser.uid.startsWith('local_') ? (
            <button 
              onClick={backupToCloud}
              disabled={isCloudSyncing}
              className="w-full py-3 border border-brand-primary/35 hover:bg-brand-primary/10 text-brand-primary font-bold text-xs rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              {isCloudSyncing ? (
                <>
                  <Loader2 size={14} className="animate-spin" />
                  Backing up...
                </>
              ) : (
                <>
                  <RefreshCcw size={14} />
                  Sync with Cloud
                </>
              )}
            </button>
          ) : (
            <p className="text-xs text-slate-400 text-center py-2.5 border-t border-white/10">
              Sign in to back up downloads to your cloud console.
            </p>
          )}
        </div>
      </div>

      {/* Downloaded Surahs List */}
      <section className="rounded-3xl bg-gradient-to-br from-brand-sidebar/90 via-[#081b28]/85 to-brand-depth/95 border border-white/10 p-6 shadow-2xl space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-white/10">
           <div className="flex items-center gap-2.5">
              <CheckCircle2 size={18} className="text-brand-primary" />
              <h2 className="text-lg font-black text-white tracking-tight">Content Management</h2>
           </div>
           
           <div className="flex flex-wrap items-center gap-3">
              <input 
                type="text"
                placeholder="Search Surah #..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-black/35 border border-white/15 rounded-xl px-3 py-2 text-xs text-white focus:border-brand-primary outline-none w-36"
              />
              <select 
                value={activeReciterId}
                onChange={(e) => setActiveReciterId(e.target.value === 'default' ? 'default' : Number(e.target.value))}
                className="bg-black/35 border border-white/15 rounded-xl px-3 py-2 text-xs text-brand-primary font-bold focus:border-brand-primary outline-none cursor-pointer"
              >
                <option value="default" className="bg-brand-sidebar">All Sources</option>
                <option value="text" className="bg-brand-sidebar">Text Core</option>
                {RECITERS.map(r => (
                  <option key={r.id} value={r.id} className="bg-brand-sidebar">{r.name}</option>
                ))}
              </select>
           </div>
        </div>

        {filteredSurahs.length === 0 ? (
          <div className="py-12 text-center">
             <Download size={28} className="mx-auto mb-3 text-slate-500 opacity-50" />
             <p className="text-slate-400 text-sm font-medium">No surahs match your criteria.</p>
          </div>
        ) : (
          <div className="divide-y divide-white/10">
            {filteredSurahs.map(([key, meta]: [string, any]) => {
              const [surahNum, recId] = key.split('_');
              const reciter = RECITERS.find(r => r.id === (recId === 'default' ? selectedReciter : Number(recId)));
              const isTextOnly = recId === 'default' && !meta.isFullyCached;
              
              return (
                <div key={key} className="py-4 first:pt-1 last:pb-1 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                   <div className="flex items-center gap-4 min-w-0">
                      <span className="font-mono tabular-nums text-sm font-black text-brand-primary w-8 shrink-0">
                         {surahNum}
                      </span>
                      <div className="min-w-0">
                         <p className="text-sm font-bold text-white truncate">{isTextOnly ? 'Uthmani Text Core' : reciter?.name || 'Reciter Entry'}</p>
                         <div className="flex items-center gap-2 text-xs text-slate-400 tabular-nums mt-0.5">
                            <span>{new Date(meta.timestamp).toLocaleDateString()}</span>
                            <span aria-hidden="true">·</span>
                            <span>{meta.ayahCount} Ayahs</span>
                            <span aria-hidden="true">·</span>
                            <span className={meta.isFullyCached ? 'text-emerald-400 font-semibold' : 'text-amber-400 font-semibold'}>
                               {meta.isFullyCached ? 'Fully Offline' : 'Partial'}
                            </span>
                         </div>
                      </div>
                   </div>

                   <div className="flex items-center gap-4 shrink-0 self-end sm:self-auto">
                      <div className="w-24 h-1 bg-white/10 overflow-hidden">
                         <div 
                           className={`h-full transition-all duration-1000 ${meta.isFullyCached ? 'bg-emerald-500' : 'bg-amber-500'}`} 
                           style={{ width: `${meta.isFullyCached ? 100 : 30}%` }}
                         />
                      </div>
                      <button 
                        onClick={async () => {
                          if (confirm(`Remove offline data for Surah ${surahNum}?`)) {
                            await offlineService.removeDownloadedSurah(Number(surahNum), recId === 'default' ? undefined : Number(recId));
                            loadStatus();
                          }
                        }}
                        className="min-h-[40px] min-w-[40px] flex items-center justify-center text-slate-400 hover:text-rose-400 transition-colors cursor-pointer"
                        title="Remove offline data"
                      >
                        <Trash2 size={15} />
                      </button>
                   </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
