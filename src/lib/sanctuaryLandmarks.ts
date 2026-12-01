export type LandmarkCategory =
  | 'mosque'
  | 'hotel'
  | 'restaurant'
  | 'park'
  | 'medical'
  | 'transit'
  | 'barber'
  | 'shop'
  | 'finance';

export type CoreLandmarkCategory = 'mosque' | 'hotel' | 'restaurant' | 'park' | 'medical' | 'transit';

export interface SanctuaryLandmark {
  id: string;
  name: string;
  arabicName?: string;
  category: LandmarkCategory;
  subLabel: string;
  lat: number;
  lng: number;
  address: string;
  cityZone?: 'Makkah' | 'Madinah' | 'Local' | 'Global';
  distanceKm: number;
  walkingMinutes: number;
  drivingMinutes: number;
  openingHours?: string;
  phone?: string;
  cuisine?: string;
  wheelchair?: boolean;
  isVerifiedHub?: boolean;
  notes?: string;
  hasJumuah?: boolean;
  hasWomensSection?: boolean;
}

export const CORE_LANDMARK_CATEGORIES: CoreLandmarkCategory[] = [
  'mosque',
  'hotel',
  'restaurant',
  'park',
  'medical',
  'transit',
];

export const LANDMARK_CATEGORY_META: Record<
  LandmarkCategory,
  { label: string; shortLabel: string; emoji: string; color: string; bgClass: string; textClass: string }
> = {
  mosque: {
    label: 'Mosques & Prayer Halls',
    shortLabel: 'Mosques',
    emoji: '🕌',
    color: '#10b981',
    bgClass: 'bg-emerald-500/15 border-emerald-500/30',
    textClass: 'text-emerald-300',
  },
  hotel: {
    label: 'Hotels & Stays',
    shortLabel: 'Hotels',
    emoji: '🏨',
    color: '#3b82f6',
    bgClass: 'bg-blue-500/15 border-blue-500/30',
    textClass: 'text-blue-300',
  },
  restaurant: {
    label: 'Restaurants & Cafés',
    shortLabel: 'Dining',
    emoji: '🍽️',
    color: '#f97316',
    bgClass: 'bg-orange-500/15 border-orange-500/30',
    textClass: 'text-orange-300',
  },
  park: {
    label: 'Parks & Rest Areas',
    shortLabel: 'Parks',
    emoji: '🌳',
    color: '#22c55e',
    bgClass: 'bg-green-500/15 border-green-500/30',
    textClass: 'text-green-300',
  },
  medical: {
    label: 'Medical & Pharmacies',
    shortLabel: 'Medical',
    emoji: '🏥',
    color: '#ef4444',
    bgClass: 'bg-rose-500/15 border-rose-500/30',
    textClass: 'text-rose-300',
  },
  transit: {
    label: 'Train, Bus & Transit',
    shortLabel: 'Transit',
    emoji: '🚆',
    color: '#06b6d4',
    bgClass: 'bg-cyan-500/15 border-cyan-500/30',
    textClass: 'text-cyan-300',
  },
  barber: {
    label: 'Barbers (Halq)',
    shortLabel: 'Barbers',
    emoji: '✂️',
    color: '#a855f7',
    bgClass: 'bg-purple-500/15 border-purple-500/30',
    textClass: 'text-purple-300',
  },
  shop: {
    label: 'Grocery & Water',
    shortLabel: 'Grocery',
    emoji: '🛒',
    color: '#14b8a6',
    bgClass: 'bg-teal-500/15 border-teal-500/30',
    textClass: 'text-teal-300',
  },
  finance: {
    label: 'ATMs & Exchange',
    shortLabel: 'ATMs',
    emoji: '💳',
    color: '#eab308',
    bgClass: 'bg-amber-500/15 border-amber-500/30',
    textClass: 'text-amber-300',
  },
};

export const MAKKAH_CENTER = { lat: 21.4225, lng: 39.8262 };
export const MADINAH_CENTER = { lat: 24.4672, lng: 39.6111 };

export function haversineDistanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 100) / 100;
}

export function formatDistanceShort(km: number): string {
  if (km < 1) {
    return `${Math.max(20, Math.round(km * 1000))} m`;
  }
  return `${km.toFixed(1)} km`;
}

export type CuratedLandmarkSeed = Omit<SanctuaryLandmark, 'distanceKm' | 'walkingMinutes' | 'drivingMinutes'>;

export const MAKKAH_CURATED_LANDMARKS: CuratedLandmarkSeed[] = [
  // --- MOSQUES ---
  {
    id: 'mak_mosque_haram',
    name: 'Al-Masjid Al-Haram (The Grand Mosque)',
    arabicName: 'المسجد الحرام',
    category: 'mosque',
    subLabel: 'Sacred Sanctuary · Holy Kaaba',
    lat: 21.4225,
    lng: 39.8262,
    address: 'King Abdulaziz Gate, Central Haram, Makkah',
    cityZone: 'Makkah',
    openingHours: 'Open 24 Hours',
    wheelchair: true,
    isVerifiedHub: true,
    hasJumuah: true,
    hasWomensSection: true,
    notes: 'Heart of Makkah housing the Holy Kaaba, Maqam Ibrahim, Zamzam, and Safa-Marwa.',
  },
  {
    id: 'mak_mosque_taneem',
    name: "Masjid Aisha (At-Tan'eem Miqat)",
    arabicName: 'مسجد السيدة عائشة - التنعيم',
    category: 'mosque',
    subLabel: 'Umrah Miqat Mosque',
    lat: 21.4642,
    lng: 39.7994,
    address: "Al-Madinah Al-Munawwarah Rd, At-Tan'eem, Makkah",
    cityZone: 'Makkah',
    openingHours: 'Open 24 Hours',
    wheelchair: true,
    isVerifiedHub: true,
    hasJumuah: true,
    hasWomensSection: true,
    notes: 'Nearest Miqat boundary from Masjid Al-Haram (~7.5 km) with full Ihram & Wudu facilities.',
  },
  {
    id: 'mak_mosque_jinn',
    name: 'Masjid Al-Jinn',
    arabicName: 'مسجد الجن',
    category: 'mosque',
    subLabel: 'Historic Mosque',
    lat: 21.4312,
    lng: 39.831,
    address: 'Al-Masjid Al-Haram Rd, As-Sulaymaniyyah, Makkah',
    cityZone: 'Makkah',
    openingHours: 'All Daily Prayers',
    isVerifiedHub: true,
    hasJumuah: true,
    hasWomensSection: true,
    notes: 'Historic mosque near Jannat al-Mualla where Surah Al-Jinn verses were recited.',
  },
  {
    id: 'mak_mosque_khaif',
    name: 'Masjid Al-Khaif (Mina)',
    arabicName: 'مسجد الخيف - منى',
    category: 'mosque',
    subLabel: 'Hajj Valley Mosque',
    lat: 21.4168,
    lng: 39.8872,
    address: 'Mina Valley Central Plain, Makkah',
    cityZone: 'Makkah',
    openingHours: 'Open Daily (Expanded during Hajj)',
    wheelchair: true,
    isVerifiedHub: true,
    hasJumuah: true,
    hasWomensSection: true,
    notes: 'Large sanctuary in Mina where seventy Prophets prayed.',
  },
  {
    id: 'mak_mosque_nimrah',
    name: 'Masjid Nimrah (Arafat)',
    arabicName: 'مسجد نمرة - عرفات',
    category: 'mosque',
    subLabel: 'Yawm Arafah Mosque',
    lat: 21.3619,
    lng: 39.9702,
    address: 'Mount Arafat Plain, Makkah',
    cityZone: 'Makkah',
    openingHours: 'Open 9th Dhul Hijjah & Visiting Hours',
    wheelchair: true,
    isVerifiedHub: true,
    hasJumuah: true,
    hasWomensSection: true,
    notes: 'Site of the Arafah Khutbah and combined Dhuhr-Asr prayer on the 9th of Dhul Hijjah.',
  },

  // --- HOTELS ---
  {
    id: 'mak_hotel_fairmont',
    name: 'Fairmont Makkah Clock Royal Tower',
    arabicName: 'فندق فيرمونت برج الساعة الملكي',
    category: 'hotel',
    subLabel: 'Luxury Sanctuary Hotel',
    lat: 21.4187,
    lng: 39.8256,
    address: 'King Abdulaziz Endowment, Abraj Al Bait, Makkah',
    cityZone: 'Makkah',
    openingHours: 'Open 24 Hours',
    wheelchair: true,
    isVerifiedHub: true,
    notes: 'Direct elevator access to Masjid Al-Haram southern piazza and shopping concourse.',
  },
  {
    id: 'mak_hotel_swissotel',
    name: 'Swissôtel Makkah',
    arabicName: 'سويس أوتيل مكة',
    category: 'hotel',
    subLabel: 'Haram Piazza Hotel',
    lat: 21.4191,
    lng: 39.8266,
    address: 'Ajyad Street, Abraj Al Bait Complex, Makkah',
    cityZone: 'Makkah',
    openingHours: 'Open 24 Hours',
    wheelchair: true,
    isVerifiedHub: true,
    notes: 'Direct entrance steps from Ajyad Gate and Masjid Al-Haram courtyard.',
  },
  {
    id: 'mak_hotel_conrad',
    name: 'Conrad Jabal Omar Makkah',
    arabicName: 'كونراد جبل عمر مكة',
    category: 'hotel',
    subLabel: 'Jabal Omar Hotel',
    lat: 21.4214,
    lng: 39.8211,
    address: 'Ibrahim Al Khalil St, Jabal Omar, Makkah',
    cityZone: 'Makkah',
    openingHours: 'Open 24 Hours',
    wheelchair: true,
    isVerifiedHub: true,
    notes: 'West-side Haram access via shaded escalators, steps from Souk Al-Khalil.',
  },
  {
    id: 'mak_hotel_hilton_suites',
    name: 'Hilton Suites Jabal Omar Makkah',
    arabicName: 'أجنحة هيلتون جبل عمر',
    category: 'hotel',
    subLabel: 'Pilgrim Suites & Hotel',
    lat: 21.4222,
    lng: 39.8204,
    address: 'Jabal Omar District, facing King Fahd Expansion, Makkah',
    cityZone: 'Makkah',
    openingHours: 'Open 24 Hours',
    wheelchair: true,
    isVerifiedHub: true,
    notes: 'Connected directly to Jabal Omar shopping mall, dining halls, and prayer gallery.',
  },
  {
    id: 'mak_hotel_anjum',
    name: 'Anjum Hotel Makkah',
    arabicName: 'فندق أنجم مكة',
    category: 'hotel',
    subLabel: 'Pilgrim Hotel',
    lat: 21.4258,
    lng: 39.8206,
    address: 'Umm Al Qura Rd, Jabal Al Kaaba, Makkah',
    cityZone: 'Makkah',
    openingHours: 'Open 24 Hours',
    wheelchair: true,
    isVerifiedHub: true,
    notes: 'Private shaded tunnel connecting straight to King Abdullah Expansion gate.',
  },

  // --- RESTAURANTS & CAFÉS ---
  {
    id: 'mak_rest_abraj',
    name: 'Abraj Al Bait Halal Food Courts & Restaurants',
    arabicName: 'ردهة مطاعم أبراج البيت',
    category: 'restaurant',
    subLabel: '24/7 Halal Food Court',
    lat: 21.4186,
    lng: 39.8256,
    address: 'Podium Levels P3–P4, Abraj Al Bait, Makkah',
    cityZone: 'Makkah',
    openingHours: 'Open 24 Hours (varies by outlet)',
    cuisine: 'Arabic, Turkish, South Asian, International Halal',
    wheelchair: true,
    isVerifiedHub: true,
    notes: 'Dozens of quick meals, fresh juices, coffee, and family seating steps from Haram.',
  },
  {
    id: 'mak_rest_jabal_omar',
    name: 'Souk Al-Khalil Dining & AlBaik (Jabal Omar)',
    arabicName: 'سوق الخليل والمطاعم - جبل عمر',
    category: 'restaurant',
    subLabel: 'Restaurant & Quick Dining',
    lat: 21.4212,
    lng: 39.8216,
    address: 'Jabal Omar Plaza, Ibrahim Al Khalil St, Makkah',
    cityZone: 'Makkah',
    openingHours: 'Open 24 Hours',
    cuisine: 'Middle Eastern, Grilled Chicken, Cafés',
    wheelchair: true,
    isVerifiedHub: true,
    notes: 'Popular pilgrim stop for quick affordable meals, tea, and espresso bars.',
  },
  {
    id: 'mak_rest_safa_tower',
    name: 'Al-Safwah Towers Dining & Bakery Hall',
    arabicName: 'مطاعم أبراج الصفوة',
    category: 'restaurant',
    subLabel: 'Halal Dining & Bakery',
    lat: 21.4198,
    lng: 39.8277,
    address: 'Ajyad Courtyard, Al-Safwah Tower, Makkah',
    cityZone: 'Makkah',
    openingHours: 'Open 24 Hours',
    cuisine: 'Saudi, Egyptian, Levantine, Fresh Pastries',
    wheelchair: true,
    isVerifiedHub: true,
    notes: 'Convenient for Suhoor, Iftar, and warm flatbreads right next to Ajyad Gate.',
  },
  {
    id: 'mak_rest_hira_cafes',
    name: 'Hira Cultural District Cafés & Courtyard',
    arabicName: 'حي حراء الثقافي - المقاهي',
    category: 'restaurant',
    subLabel: 'Café & Pilgrim Lounge',
    lat: 21.4547,
    lng: 39.8559,
    address: 'Base of Jabal An-Noor, Makkah',
    cityZone: 'Makkah',
    openingHours: '07:00 AM – 11:30 PM',
    cuisine: 'Arabic Coffee, Desserts, Light Meals',
    wheelchair: true,
    isVerifiedHub: true,
    notes: 'Modern shaded dining courtyard with restrooms and museum access before Jabal An-Noor.',
  },

  // --- PARKS & REST AREAS ---
  {
    id: 'mak_park_king_abdullah',
    name: 'King Abdullah Park (Al-Kaakiyyah / Makkah)',
    arabicName: 'حديقة الملك عبدالله - مكة',
    category: 'park',
    subLabel: 'Public Park & Green Lawns',
    lat: 21.3847,
    lng: 39.8116,
    address: 'Ibrahim Al Khalil Extension, Al-Kaakiyyah, Makkah',
    cityZone: 'Makkah',
    openingHours: 'Open 24 Hours',
    wheelchair: true,
    isVerifiedHub: true,
    notes: 'Expansive shaded lawns, walking paths, family seating, and cool evening breeze.',
  },
  {
    id: 'mak_park_rusayfah',
    name: 'Al-Rusayfah Park & Walkway',
    arabicName: 'حديقة الرصيفة وممشى مكة',
    category: 'park',
    subLabel: 'Park & Walking Promenade',
    lat: 21.4094,
    lng: 39.7945,
    address: 'Al-Rusayfah District near Haramain Station, Makkah',
    cityZone: 'Makkah',
    openingHours: 'Open 24 Hours',
    wheelchair: true,
    isVerifiedHub: true,
    notes: 'Tree-lined promenade and rest benches convenient before or after Haramain Rail travel.',
  },
  {
    id: 'mak_park_husayniyyah',
    name: 'Al-Husayniyyah Park & Gardens',
    arabicName: 'حديقة الحسينية العامة',
    category: 'park',
    subLabel: 'Shaded Family Garden',
    lat: 21.3672,
    lng: 39.8768,
    address: 'Al-Husayniyyah District, South Makkah',
    cityZone: 'Makkah',
    openingHours: 'Open 24 Hours',
    wheelchair: true,
    isVerifiedHub: true,
    notes: 'Quiet public green park away from central crowds.',
  },

  // --- MEDICAL & PHARMACIES ---
  {
    id: 'mak_med_ajyad',
    name: 'Ajyad Emergency Hospital (Haram Gate)',
    arabicName: 'مستشفى أجياد للطوارئ',
    category: 'medical',
    subLabel: '24/7 Emergency Hospital',
    lat: 21.4193,
    lng: 39.8266,
    address: 'Ajyad Street, steps from King Abdulaziz Gate, Makkah',
    cityZone: 'Makkah',
    openingHours: 'Open 24 Hours',
    phone: '937 / +966 12 574 2222',
    wheelchair: true,
    isVerifiedHub: true,
    notes: 'Closest emergency care for pilgrims right beside Masjid Al-Haram.',
  },
  {
    id: 'mak_med_haram_center',
    name: 'Al-Haram Emergency Medical Center (Gate 88)',
    arabicName: 'مركز طوارئ الحرم الصحي',
    category: 'medical',
    subLabel: 'Haram Medical Clinic',
    lat: 21.4241,
    lng: 39.8251,
    address: 'North Courtyard, Masjid Al-Haram, Makkah',
    cityZone: 'Makkah',
    openingHours: 'Open 24 Hours',
    phone: '937',
    wheelchair: true,
    isVerifiedHub: true,
    notes: 'Rapid triage for heat exhaustion, dehydration, and minor pilgrim injuries.',
  },
  {
    id: 'mak_med_king_faisal',
    name: 'King Faisal Hospital (Makkah)',
    arabicName: 'مستشفى الملك فيصل التخصصي بمكة',
    category: 'medical',
    subLabel: 'Major Public Hospital',
    lat: 21.4417,
    lng: 39.8473,
    address: 'Ash Shisha District, Makkah',
    cityZone: 'Makkah',
    openingHours: 'Open 24 Hours',
    phone: '937',
    wheelchair: true,
    isVerifiedHub: true,
    notes: 'Full inpatient, emergency, and specialist clinic services.',
  },
  {
    id: 'mak_med_nahdi',
    name: 'Nahdi 24h Pharmacy (Abraj Al Bait)',
    arabicName: 'صيدلية النهدي - أبراج البيت',
    category: 'medical',
    subLabel: '24/7 Pharmacy',
    lat: 21.4188,
    lng: 39.8252,
    address: 'Ground Level, Abraj Al Bait Mall, Makkah',
    cityZone: 'Makkah',
    openingHours: 'Open 24 Hours',
    wheelchair: true,
    isVerifiedHub: true,
    notes: 'Electrolytes, unscented Ihram essentials, bandages, prescriptions, and first-aid supplies.',
  },

  // --- TRANSIT & STATIONS ---
  {
    id: 'mak_trans_haramain',
    name: 'Haramain High-Speed Rail Station (Makkah)',
    arabicName: 'محطة قطار الحرمين السريع - مكة',
    category: 'transit',
    subLabel: 'High-Speed Rail Terminal',
    lat: 21.4167,
    lng: 39.7897,
    address: 'Ar Rusayfah District, Makkah',
    cityZone: 'Makkah',
    openingHours: 'Open 24 Hours',
    wheelchair: true,
    isVerifiedHub: true,
    notes: 'Direct 2h 20m train to Madinah & 55m to Jeddah Airport with dedicated Haram shuttles.',
  },
  {
    id: 'mak_trans_jabal_omar',
    name: 'Jabal Omar Haram Bus & Shuttle Terminal',
    arabicName: 'محطة حافلات جبل عمر',
    category: 'transit',
    subLabel: 'Bus & Shuttle Hub',
    lat: 21.4216,
    lng: 39.8195,
    address: 'King Abdulaziz Rd / Jabal Omar Tunnel, Makkah',
    cityZone: 'Makkah',
    openingHours: 'Open 24 Hours',
    wheelchair: true,
    isVerifiedHub: true,
    notes: 'Makkah Buses & Haramain shuttle drop-off steps from western Haram gates.',
  },
  {
    id: 'mak_trans_kudai',
    name: 'Kudai Park & Ride Shuttle Station',
    arabicName: 'محطة كدي للنقل الترددي',
    category: 'transit',
    subLabel: 'Pilgrim Shuttle Station',
    lat: 21.4004,
    lng: 39.8326,
    address: 'Kudai Parking Hub, South Makkah',
    cityZone: 'Makkah',
    openingHours: 'Open 24 Hours',
    wheelchair: true,
    isVerifiedHub: true,
    notes: 'Express buses directly to Ajyad Courtyard beside Masjid Al-Haram.',
  },
  {
    id: 'mak_trans_mina_metro',
    name: 'Mina 1 (Al-Mashaaer Metro Station)',
    arabicName: 'محطة قطار المشاعر - منى 1',
    category: 'transit',
    subLabel: 'Mashaaer Hajj Metro',
    lat: 21.4148,
    lng: 39.8981,
    address: 'Mina Valley, Makkah',
    cityZone: 'Makkah',
    openingHours: 'Hajj Season Operations',
    wheelchair: true,
    isVerifiedHub: true,
    notes: 'Connects Mina, Muzdalifah, and Mount Arafat during Hajj days.',
  },

  // --- BARBERS, GROCERY, ATMS ---
  {
    id: 'mak_barber_marwa',
    name: 'Al-Marwa Certified Barber & Exit Plaza',
    arabicName: 'منطقة الحلاقة - مخرج المروة',
    category: 'barber',
    subLabel: 'Halq / Taqsir Barber Zone',
    lat: 21.4254,
    lng: 39.8278,
    address: 'North-East Exit beside Mount Marwa, Makkah',
    cityZone: 'Makkah',
    openingHours: 'Open 24 Hours',
    isVerifiedHub: true,
    notes: "Licensed sanitary barbers using single-use blades right where Sa'i finishes.",
  },
  {
    id: 'mak_shop_bindawood',
    name: 'BinDawood Supermarket (Abraj Al Bait)',
    arabicName: 'سوبرماركت بن داود - أبراج البيت',
    category: 'shop',
    subLabel: '24/7 Supermarket & Water',
    lat: 21.4184,
    lng: 39.8249,
    address: 'Lower Ground, Abraj Al Bait, Makkah',
    cityZone: 'Makkah',
    openingHours: 'Open 24 Hours',
    wheelchair: true,
    isVerifiedHub: true,
    notes: 'Fresh fruit, bottled water, Ihram belts, sandals, umbrellas, and snacks.',
  },
  {
    id: 'mak_fin_alrajhi',
    name: 'Al Rajhi Bank & Currency Exchange (Haram Courtyard)',
    arabicName: 'مصرف الراجحي وصرافة العملات',
    category: 'finance',
    subLabel: 'ATM & Currency Exchange',
    lat: 21.4194,
    lng: 39.8258,
    address: 'Abraj Al Bait Plaza, Makkah',
    cityZone: 'Makkah',
    openingHours: 'ATMs 24/7',
    wheelchair: true,
    isVerifiedHub: true,
    notes: 'Multi-currency ATMs and SAR exchange near King Abdulaziz Gate.',
  },
];

export const MADINAH_CURATED_LANDMARKS: CuratedLandmarkSeed[] = [
  // Mosques & Sacred Sanctuaries
  {
    id: 'mad_mosque_nabawi',
    name: "Al-Masjid An-Nabawi (The Prophet's Mosque)",
    arabicName: 'المسجد النبوي الشريف',
    category: 'mosque',
    subLabel: 'Prophet Sanctuary',
    lat: 24.4672,
    lng: 39.6111,
    address: 'Central Zone, Madinah',
    cityZone: 'Madinah',
    openingHours: 'Open 24 Hours',
    wheelchair: true,
    isVerifiedHub: true,
    hasJumuah: true,
    hasWomensSection: true,
    notes: 'Second holiest mosque in Islam; houses the Green Dome and Ar-Rawdah Ash-Sharifah.',
  },
  {
    id: 'mad_mosque_quba',
    name: 'Masjid Quba',
    arabicName: 'مسجد قباء',
    category: 'mosque',
    subLabel: 'First Mosque in Islam',
    lat: 24.4394,
    lng: 39.6172,
    address: 'Quba Boulevard, Madinah',
    cityZone: 'Madinah',
    openingHours: 'Open 24 Hours',
    wheelchair: true,
    isVerifiedHub: true,
    hasJumuah: true,
    hasWomensSection: true,
    notes: 'Praying two rak‘ahs here after purifying oneself at home equals the reward of an Umrah.',
  },
  {
    id: 'mad_mosque_qiblatayn',
    name: 'Masjid Al-Qiblatayn',
    arabicName: 'مسجد القبلتين',
    category: 'mosque',
    subLabel: 'Mosque of the Two Qiblahs',
    lat: 24.4842,
    lng: 39.5786,
    address: 'Khalid ibn Al-Walid Rd, Al-Qiblatayn District, Madinah',
    cityZone: 'Madinah',
    openingHours: 'Open 24 Hours',
    wheelchair: true,
    isVerifiedHub: true,
    hasJumuah: true,
    hasWomensSection: true,
    notes: 'Historic mosque where the command to face Makkah (Al-Haram) was revealed in 2 AH.',
  },
  {
    id: 'mad_mosque_ghamamah',
    name: 'Masjid Al-Ghamamah',
    arabicName: 'مسجد الغمامة',
    category: 'mosque',
    subLabel: 'Historic Eid & Rain Prayer Mosque',
    lat: 24.4658,
    lng: 39.6056,
    address: 'Al-Manakhah Square, Southwest of Al-Masjid An-Nabawi',
    cityZone: 'Madinah',
    openingHours: 'Open Daily',
    wheelchair: true,
    isVerifiedHub: true,
    hasWomensSection: true,
    notes: 'Site where the Prophet ﷺ performed Eid prayers and Salat al-Istisqa.',
  },
  {
    id: 'mad_mosque_seven',
    name: 'The Seven Mosques (Masjid Al-Fath / Khandaq)',
    arabicName: 'المساجد السبعة · مسجد الفتح',
    category: 'mosque',
    subLabel: 'Battle of the Trench Site',
    lat: 24.4773,
    lng: 39.5955,
    address: 'Sela Mountain Western Slope, Madinah',
    cityZone: 'Madinah',
    openingHours: 'Open Daily',
    wheelchair: true,
    isVerifiedHub: true,
    hasJumuah: true,
    hasWomensSection: true,
    notes: 'Historic complex marking the 5 AH Battle of the Trench and Masjid Al-Fath.',
  },
  {
    id: 'mad_mosque_uhud',
    name: 'Masjid Sayyid al-Shuhada (Mount Uhud)',
    arabicName: 'مسجد سيد الشهداء · جبل أحد',
    category: 'mosque',
    subLabel: 'Uhud Martyrs Sanctuary',
    lat: 24.5033,
    lng: 39.6119,
    address: 'Sayyid al-Shuhada District, North Madinah',
    cityZone: 'Madinah',
    openingHours: 'Open Daily',
    wheelchair: true,
    isVerifiedHub: true,
    hasJumuah: true,
    hasWomensSection: true,
    notes: 'Adjacent to the resting place of Hamza ibn Abd al-Muttalib (RA) and the Archers Hill.',
  },
  {
    id: 'mad_mosque_ijabah',
    name: 'Masjid Al-Ijabah',
    arabicName: 'مسجد الإجابة',
    category: 'mosque',
    subLabel: 'Mosque of Answered Prayer',
    lat: 24.4706,
    lng: 39.6197,
    address: 'As-Sittin St, North of Al-Baqi, Madinah',
    cityZone: 'Madinah',
    openingHours: 'Open Daily',
    wheelchair: true,
    isVerifiedHub: true,
    hasWomensSection: true,
  },
  {
    id: 'mad_mosque_miqat',
    name: 'Masjid Dhul-Hulayfah (Miqat Abyar Ali)',
    arabicName: 'مسجد ذي الحليفة · ميقات أبيار علي',
    category: 'mosque',
    subLabel: 'Miqat for Madinah Pilgrims',
    lat: 24.4142,
    lng: 39.5430,
    address: 'Abyar Ali District, Southwest Madinah',
    cityZone: 'Madinah',
    openingHours: 'Open 24 Hours',
    wheelchair: true,
    isVerifiedHub: true,
    hasJumuah: true,
    hasWomensSection: true,
    notes: 'Primary Miqat station for pilgrims departing Madinah in Ihram toward Makkah.',
  },

  // Hotels & Stays around Al-Masjid An-Nabawi
  {
    id: 'mad_hotel_pullman',
    name: 'Pullman Zamzam Madinah',
    arabicName: 'بولمان زمزم المدينة',
    category: 'hotel',
    subLabel: '5-Star Haram Hotel',
    lat: 24.4647,
    lng: 39.6122,
    address: 'Amr Bin Al-Ghamoush, Bab Al-Salam Side, Madinah',
    cityZone: 'Madinah',
    openingHours: 'Open 24 Hours',
    wheelchair: true,
    isVerifiedHub: true,
    notes: 'Steps from Bab Al-Salam gate on the southern courtyard of Al-Masjid An-Nabawi.',
  },
  {
    id: 'mad_hotel_oberoi',
    name: 'The Oberoi Madinah',
    arabicName: 'فندق أوبروي المدينة',
    category: 'hotel',
    subLabel: 'Luxury Sanctuary Hotel',
    lat: 24.4708,
    lng: 39.6096,
    address: 'North Central Area, King Faisal Rd, Madinah',
    cityZone: 'Madinah',
    openingHours: 'Open 24 Hours',
    wheelchair: true,
    isVerifiedHub: true,
    notes: 'Direct northern courtyard frontage facing the Women’s Prayer Gate area.',
  },
  {
    id: 'mad_hotel_dar_taqwa',
    name: 'Dar Al Taqwa Hotel Madinah',
    arabicName: 'فندق دار التقوى المدينة',
    category: 'hotel',
    subLabel: '5-Star Courtyard Hotel',
    lat: 24.4705,
    lng: 39.6079,
    address: 'North Central Zone, Off King Fahd Gate, Madinah',
    cityZone: 'Madinah',
    openingHours: 'Open 24 Hours',
    wheelchair: true,
    isVerifiedHub: true,
  },
  {
    id: 'mad_hotel_anwar_movenpick',
    name: 'Anwar Al Madinah Mövenpick',
    arabicName: 'موفنبيك أنوار المدينة',
    category: 'hotel',
    subLabel: 'Central Mall & Haram Hotel',
    lat: 24.4713,
    lng: 39.6059,
    address: 'King Faisal Rd, North Central Area, Madinah',
    cityZone: 'Madinah',
    openingHours: 'Open 24 Hours',
    wheelchair: true,
    isVerifiedHub: true,
  },
  {
    id: 'mad_hotel_hilton',
    name: 'Madinah Hilton Hotel',
    arabicName: 'فندق هيلتون المدينة',
    category: 'hotel',
    subLabel: 'Haram Piazza Hotel',
    lat: 24.4712,
    lng: 39.6088,
    address: 'King Fahd Rd, Opposite Al-Masjid An-Nabawi',
    cityZone: 'Madinah',
    openingHours: 'Open 24 Hours',
    wheelchair: true,
    isVerifiedHub: true,
  },
  {
    id: 'mad_hotel_shaza',
    name: 'Shaza Regency Plaza Al Madinah',
    arabicName: 'فندق شذا ريجنسي بلازا',
    category: 'hotel',
    subLabel: 'Boutique Pilgrim Hotel',
    lat: 24.4694,
    lng: 39.6038,
    address: 'Al-Manakhah North Central Area, Madinah',
    cityZone: 'Madinah',
    openingHours: 'Open 24 Hours',
    wheelchair: true,
    isVerifiedHub: true,
  },

  // Restaurants & Halal Cafés
  {
    id: 'mad_rest_albaik',
    name: 'AlBaik Central Haram Courtyard',
    arabicName: 'البيك · المنطقة المركزية',
    category: 'restaurant',
    subLabel: 'Halal Quick Dining',
    lat: 24.4717,
    lng: 39.6126,
    address: 'North Eastern Courtyard, Al-Masjid An-Nabawi',
    cityZone: 'Madinah',
    openingHours: 'Open 24 Hours',
    cuisine: 'Halal Crispy Chicken, Seafood, Sandwiches',
    wheelchair: true,
    isVerifiedHub: true,
  },
  {
    id: 'mad_rest_taiba_hall',
    name: 'Taiba Commercial Center Halal Food Court',
    arabicName: 'مطاعم مركز طيبة التجاري',
    category: 'restaurant',
    subLabel: 'Multi-Cuisine Halal Dining',
    lat: 24.4706,
    lng: 39.6064,
    address: 'Taiba Residential & Shopping Center, North Haram',
    cityZone: 'Madinah',
    openingHours: '6:00 AM – 2:00 AM',
    cuisine: 'Saudi Kabsa, Levantine Grills, Turkish, South Asian',
    wheelchair: true,
    isVerifiedHub: true,
  },
  {
    id: 'mad_rest_arabesque',
    name: 'Arabesque & Al-Rawdah Tea Courtyard',
    arabicName: 'مطعم أرابيسك وشاي الروضة',
    category: 'restaurant',
    subLabel: 'Traditional Madinah Dining',
    lat: 24.4709,
    lng: 39.6092,
    address: 'King Faisal Rd, North Haram Piazza, Madinah',
    cityZone: 'Madinah',
    openingHours: '7:00 AM – 12:00 AM',
    cuisine: 'Madinah Mandi, Mint Tea, Ajwa Date Desserts',
    wheelchair: true,
    isVerifiedHub: true,
  },
  {
    id: 'mad_rest_quba_cafe',
    name: 'Quba Walkway Dates, Coffee & Bakery',
    arabicName: 'مقاهي ومخابز جادة قباء',
    category: 'restaurant',
    subLabel: 'Arabic Coffee & Pastry Courtyard',
    lat: 24.4518,
    lng: 39.6147,
    address: 'Quba Pedestrian Boulevard, Madinah',
    cityZone: 'Madinah',
    openingHours: '6:00 AM – 2:00 AM',
    cuisine: 'Qahwa, Fresh Tamees, Kunafa & Ajwa Pastries',
    wheelchair: true,
    isVerifiedHub: true,
  },

  // Parks & Rest Areas
  {
    id: 'mad_park_king_fahd',
    name: 'King Fahd Central Park (Madinah)',
    arabicName: 'حديقة الملك فهد المركزية',
    category: 'park',
    subLabel: 'Major Public Park & Walkways',
    lat: 24.4267,
    lng: 39.5914,
    address: 'Quba / Al-Aqiq Corridor, Madinah',
    cityZone: 'Madinah',
    openingHours: 'Open 24 Hours',
    wheelchair: true,
    isVerifiedHub: true,
    notes: 'Expansive green park with family shaded seating, jogging loops, and picnic lawns.',
  },
  {
    id: 'mad_park_quba_blvd',
    name: 'Quba Walking Boulevard & Gardens',
    arabicName: 'جادة قباء',
    category: 'park',
    subLabel: 'Pedestrian Parkway & Gardens',
    lat: 24.453,
    lng: 39.6143,
    address: 'Between Masjid An-Nabawi & Masjid Quba, Madinah',
    cityZone: 'Madinah',
    openingHours: 'Open 24 Hours',
    wheelchair: true,
    isVerifiedHub: true,
    notes: 'Scenic 3 km palm-lined pedestrian walkway connecting Al-Masjid An-Nabawi to Masjid Quba.',
  },
  {
    id: 'mad_park_uhud_plaza',
    name: 'Uhud Heritage Plaza & Shaded Promenade',
    arabicName: 'ساحة جبل أحد وممشى الشهداء',
    category: 'park',
    subLabel: 'Historic Mountain Park & Plaza',
    lat: 24.5021,
    lng: 39.6114,
    address: 'Sayyid al-Shuhada Promenade, Madinah',
    cityZone: 'Madinah',
    openingHours: 'Open 24 Hours',
    wheelchair: true,
    isVerifiedHub: true,
  },

  // Medical & Pharmacies
  {
    id: 'mad_med_king_fahad',
    name: 'King Fahad General Hospital (Madinah)',
    arabicName: 'مستشفى الملك فهد العام',
    category: 'medical',
    subLabel: 'Major Public Hospital',
    lat: 24.4705,
    lng: 39.6606,
    address: 'Al Jamiat District, Madinah',
    cityZone: 'Madinah',
    openingHours: 'Open 24 Hours',
    phone: '937',
    wheelchair: true,
    isVerifiedHub: true,
  },
  {
    id: 'mad_med_bab_salam_clinic',
    name: 'Bab Al-Salam Pilgrim Urgent Care Clinic',
    arabicName: 'مركز الرعاية العاجلة - باب السلام',
    category: 'medical',
    subLabel: 'Haram Urgent Medical Clinic',
    lat: 24.4648,
    lng: 39.6095,
    address: 'Bab Al-Salam Courtyard, Al-Masjid An-Nabawi',
    cityZone: 'Madinah',
    openingHours: 'Open 24 Hours',
    phone: '937',
    wheelchair: true,
    isVerifiedHub: true,
    notes: 'Immediate medical stabilization, hydration, and wheelchair aid for pilgrims.',
  },
  {
    id: 'mad_med_al_salam_hosp',
    name: 'Al-Salam Medical Center (Near Haram)',
    arabicName: 'مستشفى السلام التخصصي',
    category: 'medical',
    subLabel: 'Emergency & Pilgrim Hospital',
    lat: 24.4628,
    lng: 39.6164,
    address: 'Southeast Haram Ring Road, Madinah',
    cityZone: 'Madinah',
    openingHours: 'Open 24 Hours',
    phone: '+966 14 820 0000',
    wheelchair: true,
    isVerifiedHub: true,
  },
  {
    id: 'mad_med_nahdi',
    name: 'Al-Nahdi 24h Pharmacy (North Haram)',
    arabicName: 'صيدلية النهدي · المنطقة المركزية',
    category: 'medical',
    subLabel: '24/7 Pharmacy',
    lat: 24.4711,
    lng: 39.6071,
    address: 'Taiba Commercial Arcade, North Haram, Madinah',
    cityZone: 'Madinah',
    openingHours: 'Open 24 Hours',
    wheelchair: true,
    isVerifiedHub: true,
  },

  // Transit Hubs
  {
    id: 'mad_trans_haramain',
    name: 'Haramain High-Speed Rail Station (Madinah)',
    arabicName: 'محطة قطار الحرمين - المدينة',
    category: 'transit',
    subLabel: 'High-Speed Train Terminal',
    lat: 24.4775,
    lng: 39.7131,
    address: 'King Abdulaziz Rd, East Madinah',
    cityZone: 'Madinah',
    openingHours: 'Open 24 Hours',
    wheelchair: true,
    isVerifiedHub: true,
    notes: 'High-speed rail to Makkah and Jeddah Airport; metered taxis and shuttle buses outside.',
  },
  {
    id: 'mad_trans_haram_shuttle',
    name: 'Al-Masjid An-Nabawi Shuttle & Taxi Bay',
    arabicName: 'محطة حافلات الحرم النبوي',
    category: 'transit',
    subLabel: 'Haram Shuttle & Golf Cart Hub',
    lat: 24.4686,
    lng: 39.6042,
    address: 'Al-Manakhah Western Ring, Madinah',
    cityZone: 'Madinah',
    openingHours: 'Open 24 Hours',
    wheelchair: true,
    isVerifiedHub: true,
    notes: 'Direct Madinah City Sightseeing & Quba shuttle buses plus licensed taxis.',
  },
  {
    id: 'mad_trans_saptco',
    name: 'SAPTCO Central Bus Station Madinah',
    arabicName: 'محطة سابتكو المركزية المدينة',
    category: 'transit',
    subLabel: 'Intercity Coach Terminal',
    lat: 24.4631,
    lng: 39.6012,
    address: 'King Faisal Ring Rd, Southwest of Haram, Madinah',
    cityZone: 'Madinah',
    openingHours: 'Open 24 Hours',
    wheelchair: true,
    isVerifiedHub: true,
  },
  {
    id: 'mad_trans_airport',
    name: 'Prince Mohammad bin Abdulaziz Intl Airport (MED)',
    arabicName: 'مطار الأمير محمد بن عبدالعزيز الدولي',
    category: 'transit',
    subLabel: 'International Pilgrim Airport',
    lat: 24.5534,
    lng: 39.7051,
    address: 'Airport Rd, Northeast Madinah',
    cityZone: 'Madinah',
    openingHours: 'Open 24 Hours',
    wheelchair: true,
    isVerifiedHub: true,
  },
];

export type WorldRegionId = 'all' | 'middle_east' | 'africa' | 'asia' | 'europe' | 'americas' | 'oceania';

export const WORLD_REGION_META: Record<WorldRegionId, { label: string; emoji: string }> = {
  all: { label: 'All Regions', emoji: '🌍' },
  middle_east: { label: 'Middle East', emoji: '🕌' },
  africa: { label: 'Africa', emoji: '🌍' },
  asia: { label: 'Asia', emoji: '🌏' },
  europe: { label: 'Europe', emoji: '🏛️' },
  americas: { label: 'Americas', emoji: '🌎' },
  oceania: { label: 'Oceania', emoji: '🌊' },
};

export interface CountryHubPreset {
  code: string;
  country: string;
  capitalCity: string;
  region: Exclude<WorldRegionId, 'all'>;
  flag: string;
  center: { lat: number; lng: number };
  landmarks: CuratedLandmarkSeed[];
}

export const WORLD_COUNTRY_LANDMARKS: CountryHubPreset[] = [
  {
    code: 'SA',
    country: 'Saudi Arabia',
    capitalCity: 'Makkah & Riyadh',
    region: 'middle_east',
    flag: '🇸🇦',
    center: MAKKAH_CENTER,
    landmarks: MAKKAH_CURATED_LANDMARKS.filter((i) => (CORE_LANDMARK_CATEGORIES as string[]).includes(i.category)),
  },
  {
    code: 'AE',
    country: 'United Arab Emirates',
    capitalCity: 'Dubai & Abu Dhabi',
    region: 'middle_east',
    flag: '🇦🇪',
    center: { lat: 24.4128, lng: 54.4750 },
    landmarks: [
      { id: 'ae_mosque_zayed', name: 'Sheikh Zayed Grand Mosque', category: 'mosque', subLabel: 'Grand Mosque', lat: 24.4128, lng: 54.4750, address: 'Al Rawdah, Abu Dhabi, UAE', cityZone: 'Global', hasJumuah: true, hasWomensSection: true, wheelchair: true, isVerifiedHub: true },
      { id: 'ae_mosque_jumeirah', name: 'Jumeirah Mosque', category: 'mosque', subLabel: 'Landmark Mosque', lat: 25.2341, lng: 55.2652, address: 'Jumeirah 1, Dubai, UAE', cityZone: 'Global', hasJumuah: true, hasWomensSection: true, wheelchair: true, isVerifiedHub: true },
      { id: 'ae_hotel_atlantis', name: 'Emirates Palace & Address Downtown Hotels', category: 'hotel', subLabel: 'City Hotel Hub', lat: 25.1972, lng: 55.2744, address: 'Downtown Dubai, UAE', cityZone: 'Global', wheelchair: true, isVerifiedHub: true },
      { id: 'ae_rest_arabian', name: 'Arabian Tea House & Al Fanar Halal Dining', category: 'restaurant', subLabel: 'Emirati Halal Dining', lat: 25.2632, lng: 55.2998, address: 'Al Fahidi Historical District, Dubai', cityZone: 'Global', cuisine: 'Emirati, Arabic Halal', isVerifiedHub: true },
      { id: 'ae_park_safa', name: 'Safa Park & Creek Park', category: 'park', subLabel: 'Public Park', lat: 25.1846, lng: 55.2456, address: 'Al Wasl Rd, Dubai, UAE', cityZone: 'Global', wheelchair: true, isVerifiedHub: true },
      { id: 'ae_med_cleveland', name: 'Cleveland Clinic Abu Dhabi & Rashid Hospital', category: 'medical', subLabel: 'Major Hospital', lat: 24.4995, lng: 54.3881, address: 'Al Maryah Island, Abu Dhabi', cityZone: 'Global', wheelchair: true, isVerifiedHub: true },
      { id: 'ae_trans_dubai_metro', name: 'Dubai Mall / Burj Khalifa Metro Station', category: 'transit', subLabel: 'Metro & Rail Hub', lat: 25.2014, lng: 55.2694, address: 'Sheikh Zayed Rd, Dubai', cityZone: 'Global', wheelchair: true, isVerifiedHub: true },
    ],
  },
  {
    code: 'TR',
    country: 'Turkey',
    capitalCity: 'Istanbul & Ankara',
    region: 'middle_east',
    flag: '🇹🇷',
    center: { lat: 41.0054, lng: 28.9768 },
    landmarks: [
      { id: 'tr_mosque_sultanahmet', name: 'Sultan Ahmed Mosque (Blue Mosque)', category: 'mosque', subLabel: 'Imperial Sanctuary', lat: 41.0054, lng: 28.9768, address: 'Sultanahmet, Fatih, Istanbul', cityZone: 'Global', hasJumuah: true, hasWomensSection: true, wheelchair: true, isVerifiedHub: true },
      { id: 'tr_mosque_suleymaniye', name: 'Süleymaniye Mosque', category: 'mosque', subLabel: 'Ottoman Grand Mosque', lat: 41.0161, lng: 28.9640, address: 'Süleymaniye, Fatih, Istanbul', cityZone: 'Global', hasJumuah: true, hasWomensSection: true, isVerifiedHub: true },
      { id: 'tr_hotel_sirkeci', name: 'Sirkeci & Sultanahmet Heritage Hotels', category: 'hotel', subLabel: 'Old City Stays', lat: 41.0138, lng: 28.9756, address: 'Hoca Paşa, Fatih, Istanbul', cityZone: 'Global', isVerifiedHub: true },
      { id: 'tr_rest_fatih', name: 'Fatih Halal Kebab & Ottoman Kitchen', category: 'restaurant', subLabel: 'Turkish Halal Dining', lat: 41.0195, lng: 28.9498, address: 'Kadınlar Pazarı, Fatih, Istanbul', cityZone: 'Global', cuisine: 'Turkish, Anatolian Halal', isVerifiedHub: true },
      { id: 'tr_park_gulhane', name: 'Gülhane Park', category: 'park', subLabel: 'Historic Public Park', lat: 41.0134, lng: 28.9813, address: 'Cankurtaran, Fatih, Istanbul', cityZone: 'Global', wheelchair: true, isVerifiedHub: true },
      { id: 'tr_med_cerrahpasa', name: 'Istanbul University Cerrahpaşa Hospital', category: 'medical', subLabel: 'Hospital', lat: 41.0052, lng: 28.9396, address: 'Fatih, Istanbul', cityZone: 'Global', wheelchair: true, isVerifiedHub: true },
      { id: 'tr_trans_marmaray', name: 'Sirkeci Marmaray & T1 Tram Hub', category: 'transit', subLabel: 'Rail & Tram Station', lat: 41.0152, lng: 28.9765, address: 'Eminönü, Istanbul', cityZone: 'Global', wheelchair: true, isVerifiedHub: true },
    ],
  },
  {
    code: 'EG',
    country: 'Egypt',
    capitalCity: 'Cairo',
    region: 'africa',
    flag: '🇪🇬',
    center: { lat: 30.0457, lng: 31.2627 },
    landmarks: [
      { id: 'eg_mosque_azhar', name: 'Al-Azhar Mosque & University', category: 'mosque', subLabel: 'Historic Islamic Sanctuary', lat: 30.0457, lng: 31.2627, address: 'El-Darb El-Ahmar, Islamic Cairo', cityZone: 'Global', hasJumuah: true, hasWomensSection: true, isVerifiedHub: true },
      { id: 'eg_mosque_hussein', name: 'Al-Hussein Mosque & Khan El-Khalili', category: 'mosque', subLabel: 'Central Cairo Mosque', lat: 30.0478, lng: 31.2630, address: 'El-Gamaliya, Cairo', cityZone: 'Global', hasJumuah: true, isVerifiedHub: true },
      { id: 'eg_hotel_nile', name: 'Nile Corniche & Zamalek Hotels', category: 'hotel', subLabel: 'Central Hotels', lat: 30.0462, lng: 31.2243, address: 'Corniche El Nil, Downtown Cairo', cityZone: 'Global', isVerifiedHub: true },
      { id: 'eg_rest_naguib', name: 'Naguib Mahfouz Cafe & Khan El-Khalili Dining', category: 'restaurant', subLabel: 'Egyptian Halal Dining', lat: 30.0476, lng: 31.2622, address: 'Khan El-Khalili, Cairo', cityZone: 'Global', cuisine: 'Egyptian, Middle Eastern Halal', isVerifiedHub: true },
      { id: 'eg_park_azhar', name: 'Al-Azhar Park', category: 'park', subLabel: 'Panoramic Green Park', lat: 30.0407, lng: 31.2651, address: 'Salah Salem St, Cairo', cityZone: 'Global', wheelchair: true, isVerifiedHub: true },
      { id: 'eg_med_qasr', name: 'Qasr Al-Ainy Hospital & Al-Hussein Medical', category: 'medical', subLabel: 'Medical Center', lat: 30.0315, lng: 31.2279, address: 'El Manial, Cairo', cityZone: 'Global', isVerifiedHub: true },
      { id: 'eg_trans_ramses', name: 'Ramses Railway & Sadat Metro Hub', category: 'transit', subLabel: 'Rail & Metro Hub', lat: 30.0631, lng: 31.2468, address: 'Ramses Square, Cairo', cityZone: 'Global', isVerifiedHub: true },
    ],
  },
  {
    code: 'UG',
    country: 'Uganda',
    capitalCity: 'Kampala',
    region: 'africa',
    flag: '🇺🇬',
    center: { lat: 0.3156, lng: 32.5678 },
    landmarks: [
      { id: 'ug_mosque_gaddafi', name: 'Uganda National Mosque (Old Kampala)', category: 'mosque', subLabel: 'National Sanctuary', lat: 0.3156, lng: 32.5678, address: 'Old Kampala Hill, Kampala, Uganda', cityZone: 'Global', hasJumuah: true, hasWomensSection: true, wheelchair: true, isVerifiedHub: true },
      { id: 'ug_mosque_kibuli', name: 'Kibuli Mosque', category: 'mosque', subLabel: 'Historic Hill Mosque', lat: 0.3097, lng: 32.5964, address: 'Kibuli Hill, Kampala, Uganda', cityZone: 'Global', hasJumuah: true, hasWomensSection: true, isVerifiedHub: true },
      { id: 'ug_hotel_serena', name: 'Kampala Serena Hotel & Pearl of Africa', category: 'hotel', subLabel: 'Central Hotels', lat: 0.3191, lng: 32.5867, address: 'Kintu Rd, Nakasero, Kampala', cityZone: 'Global', wheelchair: true, isVerifiedHub: true },
      { id: 'ug_rest_halal', name: 'Nakasero Halal Grill & East African Kitchen', category: 'restaurant', subLabel: 'Halal Dining', lat: 0.3177, lng: 32.5812, address: 'Kampala Rd & Nakasero, Kampala', cityZone: 'Global', cuisine: 'Ugandan, Somali, Arabic Halal', isVerifiedHub: true },
      { id: 'ug_park_centenary', name: 'Centenary Park & Independence Grounds', category: 'park', subLabel: 'City Park', lat: 0.3152, lng: 32.5944, address: 'Jinja Rd, Kampala, Uganda', cityZone: 'Global', isVerifiedHub: true },
      { id: 'ug_med_mulago', name: 'Mulago National Referral & Nakasero Hospital', category: 'medical', subLabel: 'Referral Hospital', lat: 0.3382, lng: 32.5763, address: 'Mulago Hill, Kampala', cityZone: 'Global', wheelchair: true, isVerifiedHub: true },
      { id: 'ug_trans_kampala', name: 'Kampala Central Station & Pioneer Transit', category: 'transit', subLabel: 'Central Transit Hub', lat: 0.3127, lng: 32.5819, address: 'Nasser Rd / Old Taxi Park, Kampala', cityZone: 'Global', isVerifiedHub: true },
    ],
  },
  {
    code: 'KE',
    country: 'Kenya',
    capitalCity: 'Nairobi',
    region: 'africa',
    flag: '🇰🇪',
    center: { lat: -1.2836, lng: 36.8206 },
    landmarks: [
      { id: 'ke_mosque_jamia', name: 'Jamia Mosque Nairobi', category: 'mosque', subLabel: 'Central Mosque', lat: -1.2836, lng: 36.8206, address: 'Banda St, CBD, Nairobi', cityZone: 'Global', hasJumuah: true, hasWomensSection: true, isVerifiedHub: true },
      { id: 'ke_hotel_sarova', name: 'Sarova Stanley & CBD Hotels', category: 'hotel', subLabel: 'Downtown Hotel', lat: -1.2856, lng: 36.8221, address: 'Kimathi St, Nairobi', cityZone: 'Global', isVerifiedHub: true },
      { id: 'ke_rest_eastleigh', name: 'Swahili Plate & Halal Cuisine Nairobi', category: 'restaurant', subLabel: 'Halal Dining', lat: -1.2825, lng: 36.8195, address: 'Muindi Mbingu St, Nairobi', cityZone: 'Global', cuisine: 'Swahili, Kenyan Halal', isVerifiedHub: true },
      { id: 'ke_park_uhuru', name: 'Uhuru Park & Jeevanjee Gardens', category: 'park', subLabel: 'Central Public Park', lat: -1.2901, lng: 36.8165, address: 'Kenyatta Ave, Nairobi', cityZone: 'Global', isVerifiedHub: true },
      { id: 'ke_med_knh', name: 'Kenyatta National & Aga Khan University Hospital', category: 'medical', subLabel: 'Major Hospital', lat: -1.3013, lng: 36.8070, address: 'Hospital Rd, Nairobi', cityZone: 'Global', isVerifiedHub: true },
      { id: 'ke_trans_nairobi', name: 'Nairobi Central Railway Station', category: 'transit', subLabel: 'Rail & Bus Terminal', lat: -1.2908, lng: 36.8278, address: 'Moi Ave, Nairobi', cityZone: 'Global', isVerifiedHub: true },
    ],
  },
  {
    code: 'MA',
    country: 'Morocco',
    capitalCity: 'Casablanca & Rabat',
    region: 'africa',
    flag: '🇲🇦',
    center: { lat: 33.6085, lng: -7.6327 },
    landmarks: [
      { id: 'ma_mosque_hassan', name: 'Hassan II Mosque', category: 'mosque', subLabel: 'Grand Mosque', lat: 33.6085, lng: -7.6327, address: 'Blvd de la Corniche, Casablanca', cityZone: 'Global', hasJumuah: true, hasWomensSection: true, wheelchair: true, isVerifiedHub: true },
      { id: 'ma_hotel_casa', name: 'Casablanca Corniche & Medina Hotels', category: 'hotel', subLabel: 'City Hotels', lat: 33.5978, lng: -7.6192, address: 'Sidi Belyout, Casablanca', cityZone: 'Global', isVerifiedHub: true },
      { id: 'ma_rest_sqala', name: 'La Sqala & Moroccan Halal Kitchen', category: 'restaurant', subLabel: 'Moroccan Halal Dining', lat: 33.6025, lng: -7.6194, address: 'Blvd des Almohades, Casablanca', cityZone: 'Global', cuisine: 'Moroccan Tagine & Couscous', isVerifiedHub: true },
      { id: 'ma_park_arab', name: 'Arab League Park (Parc de la Ligue Arabe)', category: 'park', subLabel: 'Central Park', lat: 33.5887, lng: -7.6242, address: 'Rue d’Alger, Casablanca', cityZone: 'Global', isVerifiedHub: true },
      { id: 'ma_med_ibnrochd', name: 'CHU Ibn Rochd Hospital Casablanca', category: 'medical', subLabel: 'University Hospital', lat: 33.5813, lng: -7.6202, address: 'Quartier des Hôpitaux, Casablanca', cityZone: 'Global', isVerifiedHub: true },
      { id: 'ma_trans_casa_port', name: 'Casa-Port Railway & Tramway Station', category: 'transit', subLabel: 'Al Boraq Rail Hub', lat: 33.6001, lng: -7.6130, address: 'Blvd des Almohades, Casablanca', cityZone: 'Global', isVerifiedHub: true },
    ],
  },
  {
    code: 'NG',
    country: 'Nigeria',
    capitalCity: 'Abuja & Lagos',
    region: 'africa',
    flag: '🇳🇬',
    center: { lat: 9.0604, lng: 7.4898 },
    landmarks: [
      { id: 'ng_mosque_abuja', name: 'Abuja National Mosque', category: 'mosque', subLabel: 'National Mosque', lat: 9.0604, lng: 7.4898, address: 'Independence Ave, Central Business District, Abuja', cityZone: 'Global', hasJumuah: true, hasWomensSection: true, wheelchair: true, isVerifiedHub: true },
      { id: 'ng_hotel_hilton', name: 'Transcorp Hilton Abuja', category: 'hotel', subLabel: 'Central Hotel', lat: 9.0764, lng: 7.4958, address: '1 Aguiyi Ironsi St, Maitama, Abuja', cityZone: 'Global', isVerifiedHub: true },
      { id: 'ng_rest_abuja', name: 'Wuse II & Maitama Halal Grill', category: 'restaurant', subLabel: 'Nigerian Halal Dining', lat: 9.0721, lng: 7.4793, address: 'Adetokunbo Ademola Cres, Wuse II, Abuja', cityZone: 'Global', cuisine: 'West African Suya & Jollof', isVerifiedHub: true },
      { id: 'ng_park_millennium', name: 'Millennium Park Abuja', category: 'park', subLabel: 'National Park', lat: 9.0715, lng: 7.5032, address: 'Udi Hills, Maitama, Abuja', cityZone: 'Global', isVerifiedHub: true },
      { id: 'ng_med_national', name: 'National Hospital Abuja', category: 'medical', subLabel: 'Tertiary Hospital', lat: 9.0389, lng: 7.4628, address: 'Central District, Abuja', cityZone: 'Global', isVerifiedHub: true },
      { id: 'ng_trans_abuja', name: 'Abuja Metro Central Station', category: 'transit', subLabel: 'Light Rail Terminal', lat: 9.0484, lng: 7.4956, address: 'Central Business District, Abuja', cityZone: 'Global', isVerifiedHub: true },
    ],
  },
  {
    code: 'ID',
    country: 'Indonesia',
    capitalCity: 'Jakarta',
    region: 'asia',
    flag: '🇮🇩',
    center: { lat: -6.1702, lng: 106.8314 },
    landmarks: [
      { id: 'id_mosque_istiqlal', name: 'Istiqlal Mosque (Grand Mosque of Southeast Asia)', category: 'mosque', subLabel: 'Grand Mosque', lat: -6.1702, lng: 106.8314, address: 'Jl. Taman Wijaya Kusuma, Central Jakarta', cityZone: 'Global', hasJumuah: true, hasWomensSection: true, wheelchair: true, isVerifiedHub: true },
      { id: 'id_hotel_kempinski', name: 'Hotel Indonesia Kempinski & Menteng Stays', category: 'hotel', subLabel: 'Central Hotel', lat: -6.1951, lng: 106.8227, address: 'Jl. M.H. Thamrin, Jakarta', cityZone: 'Global', isVerifiedHub: true },
      { id: 'id_rest_padang', name: 'Nasi Padang & Sabang Halal Culinary Street', category: 'restaurant', subLabel: 'Indonesian Halal Street', lat: -6.1852, lng: 106.8256, address: 'Jl. H. Agus Salim (Sabang), Central Jakarta', cityZone: 'Global', cuisine: 'Padang, Satay, Halal Indonesian', isVerifiedHub: true },
      { id: 'id_park_monas', name: 'Merdeka Square & Monas Park', category: 'park', subLabel: 'National Monument Park', lat: -6.1754, lng: 106.8272, address: 'Gambir, Central Jakarta', cityZone: 'Global', wheelchair: true, isVerifiedHub: true },
      { id: 'id_med_rscm', name: 'Dr. Cipto Mangunkusumo Hospital (RSCM)', category: 'medical', subLabel: 'Central Referral Hospital', lat: -6.1972, lng: 106.8469, address: 'Jl. Diponegoro, Central Jakarta', cityZone: 'Global', isVerifiedHub: true },
      { id: 'id_trans_gambir', name: 'Gambir Railway & TransJakarta Hub', category: 'transit', subLabel: 'Central Rail Terminal', lat: -6.1767, lng: 106.8306, address: 'Gambir, Central Jakarta', cityZone: 'Global', wheelchair: true, isVerifiedHub: true },
    ],
  },
  {
    code: 'MY',
    country: 'Malaysia',
    capitalCity: 'Kuala Lumpur',
    region: 'asia',
    flag: '🇲🇾',
    center: { lat: 3.1419, lng: 101.6917 },
    landmarks: [
      { id: 'my_mosque_negara', name: 'Masjid Negara (National Mosque of Malaysia)', category: 'mosque', subLabel: 'National Mosque', lat: 3.1419, lng: 101.6917, address: 'Jalan Perdana, Kuala Lumpur', cityZone: 'Global', hasJumuah: true, hasWomensSection: true, wheelchair: true, isVerifiedHub: true },
      { id: 'my_mosque_jamek', name: 'Masjid Jamek Sultan Abdul Samad', category: 'mosque', subLabel: 'Heritage River Mosque', lat: 3.1490, lng: 101.6956, address: 'Jalan Tun Perak, Kuala Lumpur', cityZone: 'Global', hasJumuah: true, isVerifiedHub: true },
      { id: 'my_hotel_klcc', name: 'Mandarin Oriental & Traders KLCC', category: 'hotel', subLabel: 'Petronas Park Hotel', lat: 3.1558, lng: 101.7117, address: 'KLCC, Kuala Lumpur', cityZone: 'Global', isVerifiedHub: true },
      { id: 'my_rest_kampung_baru', name: 'Kampung Baru Halal Food Heritage District', category: 'restaurant', subLabel: 'Malaysian Halal Dining', lat: 3.1627, lng: 101.7037, address: 'Kampung Baru, Kuala Lumpur', cityZone: 'Global', cuisine: 'Nasi Lemak, Malay, Mamak Halal', isVerifiedHub: true },
      { id: 'my_park_perdana', name: 'Perdana Botanical Gardens & KLCC Park', category: 'park', subLabel: 'Botanical Park', lat: 3.1431, lng: 101.6845, address: 'Jalan Kebun Bunga, Kuala Lumpur', cityZone: 'Global', wheelchair: true, isVerifiedHub: true },
      { id: 'my_med_hkl', name: 'Hospital Kuala Lumpur & Prince Court', category: 'medical', subLabel: 'General Hospital', lat: 3.1715, lng: 101.7016, address: 'Jalan Pahang, Kuala Lumpur', cityZone: 'Global', isVerifiedHub: true },
      { id: 'my_trans_klsentral', name: 'KL Sentral Station', category: 'transit', subLabel: 'Express Rail & MRT Hub', lat: 3.1341, lng: 101.6861, address: 'Brickfields, Kuala Lumpur', cityZone: 'Global', wheelchair: true, isVerifiedHub: true },
    ],
  },
  {
    code: 'PK',
    country: 'Pakistan',
    capitalCity: 'Islamabad & Lahore',
    region: 'asia',
    flag: '🇵🇰',
    center: { lat: 33.7297, lng: 73.0372 },
    landmarks: [
      { id: 'pk_mosque_faisal', name: 'Faisal Mosque (Shah Faisal Masjid)', category: 'mosque', subLabel: 'National Grand Mosque', lat: 33.7297, lng: 73.0372, address: 'Sector E-7, Margalla Hills, Islamabad', cityZone: 'Global', hasJumuah: true, hasWomensSection: true, wheelchair: true, isVerifiedHub: true },
      { id: 'pk_mosque_badshahi', name: 'Badshahi Mosque (Lahore)', category: 'mosque', subLabel: 'Historic Grand Mosque', lat: 31.5880, lng: 74.3106, address: 'Walled City, Lahore', cityZone: 'Global', hasJumuah: true, isVerifiedHub: true },
      { id: 'pk_hotel_serena', name: 'Islamabad Serena Hotel', category: 'hotel', subLabel: 'Capital Hotel', lat: 33.7155, lng: 73.1038, address: 'Khayaban-e-Suhrawardy, Islamabad', cityZone: 'Global', isVerifiedHub: true },
      { id: 'pk_rest_monal', name: 'F-7 & Melody Food Halal Restaurants', category: 'restaurant', subLabel: 'Pakistani Halal Dining', lat: 33.7209, lng: 73.0568, address: 'Jinnah Super / F-7 Markaz, Islamabad', cityZone: 'Global', cuisine: 'Pakistani Karahi, Biryani, BBQ', isVerifiedHub: true },
      { id: 'pk_park_fatima', name: 'Fatima Jinnah Park (F-9 Park)', category: 'park', subLabel: 'Expansive Urban Park', lat: 33.7016, lng: 73.0219, address: 'Sector F-9, Islamabad', cityZone: 'Global', wheelchair: true, isVerifiedHub: true },
      { id: 'pk_med_pims', name: 'PIMS Hospital & Shifa International', category: 'medical', subLabel: 'Medical Institute', lat: 33.7026, lng: 73.0528, address: 'Sector G-8/3, Islamabad', cityZone: 'Global', isVerifiedHub: true },
      { id: 'pk_trans_metro', name: 'Pakistan Secretariat & Centaurus Metrobus Hub', category: 'transit', subLabel: 'Metro Transit Station', lat: 33.7082, lng: 73.0504, address: 'Jinnah Ave, Islamabad', cityZone: 'Global', isVerifiedHub: true },
    ],
  },
  {
    code: 'IN',
    country: 'India',
    capitalCity: 'New Delhi & Hyderabad',
    region: 'asia',
    flag: '🇮🇳',
    center: { lat: 28.6507, lng: 77.2334 },
    landmarks: [
      { id: 'in_mosque_jama', name: 'Jama Masjid Delhi', category: 'mosque', subLabel: 'Historic Grand Mosque', lat: 28.6507, lng: 77.2334, address: 'Meena Bazaar, Old Delhi', cityZone: 'Global', hasJumuah: true, hasWomensSection: true, isVerifiedHub: true },
      { id: 'in_hotel_cp', name: 'Connaught Place Heritage Hotels', category: 'hotel', subLabel: 'Central Hotels', lat: 28.6315, lng: 77.2167, address: 'Connaught Place, New Delhi', cityZone: 'Global', isVerifiedHub: true },
      { id: 'in_rest_karims', name: "Karim's & Al-Jawahar Old Delhi Halal Dining", category: 'restaurant', subLabel: 'Mughlai Halal Kitchen', lat: 28.6494, lng: 77.2337, address: 'Gali Kababian, near Jama Masjid Gate 1, Delhi', cityZone: 'Global', cuisine: 'Mughlai, Biryani, Kebab Halal', isVerifiedHub: true },
      { id: 'in_park_lodhi', name: 'Lodhi Gardens', category: 'park', subLabel: 'Historic Green Gardens', lat: 28.5931, lng: 77.2197, address: 'Lodhi Rd, New Delhi', cityZone: 'Global', wheelchair: true, isVerifiedHub: true },
      { id: 'in_med_aiims', name: 'AIIMS & Lok Nayak Hospital', category: 'medical', subLabel: 'Major Public Hospital', lat: 28.6377, lng: 77.2389, address: 'Jawaharlal Nehru Marg, New Delhi', cityZone: 'Global', isVerifiedHub: true },
      { id: 'in_trans_jama_metro', name: 'Jama Masjid & New Delhi Metro Station', category: 'transit', subLabel: 'Metro Rail Hub', lat: 28.6503, lng: 77.2367, address: 'Violet Line, Old Delhi', cityZone: 'Global', wheelchair: true, isVerifiedHub: true },
    ],
  },
  {
    code: 'BD',
    country: 'Bangladesh',
    capitalCity: 'Dhaka',
    region: 'asia',
    flag: '🇧🇩',
    center: { lat: 23.7294, lng: 90.4126 },
    landmarks: [
      { id: 'bd_mosque_baitul', name: 'Baitul Mukarram National Mosque', category: 'mosque', subLabel: 'National Mosque', lat: 23.7294, lng: 90.4126, address: 'Purana Paltan, Dhaka', cityZone: 'Global', hasJumuah: true, hasWomensSection: true, isVerifiedHub: true },
      { id: 'bd_hotel_intercon', name: 'InterContinental Dhaka', category: 'hotel', subLabel: 'Central Hotel', lat: 23.7412, lng: 90.3958, address: '1 Minto Rd, Dhaka', cityZone: 'Global', isVerifiedHub: true },
      { id: 'bd_rest_star', name: 'Star Kabab & Old Dhaka Haji Biryani', category: 'restaurant', subLabel: 'Bengali Halal Dining', lat: 23.7204, lng: 90.4021, address: 'Nazira Bazar / Dhanmondi, Dhaka', cityZone: 'Global', cuisine: 'Bangladeshi Halal Biryani & Kabab', isVerifiedHub: true },
      { id: 'bd_park_ramna', name: 'Ramna Park', category: 'park', subLabel: 'Botanical City Park', lat: 23.7376, lng: 90.4004, address: 'Ramna, Dhaka', cityZone: 'Global', isVerifiedHub: true },
      { id: 'bd_med_dmch', name: 'Dhaka Medical College Hospital', category: 'medical', subLabel: 'Major Hospital', lat: 23.7259, lng: 90.3976, address: 'Secretariat Rd, Dhaka', cityZone: 'Global', isVerifiedHub: true },
      { id: 'bd_trans_kamalapur', name: 'Kamalapur Railway & Motijheel Metro', category: 'transit', subLabel: 'Rail & MRT Hub', lat: 23.7316, lng: 90.4263, address: 'Kamalapur, Dhaka', cityZone: 'Global', isVerifiedHub: true },
    ],
  },
  {
    code: 'GB',
    country: 'United Kingdom',
    capitalCity: 'London',
    region: 'europe',
    flag: '🇬🇧',
    center: { lat: 51.5283, lng: -0.1656 },
    landmarks: [
      { id: 'uk_mosque_regents', name: "London Central Mosque & Islamic Cultural Centre (Regent's Park)", category: 'mosque', subLabel: 'Central Mosque', lat: 51.5283, lng: -0.1656, address: '146 Park Rd, London NW8 7RG', cityZone: 'Global', hasJumuah: true, hasWomensSection: true, wheelchair: true, isVerifiedHub: true },
      { id: 'uk_mosque_east', name: 'East London Mosque & London Muslim Centre', category: 'mosque', subLabel: 'Central Mosque', lat: 51.5175, lng: -0.0652, address: '82-92 Whitechapel Rd, London E1 1JQ', cityZone: 'Global', hasJumuah: true, hasWomensSection: true, wheelchair: true, isVerifiedHub: true },
      { id: 'uk_hotel_landmark', name: 'The Landmark London & Marylebone Stays', category: 'hotel', subLabel: 'Central London Hotel', lat: 51.5229, lng: -0.1628, address: '222 Marylebone Rd, London NW1', cityZone: 'Global', isVerifiedHub: true },
      { id: 'uk_rest_edgware', name: 'Edgware Road Halal Dining & Maroush', category: 'restaurant', subLabel: 'Halal Culinary Corridor', lat: 51.5176, lng: -0.1665, address: 'Edgware Rd, London W2', cityZone: 'Global', cuisine: 'Lebanese, Turkish, South Asian Halal', isVerifiedHub: true },
      { id: 'uk_park_regents', name: "The Regent's Park", category: 'park', subLabel: 'Royal Public Park', lat: 51.5313, lng: -0.1570, address: 'Chester Rd, London NW1 4NR', cityZone: 'Global', wheelchair: true, isVerifiedHub: true },
      { id: 'uk_med_royal_london', name: 'The Royal London Hospital & St Mary’s', category: 'medical', subLabel: 'NHS Major Hospital', lat: 51.5186, lng: -0.0598, address: 'Whitechapel Rd, London E1', cityZone: 'Global', wheelchair: true, isVerifiedHub: true },
      { id: 'uk_trans_baker', name: 'Baker Street & Paddington Station', category: 'transit', subLabel: 'Underground & Rail Hub', lat: 51.5226, lng: -0.1571, address: 'Marylebone Rd, London NW1', cityZone: 'Global', wheelchair: true, isVerifiedHub: true },
    ],
  },
  {
    code: 'FR',
    country: 'France',
    capitalCity: 'Paris',
    region: 'europe',
    flag: '🇫🇷',
    center: { lat: 48.8421, lng: 2.3551 },
    landmarks: [
      { id: 'fr_mosque_paris', name: 'Grande Mosquée de Paris', category: 'mosque', subLabel: 'Historic Grand Mosque', lat: 48.8421, lng: 2.3551, address: '2bis Place du Puits de l’Ermite, 75005 Paris', cityZone: 'Global', hasJumuah: true, hasWomensSection: true, wheelchair: true, isVerifiedHub: true },
      { id: 'fr_hotel_latin', name: 'Latin Quarter & Jardin des Plantes Hotels', category: 'hotel', subLabel: 'Central Paris Stays', lat: 48.8442, lng: 2.3516, address: '5th Arrondissement, Paris', cityZone: 'Global', isVerifiedHub: true },
      { id: 'fr_rest_mosquee', name: 'Salon de Thé & Restaurant Grande Mosquée', category: 'restaurant', subLabel: 'Maghrebi Halal Dining', lat: 48.8419, lng: 2.3547, address: '39 Rue Geoffroy-Saint-Hilaire, Paris', cityZone: 'Global', cuisine: 'Moroccan, Mint Tea & Tajines', isVerifiedHub: true },
      { id: 'fr_park_plantes', name: 'Jardin des Plantes', category: 'park', subLabel: 'Botanical Park', lat: 48.8439, lng: 2.3596, address: '57 Rue Cuvier, 75005 Paris', cityZone: 'Global', wheelchair: true, isVerifiedHub: true },
      { id: 'fr_med_salpetriere', name: 'Pitié-Salpêtrière University Hospital', category: 'medical', subLabel: 'Major Hospital', lat: 48.8378, lng: 2.3627, address: '47-83 Blvd de l’Hôpital, Paris', cityZone: 'Global', wheelchair: true, isVerifiedHub: true },
      { id: 'fr_trans_austerlitz', name: 'Gare d’Austerlitz & Place Monge Metro', category: 'transit', subLabel: 'Metro & Rail Hub', lat: 48.8422, lng: 2.3649, address: 'Quai d’Austerlitz, Paris', cityZone: 'Global', wheelchair: true, isVerifiedHub: true },
    ],
  },
  {
    code: 'DE',
    country: 'Germany',
    capitalCity: 'Berlin & Cologne',
    region: 'europe',
    flag: '🇩🇪',
    center: { lat: 52.4847, lng: 13.4126 },
    landmarks: [
      { id: 'de_mosque_sehilik', name: 'Şehitlik Mosque Berlin (Neukölln)', category: 'mosque', subLabel: 'Grand Mosque', lat: 52.4847, lng: 13.4126, address: 'Columbiadamm 128, 10965 Berlin', cityZone: 'Global', hasJumuah: true, hasWomensSection: true, isVerifiedHub: true },
      { id: 'de_mosque_cologne', name: 'Cologne Central Mosque (DITIB)', category: 'mosque', subLabel: 'Architectural Mosque', lat: 50.9462, lng: 6.9255, address: 'Venloer Str. 160, Köln', cityZone: 'Global', hasJumuah: true, hasWomensSection: true, isVerifiedHub: true },
      { id: 'de_hotel_kreuzberg', name: 'Kreuzberg & Potsdamer Platz Hotels', category: 'hotel', subLabel: 'Central Berlin Stays', lat: 52.5023, lng: 13.3834, address: 'Stresemannstraße, Berlin', cityZone: 'Global', isVerifiedHub: true },
      { id: 'de_rest_kreuzberg', name: 'Adana Grill & Kreuzberg Halal Kitchens', category: 'restaurant', subLabel: 'Halal Dining', lat: 52.4959, lng: 13.4216, address: 'Oranienstraße, Kreuzberg, Berlin', cityZone: 'Global', cuisine: 'Turkish & Middle Eastern Halal', isVerifiedHub: true },
      { id: 'de_park_hasenheide', name: 'Volkspark Hasenheide & Tempelhofer Feld', category: 'park', subLabel: 'Public Park', lat: 52.4836, lng: 13.4161, address: 'Neukölln, Berlin', cityZone: 'Global', wheelchair: true, isVerifiedHub: true },
      { id: 'de_med_urban', name: 'Vivantes Klinikum Am Urban', category: 'medical', subLabel: 'Emergency Hospital', lat: 52.4945, lng: 13.4086, address: 'Dieffenbachstraße 1, Berlin', cityZone: 'Global', isVerifiedHub: true },
      { id: 'de_trans_hermannplatz', name: 'Hermannplatz U-Bahn & Hauptbahnhof Hub', category: 'transit', subLabel: 'U-Bahn Interchange', lat: 52.4872, lng: 13.4244, address: 'Hermannplatz, Berlin', cityZone: 'Global', isVerifiedHub: true },
    ],
  },
  {
    code: 'BA',
    country: 'Bosnia and Herzegovina',
    capitalCity: 'Sarajevo',
    region: 'europe',
    flag: '🇧🇦',
    center: { lat: 43.8591, lng: 18.4292 },
    landmarks: [
      { id: 'ba_mosque_gazi', name: 'Gazi Husrev-beg Mosque', category: 'mosque', subLabel: 'Historic Ottoman Sanctuary', lat: 43.8591, lng: 18.4292, address: 'Sarači 8, Baščaršija, Sarajevo', cityZone: 'Global', hasJumuah: true, hasWomensSection: true, isVerifiedHub: true },
      { id: 'ba_hotel_europe', name: 'Hotel Europe Sarajevo', category: 'hotel', subLabel: 'Historic City Hotel', lat: 43.8586, lng: 18.4256, address: 'Vladislava Skarića 5, Sarajevo', cityZone: 'Global', isVerifiedHub: true },
      { id: 'ba_rest_bascarsija', name: 'Baščaršija Ćevabdžinica & Bosnian Halal Dining', category: 'restaurant', subLabel: 'Bosnian Halal Kitchen', lat: 43.8597, lng: 18.4310, address: 'Bravadžiluk, Sarajevo', cityZone: 'Global', cuisine: 'Bosnian Halal Ćevapi & Burek', isVerifiedHub: true },
      { id: 'ba_park_atmejdan', name: 'At Mejdan & Veliki Park', category: 'park', subLabel: 'Miljacka Riverside Park', lat: 43.8576, lng: 18.4272, address: 'Obala Kulina bana, Sarajevo', cityZone: 'Global', isVerifiedHub: true },
      { id: 'ba_med_kcus', name: 'Clinical Center University of Sarajevo', category: 'medical', subLabel: 'Hospital', lat: 43.8669, lng: 18.4143, address: 'Bolnička 25, Sarajevo', cityZone: 'Global', isVerifiedHub: true },
      { id: 'ba_trans_tram', name: 'Baščaršija Central Tram Loop', category: 'transit', subLabel: 'City Tram Hub', lat: 43.8596, lng: 18.4319, address: 'Trg Baščaršija, Sarajevo', cityZone: 'Global', isVerifiedHub: true },
    ],
  },
  {
    code: 'US',
    country: 'United States',
    capitalCity: 'New York & Washington D.C.',
    region: 'americas',
    flag: '🇺🇸',
    center: { lat: 40.785091, lng: -73.952583 },
    landmarks: [
      { id: 'us_mosque_icc', name: 'Islamic Cultural Center of New York (96th St)', category: 'mosque', subLabel: 'Central Mosque', lat: 40.785091, lng: -73.952583, address: '1711 3rd Ave, New York, NY 10029', cityZone: 'Global', hasJumuah: true, hasWomensSection: true, wheelchair: true, isVerifiedHub: true },
      { id: 'us_mosque_dc', name: 'Islamic Center of Washington D.C.', category: 'mosque', subLabel: 'National Capital Mosque', lat: 38.9137, lng: -77.0545, address: '2551 Massachusetts Ave NW, Washington, DC', cityZone: 'Global', hasJumuah: true, hasWomensSection: true, isVerifiedHub: true },
      { id: 'us_hotel_midtown', name: 'Midtown East & Upper East Side Hotels', category: 'hotel', subLabel: 'Manhattan Hotels', lat: 40.7736, lng: -73.9598, address: 'Lexington Ave, New York, NY', cityZone: 'Global', isVerifiedHub: true },
      { id: 'us_rest_halal', name: 'NYC Halal Dining & Mediterranean Kitchen', category: 'restaurant', subLabel: 'Certified Halal Food', lat: 40.7841, lng: -73.9547, address: 'Lexington Ave & 93rd St, New York, NY', cityZone: 'Global', cuisine: 'Halal American, Middle Eastern', isVerifiedHub: true },
      { id: 'us_park_central', name: 'Central Park (East Meadow & Conservatory)', category: 'park', subLabel: 'Iconic City Park', lat: 40.7897, lng: -73.9562, address: '5th Ave & E 97th St, New York, NY', cityZone: 'Global', wheelchair: true, isVerifiedHub: true },
      { id: 'us_med_mtsinai', name: 'Mount Sinai Hospital (Upper East Side)', category: 'medical', subLabel: 'Major Hospital', lat: 40.7900, lng: -73.9524, address: '1468 Madison Ave, New York, NY 10029', cityZone: 'Global', wheelchair: true, isVerifiedHub: true },
      { id: 'us_trans_96th', name: '96th Street Subway Hub (Q / 6 Lines)', category: 'transit', subLabel: 'NYC Subway Terminal', lat: 40.7844, lng: -73.9472, address: '2nd Ave & 96th St, New York, NY', cityZone: 'Global', wheelchair: true, isVerifiedHub: true },
    ],
  },
  {
    code: 'CA',
    country: 'Canada',
    capitalCity: 'Toronto & Ottawa',
    region: 'americas',
    flag: '🇨🇦',
    center: { lat: 43.6552, lng: -79.3644 },
    landmarks: [
      { id: 'ca_mosque_toronto', name: 'Masjid Toronto & Islamic Foundation', category: 'mosque', subLabel: 'Downtown Mosque', lat: 43.6552, lng: -79.3834, address: '168 Dundas St W, Toronto, ON', cityZone: 'Global', hasJumuah: true, hasWomensSection: true, isVerifiedHub: true },
      { id: 'ca_hotel_eaton', name: 'Chelsea & Marriott Downtown Eaton Centre', category: 'hotel', subLabel: 'Downtown Toronto Stays', lat: 43.6562, lng: -79.3821, address: '525 Bay St, Toronto, ON', cityZone: 'Global', isVerifiedHub: true },
      { id: 'ca_rest_paramount', name: 'Paramount Fine Foods & Gerrard Halal Dining', category: 'restaurant', subLabel: 'Halal Restaurant', lat: 43.6569, lng: -79.3806, address: '253 Yonge St, Toronto, ON', cityZone: 'Global', cuisine: 'Lebanese, Pakistani Halal', isVerifiedHub: true },
      { id: 'ca_park_queens', name: "Queen's Park Toronto", category: 'park', subLabel: 'Downtown Green Park', lat: 43.6624, lng: -79.3914, address: '110 Wellesley St W, Toronto, ON', cityZone: 'Global', wheelchair: true, isVerifiedHub: true },
      { id: 'ca_med_sickkids', name: 'Toronto General & Mount Sinai Hospitals', category: 'medical', subLabel: 'University Health Network', lat: 43.6591, lng: -79.3886, address: '200 Elizabeth St, Toronto, ON', cityZone: 'Global', wheelchair: true, isVerifiedHub: true },
      { id: 'ca_trans_union', name: 'Union Station & St. Patrick TTC Hub', category: 'transit', subLabel: 'GO Rail & Subway', lat: 43.6453, lng: -79.3806, address: '65 Front St W, Toronto, ON', cityZone: 'Global', wheelchair: true, isVerifiedHub: true },
    ],
  },
  {
    code: 'BR',
    country: 'Brazil',
    capitalCity: 'São Paulo',
    region: 'americas',
    flag: '🇧🇷',
    center: { lat: -23.5624, lng: -46.6334 },
    landmarks: [
      { id: 'br_mosque_brasil', name: 'Mesquita Brasil (First Mosque in Brazil)', category: 'mosque', subLabel: 'Historic Mosque', lat: -23.5624, lng: -46.6334, address: 'Av. do Estado 5382, Cambuci, São Paulo', cityZone: 'Global', hasJumuah: true, hasWomensSection: true, isVerifiedHub: true },
      { id: 'br_hotel_paulista', name: 'Avenida Paulista Central Hotels', category: 'hotel', subLabel: 'City Hotels', lat: -23.5614, lng: -46.6559, address: 'Av. Paulista, São Paulo', cityZone: 'Global', isVerifiedHub: true },
      { id: 'br_rest_arab', name: 'Rua 25 de Março & Paulista Halal Kitchens', category: 'restaurant', subLabel: 'Brazilian-Arab Dining', lat: -23.5535, lng: -46.6435, address: 'Liberdade / Bela Vista, São Paulo', cityZone: 'Global', cuisine: 'Halal Esfiha, Shawarma, Brazilian', isVerifiedHub: true },
      { id: 'br_park_ibirapuera', name: 'Parque Ibirapuera', category: 'park', subLabel: 'Metropolitan Park', lat: -23.5874, lng: -46.6576, address: 'Vila Mariana, São Paulo', cityZone: 'Global', wheelchair: true, isVerifiedHub: true },
      { id: 'br_med_sirio', name: 'Hospital Sírio-Libanês', category: 'medical', subLabel: 'Medical Center', lat: -23.5567, lng: -46.6538, address: 'Bela Vista, São Paulo', cityZone: 'Global', isVerifiedHub: true },
      { id: 'br_trans_se', name: 'Estação Sé Metro & Rail Hub', category: 'transit', subLabel: 'Central Metro Hub', lat: -23.5503, lng: -46.6339, address: 'Praça da Sé, São Paulo', cityZone: 'Global', isVerifiedHub: true },
    ],
  },
  {
    code: 'AU',
    country: 'Australia',
    capitalCity: 'Sydney & Melbourne',
    region: 'oceania',
    flag: '🇦🇺',
    center: { lat: -33.9204, lng: 151.0762 },
    landmarks: [
      { id: 'au_mosque_lakemba', name: 'Lakemba Mosque (Imam Ali Bin Abi Taleb)', category: 'mosque', subLabel: 'Grand Mosque', lat: -33.9204, lng: 151.0762, address: '65-67 Wangee Rd, Lakemba NSW 2195', cityZone: 'Global', hasJumuah: true, hasWomensSection: true, wheelchair: true, isVerifiedHub: true },
      { id: 'au_mosque_auburn', name: 'Auburn Gallipoli Mosque', category: 'mosque', subLabel: 'Ottoman Style Mosque', lat: -33.8548, lng: 151.0315, address: '15-19 North Parade, Auburn NSW', cityZone: 'Global', hasJumuah: true, isVerifiedHub: true },
      { id: 'au_hotel_cbd', name: 'Sydney CBD & Parramatta Hotels', category: 'hotel', subLabel: 'City Stays', lat: -33.8688, lng: 151.2093, address: 'George St, Sydney NSW', cityZone: 'Global', isVerifiedHub: true },
      { id: 'au_rest_haldon', name: 'Haldon Street Halal Restaurants & Bakeries', category: 'restaurant', subLabel: 'Halal Food Hub', lat: -33.9208, lng: 151.0751, address: 'Haldon St, Lakemba NSW', cityZone: 'Global', cuisine: 'Lebanese, Pakistani, Indonesian Halal', isVerifiedHub: true },
      { id: 'au_park_parry', name: 'Parry Park & Sydney Olympic Park', category: 'park', subLabel: 'Community Park', lat: -33.9277, lng: 151.0695, address: 'Punchbowl Rd, Lakemba NSW', cityZone: 'Global', isVerifiedHub: true },
      { id: 'au_med_canterbury', name: 'Canterbury Hospital', category: 'medical', subLabel: 'Public Hospital', lat: -33.9182, lng: 151.1005, address: 'Canterbury Rd, Campsie NSW', cityZone: 'Global', wheelchair: true, isVerifiedHub: true },
      { id: 'au_trans_lakemba', name: 'Lakemba Train Station', category: 'transit', subLabel: 'Sydney Trains T3', lat: -33.9197, lng: 151.0756, address: 'The Boulevarde, Lakemba NSW', cityZone: 'Global', isVerifiedHub: true },
    ],
  },
];

export interface WorldCountryEntry {
  country: string;
  capital: string;
  region: Exclude<WorldRegionId, 'all'>;
  flag: string;
  lat?: number;
  lng?: number;
}

// Comprehensive worldwide country directory across all continents so users can jump to & scan ANY country on Earth
export const WORLD_COUNTRIES_DIRECTORY: WorldCountryEntry[] = [
  // Curated flagship countries first (instant curated landmarks + live OSM)
  ...WORLD_COUNTRY_LANDMARKS.map((c) => ({
    country: c.country,
    capital: c.capitalCity,
    region: c.region,
    flag: c.flag,
    lat: c.center.lat,
    lng: c.center.lng,
  })),
  // Additional countries worldwide (geocoded via Nominatim + live Overpass scanning across all 6 categories)
  { country: 'Qatar', capital: 'Doha', region: 'middle_east', flag: '🇶🇦', lat: 25.2854, lng: 51.5310 },
  { country: 'Kuwait', capital: 'Kuwait City', region: 'middle_east', flag: '🇰🇼', lat: 29.3759, lng: 47.9774 },
  { country: 'Oman', capital: 'Muscat', region: 'middle_east', flag: '🇴🇲', lat: 23.5880, lng: 58.3829 },
  { country: 'Bahrain', capital: 'Manama', region: 'middle_east', flag: '🇧🇭', lat: 26.2285, lng: 50.5860 },
  { country: 'Jordan', capital: 'Amman', region: 'middle_east', flag: '🇯🇴', lat: 31.9454, lng: 35.9284 },
  { country: 'Palestine', capital: 'Al-Quds (Jerusalem)', region: 'middle_east', flag: '🇵🇸', lat: 31.7767, lng: 35.2345 },
  { country: 'Lebanon', capital: 'Beirut', region: 'middle_east', flag: '🇱🇧', lat: 33.8938, lng: 35.5018 },
  { country: 'Iraq', capital: 'Baghdad', region: 'middle_east', flag: '🇮🇶', lat: 33.3152, lng: 44.3661 },
  { country: 'Iran', capital: 'Tehran', region: 'middle_east', flag: '🇮🇷', lat: 35.6892, lng: 51.3890 },
  { country: 'Yemen', capital: 'Sanaa', region: 'middle_east', flag: '🇾🇪', lat: 15.3694, lng: 44.1910 },
  { country: 'Syria', capital: 'Damascus', region: 'middle_east', flag: '🇸🇾', lat: 33.5138, lng: 36.2765 },
  { country: 'Tanzania', capital: 'Dar es Salaam', region: 'africa', flag: '🇹🇿', lat: -6.7924, lng: 39.2083 },
  { country: 'Rwanda', capital: 'Kigali', region: 'africa', flag: '🇷🇼', lat: -1.9441, lng: 30.0619 },
  { country: 'Ethiopia', capital: 'Addis Ababa', region: 'africa', flag: '🇪🇹', lat: 9.0320, lng: 38.7469 },
  { country: 'Somalia', capital: 'Mogadishu', region: 'africa', flag: '🇸🇴', lat: 2.0469, lng: 45.3182 },
  { country: 'Sudan', capital: 'Khartoum', region: 'africa', flag: '🇸🇩', lat: 15.5007, lng: 32.5599 },
  { country: 'Senegal', capital: 'Dakar', region: 'africa', flag: '🇸🇳', lat: 14.7167, lng: -17.4677 },
  { country: 'Ghana', capital: 'Accra', region: 'africa', flag: '🇬🇭', lat: 5.6037, lng: -0.1870 },
  { country: 'South Africa', capital: 'Cape Town & Johannesburg', region: 'africa', flag: '🇿🇦', lat: -33.9249, lng: 18.4241 },
  { country: 'Algeria', capital: 'Algiers', region: 'africa', flag: '🇩🇿', lat: 36.7538, lng: 3.0588 },
  { country: 'Tunisia', capital: 'Tunis', region: 'africa', flag: '🇹🇳', lat: 36.8065, lng: 10.1815 },
  { country: 'Libya', capital: 'Tripoli', region: 'africa', flag: '🇱🇾', lat: 32.8872, lng: 13.1913 },
  { country: 'Mali', capital: 'Bamako', region: 'africa', flag: '🇲🇱', lat: 12.6392, lng: -8.0029 },
  { country: 'Niger', capital: 'Niamey', region: 'africa', flag: '🇳🇪', lat: 13.5116, lng: 2.1254 },
  { country: 'Mauritania', capital: 'Nouakchott', region: 'africa', flag: '🇲🇷', lat: 18.0735, lng: -15.9582 },
  { country: 'The Gambia', capital: 'Banjul', region: 'africa', flag: '🇬🇲', lat: 13.4549, lng: -16.5790 },
  { country: 'Sierra Leone', capital: 'Freetown', region: 'africa', flag: '🇸🇱', lat: 8.4657, lng: -13.2317 },
  { country: 'Ivory Coast', capital: 'Abidjan', region: 'africa', flag: '🇨🇮', lat: 5.3600, lng: -4.0083 },
  { country: 'Cameroon', capital: 'Yaoundé', region: 'africa', flag: '🇨🇲', lat: 3.8480, lng: 11.5021 },
  { country: 'Uzbekistan', capital: 'Tashkent & Samarkand', region: 'asia', flag: '🇺🇿', lat: 41.2995, lng: 69.2401 },
  { country: 'Kazakhstan', capital: 'Astana & Almaty', region: 'asia', flag: '🇰🇿', lat: 51.1694, lng: 71.4491 },
  { country: 'Azerbaijan', capital: 'Baku', region: 'asia', flag: '🇦🇿', lat: 40.4093, lng: 49.8671 },
  { country: 'Singapore', capital: 'Singapore', region: 'asia', flag: '🇸🇬', lat: 1.3022, lng: 103.8587 },
  { country: 'Brunei', capital: 'Bandar Seri Begawan', region: 'asia', flag: '🇧🇳', lat: 4.9031, lng: 114.9398 },
  { country: 'Maldives', capital: 'Malé', region: 'asia', flag: '🇲🇻', lat: 4.1755, lng: 73.5093 },
  { country: 'Sri Lanka', capital: 'Colombo', region: 'asia', flag: '🇱🇰', lat: 6.9271, lng: 79.8612 },
  { country: 'Afghanistan', capital: 'Kabul', region: 'asia', flag: '🇦🇫', lat: 34.5553, lng: 69.2075 },
  { country: 'China', capital: 'Beijing & Xi’an', region: 'asia', flag: '🇨🇳', lat: 39.9042, lng: 116.4074 },
  { country: 'Japan', capital: 'Tokyo', region: 'asia', flag: '🇯🇵', lat: 35.6684, lng: 139.6766 },
  { country: 'South Korea', capital: 'Seoul', region: 'asia', flag: '🇰🇷', lat: 37.5335, lng: 126.9977 },
  { country: 'Thailand', capital: 'Bangkok', region: 'asia', flag: '🇹🇭', lat: 13.7563, lng: 100.5018 },
  { country: 'Philippines', capital: 'Manila', region: 'asia', flag: '🇵🇭', lat: 14.5995, lng: 120.9842 },
  { country: 'Spain', capital: 'Madrid & Córdoba', region: 'europe', flag: '🇪🇸', lat: 40.4168, lng: -3.7038 },
  { country: 'Italy', capital: 'Rome', region: 'europe', flag: '🇮🇹', lat: 41.9347, lng: 12.4959 },
  { country: 'Netherlands', capital: 'Amsterdam & Rotterdam', region: 'europe', flag: '🇳🇱', lat: 52.3676, lng: 4.9041 },
  { country: 'Belgium', capital: 'Brussels', region: 'europe', flag: '🇧🇪', lat: 50.8503, lng: 4.3517 },
  { country: 'Switzerland', capital: 'Zurich & Geneva', region: 'europe', flag: '🇨🇭', lat: 47.3769, lng: 8.5417 },
  { country: 'Austria', capital: 'Vienna', region: 'europe', flag: '🇦🇹', lat: 48.2082, lng: 16.3738 },
  { country: 'Sweden', capital: 'Stockholm', region: 'europe', flag: '🇸🇪', lat: 59.3293, lng: 18.0686 },
  { country: 'Norway', capital: 'Oslo', region: 'europe', flag: '🇳🇴', lat: 59.9139, lng: 10.7522 },
  { country: 'Denmark', capital: 'Copenhagen', region: 'europe', flag: '🇩🇰', lat: 55.6761, lng: 12.5683 },
  { country: 'Ireland', capital: 'Dublin', region: 'europe', flag: '🇮🇪', lat: 53.3498, lng: -6.2603 },
  { country: 'Albania', capital: 'Tirana', region: 'europe', flag: '🇦🇱', lat: 41.3275, lng: 19.8187 },
  { country: 'Russia', capital: 'Moscow & Kazan', region: 'europe', flag: '🇷🇺', lat: 55.7791, lng: 37.6267 },
  { country: 'Mexico', capital: 'Mexico City', region: 'americas', flag: '🇲🇽', lat: 19.4326, lng: -99.1332 },
  { country: 'Argentina', capital: 'Buenos Aires', region: 'americas', flag: '🇦🇷', lat: -34.5734, lng: -58.4239 },
  { country: 'Colombia', capital: 'Bogotá', region: 'americas', flag: '🇨🇴', lat: 4.7110, lng: -74.0721 },
  { country: 'Chile', capital: 'Santiago', region: 'americas', flag: '🇨🇱', lat: -33.4489, lng: -70.6693 },
  { country: 'New Zealand', capital: 'Auckland & Wellington', region: 'oceania', flag: '🇳🇿', lat: -36.8485, lng: 174.7633 },
  { country: 'Fiji', capital: 'Suva', region: 'oceania', flag: '🇫🇯', lat: -18.1416, lng: 178.4419 },
];

export function getCountryPresetByName(countryName: string): CountryHubPreset | undefined {
  const target = countryName.trim().toLowerCase();
  return WORLD_COUNTRY_LANDMARKS.find(
    (c) =>
      c.country.toLowerCase() === target ||
      c.capitalCity.toLowerCase().includes(target) ||
      c.code.toLowerCase() === target
  );
}

export function getAllCuratedGlobalLandmarks(): CuratedLandmarkSeed[] {
  const seen = new Set<string>();
  const all: CuratedLandmarkSeed[] = [];
  for (const preset of WORLD_COUNTRY_LANDMARKS) {
    for (const item of preset.landmarks) {
      if (!seen.has(item.id)) {
        seen.add(item.id);
        all.push(item);
      }
    }
  }
  return all;
}

export function materializeCuratedLandmarks(
  seeds: CuratedLandmarkSeed[],
  origin: { lat: number; lng: number }
): SanctuaryLandmark[] {
  return seeds.map((seed) => {
    const distKm = haversineDistanceKm(origin.lat, origin.lng, seed.lat, seed.lng);
    return {
      ...seed,
      distanceKm: distKm,
      walkingMinutes: Math.max(1, Math.round(distKm * 12)),
      drivingMinutes: Math.max(1, Math.round(distKm * 2.4)),
    };
  });
}

export function classifyOsmLandmark(tags: Record<string, string>): {
  category: LandmarkCategory;
  subLabel: string;
} | null {
  const amenity = tags.amenity || '';
  const tourism = tags.tourism || '';
  const leisure = tags.leisure || '';
  const shop = tags.shop || '';
  const railway = tags.railway || '';
  const publicTransport = tags.public_transport || '';
  const highway = tags.highway || '';

  if (
    amenity === 'place_of_worship' &&
    (tags.religion === 'muslim' ||
      /masjid|mosque|masjed|mosqu[eé]e?|mezquita|camii|islamic\s*(cent|soc|assoc)|musalla|surau|jamia|jame|masdjid|مسجد/i.test(
        tags.name || tags['name:en'] || ''
      ))
  ) {
    return { category: 'mosque', subLabel: 'Mosque / Prayer Hall' };
  }
  if (
    tourism === 'hotel' ||
    tourism === 'motel' ||
    tourism === 'guest_house' ||
    tourism === 'hostel' ||
    tourism === 'apartment'
  ) {
    const labelMap: Record<string, string> = {
      hotel: 'Hotel',
      motel: 'Motel / Inn',
      guest_house: 'Guest House',
      hostel: 'Hostel',
      apartment: 'Serviced Apartments',
    };
    return { category: 'hotel', subLabel: labelMap[tourism] || 'Accommodation' };
  }
  if (amenity === 'restaurant' || amenity === 'fast_food' || amenity === 'cafe' || amenity === 'food_court') {
    const labelMap: Record<string, string> = {
      restaurant: 'Restaurant',
      fast_food: 'Quick Dining',
      cafe: 'Café & Beverages',
      food_court: 'Food Court',
    };
    return { category: 'restaurant', subLabel: labelMap[amenity] || 'Dining' };
  }
  if (leisure === 'park' || leisure === 'garden' || leisure === 'recreation_ground' || leisure === 'nature_reserve') {
    return { category: 'park', subLabel: leisure === 'garden' ? 'Garden & Rest Area' : 'Public Park' };
  }
  if (amenity === 'hospital' || amenity === 'clinic' || amenity === 'pharmacy' || amenity === 'doctors') {
    const labelMap: Record<string, string> = {
      hospital: 'Hospital',
      clinic: 'Medical Clinic',
      pharmacy: 'Pharmacy',
      doctors: 'Medical Center',
    };
    return { category: 'medical', subLabel: labelMap[amenity] || 'Medical Care' };
  }
  if (
    railway === 'station' ||
    railway === 'halt' ||
    railway === 'subway_entrance' ||
    railway === 'tram_stop' ||
    amenity === 'bus_station' ||
    amenity === 'ferry_terminal' ||
    publicTransport === 'station' ||
    highway === 'bus_stop'
  ) {
    return {
      category: 'transit',
      subLabel: railway
        ? 'Train / Metro Station'
        : highway === 'bus_stop'
          ? 'Bus Stop'
          : amenity === 'ferry_terminal'
            ? 'Ferry Terminal'
            : 'Bus & Transit Hub',
    };
  }
  if (shop === 'hairdresser') {
    return { category: 'barber', subLabel: 'Barber / Haircare' };
  }
  if (shop === 'supermarket' || shop === 'convenience' || shop === 'bakery' || shop === 'department_store') {
    return {
      category: 'shop',
      subLabel: shop === 'supermarket' ? 'Supermarket' : shop === 'bakery' ? 'Bakery' : 'Minimarket & Essentials',
    };
  }
  if (amenity === 'atm' || amenity === 'bank' || amenity === 'bureau_de_change') {
    return {
      category: 'finance',
      subLabel: amenity === 'bureau_de_change' ? 'Currency Exchange' : amenity === 'bank' ? 'Bank' : 'ATM',
    };
  }
  return null;
}

export async function fetchOsmLandmarksAround(
  lat: number,
  lng: number,
  radiusKm = 3,
  distanceOrigin?: { lat: number; lng: number } | null,
  options?: { includeExtras?: boolean; cityZone?: 'Makkah' | 'Madinah' | 'Local' | 'Global' }
): Promise<{ items: SanctuaryLandmark[]; succeeded: boolean }> {
  const origin = distanceOrigin || { lat, lng };
  const radiusMeters = Math.max(800, Math.min(25000, Math.round(radiusKm * 1000)));
  const transitRadius = Math.min(radiusMeters, 3500);
  const includeExtras = options?.includeExtras ?? false;
  const cityZone = options?.cityZone || 'Local';

  const extraQuery = includeExtras
    ? `\n  nwr(around:${radiusMeters},${lat},${lng})["shop"~"supermarket|convenience|hairdresser|bakery"];\n  nwr(around:${radiusMeters},${lat},${lng})["amenity"~"atm|bank|bureau_de_change"];`
    : '';

  const query = `[out:json][timeout:14];
(
  nwr(around:${radiusMeters},${lat},${lng})["amenity"="place_of_worship"]["religion"="muslim"];
  nwr(around:${radiusMeters},${lat},${lng})["amenity"="place_of_worship"]["name"~"mosque|masjid|masjed|camii|musalla|surau|islamic",i];
  nwr(around:${Math.min(radiusMeters, 8000)},${lat},${lng})["tourism"~"hotel|motel|guest_house|hostel|apartment"];
  nwr(around:${Math.min(radiusMeters, 8000)},${lat},${lng})["amenity"~"restaurant|fast_food|cafe|food_court|hospital|clinic|pharmacy|doctors|bus_station"];
  nwr(around:${Math.min(radiusMeters, 8000)},${lat},${lng})["leisure"~"park|garden|recreation_ground"];
  nwr(around:${transitRadius},${lat},${lng})["railway"~"station|halt|subway_entrance|tram_stop"];
  nwr(around:${transitRadius},${lat},${lng})["public_transport"="station"];${extraQuery}
);
out center 140;`;

  const mirrors = [
    'https://overpass-api.de/api/interpreter',
    'https://overpass.kumi.systems/api/interpreter',
    'https://lz4.overpass-api.de/api/interpreter',
  ];

  let elements: any[] = [];
  let succeeded = false;

  for (const mirror of mirrors) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 6000);
      const res = await fetch(`${mirror}?data=${encodeURIComponent(query)}`, {
        signal: controller.signal,
      });
      clearTimeout(timer);
      if (res.ok) {
        const json = await res.json();
        if (Array.isArray(json.elements)) {
          elements = json.elements;
          succeeded = true;
          break;
        }
      }
    } catch {
      // Try next Overpass mirror
    }
  }

  const parsed: SanctuaryLandmark[] = [];
  const seen = new Set<string>();

  for (const el of elements) {
    const tags = el.tags || {};
    const classified = classifyOsmLandmark(tags);
    if (!classified) continue;

    const rawName = tags['name:en'] || tags.name || tags['name:ar'];
    const name = rawName || (classified.category === 'mosque' ? 'Neighborhood Mosque' : classified.subLabel);
    if (!name) continue;

    const elLat: number | undefined = el.lat ?? el.center?.lat;
    const elLng: number | undefined = el.lon ?? el.center?.lon;
    if (typeof elLat !== 'number' || typeof elLng !== 'number') continue;

    const dedupeKey = `${classified.category}_${name.toLowerCase().trim()}_${elLat.toFixed(3)}_${elLng.toFixed(3)}`;
    if (seen.has(dedupeKey)) continue;
    seen.add(dedupeKey);

    const distKm = haversineDistanceKm(origin.lat, origin.lng, elLat, elLng);
    const addrParts = [tags['addr:street'], tags['addr:district'], tags['addr:city']].filter(Boolean);

    parsed.push({
      id: `osm_${el.type}_${el.id}`,
      name,
      arabicName: tags['name:ar'] && tags['name:ar'] !== name ? tags['name:ar'] : undefined,
      category: classified.category,
      subLabel: classified.subLabel,
      lat: elLat,
      lng: elLng,
      address: addrParts.length > 0 ? addrParts.join(', ') : `${classified.subLabel} · ${formatDistanceShort(distKm)}`,
      cityZone,
      distanceKm: distKm,
      walkingMinutes: Math.max(1, Math.round(distKm * 12)),
      drivingMinutes: Math.max(1, Math.round(distKm * 2.4)),
      openingHours: tags.opening_hours,
      phone: tags.phone || tags['contact:phone'],
      cuisine: tags.cuisine ? String(tags.cuisine).replace(/;/g, ', ') : undefined,
      wheelchair: tags.wheelchair === 'yes',
      hasJumuah: classified.category === 'mosque' ? true : undefined,
      hasWomensSection: classified.category === 'mosque' ? tags.female !== 'no' : undefined,
    });
  }

  parsed.sort((a, b) => a.distanceKm - b.distanceKm);
  return { items: parsed, succeeded };
}

export async function fetchNominatimMosquesFallback(
  lat: number,
  lng: number,
  radiusKm = 18,
  distanceOrigin?: { lat: number; lng: number } | null,
  cityZone: 'Makkah' | 'Madinah' | 'Local' | 'Global' = 'Local'
): Promise<SanctuaryLandmark[]> {
  const origin = distanceOrigin || { lat, lng };
  const latDelta = Math.max(0.05, Math.min(0.45, radiusKm / 111));
  const cosLat = Math.max(0.25, Math.cos((lat * Math.PI) / 180));
  const lngDelta = latDelta / cosLat;
  const viewbox = `${(lng - lngDelta).toFixed(4)},${(lat + latDelta).toFixed(4)},${(lng + lngDelta).toFixed(4)},${(lat - latDelta).toFixed(4)}`;

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    const res = await fetch(
      `https://nominatim.openstreetmap.org/search?format=json&limit=15&q=${encodeURIComponent('mosque')}&bounded=1&viewbox=${viewbox}`,
      {
        signal: controller.signal,
        headers: { Accept: 'application/json' },
      }
    );
    clearTimeout(timer);
    if (!res.ok) return [];
    const data = await res.json();
    if (!Array.isArray(data)) return [];

    const items: SanctuaryLandmark[] = [];
    const seen = new Set<string>();
    for (const row of data) {
      const mLat = parseFloat(row.lat);
      const mLng = parseFloat(row.lon);
      if (!Number.isFinite(mLat) || !Number.isFinite(mLng)) continue;
      const rawDisplay = String(row.display_name || '');
      const title = String(row.name || rawDisplay.split(',')[0] || 'Mosque').trim();
      const k = `${title.toLowerCase()}_${mLat.toFixed(3)}_${mLng.toFixed(3)}`;
      if (seen.has(k)) continue;
      seen.add(k);

      const distKm = haversineDistanceKm(origin.lat, origin.lng, mLat, mLng);
      items.push({
        id: `nom_mosque_${row.place_id || k}`,
        name: title,
        category: 'mosque',
        subLabel: 'Mosque / Prayer Hall',
        lat: mLat,
        lng: mLng,
        address: rawDisplay.split(',').slice(1, 4).join(',').trim() || `Mosque · ${formatDistanceShort(distKm)}`,
        cityZone,
        distanceKm: distKm,
        walkingMinutes: Math.max(1, Math.round(distKm * 12)),
        drivingMinutes: Math.max(1, Math.round(distKm * 2.4)),
        hasJumuah: true,
        hasWomensSection: true,
      });
    }
    items.sort((a, b) => a.distanceKm - b.distanceKm);
    return items;
  } catch {
    return [];
  }
}
