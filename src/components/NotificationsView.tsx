import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bell,
  Trash2,
  Clock,
  BookOpen,
  Sparkles,
  Users,
  Search,
  Check,
  CheckCheck,
  ChevronRight,
  Crown,
  Compass,
  ShoppingBag,
  Play,
  X,
  CircleDot
} from 'lucide-react';
import { notificationService, AppNotification } from '../services/notificationService';
import { navigateToNotificationTarget } from '../services/notificationNavigation';

type NotificationFilter = 'all' | 'unread' | 'system' | 'community' | 'prayers' | 'market_khatam';

function formatRelativeTime(input: Date | string): string {
  const date = new Date(input);
  const diffMs = Date.now() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
}

export default function NotificationsView() {
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [filter, setFilter] = useState<NotificationFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [permissionStatus, setPermissionStatus] = useState<NotificationPermission>(
    typeof Notification !== 'undefined' ? Notification.permission : 'granted'
  );
  const [nativeReadiness, setNativeReadiness] = useState<{
    isNative: boolean;
    notificationGranted: boolean;
    exactAlarmsGranted: boolean;
    batteryOptimizationIgnored: boolean;
  }>({
    isNative: false,
    notificationGranted: true,
    exactAlarmsGranted: true,
    batteryOptimizationIgnored: true
  });

  const refreshNativeReadiness = async () => {
    const status = await notificationService.getNativeBackgroundReadiness();
    setNativeReadiness(status);
    if (status.isNative) {
      setPermissionStatus(status.notificationGranted ? 'granted' : 'default');
    } else if (typeof Notification !== 'undefined') {
      setPermissionStatus(Notification.permission);
    }
  };

  const refreshNotifications = () => {
    const list = notificationService.getNotifications();
    const sorted = [...list].sort(
      (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );
    setNotifications(sorted);
  };

  const handleRequestPermission = async () => {
    const granted = await notificationService.requestPermission();
    setPermissionStatus(granted ? 'granted' : 'denied');
    await refreshNativeReadiness();
  };

  useEffect(() => {
    refreshNotifications();
    void refreshNativeReadiness();
    const handleUpdate = () => refreshNotifications();
    const handleFocus = () => void refreshNativeReadiness();
    window.addEventListener('notification_received', handleUpdate);
    window.addEventListener('notification_updated', handleUpdate);
    window.addEventListener('focus', handleFocus);
    return () => {
      window.removeEventListener('notification_received', handleUpdate);
      window.removeEventListener('notification_updated', handleUpdate);
      window.removeEventListener('focus', handleFocus);
    };
  }, []);

  const isPremiumNotification = (n: AppNotification) =>
    n.actionUrl === '/premium' ||
    (n.type === 'system' &&
      /premium|subscription|trial|soon getting done|half|pass/i.test(`${n.title} ${n.body}`));

  const getCategoryGroup = (n: AppNotification): 'system' | 'community' | 'prayers' | 'market_khatam' => {
    if (n.type === 'community' || n.type === 'feed') return 'community';
    if (n.type === 'prayer' || n.type === 'prayers' || n.type === 'tahajjud' || n.type === 'whitedays') return 'prayers';
    if (n.type === 'market' || n.type === 'khatam' || n.type === 'video') return 'market_khatam';
    return 'system';
  };

  const getCategoryLabel = (n: AppNotification) => {
    if (isPremiumNotification(n)) return 'System · Premium';
    switch (n.type) {
      case 'community':
        return 'Community';
      case 'feed':
        return 'Community · NoorTalk';
      case 'market':
        return 'Community · Market';
      case 'khatam':
      case 'video':
        return 'System · Khatam';
      case 'prayer':
      case 'prayers':
      case 'tahajjud':
      case 'whitedays':
        return 'System · Ibadah';
      case 'hadith':
        return 'System · Hadith';
      default:
        return 'System';
    }
  };

  const getTypeIcon = (n: AppNotification) => {
    if (isPremiumNotification(n)) return <Crown size={18} />;
    switch (n.type) {
      case 'feed':
        return <Compass size={18} />;
      case 'market':
        return <ShoppingBag size={18} />;
      case 'khatam':
      case 'video':
        return <Play size={18} />;
      case 'prayer':
      case 'prayers':
      case 'tahajjud':
      case 'whitedays':
        return <Clock size={18} />;
      case 'hadith':
        return <BookOpen size={18} />;
      case 'community':
        return <Users size={18} />;
      case 'system':
        return <Sparkles size={18} />;
      default:
        return <Bell size={18} />;
    }
  };

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  const systemCount = useMemo(
    () => notifications.filter((n) => getCategoryGroup(n) === 'system' || getCategoryGroup(n) === 'prayers').length,
    [notifications]
  );

  const communityCount = useMemo(
    () => notifications.filter((n) => getCategoryGroup(n) === 'community').length,
    [notifications]
  );

  const filteredNotifications = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return notifications.filter((n) => {
      const matchesSearch =
        !q ||
        n.title.toLowerCase().includes(q) ||
        n.body.toLowerCase().includes(q) ||
        getCategoryLabel(n).toLowerCase().includes(q);

      const group = getCategoryGroup(n);
      const matchesFilter =
        filter === 'all' ||
        (filter === 'unread' && !n.read) ||
        (filter === 'system' && (group === 'system' || group === 'prayers' || n.type === 'khatam' || n.type === 'video')) ||
        (filter === 'community' && (group === 'community' || n.type === 'market')) ||
        (filter === 'prayers' && group === 'prayers') ||
        (filter === 'market_khatam' && group === 'market_khatam');

      return matchesSearch && matchesFilter;
    });
  }, [notifications, searchQuery, filter]);

  const handleNotificationClick = (n: AppNotification) => {
    if (!n.read) {
      notificationService.markAsRead(n.id);
    }
    navigateToNotificationTarget(navigate, n);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-5 pb-24 px-2 sm:px-4">
      {/* Compact Header & Bulk Actions */}
      <header className="rounded-3xl bg-gradient-to-br from-brand-sidebar/90 via-[#081b28]/85 to-brand-depth/95 border border-white/10 p-5 sm:p-6 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Notifications
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 font-medium tabular-nums">
            <span>{unreadCount} unread</span>
            <span aria-hidden="true" className="mx-2 text-slate-600">·</span>
            <span>{notifications.length} total alerts</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => notificationService.triggerTestLockScreenNotification()}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-white/5 border border-brand-primary/35 text-brand-primary hover:bg-brand-primary/15 font-semibold text-xs sm:text-sm transition-all flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
          >
            <Bell size={15} />
            <span>Test Lock-Screen</span>
          </button>
          {unreadCount > 0 && (
            <button
              type="button"
              onClick={() => notificationService.markAllAsRead()}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-brand-primary text-brand-depth font-semibold text-xs sm:text-sm hover:brightness-110 active:scale-[0.98] transition-all flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
            >
              <CheckCheck size={16} />
              <span>Mark All Read</span>
            </button>
          )}
          {notifications.length > 0 && (
            <button
              type="button"
              onClick={() => notificationService.clearAll()}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-slate-300 hover:text-rose-400 hover:border-rose-500/30 font-medium text-xs sm:text-sm transition-all flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Trash2 size={15} />
              <span>Clear History</span>
            </button>
          )}
        </div>
      </header>

      {/* Permission Request Strip (Web & Native Android APK) */}
      {(nativeReadiness.isNative ? !nativeReadiness.notificationGranted : typeof Notification !== 'undefined' && permissionStatus !== 'granted') && (
        <div className="bg-amber-500/10 border border-amber-500/25 px-4 py-3.5 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-xs sm:text-sm text-amber-200 font-medium">
            Enable notifications so prayer calls, upcoming alerts, and community updates appear even when locked or closed.
          </p>
          <button
            type="button"
            onClick={handleRequestPermission}
            className="min-h-[44px] px-4 py-2 bg-amber-400 text-slate-950 font-semibold text-xs rounded-xl hover:brightness-105 transition-all cursor-pointer whitespace-nowrap shrink-0"
          >
            Allow Alerts
          </button>
        </div>
      )}

      {/* Native Android APK Exact Alarm & Background Execution Strip */}
      {nativeReadiness.isNative && (!nativeReadiness.exactAlarmsGranted || !nativeReadiness.batteryOptimizationIgnored) && (
        <div className="bg-emerald-500/10 border border-emerald-500/25 px-4 py-3.5 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-xs sm:text-sm text-emerald-100 font-medium">
            Allow exact background alarms & unrestricted battery mode so Adhan and prayer alerts fire reliably while locked or closed.
          </p>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {!nativeReadiness.exactAlarmsGranted && (
              <button
                type="button"
                onClick={async () => {
                  await notificationService.openExactAlarmSettings();
                  await refreshNativeReadiness();
                }}
                className="min-h-[44px] px-4 py-2 bg-emerald-400 text-slate-950 font-semibold text-xs rounded-xl hover:brightness-105 transition-all cursor-pointer whitespace-nowrap"
              >
                Allow Exact Alarms
              </button>
            )}
            {!nativeReadiness.batteryOptimizationIgnored && (
              <button
                type="button"
                onClick={() => {
                  notificationService.requestBatteryOptimizationExemption();
                  setTimeout(() => void refreshNativeReadiness(), 1000);
                }}
                className="min-h-[44px] px-4 py-2 bg-white/10 border border-emerald-400/35 text-emerald-200 font-semibold text-xs rounded-xl hover:bg-white/15 transition-all cursor-pointer whitespace-nowrap"
              >
                Allow Background Run
              </button>
            )}
          </div>
        </div>
      )}

      {/* Search & Category Tabs */}
      <div className="space-y-3">
        <div className="relative">
          <Search
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
            size={16}
          />
          <input
            type="text"
            placeholder="Search system or community notifications..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full min-h-[44px] bg-white/5 border border-white/10 rounded-xl py-2.5 pl-10 pr-10 text-sm text-white placeholder-slate-400 focus:outline-none focus:border-brand-primary/60 transition-colors"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="absolute right-2 top-1/2 -translate-y-1/2 min-h-[36px] min-w-[36px] flex items-center justify-center text-slate-400 hover:text-white cursor-pointer"
            >
              <X size={15} />
            </button>
          )}
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-hide pb-1">
          {(
            [
              { id: 'all', label: `All (${notifications.length})` },
              { id: 'unread', label: `Unread (${unreadCount})` },
              { id: 'system', label: `System (${systemCount})` },
              { id: 'community', label: `Community (${communityCount})` },
              { id: 'prayers', label: 'Prayers' },
              { id: 'market_khatam', label: 'Market & Khatam' }
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`min-h-[40px] px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                filter === tab.id
                  ? 'bg-brand-primary text-brand-depth shadow-sm'
                  : 'bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Scrollable Clean Notification List */}
      <section
        aria-label="Notifications history"
        className="bg-gradient-to-br from-brand-sidebar/90 via-[#081b28]/85 to-brand-depth/95 border border-white/10 rounded-3xl overflow-hidden shadow-2xl"
      >
        {filteredNotifications.length === 0 ? (
          <div className="py-16 px-6 text-center space-y-3">
            <div className="w-14 h-14 bg-white/5 rounded-2xl flex items-center justify-center mx-auto text-slate-400">
              <Bell size={26} />
            </div>
            <div className="space-y-1">
              <h3 className="text-base font-semibold text-white">No notifications to show</h3>
              <p className="text-xs sm:text-sm text-slate-400 max-w-sm mx-auto">
                {filter === 'unread'
                  ? 'You have read all past system and community notifications.'
                  : 'New prayer alerts, subscription notices, and community replies will appear here.'}
              </p>
            </div>
          </div>
        ) : (
          <div className="max-h-[64vh] overflow-y-auto overscroll-contain divide-y divide-white/10">
            {filteredNotifications.map((n) => {
              const isUnread = !n.read;
              return (
                <div
                  key={n.id}
                  onClick={() => handleNotificationClick(n)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleNotificationClick(n);
                    }
                  }}
                  className={`w-full text-left px-4 sm:px-5 py-4 flex items-start gap-3.5 transition-colors cursor-pointer group ${
                    isUnread
                      ? 'bg-brand-primary/[0.08] hover:bg-brand-primary/[0.12]'
                      : 'bg-transparent opacity-80 hover:opacity-100 hover:bg-white/[0.03]'
                  }`}
                >
                  {/* Unread Dot + Icon Container */}
                  <div className="relative shrink-0 mt-0.5">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center border ${
                        isUnread
                          ? 'bg-brand-primary/20 border-brand-primary/40 text-brand-primary'
                          : 'bg-white/5 border-white/10 text-slate-400'
                      }`}
                    >
                      {getTypeIcon(n)}
                    </div>
                    {isUnread && (
                      <span
                        aria-label="Unread notification"
                        className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-brand-primary ring-2 ring-brand-sidebar"
                      />
                    )}
                  </div>

                  {/* Content + Metadata */}
                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex items-start justify-between gap-2">
                      <h4
                        className={`text-sm sm:text-base leading-snug ${
                          isUnread ? 'font-bold text-white' : 'font-medium text-slate-300'
                        }`}
                      >
                        {n.title}
                      </h4>
                      <span className="text-[11px] font-mono tabular-nums text-slate-400 whitespace-nowrap shrink-0 pt-0.5">
                        {formatRelativeTime(n.timestamp)}
                      </span>
                    </div>

                    <p
                      className={`text-xs sm:text-sm leading-relaxed ${
                        isUnread ? 'text-slate-200' : 'text-slate-400'
                      }`}
                    >
                      {n.body}
                    </p>

                    {/* Clean Unboxed Metadata Row with Explicit Read/Unread Status */}
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 pt-1 text-xs">
                      <span className="text-slate-400 font-medium">{getCategoryLabel(n)}</span>
                      <span aria-hidden="true" className="text-slate-600">·</span>
                      {isUnread ? (
                        <span className="inline-flex items-center gap-1 font-semibold text-brand-primary">
                          <CircleDot size={12} />
                          Unread
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 font-medium text-emerald-400/90">
                          <CheckCheck size={13} />
                          Read
                        </span>
                      )}
                      <span aria-hidden="true" className="text-slate-600">·</span>
                      <span className="text-slate-400 group-hover:text-brand-primary transition-colors inline-flex items-center gap-0.5">
                        Open <ChevronRight size={12} />
                      </span>
                    </div>
                  </div>

                  {/* Individual Read Toggle & Delete Actions */}
                  <div className="flex items-center gap-1 shrink-0 self-center">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        notificationService.toggleRead(n.id);
                      }}
                      title={isUnread ? 'Mark as read' : 'Mark as unread'}
                      aria-label={isUnread ? 'Mark as read' : 'Mark as unread'}
                      className="min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center text-slate-400 hover:text-brand-primary hover:bg-white/10 transition-colors cursor-pointer"
                    >
                      {isUnread ? <Check size={17} /> : <CircleDot size={16} />}
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        notificationService.deleteNotification(n.id);
                      }}
                      title="Delete notification"
                      aria-label="Delete notification"
                      className="min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
                    >
                      <Trash2 size={16} />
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
