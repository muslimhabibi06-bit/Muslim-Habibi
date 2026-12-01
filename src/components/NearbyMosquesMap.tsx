import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import L from 'leaflet';
import {
  Navigation,
  Search,
  RefreshCw,
  Locate,
  Car,
  Footprints,
  Sparkles,
  Plus,
  Minus,
  ExternalLink,
  Clock,
  Phone,
} from 'lucide-react';
import {
  OpenStreetMapView,
  OsmMapStyle,
  OsmMarkerItem,
  OsmCircleItem,
  escapeOsmHtml,
  geocodePlaceOsm,
  getNativeGeoUri,
  getOsmDirectionsUrl,
} from '../lib/openStreetMap.tsx';
import {
  CoreLandmarkCategory,
  CORE_LANDMARK_CATEGORIES,
  CuratedLandmarkSeed,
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

type FilterCategory = 'all' | CoreLandmarkCategory;
type LocationViewMode = 'both' | 'local' | 'makkah' | 'madinah' | 'city' | 'world';

const CORE_MAKKAH_SEEDS = MAKKAH_CURATED_LANDMARKS.filter((item) =>
  (CORE_LANDMARK_CATEGORIES as string[]).includes(item.category)
);

const CORE_MADINAH_SEEDS = MADINAH_CURATED_LANDMARKS.filter((item) =>
  (CORE_LANDMARK_CATEGORIES as string[]).includes(item.category)
);

const POPULAR_CITY_PRESETS: Record<
  string,
  { center: { lat: number; lng: number }; seeds: CuratedLandmarkSeed[] }
> = {
  'Makkah & Haramain': {
    center: MAKKAH_CENTER,
    seeds: CORE_MAKKAH_SEEDS,
  },
  'Madinah Al-Munawwarah': {
    center: MADINAH_CENTER,
    seeds: CORE_MADINAH_SEEDS,
  },
  'London & UK': {
    center: { lat: 51.5283, lng: -0.1656 },
    seeds: [
      {
        id: 'uk_mosque_regents',
        name: "London Central Mosque & Islamic Cultural Centre (Regent's Park)",
        category: 'mosque',
        subLabel: 'Central Mosque',
        lat: 51.5283,
        lng: -0.1656,
        address: '146 Park Rd, London NW8 7RG',
        hasJumuah: true,
        hasWomensSection: true,
        wheelchair: true,
        isVerifiedHub: true,
      },
      {
        id: 'uk_mosque_east',
        name: 'East London Mosque & London Muslim Centre',
        category: 'mosque',
        subLabel: 'Central Mosque',
        lat: 51.5175,
        lng: -0.0652,
        address: '82-92 Whitechapel Rd, London E1 1JQ',
        hasJumuah: true,
        hasWomensSection: true,
        wheelchair: true,
        isVerifiedHub: true,
      },
      {
        id: 'uk_park_regents',
        name: "The Regent's Park",
        category: 'park',
        subLabel: 'Public Park',
        lat: 51.5313,
        lng: -0.157,
        address: 'Chester Rd, London NW1 4NR',
        wheelchair: true,
        isVerifiedHub: true,
      },
      {
        id: 'uk_transit_baker',
        name: 'Baker Street Underground Station',
        category: 'transit',
        subLabel: 'Metro / Rail Station',
        lat: 51.5226,
        lng: -0.1571,
        address: 'Marylebone Rd, London NW1',
        isVerifiedHub: true,
      },
    ],
  },
  'New York & USA': {
    center: { lat: 40.785091, lng: -73.952583 },
    seeds: [
      {
        id: 'us_mosque_icc',
        name: 'Islamic Cultural Center of New York (96th St)',
        category: 'mosque',
        subLabel: 'Central Mosque',
        lat: 40.785091,
        lng: -73.952583,
        address: '1711 3rd Ave, New York, NY 10029',
        hasJumuah: true,
        hasWomensSection: true,
        wheelchair: true,
        isVerifiedHub: true,
      },
      {
        id: 'us_mosque_manhattan',
        name: 'Masjid Manhattan',
        category: 'mosque',
        subLabel: 'Downtown Mosque',
        lat: 40.7128,
        lng: -74.006,
        address: '20 Warren St, New York, NY 10007',
        hasJumuah: true,
        hasWomensSection: true,
        wheelchair: true,
        isVerifiedHub: true,
      },
      {
        id: 'us_med_mtsinai',
        name: 'Mount Sinai Hospital (Upper East Side)',
        category: 'medical',
        subLabel: 'Hospital',
        lat: 40.79,
        lng: -73.9524,
        address: '1468 Madison Ave, New York, NY 10029',
        wheelchair: true,
        isVerifiedHub: true,
      },
    ],
  },
  'Dubai & UAE': {
    center: { lat: 25.2048, lng: 55.2708 },
    seeds: [
      {
        id: 'dxb_mosque_jumeirah',
        name: 'Jumeirah Mosque',
        category: 'mosque',
        subLabel: 'Landmark Mosque',
        lat: 25.2341,
        lng: 55.2652,
        address: 'Jumeirah Beach Road, Jumeirah 1, Dubai',
        hasJumuah: true,
        hasWomensSection: true,
        wheelchair: true,
        isVerifiedHub: true,
      },
      {
        id: 'dxb_mosque_alfarooq',
        name: 'Al Farooq Omar Bin Al Khattab Mosque',
        category: 'mosque',
        subLabel: 'Grand Mosque',
        lat: 25.1764,
        lng: 55.2356,
        address: 'Al Safa 1, Dubai',
        hasJumuah: true,
        hasWomensSection: true,
        wheelchair: true,
        isVerifiedHub: true,
      },
      {
        id: 'dxb_park_safa',
        name: 'Safa Park Dubai',
        category: 'park',
        subLabel: 'Public Park',
        lat: 25.1846,
        lng: 55.2456,
        address: 'Al Wasl Rd, Dubai',
        wheelchair: true,
        isVerifiedHub: true,
      },
    ],
  },
};

export default function NearbyMosquesMap() {
  const leafletMapRef = useRef<L.Map | null>(null);

  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [selectedCity, setSelectedCity] = useState<string>('Makkah & Haramain');
  const [viewMode, setViewMode] = useState<LocationViewMode>('both');
  const [mapCenter, setMapCenter] = useState<{ lat: number; lng: number }>(MAKKAH_CENTER);
  const [zoomLevel, setZoomLevel] = useState<number>(14);
  const [flyNonce, setFlyNonce] = useState<number>(0);
  const [mapStyle, setMapStyle] = useState<OsmMapStyle>('roadmap');

  const [localLandmarks, setLocalLandmarks] = useState<SanctuaryLandmark[]>([]);
  const [makkahLandmarks, setMakkahLandmarks] = useState<SanctuaryLandmark[]>(() =>
    materializeCuratedLandmarks(CORE_MAKKAH_SEEDS, MAKKAH_CENTER)
  );
  const [madinahLandmarks, setMadinahLandmarks] = useState<SanctuaryLandmark[]>(() =>
    materializeCuratedLandmarks(CORE_MADINAH_SEEDS, MADINAH_CENTER)
  );
  const [cityLandmarks, setCityLandmarks] = useState<SanctuaryLandmark[]>(() =>
    materializeCuratedLandmarks(CORE_MAKKAH_SEEDS, MAKKAH_CENTER)
  );

  const [selectedCategory, setSelectedCategory] = useState<FilterCategory>('mosque');
  const [selectedRegion, setSelectedRegion] = useState<WorldRegionId>('all');
  const [selectedCountry, setSelectedCountry] = useState<string>('__all_countries__');
  const [worldLandmarks, setWorldLandmarks] = useState<SanctuaryLandmark[]>(() =>
    materializeCuratedLandmarks(getAllCuratedGlobalLandmarks(), MAKKAH_CENTER)
  );
  const [selectedLandmark, setSelectedLandmark] = useState<SanctuaryLandmark | null>(
    () => materializeCuratedLandmarks(CORE_MAKKAH_SEEDS, MAKKAH_CENTER)[0] || null
  );
  const [activePopupId, setActivePopupId] = useState<string | null>(null);
  const [loadingLocation, setLoadingLocation] = useState<boolean>(true);
  const [searchingCity, setSearchingCity] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [filterJumuahOnly, setFilterJumuahOnly] = useState<boolean>(false);
  const [filterWomensOnly, setFilterWomensOnly] = useState<boolean>(false);
  const [cameraCenter, setCameraCenter] = useState<{ lat: number; lng: number } | null>(null);
  const [showAreaSearchBtn, setShowAreaSearchBtn] = useState<boolean>(false);
  const hasAutoLocatedRef = useRef<boolean>(false);
  const [liveLocationStatus, setLiveLocationStatus] = useState<string>(
    "OpenStreetMap · Leaflet — Locating your current area on the world map to find nearby mosques..."
  );

  const mergeCuratedAndOsm = useCallback(
    (curated: SanctuaryLandmark[], osm: SanctuaryLandmark[]): SanctuaryLandmark[] => {
      const merged = [...curated];
      const seen = new Set(curated.map((c) => `${c.category}_${c.name.toLowerCase().slice(0, 18)}`));
      for (const item of osm) {
        if (!(CORE_LANDMARK_CATEGORIES as string[]).includes(item.category)) continue;
        const k = `${item.category}_${item.name.toLowerCase().slice(0, 18)}`;
        if (!seen.has(k)) {
          seen.add(k);
          merged.push(item);
        }
      }
      return merged;
    },
    []
  );

  const loadMakkahFull = useCallback(async () => {
    const curated = materializeCuratedLandmarks(CORE_MAKKAH_SEEDS, MAKKAH_CENTER);
    setMakkahLandmarks(curated);
    const { items } = await fetchOsmLandmarksAround(MAKKAH_CENTER.lat, MAKKAH_CENTER.lng, 3.5, MAKKAH_CENTER, {
      includeExtras: false,
      cityZone: 'Makkah',
    });
    const combined = mergeCuratedAndOsm(curated, items);
    setMakkahLandmarks(combined);
    return combined;
  }, [mergeCuratedAndOsm]);

  const loadMadinahFull = useCallback(async () => {
    const curated = materializeCuratedLandmarks(CORE_MADINAH_SEEDS, MADINAH_CENTER);
    setMadinahLandmarks(curated);
    const { items } = await fetchOsmLandmarksAround(MADINAH_CENTER.lat, MADINAH_CENTER.lng, 4, MADINAH_CENTER, {
      includeExtras: false,
      cityZone: 'Madinah',
    });
    const combined = mergeCuratedAndOsm(curated, items);
    setMadinahLandmarks(combined);
    return combined;
  }, [mergeCuratedAndOsm]);

  useEffect(() => {
    loadMakkahFull().then((combined) => {
      setCityLandmarks(combined);
    });
    void loadMadinahFull();
  }, [loadMakkahFull, loadMadinahFull]);

  const scanLandmarksAround = useCallback(
    async (
      lat: number,
      lng: number,
      presetSeeds: CuratedLandmarkSeed[] = [],
      zone: 'Makkah' | 'Madinah' | 'Local' | 'Global' = 'Local',
      radiusKm = 4,
      autoWidenIfEmpty = false
    ) => {
      const curated = materializeCuratedLandmarks(presetSeeds, { lat, lng });
      const { items, succeeded } = await fetchOsmLandmarksAround(lat, lng, radiusKm, { lat, lng }, {
        includeExtras: false,
        cityZone: zone,
      });
      let combined = mergeCuratedAndOsm(curated, items);

      // Automatically widen search to 15 km + Nominatim mosque lookup if sparse/suburban area has 0 mosques
      if (autoWidenIfEmpty && combined.filter((i) => i.category === 'mosque').length === 0) {
        const wider = await fetchOsmLandmarksAround(lat, lng, 15, { lat, lng }, {
          includeExtras: false,
          cityZone: zone,
        });
        combined = mergeCuratedAndOsm(combined, wider.items);
        if (combined.filter((i) => i.category === 'mosque').length === 0) {
          const nominatimMosques = await fetchNominatimMosquesFallback(lat, lng, 22, { lat, lng }, zone);
          combined = mergeCuratedAndOsm(combined, nominatimMosques);
        }
      }
      return { combined, succeeded };
    },
    [mergeCuratedAndOsm]
  );

  const locateViaIpFallback = useCallback(async () => {
    const endpoints = ['https://ipwho.is/', 'https://ipapi.co/json/'];
    for (const url of endpoints) {
      try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 3500);
        const res = await fetch(url, { signal: controller.signal });
        clearTimeout(timer);
        if (!res.ok) continue;
        const data = await res.json();
        const lat = Number(data?.latitude);
        const lng = Number(data?.longitude);
        if (Number.isFinite(lat) && Number.isFinite(lng) && (lat !== 0 || lng !== 0)) {
          const areaLabel = [data?.city, data?.country].filter(Boolean).join(', ') || 'Your Region';
          return { lat, lng, areaLabel };
        }
      } catch {
        // try next IP geolocation mirror
      }
    }
    return null;
  }, []);

  const applyResolvedArea = useCallback(
    async (coords: { lat: number; lng: number }, sourceLabel: string) => {
      setUserLocation(coords);
      setViewMode('local');
      setMapCenter(coords);
      setZoomLevel(14);
      setFlyNonce((n) => n + 1);
      setShowAreaSearchBtn(false);
      setLiveLocationStatus(
        `${sourceLabel} (${coords.lat.toFixed(4)}, ${coords.lng.toFixed(4)}) · Scanning nearby mosques & landmarks on OpenStreetMap...`
      );

      const isNearMakkah =
        Math.abs(coords.lat - MAKKAH_CENTER.lat) < 0.04 && Math.abs(coords.lng - MAKKAH_CENTER.lng) < 0.04;
      const isNearMadinah =
        Math.abs(coords.lat - MADINAH_CENTER.lat) < 0.04 && Math.abs(coords.lng - MADINAH_CENTER.lng) < 0.04;

      const seeds = isNearMakkah ? CORE_MAKKAH_SEEDS : isNearMadinah ? CORE_MADINAH_SEEDS : [];
      const zone = isNearMakkah ? 'Makkah' : isNearMadinah ? 'Madinah' : 'Local';

      const { combined, succeeded } = await scanLandmarksAround(coords.lat, coords.lng, seeds, zone, 4, true);
      const mosquesFirst = combined.filter((item) => item.category === 'mosque');
      const primaryItem = mosquesFirst[0] || combined[0] || null;

      setLocalLandmarks(combined);
      if (primaryItem) {
        setSelectedLandmark(primaryItem);
        setActivePopupId(primaryItem.id);
      }

      setLiveLocationStatus(
        succeeded || combined.length > 0
          ? `Showing ${mosquesFirst.length} nearby mosques (${combined.length} total landmarks) in ${sourceLabel}`
          : `Centered on ${sourceLabel} · Pan the map or search any city to discover mosques`
      );
      setLoadingLocation(false);
    },
    [scanLandmarksAround]
  );

  const detectLiveLocation = useCallback(() => {
    setLoadingLocation(true);
    setLiveLocationStatus('Locating your current area on the world map...');

    const fallbackToIpOrWorld = async () => {
      const ipLoc = await locateViaIpFallback();
      if (ipLoc) {
        await applyResolvedArea({ lat: ipLoc.lat, lng: ipLoc.lng }, ipLoc.areaLabel);
        return;
      }
      setViewMode('world');
      setLiveLocationStatus('Could not read live GPS. Select your country/city below or search to find mosques near you.');
      setLoadingLocation(false);
    };

    if (!navigator.geolocation) {
      void fallbackToIpOrWorld();
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        void applyResolvedArea(coords, 'Your Live GPS Area');
      },
      () => {
        void fallbackToIpOrWorld();
      },
      { timeout: 7500, enableHighAccuracy: true, maximumAge: 60000 }
    );
  }, [applyResolvedArea, locateViaIpFallback]);

  useEffect(() => {
    if (hasAutoLocatedRef.current) return;
    hasAutoLocatedRef.current = true;
    detectLiveLocation();
  }, [detectLiveLocation]);

  const handleScanMapArea = async (radiusKm = 5) => {
    const target = cameraCenter || mapCenter;
    setSearchingCity(true);
    setShowAreaSearchBtn(false);
    setUserLocation(target);
    setViewMode('local');
    setLiveLocationStatus(
      `Scanning mosques & sanctuaries within ${radiusKm} km of (${target.lat.toFixed(4)}, ${target.lng.toFixed(4)})...`
    );
    const { combined } = await scanLandmarksAround(target.lat, target.lng, [], 'Local', radiusKm, true);
    setLocalLandmarks(combined);
    const firstMosque = combined.find((item) => item.category === 'mosque') || combined[0];
    if (firstMosque) {
      setSelectedLandmark(firstMosque);
      setActivePopupId(firstMosque.id);
    }
    setLiveLocationStatus(
      `Found ${combined.filter((i) => i.category === 'mosque').length} mosques (${combined.length} landmarks) in this map area`
    );
    setSearchingCity(false);
  };

  const handleCitySelect = async (cityName: string) => {
    setSelectedCity(cityName);
    const preset = POPULAR_CITY_PRESETS[cityName];
    if (!preset) return;

    const nextMode: LocationViewMode = cityName.startsWith('Makkah')
      ? 'makkah'
      : cityName.startsWith('Madinah')
        ? 'madinah'
        : 'city';
    const zone = cityName.startsWith('Makkah')
      ? 'Makkah'
      : cityName.startsWith('Madinah')
        ? 'Madinah'
        : 'Local';

    setViewMode(nextMode);
    setMapCenter(preset.center);
    setZoomLevel(14);
    setFlyNonce((n) => n + 1);
    const initial = materializeCuratedLandmarks(preset.seeds, preset.center);
    setCityLandmarks(initial);
    setSelectedLandmark(initial[0] || null);
    setActivePopupId(initial[0]?.id || null);
    setLiveLocationStatus(`Loaded ${cityName} landmarks · Refreshing live OpenStreetMap POIs...`);

    const { combined } = await scanLandmarksAround(preset.center.lat, preset.center.lng, preset.seeds, zone, 5, true);
    if (combined.length > 0) {
      setCityLandmarks(combined);
      if (nextMode === 'makkah') setMakkahLandmarks(combined);
      if (nextMode === 'madinah') setMadinahLandmarks(combined);
      const firstMosque = combined.find((item) => item.category === 'mosque') || combined[0];
      if (firstMosque) {
        setSelectedLandmark(firstMosque);
        setActivePopupId(firstMosque.id);
      }
      setLiveLocationStatus(`Showing ${combined.length} landmarks in ${cityName}`);
    }
  };

  const handleWorldCountrySelect = async (countryName: string) => {
    setViewMode('world');
    setSelectedCountry(countryName);
    setActivePopupId(null);

    if (countryName === '__all_countries__') {
      const allGlobal = materializeCuratedLandmarks(
        getAllCuratedGlobalLandmarks(),
        userLocation || MAKKAH_CENTER
      );
      setWorldLandmarks(allGlobal);
      setSelectedLandmark(allGlobal[0] || null);
      setMapCenter({ lat: 24.5, lng: 22.0 });
      setZoomLevel(2);
      setFlyNonce((n) => n + 1);
      setLiveLocationStatus(
        `Showing ${allGlobal.length} curated mosques, hotels, dining, parks, medical & transit across all world regions. Pick any country below to zoom & scan!`
      );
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

    setSearchingCity(true);
    if (!coords) {
      setLiveLocationStatus(`Locating ${countryName} via OpenStreetMap...`);
      const geo = await geocodePlaceOsm(countryName);
      if (geo) {
        coords = { lat: geo.lat, lng: geo.lng };
      }
    }

    if (!coords) {
      setLiveLocationStatus(`Could not locate ${countryName}. Try typing a city name in Search.`);
      setSearchingCity(false);
      return;
    }

    setMapCenter(coords);
    setZoomLevel(13);
    setFlyNonce((n) => n + 1);

    const seeds = preset?.landmarks || [];
    const initial = materializeCuratedLandmarks(seeds, coords);
    setWorldLandmarks(initial);
    if (initial.length > 0) {
      setSelectedLandmark(initial[0]);
    }
    setLiveLocationStatus(
      `Centered on ${dirEntry?.flag || '🌍'} ${countryName}${dirEntry?.capital ? ` (${dirEntry.capital})` : ''} · Scanning live mosques, hotels, dining, parks, medical & transit...`
    );

    const { combined } = await scanLandmarksAround(coords.lat, coords.lng, seeds, 'Global');
    setWorldLandmarks(combined);
    if (combined.length > 0) {
      setSelectedLandmark(combined[0]);
      setActivePopupId(combined[0].id);
    }
    setLiveLocationStatus(
      `Showing ${combined.length} landmarks across mosques, hotels, dining, parks, medical & transit in ${countryName}`
    );
    setSearchingCity(false);
  };

  const handleGlobalOsmSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (!q) return;
    setSearchingCity(true);
    setLiveLocationStatus(`Searching OpenStreetMap for "${q}"...`);
    const presetMatch = getCountryPresetByName(q);
    if (presetMatch) {
      await handleWorldCountrySelect(presetMatch.country);
      setSearchQuery('');
      setSearchingCity(false);
      return;
    }
    const geo = await geocodePlaceOsm(q);
    if (geo) {
      const coords = { lat: geo.lat, lng: geo.lng };
      setUserLocation(coords);
      setViewMode('local');
      setMapCenter(coords);
      setZoomLevel(14);
      setFlyNonce((n) => n + 1);
      setShowAreaSearchBtn(false);
      const { combined } = await scanLandmarksAround(geo.lat, geo.lng, [], 'Local');
      setLocalLandmarks(combined);
      const primaryMosque = combined.find((item) => item.category === 'mosque') || combined[0];
      if (primaryMosque) {
        setSelectedLandmark(primaryMosque);
        setActivePopupId(primaryMosque.id);
        setSearchQuery('');
      }
      setLiveLocationStatus(
        combined.length > 0
          ? `Found ${combined.filter((i) => i.category === 'mosque').length} mosques (${combined.length} landmarks) around ${geo.displayName.split(',')[0]}`
          : `Centered on ${geo.displayName.split(',')[0]} · No POIs tagged within 4 km yet`
      );
    } else {
      setLiveLocationStatus(`Filtered current landmarks for "${q}"`);
    }
    setSearchingCity(false);
  };

  const activeLandmarks = useMemo(() => {
    const baseList: SanctuaryLandmark[] = [];
    const seen = new Set<string>();

    const addItems = (items: SanctuaryLandmark[]) => {
      for (const item of items) {
        if (!seen.has(item.id)) {
          seen.add(item.id);
          baseList.push(item);
        }
      }
    };

    if (viewMode === 'world') {
      addItems(worldLandmarks);
      return baseList;
    }

    if (viewMode === 'madinah') {
      addItems(madinahLandmarks);
      return baseList;
    }

    if (viewMode === 'city') {
      addItems(cityLandmarks);
      return baseList;
    }

    if (userLocation) {
      if (viewMode === 'local') {
        addItems(localLandmarks);
      } else if (viewMode === 'makkah') {
        addItems(makkahLandmarks);
      } else {
        addItems(localLandmarks);
        addItems(makkahLandmarks);
      }
    } else {
      addItems(cityLandmarks);
      if (selectedCity !== 'Makkah & Haramain' && viewMode === 'both') {
        addItems(makkahLandmarks);
      }
    }

    return baseList;
  }, [userLocation, viewMode, localLandmarks, makkahLandmarks, madinahLandmarks, cityLandmarks, worldLandmarks, selectedCity]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { all: activeLandmarks.length };
    for (const item of activeLandmarks) {
      counts[item.category] = (counts[item.category] || 0) + 1;
    }
    return counts;
  }, [activeLandmarks]);

  const filteredLandmarks = useMemo(
    () =>
      activeLandmarks.filter((item) => {
        if (selectedCategory !== 'all' && item.category !== selectedCategory) return false;
        const q = searchQuery.trim().toLowerCase();
        const matchesSearch =
          !q ||
          item.name.toLowerCase().includes(q) ||
          item.subLabel.toLowerCase().includes(q) ||
          item.address.toLowerCase().includes(q);
        const matchesJumuah = !filterJumuahOnly || item.category !== 'mosque' || Boolean(item.hasJumuah);
        const matchesWomens = !filterWomensOnly || item.category !== 'mosque' || item.hasWomensSection !== false;
        return matchesSearch && matchesJumuah && matchesWomens;
      }),
    [activeLandmarks, selectedCategory, searchQuery, filterJumuahOnly, filterWomensOnly]
  );

  const osmMarkers = useMemo<OsmMarkerItem[]>(() => {
    const list: OsmMarkerItem[] = [];

    if (userLocation) {
      list.push({
        id: '__user_gps__',
        lat: userLocation.lat,
        lng: userLocation.lng,
        title: 'Your Active Location',
        iconSize: [22, 22],
        zIndexOffset: 900,
        html: `<div style="width:20px;height:20px;background:#3b82f6;border:3px solid #ffffff;border-radius:50%;box-shadow:0 0 0 8px rgba(59,130,246,0.3);"></div>`,
        popupHtml: `<div style="padding:4px 6px;color:#0f172a;font-size:12px;"><strong>Your Active Location</strong><br/><span style="color:#475569;font-size:11px;">${userLocation.lat.toFixed(4)}, ${userLocation.lng.toFixed(4)}</span></div>`,
      });
    }

    for (const item of filteredLandmarks) {
      const meta = LANDMARK_CATEGORY_META[item.category];
      const isSelected = selectedLandmark?.id === item.id;
      const size = isSelected ? 42 : 34;
      const dirUrl = getOsmDirectionsUrl(item.lat, item.lng, userLocation);

      list.push({
        id: item.id,
        lat: item.lat,
        lng: item.lng,
        title: item.name,
        iconSize: [size, size],
        zIndexOffset: isSelected ? 1000 : 15,
        html: `<div style="width:${size}px;height:${size}px;background:${isSelected ? '#a855f7' : meta.color};border:${isSelected ? '3px solid #ffffff' : '2px solid rgba(255,255,255,0.92)'};border-radius:${item.category === 'mosque' ? '50%' : '12px'};box-shadow:0 4px 14px rgba(0,0,0,0.45);display:flex;align-items:center;justify-content:center;font-size:${isSelected ? 20 : 16}px;cursor:pointer;">${meta.emoji}</div>`,
        popupHtml: `
          <div style="padding:4px 2px;max-width:230px;color:#0f172a;font-family:inherit;">
            <div style="font-weight:800;font-size:10px;text-transform:uppercase;color:#475569;margin-bottom:2px;">
              ${meta.emoji} ${escapeOsmHtml(item.subLabel)}${item.cityZone === 'Makkah' ? ' · Makkah' : item.cityZone === 'Madinah' ? ' · Madinah' : item.cityZone === 'Global' ? ' · Global' : ''}
            </div>
            <div style="font-weight:800;font-size:12px;color:#0f172a;border-bottom:1px solid #e2e8f0;padding-bottom:4px;margin-bottom:4px;">
              ${escapeOsmHtml(item.name)}
            </div>
            <div style="font-size:11px;color:#475569;margin-bottom:4px;">${escapeOsmHtml(item.address)}</div>
            <div style="font-size:10px;font-weight:700;color:#047857;margin-bottom:6px;">${formatDistanceShort(item.distanceKm)} away (~${item.walkingMinutes} min walk)</div>
            <a href="${dirUrl}" target="_blank" rel="noopener noreferrer" style="display:block;text-align:center;background:#0f172a;color:#ffffff;font-weight:700;padding:6px 8px;border-radius:8px;font-size:10px;text-decoration:none;text-transform:uppercase;letter-spacing:0.05em;">
              OpenStreetMap Route
            </a>
          </div>
        `,
        onClick: () => {
          setSelectedLandmark(item);
          setActivePopupId(item.id);
          setMapCenter({ lat: item.lat, lng: item.lng });
          setZoomLevel(15);
          setFlyNonce((n) => n + 1);
        },
      });
    }

    return list;
  }, [filteredLandmarks, selectedLandmark?.id, userLocation]);

  const osmCircles = useMemo<OsmCircleItem[]>(() => {
    const circles: OsmCircleItem[] = [];
    if (viewMode === 'world') return circles;
    if (viewMode === 'city') {
      const presetCenter = POPULAR_CITY_PRESETS[selectedCity]?.center || mapCenter;
      circles.push({ center: presetCenter, radiusMeters: 3000, fillOpacity: 0.05 });
      return circles;
    }
    if (viewMode === 'madinah') {
      circles.push({
        center: MADINAH_CENTER,
        radiusMeters: 3500,
        color: '#10b981',
        fillColor: '#10b981',
        fillOpacity: 0.05,
      });
      return circles;
    }
    if (userLocation && viewMode !== 'makkah') {
      circles.push({ center: userLocation, radiusMeters: 1500 });
    }
    if (viewMode !== 'local') {
      circles.push({
        center: MAKKAH_CENTER,
        radiusMeters: 2500,
        color: '#d4af37',
        fillColor: '#d4af37',
        fillOpacity: 0.04,
      });
    }
    return circles;
  }, [userLocation, viewMode, selectedCity, mapCenter]);

  useEffect(() => {
    const t = setTimeout(() => {
      leafletMapRef.current?.invalidateSize();
    }, 250);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className="space-y-5">
      {/* Header Bar */}
      <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-brand-sidebar/90 via-[#081b28]/85 to-brand-depth/95 border border-white/10 shadow-2xl flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
        <div className="space-y-1.5">
          <span className="text-[10px] font-black uppercase tracking-[0.25em] text-emerald-400 block">
            Stadia Maps · Live Sanctuaries &amp; Landmarks
          </span>
          <h2 className="text-2xl md:text-4xl font-black text-white tracking-tight">
            Sanctuaries &amp; Landmarks
          </h2>
          <p className="text-xs text-slate-400 max-w-xl font-medium">{liveLocationStatus}</p>
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
          <button
            type="button"
            onClick={detectLiveLocation}
            disabled={loadingLocation}
            className="flex-1 lg:flex-none min-h-[44px] px-5 py-3 bg-emerald-500 hover:bg-emerald-400 text-slate-950 rounded-xl font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50"
          >
            {loadingLocation ? (
              <>
                <RefreshCw size={16} className="animate-spin" />
                <span>Scanning GPS...</span>
              </>
            ) : (
              <>
                <Locate size={16} />
                <span>Detect My Live GPS</span>
              </>
            )}
          </button>

          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
            {Object.keys(POPULAR_CITY_PRESETS).map((city) => {
              const isCityActive =
                selectedCity === city &&
                (viewMode === 'city' ||
                  (viewMode === 'makkah' && city.startsWith('Makkah')) ||
                  (viewMode === 'madinah' && city.startsWith('Madinah')) ||
                  !userLocation);
              return (
                <button
                  key={city}
                  type="button"
                  onClick={() => handleCitySelect(city)}
                  className={`px-3 py-1.5 text-[11px] font-black uppercase tracking-wider transition-all whitespace-nowrap border-b-2 cursor-pointer ${
                    isCityActive
                      ? 'border-brand-primary text-brand-primary'
                      : 'border-transparent text-slate-400 hover:text-white'
                  }`}
                >
                  {city.split('&')[0]}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Always-Visible Location & All-Countries Scope Switcher */}
      <div className="space-y-3 p-3 rounded-2xl bg-brand-sidebar/75 border border-white/10">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-hide">
            {(
              [
                { id: 'both', label: '🌐 My Location + Makkah' },
                ...(userLocation ? ([{ id: 'local', label: '📍 My GPS Area Only' }] as const) : []),
                { id: 'makkah', label: '🕋 Makkah Landmarks' },
                { id: 'madinah', label: '🕌 Madinah Landmarks' },
                { id: 'world', label: '🌍 All Countries of the World' },
              ] as const
            ).map((scope) => (
              <button
                key={scope.id}
                type="button"
                onClick={() => {
                  if (scope.id === 'world') {
                    void handleWorldCountrySelect(selectedCountry);
                    return;
                  }
                  setViewMode(scope.id);
                  if (scope.id === 'makkah') {
                    setMapCenter(MAKKAH_CENTER);
                    setZoomLevel(14);
                    setFlyNonce((n) => n + 1);
                  } else if (scope.id === 'madinah') {
                    setMapCenter(MADINAH_CENTER);
                    setZoomLevel(14);
                    setFlyNonce((n) => n + 1);
                  } else if (scope.id === 'local' && userLocation) {
                    setMapCenter(userLocation);
                    setZoomLevel(14);
                    setFlyNonce((n) => n + 1);
                  } else if (scope.id === 'both') {
                    setMapCenter(userLocation || MAKKAH_CENTER);
                    setZoomLevel(14);
                    setFlyNonce((n) => n + 1);
                  }
                }}
                className={`min-h-[36px] px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  viewMode === scope.id
                    ? 'bg-brand-primary text-brand-depth'
                    : 'bg-white/5 text-slate-300 hover:text-white'
                }`}
              >
                {scope.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {userLocation && (
              <button
                type="button"
                onClick={() => {
                  setViewMode('local');
                  setMapCenter(userLocation);
                  setZoomLevel(14);
                  setFlyNonce((n) => n + 1);
                }}
                className="min-h-[36px] px-3 py-1.5 rounded-xl bg-blue-500/15 border border-blue-500/30 text-blue-300 text-xs font-bold cursor-pointer"
              >
                Jump to My GPS
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setViewMode('makkah');
                setMapCenter(MAKKAH_CENTER);
                setZoomLevel(14);
                setFlyNonce((n) => n + 1);
              }}
              className="min-h-[36px] px-3 py-1.5 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-300 text-xs font-bold cursor-pointer"
            >
              Jump to Makkah
            </button>
            <button
              type="button"
              onClick={() => {
                setViewMode('madinah');
                setMapCenter(MADINAH_CENTER);
                setZoomLevel(14);
                setFlyNonce((n) => n + 1);
              }}
              className="min-h-[36px] px-3 py-1.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-bold cursor-pointer"
            >
              Jump to Madinah
            </button>
          </div>
        </div>

        {/* Worldwide Country & Continent Selector when 'All Countries' is active */}
        {viewMode === 'world' && (
          <div className="pt-2.5 border-t border-white/10 space-y-2.5">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-2.5">
              {/* Region Filter Pills */}
              <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-hide">
                {(Object.keys(WORLD_REGION_META) as WorldRegionId[]).map((regId) => (
                  <button
                    key={regId}
                    type="button"
                    onClick={() => setSelectedRegion(regId)}
                    className={`px-3 py-1.5 rounded-lg text-[11px] font-bold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                      selectedRegion === regId
                        ? 'bg-emerald-400 text-slate-950'
                        : 'bg-white/5 text-slate-300 hover:text-white'
                    }`}
                  >
                    {WORLD_REGION_META[regId].emoji} {WORLD_REGION_META[regId].label}
                  </button>
                ))}
              </div>

              {/* All Countries Dropdown (60+ countries worldwide) */}
              <div className="flex items-center gap-2 shrink-0">
                <select
                  aria-label="Select country worldwide"
                  value={selectedCountry}
                  onChange={(e) => void handleWorldCountrySelect(e.target.value)}
                  className="min-h-[38px] bg-slate-950/90 border border-white/15 rounded-xl px-3 py-1.5 text-xs font-bold text-white focus:outline-none focus:border-brand-primary cursor-pointer"
                >
                  <option value="__all_countries__">🌐 All Countries Overview (Global Map)</option>
                  {WORLD_COUNTRIES_DIRECTORY.filter(
                    (c) => selectedRegion === 'all' || c.region === selectedRegion
                  ).map((c) => (
                    <option key={c.country} value={c.country}>
                      {c.flag} {c.country} — {c.capital}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Quick Flagship Country Chips */}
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
                🌍 Global Panorama
              </button>
              {WORLD_COUNTRY_LANDMARKS.filter(
                (c) => selectedRegion === 'all' || c.region === selectedRegion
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

      {/* Search & Landmark Category Strip */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <form onSubmit={handleGlobalOsmSearch} className="flex items-center gap-2 w-full sm:w-96">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
              <input
                type="text"
                placeholder="Filter or search any city (e.g. Makkah, Kampala, London)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full min-h-[44px] bg-white/5 border border-white/10 rounded-2xl pl-11 pr-4 py-3 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-brand-primary font-medium"
              />
            </div>
            <button
              type="submit"
              disabled={searchingCity || !searchQuery.trim()}
              className="min-h-[44px] px-4 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/10 text-xs font-bold text-white cursor-pointer disabled:opacity-40 whitespace-nowrap shrink-0"
            >
              {searchingCity ? 'Searching...' : 'Locate City'}
            </button>
          </form>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              type="button"
              onClick={() => setFilterJumuahOnly(!filterJumuahOnly)}
              className={`min-h-[40px] px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-wider border transition-all cursor-pointer ${
                filterJumuahOnly
                  ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                  : 'bg-white/5 text-slate-400 border-white/5 hover:text-white'
              }`}
            >
              Friday Jumu'ah
            </button>
            <button
              type="button"
              onClick={() => setFilterWomensOnly(!filterWomensOnly)}
              className={`min-h-[40px] px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-wider border transition-all cursor-pointer ${
                filterWomensOnly
                  ? 'bg-purple-500/20 text-purple-300 border-purple-500/40'
                  : 'bg-white/5 text-slate-400 border-white/5 hover:text-white'
              }`}
            >
              Women's Section
            </button>
          </div>
        </div>

        {/* Interactive Landmark Category Chips */}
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
            All Landmarks ({categoryCounts.all || 0})
          </button>
          {CORE_LANDMARK_CATEGORIES.map((cat) => {
            const meta = LANDMARK_CATEGORY_META[cat];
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

      {/* Main Grid: Stadia/OSM Map + Synchronized Landmark Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 h-[420px] md:h-[540px] rounded-2xl overflow-hidden border border-white/10 relative bg-slate-900">
          <OpenStreetMapView
            center={mapCenter}
            zoom={zoomLevel}
            flyNonce={flyNonce}
            tileStyle={mapStyle}
            markers={osmMarkers}
            circles={osmCircles}
            activePopupId={activePopupId}
            onMapReady={(m) => {
              leafletMapRef.current = m;
            }}
            onCameraChanged={(center) => {
              setCameraCenter(center);
              const movedKm =
                Math.sqrt(Math.pow(center.lat - mapCenter.lat, 2) + Math.pow(center.lng - mapCenter.lng, 2)) * 111;
              if (movedKm > 1.2) {
                setShowAreaSearchBtn(true);
              }
            }}
            onMapClick={() => setActivePopupId(null)}
          />

          {/* Top-Left Map Type Switcher */}
          <div className="absolute top-3 left-3 z-[800] flex items-center gap-1 p-1 rounded-xl bg-slate-950/85 backdrop-blur-md border border-white/15 shadow-lg">
            {(['roadmap', 'terrain', 'satellite'] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setMapStyle(mode)}
                className={`min-h-[34px] px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer capitalize ${
                  mapStyle === mode ? 'bg-brand-primary text-brand-depth' : 'text-slate-200 hover:bg-white/10'
                }`}
              >
                {mode === 'roadmap' ? 'Street' : mode === 'terrain' ? 'Terrain' : 'Satellite'}
              </button>
            ))}
          </div>

          {showAreaSearchBtn && (
            <div className="absolute top-14 left-1/2 -translate-x-1/2 z-[800]">
              <button
                type="button"
                onClick={() => void handleScanMapArea(6)}
                disabled={searchingCity}
                className="min-h-[38px] px-4 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs shadow-xl cursor-pointer transition-all flex items-center gap-1.5"
              >
                <Search size={13} />
                <span>{searchingCity ? 'Scanning...' : 'Scan Mosques in This Area'}</span>
              </button>
            </div>
          )}

          {/* Top-Right Status Badge */}
          <div className="absolute top-3 right-3 z-[800] bg-slate-950/85 backdrop-blur-md border border-white/10 px-3 py-1.5 rounded-xl flex items-center gap-2 shadow-lg pointer-events-none">
            <Sparkles size={12} className="text-brand-primary" />
            <span className="text-[10px] font-bold text-white uppercase tracking-wider tabular-nums">
              {filteredLandmarks.length} {selectedCategory === 'mosque' ? 'Mosques' : 'Landmarks'}
            </span>
          </div>

          {/* Bottom-Right Touch Zoom Controls */}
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
                if (map) map.setZoom(Math.max(3, (map.getZoom() ?? zoomLevel) - 1));
              }}
              className="w-10 h-10 rounded-xl bg-slate-950/90 hover:bg-slate-900 border border-white/15 text-white flex items-center justify-center shadow-lg cursor-pointer"
            >
              <Minus size={16} />
            </button>
          </div>
        </div>

        {/* Right: Landmark Details & Directory List */}
        <div className="lg:col-span-5 space-y-4 max-h-[540px] overflow-y-auto no-scrollbar pr-1">
          {selectedLandmark && (
            <div className="p-5 sm:p-6 rounded-3xl bg-gradient-to-br from-brand-sidebar/90 via-[#081b28]/85 to-brand-depth/95 border border-brand-primary/40 shadow-2xl space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1 min-w-0">
                  <span className="text-[10px] font-black uppercase tracking-widest text-brand-primary block">
                    {selectedLandmark.subLabel}
                    {selectedLandmark.cityZone === 'Makkah' ? ' · Makkah' : selectedLandmark.cityZone === 'Madinah' ? ' · Madinah' : ''}
                  </span>
                  <h3 className="text-xl font-black text-white leading-tight">{selectedLandmark.name}</h3>
                  {selectedLandmark.arabicName && (
                    <p className="arabic-text text-sm font-bold text-brand-primary">
                      {selectedLandmark.arabicName}
                    </p>
                  )}
                  <p className="text-xs text-slate-300">{selectedLandmark.address}</p>
                </div>
                <div className="w-10 h-10 rounded-xl bg-brand-primary/15 text-brand-primary flex items-center justify-center font-bold text-lg shrink-0">
                  {LANDMARK_CATEGORY_META[selectedLandmark.category].emoji}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 py-2 border-y border-white/10">
                <div className="flex items-center gap-3">
                  <Footprints size={18} className="text-emerald-400" />
                  <div>
                    <p className="text-[9px] font-black text-slate-400 uppercase">Walking</p>
                    <p className="text-sm font-black text-white tabular-nums">
                      ~{selectedLandmark.walkingMinutes} mins ({formatDistanceShort(selectedLandmark.distanceKm)})
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3 border-l border-white/10 pl-4">
                  <Car size={18} className="text-amber-400" />
                  <div>
                    <p className="text-[9px] font-black text-slate-400 uppercase">Driving</p>
                    <p className="text-sm font-black text-white tabular-nums">
                      ~{selectedLandmark.drivingMinutes} mins
                    </p>
                  </div>
                </div>
              </div>

              {(selectedLandmark.notes || selectedLandmark.openingHours || selectedLandmark.phone) && (
                <div className="space-y-1 text-[11px] text-slate-300">
                  {selectedLandmark.notes && <p>{selectedLandmark.notes}</p>}
                  {selectedLandmark.openingHours && (
                    <p className="flex items-center gap-1.5 text-slate-400">
                      <Clock size={12} className="text-brand-primary shrink-0" />
                      <span>{selectedLandmark.openingHours}</span>
                    </p>
                  )}
                  {selectedLandmark.phone && (
                    <p className="flex items-center gap-1.5 text-slate-400">
                      <Phone size={12} className="text-emerald-400 shrink-0" />
                      <span>{selectedLandmark.phone}</span>
                    </p>
                  )}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <a
                  href={getOsmDirectionsUrl(selectedLandmark.lat, selectedLandmark.lng, userLocation)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="py-3 px-3 bg-brand-primary hover:bg-brand-primary/90 text-brand-depth font-black rounded-xl flex items-center justify-center gap-2 text-[11px] uppercase tracking-wider active:scale-98 transition-all cursor-pointer"
                >
                  <Navigation size={14} className="fill-current" />
                  OSM Route
                </a>
                <a
                  href={getNativeGeoUri(selectedLandmark.lat, selectedLandmark.lng, selectedLandmark.name)}
                  className="py-3 px-3 bg-white/10 hover:bg-white/15 border border-white/10 text-white font-bold rounded-xl flex items-center justify-center gap-2 text-[11px] uppercase tracking-wider transition-all cursor-pointer"
                >
                  <ExternalLink size={14} />
                  Device Map App
                </a>
              </div>
            </div>
          )}

          <div className="rounded-3xl bg-gradient-to-br from-brand-sidebar/85 via-[#081b28]/80 to-brand-depth/95 border border-white/10 overflow-hidden divide-y divide-white/10 shadow-xl">
            {filteredLandmarks.length === 0 ? (
              <div className="p-6 text-center space-y-3">
                <p className="text-sm font-bold text-white">No matching landmarks in this immediate view</p>
                <p className="text-xs text-slate-400">
                  Expand your scan radius up to 15 km, reset filters, or explore global cities.
                </p>
                <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => void handleScanMapArea(15)}
                    disabled={searchingCity}
                    className="px-3.5 py-2 rounded-xl bg-emerald-500 text-slate-950 font-black text-[11px] uppercase tracking-wider cursor-pointer"
                  >
                    Expand Search (15 km)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCategory('all');
                      setFilterJumuahOnly(false);
                      setFilterWomensOnly(false);
                      setSearchQuery('');
                    }}
                    className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white font-bold text-[11px] uppercase tracking-wider cursor-pointer"
                  >
                    Show All Landmarks
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleWorldCountrySelect('__all_countries__')}
                    className="px-3.5 py-2 rounded-xl bg-brand-primary/20 border border-brand-primary/40 text-brand-primary font-bold text-[11px] uppercase tracking-wider cursor-pointer"
                  >
                    All Countries
                  </button>
                </div>
              </div>
            ) : (
              filteredLandmarks.map((item) => {
                const meta = LANDMARK_CATEGORY_META[item.category];
                const isSelected = selectedLandmark?.id === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setSelectedLandmark(item);
                      setActivePopupId(item.id);
                      setMapCenter({ lat: item.lat, lng: item.lng });
                      setZoomLevel(15);
                      setFlyNonce((n) => n + 1);
                    }}
                    className={`w-full py-3.5 px-4 text-left transition-all flex items-center justify-between gap-3 cursor-pointer ${
                      isSelected ? 'text-brand-primary bg-brand-primary/10' : 'hover:bg-white/[0.04]'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-9 h-9 rounded-lg flex items-center justify-center font-bold text-base shrink-0 border ${
                          isSelected ? 'bg-brand-primary text-brand-depth border-brand-primary' : meta.bgClass
                        }`}
                      >
                        {meta.emoji}
                      </div>
                      <div className="min-w-0">
                        <h4 className="text-xs font-black text-white truncate">{item.name}</h4>
                        <p className="text-[10px] text-slate-400 font-medium truncate">
                          {item.cityZone === 'Makkah' ? 'Makkah · ' : item.cityZone === 'Madinah' ? 'Madinah · ' : ''}
                          {item.subLabel} · {item.address}
                        </p>
                      </div>
                    </div>

                    <span className="text-[11px] font-mono font-bold text-amber-400 shrink-0 tabular-nums">
                      {formatDistanceShort(item.distanceKm)}
                    </span>
                  </button>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
