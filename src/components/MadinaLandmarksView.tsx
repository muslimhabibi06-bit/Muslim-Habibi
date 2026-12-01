import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import {
  BookOpen,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Compass,
  Copy,
  ExternalLink,
  Footprints,
  Locate,
  MapPin,
  Minus,
  Navigation,
  Plus,
  RefreshCw,
  Route,
  Search,
  Sparkles,
} from 'lucide-react';
import {
  OpenStreetMapView,
  OsmMapStyle,
  OsmMarkerItem,
  OsmPolylineItem,
  escapeOsmHtml,
  getNativeGeoUri,
  getOsmDirectionsUrl,
} from '../lib/openStreetMap.tsx';
import {
  MADINAH_ISLAMIC_SITES,
  MADINAH_SITE_CATEGORY_META,
  MadinahIslamicSite,
  MadinahSiteCategory,
} from '../lib/madinahLandmarks';
import {
  LANDMARK_CATEGORY_META,
  MADINAH_CENTER,
  MADINAH_CURATED_LANDMARKS,
  SanctuaryLandmark,
  formatDistanceShort,
  haversineDistanceKm,
  materializeCuratedLandmarks,
} from '../lib/sanctuaryLandmarks';

interface MadinaLandmarksViewProps {
  addHasanat?: (amount: number) => void;
  incrementDua?: () => void;
  compactMode?: boolean;
}

type SiteFilter = 'all' | MadinahSiteCategory;

const VISITED_STORAGE_KEY = 'sanctuary_madinah_visited_sites';

const ZIYARAH_LOOP_ORDER = [
  'madinah_site_nabawi',
  'madinah_site_baqi',
  'madinah_site_ijabah',
  'madinah_site_uhud',
  'madinah_site_qiblatayn',
  'madinah_site_khandaq',
  'madinah_site_ghamamah',
  'madinah_site_jumuah',
  'madinah_site_quba',
  'madinah_site_miqat',
];

export default function MadinaLandmarksView({
  addHasanat,
  incrementDua,
  compactMode = false,
}: MadinaLandmarksViewProps) {
  const leafletMapRef = useRef<L.Map | null>(null);
  const [mapInstance, setMapInstance] = useState<L.Map | null>(null);

  const [selectedCategory, setSelectedCategory] = useState<SiteFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSite, setSelectedSite] = useState<MadinahIslamicSite>(MADINAH_ISLAMIC_SITES[0]);
  const [selectedAmenity, setSelectedAmenity] = useState<SanctuaryLandmark | null>(null);
  const [activePopupId, setActivePopupId] = useState<string | null>(MADINAH_ISLAMIC_SITES[0].id);

  const [mapCenter, setMapCenter] = useState<{ lat: number; lng: number }>(MADINAH_CENTER);
  const [zoomLevel, setZoomLevel] = useState<number>(14);
  const [flyNonce, setFlyNonce] = useState<number>(0);
  const [mapStyle, setMapStyle] = useState<OsmMapStyle>('roadmap');

  const [showAmenities, setShowAmenities] = useState<boolean>(true);
  const [showZiyarahTrail, setShowZiyarahTrail] = useState<boolean>(true);

  const [userGps, setUserGps] = useState<{ lat: number; lng: number } | null>(null);
  const [loadingGps, setLoadingGps] = useState(false);
  const [gpsStatus, setGpsStatus] = useState<string>(
    'Measuring distances from Al-Masjid An-Nabawi · Tap any marker for history & Dua'
  );

  const [copiedSiteId, setCopiedSiteId] = useState<string | null>(null);
  const [visitedIds, setVisitedIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(VISITED_STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  const distanceOrigin = userGps || MADINAH_CENTER;

  const madinahAmenities = useMemo<SanctuaryLandmark[]>(() => {
    if (!showAmenities) return [];
    return materializeCuratedLandmarks(
      MADINAH_CURATED_LANDMARKS.filter((item) => item.category !== 'mosque'),
      distanceOrigin
    );
  }, [showAmenities, distanceOrigin]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { all: MADINAH_ISLAMIC_SITES.length };
    for (const site of MADINAH_ISLAMIC_SITES) {
      counts[site.category] = (counts[site.category] || 0) + 1;
    }
    return counts;
  }, []);

  const filteredSites = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return MADINAH_ISLAMIC_SITES.filter((site) => {
      if (selectedCategory !== 'all' && site.category !== selectedCategory) return false;
      if (!q) return true;
      return (
        site.name.toLowerCase().includes(q) ||
        site.arabicName.includes(q) ||
        site.subLabel.toLowerCase().includes(q) ||
        site.historicalContext.toLowerCase().includes(q) ||
        site.dua.translation.toLowerCase().includes(q)
      );
    });
  }, [selectedCategory, searchQuery]);

  const selectSiteOnMap = useCallback((site: MadinahIslamicSite, zoom = 15) => {
    setSelectedAmenity(null);
    setSelectedSite(site);
    setActivePopupId(site.id);
    setMapCenter({ lat: site.lat, lng: site.lng });
    setZoomLevel(zoom);
    setFlyNonce((n) => n + 1);
  }, []);

  const handleCopyDua = useCallback(async (site: MadinahIslamicSite) => {
    const text = `${site.name} (${site.arabicName})\n${site.dua.title}\n${site.dua.arabic}\n${site.dua.transliteration}\n"${site.dua.translation}" — ${site.dua.source}`;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        const el = document.createElement('textarea');
        el.value = text;
        el.style.position = 'fixed';
        el.style.opacity = '0';
        document.body.appendChild(el);
        el.focus();
        el.select();
        document.execCommand('copy');
        document.body.removeChild(el);
      }
      setCopiedSiteId(site.id);
      setTimeout(() => setCopiedSiteId((prev) => (prev === site.id ? null : prev)), 2200);
    } catch {
      // Ignore copy failure in restricted webview
    }
  }, []);

  const handleMarkVisitedAndRecite = useCallback(
    (site: MadinahIslamicSite) => {
      const alreadyVisited = visitedIds.includes(site.id);
      if (!alreadyVisited) {
        const next = [...visitedIds, site.id];
        setVisitedIds(next);
        try {
          localStorage.setItem(VISITED_STORAGE_KEY, JSON.stringify(next));
        } catch {
          // Ignore storage quota errors
        }
        addHasanat?.(10);
        incrementDua?.();
      } else {
        addHasanat?.(5);
        incrementDua?.();
      }
    },
    [visitedIds, addHasanat, incrementDua]
  );

  // Wire interactive buttons inside Leaflet popups so popup buttons work directly
  useEffect(() => {
    const map = mapInstance || leafletMapRef.current;
    if (!map) return;

    const handlePopupOpen = (e: L.PopupEvent) => {
      const popupEl = e.popup.getElement();
      if (!popupEl) return;

      const copyBtn = popupEl.querySelector<HTMLButtonElement>('[data-madina-copy]');
      const prayBtn = popupEl.querySelector<HTMLButtonElement>('[data-madina-pray]');

      if (copyBtn) {
        copyBtn.onclick = (ev) => {
          ev.preventDefault();
          ev.stopPropagation();
          const siteId = copyBtn.getAttribute('data-madina-copy');
          const site = MADINAH_ISLAMIC_SITES.find((s) => s.id === siteId);
          if (site) {
            void handleCopyDua(site);
            copyBtn.textContent = 'Copied Dua ✓';
          }
        };
      }

      if (prayBtn) {
        prayBtn.onclick = (ev) => {
          ev.preventDefault();
          ev.stopPropagation();
          const siteId = prayBtn.getAttribute('data-madina-pray');
          const site = MADINAH_ISLAMIC_SITES.find((s) => s.id === siteId);
          if (site) {
            handleMarkVisitedAndRecite(site);
            prayBtn.textContent = 'Dua Logged (+10 Hasanat) ✓';
          }
        };
      }
    };

    map.on('popupopen', handlePopupOpen);
    return () => {
      map.off('popupopen', handlePopupOpen);
    };
  }, [mapInstance, handleCopyDua, handleMarkVisitedAndRecite]);

  const detectGpsLocation = () => {
    if (!navigator.geolocation) {
      setGpsStatus('Geolocation unavailable — measuring walking times from Al-Masjid An-Nabawi.');
      return;
    }
    setLoadingGps(true);
    setGpsStatus('Detecting your GPS coordinates...');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setUserGps(coords);
        setLoadingGps(false);
        const distToNabawi = haversineDistanceKm(coords.lat, coords.lng, MADINAH_CENTER.lat, MADINAH_CENTER.lng);
        setGpsStatus(
          `GPS active (${coords.lat.toFixed(4)}, ${coords.lng.toFixed(4)}) · ${formatDistanceShort(distToNabawi)} from Al-Masjid An-Nabawi`
        );
      },
      () => {
        setLoadingGps(false);
        setGpsStatus('Location declined — measuring distances from Al-Masjid An-Nabawi.');
      },
      { timeout: 9000, enableHighAccuracy: true }
    );
  };

  const osmPolylines = useMemo<OsmPolylineItem[]>(() => {
    if (!showZiyarahTrail) return [];
    const pts = ZIYARAH_LOOP_ORDER.map((id) => MADINAH_ISLAMIC_SITES.find((s) => s.id === id))
      .filter((s): s is MadinahIslamicSite => Boolean(s))
      .map((s) => ({ lat: s.lat, lng: s.lng }));
    if (pts.length < 2) return [];
    return [
      {
        points: pts,
        color: '#d4af37',
        weight: 2.5,
        opacity: 0.72,
        dashArray: '6 8',
      },
    ];
  }, [showZiyarahTrail]);

  const osmMarkers = useMemo<OsmMarkerItem[]>(() => {
    const list: OsmMarkerItem[] = [];

    if (userGps) {
      list.push({
        id: '__madinah_user_gps__',
        lat: userGps.lat,
        lng: userGps.lng,
        title: 'Your GPS Position',
        iconSize: [20, 20],
        zIndexOffset: 750,
        html: `<div style="width:18px;height:18px;background:#3b82f6;border:3px solid #ffffff;border-radius:50%;box-shadow:0 0 0 8px rgba(59,130,246,0.28);"></div>`,
        popupHtml: `<div style="padding:4px 2px;color:#0f172a;font-size:12px;"><strong>Your GPS Location</strong><br/><span style="color:#475569;font-size:11px;">${userGps.lat.toFixed(4)}, ${userGps.lng.toFixed(4)}</span></div>`,
      });
    }

    // Secondary overlay markers for Madinah hotels, dining, parks, medical & transit
    for (const item of madinahAmenities) {
      const meta = LANDMARK_CATEGORY_META[item.category];
      const isActiveAmenity = selectedAmenity?.id === item.id;
      const dirUrl = getOsmDirectionsUrl(item.lat, item.lng, userGps || MADINAH_CENTER);
      list.push({
        id: item.id,
        lat: item.lat,
        lng: item.lng,
        title: item.name,
        iconSize: [isActiveAmenity ? 32 : 26, isActiveAmenity ? 32 : 26],
        zIndexOffset: isActiveAmenity ? 650 : 10,
        popupMaxWidth: 270,
        html: `<div style="width:${isActiveAmenity ? 32 : 26}px;height:${isActiveAmenity ? 32 : 26}px;background:${meta.color};opacity:0.92;border:${isActiveAmenity ? '2.5px solid #ffffff' : '1.5px solid rgba(255,255,255,0.85)'};border-radius:9px;box-shadow:0 3px 10px rgba(0,0,0,0.35);display:flex;align-items:center;justify-content:center;font-size:${isActiveAmenity ? 15 : 12}px;cursor:pointer;">${meta.emoji}</div>`,
        popupHtml: `
          <div style="color:#0f172a;font-family:inherit;">
            <div style="font-size:10px;font-weight:700;text-transform:uppercase;color:#475569;margin-bottom:2px;">
              ${meta.emoji} ${escapeOsmHtml(item.subLabel)} · Madinah
            </div>
            <div style="font-weight:800;font-size:13px;color:#0f172a;margin-bottom:2px;">
              ${escapeOsmHtml(item.name)}
            </div>
            ${item.arabicName ? `<div dir="rtl" style="font-size:12px;color:#047857;font-weight:700;margin-bottom:4px;">${escapeOsmHtml(item.arabicName)}</div>` : ''}
            <div style="font-size:11px;color:#475569;margin-bottom:4px;">${escapeOsmHtml(item.address)}</div>
            <div style="font-size:11px;font-weight:700;color:#047857;margin-bottom:6px;">${formatDistanceShort(item.distanceKm)} (~${item.walkingMinutes} min walk)</div>
            <a href="${dirUrl}" target="_blank" rel="noopener noreferrer" style="display:block;text-align:center;background:#0f172a;color:#ffffff;font-weight:700;padding:6px 10px;border-radius:8px;font-size:11px;text-decoration:none;">
              OpenStreetMap Route
            </a>
          </div>
        `,
        onClick: () => {
          setSelectedAmenity(item);
          setActivePopupId(item.id);
          setMapCenter({ lat: item.lat, lng: item.lng });
          setZoomLevel(15);
          setFlyNonce((n) => n + 1);
        },
      });
    }

    // Primary Islamic Heritage Landmarks of Madinah (with interactive History + Dua popups)
    for (const site of filteredSites) {
      const meta = MADINAH_SITE_CATEGORY_META[site.category];
      const isSelected = !selectedAmenity && selectedSite.id === site.id;
      const isVisited = visitedIds.includes(site.id);
      const size = isSelected ? 44 : 36;
      const distKm = haversineDistanceKm(distanceOrigin.lat, distanceOrigin.lng, site.lat, site.lng);
      const walkMins = Math.max(1, Math.round(distKm * 12));
      const dirUrl = getOsmDirectionsUrl(site.lat, site.lng, userGps || MADINAH_CENTER);
      const briefContext =
        site.historicalContext.length > 210
          ? `${site.historicalContext.slice(0, 207).trim()}...`
          : site.historicalContext;

      list.push({
        id: site.id,
        lat: site.lat,
        lng: site.lng,
        title: site.name,
        iconSize: [size, size],
        zIndexOffset: isSelected ? 1000 : 220,
        popupMaxWidth: 320,
        html: `<div style="position:relative;width:${size}px;height:${size}px;background:${meta.color};border:${isSelected ? '3px solid #ffffff' : '2px solid rgba(255,255,255,0.92)'};border-radius:50%;box-shadow:${isSelected ? '0 0 0 6px rgba(212,175,55,0.35), 0 6px 18px rgba(0,0,0,0.5)' : '0 4px 12px rgba(0,0,0,0.42)'};display:flex;align-items:center;justify-content:center;font-size:${isSelected ? 21 : 17}px;cursor:pointer;">${meta.emoji}${isVisited ? '<span style="position:absolute;top:-3px;right:-3px;width:13px;height:13px;background:#10b981;border:2px solid #ffffff;border-radius:50%;"></span>' : ''}</div>`,
        popupHtml: `
          <div style="color:#0f172a;font-family:inherit;min-width:240px;">
            <div style="font-size:10px;font-weight:800;text-transform:uppercase;letter-spacing:0.06em;color:#047857;margin-bottom:2px;">
              ${meta.emoji} ${escapeOsmHtml(meta.label)} · ${escapeOsmHtml(site.era)}
            </div>
            <div style="font-weight:800;font-size:14px;color:#0f172a;line-height:1.25;">
              ${escapeOsmHtml(site.name)}
            </div>
            <div dir="rtl" style="font-size:13px;font-weight:700;color:#b45309;margin:2px 0 6px;border-bottom:1px solid #e2e8f0;padding-bottom:5px;">
              ${escapeOsmHtml(site.arabicName)}
            </div>
            <div style="font-size:11px;color:#334155;line-height:1.45;margin-bottom:8px;">
              <strong style="color:#0f172a;">History:</strong> ${escapeOsmHtml(briefContext)}
            </div>
            <div style="background:#f8fafc;border:1px solid #cbd5e1;border-radius:10px;padding:8px 9px;margin-bottom:8px;">
              <div style="font-size:10px;font-weight:800;text-transform:uppercase;color:#047857;margin-bottom:4px;">
                🤲 ${escapeOsmHtml(site.dua.title)}
              </div>
              <div dir="rtl" style="font-size:14px;line-height:1.8;color:#0f172a;font-weight:700;margin-bottom:4px;font-family:'Amiri','Scheherazade New',serif;">
                ${escapeOsmHtml(site.dua.arabic)}
              </div>
              <div style="font-size:10.5px;font-style:italic;color:#475569;margin-bottom:3px;">
                ${escapeOsmHtml(site.dua.transliteration)}
              </div>
              <div style="font-size:11px;color:#1e293b;line-height:1.4;">
                "${escapeOsmHtml(site.dua.translation)}"
              </div>
            </div>
            <div style="font-size:10.5px;font-weight:700;color:#0369a1;margin-bottom:7px;">
              📍 ${formatDistanceShort(distKm)} (~${walkMins} min walk)
            </div>
            <div style="display:flex;gap:6px;flex-wrap:wrap;">
              <button type="button" data-madina-pray="${escapeOsmHtml(site.id)}" style="flex:1;background:#059669;color:#ffffff;font-weight:700;padding:6px 8px;border:none;border-radius:8px;font-size:10.5px;cursor:pointer;">
                ${isVisited ? 'Recite Again (+5)' : 'Log Ziyarah (+10)'}
              </button>
              <button type="button" data-madina-copy="${escapeOsmHtml(site.id)}" style="background:#e2e8f0;color:#0f172a;font-weight:700;padding:6px 8px;border:none;border-radius:8px;font-size:10.5px;cursor:pointer;">
                Copy Dua
              </button>
              <a href="${dirUrl}" target="_blank" rel="noopener noreferrer" style="flex-basis:100%;text-align:center;background:#0f172a;color:#ffffff;font-weight:700;padding:6px 8px;border-radius:8px;font-size:10.5px;text-decoration:none;">
                OpenStreetMap Route
              </a>
            </div>
          </div>
        `,
        onClick: () => {
          selectSiteOnMap(site, 15);
        },
      });
    }

    return list;
  }, [
    userGps,
    madinahAmenities,
    selectedAmenity,
    filteredSites,
    selectedSite.id,
    visitedIds,
    distanceOrigin,
    selectSiteOnMap,
  ]);

  const selectedSiteDistanceKm = haversineDistanceKm(
    distanceOrigin.lat,
    distanceOrigin.lng,
    selectedSite.lat,
    selectedSite.lng
  );
  const selectedSiteWalkMins = Math.max(1, Math.round(selectedSiteDistanceKm * 12));

  const currentIdx = filteredSites.findIndex((s) => s.id === selectedSite.id);
  const goToAdjacentSite = (dir: -1 | 1) => {
    if (filteredSites.length === 0) return;
    const baseIdx = currentIdx >= 0 ? currentIdx : 0;
    const nextIdx = (baseIdx + dir + filteredSites.length) % filteredSites.length;
    selectSiteOnMap(filteredSites[nextIdx], 15);
  };

  return (
    <div className={compactMode ? 'space-y-4' : 'space-y-6 max-w-6xl mx-auto py-2 px-1 sm:px-2'}>
      {/* Hero Header */}
      <div className="p-5 sm:p-7 rounded-3xl bg-gradient-to-br from-brand-sidebar/90 via-[#081b28]/85 to-brand-depth/95 border border-white/10 shadow-2xl flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="space-y-1.5 min-w-0">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] font-bold uppercase tracking-widest text-emerald-400">
            <span>Madinah Al-Munawwarah</span>
            <span className="text-slate-500">·</span>
            <span className="font-arabic text-sm text-brand-primary tracking-normal">المدينة المنورة</span>
            <span className="text-slate-500">·</span>
            <span className="text-amber-300 tabular-nums">
              {visitedIds.length}/{MADINAH_ISLAMIC_SITES.length} Ziyarah Logged
            </span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            Madina Landmarks &amp; Sacred Ziyarah
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
            Explore significant Islamic sites across Madinah on an interactive Stadia / OpenStreetMap view—complete with historical context, authentic prophetic Duas, and nearby hotels, dining, medical clinics, and transit.
          </p>
          <p className="text-[11px] text-slate-400 font-medium">{gpsStatus}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={detectGpsLocation}
            disabled={loadingGps}
            className="min-h-[40px] px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs flex items-center gap-2 cursor-pointer transition-colors disabled:opacity-50 whitespace-nowrap"
          >
            {loadingGps ? <RefreshCw size={15} className="animate-spin" /> : <Locate size={15} />}
            <span>{userGps ? 'Refresh GPS' : 'My Live GPS'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setSelectedAmenity(null);
              setMapCenter(MADINAH_CENTER);
              setZoomLevel(14);
              setFlyNonce((n) => n + 1);
            }}
            className="min-h-[40px] px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap"
          >
            <Compass size={15} className="text-brand-primary" />
            <span>Center Haram An-Nabawi</span>
          </button>
        </div>
      </div>

      {/* Search, Category Filter & Layer Toggles */}
      <div className="p-3.5 rounded-2xl bg-brand-sidebar/75 border border-white/10 space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Quba, Uhud, Rawdah, Baqi, or a Dua..."
              className="w-full min-h-[40px] bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-2 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-brand-primary"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowZiyarahTrail((prev) => !prev)}
              className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                showZiyarahTrail
                  ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                  : 'bg-white/5 text-slate-300 border-white/10 hover:text-white'
              }`}
            >
              <Route size={14} />
              <span>Ziyarah Trail</span>
            </button>
            <button
              type="button"
              onClick={() => setShowAmenities((prev) => !prev)}
              className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                showAmenities
                  ? 'bg-sky-500/20 text-sky-300 border-sky-500/40'
                  : 'bg-white/5 text-slate-300 border-white/10 hover:text-white'
              }`}
            >
              <MapPin size={14} />
              <span>Hotels, Dining, Medical &amp; Transit</span>
            </button>
          </div>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-hide pb-0.5">
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-bold border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              selectedCategory === 'all'
                ? 'bg-brand-primary text-brand-depth border-brand-primary'
                : 'bg-white/5 text-slate-300 border-white/10 hover:bg-white/10'
            }`}
          >
            All Islamic Sites ({categoryCounts.all || 0})
          </button>
          {(Object.keys(MADINAH_SITE_CATEGORY_META) as MadinahSiteCategory[]).map((cat) => {
            const meta = MADINAH_SITE_CATEGORY_META[cat];
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-brand-primary text-brand-depth border-brand-primary'
                    : 'bg-white/5 text-slate-300 border-white/10 hover:bg-white/10'
                }`}
              >
                <span>{meta.emoji}</span>
                <span>{meta.shortLabel}</span>
                <span className="opacity-75 tabular-nums">({categoryCounts[cat] || 0})</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Split Grid: Stadia/OSM Map + Interactive Site History & Dua Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Left: OpenStreetMap / StadiaMaps Interactive Map */}
        <div className="lg:col-span-7 h-[430px] sm:h-[540px] rounded-3xl overflow-hidden border border-white/10 relative bg-slate-900 shadow-2xl">
          <OpenStreetMapView
            center={mapCenter}
            zoom={zoomLevel}
            flyNonce={flyNonce}
            tileStyle={mapStyle}
            markers={osmMarkers}
            polylines={osmPolylines}
            activePopupId={activePopupId}
            onMapReady={(m) => {
              leafletMapRef.current = m;
              setMapInstance(m);
            }}
            onMapClick={() => setActivePopupId(null)}
          />

          {/* Top-Left Map Style Selector */}
          <div className="absolute top-3 left-3 z-[800] flex items-center gap-1 p-1 rounded-xl bg-slate-950/85 backdrop-blur-md border border-white/15 shadow-lg">
            {(['roadmap', 'terrain', 'satellite', 'dark'] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setMapStyle(mode)}
                className={`min-h-[34px] px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                  mapStyle === mode ? 'bg-brand-primary text-brand-depth' : 'text-slate-200 hover:bg-white/10'
                }`}
              >
                {mode === 'roadmap' ? 'Street' : mode === 'terrain' ? 'Terrain' : mode === 'satellite' ? 'Satellite' : 'Night'}
              </button>
            ))}
          </div>

          {/* Top-Right Sites Counter */}
          <div className="hidden sm:flex absolute top-3 right-3 z-[800] bg-slate-950/85 backdrop-blur-md border border-white/15 px-3 py-1.5 rounded-xl items-center gap-2 shadow-lg pointer-events-none">
            <Sparkles size={13} className="text-brand-primary" />
            <span className="text-[11px] font-bold text-white tabular-nums">
              {filteredSites.length} Sacred Sites{showAmenities ? ` · ${madinahAmenities.length} Services` : ''}
            </span>
          </div>

          {/* Bottom-Right Zoom & Pop-up Reopen Controls */}
          <div className="absolute bottom-7 right-3 z-[800] flex flex-col gap-1.5">
            <button
              type="button"
              aria-label="Zoom in"
              onClick={() => {
                const map = leafletMapRef.current;
                if (map) map.setZoom((map.getZoom() ?? zoomLevel) + 1);
              }}
              className="w-10 h-10 rounded-xl bg-slate-950/90 hover:bg-slate-900 border border-white/15 text-white flex items-center justify-center shadow-lg cursor-pointer"
            >
              <Plus size={16} />
            </button>
            <button
              type="button"
              aria-label="Zoom out"
              onClick={() => {
                const map = leafletMapRef.current;
                if (map) map.setZoom(Math.max(4, (map.getZoom() ?? zoomLevel) - 1));
              }}
              className="w-10 h-10 rounded-xl bg-slate-950/90 hover:bg-slate-900 border border-white/15 text-white flex items-center justify-center shadow-lg cursor-pointer"
            >
              <Minus size={16} />
            </button>
          </div>
        </div>

        {/* Right: Detailed Historical Context & Associated Dua Card */}
        <div className="lg:col-span-5 rounded-3xl bg-gradient-to-br from-brand-sidebar/90 via-[#081b28]/85 to-brand-depth/95 border border-white/10 p-5 sm:p-6 shadow-2xl flex flex-col justify-between gap-4 max-h-[540px] overflow-y-auto">
          {selectedAmenity ? (
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1 min-w-0">
                  <p className="text-xs font-bold text-sky-300">
                    {LANDMARK_CATEGORY_META[selectedAmenity.category].emoji} {selectedAmenity.subLabel} · Madinah
                  </p>
                  <h3 className="text-xl font-black text-white leading-tight">{selectedAmenity.name}</h3>
                  {selectedAmenity.arabicName && (
                    <p className="font-arabic text-base text-brand-primary">{selectedAmenity.arabicName}</p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => selectSiteOnMap(selectedSite, 15)}
                  className="min-h-[36px] px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-bold text-white cursor-pointer shrink-0"
                >
                  Back to Sites
                </button>
              </div>
              <p className="text-xs text-slate-300">{selectedAmenity.address}</p>
              <div className="flex flex-wrap items-center gap-3 text-xs text-emerald-400 font-semibold tabular-nums">
                <span className="flex items-center gap-1">
                  <Footprints size={14} />
                  {formatDistanceShort(selectedAmenity.distanceKm)} (~{selectedAmenity.walkingMinutes} min walk)
                </span>
                {selectedAmenity.openingHours && (
                  <span className="text-slate-300">{selectedAmenity.openingHours}</span>
                )}
              </div>
              {selectedAmenity.cuisine && (
                <p className="text-xs text-slate-300">
                  <strong className="text-white">Cuisine:</strong> {selectedAmenity.cuisine}
                </p>
              )}
              {selectedAmenity.notes && (
                <p className="text-xs text-slate-300 leading-relaxed">{selectedAmenity.notes}</p>
              )}
              <div className="flex gap-2 pt-2">
                <a
                  href={getOsmDirectionsUrl(selectedAmenity.lat, selectedAmenity.lng, userGps || MADINAH_CENTER)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 min-h-[42px] px-4 rounded-xl bg-brand-primary text-brand-depth font-bold text-xs flex items-center justify-center gap-1.5"
                >
                  <Navigation size={14} />
                  OSM Directions
                </a>
                <a
                  href={getNativeGeoUri(selectedAmenity.lat, selectedAmenity.lng, selectedAmenity.name)}
                  className="min-h-[42px] px-4 rounded-xl bg-white/10 hover:bg-white/15 text-white font-bold text-xs flex items-center justify-center gap-1.5"
                >
                  <ExternalLink size={14} />
                  Maps App
                </a>
              </div>
            </div>
          ) : (
            <>
              <div className="space-y-4">
                {/* Site Header + Tour Prev/Next */}
                <div className="flex items-start justify-between gap-2">
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-bold text-emerald-400">
                      <span>{MADINAH_SITE_CATEGORY_META[selectedSite.category].emoji}</span>
                      <span>{MADINAH_SITE_CATEGORY_META[selectedSite.category].label}</span>
                      <span className="text-slate-500">·</span>
                      <span className="text-amber-300">{selectedSite.era}</span>
                    </div>
                    <h3 className="text-xl font-black text-white leading-tight">{selectedSite.name}</h3>
                    <p className="font-arabic text-lg text-brand-primary leading-relaxed">
                      {selectedSite.arabicName}
                    </p>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      aria-label="Previous Madinah site"
                      onClick={() => goToAdjacentSite(-1)}
                      className="w-9 h-9 rounded-xl bg-white/5 hover:bg-white/15 border border-white/10 text-slate-200 flex items-center justify-center cursor-pointer"
                    >
                      <ChevronLeft size={16} />
                    </button>
                    <button
                      type="button"
                      aria-label="Next Madinah site"
                      onClick={() => goToAdjacentSite(1)}
                      className="w-9 h-9 rounded-xl bg-white/5 hover:bg-white/15 border border-white/10 text-slate-200 flex items-center justify-center cursor-pointer"
                    >
                      <ChevronRight size={16} />
                    </button>
                  </div>
                </div>

                {/* Location & Distance Line */}
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-300 tabular-nums pb-3 border-b border-white/10">
                  <span className="font-semibold text-emerald-400 flex items-center gap-1">
                    <Footprints size={13} />
                    {formatDistanceShort(selectedSiteDistanceKm)} (~{selectedSiteWalkMins} min walk)
                  </span>
                  <span className="text-slate-500">·</span>
                  <span className="text-slate-300">{selectedSite.address}</span>
                </div>

                {/* Historical Context */}
                <div className="space-y-1.5">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200 flex items-center gap-1.5">
                    <BookOpen size={13} className="text-brand-primary" />
                    <span>Historical Context</span>
                  </h4>
                  <p className="text-xs text-slate-300 leading-relaxed">{selectedSite.historicalContext}</p>
                  <p className="text-[11px] text-amber-200/90 leading-relaxed pt-1">
                    <strong className="text-amber-300">Virtue:</strong> {selectedSite.virtue}
                  </p>
                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    <strong className="text-slate-200">Etiquette:</strong> {selectedSite.etiquette}
                  </p>
                </div>

                {/* Associated Site Dua */}
                <div className="rounded-2xl bg-black/35 border border-emerald-500/25 p-4 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-400">
                      {selectedSite.dua.title}
                    </span>
                    <button
                      type="button"
                      onClick={() => void handleCopyDua(selectedSite)}
                      className="min-h-[30px] px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/15 text-[11px] font-semibold text-slate-200 flex items-center gap-1 cursor-pointer"
                    >
                      {copiedSiteId === selectedSite.id ? (
                        <>
                          <Check size={12} className="text-emerald-400" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy size={12} />
                          <span>Copy Dua</span>
                        </>
                      )}
                    </button>
                  </div>
                  <p className="font-arabic text-xl text-white text-right leading-[2.05]">
                    {selectedSite.dua.arabic}
                  </p>
                  <p className="text-xs italic text-amber-200/90 leading-relaxed">
                    {selectedSite.dua.transliteration}
                  </p>
                  <p className="text-xs text-slate-200 leading-relaxed">
                    “{selectedSite.dua.translation}”
                  </p>
                  <p className="text-[10px] font-semibold text-slate-400">
                    Source: {selectedSite.dua.source}
                  </p>
                </div>
              </div>

              {/* Action Footer */}
              <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => handleMarkVisitedAndRecite(selectedSite)}
                  className={`flex-1 min-h-[42px] px-4 py-2 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                    visitedIds.includes(selectedSite.id)
                      ? 'bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 hover:bg-emerald-500/30'
                      : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
                  }`}
                >
                  <CheckCircle2 size={15} />
                  <span>
                    {visitedIds.includes(selectedSite.id) ? 'Ziyarah Logged · Recite (+5)' : 'Recite Dua & Log Ziyarah (+10)'}
                  </span>
                </button>
                <a
                  href={getOsmDirectionsUrl(selectedSite.lat, selectedSite.lng, userGps || MADINAH_CENTER)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[42px] px-3.5 py-2 rounded-xl bg-brand-primary text-brand-depth font-bold text-xs flex items-center justify-center gap-1.5"
                >
                  <Navigation size={14} />
                  <span>Route</span>
                </a>
                <a
                  href={getNativeGeoUri(selectedSite.lat, selectedSite.lng, selectedSite.name)}
                  className="min-h-[42px] px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white font-bold text-xs flex items-center justify-center gap-1"
                  aria-label="Open in device maps app"
                >
                  <ExternalLink size={14} />
                </a>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Interactive Directory Grid of All Madinah Sacred Sites */}
      <div className="rounded-3xl bg-brand-sidebar/75 border border-white/10 p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-black text-white">
              Sacred Madinah Landmarks Directory ({filteredSites.length})
            </h3>
            <p className="text-xs text-slate-400">
              Select any landmark to fly on the map and open its interactive History &amp; Dua popup.
            </p>
          </div>
        </div>

        {filteredSites.length === 0 ? (
          <div className="py-10 text-center text-xs text-slate-400">
            No Madinah landmarks match "{searchQuery}". Clear search to view all sites.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {filteredSites.map((site) => {
              const meta = MADINAH_SITE_CATEGORY_META[site.category];
              const isSelected = !selectedAmenity && selectedSite.id === site.id;
              const isVisited = visitedIds.includes(site.id);
              const distKm = haversineDistanceKm(distanceOrigin.lat, distanceOrigin.lng, site.lat, site.lng);

              return (
                <button
                  key={site.id}
                  type="button"
                  onClick={() => selectSiteOnMap(site, 15)}
                  className={`p-3 rounded-2xl border text-left flex items-start gap-3 transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-brand-primary/15 border-brand-primary/50'
                      : 'bg-white/[0.03] border-white/10 hover:bg-white/[0.07]'
                  }`}
                >
                  <span
                    className={`w-10 h-10 rounded-xl border flex items-center justify-center text-lg shrink-0 ${meta.pillColor}`}
                  >
                    {meta.emoji}
                  </span>
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <div className="flex items-center justify-between gap-1.5">
                      <p className="text-xs font-bold text-white truncate">{site.name}</p>
                      {isVisited && <CheckCircle2 size={14} className="text-emerald-400 shrink-0" />}
                    </div>
                    <p className="font-arabic text-xs text-brand-primary truncate">{site.arabicName}</p>
                    <p className="text-[11px] text-slate-400 truncate tabular-nums">
                      {site.era} · {formatDistanceShort(distKm)}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
