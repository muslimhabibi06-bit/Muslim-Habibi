import { useState, useEffect, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import {
  Moon,
  Sun,
  Clock,
  Check,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Volume2,
  BookOpen,
  Heart,
  Flame,
  Star,
  LogOut,
  Bell,
  BellRing,
  RotateCcw,
  Plus,
  Minus,
  CheckCircle2,
  Copy,
  Shield,
  Calculator,
  Droplet,
  Calendar,
  Utensils,
  Zap,
  Scale,
  Compass
} from 'lucide-react';
import { PrayerTimeData } from '../services/prayerService.ts';
import {
  calculateFastingProgress,
  calculateTahajjudTimings,
  getRamadanStatus
} from '../services/islamicScheduleService.ts';
import { VoiceService } from '../services/voiceService.ts';
import { notificationService } from '../services/notificationService.ts';
import ramadanHeroBg from '../assets/images/ramadan_sanctuary_hero_1795876194189.jpg';
import laylatulQadrBg from '../assets/images/laylatul_qadr_night_1795876194944.jpg';
import RamadanGoldenParticles from './RamadanGoldenParticles.tsx';

interface RamadanHubProps {
  currentTime: Date;
  prayerData: PrayerTimeData | null;
  addHasanat?: (amount: number) => void;
  onExitRamadanMode?: () => void;
  showGoldenParticles?: boolean;
}

interface DailyLog {
  suhoor: boolean;
  fasting: boolean;
  fivesalah: boolean;
  rawatib: boolean;
  taraweeh: boolean;
  quran: boolean;
  sadaqah: boolean;
  tahajjud: boolean;
  dhikr: boolean;
  character: boolean;
}

type FastDayStatus = 'unmarked' | 'fasted' | 'qada';

interface RamadanDua {
  id: string;
  category: 'suhoor' | 'iftar' | 'ashra' | 'laylatul_qadr' | 'taraweeh' | 'eid' | 'general';
  categoryLabel: string;
  title: string;
  arabic: string;
  transliteration: string;
  english: string;
  source: string;
}

type HubTab =
  | 'tracker'
  | 'quran_khatam'
  | 'laylatul_qadr'
  | 'iftar_sunnah'
  | 'taraweeh'
  | 'duas'
  | 'zakat'
  | 'guide'
  | 'reminders';

const EMPTY_LOG: DailyLog = {
  suhoor: false,
  fasting: false,
  fivesalah: false,
  rawatib: false,
  taraweeh: false,
  quran: false,
  sadaqah: false,
  tahajjud: false,
  dhikr: false,
  character: false
};

const RAMADAN_30_JUZ = [
  { juz: 1, name: 'Alif-Lam-Meem', surahs: 'Al-Fatihah (1) – Al-Baqarah (141)', pages: 20 },
  { juz: 2, name: 'Sayaqool', surahs: 'Al-Baqarah (142 – 252)', pages: 20 },
  { juz: 3, name: "Tilka'r-Rusul", surahs: 'Al-Baqarah (253) – Aal-Imran (92)', pages: 20 },
  { juz: 4, name: 'Lan Tanaaloo', surahs: 'Aal-Imran (93) – An-Nisa (23)', pages: 20 },
  { juz: 5, name: 'Wal-Muhsanat', surahs: 'An-Nisa (24 – 147)', pages: 20 },
  { juz: 6, name: 'La Yuhibbullah', surahs: "An-Nisa (148) – Al-Ma'idah (81)", pages: 20 },
  { juz: 7, name: "Wa Iza Sami'oo", surahs: "Al-Ma'idah (82) – Al-An'am (110)", pages: 20 },
  { juz: 8, name: 'Wa Law Annana', surahs: "Al-An'am (111) – Al-A'raf (87)", pages: 20 },
  { juz: 9, name: "Qal Al-Mala'u", surahs: "Al-A'raf (88) – Al-Anfal (40)", pages: 20 },
  { juz: 10, name: "Wa'lamoo", surahs: 'Al-Anfal (41) – At-Tawbah (92)', pages: 20 },
  { juz: 11, name: "Ya'taziroona", surahs: 'At-Tawbah (93) – Hud (5)', pages: 20 },
  { juz: 12, name: 'Wa Ma Min Daabbah', surahs: 'Hud (6) – Yusuf (52)', pages: 20 },
  { juz: 13, name: "Wa Ma Ubarri'u", surahs: 'Yusuf (53) – Ibrahim (52)', pages: 20 },
  { juz: 14, name: 'Rubama', surahs: 'Al-Hijr (1) – An-Nahl (128)', pages: 20 },
  { juz: 15, name: "Subhana'lladhi", surahs: 'Al-Isra (1) – Al-Kahf (74)', pages: 20 },
  { juz: 16, name: 'Qal Alam', surahs: 'Al-Kahf (75) – Ta-Ha (135)', pages: 20 },
  { juz: 17, name: 'Iqtaraba', surahs: 'Al-Anbiya (1) – Al-Hajj (78)', pages: 20 },
  { juz: 18, name: 'Qad Aflaha', surahs: "Al-Mu'minun (1) – Al-Furqan (20)", pages: 20 },
  { juz: 19, name: 'Wa Qalalladhina', surahs: 'Al-Furqan (21) – An-Naml (55)', pages: 20 },
  { juz: 20, name: 'Amman Khalaqa', surahs: 'An-Naml (56) – Al-Ankabut (45)', pages: 20 },
  { juz: 21, name: 'Utlu Ma Oohiya', surahs: 'Al-Ankabut (46) – Al-Ahzab (30)', pages: 20 },
  { juz: 22, name: 'Wa Manyaqnut', surahs: 'Al-Ahzab (31) – Ya-Sin (27)', pages: 20 },
  { juz: 23, name: 'Wa Maliya', surahs: 'Ya-Sin (28) – Az-Zumar (31)', pages: 20 },
  { juz: 24, name: 'Faman Azlamu', surahs: 'Az-Zumar (32) – Fussilat (46)', pages: 20 },
  { juz: 25, name: 'Ilayhi Yuraddu', surahs: 'Fussilat (47) – Al-Jathiyah (37)', pages: 20 },
  { juz: 26, name: 'Ha-Meem', surahs: 'Al-Ahqaf (1) – Az-Zariyat (30)', pages: 20 },
  { juz: 27, name: 'Qala Fama Khatbukum', surahs: 'Az-Zariyat (31) – Al-Hadid (29)', pages: 20 },
  { juz: 28, name: "Qad Sami'allah", surahs: 'Al-Mujadila (1) – At-Tahrim (12)', pages: 20 },
  { juz: 29, name: "Tabaraka'lladhi", surahs: 'Al-Mulk (1) – Al-Mursalat (50)', pages: 20 },
  { juz: 30, name: "Amma Yatasa'aloon", surahs: 'An-Naba (1) – An-Nas (6)', pages: 23 }
];

const RAMADAN_DAILY_REFLECTIONS = [
  { day: 1, title: 'Welcoming the Month of Mercy', ayah: 'شَهْرُ رَمَضَانَ الَّذِي أُنزِلَ فِيهِ الْقُرْآنُ هُدًى لِّلنَّاسِ', translation: 'The month of Ramadan in which was revealed the Quran, a guidance for the people (2:185).', wisdom: 'Renew your sincere intention. Open your heart to receiving divine guidance and spiritual cleansing.' },
  { day: 2, title: 'Purification Through Fasting', ayah: 'يَا أَيُّهَا الَّذِينَ آمَنُوا كُتِبَ عَلَيْكُمُ الصِّيَامُ كَمَا كُتِبَ عَلَى الَّذِينَ مِن قَبْلِكُمْ لَعَلَّكُمْ تَتَّقُونَ', translation: 'O you who have believed, decreed upon you is fasting so that you may attain Taqwa (2:183).', wisdom: 'Fasting is a shield against physical desires and a school for disciplining the soul.' },
  { day: 3, title: 'Power of Sincere Duas', ayah: 'وَإِذَا سَأَلَكَ عِبَادِي عَنِّي فَإِنِّي قَرِيبٌ ۖ أُجِيبُ دَعْوَةَ الدَّاعِ إِذَا دَعَانِ', translation: 'And when My servants ask you concerning Me, indeed I am near. I respond to the caller when he calls upon Me (2:186).', wisdom: 'Never underestimate a whisper in Sujud. Allah is nearer to you than your jugular vein.' },
  { day: 4, title: 'Gratitude & Moderation', ayah: 'وَكُلُوا وَاشْرَبُوا وَلَا تُسْرِفُوا ۚ إِنَّهُ لَا يُحِبُّ الْمُسْرِفِينَ', translation: 'And eat and drink, but be not excessive. Indeed, He likes not those who commit excess (7:31).', wisdom: 'True gratitude at Iftar is eating mindfully and sharing meals with those in need.' },
  { day: 5, title: 'Guarding the Tongue', ayah: 'وَقُولُوا لِلنَّاسِ حُسْنًا', translation: 'And speak to people good words (2:83).', wisdom: 'Fasting is not only from food and drink, but from backbiting, anger, and harsh speech.' },
  { day: 6, title: 'Befriending the Quran', ayah: 'إِنَّ هَٰذَا الْقُرْآنَ يَهْدِي لِلَّتِي هِيَ أَقْوَمُ', translation: 'Indeed, this Quran guides to that which is most suitable (17:9).', wisdom: 'Recite slowly with reflection (Tadabbur). Let the sacred words heal your heart.' },
  { day: 7, title: 'Patience in Adversity', ayah: 'إِنَّمَا يُوَفَّى الصَّابِرُونَ أَجْرَهُم بِغَيْرِ حِسَابٍ', translation: 'Indeed, the patient will be given their reward without account (39:10).', wisdom: 'Every moment of thirst and self-restraint earns unmeasured reward from Allah.' },
  { day: 8, title: 'Feeding the Hungry (Sadaqah)', ayah: 'وَيُطْعِمُونَ الطَّعَامَ عَلَىٰ حُبِّهِ مِسْكِينًا وَيَتِيمًا وَأَسِيرًا', translation: 'And they give food in spite of love for it to the needy, the orphan, and the captive (76:8).', wisdom: 'Sponsor an Iftar, share food with neighbors, and invite guests to break fast.' },
  { day: 9, title: 'Seeking Absolute Forgiveness', ayah: 'قُلْ يَا عِبَادِيَ الَّذِينَ أَسْرَفُوا عَلَىٰ أَنفُسِهِمْ لَا تَقْنَطُوا مِن رَّحْمَةِ اللَّهِ', translation: 'Say: O My servants who have transgressed against themselves, do not despair of the mercy of Allah (39:53).', wisdom: 'No mistake is larger than the mercy and forgiveness of Al-Ghaffar.' },
  { day: 10, title: 'Concluding the Ashra of Mercy', ayah: 'وَرَحْمَتِي وَسِعَتْ كُلَّ شَيْءٍ', translation: 'And My mercy encompasses all things (7:156).', wisdom: 'Praise Allah for completing the first ten days steeped in divine Rahmah.' },
  { day: 11, title: 'Entering the Ashra of Forgiveness', ayah: 'وَاسْتَغْفِرُوا اللَّهَ ۖ إِنَّ اللَّهَ غَفُورٌ رَّحِيمٌ', translation: 'And seek forgiveness of Allah. Indeed, Allah is Forgiving and Merciful (73:20).', wisdom: 'Turn to Allah with sincere Istighfar. He delights in the servant who returns.' },
  { day: 12, title: 'The Sweetness of Tahajjud', ayah: 'وَمِنَ اللَّيْلِ فَتَهَجَّدْ بِهِ نَافِلَةً لَّكَ', translation: 'And from part of the night, pray with it as additional worship for you (17:79).', wisdom: 'The prayer stood while the world sleeps carries unmatched serenity and light.' },
  { day: 13, title: 'Kinship & Family Ties', ayah: 'وَاتَّقُوا اللَّهَ الَّذِي تَسَاءَلُونَ بِهِ وَالْأَرْحَامَ', translation: 'And fear Allah through whom you ask one another, and the wombs (4:1).', wisdom: 'Reach out to family, heal strained ties, and bring warmth into your home.' },
  { day: 14, title: 'Tawakkul (Reliance on Allah)', ayah: 'وَمَن يَتَوَكَّلْ عَلَى اللَّهِ فَهُوَ حَسْبُهُ', translation: 'And whoever relies upon Allah — then He is sufficient for him (65:3).', wisdom: 'Place your worries, plans, and tomorrow into the care of Al-Wakil.' },
  { day: 15, title: 'Mid-Ramadan Checkpoint', ayah: 'فَاسْتَبِقُوا الْخَيْرَاتِ', translation: 'So race towards all that is good (2:148).', wisdom: 'Halfway through the blessed month! Re-energize your worship and elevate your focus.' },
  { day: 16, title: 'The Power of Glorification', ayah: 'فَسَبِّحْ بِحَمْدِ رَبِّكَ وَكُن مِّنَ السَّاجِدِينَ', translation: 'So glorify the praises of your Lord and be of those who prostrate (15:98).', wisdom: 'Keep your tongue moist with SubhanAllah, Alhamdulillah, and Salawat throughout the day.' },
  { day: 17, title: 'Day of Badr & Spiritual Victory', ayah: 'وَمَا النَّصْرُ إِلَّا مِنْ عِندِ اللَّهِ الْعَزِيزِ الْحَكِيمِ', translation: 'And victory is not except from Allah, the Exalted in Might, the Wise (3:126).', wisdom: 'Today marks the Battle of Badr (17 Ramadan). True victory begins by conquering the ego.' },
  { day: 18, title: 'Humility & Gentleness', ayah: 'وَعِبَادُ الرَّحْمَٰنِ الَّذِينَ يَمْشُونَ عَلَى الْأَرْضِ هَوْنًا', translation: 'And the servants of the Most Merciful are those who walk upon the earth humbly (25:63).', wisdom: 'Let fasting soften your speech, deepen your patience, and brighten your manners.' },
  { day: 19, title: 'Sincerity in Hidden Deeds', ayah: 'إِن تُبْدُوا الصَّدَقَاتِ فَنِعِمَّا هِيَ ۖ وَإِن تُخْفُوهَا وَتُؤْتُوهَا الْفُقَرَاءَ فَهُوَ خَيْرٌ لَّكُمْ', translation: 'If you disclose your charities, they are good; but if you conceal them and give them to the poor, it is better for you (2:271).', wisdom: 'Cultivate quiet acts of devotion known only to you and your Lord.' },
  { day: 20, title: 'Preparing for the Last 10 Nights', ayah: 'وَسَارِعُوا إِلَىٰ مَغْفِرَةٍ مِّن رَّبِّكُمْ وَجَنَّةٍ عَرْضُهَا السَّمَاوَاتُ وَالْأَرْضُ', translation: 'And hasten to forgiveness from your Lord and a Garden as wide as the heavens and earth (3:133).', wisdom: 'Tighten your belt as the Prophet ﷺ did — the crown jewels of Ramadan begin at sunset.' },
  { day: 21, title: 'First Odd Night (21st)', ayah: 'إِنَّا أَنزَلْنَاهُ فِي لَيْلَةِ الْقَدْرِ', translation: 'Indeed, We sent the Quran down during the Night of Decree (97:1).', wisdom: 'Seek Laylatul Qadr tonight through unhurried prayer, Quran, and heartfelt Du’a.' },
  { day: 22, title: 'Deliverance from the Fire', ayah: 'رَبَّنَا اصْرِفْ عَنَّا عَذَابَ جَهَنَّمَ', translation: 'Our Lord, avert from us the punishment of Hell (25:65).', wisdom: 'Ask Allah for freedom from the Fire for yourself, your parents, and your loved ones.' },
  { day: 23, title: 'Second Odd Night (23rd)', ayah: 'لَيْلَةُ الْقَدْرِ خَيْرٌ مِّنْ أَلْفِ شَهْرٍ', translation: 'The Night of Decree is better than a thousand months (97:3).', wisdom: 'One sincere night of worship outweighs over 83 years of continuous devotion.' },
  { day: 24, title: "I'tikaf & Sacred Solitude", ayah: 'وَأَنتُمْ عَاكِفُونَ فِي الْمَسَاجِدِ', translation: 'While you are in I’tikaf (devotional retreat) in the mosques (2:187).', wisdom: 'Silence distractions and dedicate unhurried hours solely to Allah.' },
  { day: 25, title: 'Third Odd Night (25th)', ayah: 'تَنَزَّلُ الْمَلَائِكَةُ وَالرُّوحُ فِيهَا بِإِذْنِ رَبِّهِم مِّن كُلِّ أَمْرٍ', translation: 'The angels and the Spirit descend therein by permission of their Lord for every matter (97:4).', wisdom: 'Angels fill the night with peace. Whisper your deepest hopes and repentance.' },
  { day: 26, title: 'Purifying the Heart of Rancor', ayah: 'رَبَّنَا اغْفِرْ لَنَا وَلِإِخْوَانِنَا الَّذِينَ سَبَقُونَا بِالْإِيمَانِ وَلَا تَجْعَلْ فِي قُلُوبِنَا غِلًّا', translation: 'Our Lord, forgive us and our brothers who preceded us in faith and place no resentment in our hearts (59:10).', wisdom: 'Forgive others tonight so Allah covers you with His pardoning grace.' },
  { day: 27, title: 'Fourth Odd Night (27th)', ayah: 'سَلَامٌ هِيَ حَتَّىٰ مَطْلَعِ الْفَجْرِ', translation: 'Peace it is until the emergence of dawn (97:5).', wisdom: "Repeat earnestly: 'Allahumma innaka 'Afuwwun tuhibbul-'afwa fa'fu 'anni.'" },
  { day: 28, title: 'Fulfilling Zakat al-Fitr', ayah: 'قَدْ أَفْلَحَ مَن تَزَكَّىٰ ۝ وَذَكَرَ اسْمَ رَبِّهِ فَصَلَّىٰ', translation: 'He has certainly succeeded who purifies himself, remembers the name of his Lord, and prays (87:14-15).', wisdom: 'Ensure Zakat al-Fitr is distributed before Eid prayer so every family celebrates in dignity.' },
  { day: 29, title: 'Fifth Odd Night (29th)', ayah: 'وَلِتُكَبِّرُوا اللَّهَ عَلَىٰ مَا هَدَاكُمْ وَلَعَلَّكُمْ تَشْكُرُونَ', translation: 'And to glorify Allah for that to which He has guided you, and perhaps you will be grateful (2:185).', wisdom: 'Strive with excellence until the final sunset of the sacred month.' },
  { day: 30, title: 'Gratitude & Farewell to Ramadan', ayah: 'قُلْ بِفَضْلِ اللَّهِ وَبِرَحْمَتِهِ فَبِذَٰلِكَ فَلْيَفْرَحُوا', translation: 'Say: In the bounty of Allah and in His mercy — in that let them rejoice (10:58).', wisdom: 'Taqabbal Allahu Minna Wa Minkum! Carry Ramadan’s habits into the 6 days of Shawwal.' }
];

const ALL_RAMADAN_DUAS: RamadanDua[] = [
  {
    id: 'hilal_sighting_dua',
    category: 'general',
    categoryLabel: 'Crescent Moon (Hilal)',
    title: 'Du’a Upon Sighting the Ramadan Crescent',
    arabic: 'اللَّهُ أَكْبَرُ، اللَّهُمَّ أَهِلَّهُ عَلَيْنَا بِالْأَمْنِ وَالْإِيمَانِ، وَالسَّلَامَةِ وَالْإِسْلَامِ، رَبِّي وَرَبُّكَ اللَّهُ',
    transliteration: "Allāhu Akbar, Allāhumma ahillahu 'alaynā bil-amni wal-īmān, was-salāmati wal-Islām, Rabbī wa Rabbukallāh.",
    english: 'Allah is the Greatest! O Allah, let this crescent rise over us with security, faith, safety, and Islam. My Lord and your Lord is Allah.',
    source: 'Jami` at-Tirmidhi (3451)'
  },
  {
    id: 'suhoor_intention',
    category: 'suhoor',
    categoryLabel: 'Suhoor & Intention',
    title: 'Niyyah for Fasting Ramadan',
    arabic: 'نَوَيْتُ صَوْمَ غَدٍ عَنْ أَدَاءِ فَرْضِ شَهْرِ رَمَضَانَ هٰذِهِ السَّنَةِ لِلّٰهِ تَعَالَى',
    transliteration: 'Nawaytu ṣawma ghadin ‘an adā’i farḍi shahri Ramaḍāna hādhihis-sanati lillāhi ta‘ālā.',
    english: 'I intend to observe tomorrow’s obligatory fast of the month of Ramadan this year solely for Allah Almighty.',
    source: 'Prophetic Fiqh Tradition (Heart Intention)'
  },
  {
    id: 'iftar_sunnah_1',
    category: 'iftar',
    categoryLabel: 'Breaking the Fast (Iftar)',
    title: 'Authentic Iftar Supplication',
    arabic: 'ذَهَبَ الظَّمَأُ وَابْتَلَّتِ الْعُرُوقُ، وَثَبَتَ الْأَجْرُ إِنْ شَاءَ اللَّهُ',
    transliteration: "Dhahaba adh-dhama'u wabtallatil-'urooqu wa thabatal-ajru in shā' Allāh.",
    english: 'The thirst has vanished, the veins are moistened, and the reward is firmly established, if Allah wills.',
    source: 'Sunan Abi Dawud (2357)'
  },
  {
    id: 'iftar_sunnah_2',
    category: 'iftar',
    categoryLabel: 'Breaking the Fast (Iftar)',
    title: 'Iftar Gratitude Supplication',
    arabic: 'اللَّهُمَّ إِنِّي لَكَ صُمْتُ، وَبِكَ آمَنْتُ، وَعَلَى رِزْقِكَ أَفْطَرْتُ',
    transliteration: "Allāhumma innī laka ṣumtu, wa bika āmantu, wa 'alā rizqika afṭartu.",
    english: 'O Allah, I fasted for You, I believe in You, and with Your provision I break my fast.',
    source: 'Sunan Abi Dawud (2358)'
  },
  {
    id: 'guest_iftar_dua',
    category: 'iftar',
    categoryLabel: 'Breaking the Fast (Iftar)',
    title: 'Du’a for Whoever Hosts or Feeds You Iftar',
    arabic: 'أَفْطَرَ عِنْدَكُمُ الصَّائِمُونَ، وَأَكَلَ طَعَامَكُمُ الْأَبْرَارُ، وَصَلَّتْ عَلَيْكُمُ الْمَلَائِكَةُ',
    transliteration: "Afṭara 'indakumuṣ-ṣā'imūn, wa akala ṭa'āmakumul-abrār, wa ṣallat 'alaykumul-malā'ikah.",
    english: 'May fasting people break their fast with you, may the righteous eat your food, and may the angels send blessings upon you.',
    source: 'Sunan Abi Dawud (3854)'
  },
  {
    id: 'ashra_1_mercy',
    category: 'ashra',
    categoryLabel: '1st Ashra (Days 1–10 · Rahmah)',
    title: 'Supplication for Divine Mercy',
    arabic: 'رَبِّ اغْفِرْ وَارْحَمْ وَأَنْتَ خَيْرُ الرَّاحِمِينَ',
    transliteration: 'Rabbigh-fir war-ḥam wa Anta Khayrur-Rāḥimīn.',
    english: 'My Lord, forgive and have mercy, for You are the Best of those who show mercy.',
    source: "Surah Al-Mu'minun (23:118)"
  },
  {
    id: 'ashra_2_forgiveness',
    category: 'ashra',
    categoryLabel: '2nd Ashra (Days 11–20 · Maghfirah)',
    title: 'Supplication for Forgiveness',
    arabic: 'أَسْتَغْفِرُ اللَّهَ رَبِّي مِنْ كُلِّ ذَنْبٍ وَأَتُوبُ إِلَيْهِ',
    transliteration: 'Astaghfirullāha Rabbī min kulli dhambin wa atūbu ilayh.',
    english: 'I seek forgiveness from Allah, my Lord, for every sin and turn to Him in repentance.',
    source: 'Classical Istighfar Formula'
  },
  {
    id: 'ashra_3_protection',
    category: 'ashra',
    categoryLabel: '3rd Ashra (Days 21–30 · Nijat)',
    title: 'Supplication for Refuge from the Fire',
    arabic: 'اللَّهُمَّ أَجِرْنَا مِنَ النَّارِ، يَا مُجِيرُ يَا مُجِيرُ يَا مُجِيرُ',
    transliteration: 'Allāhumma ajirnā minan-nār, yā Mujīru yā Mujīru yā Mujīr.',
    english: 'O Allah, protect us and deliver us from the Hellfire, O Protector, O Deliverer.',
    source: 'Prophetic Supplication'
  },
  {
    id: 'laylatul_qadr_dua',
    category: 'laylatul_qadr',
    categoryLabel: 'Laylatul Qadr',
    title: 'Chief Du’a Taught to Aisha (RA)',
    arabic: 'اللَّهُمَّ إِنَّكَ عَفُوٌّ تُحِبُّ الْعَفْوَ فَاعْفُ عَنِّي',
    transliteration: "Allāhumma innaka 'Afuwwun tuḥibbul-'afwa fa'fu 'annī.",
    english: 'O Allah, You are Most Pardoning and love to pardon, so pardon me.',
    source: 'Jami` at-Tirmidhi (3513)'
  },
  {
    id: 'taraweeh_qunoot',
    category: 'taraweeh',
    categoryLabel: 'Taraweeh & Witr',
    title: 'Du’a al-Qunoot in Witr Prayer',
    arabic: 'اللَّهُمَّ اهْدِنَا فِيمَنْ هَدَيْتَ، وَعَافِنَا فِيمَنْ عَافَيْتَ، وَتَوَلَّنَا فِيمَنْ تَوَلَّيْتَ، وَبَارِكْ لَنَا فِيمَا أَعْطَيْتَ، وَقِنَا شَرَّ مَا قَضَيْتَ',
    transliteration: "Allāhummahdinā fīman hadayt, wa 'āfinā fīman 'āfayt, wa tawallanā fīman tawallayt, wa bārik lanā fīmā a'ṭayt, wa qinā sharra mā qaḍayt.",
    english: 'O Allah, guide us among those You have guided, grant us well-being among those You have healed, take us into Your care among those You have cared for, bless us in what You have given, and protect us from the evil of what You have decreed.',
    source: 'Sunan Abi Dawud (1425)'
  },
  {
    id: 'khatam_quran_dua',
    category: 'taraweeh',
    categoryLabel: 'Khatam al-Quran',
    title: 'Du’a Upon Completing the Quran',
    arabic: 'اللَّهُمَّ ارْحَمْنِي بِالْقُرْآنِ وَاجْعَلْهُ لِي إِمَامًا وَنُورًا وَهُدًى وَرَحْمَةً',
    transliteration: 'Allāhummar-ḥamnī bil-Qur’ān, waj‘alhu lī imāman wa nūran wa hudan wa raḥmah.',
    english: 'O Allah, have mercy on me through the Quran, and make it for me a leader, a light, a guidance, and a mercy.',
    source: 'Classical Khatam Supplication'
  },
  {
    id: 'eid_takbirat',
    category: 'eid',
    categoryLabel: 'Eid al-Fitr Celebration',
    title: 'Takbirat of Eid al-Fitr',
    arabic: 'اللَّهُ أَكْبَرُ اللَّهُ أَكْبَرُ لَا إِلَهَ إِلَّا اللَّهُ، وَاللَّهُ أَكْبَرُ اللَّهُ أَكْبَرُ وَلِلَّهِ الْحَمْدُ',
    transliteration: 'Allāhu Akbar, Allāhu Akbar, Lā ilāha illallāh, wallāhu Akbar, Allāhu Akbar, wa lillāhil-ḥamd.',
    english: 'Allah is the Greatest, Allah is the Greatest, there is no deity worthy of worship except Allah; Allah is the Greatest, Allah is the Greatest, and all praise belongs to Allah.',
    source: 'Sunnah on Night & Morning of Eid'
  },
  {
    id: 'fasting_shield_dua',
    category: 'general',
    categoryLabel: 'Patience & Self-Control',
    title: 'Response When Provoked While Fasting',
    arabic: 'إِنِّي صَائِمٌ، إِنِّي صَائِمٌ',
    transliteration: "Innī ṣā'imun, innī ṣā'im.",
    english: 'Indeed I am fasting, indeed I am fasting.',
    source: 'Sahih al-Bukhari (1894)'
  }
];

const CONTINUOUS_DHIKR_PROMPTS = [
  'SubhanAllahi wa bihamdihi · SubhanAllahil-Azim — light on the tongue, heavy on the Scale.',
  'Pause for 10 seconds and say Astaghfirullah al-Azim wa atubu ilayh.',
  'Suhoor & Sawm reminder: guard your eyes, soften your voice, and protect your peace.',
  'Send Salawat upon the Prophet ﷺ: Allahumma salli wa sallim ‘ala Nabiyyina Muhammad.',
  'Remember your loved ones in silent Du’a — the fasted servant’s prayer is heard.',
  'Hydrate tonight between Iftar & Suhoor and recite at least 4 pages of Quran after each prayer.',
  'Allahumma innaka ‘Afuwwun tuhibbul-‘afwa fa‘fu ‘anni — repeat this throughout your day.'
];

const TASBIH_PRESETS = [
  { id: 'istighfar', label: 'Astaghfirullah', ar: 'أَسْتَغْفِرُ اللَّهَ', target: 100 },
  { id: 'subhanallah', label: 'SubhanAllahi wa bihamdihi', ar: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ', target: 100 },
  { id: 'afuwwun', label: "Allahumma innaka 'Afuwwun", ar: 'اللَّهُمَّ إِنَّكَ عَفُوٌّ تُحِبُّ الْعَفْوَ فَاعْفُ عَنِّي', target: 33 },
  { id: 'salawat', label: 'Salawat upon the Prophet ﷺ', ar: 'اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَى نَبِيِّنَا مُحَمَّدٍ', target: 100 },
  { id: 'tahlil', label: 'La ilaha illallah', ar: 'لَا إِلَهَ إِلَّا اللَّهُ', target: 100 }
];

export default function RamadanHub({
  currentTime,
  prayerData,
  addHasanat,
  onExitRamadanMode,
  showGoldenParticles = true
}: RamadanHubProps) {
  const navigate = useNavigate();

  const liveRamadanStatus = useMemo(() => getRamadanStatus(currentTime), [currentTime]);

  const [ramadanDay, setRamadanDay] = useState<number>(() => {
    const status = getRamadanStatus(currentTime);
    if (status.isActualRamadan) return status.ramadanDay;
    const saved = Number(localStorage.getItem('ramadan-current-day') || '1');
    return saved >= 1 && saved <= 30 ? saved : 1;
  });

  // Sync automatically if calendar crosses midnight during real Ramadan
  useEffect(() => {
    if (liveRamadanStatus.isActualRamadan) {
      setRamadanDay(liveRamadanStatus.ramadanDay);
      localStorage.setItem('ramadan-current-day', String(liveRamadanStatus.ramadanDay));
    }
  }, [liveRamadanStatus.isActualRamadan, liveRamadanStatus.ramadanDay]);

  const [activeTab, setActiveTab] = useState<HubTab>('tracker');

  // 30-day Fast & Qada calendar matrix
  const [fastCalendar, setFastCalendar] = useState<Record<number, FastDayStatus>>(() => {
    try {
      const saved = localStorage.getItem('ramadan_30day_fast_status');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  // Laylatul Qadr 1,000-Month Multiplier Calculator
  const [calcDeeds, setCalcDeeds] = useState({
    rakats: 8,
    sadaqah: 10,
    quranPages: 4,
    dhikrCount: 100
  });

  const [selectedDuaCat, setSelectedDuaCat] = useState<string>('all');
  const [copiedDuaId, setCopiedDuaId] = useState<string | null>(null);

  // Interactive Tasbih Counter
  const [tasbihPresetIdx, setTasbihPresetIdx] = useState<number>(0);
  const [tasbihCount, setTasbihCount] = useState<number>(() => {
    return Number(localStorage.getItem('ramadan_tasbih_count') || '0');
  });

  // Khatam Al-Quran State
  const [khatamSpeed, setKhatamSpeed] = useState<1 | 2 | 3>(() => {
    return Number(localStorage.getItem('ramadan_khatam_speed') || '1') as 1 | 2 | 3;
  });
  const [completedJuzMap, setCompletedJuzMap] = useState<Record<number, boolean>>(() => {
    try {
      const saved = localStorage.getItem('ramadan_completed_juz');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });
  const [dailyPrayerPagesDone, setDailyPrayerPagesDone] = useState<Record<string, boolean>>(() => {
    try {
      const saved = localStorage.getItem(`ramadan_prayer_pages_day_${ramadanDay}`);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  // Laylatul Qadr checklist state
  const [laylatulChecks, setLaylatulChecks] = useState<Record<string, boolean>>(() => {
    try {
      const saved = localStorage.getItem(`ramadan_laylatul_checks_day_${ramadanDay}`);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  // Hydration 8-Glass Tracker State
  const [hydrationGlasses, setHydrationGlasses] = useState<number>(() => {
    const saved = localStorage.getItem(`ramadan_hydration_day_${ramadanDay}`);
    return saved ? Number(saved) : 0;
  });

  // Sunnah Dates Count eaten at Iftar
  const [datesCount, setDatesCount] = useState<number>(() => {
    const saved = localStorage.getItem(`ramadan_dates_day_${ramadanDay}`);
    return saved ? Number(saved) : 3;
  });

  // Continuous Dhikr & Ramadan Background Alarms State
  const [enableContinuousReminders, setEnableContinuousReminders] = useState<boolean>(() => {
    return localStorage.getItem('ramadan_continuous_reminders') === 'true';
  });
  const [reminderIntervalMinutes, setReminderIntervalMinutes] = useState<number>(() => {
    return Number(localStorage.getItem('ramadan_reminder_interval') || '30');
  });
  const [chimeSoundEnabled, setChimeSoundEnabled] = useState<boolean>(() => {
    return localStorage.getItem('ramadan_chime_sound') !== 'false';
  });
  const [ramadanAlarmsEnabled, setRamadanAlarmsEnabled] = useState<boolean>(() => {
    return localStorage.getItem('ramadan_alarms_enabled') !== 'false';
  });
  const [suhoorAlertEnabled, setSuhoorAlertEnabled] = useState<boolean>(() => {
    return localStorage.getItem('ramadan_suhoor_alert') !== 'false';
  });
  const [iftarDuaAlertEnabled, setIftarDuaAlertEnabled] = useState<boolean>(() => {
    return localStorage.getItem('ramadan_iftar_dua_alert') !== 'false';
  });
  const [taraweehAlertEnabled, setTaraweehAlertEnabled] = useState<boolean>(() => {
    return localStorage.getItem('ramadan_taraweeh_alert') !== 'false';
  });
  const [reminderToast, setReminderToast] = useState<string | null>(null);

  // Taraweeh Rakat Counter (8 or 20 mode)
  const [taraweehMaxRakats, setTaraweehMaxRakats] = useState<number>(() => {
    return Number(localStorage.getItem('ramadan_taraweeh_target') || '20');
  });
  const [currentTaraweehRakats, setCurrentTaraweehRakats] = useState<number>(() => {
    const saved = localStorage.getItem(`ramadan_taraweeh_rakats_day_${ramadanDay}`);
    return saved ? Number(saved) : 0;
  });
  const [witrPrayed, setWitrPrayed] = useState<boolean>(() => {
    return localStorage.getItem(`ramadan_witr_day_${ramadanDay}`) === 'true';
  });

  // Zakat al-Fitr, Fidyah & Zakat al-Mal Calculator
  const [familyMembersCount, setFamilyMembersCount] = useState<number>(() => {
    return Number(localStorage.getItem('ramadan_family_members') || '4');
  });
  const [costPerPerson, setCostPerPerson] = useState<number>(() => {
    return Number(localStorage.getItem('ramadan_fitr_rate') || '12');
  });
  const [zakatFitrPaid, setZakatFitrPaid] = useState<boolean>(() => {
    return localStorage.getItem('ramadan_zakat_fitr_paid') === 'true';
  });
  const [fidyahDaysMissed, setFidyahDaysMissed] = useState<number>(0);
  const [eligibleWealth, setEligibleWealth] = useState<number>(5000);

  const [logs, setLogs] = useState<DailyLog>(() => {
    try {
      const saved = localStorage.getItem(`sanctuary_ramadan_log_day_${ramadanDay}`);
      return saved ? { ...EMPTY_LOG, ...JSON.parse(saved) } : EMPTY_LOG;
    } catch {
      return EMPTY_LOG;
    }
  });

  // Sync per-day states when ramadanDay changes
  useEffect(() => {
    try {
      const saved = localStorage.getItem(`sanctuary_ramadan_log_day_${ramadanDay}`);
      setLogs(saved ? { ...EMPTY_LOG, ...JSON.parse(saved) } : EMPTY_LOG);
    } catch {
      setLogs(EMPTY_LOG);
    }

    try {
      const savedPages = localStorage.getItem(`ramadan_prayer_pages_day_${ramadanDay}`);
      setDailyPrayerPagesDone(savedPages ? JSON.parse(savedPages) : {});
    } catch {
      setDailyPrayerPagesDone({});
    }

    const savedRakats = localStorage.getItem(`ramadan_taraweeh_rakats_day_${ramadanDay}`);
    setCurrentTaraweehRakats(savedRakats ? Number(savedRakats) : 0);

    setWitrPrayed(localStorage.getItem(`ramadan_witr_day_${ramadanDay}`) === 'true');

    const savedHydration = localStorage.getItem(`ramadan_hydration_day_${ramadanDay}`);
    setHydrationGlasses(savedHydration ? Number(savedHydration) : 0);

    const savedDates = localStorage.getItem(`ramadan_dates_day_${ramadanDay}`);
    setDatesCount(savedDates ? Number(savedDates) : 3);

    try {
      const savedLaylatul = localStorage.getItem(`ramadan_laylatul_checks_day_${ramadanDay}`);
      setLaylatulChecks(savedLaylatul ? JSON.parse(savedLaylatul) : {});
    } catch {
      setLaylatulChecks({});
    }
  }, [ramadanDay]);

  const playLocalChime = useCallback(
    (chimeType: 'bell' | 'suhoor' | 'iftar' | 'deed' | 'water' = 'deed') => {
      if (!chimeSoundEnabled) return;
      try {
        const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
        if (!AudioCtx) return;
        const ctx = new AudioCtx();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'sine';
        if (chimeType === 'iftar') {
          osc.frequency.setValueAtTime(523.25, ctx.currentTime);
          osc.frequency.exponentialRampToValueAtTime(783.99, ctx.currentTime + 0.3);
        } else if (chimeType === 'suhoor') {
          osc.frequency.setValueAtTime(440.0, ctx.currentTime);
          osc.frequency.exponentialRampToValueAtTime(659.25, ctx.currentTime + 0.25);
        } else if (chimeType === 'water') {
          osc.frequency.setValueAtTime(600, ctx.currentTime);
          osc.frequency.exponentialRampToValueAtTime(800, ctx.currentTime + 0.1);
        } else {
          osc.frequency.setValueAtTime(659.25, ctx.currentTime);
          osc.frequency.exponentialRampToValueAtTime(880.0, ctx.currentTime + 0.15);
        }

        gain.gain.setValueAtTime(0.14, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.5);
      } catch {}
    },
    [chimeSoundEnabled]
  );

  // Real continuous Dhikr & mindfulness loop when enabled
  useEffect(() => {
    if (!enableContinuousReminders) return;
    const intervalMs = Math.max(15, reminderIntervalMinutes) * 60 * 1000;

    const timer = setInterval(() => {
      const idx = Math.floor(Date.now() / intervalMs) % CONTINUOUS_DHIKR_PROMPTS.length;
      const prompt = CONTINUOUS_DHIKR_PROMPTS[idx];
      playLocalChime('bell');
      setReminderToast(prompt);
      setTimeout(() => setReminderToast(null), 5000);
      void notificationService.notify('🌙 Ramadan Mindfulness Reminder', prompt, 'hadith', '/#/ramadan');
    }, intervalMs);

    return () => clearInterval(timer);
  }, [enableContinuousReminders, reminderIntervalMinutes, playLocalChime]);

  const syncRamadanAlarmSchedule = useCallback(() => {
    const fmt = (d: Date) =>
      `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
    const timesMap: Record<string, string> = prayerData
      ? {
          Fajr: fmt(prayerData.fajr),
          Maghrib: fmt(prayerData.maghrib),
          Isha: fmt(prayerData.isha)
        }
      : { Fajr: '05:15', Maghrib: '18:30', Isha: '19:50' };

    void notificationService.scheduleRamadanNotifications(timesMap, true);
  }, [prayerData]);

  const handleExitRamadan = () => {
    localStorage.setItem('force-ramadan-mode', 'false');
    if (liveRamadanStatus.isActualRamadan) {
      localStorage.setItem('sanctuary_ramadan_exited_year', String(liveRamadanStatus.currentHijriYear));
    }
    window.dispatchEvent(new CustomEvent('ramadan_mode_updated'));
    if (onExitRamadanMode) {
      onExitRamadanMode();
    }
  };

  const changeDay = (dir: 'prev' | 'next') => {
    let nextDay = ramadanDay;
    if (dir === 'prev' && ramadanDay > 1) nextDay = ramadanDay - 1;
    if (dir === 'next' && ramadanDay < 30) nextDay = ramadanDay + 1;
    setRamadanDay(nextDay);
    localStorage.setItem('ramadan-current-day', String(nextDay));
  };

  const fastingProgress = useMemo(() => {
    const timesRecord: Record<string, string> = {};
    if (prayerData) {
      const fmt = (d: Date) =>
        `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
      timesRecord.Fajr = fmt(prayerData.fajr);
      timesRecord.Maghrib = fmt(prayerData.maghrib);
      timesRecord.Isha = fmt(prayerData.isha);
    }
    return calculateFastingProgress(timesRecord, currentTime);
  }, [prayerData, currentTime]);

  const tahajjudInfo = useMemo(() => {
    if (!prayerData) return calculateTahajjudTimings();
    const fmt = (d: Date) =>
      `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
    return calculateTahajjudTimings(fmt(prayerData.maghrib), fmt(prayerData.fajr));
  }, [prayerData]);

  const handleSpeak = (text: string, langCode: string) => {
    const lang = langCode.toLowerCase().startsWith('ar') ? 'ar' : 'en';
    VoiceService.speak(text, lang, 'ramadan-hub-speak');
  };

  const handleCopyDua = (dua: RamadanDua) => {
    const full = `${dua.arabic}\n\n${dua.transliteration}\n\n"${dua.english}"\n\n— ${dua.source}`;
    navigator.clipboard.writeText(full);
    setCopiedDuaId(dua.id);
    setTimeout(() => setCopiedDuaId(null), 2500);
  };

  const toggleLog = (key: keyof DailyLog) => {
    const newLogs = { ...logs, [key]: !logs[key] };
    setLogs(newLogs);
    localStorage.setItem(`sanctuary_ramadan_log_day_${ramadanDay}`, JSON.stringify(newLogs));

    if (newLogs[key]) {
      playLocalChime('deed');
      if (addHasanat) addHasanat(10);
      if (key === 'fasting') {
        const nextCal = { ...fastCalendar, [ramadanDay]: 'fasted' as FastDayStatus };
        setFastCalendar(nextCal);
        localStorage.setItem('ramadan_30day_fast_status', JSON.stringify(nextCal));
      }
    }
  };

  const cycleFastDay = (day: number) => {
    const current = fastCalendar[day] || 'unmarked';
    const next: FastDayStatus =
      current === 'unmarked' ? 'fasted' : current === 'fasted' ? 'qada' : 'unmarked';
    const updated = { ...fastCalendar, [day]: next };
    setFastCalendar(updated);
    localStorage.setItem('ramadan_30day_fast_status', JSON.stringify(updated));
    if (next === 'fasted') {
      playLocalChime('deed');
      if (addHasanat) addHasanat(15);
    }
  };

  const fastedDaysTotal = Object.values(fastCalendar).filter((v) => v === 'fasted').length;
  const qadaDaysTotal = Object.values(fastCalendar).filter((v) => v === 'qada').length;

  const toggleJuzComplete = (juzNum: number) => {
    const nextMap = { ...completedJuzMap, [juzNum]: !completedJuzMap[juzNum] };
    setCompletedJuzMap(nextMap);
    localStorage.setItem('ramadan_completed_juz', JSON.stringify(nextMap));
    playLocalChime('deed');
    if (!completedJuzMap[juzNum] && addHasanat) {
      addHasanat(25);
    }
  };

  const toggleDailyPrayerPage = (prayer: string) => {
    const next = { ...dailyPrayerPagesDone, [prayer]: !dailyPrayerPagesDone[prayer] };
    setDailyPrayerPagesDone(next);
    localStorage.setItem(`ramadan_prayer_pages_day_${ramadanDay}`, JSON.stringify(next));
    if (next[prayer]) {
      playLocalChime('deed');
      if (addHasanat) addHasanat(10);
    }
  };

  const completedJuzCount = Object.values(completedJuzMap).filter(Boolean).length;

  const toggleLaylatulCheck = (key: string) => {
    const next = { ...laylatulChecks, [key]: !laylatulChecks[key] };
    setLaylatulChecks(next);
    localStorage.setItem(`ramadan_laylatul_checks_day_${ramadanDay}`, JSON.stringify(next));
    if (next[key]) {
      playLocalChime('deed');
      if (addHasanat) addHasanat(20);
    }
  };

  const addHydrationGlass = () => {
    const next = Math.min(8, hydrationGlasses + 1);
    setHydrationGlasses(next);
    localStorage.setItem(`ramadan_hydration_day_${ramadanDay}`, String(next));
    playLocalChime('water');
    if (addHasanat) addHasanat(5);
  };

  const resetHydration = () => {
    setHydrationGlasses(0);
    localStorage.setItem(`ramadan_hydration_day_${ramadanDay}`, '0');
  };

  const incrementTaraweeh = (step: number = 2) => {
    const next = Math.min(taraweehMaxRakats, Math.max(0, currentTaraweehRakats + step));
    setCurrentTaraweehRakats(next);
    localStorage.setItem(`ramadan_taraweeh_rakats_day_${ramadanDay}`, String(next));
    playLocalChime('deed');
    if (addHasanat && next > currentTaraweehRakats) {
      addHasanat(10);
    }
    if (next >= taraweehMaxRakats && !logs.taraweeh) {
      toggleLog('taraweeh');
    }
  };

  const toggleWitr = () => {
    const next = !witrPrayed;
    setWitrPrayed(next);
    localStorage.setItem(`ramadan_witr_day_${ramadanDay}`, String(next));
    if (next) {
      playLocalChime('deed');
      if (addHasanat) addHasanat(15);
    }
  };

  const toggleZakatPaid = () => {
    const next = !zakatFitrPaid;
    setZakatFitrPaid(next);
    localStorage.setItem('ramadan_zakat_fitr_paid', String(next));
    if (next) {
      playLocalChime('iftar');
      if (addHasanat) addHasanat(50);
    }
  };

  const toggleContinuousReminders = () => {
    const next = !enableContinuousReminders;
    setEnableContinuousReminders(next);
    localStorage.setItem('ramadan_continuous_reminders', String(next));
    if (next) {
      void notificationService.requestPermission();
      playLocalChime('bell');
      setReminderToast(`Continuous Dhikr reminders active every ${reminderIntervalMinutes} mins.`);
      setTimeout(() => setReminderToast(null), 4000);
    }
  };

  const incrementTasbih = () => {
    const next = tasbihCount + 1;
    setTasbihCount(next);
    localStorage.setItem('ramadan_tasbih_count', String(next));
    if ('vibrate' in navigator) {
      try {
        navigator.vibrate(next % 33 === 0 ? [35, 30, 35] : 15);
      } catch {}
    }
    if (next % 33 === 0) {
      playLocalChime('deed');
      if (addHasanat) addHasanat(15);
    } else if (addHasanat) {
      addHasanat(1);
    }
  };

  const currentAshra = ramadanDay <= 10 ? 1 : ramadanDay <= 20 ? 2 : 3;
  const currentAshraLabel =
    currentAshra === 1
      ? '1st Ashra · Mercy (Rahmah)'
      : currentAshra === 2
      ? '2nd Ashra · Forgiveness (Maghfirah)'
      : '3rd Ashra · Emancipation (Nijat)';

  const isTonightOddNight = [20, 21, 22, 23, 24, 25, 26, 27, 28, 29].includes(ramadanDay) && (ramadanDay % 2 === 1 || [20, 22, 24, 26, 28].includes(ramadanDay));
  const currentReflection = RAMADAN_DAILY_REFLECTIONS[(ramadanDay - 1) % RAMADAN_DAILY_REFLECTIONS.length];
  const pagesPerPrayer = khatamSpeed * 4;
  const activeTasbihPreset = TASBIH_PRESETS[tasbihPresetIdx];

  const filteredDuas = ALL_RAMADAN_DUAS.filter((d) => {
    if (selectedDuaCat === 'all') return true;
    return d.category === selectedDuaCat;
  });

  const completedTodayDeedsCount = Object.values(logs).filter(Boolean).length;

  return (
    <motion.div
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative text-slate-100 space-y-8 pb-10"
    >
      {showGoldenParticles && (
        <RamadanGoldenParticles active={liveRamadanStatus.isRamadanActive} />
      )}
      {/* Dynamic Toast for Reminders */}
      <AnimatePresence>
        {reminderToast && (
          <motion.div
            initial={{ opacity: 0, y: -24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            className="fixed top-6 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-xl bg-amber-400 text-slate-950 font-bold text-xs shadow-2xl flex items-center gap-2.5 max-w-md"
          >
            <BellRing size={15} className="shrink-0" />
            <span>{reminderToast}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ROW 1: Open Editorial Header & Stage Controls */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 pb-6 border-b border-white/10">
        <div className="flex items-start gap-4">
          <div className="w-11 h-11 rounded-full bg-amber-500/15 border border-amber-400/25 flex items-center justify-center text-amber-300 shrink-0 mt-0.5">
            <Moon size={20} className="fill-amber-300/20" />
          </div>
          <div className="space-y-1">
            <p className="text-xs font-semibold text-amber-300">
              {liveRamadanStatus.isActualRamadan
                ? `Live Ramadan ${liveRamadanStatus.currentHijriYear} AH`
                : `Preview Mode · Auto-activates 1 Ramadan ${liveRamadanStatus.currentHijriYear} AH`}{' '}
              · {currentAshraLabel}
            </p>
            <h2 className="text-2xl md:text-3xl font-black text-white tracking-tight">
              Blessed Ramadan Sanctuary
            </h2>
          </div>
        </div>

        {/* Ramadan Day Switcher & Actions */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-1 border border-white/10 rounded-xl px-1 py-1">
            <button
              type="button"
              onClick={() => changeDay('prev')}
              disabled={ramadanDay <= 1}
              className="min-w-[40px] min-h-[40px] p-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/5 disabled:opacity-20 disabled:pointer-events-none transition-colors cursor-pointer flex items-center justify-center"
              title="Previous Ramadan Day"
            >
              <ChevronLeft size={17} />
            </button>
            <div className="px-3 text-center min-w-[116px]">
              <p className="text-[11px] font-semibold text-amber-400">
                {ramadanDay >= 21 ? 'Last 10 Nights' : 'Holy Month'}
              </p>
              <p className="text-sm font-bold text-white tabular-nums">Day {ramadanDay} of 30</p>
            </div>
            <button
              type="button"
              onClick={() => changeDay('next')}
              disabled={ramadanDay >= 30}
              className="min-w-[40px] min-h-[40px] p-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/5 disabled:opacity-20 disabled:pointer-events-none transition-colors cursor-pointer flex items-center justify-center"
              title="Next Ramadan Day"
            >
              <ChevronRight size={17} />
            </button>
          </div>

          {liveRamadanStatus.isActualRamadan && ramadanDay !== liveRamadanStatus.ramadanDay && (
            <button
              type="button"
              onClick={() => setRamadanDay(liveRamadanStatus.ramadanDay)}
              className="min-h-[44px] px-3.5 py-2 rounded-xl bg-white/[0.06] hover:bg-white/10 text-amber-300 text-xs font-bold cursor-pointer transition-colors"
            >
              Today (Day {liveRamadanStatus.ramadanDay})
            </button>
          )}

          <button
            type="button"
            onClick={toggleContinuousReminders}
            className={`min-h-[44px] flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
              enableContinuousReminders
                ? 'bg-amber-400 text-slate-950'
                : 'text-slate-300 hover:text-white border border-white/10'
            }`}
            title="Toggle continuous Dhikr & fasting reminders"
          >
            <Bell size={15} />
            <span>{enableContinuousReminders ? 'Dhikr Alerts On' : 'Dhikr Alerts'}</span>
          </button>

          <button
            type="button"
            onClick={handleExitRamadan}
            className="min-h-[44px] flex items-center gap-1.5 px-3 py-2 rounded-xl text-slate-300 hover:text-red-300 border border-white/10 hover:border-red-500/30 font-semibold text-xs transition-colors cursor-pointer"
            title="Exit Ramadan Mode"
          >
            <LogOut size={15} className="text-red-400" />
            <span className="hidden sm:inline">{liveRamadanStatus.isActualRamadan ? 'Minimize' : 'Exit Preview'}</span>
          </button>
        </div>
      </div>

      {/* ROW 2: Atmospheric Fasting Clock & Night Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Main Fasting Clock */}
        <div className="lg:col-span-8 relative overflow-hidden p-6 sm:p-8 rounded-3xl border border-amber-400/25 shadow-2xl flex flex-col justify-between space-y-6 bg-[#06131c]">
          <img
            src={ramadanHeroBg}
            alt="Twilight Ramadan courtyard"
            className="absolute inset-0 w-full h-full object-cover opacity-55 pointer-events-none select-none"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#051018]/95 via-[#071824]/82 to-[#051018]/72 pointer-events-none" />

          <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <p className="text-xs font-semibold text-amber-300">
                Realtime Fasting Clock · {fastingProgress.isFasting ? 'Sawm Active' : 'Eating Permitted'}
              </p>
              <h3 className="text-xl md:text-2xl font-black text-white mt-0.5">
                {fastingProgress.statusBadge}
              </h3>
            </div>
            {fastingProgress.isWithin15MinIftar && (
              <span className="text-xs font-black text-amber-300 flex items-center gap-1.5">
                <Sparkles size={14} /> Golden Du’a Window Active
              </span>
            )}
          </div>

          <div className="relative z-10 space-y-3">
            <p className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
              <Clock size={14} className="text-amber-400" />
              {fastingProgress.isFasting
                ? 'Time Remaining Until Iftar (Maghrib)'
                : fastingProgress.phase === 'suhoor'
                ? 'Time Remaining Until Fajr (Imsak 10m Prior)'
                : 'Time Remaining Until Next Fajr'}
            </p>

            <div className="grid grid-cols-3 divide-x divide-white/15 border-y border-white/15 py-4 font-mono tabular-nums max-w-md">
              <div className="pr-4">
                <div className="text-3xl md:text-5xl font-black text-white">
                  {String(fastingProgress.hoursLeft).padStart(2, '0')}
                </div>
                <div className="text-[11px] font-semibold text-amber-300/90 mt-1">Hours</div>
              </div>
              <div className="px-4">
                <div className="text-3xl md:text-5xl font-black text-white">
                  {String(fastingProgress.minutesLeft).padStart(2, '0')}
                </div>
                <div className="text-[11px] font-semibold text-amber-300/90 mt-1">Minutes</div>
              </div>
              <div className="pl-4">
                <div className="text-3xl md:text-5xl font-black text-amber-300">
                  {String(fastingProgress.secondsLeft).padStart(2, '0')}
                </div>
                <div className="text-[11px] font-semibold text-amber-300/90 mt-1">Seconds</div>
              </div>
            </div>
          </div>

          {/* Timetable Strip + Progress */}
          <div className="relative z-10 space-y-3">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono tabular-nums border-t border-white/10 pt-3">
              <div>
                <p className="text-[11px] font-sans text-slate-400">Suhoor Optimal</p>
                <p className="font-bold text-amber-200">{fastingProgress.suhoorRecommendedStr}</p>
              </div>
              <div>
                <p className="text-[11px] font-sans text-slate-400">Imsak (10m pre-Fajr)</p>
                <p className="font-bold text-amber-300">{fastingProgress.imsakStr}</p>
              </div>
              <div>
                <p className="text-[11px] font-sans text-slate-400">Fajr Begins</p>
                <p className="font-bold text-white">{fastingProgress.fajrStr}</p>
              </div>
              <div>
                <p className="text-[11px] font-sans text-slate-400">Iftar (Maghrib)</p>
                <p className="font-bold text-emerald-300">{fastingProgress.maghribStr}</p>
              </div>
            </div>

            <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-gradient-to-r from-amber-500 via-emerald-400 to-amber-300 rounded-full"
                initial={{ width: 0 }}
                animate={{ width: `${Math.max(3, fastingProgress.progressPercent)}%` }}
                transition={{ duration: 0.8, ease: 'easeOut' }}
              />
            </div>

            <div className="flex flex-wrap justify-between items-center gap-2 text-xs text-slate-300 tabular-nums">
              <span>{fastingProgress.elapsedFastingDurationMinutes} mins elapsed</span>
              <span className="text-amber-300 font-semibold">
                {Math.round(fastingProgress.progressPercent)}% Fast Completed
              </span>
              <span>{fastingProgress.totalFastingDurationMinutes} mins fast window</span>
            </div>
          </div>
        </div>

        {/* Right Night Summary Container */}
        <div className="lg:col-span-4 p-6 rounded-3xl bg-gradient-to-br from-[#0e1a2b]/90 via-[#081b28]/90 to-brand-depth/95 border border-white/15 shadow-2xl flex flex-col justify-between divide-y divide-white/10">
          {isTonightOddNight && (
            <div className="pb-4 flex items-start gap-3">
              <Sparkles className="text-amber-300 shrink-0 mt-0.5" size={18} />
              <div>
                <h4 className="text-xs font-black text-amber-300">Blessed Odd Night Window</h4>
                <p className="text-xs text-slate-300 mt-0.5">
                  Strive in Qiyam, Quran, Sadaqah, and Du’a for Laylatul Qadr.
                </p>
              </div>
            </div>
          )}

          <div className={`space-y-2 ${isTonightOddNight ? 'py-4' : 'pb-4'}`}>
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-amber-400">Tahajjud & Night Watch</span>
              <span
                className={`text-xs font-bold ${
                  tahajjudInfo.isLastThirdNow ? 'text-emerald-300' : 'text-slate-400'
                }`}
              >
                {tahajjudInfo.isLastThirdNow ? 'Last Third Active' : 'Night Schedule'}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-3 pt-1 font-mono tabular-nums">
              <div>
                <span className="text-[11px] font-sans text-slate-400 block">Taraweeh (Isha)</span>
                <span className="text-sm font-black text-white">{fastingProgress.ishaStr}</span>
              </div>
              <div>
                <span className="text-[11px] font-sans text-slate-400 block">Last Third Starts</span>
                <span className="text-sm font-black text-amber-300">{tahajjudInfo.startTimeStr}</span>
              </div>
            </div>
            <p className="text-xs text-slate-400 italic leading-relaxed pt-1">
              "Our Lord descends to the lowest heaven in the last third of the night, answering every supplicant." (Bukhari)
            </p>
          </div>

          <div className="py-4 flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-emerald-400">Daily Worship & Fast Log</p>
              <p className="text-base font-black text-white tabular-nums">
                {completedTodayDeedsCount}/10 Deeds · {fastedDaysTotal} Fasts Logged
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('tracker')}
              className="min-h-[40px] px-3.5 py-2 rounded-xl bg-white/[0.06] hover:bg-white/10 border border-white/15 text-white font-bold text-xs cursor-pointer transition-colors"
            >
              Day {ramadanDay}
            </button>
          </div>

          <div className="pt-4 flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-emerald-400">Quran Khatam Progress</p>
              <p className="text-base font-black text-white tabular-nums">
                {completedJuzCount} of 30 Juz Completed
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('quran_khatam')}
              className="min-h-[40px] px-3.5 py-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/25 text-emerald-300 font-bold text-xs cursor-pointer transition-colors"
            >
              Open Khatam
            </button>
          </div>
        </div>
      </div>

      {/* ROW 3: Underline Navigation Tabs */}
      <div className="flex items-center gap-5 border-b border-white/10 overflow-x-auto no-scrollbar">
        {[
          { id: 'tracker' as const, label: 'Daily Deeds & Calendar', icon: Star },
          { id: 'quran_khatam' as const, label: '30-Day Khatam', icon: BookOpen },
          { id: 'laylatul_qadr' as const, label: 'Last 10 & Laylatul Qadr', icon: Sparkles },
          { id: 'iftar_sunnah' as const, label: 'Suhoor, Iftar & Food', icon: Utensils },
          { id: 'taraweeh' as const, label: 'Taraweeh & Qunoot', icon: Flame },
          { id: 'duas' as const, label: 'Du’as & Tasbih', icon: Heart },
          { id: 'zakat' as const, label: 'Fitr, Fidyah & Zakat', icon: Calculator },
          { id: 'guide' as const, label: 'Fiqh & Eid Guide', icon: Scale },
          { id: 'reminders' as const, label: 'Ramadan Alarms', icon: Bell }
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              type="button"
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`min-h-[44px] flex items-center gap-2 pb-3 border-b-2 text-xs font-bold transition-colors cursor-pointer shrink-0 whitespace-nowrap ${
                isActive
                  ? 'border-amber-400 text-amber-300'
                  : 'border-transparent text-slate-400 hover:text-white'
              }`}
            >
              <Icon size={14} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: DAILY DEEDS, REFLECTION & 30-DAY FAST CALENDAR */}
      {activeTab === 'tracker' && (
        <div className="space-y-8">
          <div className="p-6 sm:p-7 rounded-3xl bg-gradient-to-br from-brand-sidebar/85 via-[#081b28]/80 to-brand-depth/95 border border-amber-400/20 shadow-2xl flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-3xl">
              <p className="text-xs font-semibold text-amber-400">
                Day {ramadanDay} Reflection · {currentReflection.title}
              </p>
              <p className="arabic-text text-xl md:text-2xl text-amber-200 leading-relaxed text-right md:text-left">
                "{currentReflection.ayah}"
              </p>
              <p className="text-sm text-slate-300 italic">{currentReflection.translation}</p>
              <p className="text-xs text-amber-300 font-semibold pt-1">
                Spiritual Pearl: {currentReflection.wisdom}
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleSpeak(currentReflection.ayah, 'ar')}
              className="min-h-[44px] px-4 py-2.5 border border-amber-500/30 bg-amber-500/10 hover:bg-amber-500/20 rounded-xl text-amber-300 flex items-center gap-2 font-bold text-xs shrink-0 self-start md:self-auto cursor-pointer transition-colors"
            >
              <Volume2 size={16} /> Listen Recitation
            </button>
          </div>

          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="text-sm font-black text-white flex items-center gap-2">
                <Star size={16} className="text-amber-400" />
                Day {ramadanDay} Sunnah Deeds & Worship Checklist
              </h4>
              <span className="text-xs font-mono font-bold text-amber-300 tabular-nums">
                {completedTodayDeedsCount} / 10 Completed
              </span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {[
                { key: 'suhoor' as const, label: 'Blessed Pre-Dawn Suhoor', desc: 'Ate even a sip of water & dates before Fajr' },
                { key: 'fasting' as const, label: 'Observed Daily Fast (Sawm)', desc: 'Intention set before dawn; abstained with sincerity' },
                { key: 'fivesalah' as const, label: '5 Daily Obligatory Prayers', desc: 'Performed every Fard prayer calmly on time' },
                { key: 'rawatib' as const, label: '12 Sunnah Rawatib Rakats', desc: 'A house built in Jannah for daily Sunnah prayers' },
                { key: 'taraweeh' as const, label: 'Taraweeh / Night Qiyam', desc: 'Stood in night prayer seeking forgiveness' },
                { key: 'quran' as const, label: 'Daily Quran Target', desc: 'Completed today’s Juz or per-prayer page split' },
                { key: 'sadaqah' as const, label: 'Ramadan Charity / Feeding', desc: 'Gave secret Sadaqah or shared Iftar food' },
                { key: 'tahajjud' as const, label: 'Tahajjud in Last Third', desc: 'Quiet Du’as & Istighfar before Fajr' },
                { key: 'dhikr' as const, label: 'Morning & Evening Adhkar', desc: 'Ayat al-Kursi, 3 Quls, Istighfar & Salawat' },
                { key: 'character' as const, label: 'Guarded Tongue & Kindness', desc: 'Avoided anger, gossip & reconciled with family' }
              ].map((item) => {
                const isChecked = logs[item.key];
                return (
                  <button
                    type="button"
                    key={item.key}
                    onClick={() => toggleLog(item.key)}
                    className={`min-h-[56px] p-4 rounded-2xl border transition-all cursor-pointer flex items-start gap-3 text-left select-none ${
                      isChecked
                        ? 'bg-gradient-to-br from-amber-950/50 via-[#081b28]/80 to-brand-depth/95 border-amber-400/35 text-white shadow-lg'
                        : 'bg-gradient-to-br from-brand-sidebar/80 via-[#081b28]/75 to-brand-depth/90 border-white/10 hover:border-white/25 text-slate-400'
                    }`}
                  >
                    <div
                      className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 mt-0.5 border ${
                        isChecked ? 'bg-amber-400 border-amber-300 text-slate-950' : 'border-slate-600'
                      }`}
                    >
                      {isChecked && <Check size={14} strokeWidth={3} />}
                    </div>
                    <div>
                      <p className={`text-sm font-bold ${isChecked ? 'text-amber-200' : 'text-slate-200'}`}>
                        {item.label}
                      </p>
                      <p className="text-xs text-slate-400 mt-0.5 leading-snug">{item.desc}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 30-Day Ramadan Fast & Qada Matrix */}
          <div className="pt-4 border-t border-white/10 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h4 className="text-sm font-black text-white flex items-center gap-2">
                  <Calendar size={16} className="text-emerald-400" />
                  30-Day Ramadan Fast & Qada Log
                </h4>
                <p className="text-xs text-slate-400">
                  Tap any day to cycle: Unmarked → Fasted → Qada (Make-up later).
                </p>
              </div>
              <div className="flex items-center gap-4 text-xs font-mono tabular-nums">
                <span className="text-emerald-300 font-bold">{fastedDaysTotal} Fasted</span>
                <span className="text-amber-300 font-bold">{qadaDaysTotal} Qada Due</span>
                <span className="text-slate-400">{Math.max(0, 30 - fastedDaysTotal - qadaDaysTotal)} Left</span>
              </div>
            </div>

            <div className="grid grid-cols-5 sm:grid-cols-10 gap-2">
              {Array.from({ length: 30 }, (_, idx) => idx + 1).map((day) => {
                const status = fastCalendar[day] || 'unmarked';
                const isSelectedDay = day === ramadanDay;
                return (
                  <button
                    type="button"
                    key={day}
                    onClick={() => cycleFastDay(day)}
                    className={`min-h-[52px] rounded-xl border text-center p-2 transition-colors cursor-pointer flex flex-col items-center justify-center gap-0.5 tabular-nums ${
                      status === 'fasted'
                        ? 'bg-emerald-500/20 border-emerald-400/45 text-emerald-200'
                        : status === 'qada'
                        ? 'bg-amber-500/20 border-amber-400/45 text-amber-200'
                        : 'bg-white/[0.03] border-white/10 text-slate-300 hover:border-white/25'
                    } ${isSelectedDay ? 'ring-2 ring-amber-400/70' : ''}`}
                    title={`Day ${day}: ${status}`}
                  >
                    <span className="text-xs font-black">{day}</span>
                    <span className="text-[10px] font-semibold">
                      {status === 'fasted' ? 'Fasted' : status === 'qada' ? 'Qada' : day >= 21 && day % 2 === 1 ? 'Odd' : '·'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: 30-DAY QURAN KHATAM PLANNER */}
      {activeTab === 'quran_khatam' && (
        <div className="space-y-6">
          <div className="p-6 rounded-3xl bg-gradient-to-br from-brand-sidebar/85 via-[#081b28]/80 to-brand-depth/95 border border-emerald-500/20 shadow-xl space-y-5">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1">
                <h3 className="text-lg font-black text-white flex items-center gap-2">
                  <BookOpen size={18} className="text-emerald-400" />
                  30-Day Ramadan Quran Khatam Planner
                </h3>
                <p className="text-xs text-slate-300 tabular-nums">
                  Pace: <strong className="text-emerald-300">{pagesPerPrayer} pages</strong> after each of the 5 prayers ({pagesPerPrayer * 5} pages / {khatamSpeed} Juz daily).
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {[
                  { speed: 1 as const, label: '1 Khatam' },
                  { speed: 2 as const, label: '2 Khatams' },
                  { speed: 3 as const, label: '3 Khatams' }
                ].map((s) => (
                  <button
                    type="button"
                    key={s.speed}
                    onClick={() => {
                      setKhatamSpeed(s.speed);
                      localStorage.setItem('ramadan_khatam_speed', String(s.speed));
                    }}
                    className={`min-h-[40px] px-3.5 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                      khatamSpeed === s.speed
                        ? 'bg-emerald-500 text-slate-950'
                        : 'text-slate-300 hover:text-white border border-white/10'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => navigate('/resources')}
                  className="min-h-[40px] px-4 py-2 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold rounded-lg cursor-pointer text-xs"
                >
                  Open Quran Reader
                </button>
              </div>
            </div>

            {/* Per-Prayer Daily Page Split for Day N */}
            <div className="border-t border-white/10 pt-4 space-y-2.5">
              <p className="text-xs font-bold text-slate-300">
                Day {ramadanDay} Per-Prayer Page Split ({pagesPerPrayer} pages each)
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                {['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'].map((prayer) => {
                  const done = !!dailyPrayerPagesDone[prayer];
                  return (
                    <button
                      type="button"
                      key={prayer}
                      onClick={() => toggleDailyPrayerPage(prayer)}
                      className={`min-h-[44px] px-3 py-2 rounded-xl border text-xs font-bold flex items-center justify-between cursor-pointer transition-colors ${
                        done
                          ? 'bg-emerald-500/20 border-emerald-400/40 text-emerald-200'
                          : 'bg-white/[0.03] border-white/10 text-slate-300 hover:border-white/25'
                      }`}
                    >
                      <span>{prayer} · {pagesPerPrayer}p</span>
                      {done && <Check size={14} />}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {RAMADAN_30_JUZ.map((item) => {
              const isCompleted = !!completedJuzMap[item.juz];
              const isTodayTarget = item.juz === ramadanDay;
              return (
                <button
                  type="button"
                  key={item.juz}
                  onClick={() => toggleJuzComplete(item.juz)}
                  className={`p-4 rounded-2xl border transition-all cursor-pointer select-none flex flex-col justify-between gap-2 text-left ${
                    isCompleted
                      ? 'bg-gradient-to-br from-emerald-950/60 via-[#081b28]/80 to-brand-depth/95 border-emerald-400/35 shadow-lg'
                      : isTodayTarget
                      ? 'bg-gradient-to-br from-amber-950/50 via-[#081b28]/80 to-brand-depth/95 border-amber-400/35 shadow-lg'
                      : 'bg-gradient-to-br from-brand-sidebar/80 via-[#081b28]/75 to-brand-depth/90 border-white/10 hover:border-white/25'
                  }`}
                >
                  <div className="w-full">
                    <div className="flex items-center justify-between">
                      <span
                        className={`text-xs font-bold tabular-nums ${
                          isTodayTarget ? 'text-amber-300' : 'text-emerald-400'
                        }`}
                      >
                        Juz {item.juz} {isTodayTarget && '· Today'}
                      </span>
                      <div
                        className={`w-4 h-4 rounded-full flex items-center justify-center ${
                          isCompleted ? 'bg-emerald-400 text-slate-950' : 'border border-slate-600'
                        }`}
                      >
                        {isCompleted && <Check size={11} strokeWidth={3} />}
                      </div>
                    </div>
                    <p className="text-sm font-bold text-white mt-1 truncate">{item.name}</p>
                    <p className="text-xs text-slate-400 truncate mt-0.5">{item.surahs}</p>
                  </div>
                  <div className="w-full flex items-center justify-between text-[11px] font-mono tabular-nums text-slate-400 pt-2 border-t border-white/10">
                    <span>{item.pages} pages</span>
                    <span className={isCompleted ? 'text-emerald-300 font-bold' : isTodayTarget ? 'text-amber-300' : ''}>
                      {isCompleted ? 'Completed' : 'Mark Read'}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Khatam Completion Dua */}
          <div className="pt-4 border-t border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <p className="text-xs font-semibold text-emerald-400">Du’a Upon Completing the Quran (Khatam)</p>
              <p className="arabic-text text-xl text-amber-200 leading-relaxed">
                اللَّهُمَّ ارْحَمْنِي بِالْقُرْآنِ وَاجْعَلْهُ لِي إِمَامًا وَنُورًا وَهُدًى وَرَحْمَةً
              </p>
              <p className="text-xs text-slate-300">
                "O Allah, have mercy on me through the Quran and make it for me a guide, light, direction, and mercy."
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleSpeak('اللَّهُمَّ ارْحَمْنِي بِالْقُرْآنِ وَاجْعَلْهُ لِي إِمَامًا وَنُورًا وَهُدًى وَرَحْمَةً', 'ar')}
              className="min-h-[44px] px-4 py-2 rounded-xl border border-emerald-400/30 text-emerald-300 hover:bg-emerald-500/15 text-xs font-bold flex items-center gap-2 cursor-pointer shrink-0 self-start md:self-auto"
            >
              <Volume2 size={14} /> Listen Khatam Du’a
            </button>
          </div>
        </div>
      )}

      {/* TAB 3: LAST 10 NIGHTS, LAYLATUL QADR, I'TIKAF & 1,000-MONTH MULTIPLIER */}
      {activeTab === 'laylatul_qadr' && (
        <div className="space-y-8">
          <div className="relative overflow-hidden rounded-3xl border border-amber-400/25 p-6 sm:p-8 space-y-5 bg-[#06131c]">
            <img
              src={laylatulQadrBg}
              alt="Last Ten Nights illuminated sanctuary"
              className="absolute inset-0 w-full h-full object-cover opacity-50 pointer-events-none select-none"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#051018]/95 via-[#071824]/82 to-[#051018]/75 pointer-events-none" />

            <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1">
                <p className="text-xs font-semibold text-amber-300">
                  Surah Al-Qadr [97:1–5] · Better Than 1,000 Months (83.3+ Years)
                </p>
                <h3 className="text-xl md:text-2xl font-black text-white flex items-center gap-2">
                  <Sparkles className="text-amber-300" size={20} />
                  Last 10 Nights & Laylatul Qadr Vigil
                </h3>
              </div>
              <span className="text-xs font-mono font-bold text-amber-300 tabular-nums">
                1 Night = 30,000+ Nights
              </span>
            </div>

            <div className="relative z-10 grid grid-cols-5 divide-x divide-white/15 border-y border-white/15 py-3 text-center">
              {[21, 23, 25, 27, 29].map((oddNight) => {
                const isCurrent = ramadanDay === oddNight || ramadanDay === oddNight - 1;
                return (
                  <div key={oddNight} className="px-2 py-1">
                    <p className="text-[11px] text-slate-300">Odd Night</p>
                    <p
                      className={`text-sm sm:text-base font-black font-mono tabular-nums ${
                        isCurrent ? 'text-amber-300 underline underline-offset-4' : 'text-white'
                      }`}
                    >
                      {oddNight}th
                    </p>
                  </div>
                );
              })}
            </div>

            <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="space-y-1">
                <p className="arabic-text text-2xl text-amber-200 leading-relaxed">
                  اللَّهُمَّ إِنَّكَ عَفُوٌّ تُحِبُّ الْعَفْوَ فَاعْفُ عَنِّي
                </p>
                <p className="text-xs text-slate-200">
                  "O Allah, You are Most Pardoning and love to pardon, so pardon me." (Tirmidhi 3513)
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  handleSpeak('اللَّهُمَّ إِنَّكَ عَفُوٌّ تُحِبُّ الْعَفْوَ فَاعْفُ عَنِّي', 'ar');
                  if (addHasanat) addHasanat(10);
                }}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-black flex items-center gap-2 cursor-pointer shrink-0"
              >
                <Volume2 size={14} /> Recite (+10)
              </button>
            </div>
          </div>

          {/* Signs & Night Schedule */}
          <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-white/10 border-y border-white/10 py-6 gap-6">
            <div className="space-y-2 md:pr-6">
              <h4 className="text-sm font-black text-white">Authentic Signs of Laylatul Qadr</h4>
              <ul className="space-y-1.5 text-xs text-slate-300 leading-relaxed">
                <li>• Serene, still night — neither excessively hot nor biting cold (Ibn Khuzaimah).</li>
                <li>• Deep tranquility in the believer’s heart and ease in prayer and tears.</li>
                <li>• The following morning, the sun rises white/soft without harsh blinding rays (Sahih Muslim 762).</li>
              </ul>
            </div>
            <div className="pt-4 md:pt-0 md:pl-6 space-y-2">
              <h4 className="text-sm font-black text-white">I’tikaf (Spiritual Retreat) Etiquettes</h4>
              <ul className="space-y-1.5 text-xs text-slate-300 leading-relaxed">
                <li>• Enter before sunset of the 20th Ramadan with sincere Niyyah (even a partial night I’tikaf brings reward).</li>
                <li>• Silence non-urgent social media; focus on Quran, Qiyam, Istighfar, and Du’a.</li>
                <li>• Protect cleanliness and quiet reverence of the prayer space.</li>
              </ul>
            </div>
          </div>

          {/* Night Vigil Checklist */}
          <div className="space-y-3">
            <h4 className="text-sm font-black text-white">Night Vigil & I’tikaf Checklist</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 border-y border-white/10">
              {[
                { key: 'tahajjud_8', label: '8+ Rakats of Qiyam / Tahajjud with long Sujud' },
                { key: 'istighfar_100', label: '100x Astaghfirullah al-Azim before Fajr' },
                { key: 'salawat_100', label: '100x Salawat upon the Prophet Muhammad ﷺ' },
                { key: 'laylatul_dua_100', label: "100x 'Allahumma innaka Afuwwun tuhibbul-'afwa fa'fu 'anni'" },
                { key: 'surah_qadr', label: 'Recite Surah Al-Qadr, Al-Mulk & Last 2 Ayahs of Al-Baqarah' },
                { key: 'secret_sadaqah', label: 'Give Automated / Secret Sadaqah Every Odd Night' }
              ].map((c) => {
                const checked = !!laylatulChecks[c.key];
                return (
                  <button
                    type="button"
                    key={c.key}
                    onClick={() => toggleLaylatulCheck(c.key)}
                    className={`min-h-[52px] py-3.5 md:px-4 border-b border-white/10 transition-colors cursor-pointer flex items-center gap-3 text-left select-none hover:bg-white/[0.02] ${
                      checked ? 'text-white' : 'text-slate-300'
                    }`}
                  >
                    <div
                      className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 ${
                        checked ? 'bg-amber-400 text-slate-950' : 'border border-slate-600'
                      }`}
                    >
                      {checked && <Check size={14} strokeWidth={3} />}
                    </div>
                    <span className="text-xs sm:text-sm font-semibold">{c.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 1,000-Month Multiplier Calculator */}
          <div className="space-y-4 pt-2">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
              <div>
                <h4 className="text-base font-black text-white flex items-center gap-2">
                  <Zap size={16} className="text-amber-400" />
                  1,000-Month Deed Multiplier (30,000x Nights)
                </h4>
                <p className="text-xs text-slate-400">
                  See how a single sincere deed on Laylatul Qadr scales across 83.3 years.
                </p>
              </div>
              <span className="text-lg font-mono font-black text-amber-300 tabular-nums">30,000x</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 border-y border-white/10 py-5">
              <div className="space-y-2">
                <div className="flex justify-between text-xs font-bold">
                  <span className="text-amber-300">Night Prayer (Rakats)</span>
                  <span className="font-mono text-white tabular-nums">{calcDeeds.rakats} → {(calcDeeds.rakats * 30000).toLocaleString()} Rakats</span>
                </div>
                <input
                  type="range"
                  min="2"
                  max="20"
                  step="2"
                  value={calcDeeds.rakats}
                  onChange={(e) => setCalcDeeds((p) => ({ ...p, rakats: Number(e.target.value) }))}
                  className="w-full accent-amber-400 cursor-pointer"
                />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-xs font-bold">
                  <span className="text-emerald-300">Charity (Sadaqah)</span>
                  <span className="font-mono text-white tabular-nums">${calcDeeds.sadaqah} → ${(calcDeeds.sadaqah * 30000).toLocaleString()}</span>
                </div>
                <input
                  type="range"
                  min="5"
                  max="250"
                  step="5"
                  value={calcDeeds.sadaqah}
                  onChange={(e) => setCalcDeeds((p) => ({ ...p, sadaqah: Number(e.target.value) }))}
                  className="w-full accent-emerald-400 cursor-pointer"
                />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-xs font-bold">
                  <span className="text-sky-300">Quran Recited (Pages)</span>
                  <span className="font-mono text-white tabular-nums">
                    {calcDeeds.quranPages}p → {Math.floor((calcDeeds.quranPages * 30000) / 604)} Khatams
                  </span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="20"
                  step="1"
                  value={calcDeeds.quranPages}
                  onChange={(e) => setCalcDeeds((p) => ({ ...p, quranPages: Number(e.target.value) }))}
                  className="w-full accent-sky-400 cursor-pointer"
                />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-xs font-bold">
                  <span className="text-purple-300">Dhikr & Istighfar</span>
                  <span className="font-mono text-white tabular-nums">{calcDeeds.dhikrCount}x → {(calcDeeds.dhikrCount * 30000).toLocaleString()}</span>
                </div>
                <input
                  type="range"
                  min="33"
                  max="1000"
                  step="33"
                  value={calcDeeds.dhikrCount}
                  onChange={(e) => setCalcDeeds((p) => ({ ...p, dhikrCount: Number(e.target.value) }))}
                  className="w-full accent-purple-400 cursor-pointer"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: SUHOOR, IFTAR PROTOCOL, HYDRATION & PROPHETIC NUTRITION */}
      {activeTab === 'iftar_sunnah' && (
        <div className="space-y-8">
          {/* Prophetic Iftar & Suhoor Protocol */}
          <div className="pb-6 border-b border-white/10 space-y-5">
            <div>
              <h3 className="text-lg font-black text-white flex items-center gap-2">
                <Utensils className="text-amber-400" size={19} />
                Prophetic Suhoor & Iftar Protocol
              </h3>
              <p className="text-xs text-slate-300 mt-1">
                Delay Suhoor until close to Fajr ({fastingProgress.suhoorRecommendedStr}) and hasten Iftar right at Maghrib ({fastingProgress.maghribStr}).
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-white/10 border-y border-white/10">
              <div className="py-4 md:pr-5 space-y-1">
                <span className="text-xs font-bold text-amber-400">01. Suhoor Barakah</span>
                <h4 className="text-sm font-black text-white">Pre-Dawn Nourishment</h4>
                <p className="text-xs text-slate-400">
                  "Take Suhoor, for in Suhoor there is blessing." Slow-release oats, barley, dates, eggs & water before {fastingProgress.imsakStr}.
                </p>
              </div>
              <div className="py-4 md:px-5 space-y-1">
                <span className="text-xs font-bold text-amber-400">02. Break at Sunset</span>
                <h4 className="text-sm font-black text-white">Odd Dates & Water First</h4>
                <p className="text-xs text-slate-400">
                  Break fast with 1, 3, or 5 dates and water, pray Maghrib unhurried, then enjoy a balanced light dinner.
                </p>
              </div>
              <div className="py-4 md:pl-5 space-y-1">
                <span className="text-xs font-bold text-amber-400">03. Golden Du’a</span>
                <h4 className="text-sm font-black text-white">Speak From the Heart</h4>
                <p className="text-xs text-slate-400">
                  "Dhahaba adh-dhama'u wabtallatil-'urooqu wa thabatal-ajru in sha' Allah."
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-1">
              <div>
                <h4 className="text-sm font-black text-white">Dates Eaten at Iftar (Odd Number Sunnah)</h4>
                <p className="text-xs text-slate-400">Recommended: 1, 3, 5, or 7 dates</p>
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    const next = Math.max(1, datesCount - 2);
                    setDatesCount(next);
                    localStorage.setItem(`ramadan_dates_day_${ramadanDay}`, String(next));
                  }}
                  className="min-w-[44px] min-h-[44px] rounded-xl border border-white/15 flex items-center justify-center text-white hover:bg-white/10 cursor-pointer"
                >
                  <Minus size={14} />
                </button>
                <span className="text-lg font-black font-mono text-amber-300 tabular-nums min-w-[84px] text-center">
                  {datesCount} Dates
                </span>
                <button
                  type="button"
                  onClick={() => {
                    const next = Math.min(9, datesCount + 2);
                    setDatesCount(next);
                    localStorage.setItem(`ramadan_dates_day_${ramadanDay}`, String(next));
                    playLocalChime('deed');
                  }}
                  className="min-w-[44px] min-h-[44px] rounded-xl bg-amber-400 text-slate-950 flex items-center justify-center hover:bg-amber-300 cursor-pointer font-bold"
                >
                  <Plus size={14} />
                </button>
              </div>
            </div>
          </div>

          {/* 8-Glass Hydration Wave */}
          <div className="pb-6 border-b border-white/10 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <h3 className="text-lg font-black text-white flex items-center gap-2">
                  <Droplet className="text-sky-400" size={20} />
                  8-Glass Sunset-to-Dawn Hydration Wave
                </h3>
                <p className="text-xs text-slate-300">
                  Pace water evenly between Iftar and Suhoor instead of chugging all at once.
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-lg font-mono font-black text-sky-300 tabular-nums">
                  {hydrationGlasses} / 8 Glasses
                </span>
                <button
                  type="button"
                  onClick={resetHydration}
                  className="min-w-[40px] min-h-[40px] p-2 rounded-lg border border-white/10 hover:bg-white/10 text-slate-300 hover:text-white cursor-pointer flex items-center justify-center"
                  title="Reset Hydration"
                >
                  <RotateCcw size={14} />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-8 divide-y sm:divide-y-0 sm:divide-x divide-white/10 border-y border-white/10">
              {[
                { num: 1, timing: 'At Iftar' },
                { num: 2, timing: 'Post-Maghrib' },
                { num: 3, timing: 'Dinner' },
                { num: 4, timing: 'Pre-Taraweeh' },
                { num: 5, timing: 'Post-Taraweeh' },
                { num: 6, timing: 'Night Snack' },
                { num: 7, timing: 'Suhoor Meal' },
                { num: 8, timing: 'Pre-Imsak' }
              ].map((g) => {
                const isDrunk = g.num <= hydrationGlasses;
                return (
                  <button
                    key={g.num}
                    type="button"
                    onClick={addHydrationGlass}
                    className={`min-h-[82px] py-3 px-2 text-center transition-colors cursor-pointer flex flex-col items-center justify-center gap-1.5 select-none hover:bg-white/[0.03] ${
                      isDrunk ? 'text-sky-300' : 'text-slate-400'
                    }`}
                  >
                    <Droplet size={18} className={isDrunk ? 'text-sky-400 fill-sky-400' : 'text-slate-600'} />
                    <div>
                      <p className="text-xs font-bold text-white tabular-nums">#{g.num}</p>
                      <p className="text-[11px] text-slate-400">{g.timing}</p>
                    </div>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={addHydrationGlass}
              disabled={hydrationGlasses >= 8}
              className="min-h-[44px] w-full sm:w-auto px-6 py-2.5 bg-sky-500 hover:bg-sky-400 disabled:opacity-40 text-slate-950 font-black rounded-xl text-xs transition-colors cursor-pointer inline-flex items-center justify-center gap-2"
            >
              <Droplet size={15} /> Log 1 Glass Drank (+5 Hasanat)
            </button>
          </div>

          {/* Prophetic Superfoods */}
          <div className="space-y-4">
            <h3 className="text-lg font-black text-white">Prophetic Sunnah Superfoods & Fasting Nutrition</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                {
                  name: 'Ajwa & Medjool Dates',
                  timing: 'Iftar & Suhoor · High Potassium',
                  hadith: 'Whoever begins their day with seven Ajwa dates will not be harmed. (Bukhari)',
                  benefits: 'Natural sugars restore blood glucose gently; potassium prevents fasting fatigue.'
                },
                {
                  name: 'Warm Talbina (Barley & Honey)',
                  timing: 'Suhoor · Slow Energy',
                  hadith: 'Talbina rests the heart and relieves sorrow. (Bukhari)',
                  benefits: 'Slow-digesting beta-glucan fiber sustains steady fullness for 12+ hours.'
                },
                {
                  name: 'Watermelon with Fresh Dates',
                  timing: 'Iftar · Cellular Hydration',
                  hadith: 'The Prophet ﷺ balanced the warmth of dates with the coolness of watermelon. (Abu Dawud)',
                  benefits: 'Electrolyte-rich hydration paired with mineral-dense dates.'
                },
                {
                  name: 'Olive Oil, Cucumber & Yogurt',
                  timing: 'Suhoor · Thirst Shield',
                  hadith: 'Eat of the olive tree and use its oil, for it is from a blessed tree. (Tirmidhi)',
                  benefits: 'Healthy fats and probiotic yogurt reduce daytime thirst — avoid overly salty or fried Suhoor foods.'
                }
              ].map((food, fIdx) => (
                <div
                  key={fIdx}
                  className="p-5 rounded-2xl bg-gradient-to-br from-brand-sidebar/80 via-[#081b28]/75 to-brand-depth/90 border border-white/10 flex flex-col justify-between gap-3"
                >
                  <div className="space-y-1.5">
                    <p className="text-xs font-semibold text-amber-400">{food.timing}</p>
                    <h4 className="text-base font-black text-white">{food.name}</h4>
                    <p className="text-xs text-slate-300 italic">"{food.hadith}"</p>
                    <p className="text-xs text-slate-400 leading-relaxed">{food.benefits}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (addHasanat) addHasanat(5);
                      playLocalChime('deed');
                    }}
                    className="min-h-[40px] px-4 py-2 rounded-xl bg-white/5 border border-white/10 hover:border-emerald-400/40 text-slate-200 hover:text-emerald-300 font-bold text-xs transition-colors cursor-pointer flex items-center gap-1.5 self-start"
                  >
                    <CheckCircle2 size={14} />
                    <span>Log Sunnah Meal (+5)</span>
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: TARAWEEH, WITR & QUNOOT */}
      {activeTab === 'taraweeh' && (
        <div className="space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-white/10">
            <div className="space-y-1">
              <h3 className="text-lg font-black text-white flex items-center gap-2">
                <Flame className="text-amber-400" size={20} />
                Taraweeh & Qiyam al-Layl Tracker
              </h3>
              <p className="text-xs text-slate-300">
                "Whoever stands in prayer during Ramadan with faith and seeking reward will have past sins forgiven." (Bukhari)
              </p>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-400 font-semibold">Target:</span>
              {[8, 20].map((t) => (
                <button
                  type="button"
                  key={t}
                  onClick={() => {
                    setTaraweehMaxRakats(t);
                    localStorage.setItem('ramadan_taraweeh_target', String(t));
                  }}
                  className={`min-h-[40px] px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                    taraweehMaxRakats === t
                      ? 'bg-amber-400 text-slate-950'
                      : 'text-slate-300 hover:text-white border border-white/10'
                  }`}
                >
                  {t} Rakats
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 py-4 border-b border-white/10">
            <div className="space-y-1">
              <p className="text-xs font-semibold text-amber-400">Day {ramadanDay} Taraweeh Progress</p>
              <p className="text-4xl font-black font-mono text-white tabular-nums">
                {currentTaraweehRakats} / {taraweehMaxRakats}{' '}
                <span className="text-sm text-slate-400 font-sans font-normal">Rakats</span>
              </p>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => incrementTaraweeh(-2)}
                disabled={currentTaraweehRakats <= 0}
                className="min-w-[44px] min-h-[44px] p-3 hover:bg-white/10 disabled:opacity-20 rounded-xl border border-white/10 text-white cursor-pointer flex items-center justify-center"
              >
                <Minus size={18} />
              </button>
              <button
                type="button"
                onClick={() => incrementTaraweeh(2)}
                disabled={currentTaraweehRakats >= taraweehMaxRakats}
                className="min-h-[44px] px-6 py-3 bg-amber-400 hover:bg-amber-300 disabled:opacity-40 text-slate-950 font-black rounded-xl text-sm transition-colors cursor-pointer flex items-center gap-2"
              >
                <Plus size={18} /> Prayed 2 Rakats
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={toggleWitr}
            className="w-full py-4 border-b border-white/10 transition-colors cursor-pointer flex items-center justify-between text-left select-none hover:bg-white/[0.02]"
          >
            <div>
              <h4 className="text-sm font-black text-white">Witr Prayer Concluded (1 or 3 Rakats)</h4>
              <p className="text-xs text-slate-400">
                After Witr, recite 3× "Subhanal-Malikil-Quddus" (Glory to the Sovereign, the Most Holy).
              </p>
            </div>
            <div
              className={`w-6 h-6 rounded-md flex items-center justify-center shrink-0 ${
                witrPrayed ? 'bg-emerald-400 text-slate-950 font-bold' : 'border border-slate-600'
              }`}
            >
              {witrPrayed && <Check size={16} strokeWidth={3} />}
            </div>
          </button>

          {/* Dua al-Qunoot */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="text-sm font-black text-amber-300">Du’a al-Qunoot in Witr Prayer</h4>
              <button
                type="button"
                onClick={() =>
                  handleSpeak(
                    'اللَّهُمَّ اهْدِنَا فِيمَنْ هَدَيْتَ، وَعَافِنَا فِيمَنْ عَافَيْتَ، وَتَوَلَّنَا فِيمَنْ تَوَلَّيْتَ، وَبَارِكْ لَنَا فِيمَا أَعْطَيْتَ، وَقِنَا شَرَّ مَا قَضَيْتَ',
                    'ar'
                  )
                }
                className="min-h-[40px] px-3.5 py-2 rounded-xl border border-amber-400/30 text-amber-300 hover:bg-amber-500/15 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <Volume2 size={14} /> Listen Qunoot
              </button>
            </div>
            <p className="arabic-text text-xl text-amber-200 text-right md:text-left leading-relaxed">
              اللَّهُمَّ اهْدِنَا فِيمَنْ هَدَيْتَ، وَعَافِنَا فِيمَنْ عَافَيْتَ، وَتَوَلَّنَا فِيمَنْ تَوَلَّيْتَ، وَبَارِكْ لَنَا فِيمَا أَعْطَيْتَ، وَقِنَا شَرَّ مَا قَضَيْتَ
            </p>
            <p className="text-xs text-slate-300 italic font-mono">
              Allāhummahdinā fīman hadayt, wa ‘āfinā fīman ‘āfayt, wa tawallanā fīman tawallayt, wa bārik lanā fīmā a‘ṭayt, wa qinā sharra mā qaḍayt.
            </p>
            <p className="text-xs text-slate-300">
              "O Allah, guide us among those You have guided, grant us health among those You have healed, care for us among those You have taken into Your care, bless us in what You have granted, and protect us from the evil of what You have decreed."
            </p>
          </div>
        </div>
      )}

      {/* TAB 6: RAMADAN DUAS VAULT & TASBIH COUNTER */}
      {activeTab === 'duas' && (
        <div className="space-y-8">
          {/* Interactive Ramadan Tasbih */}
          <div className="p-6 rounded-3xl bg-gradient-to-br from-brand-sidebar/85 via-[#081b28]/80 to-brand-depth/95 border border-amber-400/20 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-amber-300">Interactive Ramadan Tasbih</p>
                <h3 className="text-lg font-black text-white">{activeTasbihPreset.label}</h3>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {TASBIH_PRESETS.map((p, idx) => (
                  <button
                    type="button"
                    key={p.id}
                    onClick={() => setTasbihPresetIdx(idx)}
                    className={`min-h-[36px] px-3 py-1 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                      tasbihPresetIdx === idx
                        ? 'bg-amber-400 text-slate-950'
                        : 'bg-white/[0.04] text-slate-300 hover:text-white border border-white/10'
                    }`}
                  >
                    {p.label.split(' ')[0]}
                  </button>
                ))}
              </div>
            </div>

            <p className="arabic-text text-2xl text-amber-200 leading-relaxed">{activeTasbihPreset.ar}</p>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2 border-t border-white/10">
              <div className="font-mono tabular-nums">
                <span className="text-3xl font-black text-white">{tasbihCount}</span>
                <span className="text-xs text-slate-400 ml-2">
                  / {activeTasbihPreset.target} cycle target
                </span>
              </div>
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setTasbihCount(0);
                    localStorage.setItem('ramadan_tasbih_count', '0');
                  }}
                  className="min-h-[44px] px-3.5 py-2 rounded-xl border border-white/15 text-slate-300 hover:text-white text-xs font-bold cursor-pointer"
                >
                  Reset
                </button>
                <button
                  type="button"
                  onClick={incrementTasbih}
                  className="min-h-[44px] px-6 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-sm cursor-pointer transition-colors"
                >
                  Count +1 (+1 Hasanat)
                </button>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 pb-4 border-b border-white/10">
            {[
              { id: 'all', label: 'All Du’as' },
              { id: 'suhoor', label: 'Suhoor' },
              { id: 'iftar', label: 'Iftar' },
              { id: 'ashra', label: '3 Ashras' },
              { id: 'laylatul_qadr', label: 'Laylatul Qadr' },
              { id: 'taraweeh', label: 'Qunoot & Khatam' },
              { id: 'eid', label: 'Eid Takbirat' },
              { id: 'general', label: 'Crescent & Shield' }
            ].map((c) => (
              <button
                type="button"
                key={c.id}
                onClick={() => setSelectedDuaCat(c.id)}
                className={`min-h-[40px] px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                  selectedDuaCat === c.id
                    ? 'bg-amber-400 text-slate-950'
                    : 'text-slate-300 hover:text-white border border-white/10'
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filteredDuas.map((dua) => (
              <div
                key={dua.id}
                className="p-6 rounded-2xl bg-gradient-to-br from-brand-sidebar/80 via-[#081b28]/75 to-brand-depth/90 border border-white/10 shadow-xl space-y-3 flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-xs font-semibold text-amber-400">
                        {dua.categoryLabel} · <span className="text-slate-400 font-mono">{dua.source}</span>
                      </p>
                      <h4 className="text-base font-black text-white mt-0.5">{dua.title}</h4>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleSpeak(dua.arabic, 'ar')}
                        className="min-w-[40px] min-h-[40px] p-2 rounded-lg border border-white/10 hover:bg-white/10 text-amber-300 cursor-pointer flex items-center justify-center"
                        title="Listen Audio"
                      >
                        <Volume2 size={15} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleCopyDua(dua)}
                        className="min-w-[40px] min-h-[40px] p-2 rounded-lg border border-white/10 hover:bg-white/10 text-slate-300 hover:text-white cursor-pointer flex items-center justify-center"
                        title="Copy Du'a"
                      >
                        {copiedDuaId === dua.id ? <Check size={15} className="text-emerald-400" /> : <Copy size={15} />}
                      </button>
                    </div>
                  </div>
                  <p className="arabic-text text-xl md:text-2xl text-amber-200 text-right leading-relaxed pt-1">
                    {dua.arabic}
                  </p>
                </div>
                <div className="space-y-1.5 pt-2 border-t border-white/10">
                  <p className="text-xs text-slate-300 italic font-mono">{dua.transliteration}</p>
                  <p className="text-sm text-slate-200">"{dua.english}"</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 7: ZAKAT AL-FITR, FIDYAH & ZAKAT AL-MAL */}
      {activeTab === 'zakat' && (
        <div className="space-y-8">
          {/* Zakat al-Fitr */}
          <div className="space-y-5">
            <div className="pb-4 border-b border-white/10 space-y-1">
              <h3 className="text-lg font-black text-white flex items-center gap-2">
                <Calculator className="text-amber-400" size={20} />
                Zakat al-Fitr Calculator
              </h3>
              <p className="text-xs text-slate-300">
                Obligatory charity (one Sa‘ ~2.5–3kg staple food or cash equivalent) paid for every household member before Eid al-Fitr prayer.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-white/10 border-y border-white/10 py-5 gap-6">
              <div className="space-y-2.5">
                <label className="text-xs font-bold text-slate-300 block">Household Members</label>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      const next = Math.max(1, familyMembersCount - 1);
                      setFamilyMembersCount(next);
                      localStorage.setItem('ramadan_family_members', String(next));
                    }}
                    className="min-w-[40px] min-h-[40px] rounded-lg border border-white/15 flex items-center justify-center text-white cursor-pointer"
                  >
                    <Minus size={15} />
                  </button>
                  <span className="text-xl font-black font-mono text-white tabular-nums">{familyMembersCount}</span>
                  <button
                    type="button"
                    onClick={() => {
                      const next = familyMembersCount + 1;
                      setFamilyMembersCount(next);
                      localStorage.setItem('ramadan_family_members', String(next));
                    }}
                    className="min-w-[40px] min-h-[40px] rounded-lg bg-amber-400 text-slate-950 flex items-center justify-center cursor-pointer font-bold"
                  >
                    <Plus size={15} />
                  </button>
                </div>
              </div>

              <div className="pt-4 sm:pt-0 sm:pl-6 space-y-2.5">
                <label className="text-xs font-bold text-slate-300 block">Local Rate Per Person ($)</label>
                <div className="flex items-center gap-2">
                  {[10, 12, 15, 20].map((rate) => (
                    <button
                      type="button"
                      key={rate}
                      onClick={() => {
                        setCostPerPerson(rate);
                        localStorage.setItem('ramadan_fitr_rate', String(rate));
                      }}
                      className={`min-h-[38px] px-3 rounded-lg text-xs font-mono font-bold cursor-pointer ${
                        costPerPerson === rate
                          ? 'bg-amber-400 text-slate-950'
                          : 'border border-white/15 text-slate-300'
                      }`}
                    >
                      ${rate}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-4 sm:pt-0 sm:pl-6 space-y-1">
                <p className="text-xs font-semibold text-slate-400">Total Zakat al-Fitr Due</p>
                <p className="text-3xl font-black font-mono text-amber-300 tabular-nums">
                  ${familyMembersCount * costPerPerson}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={toggleZakatPaid}
              className="w-full py-4 border-b border-white/10 transition-colors cursor-pointer flex items-center justify-between text-left select-none hover:bg-white/[0.02]"
            >
              <div>
                <h4 className="text-sm font-black text-white">Zakat al-Fitr Disbursed Before Eid Salah</h4>
                <p className="text-xs text-slate-400">Mark once given to eligible recipients or trusted Ramadan charity.</p>
              </div>
              <div
                className={`w-6 h-6 rounded-md flex items-center justify-center shrink-0 ${
                  zakatFitrPaid ? 'bg-emerald-400 text-slate-950 font-bold' : 'border border-slate-600'
                }`}
              >
                {zakatFitrPaid && <Check size={16} strokeWidth={3} />}
              </div>
            </button>
          </div>

          {/* Fidyah & Zakat al-Mal */}
          <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-white/10 border-b border-white/10 pb-6 gap-6">
            <div className="space-y-3 md:pr-6">
              <h4 className="text-sm font-black text-white">Fidyah Calculator (Chronic Illness / Elderly)</h4>
              <p className="text-xs text-slate-400">
                If unable to fast or make up missed days permanently, feed one needy person per missed day (${costPerPerson}/day).
              </p>
              <div className="flex items-center justify-between gap-4 pt-1">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setFidyahDaysMissed((d) => Math.max(0, d - 1))}
                    className="min-w-[38px] min-h-[38px] rounded-lg border border-white/15 flex items-center justify-center cursor-pointer"
                  >
                    <Minus size={14} />
                  </button>
                  <span className="font-mono font-bold text-sm tabular-nums min-w-[70px] text-center">
                    {fidyahDaysMissed} Days
                  </span>
                  <button
                    type="button"
                    onClick={() => setFidyahDaysMissed((d) => Math.min(30, d + 1))}
                    className="min-w-[38px] min-h-[38px] rounded-lg bg-white/10 flex items-center justify-center cursor-pointer"
                  >
                    <Plus size={14} />
                  </button>
                </div>
                <span className="text-xl font-black font-mono text-emerald-300 tabular-nums">
                  ${fidyahDaysMissed * costPerPerson} Fidyah
                </span>
              </div>
            </div>

            <div className="pt-4 md:pt-0 md:pl-6 space-y-3">
              <h4 className="text-sm font-black text-white">Zakat al-Mal (2.5% Annual Wealth)</h4>
              <p className="text-xs text-slate-400">
                Many believers give their annual 2.5% Zakat in Ramadan for multiplied reward (if wealth held 1 lunar year above Nisab).
              </p>
              <div className="flex items-center justify-between gap-4 pt-1">
                <label className="text-xs text-slate-300 flex items-center gap-2">
                  <span>Savings ($):</span>
                  <input
                    type="number"
                    min="0"
                    step="100"
                    value={eligibleWealth}
                    onChange={(e) => setEligibleWealth(Math.max(0, Number(e.target.value) || 0))}
                    className="w-28 bg-white/5 border border-white/15 rounded-lg px-2.5 py-1.5 text-sm font-mono text-white tabular-nums"
                  />
                </label>
                <span className="text-xl font-black font-mono text-amber-300 tabular-nums">
                  ${(eligibleWealth * 0.025).toFixed(2)}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 8: COMPLETE RAMADAN FIQH, EXEMPTIONS & EID AL-FITR GUIDE */}
      {activeTab === 'guide' && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-white/10 border-b border-white/10 pb-6 gap-6">
            <div className="space-y-2 md:pr-6">
              <h3 className="text-base font-black text-emerald-300 flex items-center gap-2">
                <Shield size={17} /> Does NOT Break the Fast
              </h3>
              <ul className="space-y-1.5 text-xs text-slate-300 leading-relaxed">
                <li>• Eating or drinking out of genuine forgetfulness (complete the fast — Sahih Bukhari).</li>
                <li>• Using Miswak or toothpaste cautiously without swallowing.</li>
                <li>• Rinsing the mouth/nose gently in Wudu without inhaling deeply.</li>
                <li>• Showering to cool down, eye/ear drops, or non-nutritive injections/blood tests.</li>
                <li>• Unintentional inhalation of dust/steam or swallowing normal saliva.</li>
              </ul>
            </div>

            <div className="pt-4 md:pt-0 md:pl-6 space-y-2">
              <h3 className="text-base font-black text-amber-300 flex items-center gap-2">
                <Scale size={17} /> Invalidates the Fast & Requires Qada
              </h3>
              <ul className="space-y-1.5 text-xs text-slate-300 leading-relaxed">
                <li>• Intentional eating, drinking, or smoking during daylight hours.</li>
                <li>• Deliberate vomiting (unintentional vomiting does not break the fast).</li>
                <li>• Nutritive IV infusions intended as food/hydration replacement.</li>
                <li>• Onset of menstruation or postpartum bleeding (make up missed days later).</li>
              </ul>
            </div>
          </div>

          <div className="space-y-3 pb-6 border-b border-white/10">
            <h3 className="text-base font-black text-white">Exemptions, Travel & Make-Up (Qada)</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs text-slate-300">
              <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 space-y-1">
                <p className="font-bold text-amber-300">Travelers & Temporary Illness</p>
                <p className="text-slate-400">Permitted to pause fasting when travel/illness causes hardship; make up missed days later (2:184).</p>
              </div>
              <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 space-y-1">
                <p className="font-bold text-amber-300">Pregnant & Nursing Mothers</p>
                <p className="text-slate-400">Permitted to pause if concerned for mother or child’s health; make up missed days when able.</p>
              </div>
              <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 space-y-1">
                <p className="font-bold text-amber-300">Elderly & Chronic Illness</p>
                <p className="text-slate-400">When permanently unable to fast, pay Fidyah (feed one needy person per missed day).</p>
              </div>
              <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 space-y-1">
                <p className="font-bold text-amber-300">Menstruation & Postpartum</p>
                <p className="text-slate-400">Fasting is paused during bleeding and made up after Ramadan; Adhkar, Du’a & charity remain encouraged.</p>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="text-base font-black text-white flex items-center gap-2">
              <Compass size={17} className="text-amber-400" />
              Eid al-Fitr Sunnahs & the 6 Days of Shawwal
            </h3>
            <ul className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-xs text-slate-300">
              <li>• Pay Zakat al-Fitr before heading to the Eid prayer ground.</li>
              <li>• Perform Ghusl, wear your cleanest attire, and apply fragrance.</li>
              <li>• Eat an odd number of dates (1, 3, or 5) before Eid al-Fitr prayer.</li>
              <li>• Recite Eid Takbirat from sunset of the last night until Eid prayer.</li>
              <li>• Take one route to Eid prayer and return by a different route (Bukhari).</li>
              <li>• Fast 6 days in Shawwal after Eid: equals fasting an entire lifetime (Muslim 1164).</li>
            </ul>
          </div>
        </div>
      )}

      {/* TAB 9: RAMADAN ALARMS & CONTINUOUS REMINDERS */}
      {activeTab === 'reminders' && (
        <div className="space-y-6">
          <div className="pb-4 border-b border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <h3 className="text-lg font-black text-white flex items-center gap-2">
                <Bell className="text-amber-400" size={20} />
                Background Ramadan Alarms & Continuous Dhikr
              </h3>
              <p className="text-xs text-slate-300">
                Delivers locked-screen & APK alerts for Suhoor, Imsak, Golden Iftar Du’a, Iftar, and Taraweeh.
              </p>
            </div>
            <button
              type="button"
              onClick={async () => {
                const ok = await notificationService.triggerTestRamadanAlarm(2);
                setReminderToast(
                  ok
                    ? 'Test Ramadan notification fired — check your device notification shade.'
                    : 'Please enable notification permission to receive locked-screen alerts.'
                );
                setTimeout(() => setReminderToast(null), 4000);
              }}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs cursor-pointer shrink-0"
            >
              Test Ramadan Alert
            </button>
          </div>

          <div className="divide-y divide-white/10 border-b border-white/10">
            {[
              {
                label: 'Master Ramadan Background Alarms',
                desc: 'Automatically arm background Suhoor, Imsak, Iftar & Taraweeh alerts',
                value: ramadanAlarmsEnabled,
                toggle: () => {
                  const next = !ramadanAlarmsEnabled;
                  setRamadanAlarmsEnabled(next);
                  localStorage.setItem('ramadan_alarms_enabled', String(next));
                  syncRamadanAlarmSchedule();
                }
              },
              {
                label: `Suhoor & Imsak Wake-Up (${fastingProgress.suhoorRecommendedStr} / ${fastingProgress.imsakStr})`,
                desc: '45 mins and 10 mins before Fajr to eat Suhoor and finalize Niyyah',
                value: suhoorAlertEnabled,
                toggle: () => {
                  const next = !suhoorAlertEnabled;
                  setSuhoorAlertEnabled(next);
                  localStorage.setItem('ramadan_suhoor_alert', String(next));
                  syncRamadanAlarmSchedule();
                }
              },
              {
                label: `Golden Iftar Du’a & Sunset Alert (15m pre-${fastingProgress.maghribStr})`,
                desc: 'Reminds you 15 minutes before sunset for answered Du’a and at Maghrib',
                value: iftarDuaAlertEnabled,
                toggle: () => {
                  const next = !iftarDuaAlertEnabled;
                  setIftarDuaAlertEnabled(next);
                  localStorage.setItem('ramadan_iftar_dua_alert', String(next));
                  syncRamadanAlarmSchedule();
                }
              },
              {
                label: `Taraweeh & Qiyam Call (20m post-${fastingProgress.ishaStr})`,
                desc: 'Evening reminder after Isha for Taraweeh & Witr',
                value: taraweehAlertEnabled,
                toggle: () => {
                  const next = !taraweehAlertEnabled;
                  setTaraweehAlertEnabled(next);
                  localStorage.setItem('ramadan_taraweeh_alert', String(next));
                  syncRamadanAlarmSchedule();
                }
              },
              {
                label: 'Continuous Dhikr & Sunnah Mindfulness Loop',
                desc: 'Periodic soothing chimes & Ramadan remembrance prompts while app is open',
                value: enableContinuousReminders,
                toggle: toggleContinuousReminders
              },
              {
                label: 'Serene Chime Sound Effects',
                desc: 'Play gentle chime when logging deeds, hydration, or Dhikr intervals',
                value: chimeSoundEnabled,
                toggle: () => {
                  const next = !chimeSoundEnabled;
                  setChimeSoundEnabled(next);
                  localStorage.setItem('ramadan_chime_sound', String(next));
                }
              }
            ].map((row, idx) => (
              <div key={idx} className="py-4 flex items-center justify-between gap-4">
                <div>
                  <h4 className="text-sm font-black text-white">{row.label}</h4>
                  <p className="text-xs text-slate-400">{row.desc}</p>
                </div>
                <button
                  type="button"
                  onClick={row.toggle}
                  className={`min-h-[40px] px-4 py-2 rounded-xl text-xs font-black transition-colors cursor-pointer shrink-0 ${
                    row.value
                      ? 'bg-amber-400 text-slate-950'
                      : 'border border-white/15 text-slate-300 hover:text-white'
                  }`}
                >
                  {row.value ? 'ON' : 'OFF'}
                </button>
              </div>
            ))}
          </div>

          <div className="space-y-3">
            <label className="text-xs font-bold text-slate-300 block">Continuous Dhikr Loop Interval</label>
            <div className="flex flex-wrap gap-2">
              {[15, 30, 45, 60].map((mins) => (
                <button
                  type="button"
                  key={mins}
                  onClick={() => {
                    setReminderIntervalMinutes(mins);
                    localStorage.setItem('ramadan_reminder_interval', String(mins));
                  }}
                  className={`min-h-[40px] px-4 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer tabular-nums ${
                    reminderIntervalMinutes === mins
                      ? 'bg-amber-400 text-slate-950'
                      : 'border border-white/10 text-slate-300 hover:text-white'
                  }`}
                >
                  Every {mins} Minutes
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
}
