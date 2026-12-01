import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import L from 'leaflet';
import {
  Compass,
  Info,
  MapPin,
  X,
  Sparkles,
  Navigation,
  Locate,
  RefreshCw,
  Plus,
  Minus,
  ExternalLink,
  Clock,
  Footprints,
} from 'lucide-react';
import {
  OpenStreetMapView,
  OsmMapStyle,
  OsmMarkerItem,
  OsmPolylineItem,
  OsmCircleItem,
  escapeOsmHtml,
  geocodePlaceOsm,
  getNativeGeoUri,
  getOsmDirectionsUrl,
} from '../lib/openStreetMap.tsx';
import {
  CoreLandmarkCategory,
  CORE_LANDMARK_CATEGORIES,
  LANDMARK_CATEGORY_META,
  MADINAH_CENTER,
  MADINAH_CURATED_LANDMARKS,
  MAKKAH_CENTER,
  MAKKAH_CURATED_LANDMARKS,
  SanctuaryLandmark,
  WORLD_COUNTRIES_DIRECTORY,
  WORLD_COUNTRY_LANDMARKS,
  WORLD_REGION_META,
  WorldRegionId,
  fetchNominatimMosquesFallback,
  fetchOsmLandmarksAround,
  formatDistanceShort,
  getAllCuratedGlobalLandmarks,
  getCountryPresetByName,
  materializeCuratedLandmarks,
} from '../lib/sanctuaryLandmarks';
import MadinaLandmarksView from './MadinaLandmarksView.tsx';

type QiblaServiceCategory = 'all' | CoreLandmarkCategory;
type LocationScope = 'both' | 'local' | 'makkah' | 'madinah' | 'global';

const KAABA_COORDS = MAKKAH_CENTER;

const CORE_MAKKAH_SEEDS = MAKKAH_CURATED_LANDMARKS.filter((item) =>
  (CORE_LANDMARK_CATEGORIES as string[]).includes(item.category)
);

const CORE_MADINAH_SEEDS = MADINAH_CURATED_LANDMARKS.filter((item) =>
  (CORE_LANDMARK_CATEGORIES as string[]).includes(item.category)
);

export default function QiblaView({
  addHasanat,
  incrementDua,
}: {
  addHasanat?: (amount: number) => void;
  incrementDua?: () => void;
} = {}) {
  const leafletMapRef = useRef<L.Map | null>(null);

  const [heading, setHeading] = useState(0);
  const [qiblaDirection, setQiblaDirection] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [isCalibrating, setIsCalibrating] = useState(false);
  const [hasSensorSignal, setHasSensorSignal] = useState(false);
  const [calibrationProgress, setCalibrationProgress] = useState(0);

  const [activeView, setActiveView] = useState<'split' | 'map' | 'compass' | 'madina'>('split');
  const [locationScope, setLocationScope] = useState<LocationScope>('both');
  const [mapCenter, setMapCenter] = useState<{ lat: number; lng: number }>(KAABA_COORDS);
  const [mapZoom, setMapZoom] = useState<number>(15);
  const [flyNonce, setFlyNonce] = useState<number>(0);
  const [mapStyle, setMapStyle] = useState<OsmMapStyle>('roadmap');
  const [selectedServiceCat, setSelectedServiceCat] = useState<QiblaServiceCategory>('all');
  const [worldRegion, setWorldRegion] = useState<WorldRegionId>('all');
  const [selectedCountry, setSelectedCountry] = useState<string>('__all_countries__');
  const [activeCountryCenter, setActiveCountryCenter] = useState<{ lat: number; lng: number } | null>(null);
  const [globalServices, setGlobalServices] = useState<SanctuaryLandmark[]>(() =>
    materializeCuratedLandmarks(getAllCuratedGlobalLandmarks(), KAABA_COORDS)
  );
  const [localServices, setLocalServices] = useState<SanctuaryLandmark[]>([]);
  const [makkahServices, setMakkahServices] = useState<SanctuaryLandmark[]>(() =>
    materializeCuratedLandmarks(CORE_MAKKAH_SEEDS, KAABA_COORDS)
  );
  const [madinahServices, setMadinahServices] = useState<SanctuaryLandmark[]>(() =>
    materializeCuratedLandmarks(CORE_MADINAH_SEEDS, MADINAH_CENTER)
  );
  const [selectedService, setSelectedService] = useState<SanctuaryLandmark | null>(null);
  const [activePopupId, setActivePopupId] = useState<string | null>(null);
  const [loadingServices, setLoadingServices] = useState<boolean>(false);

  useEffect(() => {
    let interval: any;
    if (isCalibrating) {
      setCalibrationProgress(0);
      interval = setInterval(() => {
        setCalibrationProgress((prev) => {
          if (prev >= 100) {
            clearInterval(interval);
            return 100;
          }
          return prev + 5;
        });
      }, 150);
    }
    return () => clearInterval(interval);
  }, [isCalibrating]);

  const calculateQibla = (lat: number, lng: number) => {
    const kaabaLat = KAABA_COORDS.lat;
    const kaabaLng = KAABA_COORDS.lng;

    const φ1 = (lat * Math.PI) / 180;
    const φ2 = (kaabaLat * Math.PI) / 180;
    const Δλ = ((kaabaLng - lng) * Math.PI) / 180;

    const y = Math.sin(Δλ);
    const x = Math.cos(φ1) * Math.tan(φ2) - Math.sin(φ1) * Math.cos(Δλ);
    let qibla = (Math.atan2(y, x) * 180) / Math.PI;
    qibla = (qibla + 360) % 360;
    return qibla;
  };

  const loadMakkahLandmarks = useCallback(async (originForDist?: { lat: number; lng: number } | null) => {
    const curated = materializeCuratedLandmarks(CORE_MAKKAH_SEEDS, originForDist || KAABA_COORDS);
    setMakkahServices(curated);

    const { items } = await fetchOsmLandmarksAround(KAABA_COORDS.lat, KAABA_COORDS.lng, 3, KAABA_COORDS, {
      includeExtras: false,
      cityZone: 'Makkah',
    });

    const coreOsm = items.filter((i) => (CORE_LANDMARK_CATEGORIES as string[]).includes(i.category));
    const merged: SanctuaryLandmark[] = [...curated];
    const seen = new Set(curated.map((c) => `${c.category}_${c.name.toLowerCase().slice(0, 18)}`));
    for (const item of coreOsm) {
      const k = `${item.category}_${item.name.toLowerCase().slice(0, 18)}`;
      if (!seen.has(k)) {
        seen.add(k);
        merged.push(item);
      }
    }
    setMakkahServices(merged);
  }, []);

  const loadMadinahLandmarks = useCallback(async (originForDist?: { lat: number; lng: number } | null) => {
    const curated = materializeCuratedLandmarks(CORE_MADINAH_SEEDS, originForDist || MADINAH_CENTER);
    setMadinahServices(curated);

    const { items } = await fetchOsmLandmarksAround(MADINAH_CENTER.lat, MADINAH_CENTER.lng, 3.5, MADINAH_CENTER, {
      includeExtras: false,
      cityZone: 'Madinah',
    });

    const coreOsm = items.filter((i) => (CORE_LANDMARK_CATEGORIES as string[]).includes(i.category));
    const merged: SanctuaryLandmark[] = [...curated];
    const seen = new Set(curated.map((c) => `${c.category}_${c.name.toLowerCase().slice(0, 18)}`));
    for (const item of coreOsm) {
      const k = `${item.category}_${item.name.toLowerCase().slice(0, 18)}`;
      if (!seen.has(k)) {
        seen.add(k);
        merged.push(item);
      }
    }
    setMadinahServices(merged);
  }, []);

  const fetchNearbyEssentialServices = useCallback(
    async (lat: number, lng: number) => {
      setLoadingServices(true);
      const isNearKaaba =
        Math.abs(lat - KAABA_COORDS.lat) < 0.03 && Math.abs(lng - KAABA_COORDS.lng) < 0.03;

      const { items } = await fetchOsmLandmarksAround(lat, lng, 4, { lat, lng }, {
        includeExtras: false,
        cityZone: isNearKaaba ? 'Makkah' : 'Local',
      });

      let coreLocal = items.filter((i) => (CORE_LANDMARK_CATEGORIES as string[]).includes(i.category));
      if (!isNearKaaba && coreLocal.length === 0) {
        const wider = await fetchOsmLandmarksAround(lat, lng, 12, { lat, lng }, {
          includeExtras: false,
          cityZone: 'Local',
        });
        coreLocal = wider.items.filter((i) => (CORE_LANDMARK_CATEGORIES as string[]).includes(i.category));
        if (coreLocal.filter((i) => i.category === 'mosque').length === 0) {
          const nomMosques = await fetchNominatimMosquesFallback(lat, lng, 20, { lat, lng }, 'Local');
          coreLocal = [...nomMosques, ...coreLocal];
        }
      }
      if (!isNearKaaba) {
        setLocalServices(coreLocal);
      } else {
        setLocalServices([]);
      }
      await Promise.all([
        loadMakkahLandmarks(isNearKaaba ? { lat, lng } : KAABA_COORDS),
        loadMadinahLandmarks(MADINAH_CENTER),
      ]);
      setLoadingServices(false);
    },
    [loadMakkahLandmarks, loadMadinahLandmarks]
  );

  const detectGpsLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser. Showing Holy Kaaba & Makkah landmarks.');
      setLocation(KAABA_COORDS);
      setQiblaDirection(calculateQibla(KAABA_COORDS.lat, KAABA_COORDS.lng));
      fetchNearbyEssentialServices(KAABA_COORDS.lat, KAABA_COORDS.lng);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        setError(null);
        setLocation({ lat: latitude, lng: longitude });
        setQiblaDirection(calculateQibla(latitude, longitude));
        setMapCenter({ lat: latitude, lng: longitude });
        setMapZoom(15);
        setFlyNonce((n) => n + 1);
        fetchNearbyEssentialServices(latitude, longitude);
      },
      () => {
        setError('Location access declined. Displaying Qibla & verified landmarks around Masjid Al-Haram, Makkah.');
        setLocation(KAABA_COORDS);
        setQiblaDirection(0);
        setMapCenter(KAABA_COORDS);
        setMapZoom(15);
        setFlyNonce((n) => n + 1);
        fetchNearbyEssentialServices(KAABA_COORDS.lat, KAABA_COORDS.lng);
      },
      { timeout: 10000, enableHighAccuracy: true }
    );
  }, [fetchNearbyEssentialServices]);

  useEffect(() => {
    detectGpsLocation();

    const handleOrientation = (e: DeviceOrientationEvent) => {
      setHasSensorSignal(true);
      if ((e as any).webkitCompassHeading) {
        setHeading((e as any).webkitCompassHeading);
      } else if (e.alpha !== null) {
        setHeading(360 - e.alpha);
      }
    };

    if ('ondeviceorientationabsolute' in window) {
      (window as any).addEventListener('deviceorientationabsolute', handleOrientation);
    } else if ('ondeviceorientation' in window) {
      (window as any).addEventListener('deviceorientation', handleOrientation);
    }

    return () => {
      (window as any).removeEventListener('deviceorientationabsolute', handleOrientation);
      (window as any).removeEventListener('deviceorientation', handleOrientation);
    };
  }, [detectGpsLocation]);

  const relativeQibla = (qiblaDirection - heading + 360) % 360;
  const isAligned = Math.abs(relativeQibla) < 5 || Math.abs(relativeQibla - 360) < 5;

  const scopedServices = useMemo(() => {
    if (locationScope === 'global') {
      return globalServices;
    }
    if (locationScope === 'local') {
      return localServices.length > 0 ? localServices : makkahServices;
    }
    if (locationScope === 'makkah') {
      return makkahServices;
    }
    if (locationScope === 'madinah') {
      return madinahServices;
    }
    // 'both': combine local GPS landmarks + Makkah landmarks without duplicate IDs
    const seenIds = new Set<string>();
    const combined: SanctuaryLandmark[] = [];
    for (const item of [...localServices, ...makkahServices]) {
      if (!seenIds.has(item.id)) {
        seenIds.add(item.id);
        combined.push(item);
      }
    }
    return combined;
  }, [locationScope, localServices, makkahServices, madinahServices, globalServices]);

  const filteredServices = useMemo(() => {
    if (selectedServiceCat === 'all') return scopedServices;
    return scopedServices.filter((s) => s.category === selectedServiceCat);
  }, [scopedServices, selectedServiceCat]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { all: scopedServices.length };
    scopedServices.forEach((s) => {
      counts[s.category] = (counts[s.category] || 0) + 1;
    });
    return counts;
  }, [scopedServices]);

  const handleWorldCountrySelect = async (countryName: string) => {
    setLocationScope('global');
    setSelectedCountry(countryName);
    setSelectedService(null);
    setActivePopupId(null);

    if (countryName === '__all_countries__') {
      setActiveCountryCenter(null);
      setGlobalServices(materializeCuratedLandmarks(getAllCuratedGlobalLandmarks(), KAABA_COORDS));
      setMapCenter({ lat: 24.5, lng: 22.0 });
      setMapZoom(2);
      setFlyNonce((n) => n + 1);
      return;
    }

    const preset = getCountryPresetByName(countryName);
    const dirEntry = WORLD_COUNTRIES_DIRECTORY.find(
      (c) => c.country.toLowerCase() === countryName.toLowerCase()
    );
    let coords =
      preset?.center ||
      (dirEntry?.lat !== undefined && dirEntry?.lng !== undefined
        ? { lat: dirEntry.lat, lng: dirEntry.lng }
        : null);

    setLoadingServices(true);
    if (!coords) {
      const geo = await geocodePlaceOsm(countryName);
      if (geo) coords = { lat: geo.lat, lng: geo.lng };
    }
    if (!coords) {
      setLoadingServices(false);
      return;
    }

    setActiveCountryCenter(coords);
    setQiblaDirection(calculateQibla(coords.lat, coords.lng));
    setMapCenter(coords);
    setMapZoom(13);
    setFlyNonce((n) => n + 1);

    const curated = materializeCuratedLandmarks(preset?.landmarks || [], coords);
    setGlobalServices(curated);

    const { items } = await fetchOsmLandmarksAround(coords.lat, coords.lng, 5, coords, {
      includeExtras: false,
      cityZone: 'Global',
    });
    const coreOsm = items.filter((i) => (CORE_LANDMARK_CATEGORIES as string[]).includes(i.category));
    const merged: SanctuaryLandmark[] = [...curated];
    const seen = new Set(curated.map((c) => `${c.category}_${c.name.toLowerCase().slice(0, 18)}`));
    for (const item of coreOsm) {
      const k = `${item.category}_${item.name.toLowerCase().slice(0, 18)}`;
      if (!seen.has(k)) {
        seen.add(k);
        merged.push(item);
      }
    }
    setGlobalServices(merged);
    if (merged.length > 0) {
      setSelectedService(merged[0]);
    }
    setLoadingServices(false);
  };

  const handleScopeChange = (nextScope: LocationScope) => {
    setLocationScope(nextScope);
    setSelectedService(null);
    setActivePopupId(null);
    if (nextScope === 'global') {
      void handleWorldCountrySelect(selectedCountry);
      return;
    }
    if (nextScope === 'makkah') {
      setMapCenter(KAABA_COORDS);
      setMapZoom(15);
      setFlyNonce((n) => n + 1);
    } else if (nextScope === 'madinah') {
      setQiblaDirection(calculateQibla(MADINAH_CENTER.lat, MADINAH_CENTER.lng));
      setMapCenter(MADINAH_CENTER);
      setMapZoom(14);
      setFlyNonce((n) => n + 1);
    } else if (nextScope === 'local' && location) {
      setQiblaDirection(calculateQibla(location.lat, location.lng));
      setMapCenter(location);
      setMapZoom(15);
      setFlyNonce((n) => n + 1);
    } else if (nextScope === 'both') {
      const target = location || KAABA_COORDS;
      if (location) setQiblaDirection(calculateQibla(location.lat, location.lng));
      setMapCenter(target);
      setMapZoom(14);
      setFlyNonce((n) => n + 1);
    }
  };

  const osmPolylines = useMemo<OsmPolylineItem[]>(() => {
    const originPoint =
      locationScope === 'global' && activeCountryCenter
        ? activeCountryCenter
        : locationScope === 'madinah'
          ? MADINAH_CENTER
          : location;
    if (!originPoint) return [];
    if (
      Math.abs(originPoint.lat - KAABA_COORDS.lat) < 0.0005 &&
      Math.abs(originPoint.lng - KAABA_COORDS.lng) < 0.0005
    ) {
      return [];
    }
    return [
      {
        points: [originPoint, KAABA_COORDS],
        color: '#d4af37',
        weight: 3,
        opacity: 0.9,
        dashArray: '8 8',
      },
    ];
  }, [location, locationScope, activeCountryCenter]);

  const osmCircles = useMemo<OsmCircleItem[]>(() => {
    const circles: OsmCircleItem[] = [];
    if (locationScope === 'global') {
      if (activeCountryCenter) {
        circles.push({ center: activeCountryCenter, radiusMeters: 3500, fillOpacity: 0.05 });
      }
      return circles;
    }
    if (locationScope === 'madinah') {
      circles.push({ center: MADINAH_CENTER, radiusMeters: 3500, color: '#10b981', fillColor: '#10b981', fillOpacity: 0.05 });
      return circles;
    }
    if (location && locationScope !== 'makkah') {
      circles.push({ center: location, radiusMeters: 3000, fillOpacity: 0.05 });
    }
    if (locationScope !== 'local') {
      circles.push({ center: KAABA_COORDS, radiusMeters: 3000, color: '#d4af37', fillColor: '#d4af37', fillOpacity: 0.04 });
    }
    return circles;
  }, [location, locationScope, activeCountryCenter]);

  const osmMarkers = useMemo<OsmMarkerItem[]>(() => {
    const list: OsmMarkerItem[] = [
      {
        id: '__kaaba__',
        lat: KAABA_COORDS.lat,
        lng: KAABA_COORDS.lng,
        title: 'Holy Kaaba · Masjid Al-Haram',
        iconSize: [44, 44],
        zIndexOffset: 900,
        html: `<div style="width:44px;height:44px;background:#d97706;border:3px solid #fde68a;border-radius:50%;box-shadow:0 4px 16px rgba(217,119,6,0.55);display:flex;align-items:center;justify-content:center;font-size:22px;cursor:pointer;">🕋</div>`,
        popupHtml: `<div style="padding:4px 2px;color:#0f172a;"><p style="font-weight:700;font-size:12px;margin:0 0 2px;">Holy Kaaba · Masjid Al-Haram</p><p style="font-size:11px;color:#475569;margin:0;">Qibla Destination (21.4225° N, 39.8262° E)</p></div>`,
        onClick: () => setActivePopupId('__kaaba__'),
      },
    ];

    if (location) {
      list.push({
        id: '__user__',
        lat: location.lat,
        lng: location.lng,
        title: 'Your Active Location',
        iconSize: [22, 22],
        zIndexOffset: 850,
        html: `<div style="width:20px;height:20px;background:#3b82f6;border:3px solid #ffffff;border-radius:50%;box-shadow:0 0 0 8px rgba(59,130,246,0.3);"></div>`,
        popupHtml: `<div style="padding:4px 2px;color:#0f172a;"><p style="font-weight:700;font-size:12px;margin:0 0 2px;">Your Active Location</p><p style="font-size:11px;color:#475569;margin:0;">Qibla Angle: ${Math.round(qiblaDirection)}° N</p></div>`,
        onClick: () => setActivePopupId('__user__'),
      });
    }

    for (const svc of filteredServices) {
      const meta = LANDMARK_CATEGORY_META[svc.category];
      const isSelected = selectedService?.id === svc.id;
      const size = isSelected ? 42 : 34;
      list.push({
        id: svc.id,
        lat: svc.lat,
        lng: svc.lng,
        title: svc.name,
        iconSize: [size, size],
        zIndexOffset: isSelected ? 1000 : 20,
        html: `<div style="width:${size}px;height:${size}px;background:${meta.color};border:${isSelected ? '3px solid #ffffff' : '2px solid rgba(255,255,255,0.92)'};border-radius:12px;box-shadow:0 4px 12px rgba(0,0,0,0.45);display:flex;align-items:center;justify-content:center;font-size:${isSelected ? 20 : 16}px;cursor:pointer;">${meta.emoji}</div>`,
        popupHtml: `
          <div style="padding:4px 2px;max-width:225px;color:#0f172a;">
            <p style="font-size:10px;font-weight:700;text-transform:uppercase;color:#475569;margin:0 0 2px;">${meta.emoji} ${escapeOsmHtml(svc.subLabel)}${svc.cityZone === 'Makkah' ? ' · Makkah' : svc.cityZone === 'Madinah' ? ' · Madinah' : ''}</p>
            <p style="font-weight:700;font-size:13px;margin:0 0 2px;line-height:1.3;">${escapeOsmHtml(svc.name)}</p>
            <p style="font-size:11px;color:#475569;margin:0 0 4px;">${escapeOsmHtml(svc.address)}</p>
            <p style="font-size:11px;font-weight:700;color:#047857;margin:0;">${formatDistanceShort(svc.distanceKm)} · ~${svc.walkingMinutes} min walk</p>
          </div>
        `,
        onClick: () => {
          setSelectedService(svc);
          setActivePopupId(svc.id);
          setMapCenter({ lat: svc.lat, lng: svc.lng });
          setMapZoom(16);
          setFlyNonce((n) => n + 1);
        },
      });
    }

    return list;
  }, [filteredServices, location, qiblaDirection, selectedService?.id]);

  return (
    <div className="max-w-5xl mx-auto space-y-6 py-4 px-2 sm:px-4">
      <header className="text-center space-y-3 rounded-3xl bg-gradient-to-br from-brand-sidebar/90 via-[#081b28]/85 to-brand-depth/95 border border-white/10 p-6 sm:p-8 shadow-2xl">
        <div className="flex justify-center">
          <div
            className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-all ${
              isAligned
                ? 'bg-brand-primary text-brand-depth shadow-[0_0_32px_rgba(168,85,247,0.4)]'
                : 'bg-brand-primary/10 text-brand-primary'
            }`}
          >
            <Compass size={28} />
          </div>
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight uppercase italic">
          Qibla <span className="text-brand-primary">Finder &amp; Map</span>
        </h1>
        <p className="text-slate-300 text-xs sm:text-sm max-w-lg mx-auto font-medium">
          Align towards the Holy Kaaba and explore mosques, hotels, restaurants, parks, medical care, and transit around your location and Makkah.
        </p>

        <div className="inline-flex flex-wrap items-center justify-center gap-1 p-1 bg-white/5 border border-white/10 rounded-xl">
          {(
            [
              { id: 'split', label: 'Compass + Map' },
              { id: 'map', label: 'Interactive Map' },
              { id: 'compass', label: 'Compass Only' },
              { id: 'madina', label: 'Madina Landmarks' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveView(tab.id)}
              className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                activeView === tab.id ? 'bg-brand-primary text-brand-depth' : 'text-slate-300 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </header>

      {activeView === 'madina' && (
        <MadinaLandmarksView compactMode addHasanat={addHasanat} incrementDua={incrementDua} />
      )}

      {/* INTERACTIVE STADIA/OSM QIBLA MAP WITH LOCATION + MAKKAH LANDMARKS */}
      {(activeView === 'split' || activeView === 'map') && (
        <section className="space-y-4">
          {/* Scope & Jump Controls + Worldwide Country Selector */}
          <div className="space-y-3 p-3 rounded-2xl bg-brand-sidebar/80 border border-white/10">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-hide">
                {(
                  [
                    { id: 'both', label: '🌐 My Location + Makkah' },
                    { id: 'local', label: '📍 My Area' },
                    { id: 'makkah', label: '🕋 Makkah Landmarks' },
                    { id: 'madinah', label: '🕌 Madinah Landmarks' },
                    { id: 'global', label: '🌍 All Countries' },
                  ] as const
                ).map((scope) => (
                  <button
                    key={scope.id}
                    type="button"
                    onClick={() => handleScopeChange(scope.id)}
                    className={`min-h-[36px] px-3 py-1.5 rounded-xl text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      locationScope === scope.id
                        ? 'bg-brand-primary text-brand-depth'
                        : 'bg-white/5 text-slate-300 hover:text-white'
                    }`}
                  >
                    {scope.label}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {location && (
                  <button
                    type="button"
                    onClick={() => {
                      setLocationScope('local');
                      setQiblaDirection(calculateQibla(location.lat, location.lng));
                      setMapCenter(location);
                      setMapZoom(15);
                      setFlyNonce((n) => n + 1);
                    }}
                    className="min-h-[36px] px-3 py-1.5 rounded-xl bg-blue-500/15 hover:bg-blue-500/25 border border-blue-500/30 text-blue-300 text-xs font-bold cursor-pointer whitespace-nowrap"
                  >
                    Focus My GPS
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setLocationScope('makkah');
                    setMapCenter(KAABA_COORDS);
                    setMapZoom(15);
                    setFlyNonce((n) => n + 1);
                  }}
                  className="min-h-[36px] px-3 py-1.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-amber-300 text-xs font-bold cursor-pointer whitespace-nowrap"
                >
                  Focus Makkah
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setLocationScope('madinah');
                    setQiblaDirection(calculateQibla(MADINAH_CENTER.lat, MADINAH_CENTER.lng));
                    setMapCenter(MADINAH_CENTER);
                    setMapZoom(14);
                    setFlyNonce((n) => n + 1);
                  }}
                  className="min-h-[36px] px-3 py-1.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-300 text-xs font-bold cursor-pointer whitespace-nowrap"
                >
                  Focus Madinah
                </button>
              </div>
            </div>

            {locationScope === 'global' && (
              <div className="pt-2.5 border-t border-white/10 space-y-2">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-hide">
                    {(Object.keys(WORLD_REGION_META) as WorldRegionId[]).map((regId) => (
                      <button
                        key={regId}
                        type="button"
                        onClick={() => setWorldRegion(regId)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-bold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                          worldRegion === regId
                            ? 'bg-emerald-400 text-slate-950'
                            : 'bg-white/5 text-slate-300 hover:text-white'
                        }`}
                      >
                        {WORLD_REGION_META[regId].emoji} {WORLD_REGION_META[regId].label}
                      </button>
                    ))}
                  </div>

                  <select
                    aria-label="Select country worldwide"
                    value={selectedCountry}
                    onChange={(e) => void handleWorldCountrySelect(e.target.value)}
                    className="min-h-[36px] bg-slate-950/90 border border-white/15 rounded-xl px-3 py-1.5 text-xs font-bold text-white focus:outline-none focus:border-brand-primary cursor-pointer shrink-0"
                  >
                    <option value="__all_countries__">🌍 All Countries Overview</option>
                    {WORLD_COUNTRIES_DIRECTORY.filter(
                      (c) => worldRegion === 'all' || c.region === worldRegion
                    ).map((c) => (
                      <option key={c.country} value={c.country}>
                        {c.flag} {c.country} — {c.capital}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-hide pb-0.5">
                  <button
                    type="button"
                    onClick={() => void handleWorldCountrySelect('__all_countries__')}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold whitespace-nowrap shrink-0 cursor-pointer border transition-colors ${
                      selectedCountry === '__all_countries__'
                        ? 'bg-amber-400/20 text-amber-300 border-amber-400/40'
                        : 'bg-white/[0.04] text-slate-300 border-white/10 hover:text-white'
                    }`}
                  >
                    🌐 Global Overview
                  </button>
                  {WORLD_COUNTRY_LANDMARKS.filter(
                    (c) => worldRegion === 'all' || c.region === worldRegion
                  ).map((c) => (
                    <button
                      key={c.code}
                      type="button"
                      onClick={() => void handleWorldCountrySelect(c.country)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold whitespace-nowrap shrink-0 cursor-pointer border transition-colors ${
                        selectedCountry === c.country
                          ? 'bg-brand-primary/20 text-brand-primary border-brand-primary/40'
                          : 'bg-white/[0.04] text-slate-300 border-white/10 hover:text-white'
                      }`}
                    >
                      {c.flag} {c.country}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="relative h-[430px] sm:h-[500px] rounded-3xl overflow-hidden border border-brand-border shadow-2xl bg-slate-900">
            <OpenStreetMapView
              center={mapCenter}
              zoom={mapZoom}
              flyNonce={flyNonce}
              tileStyle={mapStyle}
              markers={osmMarkers}
              polylines={osmPolylines}
              circles={osmCircles}
              activePopupId={activePopupId}
              onMapReady={(m) => {
                leafletMapRef.current = m;
              }}
              onMapClick={() => setActivePopupId(null)}
            />

            {/* Top Filter Icons Strip */}
            <div className="absolute top-3 left-3 right-3 z-[800] flex items-center justify-between gap-2 pointer-events-none">
              <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-hide p-1.5 rounded-2xl bg-slate-950/85 backdrop-blur-md border border-white/15 shadow-xl pointer-events-auto max-w-full">
                <button
                  type="button"
                  onClick={() => setSelectedServiceCat('all')}
                  className={`min-h-[36px] px-3 py-1 rounded-xl text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    selectedServiceCat === 'all'
                      ? 'bg-brand-primary text-brand-depth'
                      : 'text-slate-200 hover:bg-white/10'
                  }`}
                >
                  All ({categoryCounts.all || 0})
                </button>
                {CORE_LANDMARK_CATEGORIES.map((cat) => {
                  const meta = LANDMARK_CATEGORY_META[cat];
                  const active = selectedServiceCat === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSelectedServiceCat(cat)}
                      className={`min-h-[36px] px-2.5 py-1 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        active ? 'bg-brand-primary text-brand-depth' : 'text-slate-200 hover:bg-white/10'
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

            {/* Bottom-Right Map Controls */}
            <div className="absolute bottom-7 right-3 z-[800] flex flex-col gap-1.5">
              <button
                type="button"
                onClick={() => setMapStyle((s) => (s === 'roadmap' ? 'satellite' : 'roadmap'))}
                className="min-h-[40px] px-3 rounded-xl bg-slate-950/90 border border-white/15 text-[11px] font-bold text-white shadow-lg cursor-pointer"
              >
                {mapStyle === 'roadmap' ? 'Satellite' : 'Street Map'}
              </button>
              <button
                type="button"
                aria-label="Zoom in"
                onClick={() => {
                  const m = leafletMapRef.current;
                  if (m) m.setZoom((m.getZoom() ?? mapZoom) + 1);
                }}
                className="w-10 h-10 self-end rounded-xl bg-slate-950/90 border border-white/15 text-white flex items-center justify-center shadow-lg cursor-pointer"
              >
                <Plus size={16} />
              </button>
              <button
                type="button"
                aria-label="Zoom out"
                onClick={() => {
                  const m = leafletMapRef.current;
                  if (m) m.setZoom(Math.max(3, (m.getZoom() ?? mapZoom) - 1));
                }}
                className="w-10 h-10 self-end rounded-xl bg-slate-950/90 border border-white/15 text-white flex items-center justify-center shadow-lg cursor-pointer"
              >
                <Minus size={16} />
              </button>
              <button
                type="button"
                aria-label="Locate my position"
                onClick={detectGpsLocation}
                className="w-10 h-10 self-end rounded-xl bg-brand-primary text-brand-depth flex items-center justify-center shadow-lg cursor-pointer"
              >
                {loadingServices ? <RefreshCw size={15} className="animate-spin" /> : <Locate size={16} />}
              </button>
            </div>

            {/* Selected Service Floating Card */}
            {selectedService && (
              <div className="absolute bottom-7 left-3 right-16 sm:right-auto sm:w-80 z-[800] p-4 rounded-2xl bg-slate-950/92 backdrop-blur-xl border border-brand-primary/40 shadow-2xl space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-[11px] font-bold text-brand-primary flex items-center gap-1">
                      <span>{LANDMARK_CATEGORY_META[selectedService.category].emoji}</span>
                      <span>
                        {selectedService.subLabel}
                        {selectedService.cityZone === 'Makkah' ? ' · Makkah' : selectedService.cityZone === 'Madinah' ? ' · Madinah' : ''}
                      </span>
                    </p>
                    <h4 className="text-sm font-bold text-white truncate">{selectedService.name}</h4>
                    <p className="text-[11px] text-slate-300 truncate">{selectedService.address}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedService(null)}
                    aria-label="Close service card"
                    className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer shrink-0"
                  >
                    <X size={15} />
                  </button>
                </div>

                <div className="flex items-center gap-3 text-xs text-slate-200 tabular-nums">
                  <span className="font-semibold text-emerald-400 flex items-center gap-1">
                    <Footprints size={13} />
                    {formatDistanceShort(selectedService.distanceKm)} (~{selectedService.walkingMinutes}m walk)
                  </span>
                  {selectedService.openingHours && (
                    <span className="text-[11px] text-slate-400 flex items-center gap-1 truncate">
                      <Clock size={12} /> {selectedService.openingHours}
                    </span>
                  )}
                </div>

                <div className="flex gap-2">
                  <a
                    href={getOsmDirectionsUrl(selectedService.lat, selectedService.lng, location)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 min-h-[38px] bg-brand-primary text-brand-depth font-bold rounded-xl text-xs flex items-center justify-center gap-1.5"
                  >
                    <Navigation size={13} />
                    OSM Route
                  </a>
                  <a
                    href={getNativeGeoUri(selectedService.lat, selectedService.lng, selectedService.name)}
                    className="min-h-[38px] px-3 bg-white/10 text-white font-semibold rounded-xl text-xs flex items-center justify-center gap-1"
                  >
                    <ExternalLink size={13} />
                    Maps App
                  </a>
                </div>
              </div>
            )}
          </div>

          {/* Clickable Landmarks Directory Strip */}
          {filteredServices.length > 0 && (
            <div className="rounded-2xl bg-brand-sidebar/75 border border-white/10 p-3.5 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-bold text-white">
                  Landmarks Directory ({filteredServices.length})
                </p>
                <span className="text-[11px] text-slate-400">Tap any card to fly on the map</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 max-h-60 overflow-y-auto pr-1">
                {filteredServices.slice(0, 30).map((svc) => {
                  const meta = LANDMARK_CATEGORY_META[svc.category];
                  const active = selectedService?.id === svc.id;
                  return (
                    <button
                      key={svc.id}
                      type="button"
                      onClick={() => {
                        setSelectedService(svc);
                        setActivePopupId(svc.id);
                        setMapCenter({ lat: svc.lat, lng: svc.lng });
                        setMapZoom(16);
                        setFlyNonce((n) => n + 1);
                      }}
                      className={`p-2.5 rounded-xl border text-left flex items-center gap-2.5 transition-colors cursor-pointer ${
                        active
                          ? 'bg-brand-primary/15 border-brand-primary/50'
                          : 'bg-white/[0.03] border-white/10 hover:bg-white/[0.07]'
                      }`}
                    >
                      <span
                        className={`w-9 h-9 rounded-lg border flex items-center justify-center text-base shrink-0 ${meta.bgClass}`}
                      >
                        {meta.emoji}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-bold text-white truncate">{svc.name}</p>
                        <p className="text-[10px] text-slate-400 truncate">
                          {svc.cityZone === 'Makkah' ? 'Makkah · ' : svc.cityZone === 'Madinah' ? 'Madinah · ' : ''}
                          {svc.subLabel} · {formatDistanceShort(svc.distanceKm)}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </section>
      )}

      {/* QIBLA COMPASS SECTION */}
      {(activeView === 'split' || activeView === 'compass') && (
        <div className="max-w-xl mx-auto space-y-6 p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-brand-sidebar/85 via-[#081b28]/80 to-brand-depth/95 border border-white/10 shadow-2xl">
          <div className="relative flex justify-center py-8">
            <div className="w-64 h-64 md:w-72 md:h-72 rounded-full border border-white/10 bg-white/[0.02] flex items-center justify-center relative">
              {Array.from({ length: 8 }).map((_, i) => (
                <div
                  key={i}
                  className="absolute text-[10px] font-black text-slate-600"
                  style={{ transform: `rotate(${i * 45}deg) translateY(-125px)` }}
                >
                  {['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'][i]}
                </div>
              ))}

              <motion.div
                className="absolute z-20 flex flex-col items-center"
                animate={{ rotate: relativeQibla }}
                transition={{ type: 'spring', stiffness: 50, damping: 20 }}
              >
                <div className="w-1.5 h-32 bg-gradient-to-t from-brand-primary to-transparent rounded-full flex flex-col items-center justify-start">
                  <div
                    className={`w-4 h-4 rounded-full mt-[-8px] transition-all duration-500 ${
                      isAligned ? 'bg-brand-primary scale-125 shadow-[0_0_20px_#a855f7]' : 'bg-slate-500'
                    }`}
                  />
                  {isAligned && (
                    <motion.div
                      initial={{ opacity: 0, y: -20 }}
                      animate={{ opacity: 1, y: -36 }}
                      className="absolute whitespace-nowrap bg-brand-primary text-brand-depth px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest"
                    >
                      Aligned
                    </motion.div>
                  )}
                </div>
              </motion.div>

              <motion.div
                className="w-full h-full absolute flex items-center justify-center"
                animate={{ rotate: -heading }}
                transition={{ type: 'spring', stiffness: 50, damping: 20 }}
              >
                <div className="w-1 h-32 bg-white/10 rounded-full" />
                <div className="w-32 h-1 bg-white/10 rounded-full absolute" />
              </motion.div>

              <div className="z-10 text-center">
                <p className="text-4xl font-black text-white tracking-tighter tabular-nums">{Math.round(heading)}°</p>
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Heading</p>
              </div>
            </div>
          </div>

          <div className="flex flex-col items-center gap-2">
            <button
              id="btn-trigger-calibration"
              type="button"
              onClick={() => setIsCalibrating(true)}
              className="flex items-center gap-2 px-5 py-2.5 bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white rounded-full text-[10px] font-black uppercase tracking-widest transition-all border border-white/10 active:scale-95 cursor-pointer"
            >
              <Sparkles size={12} className="text-brand-primary" />
              Calibrate Sensor
            </button>
            {!hasSensorSignal && (
              <p className="text-[11px] text-slate-400 font-medium text-center">
                Compass sensor inactive on desktop. Tap Calibrate for manual alignment test.
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 divide-x divide-white/10 border-t border-white/10 pt-4">
            <div className="pr-4 space-y-1">
              <div className="flex items-center gap-1.5 text-brand-primary">
                <MapPin size={14} />
                <span className="text-[10px] font-bold uppercase tracking-widest">My Location</span>
              </div>
              <p className="text-xs font-semibold text-slate-200 tabular-nums">
                {location ? `${location.lat.toFixed(4)}, ${location.lng.toFixed(4)}` : 'Searching...'}
              </p>
            </div>
            <div className="pl-4 space-y-1">
              <div className="flex items-center gap-1.5 text-brand-primary">
                <Compass size={14} />
                <span className="text-[10px] font-bold uppercase tracking-widest">Qibla Angle</span>
              </div>
              <p className="text-xs font-semibold text-slate-200 tabular-nums">
                {qiblaDirection ? `${Math.round(qiblaDirection)}° N` : '--'}
              </p>
            </div>
          </div>
        </div>
      )}

      {error && (
        <div className="p-4 bg-amber-500/10 border border-amber-500/20 rounded-2xl flex items-start gap-3">
          <Info className="text-amber-400 shrink-0 mt-0.5" size={18} />
          <p className="text-xs text-amber-200 font-medium leading-relaxed">{error}</p>
        </div>
      )}

      <AnimatePresence>
        {isCalibrating && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-brand-depth/90 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.92 }}
              className="max-w-md w-full p-7 rounded-3xl border border-white/15 space-y-6 relative overflow-hidden bg-brand-sidebar shadow-2xl"
            >
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-[10px] font-black text-brand-primary uppercase tracking-widest">Device Calibration</p>
                  <h3 className="text-xl font-bold text-white">Align Compass Sensors</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setIsCalibrating(false)}
                  className="p-2 hover:bg-white/5 rounded-xl text-slate-400 hover:text-white cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-[10px] font-black uppercase tracking-widest text-slate-400">
                  <span>Progress</span>
                  <span className="text-brand-primary tabular-nums">{calibrationProgress}%</span>
                </div>
                <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-brand-primary rounded-full transition-all"
                    style={{ width: `${calibrationProgress}%` }}
                  />
                </div>
              </div>

              {!hasSensorSignal && (
                <div className="space-y-2 p-4 bg-white/5 rounded-2xl border border-white/5">
                  <div className="flex justify-between text-[10px] font-bold text-slate-400 uppercase">
                    <span>Manual Heading Test</span>
                    <span className="text-brand-primary tabular-nums">{Math.round(heading)}°</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="359"
                    value={heading}
                    onChange={(e) => setHeading(Number(e.target.value))}
                    className="w-full accent-brand-primary h-1.5 bg-white/10 rounded-lg cursor-pointer"
                  />
                </div>
              )}

              <button
                type="button"
                onClick={() => setIsCalibrating(false)}
                className="w-full py-3.5 bg-brand-primary text-brand-depth font-black text-xs uppercase tracking-widest rounded-2xl cursor-pointer"
              >
                Done
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
