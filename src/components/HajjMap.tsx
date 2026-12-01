import { useEffect, useState, useCallback, useMemo, useRef } from 'react';
import L from 'leaflet';
import {
  Navigation,
  Locate,
  Footprints,
  ChevronRight,
  Search,
  RefreshCw,
  ExternalLink,
  Plus,
  Minus,
  Phone,
  Clock,
  ShieldAlert,
  Compass,
  Copy,
  Check,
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
  LANDMARK_CATEGORY_META,
  LandmarkCategory,
  MADINAH_CENTER,
  MADINAH_CURATED_LANDMARKS,
  MAKKAH_CENTER,
  MAKKAH_CURATED_LANDMARKS,
  SanctuaryLandmark,
  WORLD_COUNTRIES_DIRECTORY,
  WORLD_COUNTRY_LANDMARKS,
  WORLD_REGION_META,
  WorldRegionId,
  fetchOsmLandmarksAround,
  formatDistanceShort,
  getAllCuratedGlobalLandmarks,
  getCountryPresetByName,
  haversineDistanceKm,
  materializeCuratedLandmarks,
} from '../lib/sanctuaryLandmarks';

export type PlaceCategory = 'all' | LandmarkCategory;

export interface SacredSite {
  id: string;
  name: string;
  arabic: string;
  city: 'Makkah' | 'Madinah';
  category: 'Kaaba & Sanctuary' | 'Hajj Plain' | 'Sacred Mountain' | 'Prophet Sanctuary' | 'Historical Site';
  lat: number;
  lng: number;
  hajjDay?: string;
  significance: string;
  ritualGuide: string;
  visitingTips: string;
  stepNumber?: number;
}

export type ConvenientPlace = SanctuaryLandmark;

export const SACRED_HISTORICAL_SITES: SacredSite[] = [
  {
    id: 'kaaba',
    name: 'Al-Masjid Al-Haram (The Holy Kaaba)',
    arabic: 'المسجد الحرام والكعبة المشرفة',
    city: 'Makkah',
    category: 'Kaaba & Sanctuary',
    lat: 21.4225,
    lng: 39.8262,
    hajjDay: '8th, 10th-12th Dhul Hijjah',
    significance:
      'The holiest site in Islam, the House of Allah built by Prophet Ibrahim and Ismail (AS). One prayer equals 100,000 prayers elsewhere.',
    ritualGuide:
      "Tawaf (7 anti-clockwise circuits around Kaaba), 2 Rak'ahs behind Maqam Ibrahim, drinking Zamzam water, and Sa'i between Safa and Marwa.",
    visitingTips:
      'Ground floor Mataf is reserved for pilgrims in Ihram. Mezzanine floor offers electric golf carts for elderly and solo pilgrims.',
    stepNumber: 1,
  },
  {
    id: 'safa_marwa',
    name: "Mount Safa & Mount Marwa (Mas'a)",
    arabic: 'الصفا والمروة (المسعى)',
    city: 'Makkah',
    category: 'Kaaba & Sanctuary',
    lat: 21.4239,
    lng: 39.8277,
    hajjDay: 'Umrah & 10th Dhul Hijjah',
    significance:
      'The historic path walked and run by Lady Hajar (RA) searching for water for infant Ismail (AS) before Zamzam welled up.',
    ritualGuide:
      'Perform 7 laps starting at Safa and finishing at Marwa (~3.15 km total). Men jog lightly between the green fluorescent light markers.',
    visitingTips:
      'Fully air-conditioned 4-story corridor with chilled Zamzam dispensers, resting benches, and direct exit to barber shops at Marwa.',
    stepNumber: 2,
  },
  {
    id: 'mina',
    name: 'Mina (City of Tents)',
    arabic: 'منى (مدينة الخيام)',
    city: 'Makkah',
    category: 'Hajj Plain',
    lat: 21.4133,
    lng: 39.8933,
    hajjDay: '8th & 11th-13th Dhul Hijjah',
    significance:
      'The great valley of fireproof air-conditioned tents where pilgrims camp during Hajj following the Sunnah.',
    ritualGuide:
      "Pray Dhuhr, Asr, Maghrib, Isha (shortened to 2 Rak'ahs) and Fajr on 8th Dhul Hijjah. Spend nights of Tashreeq here.",
    visitingTips:
      'Pin your camp gate & street number on your phone map immediately upon arrival. Medical clinics and water stations sit on every main avenue.',
    stepNumber: 3,
  },
  {
    id: 'arafat',
    name: 'Mount Arafat & Jabal ar-Rahmah',
    arabic: 'جبل الرحمة في عرفات',
    city: 'Makkah',
    category: 'Sacred Mountain',
    lat: 21.3547,
    lng: 39.9840,
    hajjDay: '9th Dhul Hijjah (Yawm Arafah)',
    significance:
      'The core pillar of Hajj ("Al-Hajju Arafah"). Site of Prophet Muhammad\'s Farewell Sermon.',
    ritualGuide:
      'Combine and shorten Dhuhr and Asr at Namirah Mosque, spend the afternoon until sunset in fervent Dua and Istighfar.',
    visitingTips: 'Carry an umbrella, electrolyte water, and stay near shaded mist-fans during midday heat.',
    stepNumber: 4,
  },
  {
    id: 'muzdalifah',
    name: "Muzdalifah (Al-Mash'ar Al-Haram)",
    arabic: 'مزدلفة (المشعر الحرام)',
    city: 'Makkah',
    category: 'Hajj Plain',
    lat: 21.3881,
    lng: 39.9329,
    hajjDay: 'Night of 9th-10th Dhul Hijjah',
    significance:
      'The open valley where pilgrims spend the night under the stars after departing Arafat at sunset.',
    ritualGuide:
      'Pray Maghrib and Isha combined upon arrival. Collect 49-70 pea-sized pebbles for Jamarat.',
    visitingTips: 'Keep a light mat and power bank handy; pray Fajr early and depart for Mina before sunrise.',
    stepNumber: 5,
  },
  {
    id: 'jamarat',
    name: 'Jamarat Complex (Stoning Pillars)',
    arabic: 'جسر الجمرات (رمي الجمار)',
    city: 'Makkah',
    category: 'Hajj Plain',
    lat: 21.4217,
    lng: 39.8772,
    hajjDay: '10th-13th Dhul Hijjah',
    significance: 'Where Prophet Ibrahim (AS) stoned the devil in steadfast obedience to Allah.',
    ritualGuide:
      'Throw 7 small pebbles at Jamarat al-Aqaba on 10th Dhul Hijjah, then all 3 pillars during Tashreeq days.',
    visitingTips:
      'Multi-level bridge features escalators, misting fans, and directional lanes; solo travelers move fastest outside peak midday hours.',
    stepNumber: 6,
  },
  {
    id: 'cave_hira',
    name: 'Jabal An-Noor & Cave of Hira',
    arabic: 'جبل النور وغار حراء',
    city: 'Makkah',
    category: 'Historical Site',
    lat: 21.4583,
    lng: 39.8583,
    significance: 'Where Prophet Muhammad ﷺ received the first revelation of the Quran (Surah Al-Alaq).',
    ritualGuide: 'A place of historical reflection (Ziyarah). No specific ritual prayers prescribed.',
    visitingTips:
      'Hira Cultural District at the base has clean cafes, rest areas, and a museum. Climb before sunrise for cooler air.',
    stepNumber: 7,
  },
  {
    id: 'cave_thawr',
    name: 'Jabal Thawr & Cave of Thawr',
    arabic: 'جبل ثور وغار ثور',
    city: 'Makkah',
    category: 'Historical Site',
    lat: 21.3783,
    lng: 39.8517,
    significance: 'Where the Prophet ﷺ and Abu Bakr (RA) took refuge for 3 nights during the Hijrah.',
    ritualGuide: 'Ziyarah site referenced in Surah At-Tawbah (9:40).',
    visitingTips: 'Steep natural climb (~1.5–2h). If going alone, go in daylight, carry 2L water, and tell your hotel reception.',
    stepNumber: 8,
  },
  {
    id: 'nabawi',
    name: "Al-Masjid An-Nabawi (The Prophet's Mosque)",
    arabic: 'المسجد النبوي الشريف',
    city: 'Madinah',
    category: 'Prophet Sanctuary',
    lat: 24.4672,
    lng: 39.6111,
    significance: 'The second holiest sanctuary in Islam. One prayer equals 1,000 prayers elsewhere.',
    ritualGuide: 'Pray in Rawdah Ash-Sharifah and send Salam upon the Prophet ﷺ, Abu Bakr, and Umar (RA).',
    visitingTips:
      'Book Rawdah permit in Nusuk App. Central piazzas have restaurants, hotels, pharmacies, and chilled Zamzam all around.',
    stepNumber: 9,
  },
  {
    id: 'quba',
    name: 'Masjid Quba',
    arabic: 'مسجد قباء',
    city: 'Madinah',
    category: 'Prophet Sanctuary',
    lat: 24.4394,
    lng: 39.6172,
    significance:
      "The first mosque built in Islam. Making Wudu at home and praying 2 Rak'ahs here equals the reward of an Umrah.",
    ritualGuide: "Offer 2 voluntary Rak'ahs of Tahiyyat al-Masjid.",
    visitingTips: 'Connected to Masjid An-Nabawi via the shaded Quba Pedestrian Boulevard lined with parks, cafes, and seating.',
    stepNumber: 10,
  },
  {
    id: 'uhud',
    name: 'Mount Uhud & Martyrs of Uhud',
    arabic: 'جبل أحد ومقبرة شهداء أحد',
    city: 'Madinah',
    category: 'Historical Site',
    lat: 24.5033,
    lng: 39.6119,
    significance: 'Site of the Battle of Uhud (3 AH) and resting place of 70 martyrs including Hamza (RA).',
    ritualGuide: 'Send Salam upon the martyrs from outside the enclosure.',
    visitingTips: 'Open plaza with rest stalls, exhibition center, and taxi stand.',
    stepNumber: 11,
  },
  {
    id: 'qiblatayn',
    name: 'Masjid Al-Qiblatayn (Two Qiblas)',
    arabic: 'مسجد القبلتين',
    city: 'Madinah',
    category: 'Historical Site',
    lat: 24.4842,
    lng: 39.5786,
    significance: 'Where the Quranic command changed the Qibla from Jerusalem to the Holy Kaaba.',
    ritualGuide: "Offer 2 Rak'ahs upon entering.",
    visitingTips: 'Calm neighborhood with nearby grocery shops and easy taxi pickup.',
    stepNumber: 12,
  },
  {
    id: 'baqi',
    name: 'Jannat Al-Baqi Cemetery',
    arabic: 'مقبرة بقيع الغرقد',
    city: 'Madinah',
    category: 'Historical Site',
    lat: 24.4681,
    lng: 39.6167,
    significance: 'Resting place of thousands of noble Companions and Ahl al-Bayt adjacent to Masjid An-Nabawi.',
    ritualGuide: 'Recite the Sunnah Dua upon entering or passing by.',
    visitingTips: 'Opens after Fajr and Asr for men; outer walkway offers peaceful view for all visitors.',
    stepNumber: 13,
  },
];

const VERIFIED_SOLO_HUBS = [...MAKKAH_CURATED_LANDMARKS, ...MADINAH_CURATED_LANDMARKS];

const HAJJ_ROUTE_COORDS = [
  { lat: 21.4225, lng: 39.8262 },
  { lat: 21.4133, lng: 39.8933 },
  { lat: 21.3547, lng: 39.9840 },
  { lat: 21.3881, lng: 39.9329 },
  { lat: 21.4217, lng: 39.8772 },
  { lat: 21.4225, lng: 39.8262 },
  { lat: 21.4133, lng: 39.8933 },
];

const PLACE_CATEGORY_META = LANDMARK_CATEGORY_META;
const calculateDistanceKm = haversineDistanceKm;
const formatDistanceLabel = formatDistanceShort;

function getSiteBadgeStyle(site: SacredSite) {
  let emoji = '📍';
  let bgColor = '#8b5cf6';
  let borderColor = '#ffffff';

  if (site.id === 'kaaba') {
    emoji = '🕋';
    bgColor = '#d97706';
    borderColor = '#fbbf24';
  } else if (site.id === 'safa_marwa') {
    emoji = '👣';
    bgColor = '#059669';
  } else if (site.id === 'mina') {
    emoji = '⛺';
    bgColor = '#10b981';
  } else if (site.id === 'arafat') {
    emoji = '⛰️';
    bgColor = '#ea580c';
  } else if (site.id === 'muzdalifah') {
    emoji = '🌌';
    bgColor = '#4f46e5';
  } else if (site.id === 'jamarat') {
    emoji = '🎯';
    bgColor = '#e11d48';
  } else if (site.id === 'cave_hira') {
    emoji = '📜';
    bgColor = '#7c3aed';
  } else if (site.id === 'cave_thawr') {
    emoji = '🛡️';
    bgColor = '#6366f1';
  } else if (site.id === 'nabawi') {
    emoji = '🕌';
    bgColor = '#16a34a';
    borderColor = '#4ade80';
  } else if (site.id === 'quba') {
    emoji = '🏛️';
    bgColor = '#0284c7';
  } else if (site.id === 'uhud') {
    emoji = '⛰️';
    bgColor = '#c2410c';
  } else if (site.id === 'qiblatayn') {
    emoji = '🧭';
    bgColor = '#2563eb';
  } else if (site.id === 'baqi') {
    emoji = '🌿';
    bgColor = '#0d9488';
  }

  return { emoji, bgColor, borderColor };
}

export default function HajjMap({
  initialMapMode = 'both',
}: {
  isPremium?: boolean;
  onShowPremium?: () => void;
  initialMapMode?: 'sacred' | 'convenient' | 'both';
}) {
  const leafletMapRef = useRef<L.Map | null>(null);

  const [mapMode, setMapMode] = useState<'sacred' | 'convenient' | 'both'>(initialMapMode);
  const [tileStyle, setTileStyle] = useState<OsmMapStyle>('roadmap');
  const [cityFilter, setCityFilter] = useState<'Makkah' | 'Madinah' | 'local' | 'global' | 'all'>('Makkah');
  const [worldRegion, setWorldRegion] = useState<WorldRegionId>('all');
  const [selectedCountry, setSelectedCountry] = useState<string>('__all_countries__');
  const [activeCountryCenter, setActiveCountryCenter] = useState<{ lat: number; lng: number } | null>(null);
  const [placeCategory, setPlaceCategory] = useState<PlaceCategory>('all');
  const [searchRadiusKm, setSearchRadiusKm] = useState<number>(3);
  const [showHajjRoute, setShowHajjRoute] = useState<boolean>(true);

  const [mapCenter, setMapCenter] = useState<{ lat: number; lng: number }>(MAKKAH_CENTER);
  const [currentViewCenter, setCurrentViewCenter] = useState<{ lat: number; lng: number }>(MAKKAH_CENTER);
  const [zoomLevel, setZoomLevel] = useState<number>(14);
  const [flyTrigger, setFlyTrigger] = useState<number>(0);

  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [locatingGps, setLocatingGps] = useState<boolean>(false);
  const [locationStatus, setLocationStatus] = useState<string>(
    'Centered on Masjid Al-Haram · Tap My Live GPS to scan your area + Makkah landmarks'
  );

  const [selectedSite, setSelectedSite] = useState<SacredSite | null>(SACRED_HISTORICAL_SITES[0]);
  const [selectedPlace, setSelectedPlace] = useState<ConvenientPlace | null>(null);
  const [infoTarget, setInfoTarget] = useState<'site' | 'place' | 'user' | null>(null);

  const [livePlaces, setLivePlaces] = useState<ConvenientPlace[]>(() =>
    materializeCuratedLandmarks(MAKKAH_CURATED_LANDMARKS, MAKKAH_CENTER)
  );
  const [loadingPlaces, setLoadingPlaces] = useState<boolean>(false);
  const [placesStatus, setPlacesStatus] = useState<string>(
    'Loading mosques, hotels, restaurants, parks, medical & transit...'
  );
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [copiedCoords, setCopiedCoords] = useState<string | null>(null);

  const activeOrigin = useMemo(() => {
    if (userLocation) return userLocation;
    if (cityFilter === 'Madinah') return MADINAH_CENTER;
    return MAKKAH_CENTER;
  }, [userLocation, cityFilter]);

  const flyToLocation = useCallback((lat: number, lng: number, zoom: number) => {
    setMapCenter({ lat, lng });
    setZoomLevel(zoom);
    setFlyTrigger((t) => t + 1);
  }, []);

  const fetchConvenientPlaces = useCallback(
    async (
      lat: number,
      lng: number,
      radiusKm: number,
      options?: {
        includeMakkahHubs?: boolean;
        appendToExisting?: boolean;
        cityZoneOverride?: 'Makkah' | 'Madinah' | 'Local' | 'Global';
      }
    ) => {
      setLoadingPlaces(true);
      setPlacesStatus(`Scanning within ${radiusKm} km for mosques, hotels, dining, parks, medical & transit...`);

      const isMakkahScan =
        Math.abs(lat - MAKKAH_CENTER.lat) < 0.12 && Math.abs(lng - MAKKAH_CENTER.lng) < 0.12;
      const isMadinahScan =
        Math.abs(lat - MADINAH_CENTER.lat) < 0.12 && Math.abs(lng - MADINAH_CENTER.lng) < 0.12;
      const zone: 'Makkah' | 'Madinah' | 'Local' | 'Global' =
        options?.cityZoneOverride ||
        (isMakkahScan ? 'Makkah' : isMadinahScan ? 'Madinah' : 'Local');

      const { items: osmItems, succeeded } = await fetchOsmLandmarksAround(
        lat,
        lng,
        radiusKm,
        activeOrigin,
        { includeExtras: true, cityZone: zone }
      );

      const includeMakkahHubs = options?.includeMakkahHubs ?? true;
      const curatedSeeds = includeMakkahHubs
        ? VERIFIED_SOLO_HUBS
        : VERIFIED_SOLO_HUBS.filter(
            (hub) => calculateDistanceKm(lat, lng, hub.lat, hub.lng) <= Math.max(radiusKm + 4, 8)
          );
      const curatedItems = materializeCuratedLandmarks(curatedSeeds, activeOrigin);

      setLivePlaces((prev) => {
        const seedBase = options?.appendToExisting ? [...osmItems, ...curatedItems, ...prev] : [...osmItems, ...curatedItems];
        const seen = new Set<string>();
        const merged: ConvenientPlace[] = [];
        for (const item of seedBase) {
          const k = `${item.category}_${item.name.toLowerCase().slice(0, 20)}_${item.lat.toFixed(3)}_${item.lng.toFixed(3)}`;
          if (!seen.has(k)) {
            seen.add(k);
            merged.push(item);
          }
        }
        merged.sort((a, b) => a.distanceKm - b.distanceKm);
        setPlacesStatus(
          succeeded
            ? `Showing ${merged.length} landmarks across your area & Makkah`
            : `Showing ${merged.length} verified landmarks (tap Search Area to refresh)`
        );
        return merged;
      });

      setLoadingPlaces(false);
    },
    [activeOrigin]
  );

  useEffect(() => {
    fetchConvenientPlaces(MAKKAH_CENTER.lat, MAKKAH_CENTER.lng, searchRadiusKm, {
      includeMakkahHubs: true,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleWorldCountrySelect = async (countryName: string) => {
    setCityFilter('global');
    setSelectedCountry(countryName);
    setSelectedPlace(null);
    setSelectedSite(null);
    setInfoTarget(null);
    setMapMode((m) => (m === 'sacred' ? 'both' : m));

    if (countryName === '__all_countries__') {
      setActiveCountryCenter(null);
      const curatedGlobal = materializeCuratedLandmarks(
        getAllCuratedGlobalLandmarks().map((item) => ({ ...item, cityZone: 'Global' as const })),
        activeOrigin
      );
      setLivePlaces((prev) => {
        const nonGlobalPrev = prev.filter((p) => p.cityZone !== 'Global');
        const seen = new Set<string>();
        const merged: ConvenientPlace[] = [];
        for (const item of [...curatedGlobal, ...nonGlobalPrev]) {
          const k = `${item.category}_${item.name.toLowerCase().slice(0, 20)}_${item.lat.toFixed(3)}_${item.lng.toFixed(3)}`;
          if (!seen.has(k)) {
            seen.add(k);
            merged.push(item);
          }
        }
        merged.sort((a, b) => a.distanceKm - b.distanceKm);
        return merged;
      });
      flyToLocation(24.5, 22.0, 2);
      setLocationStatus(
        'Global View · Curated mosques, hotels, dining, parks, medical & transit across all world regions'
      );
      setPlacesStatus(`Showing ${curatedGlobal.length} curated global landmarks across all countries`);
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

    setLoadingPlaces(true);
    if (!coords) {
      setLocationStatus(`Locating ${countryName} via OpenStreetMap...`);
      const geo = await geocodePlaceOsm(countryName);
      if (geo) coords = { lat: geo.lat, lng: geo.lng };
    }
    if (!coords) {
      setLoadingPlaces(false);
      return;
    }

    setActiveCountryCenter(coords);
    flyToLocation(coords.lat, coords.lng, 13);
    setLocationStatus(
      `Centered on ${dirEntry?.flag || '🌍'} ${countryName}${dirEntry?.capital ? ` (${dirEntry.capital})` : ''} · Scanning landmarks...`
    );

    const curatedCountry = materializeCuratedLandmarks(
      (preset?.landmarks || []).map((item) => ({ ...item, cityZone: 'Global' as const })),
      coords
    );
    const { items: osmItems, succeeded } = await fetchOsmLandmarksAround(
      coords.lat,
      coords.lng,
      searchRadiusKm,
      coords,
      { includeExtras: true, cityZone: 'Global' }
    );

    setLivePlaces((prev) => {
      const nonGlobalPrev = prev.filter((p) => p.cityZone !== 'Global');
      const seen = new Set<string>();
      const merged: ConvenientPlace[] = [];
      for (const item of [...curatedCountry, ...osmItems, ...nonGlobalPrev]) {
        const k = `${item.category}_${item.name.toLowerCase().slice(0, 20)}_${item.lat.toFixed(3)}_${item.lng.toFixed(3)}`;
        if (!seen.has(k)) {
          seen.add(k);
          merged.push(item);
        }
      }
      merged.sort((a, b) => a.distanceKm - b.distanceKm);
      return merged;
    });

    if (curatedCountry.length + osmItems.length > 0) {
      setSelectedPlace(curatedCountry[0] || osmItems[0]);
    }

    const totalGlobalHere = curatedCountry.length + osmItems.length;
    setPlacesStatus(
      succeeded
        ? `Showing ${totalGlobalHere} landmarks in ${countryName}`
        : `Showing ${curatedCountry.length} verified landmarks in ${countryName}`
    );
    setLoadingPlaces(false);
  };

  const handleCitySelect = (city: 'Makkah' | 'Madinah' | 'local' | 'global' | 'all') => {
    setCityFilter(city);
    setSelectedPlace(null);
    setInfoTarget(null);
    if (city === 'global') {
      void handleWorldCountrySelect(selectedCountry);
      return;
    }
    if (city === 'Makkah') {
      flyToLocation(MAKKAH_CENTER.lat, MAKKAH_CENTER.lng, 14);
      setSelectedSite(SACRED_HISTORICAL_SITES[0]);
      setLocationStatus('Centered on Makkah · Masjid Al-Haram & Surrounding Landmarks');
      fetchConvenientPlaces(MAKKAH_CENTER.lat, MAKKAH_CENTER.lng, searchRadiusKm, {
        includeMakkahHubs: true,
      });
    } else if (city === 'Madinah') {
      flyToLocation(MADINAH_CENTER.lat, MADINAH_CENTER.lng, 14);
      const nabawi = SACRED_HISTORICAL_SITES.find((s) => s.id === 'nabawi') || SACRED_HISTORICAL_SITES[0];
      setSelectedSite(nabawi);
      setLocationStatus('Centered on Madinah · Masjid An-Nabawi & Landmarks');
      fetchConvenientPlaces(MADINAH_CENTER.lat, MADINAH_CENTER.lng, searchRadiusKm, {
        includeMakkahHubs: true,
      });
    } else if (city === 'local') {
      if (userLocation) {
        flyToLocation(userLocation.lat, userLocation.lng, 14);
        setLocationStatus(`Centered on Your Live GPS (${userLocation.lat.toFixed(4)}, ${userLocation.lng.toFixed(4)})`);
        fetchConvenientPlaces(userLocation.lat, userLocation.lng, searchRadiusKm, {
          includeMakkahHubs: true,
          appendToExisting: true,
        });
      } else {
        locatePilgrim();
      }
    } else {
      const target = userLocation || { lat: 22.9, lng: 39.7 };
      flyToLocation(target.lat, target.lng, userLocation ? 14 : 7);
      setLocationStatus(
        userLocation
          ? 'Viewing Your Location + Makkah & Madinah Landmarks'
          : 'Viewing both Makkah & Madinah sanctuaries & landmarks'
      );
    }
  };

  const locatePilgrim = () => {
    if (!navigator.geolocation) {
      setLocationStatus('Geolocation is not supported in this browser. Showing Makkah landmarks.');
      return;
    }
    setLocatingGps(true);
    setLocationStatus('Detecting your live GPS position...');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        setUserLocation({ lat: latitude, lng: longitude });
        setCityFilter('all');
        flyToLocation(latitude, longitude, 14);
        setLocationStatus(`Live GPS active (${latitude.toFixed(4)}, ${longitude.toFixed(4)}) + Makkah Landmarks`);
        setLocatingGps(false);
        fetchConvenientPlaces(latitude, longitude, searchRadiusKm, {
          includeMakkahHubs: true,
          appendToExisting: true,
        });
      },
      () => {
        setLocationStatus('GPS unavailable — showing Makkah & Madinah landmarks and nearby essentials.');
        setLocatingGps(false);
      },
      { timeout: 10000, enableHighAccuracy: true }
    );
  };

  const handleSelectSite = (site: SacredSite) => {
    setSelectedPlace(null);
    setSelectedSite(site);
    setInfoTarget('site');
    flyToLocation(site.lat, site.lng, 15);
  };

  const handleSelectPlace = (place: ConvenientPlace) => {
    setSelectedSite(null);
    setSelectedPlace(place);
    setInfoTarget('place');
    flyToLocation(place.lat, place.lng, 16);
  };

  const handleCopyCoords = (lat: number, lng: number) => {
    const text = `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedCoords(text);
    setTimeout(() => setCopiedCoords(null), 2000);
  };

  const filteredSites = useMemo(() => {
    if (cityFilter === 'global') return [];
    const q = searchQuery.trim().toLowerCase();
    return SACRED_HISTORICAL_SITES.filter((site) => {
      const matchesCity = cityFilter === 'all' || cityFilter === 'local' || site.city === cityFilter;
      const matchesSearch =
        !q ||
        site.name.toLowerCase().includes(q) ||
        site.arabic.includes(searchQuery) ||
        site.significance.toLowerCase().includes(q) ||
        site.category.toLowerCase().includes(q);
      return matchesCity && matchesSearch;
    });
  }, [cityFilter, searchQuery]);

  const filteredPlaces = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return livePlaces.filter((p) => {
      const matchesCat = placeCategory === 'all' || p.category === placeCategory;
      const matchesZone =
        cityFilter === 'all' ||
        (cityFilter === 'Makkah' && (p.cityZone === 'Makkah' || !p.cityZone)) ||
        (cityFilter === 'Madinah' && p.cityZone === 'Madinah') ||
        (cityFilter === 'local' && p.cityZone === 'Local') ||
        (cityFilter === 'global' && p.cityZone === 'Global');
      const matchesSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        (p.arabicName && p.arabicName.includes(searchQuery)) ||
        p.subLabel.toLowerCase().includes(q) ||
        p.address.toLowerCase().includes(q) ||
        (p.cuisine && p.cuisine.toLowerCase().includes(q));
      return matchesCat && matchesZone && matchesSearch;
    });
  }, [livePlaces, placeCategory, cityFilter, searchQuery]);

  const categoryCounts = useMemo(() => {
    const scoped = livePlaces.filter(
      (p) =>
        cityFilter === 'all' ||
        (cityFilter === 'Makkah' && (p.cityZone === 'Makkah' || !p.cityZone)) ||
        (cityFilter === 'Madinah' && p.cityZone === 'Madinah') ||
        (cityFilter === 'local' && p.cityZone === 'Local') ||
        (cityFilter === 'global' && p.cityZone === 'Global')
    );
    const counts: Record<string, number> = { all: scoped.length };
    scoped.forEach((p) => {
      counts[p.category] = (counts[p.category] || 0) + 1;
    });
    return counts;
  }, [livePlaces, cityFilter]);

  const showSacredMarkers = mapMode === 'sacred' || mapMode === 'both';
  const showPlaceMarkers = mapMode === 'convenient' || mapMode === 'both';

  const activePopupId = useMemo(() => {
    if (infoTarget === 'user') return '__user__';
    if (infoTarget === 'site' && selectedSite) return `site_${selectedSite.id}`;
    if (infoTarget === 'place' && selectedPlace) return `place_${selectedPlace.id}`;
    return null;
  }, [infoTarget, selectedSite, selectedPlace]);

  const osmPolylines = useMemo<OsmPolylineItem[]>(() => {
    if (!showHajjRoute) return [];
    return [
      {
        points: HAJJ_ROUTE_COORDS,
        color: '#10b981',
        weight: 4,
        opacity: 0.9,
        dashArray: '8 8',
      },
    ];
  }, [showHajjRoute]);

  const osmCircles = useMemo<OsmCircleItem[]>(() => {
    if (!userLocation) return [];
    return [{ center: userLocation, radiusMeters: searchRadiusKm * 1000, fillOpacity: 0.06 }];
  }, [userLocation, searchRadiusKm]);

  const osmMarkers = useMemo<OsmMarkerItem[]>(() => {
    const list: OsmMarkerItem[] = [];

    if (userLocation) {
      list.push({
        id: '__user__',
        lat: userLocation.lat,
        lng: userLocation.lng,
        title: 'Your Live Location',
        iconSize: [22, 22],
        zIndexOffset: 900,
        html: `<div style="width:20px;height:20px;background:#3b82f6;border:3px solid #ffffff;border-radius:50%;box-shadow:0 0 0 8px rgba(59,130,246,0.35);"></div>`,
        popupHtml: `<div style="padding:4px 2px;text-align:center;color:#0f172a;"><p style="font-weight:700;font-size:12px;margin:0 0 2px;">Your Live Location</p><p style="font-size:11px;color:#475569;margin:0;">Distances calculated from here</p></div>`,
        onClick: () => setInfoTarget('user'),
      });
    }

    if (showSacredMarkers) {
      for (const site of filteredSites) {
        const isSelected = selectedSite?.id === site.id;
        const badge = getSiteBadgeStyle(site);
        const size = isSelected ? 46 : 36;
        const distLabel = formatDistanceLabel(
          calculateDistanceKm(activeOrigin.lat, activeOrigin.lng, site.lat, site.lng)
        );
        const dirUrl = getOsmDirectionsUrl(site.lat, site.lng, userLocation);

        list.push({
          id: `site_${site.id}`,
          lat: site.lat,
          lng: site.lng,
          title: site.name,
          iconSize: [size, size],
          zIndexOffset: isSelected ? 1000 : 50,
          html: `<div style="width:${size}px;height:${size}px;background:${badge.bgColor};border:3px solid ${badge.borderColor};border-radius:50%;box-shadow:0 4px 14px rgba(0,0,0,0.55);display:flex;align-items:center;justify-content:center;font-size:${isSelected ? 22 : 17}px;cursor:pointer;">${badge.emoji}</div>`,
          popupHtml: `
            <div style="padding:4px 2px;max-width:240px;color:#0f172a;">
              <p style="font-size:10px;font-weight:700;text-transform:uppercase;color:#b45309;margin:0 0 2px;">${escapeOsmHtml(site.city)} · ${escapeOsmHtml(site.category)}</p>
              <p style="font-weight:700;font-size:13px;margin:0 0 2px;line-height:1.3;">${escapeOsmHtml(site.name)}</p>
              <p style="font-size:11px;font-weight:700;color:#334155;margin:0 0 4px;">${distLabel} away</p>
              <p style="font-size:11px;color:#475569;margin:0 0 6px;">${escapeOsmHtml(site.significance.slice(0, 110))}...</p>
              <a href="${dirUrl}" target="_blank" rel="noopener noreferrer" style="display:block;text-align:center;background:#0f172a;color:#ffffff;font-weight:700;padding:6px 8px;border-radius:8px;font-size:11px;text-decoration:none;">
                OpenStreetMap Route
              </a>
            </div>
          `,
          onClick: () => handleSelectSite(site),
        });
      }
    }

    if (showPlaceMarkers) {
      for (const place of filteredPlaces) {
        const isSelected = selectedPlace?.id === place.id;
        const meta = PLACE_CATEGORY_META[place.category];
        const size = isSelected ? 42 : 32;
        const dirUrl = getOsmDirectionsUrl(place.lat, place.lng, userLocation);

        list.push({
          id: `place_${place.id}`,
          lat: place.lat,
          lng: place.lng,
          title: place.name,
          iconSize: [size, size],
          zIndexOffset: isSelected ? 1000 : 25,
          html: `<div style="width:${size}px;height:${size}px;background:${meta.color};border:${isSelected ? '3px solid #ffffff' : '2px solid rgba(255,255,255,0.9)'};border-radius:12px;box-shadow:0 4px 12px rgba(0,0,0,0.45);display:flex;align-items:center;justify-content:center;font-size:${isSelected ? 20 : 15}px;cursor:pointer;">${meta.emoji}</div>`,
          popupHtml: `
            <div style="padding:4px 2px;max-width:240px;color:#0f172a;">
              <p style="font-size:10px;font-weight:700;text-transform:uppercase;color:#475569;margin:0 0 2px;">${meta.emoji} ${escapeOsmHtml(place.subLabel)}</p>
              <p style="font-weight:700;font-size:13px;margin:0 0 2px;line-height:1.3;">${escapeOsmHtml(place.name)}</p>
              <p style="font-size:11px;color:#475569;margin:0 0 4px;">${escapeOsmHtml(place.address)}</p>
              <p style="font-size:11px;font-weight:700;color:#047857;margin:0 0 6px;">${formatDistanceLabel(place.distanceKm)} · ~${place.walkingMinutes} min walk</p>
              <a href="${dirUrl}" target="_blank" rel="noopener noreferrer" style="display:block;text-align:center;background:#0f172a;color:#ffffff;font-weight:700;padding:6px 8px;border-radius:8px;font-size:11px;text-decoration:none;">
                OpenStreetMap Route
              </a>
            </div>
          `,
          onClick: () => handleSelectPlace(place),
        });
      }
    }

    return list;
  }, [
    userLocation,
    showSacredMarkers,
    showPlaceMarkers,
    filteredSites,
    filteredPlaces,
    selectedSite?.id,
    selectedPlace?.id,
    activeOrigin.lat,
    activeOrigin.lng,
  ]);

  return (
    <div className="space-y-5">
      {/* Map Controls & Hub Header */}
      <div className="p-5 sm:p-6 rounded-3xl bg-brand-sidebar/85 border border-brand-border shadow-xl space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
              Sacred Map &amp; Solo Pilgrim Essentials
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 font-medium">{locationStatus}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={locatePilgrim}
              disabled={locatingGps}
              className="min-h-[44px] px-4 py-2.5 bg-brand-primary text-brand-depth rounded-xl font-bold text-xs uppercase tracking-wider flex items-center gap-2 hover:brightness-110 active:scale-[0.98] transition-all cursor-pointer disabled:opacity-60 whitespace-nowrap shrink-0"
            >
              {locatingGps ? <RefreshCw size={15} className="animate-spin" /> : <Locate size={15} />}
              <span>{locatingGps ? 'Locating...' : 'My Live GPS'}</span>
            </button>

            <div className="flex items-center gap-1 p-1 bg-white/5 rounded-xl border border-white/10 overflow-x-auto scrollbar-hide">
              {(
                [
                  { id: 'Makkah', label: 'Makkah' },
                  { id: 'Madinah', label: 'Madinah' },
                  { id: 'local', label: 'My Location' },
                  { id: 'all', label: 'Location + Makkah' },
                  { id: 'global', label: '🌍 All Countries' },
                ] as const
              ).map((city) => (
                <button
                  key={city.id}
                  type="button"
                  onClick={() => handleCitySelect(city.id)}
                  className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    cityFilter === city.id ? 'bg-brand-primary text-brand-depth' : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {city.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setShowHajjRoute(!showHajjRoute)}
              className={`min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 ${
                showHajjRoute
                  ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/35'
                  : 'bg-white/5 text-slate-300 border-white/10 hover:text-white'
              }`}
            >
              <Footprints size={14} />
              <span>{showHajjRoute ? 'Hajj Trail On' : 'Hajj Trail Off'}</span>
            </button>
          </div>
        </div>

        {/* Worldwide Country & Region Explorer Strip */}
        {cityFilter === 'global' && (
          <div className="pt-3 border-t border-white/10 space-y-2.5">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-2.5">
              <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-hide">
                {(Object.keys(WORLD_REGION_META) as WorldRegionId[]).map((regId) => (
                  <button
                    key={regId}
                    type="button"
                    onClick={() => setWorldRegion(regId)}
                    className={`px-3 py-1.5 rounded-lg text-[11px] font-bold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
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
                className="min-h-[38px] bg-slate-950/90 border border-white/15 rounded-xl px-3 py-1.5 text-xs font-bold text-white focus:outline-none focus:border-brand-primary cursor-pointer shrink-0"
              >
                <option value="__all_countries__">🌐 All Countries Overview</option>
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
                🌍 All Countries Panorama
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

        {/* Layer Mode + Search + Radius */}
        <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between pt-3 border-t border-white/10">
          <div className="flex items-center gap-1 p-1 bg-white/5 rounded-xl border border-white/10 overflow-x-auto scrollbar-hide">
            {(
              [
                { id: 'both', label: 'Sites & Essentials' },
                { id: 'convenient', label: 'Nearby Convenient Places' },
                { id: 'sacred', label: 'Sacred Sites Only' },
              ] as const
            ).map((mode) => (
              <button
                key={mode.id}
                type="button"
                onClick={() => setMapMode(mode.id)}
                className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  mapMode === mode.id ? 'bg-white text-slate-950' : 'text-slate-300 hover:text-white'
                }`}
              >
                {mode.label}
              </button>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 flex-1 md:max-w-lg">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={15} />
              <input
                type="text"
                placeholder="Search mosques, hotels, dining, parks, medical, transit..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full min-h-[44px] bg-white/5 border border-white/10 rounded-xl pl-10 pr-3 py-2 text-xs sm:text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-brand-primary"
              />
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <select
                aria-label="Search radius"
                value={searchRadiusKm}
                onChange={(e) => {
                  const r = Number(e.target.value);
                  setSearchRadiusKm(r);
                  fetchConvenientPlaces(currentViewCenter.lat, currentViewCenter.lng, r, {
                    includeMakkahHubs: cityFilter !== 'global',
                    appendToExisting: cityFilter === 'global',
                    cityZoneOverride: cityFilter === 'global' ? 'Global' : undefined,
                  });
                }}
                className="min-h-[44px] bg-white/5 border border-white/10 rounded-xl px-3 text-xs font-semibold text-white focus:outline-none focus:border-brand-primary cursor-pointer"
              >
                <option value={1.5} className="bg-slate-900">1.5 km</option>
                <option value={3} className="bg-slate-900">3 km</option>
                <option value={5} className="bg-slate-900">5 km</option>
                <option value={10} className="bg-slate-900">10 km</option>
                <option value={15} className="bg-slate-900">15 km</option>
              </select>

              <button
                type="button"
                onClick={() =>
                  fetchConvenientPlaces(currentViewCenter.lat, currentViewCenter.lng, searchRadiusKm, {
                    includeMakkahHubs: cityFilter !== 'global',
                    appendToExisting: true,
                    cityZoneOverride: cityFilter === 'global' ? 'Global' : undefined,
                  })
                }
                disabled={loadingPlaces}
                className="min-h-[44px] px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/10 text-xs font-semibold text-white flex items-center gap-1.5 cursor-pointer disabled:opacity-60 whitespace-nowrap shrink-0"
              >
                <RefreshCw size={14} className={loadingPlaces ? 'animate-spin' : ''} />
                <span>Search Area</span>
              </button>
            </div>
          </div>
        </div>

        {/* Convenient Places Category Filter Strip */}
        {showPlaceMarkers && (
          <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-hide pb-0.5">
            <button
              type="button"
              onClick={() => setPlaceCategory('all')}
              className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                placeCategory === 'all'
                  ? 'bg-brand-primary text-brand-depth border-brand-primary'
                  : 'bg-white/5 text-slate-300 border-white/10 hover:bg-white/10'
              }`}
            >
              All Nearby ({categoryCounts.all || 0})
            </button>
            {(Object.keys(PLACE_CATEGORY_META) as Array<Exclude<PlaceCategory, 'all'>>).map((cat) => {
              const meta = PLACE_CATEGORY_META[cat];
              const count = categoryCounts[cat] || 0;
              const isActive = placeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setPlaceCategory(cat)}
                  className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-brand-primary text-brand-depth border-brand-primary'
                      : 'bg-white/5 text-slate-300 border-white/10 hover:bg-white/10'
                  }`}
                >
                  <span>{meta.emoji}</span>
                  <span>{meta.label}</span>
                  <span className="opacity-75 tabular-nums">({count})</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Interactive Free OpenStreetMap + Details & Directory Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-7 h-[420px] sm:h-[480px] lg:h-[600px] rounded-3xl overflow-hidden border border-brand-border shadow-2xl relative bg-slate-900">
          <OpenStreetMapView
            center={mapCenter}
            zoom={zoomLevel}
            flyNonce={flyTrigger}
            tileStyle={tileStyle}
            markers={osmMarkers}
            polylines={osmPolylines}
            circles={osmCircles}
            activePopupId={activePopupId}
            onMapReady={(m) => {
              leafletMapRef.current = m;
            }}
            onCameraChanged={(c) => setCurrentViewCenter(c)}
            onMapClick={() => setInfoTarget(null)}
          />

          {/* Top-Left Map Style Switcher */}
          <div className="absolute top-3 left-3 z-[800] flex items-center gap-1 p-1 rounded-xl bg-slate-950/85 backdrop-blur-md border border-white/15 shadow-lg">
            {(
              [
                { id: 'roadmap', label: 'Street' },
                { id: 'terrain', label: 'Terrain' },
                { id: 'satellite', label: 'Satellite' },
              ] as const
            ).map((style) => (
              <button
                key={style.id}
                type="button"
                onClick={() => setTileStyle(style.id)}
                className={`min-h-[34px] px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                  tileStyle === style.id ? 'bg-brand-primary text-brand-depth' : 'text-slate-200 hover:bg-white/10'
                }`}
              >
                {style.label}
              </button>
            ))}
          </div>

          {/* Top-Right Status Count */}
          <div className="absolute top-3 right-3 z-[800] bg-slate-950/85 backdrop-blur-md border border-white/15 px-3 py-1.5 rounded-xl shadow-lg pointer-events-none">
            <p className="text-[11px] font-semibold text-white tabular-nums">
              {showSacredMarkers ? `${filteredSites.length} Sites` : ''}
              {showSacredMarkers && showPlaceMarkers ? ' · ' : ''}
              {showPlaceMarkers ? `${filteredPlaces.length} Nearby` : ''}
            </p>
          </div>

          {/* Bottom-Left Floating Interactive Service Icons Overlay */}
          <div className="absolute bottom-7 left-3 right-16 z-[800] flex items-center gap-1.5 overflow-x-auto scrollbar-hide p-1.5 rounded-2xl bg-slate-950/88 backdrop-blur-md border border-white/15 shadow-xl">
            <button
              type="button"
              onClick={() => {
                setMapMode('both');
                setPlaceCategory('all');
              }}
              title="Show All Services"
              className={`min-h-[38px] px-2.5 rounded-xl text-[11px] font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                placeCategory === 'all' && showPlaceMarkers
                  ? 'bg-brand-primary text-brand-depth'
                  : 'text-slate-200 hover:bg-white/10'
              }`}
            >
              All
            </button>
            {(Object.keys(PLACE_CATEGORY_META) as Array<Exclude<PlaceCategory, 'all'>>).map((cat) => {
              const meta = PLACE_CATEGORY_META[cat];
              const isActive = placeCategory === cat && showPlaceMarkers;
              return (
                <button
                  key={cat}
                  type="button"
                  title={meta.label}
                  onClick={() => {
                    if (mapMode === 'sacred') setMapMode('both');
                    setPlaceCategory(cat);
                    const firstMatch = livePlaces.find((p) => p.category === cat);
                    if (firstMatch) {
                      handleSelectPlace(firstMatch);
                    }
                  }}
                  className={`min-h-[38px] px-2.5 rounded-xl text-xs font-semibold flex items-center gap-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive ? 'bg-brand-primary text-brand-depth' : 'text-slate-200 hover:bg-white/10'
                  }`}
                >
                  <span>{meta.emoji}</span>
                  <span className="hidden sm:inline text-[11px]">{meta.label.split(' ')[0]}</span>
                </button>
              );
            })}
          </div>

          {/* Bottom-Right Custom Touch Zoom Controls */}
          <div className="absolute bottom-7 right-3 z-[800] flex flex-col gap-1.5">
            <button
              type="button"
              aria-label="Zoom in"
              onClick={() => {
                const m = leafletMapRef.current;
                if (m) m.setZoom((m.getZoom() ?? zoomLevel) + 1);
              }}
              className="w-11 h-11 rounded-xl bg-slate-950/90 hover:bg-slate-900 border border-white/15 text-white flex items-center justify-center shadow-lg cursor-pointer"
            >
              <Plus size={18} />
            </button>
            <button
              type="button"
              aria-label="Zoom out"
              onClick={() => {
                const m = leafletMapRef.current;
                if (m) m.setZoom(Math.max(3, (m.getZoom() ?? zoomLevel) - 1));
              }}
              className="w-11 h-11 rounded-xl bg-slate-950/90 hover:bg-slate-900 border border-white/15 text-white flex items-center justify-center shadow-lg cursor-pointer"
            >
              <Minus size={18} />
            </button>
            <button
              type="button"
              aria-label="Recenter map"
              onClick={() =>
                flyToLocation(
                  cityFilter === 'global'
                    ? activeCountryCenter?.lat ?? 24.5
                    : cityFilter === 'Makkah'
                      ? MAKKAH_CENTER.lat
                      : cityFilter === 'Madinah'
                        ? MADINAH_CENTER.lat
                        : userLocation
                          ? userLocation.lat
                          : MAKKAH_CENTER.lat,
                  cityFilter === 'global'
                    ? activeCountryCenter?.lng ?? 22.0
                    : cityFilter === 'Makkah'
                      ? MAKKAH_CENTER.lng
                      : cityFilter === 'Madinah'
                        ? MADINAH_CENTER.lng
                        : userLocation
                          ? userLocation.lng
                          : MAKKAH_CENTER.lng,
                  cityFilter === 'global' && !activeCountryCenter ? 2 : 14
                )
              }
              className="w-11 h-11 rounded-xl bg-brand-primary text-brand-depth flex items-center justify-center shadow-lg cursor-pointer"
            >
              <Compass size={18} />
            </button>
          </div>
        </div>

        {/* Right: Selected Item Drawer + Scrollable Places & Landmarks List */}
        <div className="lg:col-span-5 flex flex-col gap-4 lg:h-[600px]">
          {selectedPlace ? (
            <div className="p-5 rounded-3xl bg-brand-sidebar/90 border border-brand-primary/40 shadow-xl space-y-4 shrink-0">
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2 text-xs text-brand-primary font-semibold">
                    <span>{PLACE_CATEGORY_META[selectedPlace.category].emoji}</span>
                    <span>{selectedPlace.subLabel}</span>
                    {selectedPlace.isVerifiedHub && (
                      <>
                        <span aria-hidden="true" className="text-slate-600">·</span>
                        <span className="text-emerald-400">Verified Hub</span>
                      </>
                    )}
                  </div>
                  <h3 className="text-lg sm:text-xl font-bold text-white leading-snug">{selectedPlace.name}</h3>
                  {selectedPlace.arabicName && (
                    <p className="arabic-text text-sm text-brand-primary font-semibold">{selectedPlace.arabicName}</p>
                  )}
                  <p className="text-xs text-slate-300">{selectedPlace.address}</p>
                </div>

                <button
                  type="button"
                  onClick={() => handleCopyCoords(selectedPlace.lat, selectedPlace.lng)}
                  title="Copy GPS coordinates"
                  className="min-h-[40px] min-w-[40px] rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 flex items-center justify-center shrink-0 cursor-pointer"
                >
                  {copiedCoords ? <Check size={16} className="text-emerald-400" /> : <Copy size={15} />}
                </button>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div className="p-2.5 rounded-xl bg-white/5 border border-white/5">
                  <p className="text-[10px] text-slate-400 uppercase font-semibold">Distance</p>
                  <p className="text-sm font-bold text-white tabular-nums">
                    {formatDistanceLabel(selectedPlace.distanceKm)}
                  </p>
                </div>
                <div className="p-2.5 rounded-xl bg-white/5 border border-white/5">
                  <p className="text-[10px] text-slate-400 uppercase font-semibold">Walk</p>
                  <p className="text-sm font-bold text-emerald-400 tabular-nums">
                    ~{selectedPlace.walkingMinutes} min
                  </p>
                </div>
                <div className="p-2.5 rounded-xl bg-white/5 border border-white/5">
                  <p className="text-[10px] text-slate-400 uppercase font-semibold">Drive</p>
                  <p className="text-sm font-bold text-amber-400 tabular-nums">
                    ~{selectedPlace.drivingMinutes} min
                  </p>
                </div>
              </div>

              {(selectedPlace.openingHours || selectedPlace.phone || selectedPlace.cuisine || selectedPlace.notes) && (
                <div className="p-3 rounded-2xl bg-black/30 border border-white/5 space-y-1.5 text-xs text-slate-200">
                  {selectedPlace.notes && <p className="leading-relaxed">{selectedPlace.notes}</p>}
                  {selectedPlace.cuisine && <p className="text-slate-300">Cuisine: {selectedPlace.cuisine}</p>}
                  {selectedPlace.openingHours && (
                    <p className="flex items-center gap-1.5 text-slate-300">
                      <Clock size={13} className="text-brand-primary shrink-0" />
                      <span>{selectedPlace.openingHours}</span>
                    </p>
                  )}
                  {selectedPlace.phone && (
                    <p className="flex items-center gap-1.5 text-slate-300">
                      <Phone size={13} className="text-emerald-400 shrink-0" />
                      <span>{selectedPlace.phone}</span>
                    </p>
                  )}
                </div>
              )}

              <div className="grid grid-cols-2 gap-2.5">
                <a
                  href={getOsmDirectionsUrl(selectedPlace.lat, selectedPlace.lng, userLocation)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[44px] bg-brand-primary text-brand-depth font-bold rounded-xl flex items-center justify-center gap-2 text-xs uppercase tracking-wider hover:brightness-110 transition-all"
                >
                  <Navigation size={14} />
                  OSM Route
                </a>
                <a
                  href={getNativeGeoUri(selectedPlace.lat, selectedPlace.lng, selectedPlace.name)}
                  className="min-h-[44px] bg-white/10 hover:bg-white/15 text-white font-bold rounded-xl flex items-center justify-center gap-2 text-xs uppercase tracking-wider border border-white/10 transition-all"
                >
                  <ExternalLink size={14} />
                  Device Map
                </a>
              </div>
            </div>
          ) : selectedSite ? (
            <div className="p-5 rounded-3xl bg-brand-sidebar/90 border border-brand-primary/40 shadow-xl space-y-3.5 shrink-0">
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <p className="text-xs font-semibold text-brand-primary">
                    {selectedSite.city} · {selectedSite.category}
                    {selectedSite.hajjDay ? ` · ${selectedSite.hajjDay}` : ''}
                  </p>
                  <h3 className="text-lg sm:text-xl font-bold text-white leading-snug">{selectedSite.name}</h3>
                  <p className="arabic-text text-base text-brand-primary font-bold">{selectedSite.arabic}</p>
                </div>
                <span className="text-xs font-mono font-bold text-amber-300 bg-amber-500/10 px-2.5 py-1 rounded-lg border border-amber-500/20 shrink-0 tabular-nums">
                  {formatDistanceLabel(
                    calculateDistanceKm(activeOrigin.lat, activeOrigin.lng, selectedSite.lat, selectedSite.lng)
                  )}
                </span>
              </div>

              <p className="text-xs text-slate-200 leading-relaxed">{selectedSite.significance}</p>

              <div className="p-3 rounded-2xl bg-black/30 border border-white/5 space-y-1.5 text-xs">
                <p className="font-bold text-emerald-400">Ritual &amp; Solo Tip</p>
                <p className="text-slate-200 leading-relaxed">{selectedSite.ritualGuide}</p>
                <p className="text-slate-400 leading-relaxed">{selectedSite.visitingTips}</p>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <a
                  href={getOsmDirectionsUrl(selectedSite.lat, selectedSite.lng, userLocation)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[44px] bg-brand-primary text-brand-depth font-bold rounded-xl flex items-center justify-center gap-2 text-xs uppercase tracking-wider hover:brightness-110 transition-all"
                >
                  <Navigation size={14} />
                  OSM Route
                </a>
                <a
                  href={getNativeGeoUri(selectedSite.lat, selectedSite.lng, selectedSite.name)}
                  className="min-h-[44px] bg-white/10 hover:bg-white/15 text-white font-bold rounded-xl flex items-center justify-center gap-2 text-xs uppercase tracking-wider border border-white/10 transition-all"
                >
                  <ExternalLink size={14} />
                  Device Map
                </a>
              </div>
            </div>
          ) : null}

          <div className="flex-1 min-h-[260px] bg-brand-sidebar/75 border border-brand-border rounded-3xl overflow-hidden flex flex-col">
            <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between gap-2">
              <p className="text-xs font-bold text-white">
                {showPlaceMarkers ? placesStatus : `Sacred Landmarks (${filteredSites.length})`}
              </p>
              {loadingPlaces && <RefreshCw size={14} className="animate-spin text-brand-primary shrink-0" />}
            </div>

            <div className="flex-1 overflow-y-auto overscroll-contain divide-y divide-white/10">
              {showPlaceMarkers &&
                filteredPlaces.map((place) => {
                  const meta = PLACE_CATEGORY_META[place.category];
                  const isSelected = selectedPlace?.id === place.id;
                  return (
                    <button
                      key={place.id}
                      type="button"
                      onClick={() => handleSelectPlace(place)}
                      className={`w-full px-4 py-3.5 text-left flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                        isSelected ? 'bg-brand-primary/15' : 'hover:bg-white/[0.04]'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className={`w-10 h-10 rounded-xl border flex items-center justify-center text-base shrink-0 ${meta.bgClass}`}
                        >
                          {meta.emoji}
                        </div>
                        <div className="min-w-0">
                          <h4 className="text-xs sm:text-sm font-bold text-white truncate">{place.name}</h4>
                          <p className="text-[11px] text-slate-400 truncate">
                            {place.subLabel} · ~{place.walkingMinutes} min walk
                          </p>
                        </div>
                      </div>
                      <span className="text-xs font-mono font-semibold text-brand-primary shrink-0 tabular-nums">
                        {formatDistanceLabel(place.distanceKm)}
                      </span>
                    </button>
                  );
                })}

              {showSacredMarkers &&
                filteredSites.map((s) => {
                  const isSelected = selectedSite?.id === s.id;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => handleSelectSite(s)}
                      className={`w-full px-4 py-3.5 text-left flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                        isSelected ? 'bg-brand-primary/15' : 'hover:bg-white/[0.04]'
                      }`}
                    >
                      <div className="min-w-0">
                        <h4 className="text-xs sm:text-sm font-bold text-white truncate">{s.name}</h4>
                        <p className="text-[11px] text-slate-400">
                          {s.city} · {s.category}
                        </p>
                      </div>
                      <ChevronRight
                        size={16}
                        className={isSelected ? 'text-brand-primary shrink-0' : 'text-slate-500 shrink-0'}
                      />
                    </button>
                  );
                })}

              {showPlaceMarkers && !loadingPlaces && filteredPlaces.length === 0 && !showSacredMarkers && (
                <div className="p-8 text-center space-y-2">
                  <p className="text-sm font-semibold text-slate-300">No matching nearby places found</p>
                  <p className="text-xs text-slate-400">
                    Try expanding the radius to 5 km, selecting All Nearby, or tapping Search Area.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Solo Pilgrim Safety & Quick Assistance Strip */}
      <div className="p-5 rounded-3xl bg-brand-sidebar/75 border border-brand-border space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <ShieldAlert size={18} className="text-brand-primary shrink-0" />
            <h3 className="text-sm sm:text-base font-bold text-white">
              Going Alone? Essential Numbers &amp; Solo Pilgrim Tips
            </h3>
          </div>
          <span className="text-xs text-slate-400">Kingdom of Saudi Arabia · 24/7 Support</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <a
            href="tel:911"
            className="p-3.5 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 transition-colors"
          >
            <p className="text-[11px] text-slate-400 font-medium">Unified Emergency</p>
            <p className="text-lg font-bold font-mono text-rose-400 tabular-nums mt-0.5">911</p>
          </a>
          <a
            href="tel:997"
            className="p-3.5 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 transition-colors"
          >
            <p className="text-[11px] text-slate-400 font-medium">Ambulance (Red Crescent)</p>
            <p className="text-lg font-bold font-mono text-amber-400 tabular-nums mt-0.5">997</p>
          </a>
          <a
            href="tel:937"
            className="p-3.5 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 transition-colors"
          >
            <p className="text-[11px] text-slate-400 font-medium">Health Helpline</p>
            <p className="text-lg font-bold font-mono text-emerald-400 tabular-nums mt-0.5">937</p>
          </a>
          <a
            href="tel:1966"
            className="p-3.5 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 transition-colors"
          >
            <p className="text-[11px] text-slate-400 font-medium">Haramain Pilgrim Care</p>
            <p className="text-lg font-bold font-mono text-brand-primary tabular-nums mt-0.5">1966</p>
          </a>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs text-slate-300">
          <div className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/5">
            <p className="font-bold text-white mb-1">1. Pin Your Hotel Before Tawaf</p>
            <p className="leading-relaxed text-slate-300">
              Note your Masjid exit gate number (e.g. Gate 79 King Fahd) and keep your hotel card photo offline on your phone.
            </p>
          </div>
          <div className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/5">
            <p className="font-bold text-white mb-1">2. Dining, Parks &amp; Rest Stops</p>
            <p className="leading-relaxed text-slate-300">
              Use the category filters above to find nearby restaurants, hotels, shaded parks, grocery shops, and 24h pharmacies around you.
            </p>
          </div>
          <div className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/5">
            <p className="font-bold text-white mb-1">3. Safe Solo Transit</p>
            <p className="leading-relaxed text-slate-300">
              Travel between Makkah and Madinah safely via the Haramain High-Speed Railway, or use licensed green taxis, Careem, or Uber.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
