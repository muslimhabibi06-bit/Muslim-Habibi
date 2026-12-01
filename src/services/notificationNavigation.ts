export type DeepLinkTargetKind =
  | 'feed'
  | 'khatam'
  | 'premium'
  | 'market'
  | 'resources'
  | 'prayers'
  | 'home'
  | 'ramadan'
  | 'qibla'
  | 'madina-landmarks'
  | 'chat'
  | 'ummah'
  | 'profile'
  | 'leaderboard'
  | 'settings'
  | 'bookmarks'
  | 'companion'
  | 'coin-shop'
  | 'firdaus-charity'
  | 'about-creators'
  | 'wisdom'
  | 'memorise'
  | 'babynames'
  | 'pillars'
  | 'prayers-guide'
  | 'admin'
  | 'notifications';

export interface DeepLinkEventDetail {
  target: DeepLinkTargetKind | string;
  postId?: string;
  expandComments?: boolean;
  videoId?: string;
  mediaUrl?: string;
  productId?: string;
  resId?: string;
  surahNumber?: number;
  prayerName?: string;
  prayerTime?: string;
  wisdomMode?: 'ayah' | 'hadith' | 'quote';
  expandWisdomComments?: boolean;
  premiumTab?: 'overview' | 'streams' | 'soundscapes' | 'plans';
}

export interface NotificationTargetInput {
  actionUrl?: string;
  type?: string;
  title?: string;
  body?: string;
  postId?: string;
  videoId?: string;
  mediaUrl?: string;
  productId?: string;
  resId?: string;
  prayerName?: string;
  prayerTime?: string;
  wisdomMode?: string;
  expandComments?: boolean;
}

export interface ResolvedNotificationTarget {
  externalUrl?: string;
  pathname: string;
  search?: string;
  hash?: string;
  state?: Record<string, any>;
  eventDetail: DeepLinkEventDetail;
  triggerAdhan?: { prayerName: string; prayerTime?: string };
  claimPrayer?: string;
}

const KNOWN_ROUTES = new Set<string>([
  '/home',
  '/resources',
  '/market',
  '/bookmarks',
  '/leaderboard',
  '/ramadan',
  '/profile',
  '/admin',
  '/settings',
  '/settings/theme',
  '/themes',
  '/notifications',
  '/companion',
  '/talk',
  '/talk-pal',
  '/premium',
  '/qibla',
  '/madina-landmarks',
  '/madinah-landmarks',
  '/madinah',
  '/babynames',
  '/baby-names',
  '/khatam',
  '/khatam-journey',
  '/khatam_journey',
  '/memorise',
  '/aliyah',
  '/aliyah-memorise',
  '/hifz',
  '/coin-shop',
  '/coin_shop',
  '/coinshop',
  '/firdaus-charity',
  '/about-creators',
  '/about',
  '/creators',
  '/prayers',
  '/prayer_times',
  '/prayer-times',
  '/prayertimes',
  '/athan',
  '/adhan',
  '/prayers-guide',
  '/five-prayers',
  '/pillars',
  '/five-pillars',
  '/arkan',
  '/ummah',
  '/chat',
  '/feed',
  '/noortalk',
  '/wisdom',
  '/islamic-wisdom',
  '/islamic_wisdom',
]);

function normalizeResId(raw?: string | null): string | undefined {
  if (!raw) return undefined;
  const clean = raw.trim().toLowerCase();
  if (!clean) return undefined;
  if (clean === 'hajj') return 'hajj_umrah';
  if (clean === 'madinah_landmarks') return 'madina_landmarks';
  if (clean === 'calendar_view') return 'calendar';
  if (clean === 'khatam_journey') return 'khatam';
  if (clean === 'prayers' || clean === 'prayer-times' || clean === 'prayertimes' || clean === 'athan' || clean === 'adhan') {
    return 'prayer_times';
  }
  return clean;
}

function inferWisdomMode(text: string): 'ayah' | 'hadith' | 'quote' | undefined {
  if (/ayah of the day/i.test(text)) return 'ayah';
  if (/hadith of the day/i.test(text)) return 'hadith';
  if (/quote of the day/i.test(text)) return 'quote';
  return undefined;
}

function inferTargetFromMetadata(input: NotificationTargetInput): ResolvedNotificationTarget {
  const combined = `${input.title || ''} ${input.body || ''}`.trim();
  const type = (input.type || '').toLowerCase();

  if (input.postId || type === 'feed') {
    const expand = Boolean(input.expandComments || /comment|reply|thread|reaction/i.test(combined));
    const search = input.postId
      ? `?post=${encodeURIComponent(input.postId)}${expand ? '&expand=true' : ''}`
      : '';
    return {
      pathname: '/feed',
      search,
      state: input.postId ? { focusPostId: input.postId, expandComments: expand } : undefined,
      eventDetail: { target: 'feed', postId: input.postId, expandComments: expand },
    };
  }

  if (/haramain/i.test(combined)) {
    const search = input.videoId
      ? `?tab=streams&video=${encodeURIComponent(input.videoId)}`
      : '?tab=streams';
    return {
      pathname: '/premium',
      search,
      state: { tab: 'streams', videoId: input.videoId },
      eventDetail: { target: 'premium', premiumTab: 'streams', videoId: input.videoId },
    };
  }

  if (input.videoId || type === 'khatam' || type === 'video' || /khatam/i.test(combined)) {
    const search = input.videoId ? `?video=${encodeURIComponent(input.videoId)}` : '';
    return {
      pathname: '/khatam',
      search,
      state: input.videoId ? { videoId: input.videoId } : undefined,
      eventDetail: { target: 'khatam', videoId: input.videoId },
    };
  }

  if (input.productId || type === 'market' || /suq|halal product|marketplace|listing/i.test(combined)) {
    return {
      pathname: input.productId ? `/market/${encodeURIComponent(input.productId)}` : '/market',
      eventDetail: { target: 'market', productId: input.productId },
    };
  }

  if (type === 'ramadan' || /ramadan|suhoor|iftar|imsak|taraweeh|eid al-fitr/i.test(combined)) {
    return {
      pathname: '/ramadan',
      eventDetail: { target: 'ramadan' },
    };
  }

  if (type === 'whitedays' || /white day|ayyam al-beed|hijri calendar/i.test(combined)) {
    return {
      pathname: '/resources',
      search: '?resId=calendar',
      state: { activeRes: 'calendar' },
      eventDetail: { target: 'resources', resId: 'calendar' },
    };
  }

  if (type === 'tahajjud' || /tahajjud|adhkar|morning.*protection|evening.*remembrance|bedtime.*al-mulk|supplication|dua/i.test(combined)) {
    return {
      pathname: '/resources',
      search: '?resId=adhkar',
      state: { activeRes: 'adhkar' },
      eventDetail: { target: 'resources', resId: 'adhkar' },
    };
  }

  if (type === 'prayer' || type === 'prayers' || /prayer|fajr|dhuhr|asr|maghrib|isha|adhan|athan|wudu/i.test(combined)) {
    const prayerParam = input.prayerName ? `?prayer=${encodeURIComponent(input.prayerName)}` : '';
    return {
      pathname: '/prayers',
      search: prayerParam,
      eventDetail: { target: 'prayers', prayerName: input.prayerName, prayerTime: input.prayerTime },
    };
  }

  if (/ayah of the day|hadith of the day|quote of the day/i.test(combined)) {
    const mode = inferWisdomMode(combined);
    const expandWisdomComments = /reply|comment/i.test(combined);
    const params = new URLSearchParams({ wisdomSection: 'daily' });
    if (mode) params.set('wisdomMode', mode);
    if (expandWisdomComments) params.set('expandWisdomComments', 'true');
    return {
      pathname: '/home',
      search: `?${params.toString()}`,
      hash: '#tour-salam-soul',
      state: { wisdomSection: 'daily', wisdomMode: mode, expandWisdomComments },
      eventDetail: { target: 'home', wisdomMode: mode, expandWisdomComments },
    };
  }

  if (type === 'hadith' || /hadith|daily revelation/i.test(combined)) {
    return {
      pathname: '/resources',
      search: '?resId=hadith',
      state: { activeRes: 'hadith' },
      eventDetail: { target: 'resources', resId: 'hadith' },
    };
  }

  if (/jummah|al-kahf/i.test(combined)) {
    return {
      pathname: '/resources',
      search: '?resId=quran&surah=18',
      state: { activeRes: 'quran', surahNumber: 18 },
      eventDetail: { target: 'resources', resId: 'quran', surahNumber: 18 },
    };
  }

  if (/qibla/i.test(combined)) {
    return { pathname: '/qibla', eventDetail: { target: 'qibla' } };
  }

  if (/tasbih|dhikr/i.test(combined)) {
    return {
      pathname: '/resources',
      search: '?resId=tools',
      state: { activeRes: 'tools' },
      eventDetail: { target: 'resources', resId: 'tools' },
    };
  }

  if (/madina/i.test(combined)) {
    return { pathname: '/madina-landmarks', eventDetail: { target: 'madina-landmarks' } };
  }

  if (/hajj|umrah/i.test(combined)) {
    return {
      pathname: '/resources',
      search: '?resId=hajj_umrah',
      state: { activeRes: 'hajj_umrah' },
      eventDetail: { target: 'resources', resId: 'hajj_umrah' },
    };
  }

  if (/firdaus|charity/i.test(combined)) {
    return { pathname: '/firdaus-charity', eventDetail: { target: 'firdaus-charity' } };
  }

  if (/coin shop|noor coin/i.test(combined)) {
    return { pathname: '/coin-shop', eventDetail: { target: 'coin-shop' } };
  }

  if (/noortalk|ummah|reflection|story/i.test(combined) || type === 'community') {
    if (/chat|message|connection|friend/i.test(combined)) {
      return { pathname: '/chat', eventDetail: { target: 'chat' } };
    }
    return { pathname: '/feed', eventDetail: { target: 'feed' } };
  }

  if (/sanctuary pass|premium|vip|subscription|plan expired|trial|checkout|paytrust/i.test(combined)) {
    return { pathname: '/premium', eventDetail: { target: 'premium' } };
  }

  if (/habibi king|leaderboard/i.test(combined)) {
    return { pathname: '/leaderboard', eventDetail: { target: 'leaderboard' } };
  }

  if (/level|profile|friend/i.test(combined)) {
    return { pathname: '/profile', eventDetail: { target: 'profile' } };
  }

  if (/bookmark/i.test(combined)) {
    return { pathname: '/bookmarks', eventDetail: { target: 'bookmarks' } };
  }

  if (/system update|version|settings/i.test(combined)) {
    return { pathname: '/settings', eventDetail: { target: 'settings' } };
  }

  if (input.actionUrl && /^(\/#)?\/notifications/.test(input.actionUrl.trim())) {
    return { pathname: '/notifications', eventDetail: { target: 'notifications' } };
  }

  return { pathname: '/home', eventDetail: { target: 'home' } };
}

export function resolveNotificationTarget(input: NotificationTargetInput | string): ResolvedNotificationTarget {
  const payload: NotificationTargetInput =
    typeof input === 'string' ? { actionUrl: input } : input || {};

  const rawUrl = (payload.actionUrl || '').trim();
  const combinedText = `${payload.title || ''} ${payload.body || ''}`.trim();

  if (!rawUrl) {
    return inferTargetFromMetadata(payload);
  }

  if (/^https?:\/\//i.test(rawUrl)) {
    try {
      const parsedExternal = new URL(rawUrl);
      if (typeof window !== 'undefined' && parsedExternal.origin !== window.location.origin) {
        return {
          externalUrl: rawUrl,
          pathname: '/home',
          eventDetail: { target: 'home' },
        };
      }
      // Same-origin full URL -> normalize as internal path/hash
      const internal = `${parsedExternal.pathname}${parsedExternal.search}${parsedExternal.hash}`;
      return resolveNotificationTarget({ ...payload, actionUrl: internal });
    } catch {
      return inferTargetFromMetadata(payload);
    }
  }

  // Handle legacy bare hash anchors like "#chat", "#resources", "#bookmarks", "#auth", "#settings", "#adhan"
  let normalizedUrl = rawUrl;
  if (normalizedUrl.startsWith('/#/')) {
    normalizedUrl = normalizedUrl.slice(2); // '/#/prayers' -> '/prayers'
  } else if (normalizedUrl.startsWith('#/')) {
    normalizedUrl = normalizedUrl.slice(1); // '#/prayers' -> '/prayers'
  } else if (normalizedUrl.startsWith('#') && !normalizedUrl.startsWith('#post-')) {
    const anchor = normalizedUrl.slice(1);
    if (anchor === 'auth') normalizedUrl = '/profile';
    else normalizedUrl = `/${anchor}`;
  }

  // Parse outer path+search and any inner hash segment (e.g. '/?athan=Fajr&time=05:10#/adhan')
  const hashIdx = normalizedUrl.indexOf('#');
  const beforeHash = hashIdx >= 0 ? normalizedUrl.slice(0, hashIdx) : normalizedUrl;
  const afterHash = hashIdx >= 0 ? normalizedUrl.slice(hashIdx + 1) : '';

  const outerUrl = new URL(beforeHash.startsWith('/') ? beforeHash : `/${beforeHash}`, 'https://sanctuary.local');
  const outerParams = outerUrl.searchParams;
  let pathname = outerUrl.pathname || '/';

  const innerParams = new URLSearchParams();
  let fragment = '';

  if (afterHash) {
    if (afterHash.startsWith('/')) {
      const innerUrl = new URL(afterHash, 'https://sanctuary.local');
      if (pathname === '/' || pathname === '') {
        pathname = innerUrl.pathname;
      }
      innerUrl.searchParams.forEach((v, k) => innerParams.set(k, v));
    } else {
      fragment = afterHash;
    }
  }

  // Merge search params (outer + inner)
  const params = new URLSearchParams();
  outerParams.forEach((v, k) => params.set(k, v));
  innerParams.forEach((v, k) => params.set(k, v));

  // If actionUrl was generic '/notifications' or '/', check if metadata tells us a specific target
  if (
    (pathname === '/notifications' && payload.actionUrl?.trim() === '/notifications') ||
    (pathname === '/' && params.toString() === '' && !fragment)
  ) {
    if (pathname === '/notifications' && !combinedText) {
      return { pathname: '/notifications', eventDetail: { target: 'notifications' } };
    }
    const inferred = inferTargetFromMetadata({
      ...payload,
      actionUrl: pathname === '/notifications' ? '/notifications' : undefined,
    });
    if (inferred.pathname !== '/home' || pathname === '/') {
      return inferred;
    }
  }

  const athanParam = params.get('athan');
  const timeParam = params.get('time');
  const claimedPrayer = params.get('claimed_prayer');

  if (claimedPrayer) {
    return {
      pathname: '/prayers',
      claimPrayer: claimedPrayer,
      eventDetail: { target: 'prayers', prayerName: claimedPrayer },
    };
  }

  if (athanParam || pathname === '/adhan' || fragment === 'adhan') {
    const prayerName = athanParam || payload.prayerName || 'Prayer';
    const prayerTime = timeParam || payload.prayerTime || '';
    return {
      pathname: '/prayers',
      triggerAdhan: { prayerName, prayerTime },
      eventDetail: { target: 'prayers', prayerName, prayerTime },
    };
  }

  const tabParam = (params.get('tab') || '').toLowerCase();
  const viewParam = (params.get('view') || '').toLowerCase();
  const postParam = params.get('post') || (fragment.startsWith('post-') ? fragment.slice(5) : '') || payload.postId || '';
  const videoParam = params.get('video') || payload.videoId || '';
  const mediaUrlParam = params.get('mediaUrl') || payload.mediaUrl || '';
  const productParam = params.get('product') || payload.productId || '';
  const resIdParam = normalizeResId(params.get('resId') || (pathname === '/resources' ? params.get('tab') : undefined) || payload.resId);

  // 1. NoorTalk / Feed targets
  if (
    (tabParam === 'ummah' && (viewParam === 'feed' || !!postParam)) ||
    pathname === '/feed' ||
    pathname === '/noortalk' ||
    pathname === '/hub' ||
    !!postParam
  ) {
    const expand =
      params.get('expand') === 'true' ||
      Boolean(payload.expandComments) ||
      /comment|reply|thread|reaction/i.test(combinedText);
    const search = postParam
      ? `?post=${encodeURIComponent(postParam)}${expand ? '&expand=true' : ''}`
      : '';
    return {
      pathname: '/feed',
      search,
      hash: postParam ? `#post-${postParam}` : undefined,
      state: postParam ? { focusPostId: postParam, expandComments: expand } : undefined,
      eventDetail: { target: 'feed', postId: postParam || undefined, expandComments: expand },
    };
  }

  // 2. Haramain 4K Live / Premium
  if (pathname === '/premium' || tabParam === 'streams' || /haramain/i.test(combinedText)) {
    const premiumTabRaw = tabParam || (/haramain/i.test(combinedText) ? 'streams' : '');
    const premiumTab = (
      premiumTabRaw === 'streams' ||
      premiumTabRaw === 'soundscapes' ||
      premiumTabRaw === 'plans' ||
      premiumTabRaw === 'overview'
        ? premiumTabRaw
        : undefined
    ) as DeepLinkEventDetail['premiumTab'];

    const nextParams = new URLSearchParams();
    if (premiumTab) nextParams.set('tab', premiumTab);
    if (videoParam) nextParams.set('video', videoParam);
    const search = nextParams.toString() ? `?${nextParams.toString()}` : '';

    return {
      pathname: '/premium',
      search,
      state: premiumTab || videoParam ? { tab: premiumTab || 'streams', videoId: videoParam || undefined } : undefined,
      eventDetail: { target: 'premium', premiumTab, videoId: videoParam || undefined },
    };
  }

  // 3. Khatam Journey videos & hub
  if (
    resIdParam === 'khatam' ||
    pathname === '/khatam' ||
    pathname === '/khatam-journey' ||
    pathname === '/khatam_journey' ||
    ((payload.type === 'khatam' || payload.type === 'video') && (pathname === '/' || pathname === '/resources'))
  ) {
    const nextParams = new URLSearchParams();
    if (videoParam) nextParams.set('video', videoParam);
    if (mediaUrlParam) nextParams.set('mediaUrl', mediaUrlParam);
    const search = nextParams.toString() ? `?${nextParams.toString()}` : '';
    return {
      pathname: '/khatam',
      search,
      state: {
        ...(videoParam ? { videoId: videoParam } : {}),
        ...(mediaUrlParam ? { mediaUrl: mediaUrlParam } : {}),
      },
      eventDetail: {
        target: 'khatam',
        videoId: videoParam || undefined,
        mediaUrl: mediaUrlParam || undefined,
      },
    };
  }

  // 4. Market & Product detail
  if (tabParam === 'market' || pathname === '/market' || pathname.startsWith('/market/') || !!productParam) {
    const pathProd = pathname.startsWith('/market/') ? decodeURIComponent(pathname.slice('/market/'.length)) : '';
    const finalProd = productParam || pathProd;
    return {
      pathname: finalProd ? `/market/${encodeURIComponent(finalProd)}` : '/market',
      eventDetail: { target: 'market', productId: finalProd || undefined },
    };
  }

  // 5. Prayers
  if (
    tabParam === 'prayers' ||
    pathname === '/prayers' ||
    pathname === '/prayer_times' ||
    pathname === '/prayer-times' ||
    pathname === '/prayertimes' ||
    pathname === '/athan'
  ) {
    const prayer = params.get('prayer') || payload.prayerName || '';
    return {
      pathname: '/prayers',
      search: prayer ? `?prayer=${encodeURIComponent(prayer)}` : '',
      eventDetail: { target: 'prayers', prayerName: prayer || undefined },
    };
  }

  // 6. Resources & sub-modules (adhkar, calendar, hadith, hajj_umrah, quran, tools, etc.)
  if (tabParam === 'resources' || pathname === '/resources' || !!resIdParam) {
    let resolvedRes = resIdParam;
    let surahNumber = params.get('surah') ? Number(params.get('surah')) : undefined;

    if (!resolvedRes) {
      if (/jummah|al-kahf/i.test(combinedText)) {
        resolvedRes = 'quran';
        surahNumber = surahNumber || 18;
      } else if (/tahajjud|morning adhkar|evening adhkar|bedtime adhkar|adhkar/i.test(combinedText) || payload.type === 'tahajjud') {
        resolvedRes = 'adhkar';
      } else if (/white day|calendar/i.test(combinedText) || payload.type === 'whitedays') {
        resolvedRes = 'calendar';
      } else if (/hadith|revelation/i.test(combinedText) || payload.type === 'hadith') {
        resolvedRes = 'hadith';
      }
    }

    const nextParams = new URLSearchParams();
    if (resolvedRes) nextParams.set('resId', resolvedRes);
    if (surahNumber && Number.isFinite(surahNumber)) nextParams.set('surah', String(surahNumber));
    const search = nextParams.toString() ? `?${nextParams.toString()}` : '';

    return {
      pathname: '/resources',
      search,
      state: resolvedRes
        ? { activeRes: resolvedRes, ...(surahNumber ? { surahNumber } : {}) }
        : { resetRes: true },
      eventDetail: {
        target: 'resources',
        resId: resolvedRes,
        surahNumber,
      },
    };
  }

  // 7. Home / Daily Wisdom
  if (pathname === '/home' || params.has('wisdomMode') || params.has('wisdomSection')) {
    const modeParam = params.get('wisdomMode') || payload.wisdomMode || inferWisdomMode(combinedText);
    const wisdomMode = (modeParam === 'ayah' || modeParam === 'hadith' || modeParam === 'quote' ? modeParam : undefined) as
      | 'ayah'
      | 'hadith'
      | 'quote'
      | undefined;
    const wisdomSection = params.get('wisdomSection') || (wisdomMode ? 'daily' : undefined);
    const expandWisdomComments =
      params.get('expandWisdomComments') === 'true' ||
      /reply|comment/i.test(combinedText);

    const nextParams = new URLSearchParams();
    if (wisdomSection) nextParams.set('wisdomSection', wisdomSection);
    if (wisdomMode) nextParams.set('wisdomMode', wisdomMode);
    if (expandWisdomComments) nextParams.set('expandWisdomComments', 'true');
    const search = nextParams.toString() ? `?${nextParams.toString()}` : '';

    return {
      pathname: '/home',
      search,
      hash: wisdomSection || fragment === 'tour-salam-soul' ? '#tour-salam-soul' : undefined,
      state: wisdomSection || wisdomMode || expandWisdomComments
        ? { wisdomSection: wisdomSection || 'daily', wisdomMode, expandWisdomComments }
        : undefined,
      eventDetail: {
        target: 'home',
        wisdomMode,
        expandWisdomComments,
      },
    };
  }

  // 8. Query tab fallback (e.g. '/?tab=qibla', '/?tab=ramadan', '/?tab=chat', '/?tab=ummah')
  if (pathname === '/' && tabParam) {
    const mapped = `/${tabParam}`;
    if (KNOWN_ROUTES.has(mapped)) {
      return {
        pathname: mapped,
        eventDetail: { target: tabParam },
      };
    }
  }

  // 9. Known direct routes
  if (KNOWN_ROUTES.has(pathname)) {
    const queryStr = params.toString() ? `?${params.toString()}` : '';
    return {
      pathname,
      search: queryStr,
      hash: fragment ? `#${fragment}` : undefined,
      eventDetail: { target: pathname.slice(1) },
    };
  }

  return inferTargetFromMetadata(payload);
}

export function navigateToNotificationTarget(
  navigate: (to: string, opts?: any) => void,
  notification: NotificationTargetInput | string
): ResolvedNotificationTarget {
  const target = resolveNotificationTarget(notification);

  if (target.externalUrl) {
    window.location.href = target.externalUrl;
    return target;
  }

  if (target.claimPrayer) {
    window.dispatchEvent(
      new CustomEvent('sanctuary_claim_prayer', {
        detail: { prayerName: target.claimPrayer },
      })
    );
  }

  if (target.triggerAdhan) {
    window.dispatchEvent(
      new CustomEvent('trigger_test_adhan', {
        detail: {
          prayerName: target.triggerAdhan.prayerName,
          prayerTime: target.triggerAdhan.prayerTime || '',
          adhanId: localStorage.getItem('preferred-adhan-id') || 'makkah',
        },
      })
    );
  }

  const dest = `${target.pathname}${target.search || ''}${target.hash || ''}`;
  navigate(dest, target.state ? { state: target.state } : undefined);

  setTimeout(() => {
    window.dispatchEvent(
      new CustomEvent('sanctuary_deep_link', {
        detail: target.eventDetail,
      })
    );
  }, 60);

  return target;
}

export function toHashRouterUrl(actionUrl?: string): string {
  const target = resolveNotificationTarget({ actionUrl });
  return `/#${target.pathname}${target.search || ''}${target.hash || ''}`;
}
