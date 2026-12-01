export interface BabyNameItem {
  id: string;
  name: string;
  arabic: string;
  meaning: string;
  origin: string;
  gender: 'boy' | 'girl';
  pronunciation: string;
  virtue?: string;
  isQuranic?: boolean;
}

export const ISLAMIC_BABY_NAMES: BabyNameItem[] = [
  {
    "id": "b1",
    "name": "Muhammad",
    "arabic": "مُحَمَّد",
    "meaning": "Praiseworthy, the most praised",
    "origin": "Prophet Muhammad (ﷺ), Quranic",
    "pronunciation": "Moo-HAM-mad",
    "isQuranic": true,
    "gender": "boy",
    "virtue": "Name of the final Messenger of Allah"
  },
  {
    "id": "b2",
    "name": "Ahmad",
    "arabic": "أَحْمَد",
    "meaning": "Highly praised, thankful to God",
    "origin": "Surah As-Saff (61:6)",
    "pronunciation": "AH-mad",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b3",
    "name": "Ibrahim",
    "arabic": "إِبْرَاهِيم",
    "meaning": "Father of nations, friend of God",
    "origin": "Prophet Ibrahim (AS)",
    "pronunciation": "Ib-ra-HEEM",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b4",
    "name": "Yusuf",
    "arabic": "يُوسُف",
    "meaning": "God increases in beauty and piety",
    "origin": "Prophet Yusuf (AS)",
    "pronunciation": "YOO-soof",
    "isQuranic": true,
    "gender": "boy",
    "virtue": "Symbol of radiant beauty and patience"
  },
  {
    "id": "b5",
    "name": "Musa",
    "arabic": "مُوسَى",
    "meaning": "Saved from the water, courageous leader",
    "origin": "Prophet Musa (AS)",
    "pronunciation": "MOO-sah",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b6",
    "name": "Isa",
    "arabic": "عِيسَى",
    "meaning": "Salvation, blessed messenger",
    "origin": "Prophet Isa (AS)",
    "pronunciation": "EE-sah",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b7",
    "name": "Yahya",
    "arabic": "يَحْيَى",
    "meaning": "He shall live, pious from youth",
    "origin": "Prophet Yahya (AS)",
    "pronunciation": "YAH-yah",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b8",
    "name": "Idris",
    "arabic": "إِدْرِيس",
    "meaning": "Scholarly, elevated station",
    "origin": "Prophet Idris (AS)",
    "pronunciation": "Id-REES",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b9",
    "name": "Nuh",
    "arabic": "نُوح",
    "meaning": "Rest, comfort, caller to truth",
    "origin": "Prophet Nuh (AS)",
    "pronunciation": "NOOH",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b10",
    "name": "Sulaiman",
    "arabic": "سُلَيْمَان",
    "meaning": "Man of peace, blessed with wisdom",
    "origin": "Prophet Sulaiman (AS)",
    "pronunciation": "Soo-lay-MAHN",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b11",
    "name": "Dawud",
    "arabic": "دَاوُد",
    "meaning": "Beloved psalmist of Allah",
    "origin": "Prophet Dawud (AS)",
    "pronunciation": "Dah-WOOD",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b12",
    "name": "Ismail",
    "arabic": "إِسْمَاعِيل",
    "meaning": "God hears prayer, obedient servant",
    "origin": "Prophet Ismail (AS)",
    "pronunciation": "Is-mah-EEL",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b13",
    "name": "Ishaq",
    "arabic": "إِسْحَاق",
    "meaning": "Joyful laughter, blessing",
    "origin": "Prophet Ishaq (AS)",
    "pronunciation": "Is-HAHK",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b14",
    "name": "Yaqub",
    "arabic": "يَعْقُوب",
    "meaning": "He who follows; supplanter, steadfast and patient patriarch (Prophet Jacob)",
    "origin": "Prophet Yaqub (AS)",
    "pronunciation": "Yah-KOOB",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b15",
    "name": "Yunus",
    "arabic": "يُونُس",
    "meaning": "Dove; emblem of peace and repentance (Prophet Jonah / Dhun-Nun)",
    "origin": "Prophet Yunus (AS)",
    "pronunciation": "YOO-noos",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b16",
    "name": "Ayyub",
    "arabic": "أَيُّوب",
    "meaning": "Returning to God, paragon of patience",
    "origin": "Prophet Ayyub (AS)",
    "pronunciation": "Ay-YOOB",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b17",
    "name": "Harun",
    "arabic": "هَارُون",
    "meaning": "Eloquent leader, elevated",
    "origin": "Prophet Harun (AS)",
    "pronunciation": "Hah-ROON",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b18",
    "name": "Zakariya",
    "arabic": "زَكَرِيَّا",
    "meaning": "Allah has remembered (Prophet Zechariah)",
    "origin": "Prophet Zakariya (AS)",
    "pronunciation": "Zah-kah-REE-yah",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b19",
    "name": "Hud",
    "arabic": "هُود",
    "meaning": "Guided to truth, gentle and composed (Prophet Hud)",
    "origin": "Surah Hud (11:50)",
    "pronunciation": "HOOD",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b20",
    "name": "Saleh",
    "arabic": "صَالِح",
    "meaning": "Righteous, pious, virtuous and upright (Prophet Saleh)",
    "origin": "Surah Al-Araf (7:73)",
    "pronunciation": "SAH-leh",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b21",
    "name": "Shuayb",
    "arabic": "شُعَيْب",
    "meaning": "He who guides to the right path; eloquent preacher (Prophet Shu'ayb)",
    "origin": "Surah Al-Araf (7:85)",
    "pronunciation": "Shoo-AYB",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b22",
    "name": "Ilyas",
    "arabic": "إِلْيَاس",
    "meaning": "My God is Allah (Prophet Elijah)",
    "origin": "Surah Al-Anam (6:85)",
    "pronunciation": "Il-YAHS",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b23",
    "name": "Al-Yasa",
    "arabic": "الْيَسَع",
    "meaning": "God is salvation (Prophet Elisha)",
    "origin": "Surah Al-Anam (6:86)",
    "pronunciation": "Al-Yah-SAH",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b24",
    "name": "Dhul-Kifl",
    "arabic": "ذُو الْكِفْل",
    "meaning": "Possessor of double portion of reward",
    "origin": "Prophet Dhul-Kifl (AS)",
    "pronunciation": "Dhil-KIFL",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b25",
    "name": "Adam",
    "arabic": "آدَم",
    "meaning": "Created from earth, father of humanity",
    "origin": "Surah Al-Baqarah (2:31)",
    "pronunciation": "AH-dam",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b26",
    "name": "Abu Bakr",
    "arabic": "أَبُو بَكْر",
    "meaning": "Pioneer of truth, noble father",
    "origin": "Abu Bakr As-Siddiq (RA)",
    "pronunciation": "Ah-boo BAK-r",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b27",
    "name": "Umar",
    "arabic": "عُمَر",
    "meaning": "Flourishing, long-lived, life",
    "origin": "Umar ibn Al-Khattab (RA)",
    "pronunciation": "OO-mar",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b28",
    "name": "Uthman",
    "arabic": "عُثْمَان",
    "meaning": "Young bustard; wise, modest, generous Dhun-Nurayn",
    "origin": "Uthman ibn Affan (RA)",
    "pronunciation": "Ooth-MAHN",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b29",
    "name": "Ali",
    "arabic": "عَلِيّ",
    "meaning": "Exalted, noble, high station",
    "origin": "Ali ibn Abi Talib (RA)",
    "pronunciation": "Ah-LEE",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b30",
    "name": "Hamza",
    "arabic": "حَمْزَة",
    "meaning": "Steadfast lion of Allah",
    "origin": "Hamza ibn Abdul-Muttalib (RA)",
    "pronunciation": "HAM-zah",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b31",
    "name": "Bilal",
    "arabic": "بِلَال",
    "meaning": "Moisture, victor over thirst",
    "origin": "Bilal ibn Rabah (RA)",
    "pronunciation": "Bih-LAHL",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b32",
    "name": "Zaid",
    "arabic": "زَيْد",
    "meaning": "Abundance, growth, progress",
    "origin": "Surah Al-Ahzab (33:37)",
    "pronunciation": "ZAYD",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b33",
    "name": "Hasan",
    "arabic": "حَسَن",
    "meaning": "Handsome, good character",
    "origin": "Al-Hasan ibn Ali (RA)",
    "pronunciation": "HAH-san",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b34",
    "name": "Husayn",
    "arabic": "حُسَيْن",
    "meaning": "Cherished, little beauty",
    "origin": "Al-Husayn ibn Ali (RA)",
    "pronunciation": "Hoo-SAYN",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b35",
    "name": "Zubair",
    "arabic": "زُبَيْر",
    "meaning": "Strong, brave intellect",
    "origin": "Az-Zubair ibn Al-Awwam (RA)",
    "pronunciation": "Zoo-BAYR",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b36",
    "name": "Talha",
    "arabic": "طَلْحَة",
    "meaning": "Fruitful tree of Paradise",
    "origin": "Talha ibn Ubaidullah (RA)",
    "pronunciation": "TAL-hah",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b37",
    "name": "Saad",
    "arabic": "سَعْد",
    "meaning": "Good fortune, felicity, joy",
    "origin": "Sa’d ibn Abi Waqqas (RA)",
    "pronunciation": "SAH-ad",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b38",
    "name": "Saeed",
    "arabic": "سَعِيد",
    "meaning": "Happy, prosperous, blessed",
    "origin": "Arabic classic",
    "pronunciation": "Sah-EED",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b39",
    "name": "Abdur-Rahman",
    "arabic": "عَبْدُ الرَّحْمَن",
    "meaning": "Servant of the Most Compassionate",
    "origin": "Abdur-Rahman ibn Awf (RA)",
    "pronunciation": "Ab-dur-Rah-MAHN",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b40",
    "name": "Abu Ubaidah",
    "arabic": "أَبُو عُبَيْدَة",
    "meaning": "Trustee of this Ummah",
    "origin": "Abu Ubaidah ibn Al-Jarrah (RA)",
    "pronunciation": "Ah-boo Oo-BAY-dah",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b41",
    "name": "Khalid",
    "arabic": "خَالِد",
    "meaning": "Enduring victor, sword of Allah",
    "origin": "Khalid ibn Al-Walid (RA)",
    "pronunciation": "KHAH-lid",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b42",
    "name": "Salman",
    "arabic": "سَلْمَان",
    "meaning": "Seeker of ultimate truth, peace",
    "origin": "Salman Al-Farsi (RA)",
    "pronunciation": "Sal-MAHN",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b43",
    "name": "Abu Dharr",
    "arabic": "أَبُو ذَرّ",
    "meaning": "Possessor of light, ascetic hero",
    "origin": "Abu Dharr Al-Ghifari (RA)",
    "pronunciation": "Ah-boo DHARR",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b44",
    "name": "Miqdad",
    "arabic": "مِقْدَاد",
    "meaning": "Courageous warrior, brave defender",
    "origin": "Al-Miqdad ibn Amr (RA)",
    "pronunciation": "Mik-DAHD",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b45",
    "name": "Ammar",
    "arabic": "عَمَّار",
    "meaning": "Builder of faith, pious",
    "origin": "Ammar ibn Yasir (RA)",
    "pronunciation": "Am-MAHR",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b46",
    "name": "Hudhayfah",
    "arabic": "حُذَيْفَة",
    "meaning": "Discreet, keeper of secrets",
    "origin": "Hudhayfah ibn Al-Yaman (RA)",
    "pronunciation": "Hoo-dhay-FAH",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b47",
    "name": "Muadh",
    "arabic": "مُعَاذ",
    "meaning": "Protected by Allah, scholar of Halal",
    "origin": "Mu’adh ibn Jabal (RA)",
    "pronunciation": "Moo-AHDH",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b48",
    "name": "Musab",
    "arabic": "مُصْعَب",
    "meaning": "Enduring ambassador of Islam",
    "origin": "Mus’ab ibn Umayr (RA)",
    "pronunciation": "MOOS-ab",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b49",
    "name": "Usamah",
    "arabic": "أُسَامَة",
    "meaning": "Brave lion, beloved commander",
    "origin": "Usamah ibn Zaid (RA)",
    "pronunciation": "Oo-SAH-mah",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b50",
    "name": "Anas",
    "arabic": "أَنَس",
    "meaning": "Affection, friendly companion",
    "origin": "Anas ibn Malik (RA)",
    "pronunciation": "AH-nas",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b51",
    "name": "Jabir",
    "arabic": "جَابِر",
    "meaning": "Consoler of the broken-hearted",
    "origin": "Jabir ibn Abdullah (RA)",
    "pronunciation": "JAH-bir",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b52",
    "name": "Jafar",
    "arabic": "جَعْفَر",
    "meaning": "Stream of Paradise, flying martyr",
    "origin": "Jafar ibn Abi Talib (RA)",
    "pronunciation": "JAH-far",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b53",
    "name": "Abdullah",
    "arabic": "عَبْدُ اللَّه",
    "meaning": "Servant of Allah (Beloved name)",
    "origin": "Abdullah ibn Mas’ud (RA)",
    "pronunciation": "Ab-dool-LAH",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b54",
    "name": "Abdullah ibn Abbas",
    "arabic": "ابْنُ عَبَّاس",
    "meaning": "Scholar of the Quran, interpreter",
    "origin": "Ibn Abbas (RA)",
    "pronunciation": "Ibn Ahb-BAHS",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b55",
    "name": "Abdullah ibn Umar",
    "arabic": "ابْنُ عُمَر",
    "meaning": "Strict follower of the Sunnah",
    "origin": "Ibn Umar (RA)",
    "pronunciation": "Ibn OO-mar",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b56",
    "name": "Ubayy",
    "arabic": "أُبَيّ",
    "meaning": "High-spirited, master reciter",
    "origin": "Ubayy ibn Ka’b (RA)",
    "pronunciation": "Oo-BAYY",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b57",
    "name": "Thabit",
    "arabic": "ثَابِت",
    "meaning": "Steadfast orator of the Prophet",
    "origin": "Thabit ibn Qais (RA)",
    "pronunciation": "THAH-bit",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b58",
    "name": "Suhayb",
    "arabic": "صُهَيْب",
    "meaning": "Roman companion who sacrificed wealth",
    "origin": "Suhayb Ar-Rumi (RA)",
    "pronunciation": "Soo-HAYB",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b59",
    "name": "Tamim",
    "arabic": "تَمِيم",
    "meaning": "Complete, perfected in character",
    "origin": "Tamim Al-Dari (RA)",
    "pronunciation": "Tah-MEEM",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b60",
    "name": "Qais",
    "arabic": "قَيْس",
    "meaning": "Firm measure, strength",
    "origin": "Qais ibn Saad (RA)",
    "pronunciation": "KAYS",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b61",
    "name": "Nuaym",
    "arabic": "نُعَيْم",
    "meaning": "Gentle soul blessed with peace",
    "origin": "Nu’aym ibn Mas’ud (RA)",
    "pronunciation": "Noo-AYM",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b62",
    "name": "Baraa",
    "arabic": "بَرَاء",
    "meaning": "Innocence, purity, hero of Yamamah",
    "origin": "Al-Baraa ibn Malik (RA)",
    "pronunciation": "Bah-RAH",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b63",
    "name": "Salamah",
    "arabic": "سَلَمَة",
    "meaning": "Peace, safety, swift runner",
    "origin": "Salamah ibn Al-Akwa (RA)",
    "pronunciation": "Sah-LAH-mah",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b64",
    "name": "Khabbab",
    "arabic": "خَبَّاب",
    "meaning": "Enduring believer of truth",
    "origin": "Khabbab ibn Al-Aratt (RA)",
    "pronunciation": "Khab-BAHB",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b65",
    "name": "Amr",
    "arabic": "عَمْرُو",
    "meaning": "Long-lived, prosperous builder",
    "origin": "Amr ibn Al-Aas (RA)",
    "pronunciation": "AMR",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b66",
    "name": "Shurahbil",
    "arabic": "شُرَحْبِيل",
    "meaning": "Brave commander of Levant",
    "origin": "Shurahbil ibn Hasana (RA)",
    "pronunciation": "Shoo-rah-BEEL",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b67",
    "name": "Yazid ibn Abi Sufyan",
    "arabic": "يَزِيد",
    "meaning": "He increases in goodness and nobility (righteous commander)",
    "origin": "Sahabi commander",
    "pronunciation": "Yah-ZEED",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b68",
    "name": "Abu Ayyub",
    "arabic": "أَبُو أَيُّوب",
    "meaning": "Host of the Prophet in Madinah",
    "origin": "Abu Ayyub Al-Ansari (RA)",
    "pronunciation": "Ah-boo Ay-YOOB",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b69",
    "name": "Asim",
    "arabic": "عَاصِم",
    "meaning": "Protector from harm",
    "origin": "Asim ibn Thabit (RA)",
    "pronunciation": "AH-sim",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b70",
    "name": "Hanzalah",
    "arabic": "حَنْظَلَة",
    "meaning": "Desert colocynth; resilient martyr washed by angels at Uhud",
    "origin": "Hanzalah ibn Abi Amir (RA)",
    "pronunciation": "Han-ZAH-lah",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b71",
    "name": "Sahl",
    "arabic": "سَهْل",
    "meaning": "Easy-going, generous spirit",
    "origin": "Sahl ibn Saad (RA)",
    "pronunciation": "SAHL",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b72",
    "name": "Safwan",
    "arabic": "صَفْوَان",
    "meaning": "Pure shining stone",
    "origin": "Safwan ibn Umayyah (RA)",
    "pronunciation": "Saf-WAHN",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b73",
    "name": "Ubadah",
    "arabic": "عُبَادَة",
    "meaning": "Devoted worshipper of Allah",
    "origin": "Ubadah ibn Al-Samit (RA)",
    "pronunciation": "Oo-BAH-dah",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b74",
    "name": "Hassan",
    "arabic": "حَسَّان",
    "meaning": "Poet of the Prophet (ﷺ)",
    "origin": "Hassan ibn Thabit (RA)",
    "pronunciation": "Has-SAHN",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b75",
    "name": "Kaab",
    "arabic": "كَعْب",
    "meaning": "Noble elevated station, poet",
    "origin": "Ka’b ibn Malik (RA)",
    "pronunciation": "KAHB",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b76",
    "name": "Abdul-Ahad",
    "arabic": "عَبْدُ الأَحَد",
    "meaning": "Servant of the Only One",
    "origin": "Quranic Divine Name",
    "pronunciation": "Ab-dool-AH-had",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b77",
    "name": "Abdul-Alim",
    "arabic": "عَبْدُ الْعَلِيم",
    "meaning": "Servant of the All-Knowing",
    "origin": "Quranic Divine Name",
    "pronunciation": "Ab-dool-Ah-LEEM",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b78",
    "name": "Abdul-Azim",
    "arabic": "عَبْدُ الْعَظِيم",
    "meaning": "Servant of the Magnificent",
    "origin": "Quranic Divine Name",
    "pronunciation": "Ab-dool-Ah-ZEEM",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b79",
    "name": "Abdul-Aziz",
    "arabic": "عَبْدُ الْعَزِيز",
    "meaning": "Servant of the Almighty",
    "origin": "Quranic Divine Name",
    "pronunciation": "Ab-dool-Ah-ZEEZ",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b80",
    "name": "Abdul-Badi",
    "arabic": "عَبْدُ الْبَدِيع",
    "meaning": "Servant of the Incomparable Originator",
    "origin": "Quranic Divine Name",
    "pronunciation": "Ab-dool-Bah-DEE",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b81",
    "name": "Abdul-Baqi",
    "arabic": "عَبْدُ الْبَاقِي",
    "meaning": "Servant of the Everlasting",
    "origin": "Quranic Divine Name",
    "pronunciation": "Ab-dool-BAH-kee",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b82",
    "name": "Abdul-Bari",
    "arabic": "عَبْدُ الْبَارِئ",
    "meaning": "Servant of the Evolver",
    "origin": "Quranic Divine Name",
    "pronunciation": "Ab-dool-BAH-ree",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b83",
    "name": "Abdul-Basir",
    "arabic": "عَبْدُ الْبَصِير",
    "meaning": "Servant of the All-Seeing",
    "origin": "Quranic Divine Name",
    "pronunciation": "Ab-dool-Bah-SEER",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b84",
    "name": "Abdul-Basit",
    "arabic": "عَبْدُ الْبَاسِط",
    "meaning": "Servant of the Expander",
    "origin": "Quranic Divine Name",
    "pronunciation": "Ab-dool-BAH-sit",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b85",
    "name": "Abdul-Fattah",
    "arabic": "عَبْدُ الْفَتَّاح",
    "meaning": "Servant of the Opener of Doors",
    "origin": "Quranic Divine Name",
    "pronunciation": "Ab-dool-Fat-TAH",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b86",
    "name": "Abdul-Ghaffar",
    "arabic": "عَبْدُ الْغَفَّار",
    "meaning": "Servant of the Great Forgiver",
    "origin": "Quranic Divine Name",
    "pronunciation": "Ab-dool-Ghaf-FAHR",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b87",
    "name": "Abdul-Ghafur",
    "arabic": "عَبْدُ الْغَفُور",
    "meaning": "Servant of the All-Forgiving",
    "origin": "Quranic Divine Name",
    "pronunciation": "Ab-dool-Gha-FOOR",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b88",
    "name": "Abdul-Hadi",
    "arabic": "عَبْدُ الْهَادِي",
    "meaning": "Servant of the Supreme Guide",
    "origin": "Quranic Divine Name",
    "pronunciation": "Ab-dool-HAH-dee",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b89",
    "name": "Abdul-Hafiz",
    "arabic": "عَبْدُ الْحَفِيظ",
    "meaning": "Servant of the Preserver",
    "origin": "Quranic Divine Name",
    "pronunciation": "Ab-dool-Hah-FEEZ",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b90",
    "name": "Abdul-Hakim",
    "arabic": "عَبْدُ الْحَكِيم",
    "meaning": "Servant of the Perfectly Wise",
    "origin": "Quranic Divine Name",
    "pronunciation": "Ab-dool-Hah-KEEM",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b91",
    "name": "Abdul-Halim",
    "arabic": "عَبْدُ الْحَلِيم",
    "meaning": "Servant of the Forbearing",
    "origin": "Quranic Divine Name",
    "pronunciation": "Ab-dool-Hah-LEEM",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b92",
    "name": "Abdul-Hamid",
    "arabic": "عَبْدُ الْحَمِيد",
    "meaning": "Servant of the All-Praiseworthy",
    "origin": "Quranic Divine Name",
    "pronunciation": "Ab-dool-Hah-MEED",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b93",
    "name": "Abdul-Haqq",
    "arabic": "عَبْدُ الْحَقّ",
    "meaning": "Servant of the Absolute Truth",
    "origin": "Quranic Divine Name",
    "pronunciation": "Ab-dool-HAKK",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b94",
    "name": "Abdul-Hasib",
    "arabic": "عَبْدُ الْحَسِيب",
    "meaning": "Servant of the Reckoner",
    "origin": "Quranic Divine Name",
    "pronunciation": "Ab-dool-Hah-SEEB",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b95",
    "name": "Abdul-Hayy",
    "arabic": "عَبْدُ الْحَيّ",
    "meaning": "Servant of the Ever-Living",
    "origin": "Quranic Divine Name",
    "pronunciation": "Ab-dool-HAYY",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b96",
    "name": "Abdul-Jabbar",
    "arabic": "عَبْدُ الْجَبَّار",
    "meaning": "Servant of the Irresistible",
    "origin": "Quranic Divine Name",
    "pronunciation": "Ab-dool-Jahb-BAHR",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b97",
    "name": "Abdul-Jalil",
    "arabic": "عَبْدُ الْجَلِيل",
    "meaning": "Servant of the Majestic",
    "origin": "Quranic Divine Name",
    "pronunciation": "Ab-dool-Jah-LEEL",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b98",
    "name": "Abdul-Kabir",
    "arabic": "عَبْدُ الْكَبِير",
    "meaning": "Servant of the Greatest",
    "origin": "Quranic Divine Name",
    "pronunciation": "Ab-dool-Kah-BEER",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b99",
    "name": "Abdul-Karim",
    "arabic": "عَبْدُ الْكَرِيم",
    "meaning": "Servant of the Most Generous",
    "origin": "Quranic Divine Name",
    "pronunciation": "Ab-dool-Kah-REEM",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b100",
    "name": "Abdul-Khabir",
    "arabic": "عَبْدُ الْخَبِير",
    "meaning": "Servant of the All-Aware",
    "origin": "Quranic Divine Name",
    "pronunciation": "Ab-dool-Khah-BEER",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b101",
    "name": "Abdul-Khaliq",
    "arabic": "عَبْدُ الْخَالِق",
    "meaning": "Servant of the Creator",
    "origin": "Quranic Divine Name",
    "pronunciation": "Ab-dool-KHAH-lik",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b102",
    "name": "Abdul-Latif",
    "arabic": "عَبْدُ اللَّطِيف",
    "meaning": "Servant of the Subtle & Kind",
    "origin": "Quranic Divine Name",
    "pronunciation": "Ab-dool-Lah-TEEF",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b103",
    "name": "Abdul-Majid",
    "arabic": "عَبْدُ الْمَجِيد",
    "meaning": "Servant of the All-Glorious",
    "origin": "Quranic Divine Name",
    "pronunciation": "Ab-dool-Mah-JEED",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b104",
    "name": "Abdul-Malik",
    "arabic": "عَبْدُ الْمَلِك",
    "meaning": "Servant of the Sovereign King",
    "origin": "Quranic Divine Name",
    "pronunciation": "Ab-dool-MAH-lik",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b105",
    "name": "Abdul-Matin",
    "arabic": "عَبْدُ الْمَتِين",
    "meaning": "Servant of the Firm & Steadfast",
    "origin": "Quranic Divine Name",
    "pronunciation": "Ab-dool-Mah-TEEN",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b106",
    "name": "Abdul-Muqtadir",
    "arabic": "عَبْدُ الْمُقْتَدِر",
    "meaning": "Servant of the Omnipotent",
    "origin": "Quranic Divine Name",
    "pronunciation": "Ab-dool-Mook-tah-DIR",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b107",
    "name": "Abdul-Mumin",
    "arabic": "عَبْدُ الْمُؤْمِن",
    "meaning": "Servant of the Guardian of Faith",
    "origin": "Quranic Divine Name",
    "pronunciation": "Ab-dool-MOO-min",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b108",
    "name": "Abdul-Muhaymin",
    "arabic": "عَبْدُ الْمُهَيْمِن",
    "meaning": "Servant of the Overseer",
    "origin": "Quranic Divine Name",
    "pronunciation": "Ab-dool-Moo-HAY-min",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b109",
    "name": "Abdul-Mujib",
    "arabic": "عَبْدُ الْمُجِيب",
    "meaning": "Servant of the Responsive to Prayer",
    "origin": "Quranic Divine Name",
    "pronunciation": "Ab-dool-Moo-JEEB",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b110",
    "name": "Abdul-Muizz",
    "arabic": "عَبْدُ الْمُعِزّ",
    "meaning": "Servant of the Bestower of Honor",
    "origin": "Quranic Divine Name",
    "pronunciation": "Ab-dool-Moo-EZZ",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b111",
    "name": "Abdul-Nasir",
    "arabic": "عَبْدُ النَّاصِر",
    "meaning": "Servant of the Helper & Victor",
    "origin": "Quranic Divine Name",
    "pronunciation": "Ab-doon-NAH-sir",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b112",
    "name": "Abdul-Qadir",
    "arabic": "عَبْدُ الْقَادِر",
    "meaning": "Servant of the All-Capable",
    "origin": "Quranic Divine Name",
    "pronunciation": "Ab-dool-KAH-dir",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b113",
    "name": "Abdul-Qahhar",
    "arabic": "عَبْدُ الْقَهَّار",
    "meaning": "Servant of the Subduer",
    "origin": "Quranic Divine Name",
    "pronunciation": "Ab-dool-Kah-HAHR",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b114",
    "name": "Abdul-Qawiyy",
    "arabic": "عَبْدُ الْقَوِيّ",
    "meaning": "Servant of the All-Strong",
    "origin": "Quranic Divine Name",
    "pronunciation": "Ab-dool-Kah-WEE",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b115",
    "name": "Abdul-Qayyum",
    "arabic": "عَبْدُ الْقَيُّوم",
    "meaning": "Servant of the Self-Subsisting",
    "origin": "Quranic Divine Name",
    "pronunciation": "Ab-dool-Kay-YOOM",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b116",
    "name": "Abdul-Quddus",
    "arabic": "عَبْدُ الْقُدُّوس",
    "meaning": "Servant of the Most Holy",
    "origin": "Quranic Divine Name",
    "pronunciation": "Ab-dool-Kood-DOOS",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b117",
    "name": "Abdul-Rafi",
    "arabic": "عَبْدُ الرَّافِع",
    "meaning": "Servant of the Exalter",
    "origin": "Quranic Divine Name",
    "pronunciation": "Ab-dur-RAH-fee",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b118",
    "name": "Abdul-Rahim",
    "arabic": "عَبْدُ الرَّحِيم",
    "meaning": "Servant of the Merciful",
    "origin": "Quranic Divine Name",
    "pronunciation": "Ab-dur-Rah-HEEM",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b119",
    "name": "Abdul-Rashid",
    "arabic": "عَبْدُ الرَّشِيد",
    "meaning": "Servant of the Righteous Guide",
    "origin": "Quranic Divine Name",
    "pronunciation": "Ab-dur-Rah-SHEED",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b120",
    "name": "Abdul-Rauf",
    "arabic": "عَبْدُ الرَّءُوف",
    "meaning": "Servant of the Most Kind",
    "origin": "Quranic Divine Name",
    "pronunciation": "Ab-dur-Rah-OOF",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b121",
    "name": "Abdul-Razzaq",
    "arabic": "عَبْدُ الرَّزَّاق",
    "meaning": "Servant of the Provider",
    "origin": "Quranic Divine Name",
    "pronunciation": "Ab-dur-Raz-ZAHK",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b122",
    "name": "Abdul-Sabur",
    "arabic": "عَبْدُ الصَّبُور",
    "meaning": "Servant of the Most Patient",
    "origin": "Quranic Divine Name",
    "pronunciation": "Ab-doos-Sah-BOOR",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b123",
    "name": "Abdul-Salam",
    "arabic": "عَبْدُ السَّلَام",
    "meaning": "Servant of the Source of Peace",
    "origin": "Quranic Divine Name",
    "pronunciation": "Ab-doos-Sah-LAHM",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b124",
    "name": "Abdul-Samad",
    "arabic": "عَبْدُ الصَّمَد",
    "meaning": "Servant of the Eternal Refuge",
    "origin": "Quranic Divine Name",
    "pronunciation": "Ab-doos-SAH-mad",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b125",
    "name": "Abdul-Shakur",
    "arabic": "عَبْدُ الشَّكُور",
    "meaning": "Servant of the Appreciative",
    "origin": "Quranic Divine Name",
    "pronunciation": "Ab-doosh-Shah-KOOR",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b126",
    "name": "Abdul-Tawwab",
    "arabic": "عَبْدُ التَّوَّاب",
    "meaning": "Servant of the Acceptor of Repentance",
    "origin": "Quranic Divine Name",
    "pronunciation": "Ab-doot-Taw-WAHB",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b127",
    "name": "Abdul-Wahhab",
    "arabic": "عَبْدُ الْوَهَّاب",
    "meaning": "Servant of the Supreme Bestower",
    "origin": "Quranic Divine Name",
    "pronunciation": "Ab-dool-Wah-HAHB",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b128",
    "name": "Abdul-Wahid",
    "arabic": "عَبْدُ الْوَاحِد",
    "meaning": "Servant of the One God",
    "origin": "Quranic Divine Name",
    "pronunciation": "Ab-dool-WAH-hid",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b129",
    "name": "Abdul-Wakil",
    "arabic": "عَبْدُ الْوَكِيل",
    "meaning": "Servant of the Supreme Trustee",
    "origin": "Quranic Divine Name",
    "pronunciation": "Ab-dool-Wah-KEEL",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b130",
    "name": "Abdul-Wali",
    "arabic": "عَبْدُ الْوَلِيّ",
    "meaning": "Servant of the Protecting Friend",
    "origin": "Quranic Divine Name",
    "pronunciation": "Ab-dool-Wah-LEE",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b131",
    "name": "Abdul-Warith",
    "arabic": "عَبْدُ الْوَارِث",
    "meaning": "Servant of the Supreme Inheritor",
    "origin": "Quranic Divine Name",
    "pronunciation": "Ab-dool-WAH-rith",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b132",
    "name": "Aaban",
    "arabic": "أَبَان",
    "meaning": "Clear, lucid, eloquent; name of Sahabi Aban ibn Uthman",
    "origin": "Classical Arabic & Sahabi heritage",
    "pronunciation": "Ah-BAHN",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b133",
    "name": "Aabis",
    "arabic": "عَابِس",
    "meaning": "Resolute, austere, fearless in defending truth",
    "origin": "Classical Arabic (Sahabi Abis ibn Rabiah)",
    "pronunciation": "AA-bis",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b134",
    "name": "Aadam",
    "arabic": "آدَم",
    "meaning": "Created from earth/red clay; father of humanity (Prophet Adam AS)",
    "origin": "Surah Al-Baqarah (2:31)",
    "pronunciation": "AA-dam",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b135",
    "name": "Aadil",
    "arabic": "عَادِل",
    "meaning": "Just, fair, equitable and upright in judgment",
    "origin": "Classical Arabic (root 'A-D-L)",
    "pronunciation": "AA-dil",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b136",
    "name": "Aafeen",
    "arabic": "عَافِين",
    "meaning": "Forgiving, pardoning, gracious toward others",
    "origin": "Quranic root 'A-F-W",
    "pronunciation": "AA-feen",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b137",
    "name": "Aafaq",
    "arabic": "آفَاق",
    "meaning": "Horizons, far-reaching expanses of earth and sky",
    "origin": "Surah Fussilat (41:53)",
    "pronunciation": "AA-faaq",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b138",
    "name": "Aafiq",
    "arabic": "آفِق",
    "meaning": "Distinguished, surpassing in excellence and nobility",
    "origin": "Classical Arabic",
    "pronunciation": "AA-fiq",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b139",
    "name": "Aahil",
    "arabic": "عَاهِل",
    "meaning": "Sovereign ruler, great king, noble prince",
    "origin": "Classical Arabic",
    "pronunciation": "AA-hil",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b140",
    "name": "Aakif",
    "arabic": "عَاكِف",
    "meaning": "Devoted in worship, steadfast in spiritual retreat (I'tikaf)",
    "origin": "Surah Al-Baqarah (2:125)",
    "pronunciation": "AA-kif",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b141",
    "name": "Aalim",
    "arabic": "عَالِم",
    "meaning": "Knowledgeable scholar, deeply learned in wisdom",
    "origin": "Quranic attribute (Al-'Alim)",
    "pronunciation": "AA-lim",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b142",
    "name": "Aamil",
    "arabic": "عَامِل",
    "meaning": "Righteous doer of good deeds, industrious, active",
    "origin": "Surah At-Tawbah (9:60)",
    "pronunciation": "AA-mil",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b143",
    "name": "Aamir",
    "arabic": "عَامِر",
    "meaning": "Prosperous, thriving, full of life, builder of faith",
    "origin": "Classical Arabic & Sahabi heritage",
    "pronunciation": "AA-mir",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b144",
    "name": "Aaqib",
    "arabic": "عَاقِب",
    "meaning": "Successor; noble epithet of Prophet Muhammad ﷺ (the Final Prophet)",
    "origin": "Hadith / Epithet of Prophet Muhammad ﷺ",
    "pronunciation": "AA-qib",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b145",
    "name": "Aaqil",
    "arabic": "عَاقِل",
    "meaning": "Wise, intelligent, perceptive, endowed with sound reason",
    "origin": "Classical Arabic",
    "pronunciation": "AA-qil",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b146",
    "name": "Aarif",
    "arabic": "عَارِف",
    "meaning": "Knowledgeable, discerning, spiritually enlightened knower of truth",
    "origin": "Classical Arabic",
    "pronunciation": "AA-rif",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b147",
    "name": "Aariz",
    "arabic": "عَارِض",
    "meaning": "Respectable leader, rain-bearing cloud, man of stature",
    "origin": "Classical Arabic",
    "pronunciation": "AA-riz",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b148",
    "name": "Aashir",
    "arabic": "عَاشِر",
    "meaning": "Sociable, gracious companion; the tenth",
    "origin": "Classical Arabic",
    "pronunciation": "AA-shir",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b149",
    "name": "Aasif",
    "arabic": "آصِف",
    "meaning": "Capable, forgiving, gatherer; pious minister of Prophet Sulaiman (AS)",
    "origin": "Classical Islamic heritage",
    "pronunciation": "AA-sif",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b150",
    "name": "Aasim",
    "arabic": "عَاصِم",
    "meaning": "Protector, guardian, defender, shielded from sin and harm",
    "origin": "Classical Arabic & Sahabi heritage",
    "pronunciation": "AA-sim",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b151",
    "name": "Aatif",
    "arabic": "عَاطِف",
    "meaning": "Compassionate, kind-hearted, affectionate, sympathetic",
    "origin": "Classical Arabic",
    "pronunciation": "AA-tif",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b152",
    "name": "Aatifur",
    "arabic": "عَاطِفُ الرَّحْمَن",
    "meaning": "Compassionate servant of the Most Merciful (short form of Atifur-Rahman)",
    "origin": "Arabic-South Asian Islamic tradition",
    "pronunciation": "AA-ti-foor",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b153",
    "name": "Aatiq",
    "arabic": "عَتِيق",
    "meaning": "Noble, ancient, honorable, freed from Hellfire",
    "origin": "Epithet of Abu Bakr As-Siddiq (RA)",
    "pronunciation": "AA-tiq",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b154",
    "name": "Abaan",
    "arabic": "أَبَان",
    "meaning": "Clear, distinct, eloquent and luminous",
    "origin": "Sahabi Aban ibn Sa'id (RA)",
    "pronunciation": "Ah-BAHN",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b155",
    "name": "Abbad",
    "arabic": "عَبَّاد",
    "meaning": "Intense, devoted worshipper of Allah",
    "origin": "Classical Arabic & Sahabi Abbad ibn Bishr (RA)",
    "pronunciation": "Ab-BAHD",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b156",
    "name": "Abbas",
    "arabic": "عَبَّاس",
    "meaning": "Brave lion, stern and fearless protector",
    "origin": "Al-Abbas ibn Abdul-Muttalib (RA)",
    "pronunciation": "Ab-BAHS",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b157",
    "name": "Abbud",
    "arabic": "عَبُّود",
    "meaning": "Most devoted and humble worshipper of Allah",
    "origin": "Classical Arabic",
    "pronunciation": "Ab-BOOD",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b158",
    "name": "Abdel",
    "arabic": "عَبْدُ الْـ...",
    "meaning": "Servant of (shortened compound form of Abdullah / Abdul-Rahman)",
    "origin": "Classical Arabic",
    "pronunciation": "Ab-DEL",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b159",
    "name": "Abdiel",
    "arabic": "عَبْدُ إِيل",
    "meaning": "Servant of God",
    "origin": "Semitic-Arabic heritage",
    "pronunciation": "Ab-dee-EL",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b160",
    "name": "Abduh",
    "arabic": "عَبْدُه",
    "meaning": "His servant (honorific used for Prophet Muhammad ﷺ in Surah Al-Isra)",
    "origin": "Surah Al-Isra (17:1)",
    "pronunciation": "Ab-DUH",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b161",
    "name": "Abed",
    "arabic": "عَابِد",
    "meaning": "Devout worshipper, adorer of Allah",
    "origin": "Surah At-Tahrim (66:5)",
    "pronunciation": "AA-bid",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b162",
    "name": "Abeed",
    "arabic": "عَبِيد",
    "meaning": "Humble, devoted worshippers of Allah",
    "origin": "Classical Arabic",
    "pronunciation": "Ah-BEED",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b163",
    "name": "Abid",
    "arabic": "عَابِد",
    "meaning": "Pious worshipper, devoted servant of Allah",
    "origin": "Surah Al-Kafirun (109:4)",
    "pronunciation": "AA-bid",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b164",
    "name": "Abis",
    "arabic": "عَابِس",
    "meaning": "Resolute, fearless, lion-hearted defender",
    "origin": "Classical Arabic & Sahabi heritage",
    "pronunciation": "AA-bis",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b165",
    "name": "Abrash",
    "arabic": "أَبْرَش",
    "meaning": "Speckled; historic epithet of ancient Arab royalty",
    "origin": "Classical Arabic",
    "pronunciation": "Ab-RASH",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b166",
    "name": "Absar",
    "arabic": "أَبْصَار",
    "meaning": "Insight, spiritual vision, clear perception",
    "origin": "Surah An-Nur (24:44)",
    "pronunciation": "Ab-SAHR",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b167",
    "name": "Abu",
    "arabic": "أَبُوب",
    "meaning": "Returning in devotion; classic Islamic variant of Ayyub/Abu Bakr",
    "origin": "Classical Islamic heritage",
    "pronunciation": "Ah-BOOB",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b168",
    "name": "Abubakar",
    "arabic": "أَبُو بَكْر",
    "meaning": "Pioneer of truth, father of the young camel (First Caliph As-Siddiq RA)",
    "origin": "Abu Bakr As-Siddiq (RA)",
    "pronunciation": "Ah-boo BAK-ar",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b169",
    "name": "Abyad",
    "arabic": "أَبْيَض",
    "meaning": "Pure white, radiant, unsullied in heart",
    "origin": "Sahabi Abyad ibn Hammal (RA)",
    "pronunciation": "Ab-YAD",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b170",
    "name": "Adan",
    "arabic": "عَدْن",
    "meaning": "Garden of Eden, eternal abode of bliss",
    "origin": "Surah At-Tawbah (9:72)",
    "pronunciation": "Ah-DAN",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b171",
    "name": "Adeeb",
    "arabic": "أَدِيب",
    "meaning": "Cultured, refined, well-mannered scholar of literature",
    "origin": "Classical Arabic",
    "pronunciation": "Ah-DEEB",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b172",
    "name": "Adel",
    "arabic": "عَادِل",
    "meaning": "Just, fair, equitable",
    "origin": "Classical Arabic",
    "pronunciation": "AA-del",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b173",
    "name": "Adham",
    "arabic": "أَدْهَم",
    "meaning": "Noble dark steed; stately and handsome",
    "origin": "Classical Arabic",
    "pronunciation": "Ad-HAM",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b174",
    "name": "Adib",
    "arabic": "أَدِيب",
    "meaning": "Polite, cultured man of wisdom and etiquette",
    "origin": "Classical Arabic",
    "pronunciation": "Ah-DEEB",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b175",
    "name": "Adil",
    "arabic": "عَادِل",
    "meaning": "Righteous, just, fair-minded judge",
    "origin": "Classical Arabic",
    "pronunciation": "AA-dil",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b176",
    "name": "Adli",
    "arabic": "عَدْلِي",
    "meaning": "Just, judicial, equitable, upright",
    "origin": "Classical Arabic",
    "pronunciation": "Ad-LEE",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b177",
    "name": "Adnan",
    "arabic": "عَدْنَان",
    "meaning": "Settler, enduring dweller; noble ancestor of Prophet Muhammad ﷺ",
    "origin": "Prophetic Arab genealogy (Adnan)",
    "pronunciation": "Ad-NAHN",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b178",
    "name": "Afan",
    "arabic": "عَفَّان",
    "meaning": "Pardoning, chaste, abstinent from impurity",
    "origin": "Classical Arabic (father of Caliph Uthman RA)",
    "pronunciation": "Af-FAHN",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b179",
    "name": "Afeef",
    "arabic": "عَفِيف",
    "meaning": "Chaste, virtuous, modest, pure-hearted",
    "origin": "Classical Arabic",
    "pronunciation": "Ah-FEEF",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b180",
    "name": "Affan",
    "arabic": "عَفَّان",
    "meaning": "Forgiving, modest, self-restrained and noble",
    "origin": "Classical Arabic & Sahabi lineage",
    "pronunciation": "Af-FAHN",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b181",
    "name": "Afif",
    "arabic": "عَفِيف",
    "meaning": "Pure, chaste, upright and virtuous",
    "origin": "Classical Arabic",
    "pronunciation": "Ah-FEEF",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b182",
    "name": "Aflah",
    "arabic": "أَفْلَح",
    "meaning": "More successful, triumphant, spiritually prosperous",
    "origin": "Surah Al-Mu'minun (23:1) root & Sahabi Aflah (RA)",
    "pronunciation": "Af-LAH",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b183",
    "name": "Afnan",
    "arabic": "أَفْنَان",
    "meaning": "Lush branches, blossoming boughs of Paradise",
    "origin": "Surah Ar-Rahman (55:48)",
    "pronunciation": "Af-NAHN",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b184",
    "name": "Afraz",
    "arabic": "أَفْرَاز",
    "meaning": "Tall, lofty, exalted in stature and honor",
    "origin": "Persian-Islamic heritage",
    "pronunciation": "Af-RAHZ",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b185",
    "name": "Afzal",
    "arabic": "أَفْضَل",
    "meaning": "Most virtuous, superior in grace, noblest",
    "origin": "Classical Arabic",
    "pronunciation": "Af-ZAL",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b186",
    "name": "Ahad",
    "arabic": "أَحَد",
    "meaning": "Unique, peerless, one (short form of Abdul-Ahad)",
    "origin": "Surah Al-Ikhlas (112:1)",
    "pronunciation": "Ah-HAD",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b187",
    "name": "Ahbab",
    "arabic": "أَحْبَاب",
    "meaning": "Beloved friends, cherished companions",
    "origin": "Classical Arabic",
    "pronunciation": "Ah-BAHB",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b188",
    "name": "Ahdaf",
    "arabic": "أَهْدَاف",
    "meaning": "Noble aims, lofty purposes and aspirations",
    "origin": "Classical Arabic",
    "pronunciation": "Ah-DAHF",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b189",
    "name": "Ahil",
    "arabic": "عَاهِل",
    "meaning": "Great ruler, sovereign prince",
    "origin": "Classical Arabic",
    "pronunciation": "AA-hil",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b190",
    "name": "Ahkam",
    "arabic": "أَحْكَم",
    "meaning": "Wisest, most decisive and equitable in judgment",
    "origin": "Surah At-Tin (95:8)",
    "pronunciation": "Ah-KAM",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b191",
    "name": "Ahlam",
    "arabic": "أَحْلَام",
    "meaning": "Deepest forbearance, gentle wisdom, serene dreams",
    "origin": "Surah Al-Anbiya (21:5)",
    "pronunciation": "Ah-LAHM",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b192",
    "name": "Ahnaf",
    "arabic": "أَحْنَف",
    "meaning": "Steadfastly upright, inclined solely toward true monotheism",
    "origin": "Tabi'i Al-Ahnaf ibn Qays",
    "pronunciation": "Ah-NAF",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b193",
    "name": "Ahraz",
    "arabic": "أَحْرَز",
    "meaning": "Attainer of victory, protector, secure",
    "origin": "Classical Arabic",
    "pronunciation": "Ah-RAZ",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b194",
    "name": "Ahsan",
    "arabic": "أَحْسَن",
    "meaning": "The very best, most excellent in character and deed",
    "origin": "Surah At-Tin (95:4)",
    "pronunciation": "Ah-SAN",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b195",
    "name": "Ahwas",
    "arabic": "أَحْوَص",
    "meaning": "Bold, sharp-eyed falcon; resolute leader",
    "origin": "Classical Arabic & Sahabi heritage",
    "pronunciation": "Ah-WAS",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b196",
    "name": "Ahyan",
    "arabic": "أَحْيَان",
    "meaning": "Full of life, luminous and blessed eras",
    "origin": "Classical Arabic",
    "pronunciation": "Ah-YAHN",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b197",
    "name": "Aid",
    "arabic": "عَائِد",
    "meaning": "Returning in repentance to Allah; comforting visitor",
    "origin": "Classical Arabic",
    "pronunciation": "AA-id",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b198",
    "name": "Aiman",
    "arabic": "أَيْمَن",
    "meaning": "Blessed, fortunate, right-handed, auspicious",
    "origin": "Surah Al-Qasas (28:30) & Sahabi Ayman (RA)",
    "pronunciation": "AY-man",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b199",
    "name": "Aish",
    "arabic": "عَيْش",
    "meaning": "Lively, prosperous, thriving in wellness",
    "origin": "Classical Arabic",
    "pronunciation": "AYSH",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b200",
    "name": "Aiyub",
    "arabic": "أَيُّوب",
    "meaning": "Penitent, ever-returning to Allah; Prophet Job",
    "origin": "Prophet Ayyub (AS)",
    "pronunciation": "Ay-YOOB",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b201",
    "name": "Ajmal",
    "arabic": "أَجْمَل",
    "meaning": "Most handsome, extraordinarily beautiful in soul and form",
    "origin": "Classical Arabic",
    "pronunciation": "Aj-MAL",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b202",
    "name": "Akbar",
    "arabic": "أَكْبَر",
    "meaning": "Greatest, most exalted, grand in honor",
    "origin": "Classical Arabic",
    "pronunciation": "Ak-BAR",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b203",
    "name": "Akif",
    "arabic": "عَاكِف",
    "meaning": "Focused in devotion, absorbed in worship of Allah",
    "origin": "Surah Al-Baqarah (2:125)",
    "pronunciation": "AA-kif",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b204",
    "name": "Akmal",
    "arabic": "أَكْمَل",
    "meaning": "Most complete, perfected in virtue and grace",
    "origin": "Surah Al-Ma'idah (5:3)",
    "pronunciation": "Ak-MAL",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b205",
    "name": "Akram",
    "arabic": "أَكْرَم",
    "meaning": "Most generous, most noble and hospitable",
    "origin": "Surah Al-Alaq (96:3)",
    "pronunciation": "Ak-RAM",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b206",
    "name": "Al-Amin",
    "arabic": "الأَمِين",
    "meaning": "The Trustworthy, the Faithful (title of Prophet Muhammad ﷺ)",
    "origin": "Prophetic title in Makkah",
    "pronunciation": "Al-Ah-MEEN",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b207",
    "name": "Al-Bara",
    "arabic": "البَرَاء",
    "meaning": "Free of fault, pure and innocent",
    "origin": "Sahabi Al-Bara ibn Azib (RA)",
    "pronunciation": "Al-Ba-RAA",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b208",
    "name": "Al-Hakam",
    "arabic": "الحَكَم",
    "meaning": "The Wise Arbitrator, impartial Judge (from Abdul-Hakam)",
    "origin": "Divine Attribute / Classical Arabic",
    "pronunciation": "Al-Ha-KAM",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b209",
    "name": "Al-Hasan",
    "arabic": "الحَسَن",
    "meaning": "The Handsome, the Goodly and Virtuous",
    "origin": "Al-Hasan ibn Ali (RA)",
    "pronunciation": "Al-Ha-SAN",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b210",
    "name": "Al-Husayn",
    "arabic": "الحُسَيْن",
    "meaning": "The Little Beauty, dearly cherished",
    "origin": "Al-Husayn ibn Ali (RA)",
    "pronunciation": "Al-Hoo-SAYN",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b211",
    "name": "Al-Muizz",
    "arabic": "المُعِزّ",
    "meaning": "The Bestower of Honor (used as Abdul-Muizz)",
    "origin": "Divine Attribute",
    "pronunciation": "Al-Moo-IZZ",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b212",
    "name": "Alaa",
    "arabic": "عَلَاء",
    "meaning": "Nobility, high elevation, sublime glory",
    "origin": "Classical Arabic",
    "pronunciation": "Ah-LAA",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b213",
    "name": "Aladdin",
    "arabic": "عَلَاءُ الدِّين",
    "meaning": "Nobility and excellence of the faith (Din)",
    "origin": "Classical Islamic title",
    "pronunciation": "Ah-laa-ud-DEEN",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b214",
    "name": "Alam",
    "arabic": "عَالَم",
    "meaning": "World of knowledge, distinguished banner, universe",
    "origin": "Classical Arabic-Persian",
    "pronunciation": "AA-lam",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b215",
    "name": "Alamin",
    "arabic": "عَالَمِين",
    "meaning": "All the worlds and creation",
    "origin": "Surah Al-Fatihah (1:2)",
    "pronunciation": "AA-la-meen",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b216",
    "name": "Aleem",
    "arabic": "عَلِيم",
    "meaning": "Learned, deeply knowledgeable, wise",
    "origin": "Quranic attribute",
    "pronunciation": "Ah-LEEM",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b217",
    "name": "Alim",
    "arabic": "عَالِم",
    "meaning": "Scholar, man of wisdom and learning",
    "origin": "Classical Arabic",
    "pronunciation": "AA-lim",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b218",
    "name": "Altaf",
    "arabic": "أَلْطَاف",
    "meaning": "Subtle graces, kindnesses and gentle favors of Allah",
    "origin": "Classical Arabic",
    "pronunciation": "Al-TAHF",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b219",
    "name": "Alwan",
    "arabic": "عَلْوَان",
    "meaning": "Lofty, high-ranking, richly distinguished",
    "origin": "Classical Arabic",
    "pronunciation": "Al-WAHN",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b220",
    "name": "Amaan",
    "arabic": "أَمَان",
    "meaning": "Peace, safety, protection and sanctuary",
    "origin": "Classical Arabic",
    "pronunciation": "Ah-MAHN",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b221",
    "name": "Amal",
    "arabic": "أَمَل",
    "meaning": "Hope, bright aspiration and faith-filled optimism",
    "origin": "Classical Arabic",
    "pronunciation": "Ah-MAL",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b222",
    "name": "Aman",
    "arabic": "أَمَان",
    "meaning": "Security, tranquility, divine protection",
    "origin": "Classical Arabic",
    "pronunciation": "Ah-MAHN",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b223",
    "name": "Amanat",
    "arabic": "أَمَانَة",
    "meaning": "Sacred trust, integrity, faithfulness",
    "origin": "Surah Al-Ahzab (33:72)",
    "pronunciation": "Ah-MAA-nat",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b224",
    "name": "Amanullah",
    "arabic": "أَمَانُ اللَّه",
    "meaning": "Peace and protection of Allah",
    "origin": "Classical Islamic compound",
    "pronunciation": "Ah-mahn-ul-LAH",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b225",
    "name": "Ameer",
    "arabic": "أَمِير",
    "meaning": "Prince, commander, noble leader",
    "origin": "Classical Arabic",
    "pronunciation": "Ah-MEER",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b226",
    "name": "Amid",
    "arabic": "عَمِيد",
    "meaning": "Pillar, chief supporter, steadfast leader",
    "origin": "Classical Arabic",
    "pronunciation": "Ah-MEED",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b227",
    "name": "Amin",
    "arabic": "أَمِين",
    "meaning": "Trustworthy, honest, faithful custodian",
    "origin": "Epithet of Prophet Muhammad ﷺ",
    "pronunciation": "Ah-MEEN",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b228",
    "name": "Amir",
    "arabic": "أَمِير",
    "meaning": "Commander, prince, leader; or thriving (عَامِر)",
    "origin": "Classical Arabic",
    "pronunciation": "Ah-MEER",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b229",
    "name": "Amjad",
    "arabic": "أَمْجَد",
    "meaning": "More glorious, most noble and illustrious",
    "origin": "Classical Arabic",
    "pronunciation": "Am-JAD",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b230",
    "name": "Anees",
    "arabic": "أَنِيس",
    "meaning": "Warm, affectionate, close and congenial friend",
    "origin": "Classical Arabic",
    "pronunciation": "Ah-NEES",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b231",
    "name": "Aniq",
    "arabic": "أَنِيق",
    "meaning": "Neat, graceful, refined and elegant",
    "origin": "Classical Arabic",
    "pronunciation": "Ah-NEEQ",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b232",
    "name": "Anis",
    "arabic": "أَنِيس",
    "meaning": "Friendly, gentle companion, comforting friend",
    "origin": "Classical Arabic",
    "pronunciation": "Ah-NEES",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b233",
    "name": "Ansar",
    "arabic": "أَنْصَار",
    "meaning": "Helpers, devoted supporters (the Ansar of Madinah)",
    "origin": "Surah At-Tawbah (9:100)",
    "pronunciation": "An-SAHR",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b234",
    "name": "Ansari",
    "arabic": "أَنْصَارِي",
    "meaning": "Descendant or follower of the Helpers of Madinah",
    "origin": "Classical Islamic heritage",
    "pronunciation": "An-SAH-ree",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b235",
    "name": "Antar",
    "arabic": "عَنْتَر",
    "meaning": "Valiant hero, brave in chivalry",
    "origin": "Classical Arab chivalry (Antarah ibn Shaddad)",
    "pronunciation": "An-TAR",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b236",
    "name": "Anwar",
    "arabic": "أَنْوَر",
    "meaning": "More radiant, luminous, shining with light",
    "origin": "Classical Arabic",
    "pronunciation": "An-WAR",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b237",
    "name": "Aqeel",
    "arabic": "عَقِيل",
    "meaning": "Wise, intelligent, sensible and discerning",
    "origin": "Classical Arabic & Hashimi lineage",
    "pronunciation": "Ah-QEEL",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b238",
    "name": "Aqib",
    "arabic": "عَاقِب",
    "meaning": "Successor, follower (noble title of Prophet Muhammad ﷺ)",
    "origin": "Hadith / Prophetic epithet",
    "pronunciation": "AA-qib",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b239",
    "name": "Aqil",
    "arabic": "عَاقِل",
    "meaning": "Wise, thoughtful, gifted with understanding",
    "origin": "Classical Arabic",
    "pronunciation": "AA-qil",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b240",
    "name": "Arafat",
    "arabic": "عَرَفَات",
    "meaning": "Sacred plain of Hajj where pilgrims gather in supplication",
    "origin": "Surah Al-Baqarah (2:198)",
    "pronunciation": "Ah-ra-FAHT",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b241",
    "name": "Arbab",
    "arabic": "أَرْبَاب",
    "meaning": "Noble guardians, masters of excellence",
    "origin": "Classical Arabic",
    "pronunciation": "Ar-BAHB",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b242",
    "name": "Areeb",
    "arabic": "أَرِيب",
    "meaning": "Skillful, wise, perceptive and astute",
    "origin": "Classical Arabic",
    "pronunciation": "Ah-REEB",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b243",
    "name": "Arfan",
    "arabic": "عِرْفَان",
    "meaning": "Gratitude, spiritual knowledge and recognition of truth",
    "origin": "Classical Arabic",
    "pronunciation": "Ir-FAHN",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b244",
    "name": "Arham",
    "arabic": "أَرْحَم",
    "meaning": "Most merciful, tender-hearted, deeply compassionate",
    "origin": "Surah Al-A'raf (7:151)",
    "pronunciation": "Ar-HAM",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b245",
    "name": "Arib",
    "arabic": "أَرِيب",
    "meaning": "Clever, wise, gifted with sound insight",
    "origin": "Classical Arabic",
    "pronunciation": "Ah-REEB",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b246",
    "name": "Arif",
    "arabic": "عَارِف",
    "meaning": "Knowledgeable, wise, spiritually attuned",
    "origin": "Classical Arabic",
    "pronunciation": "AA-rif",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b247",
    "name": "Arman",
    "arabic": "أَرْمَان",
    "meaning": "Noble desire, heartfelt wish, aspiration",
    "origin": "Persian-Islamic heritage",
    "pronunciation": "Ar-MAHN",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b248",
    "name": "Arqam",
    "arabic": "أَرْقَم",
    "meaning": "Best writer, eloquent scribe (House of Al-Arqam in early Makkah)",
    "origin": "Sahabi Al-Arqam ibn Abi Al-Arqam (RA)",
    "pronunciation": "Ar-QAM",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b249",
    "name": "Arsalan",
    "arabic": "أَرْسَلَان",
    "meaning": "Fearless lion, courageous leader",
    "origin": "Turkish-Persian Islamic heritage",
    "pronunciation": "Ar-sa-LAHN",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b250",
    "name": "Arshad",
    "arabic": "أَرْشَد",
    "meaning": "Most rightly guided, devout and wise",
    "origin": "Classical Arabic",
    "pronunciation": "Ar-SHAD",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b251",
    "name": "Arslan",
    "arabic": "أَرْسَلَان",
    "meaning": "Brave lion, valiant warrior",
    "origin": "Turkish-Islamic heritage",
    "pronunciation": "Ar-SLAHN",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b252",
    "name": "Asad",
    "arabic": "أَسَد",
    "meaning": "Lion, symbol of courage and nobility",
    "origin": "Classical Arabic",
    "pronunciation": "Ah-SAD",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b253",
    "name": "Asadullah",
    "arabic": "أَسَدُ اللَّه",
    "meaning": "Lion of Allah (honorific of Hamza & Ali RA)",
    "origin": "Title of Hamza & Ali ibn Abi Talib (RA)",
    "pronunciation": "Ah-sad-ul-LAH",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b254",
    "name": "Asaduzzaman",
    "arabic": "أَسَدُ الزَّمَان",
    "meaning": "Lion of the era, courageous pioneer of his time",
    "origin": "Arabic-South Asian Islamic heritage",
    "pronunciation": "Ah-sad-uz-za-MAHN",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b255",
    "name": "Asghar",
    "arabic": "أَصْغَر",
    "meaning": "Youngest, devoted and humble",
    "origin": "Classical Arabic",
    "pronunciation": "As-GHAR",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b256",
    "name": "Ashfaq",
    "arabic": "أَشْفَاق",
    "meaning": "Deepest compassion, tenderness, kindness",
    "origin": "Classical Arabic",
    "pronunciation": "Ash-FAAQ",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b257",
    "name": "Ashiq",
    "arabic": "عَاشِق",
    "meaning": "Devoted lover of truth and divine beauty",
    "origin": "Classical Arabic",
    "pronunciation": "AA-shiq",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b258",
    "name": "Ashraf",
    "arabic": "أَشْرَف",
    "meaning": "Most honorable, most noble and esteemed",
    "origin": "Classical Arabic",
    "pronunciation": "Ash-RAF",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b259",
    "name": "Asif",
    "arabic": "آصِف",
    "meaning": "Wise counselor, forgiving, gatherer of goodness",
    "origin": "Islamic tradition (Asif ibn Barkhiya)",
    "pronunciation": "AA-sif",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b260",
    "name": "Asil",
    "arabic": "أَصِيل",
    "meaning": "Noble-born, authentic, pure in heritage",
    "origin": "Classical Arabic",
    "pronunciation": "Ah-SEEL",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b261",
    "name": "Aslam",
    "arabic": "أَسْلَم",
    "meaning": "Most peaceful, soundest, wholly submitted to Allah",
    "origin": "Classical Arabic",
    "pronunciation": "As-LAM",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b262",
    "name": "Asmar",
    "arabic": "أَسْمَر",
    "meaning": "Warm-toned, charming night-conversationalist",
    "origin": "Classical Arabic",
    "pronunciation": "As-MAR",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b263",
    "name": "Ata",
    "arabic": "عَطَاء",
    "meaning": "Generous gift, divine bounty and blessing",
    "origin": "Classical Arabic",
    "pronunciation": "Ah-TAA",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b264",
    "name": "Ataullah",
    "arabic": "عَطَاءُ اللَّه",
    "meaning": "Gift and bounty of Allah",
    "origin": "Classical Islamic compound",
    "pronunciation": "Ah-taa-ul-LAH",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b265",
    "name": "Ateeq",
    "arabic": "عَتِيق",
    "meaning": "Noble, ancient, honorable, freed from Hellfire",
    "origin": "Title of Abu Bakr As-Siddiq (RA)",
    "pronunciation": "Ah-TEEQ",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b266",
    "name": "Athar",
    "arabic": "أَطْهَر / أَثَر",
    "meaning": "Purest and spotless (At-har) or noble legacy (Athar)",
    "origin": "Classical Arabic",
    "pronunciation": "At-HAR",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b267",
    "name": "Atif",
    "arabic": "عَاطِف",
    "meaning": "Kind-hearted, compassionate, affectionate",
    "origin": "Classical Arabic",
    "pronunciation": "AA-tif",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b268",
    "name": "Atiq",
    "arabic": "عَتِيق",
    "meaning": "Honorable, noble, liberated from harm",
    "origin": "Classical Arabic",
    "pronunciation": "Ah-TEEQ",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b269",
    "name": "Attar",
    "arabic": "عَطَّار",
    "meaning": "Perfume maker, dealer in pure fragrances",
    "origin": "Classical Arabic-Persian heritage",
    "pronunciation": "At-TAHR",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b270",
    "name": "Awad",
    "arabic": "عَوَض",
    "meaning": "Divine recompense, gracious reward from Allah",
    "origin": "Classical Arabic",
    "pronunciation": "Ah-WAD",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b271",
    "name": "Awais",
    "arabic": "أُوَيْس",
    "meaning": "Little wolf; renowned pious ascetic Uways al-Qarani",
    "origin": "Tabi'i Uways al-Qarani (RA)",
    "pronunciation": "Oo-WAYS",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b272",
    "name": "Awan",
    "arabic": "عَوْن / أَوَان",
    "meaning": "Timely season, noble helper and support",
    "origin": "Classical Arabic",
    "pronunciation": "Ah-WAHN",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b273",
    "name": "Awn",
    "arabic": "عَوْن",
    "meaning": "Aid, divine help, support and succor",
    "origin": "Classical Arabic",
    "pronunciation": "AWN",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b274",
    "name": "Aws",
    "arabic": "أَوْس",
    "meaning": "Wolf; gift; ancestor of the noble Ansar tribe of Aws in Madinah",
    "origin": "Classical Arabic & Ansar tribe",
    "pronunciation": "AWS",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b275",
    "name": "Ayaz",
    "arabic": "أَيَاز",
    "meaning": "Cool night breeze; devoted and loyal companion",
    "origin": "Turkish-Persian Islamic heritage",
    "pronunciation": "Ay-YAHZ",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b276",
    "name": "Ayham",
    "arabic": "أَيْهَم",
    "meaning": "Lofty mountain, brave and unshakeable",
    "origin": "Classical Arabic",
    "pronunciation": "Ay-HAM",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b277",
    "name": "Ayman",
    "arabic": "أَيْمَن",
    "meaning": "Blessed, fortunate, auspicious",
    "origin": "Surah Al-Qasas (28:30)",
    "pronunciation": "AY-man",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b278",
    "name": "Ayoob",
    "arabic": "أَيُّوب",
    "meaning": "Penitent, returning to Allah in patience (Prophet Job)",
    "origin": "Prophet Ayyub (AS)",
    "pronunciation": "Ay-YOOB",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b279",
    "name": "Ayub",
    "arabic": "أَيُّوب",
    "meaning": "Paragon of patience, returning to Allah",
    "origin": "Prophet Ayyub (AS)",
    "pronunciation": "Ay-YOOB",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b280",
    "name": "Azam",
    "arabic": "أَعْظَم",
    "meaning": "Greatest, most magnificent in honor",
    "origin": "Classical Arabic",
    "pronunciation": "Ah-ZAM",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b281",
    "name": "Azeem",
    "arabic": "عَظِيم",
    "meaning": "Magnificent, grand, majestic (from Abdul-Azim)",
    "origin": "Quranic attribute",
    "pronunciation": "Ah-ZEEM",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b282",
    "name": "Azhar",
    "arabic": "أَزْهَر",
    "meaning": "Most radiant, shining, luminous, blossoming",
    "origin": "Classical Arabic",
    "pronunciation": "Az-HAR",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b283",
    "name": "Azim",
    "arabic": "عَظِيم",
    "meaning": "Great, magnificent, dignified",
    "origin": "Quranic attribute",
    "pronunciation": "Ah-ZIM",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b284",
    "name": "Aziz",
    "arabic": "عَزِيز",
    "meaning": "Mighty, cherished, honored, precious",
    "origin": "Quranic attribute",
    "pronunciation": "Ah-ZEEZ",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b285",
    "name": "Azlan",
    "arabic": "أَزْلَان",
    "meaning": "Lion, brave and fearless",
    "origin": "Turkish-Urdu Islamic heritage",
    "pronunciation": "Az-LAHN",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b286",
    "name": "Azmat",
    "arabic": "عَظْمَة",
    "meaning": "Greatness, majesty, awe-inspiring dignity",
    "origin": "Classical Arabic",
    "pronunciation": "Az-MAT",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b287",
    "name": "Azraq",
    "arabic": "أَزْرَق",
    "meaning": "Clear blue like pure sky or water; sharp-eyed",
    "origin": "Classical Arabic",
    "pronunciation": "Az-RAQ",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b288",
    "name": "Azwar",
    "arabic": "أَزْوَر",
    "meaning": "Steadfastly resolved, determined warrior",
    "origin": "Classical Arabic",
    "pronunciation": "Az-WAR",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b289",
    "name": "Baahir",
    "arabic": "بَاهِر",
    "meaning": "Dazzling, brilliant, radiant",
    "origin": "Classical Arabic",
    "pronunciation": "BAA-hir",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b290",
    "name": "Badi",
    "arabic": "بَدِيع",
    "meaning": "Incomparable, marvelous originator (from Abdul-Badi)",
    "origin": "Surah Al-Baqarah (2:117)",
    "pronunciation": "Ba-DEE'",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b291",
    "name": "Badr",
    "arabic": "بَدْر",
    "meaning": "Full moon; site of the historic victory of Badr",
    "origin": "Classical Arabic & Battle of Badr",
    "pronunciation": "BADR",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b292",
    "name": "Badri",
    "arabic": "بَدْرِي",
    "meaning": "Related to the full moon or the blessed Companions of Badr",
    "origin": "Sahabi honorific (Ashab al-Badr)",
    "pronunciation": "Bad-REE",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b293",
    "name": "Baha",
    "arabic": "بَهَاء",
    "meaning": "Splendor, radiant beauty, magnificence",
    "origin": "Classical Arabic",
    "pronunciation": "Ba-HAA",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b294",
    "name": "Bahauddin",
    "arabic": "بَهَاءُ الدِّين",
    "meaning": "Splendor and light of the religion",
    "origin": "Classical Islamic title",
    "pronunciation": "Ba-haa-ud-DEEN",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b295",
    "name": "Bahij",
    "arabic": "بَهِيج",
    "meaning": "Joyful, cheerful, radiantly delightful",
    "origin": "Surah Al-Hajj (22:5)",
    "pronunciation": "Ba-HEEJ",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b296",
    "name": "Bahir",
    "arabic": "بَاهِر",
    "meaning": "Dazzling, brilliant, luminous",
    "origin": "Classical Arabic",
    "pronunciation": "BAA-hir",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b297",
    "name": "Bakir",
    "arabic": "بَاكِر",
    "meaning": "Early riser, swift pioneer, first in goodness",
    "origin": "Classical Arabic",
    "pronunciation": "BAA-kir",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b298",
    "name": "Bakr",
    "arabic": "بَكْر",
    "meaning": "Young vigorous camel, early pioneer",
    "origin": "Classical Arabic",
    "pronunciation": "BAKR",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b299",
    "name": "Baleegh",
    "arabic": "بَلِيغ",
    "meaning": "Eloquent, articulate, expressive",
    "origin": "Classical Arabic",
    "pronunciation": "Ba-LEEGH",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b300",
    "name": "Baligh",
    "arabic": "بَلِيغ",
    "meaning": "Eloquent orator, persuasive in truth",
    "origin": "Classical Arabic",
    "pronunciation": "Ba-LEEGH",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b301",
    "name": "Bara",
    "arabic": "بَرَاء",
    "meaning": "Innocent, pure, free of blame",
    "origin": "Sahabi Al-Bara (RA)",
    "pronunciation": "Ba-RAA",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b302",
    "name": "Barakat",
    "arabic": "بَرَكَات",
    "meaning": "Abundant divine blessings and grace",
    "origin": "Surah Hud (11:73)",
    "pronunciation": "Ba-ra-KAHT",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b303",
    "name": "Bari",
    "arabic": "بَارِئ",
    "meaning": "Creator, maker free from flaws (from Abdul-Bari)",
    "origin": "Surah Al-Hashr (59:24)",
    "pronunciation": "BAA-ri",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b304",
    "name": "Barkat",
    "arabic": "بَرَكَة",
    "meaning": "Blessing, increase in goodness",
    "origin": "Classical Arabic",
    "pronunciation": "Bar-KAT",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b305",
    "name": "Basam",
    "arabic": "بَسَّام",
    "meaning": "Ever-smiling, cheerful and warm-hearted",
    "origin": "Classical Arabic",
    "pronunciation": "Bas-SAHM",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b306",
    "name": "Baseer",
    "arabic": "بَصِير",
    "meaning": "All-seeing, perceptive, wise (from Abdul-Basir)",
    "origin": "Quranic attribute",
    "pronunciation": "Ba-SEER",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b307",
    "name": "Bashaar",
    "arabic": "بَشَّار",
    "meaning": "Bringer of glad tidings and joyful news",
    "origin": "Classical Arabic",
    "pronunciation": "Bash-SHAHR",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b308",
    "name": "Bashar",
    "arabic": "بَشَر",
    "meaning": "Humankind; bringer of good news",
    "origin": "Surah Al-Kahf (18:110)",
    "pronunciation": "Ba-SHAR",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b309",
    "name": "Basheer",
    "arabic": "بَشِير",
    "meaning": "Harbinger of glad tidings (title of Prophet Muhammad ﷺ)",
    "origin": "Surah Al-Baqarah (2:119)",
    "pronunciation": "Ba-SHEER",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b310",
    "name": "Bashir",
    "arabic": "بَشِير",
    "meaning": "Bringer of good news and hope",
    "origin": "Surah Al-Baqarah (2:119)",
    "pronunciation": "Ba-SHEER",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "g1",
    "name": "Maryam",
    "arabic": "مَرْيَم",
    "meaning": "Pious worshipper, mother of Prophet Isa",
    "origin": "Surah Maryam (19:1)",
    "pronunciation": "MAR-yam",
    "isQuranic": true,
    "gender": "girl",
    "virtue": "Chosen above all women of the worlds"
  },
  {
    "id": "g2",
    "name": "Khadijah",
    "arabic": "خَدِيجَة",
    "meaning": "Early-born flower, trustworthy pioneer; First Believer & Mother of the Believers",
    "origin": "Khadijah bint Khuwaylid (RA)",
    "pronunciation": "Khah-DEE-jah",
    "isQuranic": false,
    "gender": "girl",
    "virtue": "The first to embrace Islam"
  },
  {
    "id": "g3",
    "name": "Aisha",
    "arabic": "عَائِشَة",
    "meaning": "Living, prosperous, scholar of Hadith",
    "origin": "Aisha bint Abi Bakr (RA)",
    "pronunciation": "Ah-EE-shah",
    "isQuranic": false,
    "gender": "girl",
    "virtue": "Mother of the Believers"
  },
  {
    "id": "g4",
    "name": "Fatima",
    "arabic": "فَاطِمَة",
    "meaning": "Chaste, luminous leader of women in Paradise",
    "origin": "Fatima Az-Zahra (RA)",
    "pronunciation": "FAH-tee-mah",
    "isQuranic": false,
    "gender": "girl",
    "virtue": "Beloved daughter of the Prophet"
  },
  {
    "id": "g5",
    "name": "Zainab",
    "arabic": "زَيْنَب",
    "meaning": "Fragrant blossoming tree, ornament of father",
    "origin": "Zainab bint Muhammad (RA)",
    "pronunciation": "ZAY-nab",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g6",
    "name": "Ruqayyah",
    "arabic": "رُقَيَّة",
    "meaning": "Gentle, rising high in nobility",
    "origin": "Ruqayyah bint Muhammad (RA)",
    "pronunciation": "Roo-KAY-yah",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g7",
    "name": "Umm Kulthum",
    "arabic": "أُمّ كُلْثُوم",
    "meaning": "One with full lovely face, noble daughter",
    "origin": "Umm Kulthum bint Muhammad",
    "pronunciation": "Oomm Kool-THOOM",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g8",
    "name": "Asiya",
    "arabic": "آسِيَة",
    "meaning": "Pillar of faith, comforter, queen of Jannah",
    "origin": "Wife of Pharaoh (Surah At-Tahrim 66:11)",
    "pronunciation": "AH-see-yah",
    "isQuranic": true,
    "gender": "girl"
  },
  {
    "id": "g9",
    "name": "Hajar",
    "arabic": "هَاجَر",
    "meaning": "Immigrant, noble blossom; devoted mother of Prophet Ismail (AS)",
    "origin": "Hajar (AS), Safa & Marwah",
    "pronunciation": "HAH-jar",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g10",
    "name": "Sarah",
    "arabic": "سَارَة",
    "meaning": "Noble princess, joyful laughter",
    "origin": "Wife of Prophet Ibrahim (AS)",
    "pronunciation": "SAH-rah",
    "isQuranic": true,
    "gender": "girl"
  },
  {
    "id": "g11",
    "name": "Safiyyah",
    "arabic": "صَفِيَّة",
    "meaning": "Pure, chosen companion",
    "origin": "Safiyyah bint Huyayy (RA)",
    "pronunciation": "Sah-FEE-yah",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g12",
    "name": "Hafsah",
    "arabic": "حَفْصَة",
    "meaning": "Young lioness, preserver of the 1st Mushaf",
    "origin": "Hafsah bint Umar (RA)",
    "pronunciation": "HAF-sah",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g13",
    "name": "Sawdah",
    "arabic": "سَوْدَة",
    "meaning": "Generous, palm garden oasis",
    "origin": "Sawdah bint Zam’ah (RA)",
    "pronunciation": "SAW-dah",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g14",
    "name": "Juwayriyah",
    "arabic": "جُوَيْرِيَة",
    "meaning": "Little young maiden, bringer of freedom",
    "origin": "Juwayriyah bint Al-Harith (RA)",
    "pronunciation": "Joo-way-REE-yah",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g15",
    "name": "Maymunah",
    "arabic": "مَيْمُونَة",
    "meaning": "Blessed, auspicious, trustworthy",
    "origin": "Maymunah bint Al-Harith (RA)",
    "pronunciation": "May-MOO-nah",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g16",
    "name": "Umm Habibah",
    "arabic": "أُمّ حَبِيبَة",
    "meaning": "Mother of the beloved; steadfast emigrant to Abyssinia",
    "origin": "Ramlah bint Abi Sufyan (RA)",
    "pronunciation": "Oomm Hah-BEE-bah",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g17",
    "name": "Asma",
    "arabic": "أَسْمَاء",
    "meaning": "Sublime, high station, Dhat an-Nitaqayn",
    "origin": "Asma bint Abi Bakr (RA)",
    "pronunciation": "As-MAH",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g18",
    "name": "Sumayyah",
    "arabic": "سُمَيَّة",
    "meaning": "Exalted, first martyr of Islam",
    "origin": "Sumayyah bint Khayyat (RA)",
    "pronunciation": "Soo-MAY-yah",
    "isQuranic": false,
    "gender": "girl",
    "virtue": "First martyr in Islam"
  },
  {
    "id": "g19",
    "name": "Nusaybah",
    "arabic": "نُسَيْبَة",
    "meaning": "Noble lineage, heroic defender at Uhud",
    "origin": "Nusaybah bint Ka’ab (Umm Umarah)",
    "pronunciation": "Noo-SAY-bah",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g20",
    "name": "Khawlah",
    "arabic": "خَوْلَة",
    "meaning": "Graceful gazelle, valiant heroine of Yarmouk",
    "origin": "Khawlah bint Al-Azwar (RA)",
    "pronunciation": "KHAW-lah",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g21",
    "name": "Shifaa",
    "arabic": "شِفَاء",
    "meaning": "Cure, healing, first female market supervisor",
    "origin": "Surah Al-Isra (17:82)",
    "pronunciation": "Shee-FAH",
    "isQuranic": true,
    "gender": "girl"
  },
  {
    "id": "g22",
    "name": "Lubabah",
    "arabic": "لُبَابَة",
    "meaning": "Purest essence, intellect",
    "origin": "Lubabah bint Al-Harith (Umm Al-Fadl)",
    "pronunciation": "Loo-BAH-bah",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g23",
    "name": "Barakah",
    "arabic": "بَرَكَة",
    "meaning": "Divine blessing, Umm Ayman",
    "origin": "Umm Ayman (RA)",
    "pronunciation": "BAH-rah-kah",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g24",
    "name": "Halimah",
    "arabic": "حَلِيمَة",
    "meaning": "Gentle, patient, foster mother of Prophet",
    "origin": "Halimah As-Sa’diyyah (RA)",
    "pronunciation": "Hah-LEE-mah",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g25",
    "name": "Aaminah",
    "arabic": "آمِنَة",
    "meaning": "Tranquil, peaceful, mother of the Prophet",
    "origin": "Aaminah bint Wahb",
    "pronunciation": "AH-mee-nah",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g26",
    "name": "Salma",
    "arabic": "سَلْمَى",
    "meaning": "Safe, peaceful, flawless in faith",
    "origin": "Salma Umm Al-Khair (RA)",
    "pronunciation": "SAL-mah",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g27",
    "name": "Hind",
    "arabic": "هِنْد",
    "meaning": "Group of a hundred camels; emblem of abundance, wealth and bravery",
    "origin": "Umm Salamah (Hind bint Abi Umayyah)",
    "pronunciation": "HIND",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g28",
    "name": "Arwa",
    "arabic": "أَرْوَى",
    "meaning": "Graceful gazelle, pure fresh water",
    "origin": "Arwa bint Abdul-Muttalib (RA)",
    "pronunciation": "AR-wah",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g29",
    "name": "Atikah",
    "arabic": "عَاتِكَة",
    "meaning": "Pure, chaste, fragrant noble lady",
    "origin": "Atikah bint Zayd (RA)",
    "pronunciation": "Ah-TEE-kah",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g30",
    "name": "Layla",
    "arabic": "لَيْلَى",
    "meaning": "Enchanting night, deep beauty",
    "origin": "Surah Al-Layl (92:1)",
    "pronunciation": "LAY-lah",
    "isQuranic": true,
    "gender": "girl"
  },
  {
    "id": "g31",
    "name": "Noor",
    "arabic": "نُور",
    "meaning": "Divine light, radiance of faith",
    "origin": "Surah An-Nur (24:35)",
    "pronunciation": "NOOR",
    "isQuranic": true,
    "gender": "girl"
  },
  {
    "id": "g32",
    "name": "Amani",
    "arabic": "أَمَانِي",
    "meaning": "Noble aspirations, heavenly wishes",
    "origin": "Surah Al-Baqarah (2:78)",
    "pronunciation": "Ah-MAH-nee",
    "isQuranic": true,
    "gender": "girl"
  },
  {
    "id": "g33",
    "name": "Amira",
    "arabic": "أَمِيرَة",
    "meaning": "Princess, leader of goodness",
    "origin": "Arabic classic",
    "pronunciation": "Ah-MEE-rah",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g34",
    "name": "Anfal",
    "arabic": "أَنْفَال",
    "meaning": "Gifts of grace, spoils of war",
    "origin": "Surah Al-Anfal (8:1)",
    "pronunciation": "An-FAHL",
    "isQuranic": true,
    "gender": "girl"
  },
  {
    "id": "g35",
    "name": "Anisa",
    "arabic": "أَنِيسَة",
    "meaning": "Friendly, affectionate companion",
    "origin": "Arabic classic",
    "pronunciation": "Ah-NEE-sah",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g36",
    "name": "Areej",
    "arabic": "أَرِيج",
    "meaning": "Sweet pleasant fragrance of blooms",
    "origin": "Arabic poetry",
    "pronunciation": "Ah-REEJ",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g37",
    "name": "Aya",
    "arabic": "آيَة",
    "meaning": "Divine sign, miraculous verse of Quran",
    "origin": "Surah Al-Baqarah (2:106)",
    "pronunciation": "AH-yah",
    "isQuranic": true,
    "gender": "girl"
  },
  {
    "id": "g38",
    "name": "Ayat",
    "arabic": "آيَات",
    "meaning": "Signs of Allah’s majesty",
    "origin": "Surah Al-Jathiyah (45:6)",
    "pronunciation": "Ah-YAHT",
    "isQuranic": true,
    "gender": "girl"
  },
  {
    "id": "g39",
    "name": "Aziza",
    "arabic": "عَزِيزَة",
    "meaning": "Precious, esteemed, cherished",
    "origin": "Arabic root Izz",
    "pronunciation": "Ah-ZEE-zah",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g40",
    "name": "Badriyah",
    "arabic": "بَدْرِيَّة",
    "meaning": "Radiant like the full moon of Badr",
    "origin": "Surah Al-Imran (3:123)",
    "pronunciation": "Bad-REE-yah",
    "isQuranic": true,
    "gender": "girl"
  },
  {
    "id": "g41",
    "name": "Bahira",
    "arabic": "بَاهِرَة",
    "meaning": "Dazzling, brilliant, magnificent",
    "origin": "Arabic classic",
    "pronunciation": "Bah-HEE-rah",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g42",
    "name": "Balqis",
    "arabic": "بَلْقِيس",
    "meaning": "Wise and sovereign ruler; Queen of Sheba who submitted to Allah",
    "origin": "Surah An-Naml (27:44)",
    "pronunciation": "Bal-KEES",
    "isQuranic": true,
    "gender": "girl"
  },
  {
    "id": "g43",
    "name": "Basma",
    "arabic": "بَسْمَة",
    "meaning": "Gentle radiant smile",
    "origin": "Arabic virtue",
    "pronunciation": "BAS-mah",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g44",
    "name": "Batul",
    "arabic": "بَتُول",
    "meaning": "Ascetic devotee consecrated to Allah",
    "origin": "Title of Maryam (AS)",
    "pronunciation": "Bah-TOOL",
    "isQuranic": true,
    "gender": "girl"
  },
  {
    "id": "g45",
    "name": "Bayan",
    "arabic": "بَيَان",
    "meaning": "Clear eloquent speech",
    "origin": "Surah Ar-Rahman (55:4)",
    "pronunciation": "Bah-YAHN",
    "isQuranic": true,
    "gender": "girl"
  },
  {
    "id": "g46",
    "name": "Bushra",
    "arabic": "بُشْرَى",
    "meaning": "Glad tidings of joy from Allah",
    "origin": "Surah Yusuf (12:19)",
    "pronunciation": "BOOSH-rah",
    "isQuranic": true,
    "gender": "girl"
  },
  {
    "id": "g47",
    "name": "Dalal",
    "arabic": "دَلَال",
    "meaning": "Sweet tenderness, beloved grace",
    "origin": "Arabic classic",
    "pronunciation": "Dah-LAHL",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g48",
    "name": "Dana",
    "arabic": "دَانَة",
    "meaning": "Precious large pearl of the sea",
    "origin": "Gulf maritime heritage",
    "pronunciation": "DAH-nah",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g49",
    "name": "Danya",
    "arabic": "دَانِيَة",
    "meaning": "Near at hand, lush fruits of Paradise",
    "origin": "Surah Al-Haqqah (69:23)",
    "pronunciation": "DAHN-yah",
    "isQuranic": true,
    "gender": "girl"
  },
  {
    "id": "g50",
    "name": "Dima",
    "arabic": "دِيمَة",
    "meaning": "Gentle refreshing rain without storm",
    "origin": "Arabic nature classic",
    "pronunciation": "DEE-mah",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g51",
    "name": "Dua",
    "arabic": "دُعَاء",
    "meaning": "Supplication, intimate prayer to Allah",
    "origin": "Surah Al-Baqarah (2:186)",
    "pronunciation": "Doo-AH",
    "isQuranic": true,
    "gender": "girl"
  },
  {
    "id": "g52",
    "name": "Duha",
    "arabic": "ضُحَى",
    "meaning": "Forenoon light, radiant morning hours",
    "origin": "Surah Ad-Duha (93:1)",
    "pronunciation": "DOO-hah",
    "isQuranic": true,
    "gender": "girl"
  },
  {
    "id": "g53",
    "name": "Durrah",
    "arabic": "دُرَّة",
    "meaning": "Priceless radiant jewel",
    "origin": "Arabic classic",
    "pronunciation": "DOOR-rah",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g54",
    "name": "Fadila",
    "arabic": "فَاضِلَة",
    "meaning": "Virtuous, noble, generous",
    "origin": "Arabic classic",
    "pronunciation": "Fah-DEE-lah",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g55",
    "name": "Fajr",
    "arabic": "فَجْر",
    "meaning": "Dawn of light and spiritual awakening",
    "origin": "Surah Al-Fajr (89:1)",
    "pronunciation": "FAJR",
    "isQuranic": true,
    "gender": "girl"
  },
  {
    "id": "g56",
    "name": "Farah",
    "arabic": "فَرَح",
    "meaning": "Joy, delight, happiness in Allah’s mercy",
    "origin": "Surah Yunus (10:58)",
    "pronunciation": "FAH-rah",
    "isQuranic": true,
    "gender": "girl"
  },
  {
    "id": "g57",
    "name": "Farhana",
    "arabic": "فَرْحَانَة",
    "meaning": "Happy, delighted soul",
    "origin": "Arabic classic",
    "pronunciation": "Far-HAH-nah",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g58",
    "name": "Farida",
    "arabic": "فَرِيدَة",
    "meaning": "Unique, matchless precious pearl",
    "origin": "Arabic classic",
    "pronunciation": "Fah-REE-dah",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g59",
    "name": "Fathiya",
    "arabic": "فَتْحِيَّة",
    "meaning": "Bringer of opening, victory",
    "origin": "Surah Al-Fath",
    "pronunciation": "Fat-HEE-yah",
    "isQuranic": true,
    "gender": "girl"
  },
  {
    "id": "g60",
    "name": "Fawziya",
    "arabic": "فَوْزِيَّة",
    "meaning": "Triumphant in faith",
    "origin": "Surah Al-Imran (3:185)",
    "pronunciation": "Faw-ZEE-yah",
    "isQuranic": true,
    "gender": "girl"
  },
  {
    "id": "g61",
    "name": "Fayruz",
    "arabic": "فَيْرُوز",
    "meaning": "Turquoise gemstone of Paradise",
    "origin": "Arabic classic",
    "pronunciation": "Fay-ROOZ",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g62",
    "name": "Fiddah",
    "arabic": "فِضَّة",
    "meaning": "Pure shining silver of Paradise",
    "origin": "Surah Al-Insan (76:15)",
    "pronunciation": "FID-dah",
    "isQuranic": true,
    "gender": "girl"
  },
  {
    "id": "g63",
    "name": "Firdaws",
    "arabic": "فِرْدَوْس",
    "meaning": "Highest abode of Paradise",
    "origin": "Surah Al-Kahf (18:107)",
    "pronunciation": "FEER-daws",
    "isQuranic": true,
    "gender": "girl"
  },
  {
    "id": "g64",
    "name": "Gaitha",
    "arabic": "غَيْثَة",
    "meaning": "Refreshing gentle rain, divine relief",
    "origin": "Classical Arabic",
    "pronunciation": "GHAY-thah",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g65",
    "name": "Ghada",
    "arabic": "غَادَة",
    "meaning": "Graceful, slender, tender young woman",
    "origin": "Classical Arabic",
    "pronunciation": "GHAA-dah",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g66",
    "name": "Ghadah",
    "arabic": "غَادَة",
    "meaning": "Graceful, refined, delicate lady",
    "origin": "Classical Arabic",
    "pronunciation": "GHAA-dah",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g67",
    "name": "Ghadir",
    "arabic": "غَدِير",
    "meaning": "Pure flowing stream, small brook",
    "origin": "Classical Arabic",
    "pronunciation": "Gha-DEER",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g68",
    "name": "Ghaida",
    "arabic": "غَيْدَاء",
    "meaning": "Delicate, graceful, soft and lovely",
    "origin": "Classical Arabic",
    "pronunciation": "GHAY-daa",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g69",
    "name": "Ghaidaa",
    "arabic": "غَيْدَاء",
    "meaning": "Tender, gentle, swaying gracefully",
    "origin": "Classical Arabic",
    "pronunciation": "GHAY-daa",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g70",
    "name": "Ghalia",
    "arabic": "غَالِيَة",
    "meaning": "Precious, cherished, fragrant musk",
    "origin": "Classical Arabic",
    "pronunciation": "GHAA-li-yah",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g71",
    "name": "Ghaliah",
    "arabic": "غَالِيَة",
    "meaning": "Dearly beloved, priceless, fragrant",
    "origin": "Classical Arabic",
    "pronunciation": "GHAA-li-yah",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g72",
    "name": "Ghaniyah",
    "arabic": "غَنِيَّة",
    "meaning": "Rich in dignity, self-sufficient, naturally beautiful",
    "origin": "Classical Arabic",
    "pronunciation": "Gha-NEE-yah",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g73",
    "name": "Gharam",
    "arabic": "غَرَام",
    "meaning": "Deep devotion, ardent love",
    "origin": "Classical Arabic",
    "pronunciation": "Gha-RAHM",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g74",
    "name": "Gharra",
    "arabic": "غَرَّاء",
    "meaning": "Luminous, bright-browed, illustrious",
    "origin": "Classical Arabic",
    "pronunciation": "Ghar-RAA",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g75",
    "name": "Ghayda",
    "arabic": "غَيْدَاء",
    "meaning": "Soft, tender, graceful beauty",
    "origin": "Classical Arabic",
    "pronunciation": "GHAY-daa",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g76",
    "name": "Ghazal",
    "arabic": "غَزَال",
    "meaning": "Graceful gazelle; classic lyric poetry",
    "origin": "Classical Arabic",
    "pronunciation": "Gha-ZAHL",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g77",
    "name": "Ghazala",
    "arabic": "غَزَالَة",
    "meaning": "Young gazelle; radiant rising sun",
    "origin": "Classical Arabic",
    "pronunciation": "Gha-ZAA-lah",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g78",
    "name": "Ghazalah",
    "arabic": "غَزَالَة",
    "meaning": "Swift gazelle, rising morning sunlight",
    "origin": "Classical Arabic",
    "pronunciation": "Gha-ZAA-lah",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g79",
    "name": "Ghufran",
    "arabic": "غُفْرَان",
    "meaning": "Divine forgiveness and pardon",
    "origin": "Surah Al-Baqarah (2:285)",
    "pronunciation": "Ghoof-RAHN",
    "isQuranic": true,
    "gender": "girl"
  },
  {
    "id": "g80",
    "name": "Ghulam",
    "arabic": "غُلَام",
    "meaning": "Pure-hearted boy, noble youth gifted by Allah",
    "origin": "Surah Maryam (19:7) & Surah Al-Hijr (15:53)",
    "pronunciation": "Ghoo-LAHM",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "g81",
    "name": "Ghusun",
    "arabic": "غُصُون",
    "meaning": "Lush branches of a tree",
    "origin": "Classical Arabic",
    "pronunciation": "Ghoo-SOON",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g82",
    "name": "Ghusoon",
    "arabic": "غُصُون",
    "meaning": "Tender, flourishing tree branches",
    "origin": "Classical Arabic",
    "pronunciation": "Ghoo-SOON",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g83",
    "name": "Gulnar",
    "arabic": "جُلَّنَار",
    "meaning": "Pomegranate blossom",
    "origin": "Persian-Islamic literary heritage",
    "pronunciation": "Gool-NAHR",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g84",
    "name": "Gulshan",
    "arabic": "جُلْشَن",
    "meaning": "Rose garden, blooming orchard",
    "origin": "Persian-Urdu Islamic heritage",
    "pronunciation": "Gool-SHAN",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g85",
    "name": "Habbaba",
    "arabic": "حَبَّابَة",
    "meaning": "Affectionate, loving, warmly cherished",
    "origin": "Classical Arabic",
    "pronunciation": "Hab-BAA-bah",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g86",
    "name": "Habiba",
    "arabic": "حَبِيبَة",
    "meaning": "Beloved, sweetheart, dearly loved friend",
    "origin": "Classical Arabic",
    "pronunciation": "Ha-BEE-bah",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g87",
    "name": "Habibah",
    "arabic": "حَبِيبَة",
    "meaning": "Dearly beloved, cherished companion",
    "origin": "Sahabiyyah heritage",
    "pronunciation": "Ha-BEE-bah",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g88",
    "name": "Hadeel",
    "arabic": "هَدِيل",
    "meaning": "Sweet cooing of a dove",
    "origin": "Classical Arabic",
    "pronunciation": "Ha-DEEL",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g89",
    "name": "Hadhba",
    "arabic": "هَضْبَة",
    "meaning": "Lofty highland plateau, elevated summit",
    "origin": "Classical Arabic",
    "pronunciation": "Hadh-BAH",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g90",
    "name": "Hadia",
    "arabic": "هَادِيَة",
    "meaning": "Guide to righteousness, serene leader",
    "origin": "Classical Arabic",
    "pronunciation": "HAA-di-yah",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g91",
    "name": "Hadiyah",
    "arabic": "هَدِيَّة",
    "meaning": "Precious gift (or guide to righteousness)",
    "origin": "Classical Arabic",
    "pronunciation": "Ha-DEE-yah",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g92",
    "name": "Hafeeza",
    "arabic": "حَفِيظَة",
    "meaning": "Guardian, protector, faithful keeper",
    "origin": "Classical Arabic",
    "pronunciation": "Ha-FEE-zah",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g93",
    "name": "Hafida",
    "arabic": "حَفِيدَة / حَفِيظَة",
    "meaning": "Granddaughter; diligent preserver",
    "origin": "Classical Arabic",
    "pronunciation": "Ha-FEE-dah",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g94",
    "name": "Hafiza",
    "arabic": "حَفِيظَة",
    "meaning": "Protector, memorizer of the Holy Quran",
    "origin": "Classical Arabic",
    "pronunciation": "Ha-FEE-zah",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g95",
    "name": "Hafsa",
    "arabic": "حَفْصَة",
    "meaning": "Young lioness; wife of the Prophet ﷺ & preserver of the Mushaf",
    "origin": "Hafsah bint Umar (RA)",
    "pronunciation": "HAF-sah",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g96",
    "name": "Hagar",
    "arabic": "هَاجَر",
    "meaning": "Immigrant, radiant blossom; mother of Prophet Ismail (AS)",
    "origin": "Islamic prophetic heritage (Hajar AS)",
    "pronunciation": "HAA-jar",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g97",
    "name": "Hajira",
    "arabic": "هَاجِرَة",
    "meaning": "Immigrant for Allah's sake, noble traveller",
    "origin": "Islamic prophetic heritage",
    "pronunciation": "HAA-ji-rah",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g98",
    "name": "Hala",
    "arabic": "هَالَة",
    "meaning": "Luminous halo around the moon",
    "origin": "Classical Arabic & Sahabiyyah Halah bint Khuwaylid",
    "pronunciation": "HAA-lah",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g99",
    "name": "Halima",
    "arabic": "حَلِيمَة",
    "meaning": "Gentle, patient, forbearing (foster mother of Prophet Muhammad ﷺ)",
    "origin": "Halimah As-Sa'diyyah (RA)",
    "pronunciation": "Ha-LEE-mah",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g100",
    "name": "Hamama",
    "arabic": "حَمَامَة",
    "meaning": "Peaceful white dove",
    "origin": "Classical Arabic & Sahabiyyah Hamamah",
    "pronunciation": "Ha-MAA-mah",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g101",
    "name": "Hamda",
    "arabic": "حَمْدَة",
    "meaning": "Praise, gratitude to Allah",
    "origin": "Classical Arabic",
    "pronunciation": "HAM-dah",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g102",
    "name": "Hamdah",
    "arabic": "حَمْدَة",
    "meaning": "Praiseworthy, thankful to Allah",
    "origin": "Classical Arabic",
    "pronunciation": "HAM-dah",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g103",
    "name": "Hamdia",
    "arabic": "حَمْدِيَّة",
    "meaning": "Praiseworthy, full of gratitude",
    "origin": "Classical Arabic",
    "pronunciation": "Ham-DEE-yah",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g104",
    "name": "Hamida",
    "arabic": "حَمِيدَة",
    "meaning": "Praised, commendable, thankful servant",
    "origin": "Classical Arabic",
    "pronunciation": "Ha-MEE-dah",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g105",
    "name": "Hamidah",
    "arabic": "حَمِيدَة",
    "meaning": "Praiseworthy, grateful, noble-hearted",
    "origin": "Classical Arabic",
    "pronunciation": "Ha-MEE-dah",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g106",
    "name": "Hana",
    "arabic": "هَنَاء",
    "meaning": "Bliss, joy, serene happiness",
    "origin": "Classical Arabic",
    "pronunciation": "Ha-NAA",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g107",
    "name": "Hanaa",
    "arabic": "هَنَاء",
    "meaning": "Felicity, contentment, pure joy",
    "origin": "Classical Arabic",
    "pronunciation": "Ha-NAA",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g108",
    "name": "Hanan",
    "arabic": "حَنَان",
    "meaning": "Tender compassion, mercy, deep affection",
    "origin": "Surah Maryam (19:13)",
    "pronunciation": "Ha-NAHN",
    "isQuranic": true,
    "gender": "girl"
  },
  {
    "id": "g109",
    "name": "Haneen",
    "arabic": "حَنِين",
    "meaning": "Warm yearning, deep longing, affectionate tenderness",
    "origin": "Classical Arabic",
    "pronunciation": "Ha-NEEN",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g110",
    "name": "Hania",
    "arabic": "هَانِئَة",
    "meaning": "Happy, joyful, peaceful and content",
    "origin": "Classical Arabic",
    "pronunciation": "HAA-ni-ah",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g111",
    "name": "Hanifa",
    "arabic": "حَنِيفَة",
    "meaning": "True believer, upright and pure in monotheism",
    "origin": "Surah Al-Imran (3:67) root",
    "pronunciation": "Ha-NEE-fah",
    "isQuranic": true,
    "gender": "girl"
  },
  {
    "id": "g112",
    "name": "Hanifah",
    "arabic": "حَنِيفَة",
    "meaning": "Steadfastly upright in faith, pure monotheist",
    "origin": "Quranic root Hanif",
    "pronunciation": "Ha-NEE-fah",
    "isQuranic": true,
    "gender": "girl"
  },
  {
    "id": "g113",
    "name": "Hanin",
    "arabic": "حَنِين",
    "meaning": "Tender affection, heartfelt longing",
    "origin": "Classical Arabic",
    "pronunciation": "Ha-NEEN",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g114",
    "name": "Haniya",
    "arabic": "هَنِيَّة",
    "meaning": "Happy, pleasant, serene and delighted",
    "origin": "Classical Arabic",
    "pronunciation": "Ha-NEE-yah",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g115",
    "name": "Haniyah",
    "arabic": "هَنِيَّة",
    "meaning": "Joyful, comfortable, blessed with peace",
    "origin": "Classical Arabic",
    "pronunciation": "Ha-NEE-yah",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g116",
    "name": "Hanna",
    "arabic": "حَنَّة",
    "meaning": "Divine grace, tender mercy; mother of Maryam (AS)",
    "origin": "Islamic tradition (Mother of Maryam AS)",
    "pronunciation": "HAN-nah",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g117",
    "name": "Hasiba",
    "arabic": "حَسِيبَة",
    "meaning": "Noble, respected, of high lineage and worth",
    "origin": "Classical Arabic",
    "pronunciation": "Ha-SEE-bah",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g118",
    "name": "Hasna",
    "arabic": "حَسْنَاء",
    "meaning": "Beautiful, lovely, virtuous woman",
    "origin": "Classical Arabic",
    "pronunciation": "Has-NAA",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g119",
    "name": "Hasnaa",
    "arabic": "حَسْنَاء",
    "meaning": "Radiantly beautiful, graceful in character",
    "origin": "Classical Arabic",
    "pronunciation": "Has-NAA",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g120",
    "name": "Hawwa",
    "arabic": "حَوَّاء",
    "meaning": "Mother of all living; Eve, partner of Prophet Adam (AS)",
    "origin": "Islamic prophetic heritage",
    "pronunciation": "Haw-WAA",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g121",
    "name": "Haya",
    "arabic": "حَيَاء",
    "meaning": "Modesty, grace, dignified bashfulness",
    "origin": "Prophetic Hadith on Haya",
    "pronunciation": "Ha-YAA",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g122",
    "name": "Hayaat",
    "arabic": "حَيَاة",
    "meaning": "Life, vitality, spiritual liveliness",
    "origin": "Surah Al-Baqarah (2:179)",
    "pronunciation": "Ha-YAHT",
    "isQuranic": true,
    "gender": "girl"
  },
  {
    "id": "g123",
    "name": "Hayam",
    "arabic": "هَيَام",
    "meaning": "Deep devotion, passionate love",
    "origin": "Classical Arabic",
    "pronunciation": "Ha-YAHM",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g124",
    "name": "Hayat",
    "arabic": "حَيَاة",
    "meaning": "Life, flourishing spirit, eternal vitality",
    "origin": "Surah An-Nahl (16:97)",
    "pronunciation": "Ha-YAHT",
    "isQuranic": true,
    "gender": "girl"
  },
  {
    "id": "g125",
    "name": "Hayda",
    "arabic": "حَيْدَة",
    "meaning": "Gentle modesty, turning sincerely toward righteousness",
    "origin": "Classical Arabic",
    "pronunciation": "HAY-dah",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g126",
    "name": "Hayfa",
    "arabic": "هَيْفَاء",
    "meaning": "Slender, graceful and well-proportioned",
    "origin": "Classical Arabic",
    "pronunciation": "HAY-faa",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g127",
    "name": "Hiba",
    "arabic": "هِبَة",
    "meaning": "Precious gift, divine blessing",
    "origin": "Classical Arabic",
    "pronunciation": "HI-bah",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g128",
    "name": "Hibah",
    "arabic": "هِبَة",
    "meaning": "Gracious gift bestowed by Allah",
    "origin": "Classical Arabic",
    "pronunciation": "HI-bah",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g129",
    "name": "Hibatullah",
    "arabic": "هِبَةُ اللَّه",
    "meaning": "Sacred gift from Allah",
    "origin": "Classical Islamic compound",
    "pronunciation": "Hi-ba-tul-LAH",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g130",
    "name": "Hidaya",
    "arabic": "هِدَايَة",
    "meaning": "Divine guidance to the straight path",
    "origin": "Quranic root Huda",
    "pronunciation": "Hi-DAA-yah",
    "isQuranic": true,
    "gender": "girl"
  },
  {
    "id": "g131",
    "name": "Hidayah",
    "arabic": "هِدَايَة",
    "meaning": "Guidance, enlightenment of truth",
    "origin": "Quranic root Huda",
    "pronunciation": "Hi-DAA-yah",
    "isQuranic": true,
    "gender": "girl"
  },
  {
    "id": "g132",
    "name": "Hikma",
    "arabic": "حِكْمَة",
    "meaning": "Wisdom, sound judgment, prophetic insight",
    "origin": "Surah Al-Baqarah (2:269)",
    "pronunciation": "HIK-mah",
    "isQuranic": true,
    "gender": "girl"
  },
  {
    "id": "g133",
    "name": "Hikmah",
    "arabic": "حِكْمَة",
    "meaning": "Profound wisdom and spiritual insight",
    "origin": "Surah Al-Baqarah (2:269)",
    "pronunciation": "HIK-mah",
    "isQuranic": true,
    "gender": "girl"
  },
  {
    "id": "g134",
    "name": "Hila",
    "arabic": "هِلَّة / هِيلَة",
    "meaning": "New crescent moon glow; fragrant cardamom",
    "origin": "Classical Arabic",
    "pronunciation": "HI-lah",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g135",
    "name": "Hilala",
    "arabic": "هِلَالَة",
    "meaning": "Crescent moon, luminous new moon",
    "origin": "Classical Arabic",
    "pronunciation": "Hi-LAA-lah",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g136",
    "name": "Hina",
    "arabic": "حِنَّاء",
    "meaning": "Henna blossom, fragrant adornment",
    "origin": "Arabic-South Asian Islamic tradition",
    "pronunciation": "HI-naa",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g137",
    "name": "Hissa",
    "arabic": "حِصَّة",
    "meaning": "Destiny, precious portion, pearl",
    "origin": "Gulf Arabic heritage",
    "pronunciation": "HIS-sah",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g138",
    "name": "Hoor",
    "arabic": "حُور",
    "meaning": "Luminous maidens of Paradise with dazzling eyes",
    "origin": "Surah Ar-Rahman (55:72)",
    "pronunciation": "HOOR",
    "isQuranic": true,
    "gender": "girl"
  },
  {
    "id": "g139",
    "name": "Hooriya",
    "arabic": "حُورِيَّة",
    "meaning": "Celestial beauty of Paradise, radiant angel-like maiden",
    "origin": "Quranic Paradise motif",
    "pronunciation": "Hoo-REE-yah",
    "isQuranic": true,
    "gender": "girl"
  },
  {
    "id": "g140",
    "name": "Huda",
    "arabic": "هُدَى",
    "meaning": "Right guidance, divine illumination",
    "origin": "Surah Al-Baqarah (2:2)",
    "pronunciation": "Hoo-DAA",
    "isQuranic": true,
    "gender": "girl"
  },
  {
    "id": "g141",
    "name": "Hujaymah",
    "arabic": "حُجَيْمَة",
    "meaning": "Pious, modest, revered scholar (Umm ad-Darda RA)",
    "origin": "Umm ad-Darda Hujaymah (RA)",
    "pronunciation": "Hoo-JAY-mah",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g142",
    "name": "Huma",
    "arabic": "هُمَا",
    "meaning": "Bird of paradise symbolizing fortune and blessing",
    "origin": "Persian-Urdu Islamic literature",
    "pronunciation": "HOO-maa",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g143",
    "name": "Humaira",
    "arabic": "حُمَيْرَاء",
    "meaning": "Rosy-cheeked, fair beauty (affectionate title of Aisha RA)",
    "origin": "Hadith / Title of Aisha (RA)",
    "pronunciation": "Hoo-MAY-raa",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g144",
    "name": "Humayra",
    "arabic": "حُمَيْرَاء",
    "meaning": "Radiant rosy-cheeked maiden (epithet of Aisha RA)",
    "origin": "Hadith / Title of Aisha (RA)",
    "pronunciation": "Hoo-MAY-raa",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g145",
    "name": "Hur",
    "arabic": "حُور",
    "meaning": "Pure, luminous maiden of Paradise",
    "origin": "Surah Al-Waqiah (56:22)",
    "pronunciation": "HOOR",
    "isQuranic": true,
    "gender": "girl"
  },
  {
    "id": "g146",
    "name": "Huriyah",
    "arabic": "حُورِيَّة",
    "meaning": "Nymph of Paradise; free-spirited noble soul",
    "origin": "Quranic / Classical Arabic",
    "pronunciation": "Hoo-REE-yah",
    "isQuranic": true,
    "gender": "girl"
  },
  {
    "id": "g147",
    "name": "Husna",
    "arabic": "حُسْنَى",
    "meaning": "Most beautiful, supreme goodness and ultimate reward",
    "origin": "Surah Al-Layl (92:6)",
    "pronunciation": "HOOS-naa",
    "isQuranic": true,
    "gender": "girl"
  },
  {
    "id": "g148",
    "name": "Husniya",
    "arabic": "حُسْنِيَّة",
    "meaning": "Virtuous, possessing refined beauty and goodness",
    "origin": "Classical Arabic",
    "pronunciation": "Hoos-NEE-yah",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g149",
    "name": "Husniyah",
    "arabic": "حُسْنِيَّة",
    "meaning": "Goodness, graceful beauty of character",
    "origin": "Classical Arabic",
    "pronunciation": "Hoos-NEE-yah",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g150",
    "name": "Huwaida",
    "arabic": "هُوَيْدَة",
    "meaning": "Gentle, tender, calm and gracious",
    "origin": "Classical Arabic",
    "pronunciation": "Hoo-WAY-dah",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g151",
    "name": "Ibadah",
    "arabic": "عِبَادَة",
    "meaning": "Devoted worship and humble service to Allah",
    "origin": "Surah Adh-Dhariyat (51:56)",
    "pronunciation": "I-BAA-dah",
    "isQuranic": true,
    "gender": "girl"
  },
  {
    "id": "g152",
    "name": "Ibtehaj",
    "arabic": "ابْتِهَاج",
    "meaning": "Joy, delight, radiant gladness",
    "origin": "Classical Arabic",
    "pronunciation": "Ib-ti-HAHJ",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g153",
    "name": "Ibtihaj",
    "arabic": "ابْتِهَاج",
    "meaning": "Cheerful joy, deep inner happiness",
    "origin": "Classical Arabic",
    "pronunciation": "Ib-ti-HAHJ",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g154",
    "name": "Ibtihal",
    "arabic": "ابْتِهَال",
    "meaning": "Humble supplication, earnest prayer to Allah",
    "origin": "Classical Arabic",
    "pronunciation": "Ib-ti-HAHL",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g155",
    "name": "Ibtisam",
    "arabic": "ابْتِسَام",
    "meaning": "Gentle warm smile",
    "origin": "Classical Arabic",
    "pronunciation": "Ib-ti-SAHM",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g156",
    "name": "Iffat",
    "arabic": "عِفَّة",
    "meaning": "Chastity, modesty, moral purity",
    "origin": "Classical Arabic",
    "pronunciation": "IF-fat",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g157",
    "name": "Iftikhar",
    "arabic": "افْتِخَار",
    "meaning": "Honor, pride of noble faith, distinction",
    "origin": "Classical Arabic",
    "pronunciation": "If-ti-KHAHR",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g158",
    "name": "Ilham",
    "arabic": "إِلْهَام",
    "meaning": "Divine inspiration, spiritual intuition",
    "origin": "Surah Ash-Shams (91:8) root",
    "pronunciation": "Il-HAHM",
    "isQuranic": true,
    "gender": "girl"
  },
  {
    "id": "g159",
    "name": "Iman",
    "arabic": "إِيمَان",
    "meaning": "Faith, unshakeable belief and serenity in Allah",
    "origin": "Surah Al-Baqarah (2:4)",
    "pronunciation": "Ee-MAHN",
    "isQuranic": true,
    "gender": "girl"
  },
  {
    "id": "g160",
    "name": "Imane",
    "arabic": "إِيمَان",
    "meaning": "Faith, conviction, spiritual peace",
    "origin": "Quranic core concept",
    "pronunciation": "Ee-MAHN",
    "isQuranic": true,
    "gender": "girl"
  },
  {
    "id": "g161",
    "name": "Imani",
    "arabic": "إِيمَانِي",
    "meaning": "My faith, faithful and steadfast believer",
    "origin": "Arabic-Swahili Islamic heritage",
    "pronunciation": "Ee-MAA-nee",
    "isQuranic": true,
    "gender": "girl"
  },
  {
    "id": "g162",
    "name": "Imtiaz",
    "arabic": "امْتِيَاز",
    "meaning": "Distinction, excellence, mark of honor",
    "origin": "Classical Arabic",
    "pronunciation": "Im-ti-YAHZ",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g163",
    "name": "Inam",
    "arabic": "إِنْعَام",
    "meaning": "Bestowal of favor, gift of divine grace",
    "origin": "Surah Al-Fatihah (1:7) root",
    "pronunciation": "In-AAHM",
    "isQuranic": true,
    "gender": "girl"
  },
  {
    "id": "g164",
    "name": "Inas",
    "arabic": "إِينَاس",
    "meaning": "Sociability, warmth, comforting companionship",
    "origin": "Classical Arabic",
    "pronunciation": "Ee-NAHS",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g165",
    "name": "Inaya",
    "arabic": "عِنَايَة",
    "meaning": "Care, divine providence, protection and solicitude",
    "origin": "Classical Arabic",
    "pronunciation": "I-NAA-yah",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g166",
    "name": "Inayah",
    "arabic": "عِنَايَة",
    "meaning": "Loving care, watchful concern, divine solicitude",
    "origin": "Classical Arabic",
    "pronunciation": "I-NAA-yah",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g167",
    "name": "Insaf",
    "arabic": "إِنْصَاف",
    "meaning": "Justice, fairness, equity",
    "origin": "Classical Arabic",
    "pronunciation": "In-SAHF",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g168",
    "name": "Inshirah",
    "arabic": "انْشِرَاح",
    "meaning": "Expansion of the heart with peace, joy, and relief",
    "origin": "Surah Ash-Sharh (94:1)",
    "pronunciation": "In-shi-RAH",
    "isQuranic": true,
    "gender": "girl"
  },
  {
    "id": "g169",
    "name": "Intisar",
    "arabic": "انْتِصَار",
    "meaning": "Victory, triumph of truth",
    "origin": "Surah Al-Qamar (54:10) root",
    "pronunciation": "In-ti-SAHR",
    "isQuranic": true,
    "gender": "girl"
  },
  {
    "id": "g170",
    "name": "Iqra",
    "arabic": "اقْرَأ",
    "meaning": "Read, recite! (First revealed word of the Noble Quran)",
    "origin": "Surah Al-Alaq (96:1)",
    "pronunciation": "IQ-raa",
    "isQuranic": true,
    "gender": "girl"
  },
  {
    "id": "g171",
    "name": "Irdina",
    "arabic": "عِرْضُنَا",
    "meaning": "Our honor, purity and cherished dignity",
    "origin": "Malay-Arabic Islamic heritage",
    "pronunciation": "Ir-DEE-naa",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g172",
    "name": "Irum",
    "arabic": "إِرَم",
    "meaning": "Garden of Heaven; ancient legendary city of pillars",
    "origin": "Surah Al-Fajr (89:7)",
    "pronunciation": "I-RAM",
    "isQuranic": true,
    "gender": "girl"
  },
  {
    "id": "g173",
    "name": "Ishraq",
    "arabic": "إِشْرَاق",
    "meaning": "Radiant sunrise, brilliance, illumination",
    "origin": "Surah Sad (38:18) root",
    "pronunciation": "Ish-RAAQ",
    "isQuranic": true,
    "gender": "girl"
  },
  {
    "id": "g174",
    "name": "Ismat",
    "arabic": "عِصْمَة",
    "meaning": "Purity, chastity, protection from sin",
    "origin": "Classical Arabic",
    "pronunciation": "IS-mat",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g175",
    "name": "Isra",
    "arabic": "إِسْرَاء",
    "meaning": "Nocturnal spiritual journey (Al-Isra of Prophet Muhammad ﷺ)",
    "origin": "Surah Al-Isra (17:1)",
    "pronunciation": "Is-RAA",
    "isQuranic": true,
    "gender": "girl"
  },
  {
    "id": "g176",
    "name": "Israa",
    "arabic": "إِسْرَاء",
    "meaning": "Sacred Night Journey from Makkah to Al-Aqsa",
    "origin": "Surah Al-Isra (17:1)",
    "pronunciation": "Is-RAA",
    "isQuranic": true,
    "gender": "girl"
  },
  {
    "id": "g177",
    "name": "Istabraq",
    "arabic": "إِسْتَبْرَق",
    "meaning": "Thick rich silk brocade worn in Paradise",
    "origin": "Surah Ar-Rahman (55:54)",
    "pronunciation": "Is-tab-RAQ",
    "isQuranic": true,
    "gender": "girl"
  },
  {
    "id": "g178",
    "name": "Ithar",
    "arabic": "إِيثَار",
    "meaning": "Selflessness, altruism, preferring others above oneself",
    "origin": "Surah Al-Hashr (59:9) root",
    "pronunciation": "Ee-THAHR",
    "isQuranic": true,
    "gender": "girl"
  },
  {
    "id": "g179",
    "name": "Itidal",
    "arabic": "اعْتِدَال",
    "meaning": "Moderation, balance, uprightness",
    "origin": "Classical Arabic",
    "pronunciation": "I-ti-DAHL",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g180",
    "name": "Itimad",
    "arabic": "اعْتِمَاد",
    "meaning": "Trust, reliance and steadfastness",
    "origin": "Classical Arabic",
    "pronunciation": "I-ti-MAHD",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g181",
    "name": "Izza",
    "arabic": "عِزَّة",
    "meaning": "Honor, might, dignity and prestige",
    "origin": "Surah Al-Munafiqun (63:8)",
    "pronunciation": "IZ-zah",
    "isQuranic": true,
    "gender": "girl"
  },
  {
    "id": "g182",
    "name": "Izzah",
    "arabic": "عِزَّة",
    "meaning": "Noble honor, strength, majesty",
    "origin": "Surah Fatir (35:10)",
    "pronunciation": "IZ-zah",
    "isQuranic": true,
    "gender": "girl"
  },
  {
    "id": "g183",
    "name": "Jada",
    "arabic": "جَادَة",
    "meaning": "Generosity, gift, upright path",
    "origin": "Classical Arabic",
    "pronunciation": "JAA-dah",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g184",
    "name": "Jadwa",
    "arabic": "جَدْوَى",
    "meaning": "Benefit, precious gift, generosity",
    "origin": "Classical Arabic",
    "pronunciation": "JAD-waa",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g185",
    "name": "Jala",
    "arabic": "جَلَاء",
    "meaning": "Clarity, shining revelation, radiant illumination",
    "origin": "Classical Arabic",
    "pronunciation": "Ja-LAA",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g186",
    "name": "Jalila",
    "arabic": "جَلِيلَة",
    "meaning": "Exalted, majestic, illustrious lady",
    "origin": "Classical Arabic",
    "pronunciation": "Ja-LEE-lah",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g187",
    "name": "Jalilah",
    "arabic": "جَلِيلَة",
    "meaning": "Dignified, grand, revered in honor",
    "origin": "Classical Arabic",
    "pronunciation": "Ja-LEE-lah",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g188",
    "name": "Jameela",
    "arabic": "جَمِيلَة",
    "meaning": "Beautiful, graceful, charming in character",
    "origin": "Classical Arabic",
    "pronunciation": "Ja-MEE-lah",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g189",
    "name": "Jamila",
    "arabic": "جَمِيلَة",
    "meaning": "Radiantly beautiful, graceful and kind",
    "origin": "Classical Arabic",
    "pronunciation": "Ja-MEE-lah",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g190",
    "name": "Jamilah",
    "arabic": "جَمِيلَة",
    "meaning": "Lovely, graceful, full of beauty",
    "origin": "Classical Arabic",
    "pronunciation": "Ja-MEE-lah",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g191",
    "name": "Jana",
    "arabic": "جَنَى",
    "meaning": "Freshly harvested ripe fruit of Paradise",
    "origin": "Surah Ar-Rahman (55:54)",
    "pronunciation": "Ja-NAA",
    "isQuranic": true,
    "gender": "girl"
  },
  {
    "id": "g192",
    "name": "Janan",
    "arabic": "جَنَان",
    "meaning": "Heart, soul, innermost sanctuary of affection",
    "origin": "Classical Arabic",
    "pronunciation": "Ja-NAHN",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g193",
    "name": "Jannah",
    "arabic": "جَنَّة",
    "meaning": "Paradise, eternal garden of serenity",
    "origin": "Quranic Paradise motif",
    "pronunciation": "JAN-nah",
    "isQuranic": true,
    "gender": "girl"
  },
  {
    "id": "g194",
    "name": "Jannat",
    "arabic": "جَنَّات",
    "meaning": "Gardens of eternal serenity, bliss, and divine delight",
    "origin": "Surah Al-Kahf (18:107)",
    "pronunciation": "Jan-NAHT",
    "isQuranic": true,
    "gender": "girl"
  },
  {
    "id": "g195",
    "name": "Jasira",
    "arabic": "جَسِيرَة",
    "meaning": "Courageous, brave, bold-hearted",
    "origin": "Classical Arabic",
    "pronunciation": "Ja-SEE-rah",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g196",
    "name": "Jasmin",
    "arabic": "يَاسَمِين",
    "meaning": "Fragrant white jasmine flower",
    "origin": "Persian-Arabic floral heritage",
    "pronunciation": "Jas-MEEN",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g197",
    "name": "Jasmine",
    "arabic": "يَاسَمِين",
    "meaning": "Pure blooming jasmine blossom",
    "origin": "Persian-Arabic floral heritage",
    "pronunciation": "JAS-min",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g198",
    "name": "Jawa",
    "arabic": "جَوَى",
    "meaning": "Deep tenderness, ardent heartfelt emotion",
    "origin": "Classical Arabic",
    "pronunciation": "Ja-WAA",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g199",
    "name": "Jawahir",
    "arabic": "جَوَاهِر",
    "meaning": "Precious jewels, priceless gems",
    "origin": "Classical Arabic",
    "pronunciation": "Ja-WAA-hir",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g200",
    "name": "Jawda",
    "arabic": "جَوْدَة",
    "meaning": "Excellence, superior quality, generosity",
    "origin": "Classical Arabic",
    "pronunciation": "JOW-dah",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g201",
    "name": "Jawharah",
    "arabic": "جَوْهَرَة",
    "meaning": "Precious jewel, pure essence",
    "origin": "Classical Arabic",
    "pronunciation": "Jow-HA-rah",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g202",
    "name": "Jayda",
    "arabic": "جَيْدَاء",
    "meaning": "Graceful, poised, noble and generous",
    "origin": "Classical Arabic",
    "pronunciation": "JAY-daa",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g203",
    "name": "Jehan",
    "arabic": "جِهَان",
    "meaning": "The world, expanse of creation",
    "origin": "Persian-Islamic heritage",
    "pronunciation": "Je-HAHN",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g204",
    "name": "Jihan",
    "arabic": "جِهَان",
    "meaning": "Universe, worldly grace and beauty",
    "origin": "Persian-Arabic heritage",
    "pronunciation": "Ji-HAHN",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g205",
    "name": "Jinane",
    "arabic": "جِنَان",
    "meaning": "Gardens of Paradise (plural of Jannah)",
    "origin": "Quranic Paradise term",
    "pronunciation": "Ji-NAHN",
    "isQuranic": true,
    "gender": "girl"
  },
  {
    "id": "g206",
    "name": "Johara",
    "arabic": "جَوْهَرَة",
    "meaning": "Radiant jewel, prized pearl",
    "origin": "Classical Arabic",
    "pronunciation": "Jo-HA-rah",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g207",
    "name": "Joud",
    "arabic": "جُود",
    "meaning": "Boundless generosity, open-handed bounty",
    "origin": "Classical Arabic",
    "pronunciation": "JOOD",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g208",
    "name": "Joumana",
    "arabic": "جُمَانَة",
    "meaning": "Silver pearl",
    "origin": "Classical Arabic",
    "pronunciation": "Joo-MAA-nah",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g209",
    "name": "Jude",
    "arabic": "جُود",
    "meaning": "Generosity, magnanimity, abundant kindness",
    "origin": "Classical Arabic",
    "pronunciation": "JOOD",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g210",
    "name": "Juhayna",
    "arabic": "جُهَيْنَة",
    "meaning": "Historic noble Arab tribe; serene pre-dawn hour",
    "origin": "Classical Arabic & Sahabi heritage",
    "pronunciation": "Joo-HAY-nah",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g211",
    "name": "Juman",
    "arabic": "جُمَان",
    "meaning": "Lustrous pearls",
    "origin": "Classical Arabic",
    "pronunciation": "Joo-MAHN",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g212",
    "name": "Jumana",
    "arabic": "جُمَانَة",
    "meaning": "Single silver pearl",
    "origin": "Classical Arabic",
    "pronunciation": "Joo-MAA-nah",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g213",
    "name": "Jumanah",
    "arabic": "جُمَانَة",
    "meaning": "Precious pearl, gleaming gem",
    "origin": "Classical Arabic",
    "pronunciation": "Joo-MAA-nah",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g214",
    "name": "Jumaymah",
    "arabic": "جُمَيْمَة",
    "meaning": "Lush gathered herbs, youthful grace",
    "origin": "Classical Arabic",
    "pronunciation": "Joo-MAY-mah",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g215",
    "name": "Juwayriya",
    "arabic": "جُوَيْرِيَة",
    "meaning": "Young maiden, small damask rose; Mother of the Believers (RA)",
    "origin": "Juwayriyah bint Al-Harith (RA)",
    "pronunciation": "Joo-way-REE-yah",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g216",
    "name": "Kaltham",
    "arabic": "كَلْثَم",
    "meaning": "Smooth-cheeked, lovely-featured noble lady",
    "origin": "Classical Arabic",
    "pronunciation": "KAL-tham",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g217",
    "name": "Kamila",
    "arabic": "كَامِلَة",
    "meaning": "Complete, perfected in virtue and grace",
    "origin": "Classical Arabic",
    "pronunciation": "KAA-mi-lah",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g218",
    "name": "Kamilah",
    "arabic": "كَامِلَة",
    "meaning": "Perfect, flawless, whole in character",
    "origin": "Classical Arabic",
    "pronunciation": "KAA-mi-lah",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g219",
    "name": "Karam",
    "arabic": "كَرَم",
    "meaning": "Generosity, nobility, magnanimity",
    "origin": "Classical Arabic",
    "pronunciation": "Ka-RAM",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g220",
    "name": "Karima",
    "arabic": "كَرِيمَة",
    "meaning": "Generous, noble, honored and gracious",
    "origin": "Classical Arabic",
    "pronunciation": "Ka-REE-mah",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g221",
    "name": "Karimah",
    "arabic": "كَرِيمَة",
    "meaning": "Noble, generous-hearted, dignified",
    "origin": "Classical Arabic",
    "pronunciation": "Ka-REE-mah",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g222",
    "name": "Kawkab",
    "arabic": "كَوْكَب",
    "meaning": "Bright shining planet or star",
    "origin": "Surah An-Nur (24:35)",
    "pronunciation": "KOW-kab",
    "isQuranic": true,
    "gender": "girl"
  },
  {
    "id": "g223",
    "name": "Kawthar",
    "arabic": "كَوْثَر",
    "meaning": "Abundant celestial goodness; sacred river of Paradise gifted to the Prophet ﷺ",
    "origin": "Surah Al-Kawthar (108:1)",
    "pronunciation": "KOW-thar",
    "isQuranic": true,
    "gender": "girl"
  },
  {
    "id": "g224",
    "name": "Kazi",
    "arabic": "قَاضِي",
    "meaning": "Wise judge, upright adjudicator",
    "origin": "Arabic-Persian heritage",
    "pronunciation": "KAA-zee",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g225",
    "name": "Khadija",
    "arabic": "خَدِيجَة",
    "meaning": "Born before full term; early bloom; First Believer & Mother of the Believers",
    "origin": "Khadijah bint Khuwaylid (RA)",
    "pronunciation": "Kha-DEE-jah",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g226",
    "name": "Khadra",
    "arabic": "خَضْرَاء",
    "meaning": "Lush green, verdant, blooming with life",
    "origin": "Classical Arabic",
    "pronunciation": "Khadh-RAA",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g227",
    "name": "Khalida",
    "arabic": "خَالِدَة",
    "meaning": "Everlasting, immortal, steadfast",
    "origin": "Quranic root Khalidin",
    "pronunciation": "KHAA-li-dah",
    "isQuranic": true,
    "gender": "girl"
  },
  {
    "id": "g228",
    "name": "Khalidah",
    "arabic": "خَالِدَة",
    "meaning": "Enduring, immortal, ever-present in goodness",
    "origin": "Quranic root Khalidin",
    "pronunciation": "KHAA-li-dah",
    "isQuranic": true,
    "gender": "girl"
  },
  {
    "id": "g229",
    "name": "Khalisa",
    "arabic": "خَالِصَة",
    "meaning": "Pure, sincere, unblemished and devoted",
    "origin": "Surah Sad (38:46)",
    "pronunciation": "KHAA-li-sah",
    "isQuranic": true,
    "gender": "girl"
  },
  {
    "id": "g230",
    "name": "Khansa",
    "arabic": "خَنْسَاء",
    "meaning": "Graceful gazelle; renowned early poetess Al-Khansa (RA)",
    "origin": "Sahabiyyah Al-Khansa (RA)",
    "pronunciation": "Khan-SAA",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g231",
    "name": "Khansaa",
    "arabic": "خَنْسَاء",
    "meaning": "Gazelle, classic Arab beauty; Sahabiyyah poetess",
    "origin": "Sahabiyyah Al-Khansa (RA)",
    "pronunciation": "Khan-SAA",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g232",
    "name": "Khatoon",
    "arabic": "خَاتُون",
    "meaning": "Noble lady, sovereign queen of honor",
    "origin": "Turkish-Persian Islamic heritage",
    "pronunciation": "Khaa-TOON",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g233",
    "name": "Khaula",
    "arabic": "خَوْلَة",
    "meaning": "Graceful female gazelle; valiant Sahabiyyah",
    "origin": "Khawlah bint al-Azwar (RA)",
    "pronunciation": "KHOW-lah",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g234",
    "name": "Khawla",
    "arabic": "خَوْلَة",
    "meaning": "Female gazelle, graceful and courageous",
    "origin": "Sahabiyyah Khawlah (RA)",
    "pronunciation": "KHOW-lah",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g235",
    "name": "Khayr",
    "arabic": "خَيْر",
    "meaning": "Pure goodness, blessing, benevolence",
    "origin": "Surah Al-Baqarah (2:105)",
    "pronunciation": "KHAYR",
    "isQuranic": true,
    "gender": "girl"
  },
  {
    "id": "g236",
    "name": "Khayra",
    "arabic": "خَيْرَة",
    "meaning": "Best of character, virtuous and righteous woman",
    "origin": "Surah Al-Bayyinah (98:7) root",
    "pronunciation": "KHAY-rah",
    "isQuranic": true,
    "gender": "girl"
  },
  {
    "id": "g237",
    "name": "Khayriyah",
    "arabic": "خَيْرِيَّة",
    "meaning": "Charitable, benevolent, brimming with goodness",
    "origin": "Classical Arabic",
    "pronunciation": "Khay-REE-yah",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g238",
    "name": "Kholoud",
    "arabic": "خُلُود",
    "meaning": "Immortality, eternity in Paradise",
    "origin": "Surah Qaf (50:34)",
    "pronunciation": "Khoo-LOOD",
    "isQuranic": true,
    "gender": "girl"
  },
  {
    "id": "g239",
    "name": "Khulud",
    "arabic": "خُلُود",
    "meaning": "Eternity, everlasting serenity",
    "origin": "Surah Qaf (50:34)",
    "pronunciation": "Khoo-LOOD",
    "isQuranic": true,
    "gender": "girl"
  },
  {
    "id": "g240",
    "name": "Khuzama",
    "arabic": "خُزَامَى",
    "meaning": "Fragrant wild desert lavender blossom",
    "origin": "Classical Arabic",
    "pronunciation": "Khoo-ZAA-maa",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g241",
    "name": "Kifah",
    "arabic": "كِفَاح",
    "meaning": "Striving, noble perseverance and struggle",
    "origin": "Classical Arabic",
    "pronunciation": "Ki-FAH",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g242",
    "name": "Kulthum",
    "arabic": "كُلْثُوم",
    "meaning": "Full-cheeked, radiant face of beauty (daughter of Prophet Muhammad ﷺ)",
    "origin": "Umm Kulthum bint Muhammad (RA)",
    "pronunciation": "Kool-THOOM",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g243",
    "name": "Labiba",
    "arabic": "لَبِيبَة",
    "meaning": "Intelligent, wise, perceptive woman of understanding",
    "origin": "Classical Arabic",
    "pronunciation": "La-BEE-bah",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g244",
    "name": "Lama",
    "arabic": "لَمَى",
    "meaning": "Soft duskiness of the lips, classic Arab beauty",
    "origin": "Classical Arabic",
    "pronunciation": "La-MAA",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g245",
    "name": "Lamia",
    "arabic": "لَمْيَاء",
    "meaning": "Dark-lipped beauty; radiant and graceful",
    "origin": "Classical Arabic",
    "pronunciation": "LAM-yaa",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g246",
    "name": "Lamiah",
    "arabic": "لَامِعَة",
    "meaning": "Shining, sparkling, brilliant with light",
    "origin": "Classical Arabic",
    "pronunciation": "LAA-mi-ah",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g247",
    "name": "Lamis",
    "arabic": "لَمِيس",
    "meaning": "Soft to the touch, gentle and tender",
    "origin": "Classical Arabic",
    "pronunciation": "La-MEES",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g248",
    "name": "Lamisa",
    "arabic": "لَمِيسَة",
    "meaning": "Soft-textured, gentle and refined",
    "origin": "Classical Arabic",
    "pronunciation": "La-MEE-sah",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g249",
    "name": "Lamya",
    "arabic": "لَمْيَاء",
    "meaning": "Lovely dark-lipped beauty, radiant grace",
    "origin": "Classical Arabic",
    "pronunciation": "LAM-yaa",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g250",
    "name": "Lamyaa",
    "arabic": "لَمْيَاء",
    "meaning": "Graceful, soft and lovely",
    "origin": "Classical Arabic",
    "pronunciation": "LAM-yaa",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g251",
    "name": "Lana",
    "arabic": "لَنَا",
    "meaning": "Gentle, tender, soft-natured ('For us' in Arabic)",
    "origin": "Classical Arabic",
    "pronunciation": "LAA-naa",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g252",
    "name": "Latifa",
    "arabic": "لَطِيفَة",
    "meaning": "Gentle, kind, subtle and pleasant",
    "origin": "Classical Arabic",
    "pronunciation": "La-TEE-fah",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g253",
    "name": "Latifah",
    "arabic": "لَطِيفَة",
    "meaning": "Kind-hearted, tender, courteous and gentle",
    "origin": "Classical Arabic",
    "pronunciation": "La-TEE-fah",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g254",
    "name": "Lawahed",
    "arabic": "لَوَاحِظ",
    "meaning": "Expressive, watchful eyes; luminous glances",
    "origin": "Classical Arabic",
    "pronunciation": "La-WAA-hid",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g255",
    "name": "Layal",
    "arabic": "لَيَال",
    "meaning": "Starry nights, serene evenings",
    "origin": "Surah Al-Fajr (89:2)",
    "pronunciation": "La-YAHL",
    "isQuranic": true,
    "gender": "girl"
  },
  {
    "id": "g256",
    "name": "Layan",
    "arabic": "لَيَان",
    "meaning": "Softness, gentle ease, tender prosperity",
    "origin": "Classical Arabic",
    "pronunciation": "La-YAHN",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g257",
    "name": "Laylah",
    "arabic": "لَيْلَة",
    "meaning": "Night, enchanting twilight beauty (like Laylatul-Qadr)",
    "origin": "Surah Al-Qadr (97:1)",
    "pronunciation": "LAY-lah",
    "isQuranic": true,
    "gender": "girl"
  },
  {
    "id": "g258",
    "name": "Laza",
    "arabic": "لَاذَة",
    "meaning": "Fine pure silk, gentle shelter",
    "origin": "Classical Arabic",
    "pronunciation": "LAA-zah",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g259",
    "name": "Leen",
    "arabic": "لِين",
    "meaning": "Tenderness, gentleness, soft palm shoot",
    "origin": "Surah Al-Hashr (59:5)",
    "pronunciation": "LEEN",
    "isQuranic": true,
    "gender": "girl"
  },
  {
    "id": "g260",
    "name": "Leena",
    "arabic": "لِينَة",
    "meaning": "Tender, soft, young palm tree of Madinah",
    "origin": "Surah Al-Hashr (59:5)",
    "pronunciation": "LEE-nah",
    "isQuranic": true,
    "gender": "girl"
  },
  {
    "id": "g261",
    "name": "Leila",
    "arabic": "لَيْلَى",
    "meaning": "Enchanting night, deep beauty",
    "origin": "Classical Arabic",
    "pronunciation": "LAY-laa",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g262",
    "name": "Leya",
    "arabic": "لِيَا",
    "meaning": "Gentle, devoted, loyal",
    "origin": "Semitic-Arabic heritage",
    "pronunciation": "LEE-yaa",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g263",
    "name": "Lilia",
    "arabic": "لِيلِيَا",
    "meaning": "Pure lily flower, twilight companion",
    "origin": "Arabic-Classical floral heritage",
    "pronunciation": "LEE-li-yaa",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g264",
    "name": "Lilya",
    "arabic": "لِيلْيَا",
    "meaning": "Graceful white lily blossom",
    "origin": "Arabic floral heritage",
    "pronunciation": "LIL-yaa",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g265",
    "name": "Lina",
    "arabic": "لِينَة",
    "meaning": "Tender, gentle, young palm tree",
    "origin": "Surah Al-Hashr (59:5)",
    "pronunciation": "LEE-nah",
    "isQuranic": true,
    "gender": "girl"
  },
  {
    "id": "g266",
    "name": "Linah",
    "arabic": "لِينَة",
    "meaning": "Soft-hearted, tender young date palm",
    "origin": "Surah Al-Hashr (59:5)",
    "pronunciation": "LEE-nah",
    "isQuranic": true,
    "gender": "girl"
  },
  {
    "id": "g267",
    "name": "Liya",
    "arabic": "لِيَا",
    "meaning": "Loyal, gentle, serene beauty",
    "origin": "Semitic-Arabic heritage",
    "pronunciation": "LEE-yaa",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g268",
    "name": "Lubaba",
    "arabic": "لُبَابَة",
    "meaning": "Purest essence, core of wisdom",
    "origin": "Lubabah bint Al-Harith (RA)",
    "pronunciation": "Loo-BAA-bah",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g269",
    "name": "Luban",
    "arabic": "لُبَان",
    "meaning": "Sacred frankincense tree, sweet pine resin",
    "origin": "Classical Arabic",
    "pronunciation": "Loo-BAHN",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g270",
    "name": "Lubna",
    "arabic": "لُبْنَى",
    "meaning": "Storax tree yielding fragrant sweet nectar",
    "origin": "Classical Arabic",
    "pronunciation": "LOOB-naa",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g271",
    "name": "Luja",
    "arabic": "لُجَّة",
    "meaning": "Deep tranquil sea, shimmering silver pool",
    "origin": "Surah An-Naml (27:44)",
    "pronunciation": "LOO-jah",
    "isQuranic": true,
    "gender": "girl"
  },
  {
    "id": "g272",
    "name": "Lujain",
    "arabic": "لُجَيْن",
    "meaning": "Pure shining silver",
    "origin": "Classical Arabic",
    "pronunciation": "Loo-JAYN",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g273",
    "name": "Lujaina",
    "arabic": "لُجَيْنَة",
    "meaning": "Precious gleam of pure silver",
    "origin": "Classical Arabic",
    "pronunciation": "Loo-JAY-nah",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g274",
    "name": "Lulu",
    "arabic": "لُؤْلُؤ",
    "meaning": "Radiant pearls of Paradise",
    "origin": "Surah Ar-Rahman (55:22)",
    "pronunciation": "LOO-loo",
    "isQuranic": true,
    "gender": "girl"
  },
  {
    "id": "g275",
    "name": "Luluah",
    "arabic": "لُؤْلُؤَة",
    "meaning": "Single luminous pearl",
    "origin": "Quranic root Lu'lu'",
    "pronunciation": "LOO-loo-ah",
    "isQuranic": true,
    "gender": "girl"
  },
  {
    "id": "g276",
    "name": "Lulwa",
    "arabic": "لُؤْلُؤَة",
    "meaning": "Precious gleaming pearl",
    "origin": "Gulf Arabic heritage",
    "pronunciation": "LOOL-wah",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g277",
    "name": "Luma",
    "arabic": "لُمَى",
    "meaning": "Soft duskiness; radiant flashes of light",
    "origin": "Classical Arabic",
    "pronunciation": "LOO-maa",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g278",
    "name": "Luna",
    "arabic": "لُونَا",
    "meaning": "Little date palm; luminous moon",
    "origin": "Arabic floral heritage",
    "pronunciation": "LOO-naa",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g279",
    "name": "Lutfia",
    "arabic": "لُطْفِيَّة",
    "meaning": "Gentle, kind, full of divine grace",
    "origin": "Classical Arabic",
    "pronunciation": "Loot-FEE-yah",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g280",
    "name": "Lutfiyah",
    "arabic": "لُطْفِيَّة",
    "meaning": "Subtle grace, gentle tenderness",
    "origin": "Classical Arabic",
    "pronunciation": "Loot-FEE-yah",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g281",
    "name": "Maali",
    "arabic": "مَعَالِي",
    "meaning": "Lofty heights, noble virtues and eminence",
    "origin": "Classical Arabic",
    "pronunciation": "Ma-AA-lee",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g282",
    "name": "Mabrooka",
    "arabic": "مَبْرُوكَة",
    "meaning": "Blessed, prosperous, favored by Allah",
    "origin": "Classical Arabic",
    "pronunciation": "Mab-ROO-kah",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g283",
    "name": "Mada",
    "arabic": "مَدَى",
    "meaning": "Wide expanse, farthest horizon, limit of grace",
    "origin": "Classical Arabic",
    "pronunciation": "Ma-DAA",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g284",
    "name": "Madaha",
    "arabic": "مَدَّاحَة",
    "meaning": "Ever-praising Allah, eloquent in gratitude",
    "origin": "Classical Arabic",
    "pronunciation": "Mad-DAA-hah",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g285",
    "name": "Madani",
    "arabic": "مَدَنِي",
    "meaning": "Civilized, refined, connected to Al-Madinah",
    "origin": "Classical Arabic",
    "pronunciation": "Ma-DA-nee",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g286",
    "name": "Madeeha",
    "arabic": "مَدِيحَة",
    "meaning": "Praiseworthy, admirable, commended",
    "origin": "Classical Arabic",
    "pronunciation": "Ma-DEE-hah",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g287",
    "name": "Madiha",
    "arabic": "مَدِيحَة",
    "meaning": "Worthy of praise, honorable and noble",
    "origin": "Classical Arabic",
    "pronunciation": "Ma-DEE-hah",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g288",
    "name": "Madina",
    "arabic": "مَدِينَة",
    "meaning": "City of Light (Al-Madinah Al-Munawwarah, city of the Prophet ﷺ)",
    "origin": "Prophetic City heritage",
    "pronunciation": "Ma-DEE-nah",
    "isQuranic": true,
    "gender": "girl"
  },
  {
    "id": "g289",
    "name": "Madinah",
    "arabic": "مَدِينَة",
    "meaning": "Illuminated Sanctuary City of the Messenger ﷺ",
    "origin": "Surah At-Tawbah (9:101)",
    "pronunciation": "Ma-DEE-nah",
    "isQuranic": true,
    "gender": "girl"
  },
  {
    "id": "g290",
    "name": "Maha",
    "arabic": "مَهَا",
    "meaning": "Wild desert oryx; metaphor for wide luminous eyes",
    "origin": "Classical Arabic poetry",
    "pronunciation": "Ma-HAA",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g291",
    "name": "Mahabbah",
    "arabic": "مَحَبَّة",
    "meaning": "Pure love, deep affection and devotion",
    "origin": "Surah Taha (20:39)",
    "pronunciation": "Ma-HAB-bah",
    "isQuranic": true,
    "gender": "girl"
  },
  {
    "id": "g292",
    "name": "Mahasin",
    "arabic": "مَحَاسِن",
    "meaning": "Noble virtues, charming beauties of character",
    "origin": "Classical Arabic",
    "pronunciation": "Ma-HAA-sin",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g293",
    "name": "Mahdia",
    "arabic": "مَهْدِيَّة",
    "meaning": "Rightly guided by Allah",
    "origin": "Classical Arabic",
    "pronunciation": "Mah-DEE-yah",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g294",
    "name": "Mahdiya",
    "arabic": "مَهْدِيَّة",
    "meaning": "Guided onto the straight path",
    "origin": "Classical Arabic",
    "pronunciation": "Mah-DEE-yah",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g295",
    "name": "Mahira",
    "arabic": "مَاهِرَة",
    "meaning": "Skilled, expert, talented and wise",
    "origin": "Classical Arabic",
    "pronunciation": "MAA-hi-rah",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g296",
    "name": "Mahirah",
    "arabic": "مَاهِرَة",
    "meaning": "Capable, ingenious, accomplished",
    "origin": "Classical Arabic",
    "pronunciation": "MAA-hi-rah",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g297",
    "name": "Mahjabeen",
    "arabic": "مَاهْ جَبِين",
    "meaning": "Moon-browed, radiant face like the full moon",
    "origin": "Persian-Urdu Islamic poetry",
    "pronunciation": "Mah-ja-BEEN",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g298",
    "name": "Mahnoor",
    "arabic": "مَاهْ نُور",
    "meaning": "Moonlight, serene glow of the moon",
    "origin": "Persian-Arabic Islamic heritage",
    "pronunciation": "Mah-NOOR",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g299",
    "name": "Maimoona",
    "arabic": "مَيْمُونَة",
    "meaning": "Blessed, fortunate, auspicious",
    "origin": "Maymunah bint Al-Harith (RA)",
    "pronunciation": "May-MOO-nah",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g300",
    "name": "Maimuna",
    "arabic": "مَيْمُونَة",
    "meaning": "Blessed with good fortune and uprightness",
    "origin": "Maymunah bint Al-Harith (RA)",
    "pronunciation": "May-MOO-nah",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g301",
    "name": "Mais",
    "arabic": "مَيْس",
    "meaning": "Proud, graceful swaying walk",
    "origin": "Classical Arabic",
    "pronunciation": "MAYS",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g302",
    "name": "Maisa",
    "arabic": "مَيْسَاء",
    "meaning": "Walking with graceful pride and poise",
    "origin": "Classical Arabic",
    "pronunciation": "MAY-saa",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g303",
    "name": "Maisarah",
    "arabic": "مَيْسَرَة",
    "meaning": "Ease, prosperity, comfort and plenty",
    "origin": "Surah Al-Baqarah (2:280)",
    "pronunciation": "MAY-sa-rah",
    "isQuranic": true,
    "gender": "girl"
  },
  {
    "id": "g304",
    "name": "Maisoon",
    "arabic": "مَيْسُون",
    "meaning": "Fair-faced, graceful and poised",
    "origin": "Classical Arabic",
    "pronunciation": "May-SOON",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g305",
    "name": "Maisun",
    "arabic": "مَيْسُون",
    "meaning": "Of graceful stature and serene countenance",
    "origin": "Classical Arabic",
    "pronunciation": "May-SOON",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g306",
    "name": "Majda",
    "arabic": "مَاجِدَة",
    "meaning": "Glorious, noble, illustrious in honor",
    "origin": "Classical Arabic",
    "pronunciation": "MAJ-dah",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g307",
    "name": "Majdolin",
    "arabic": "مَجْدُولِين",
    "meaning": "Magnificent, elevated tower",
    "origin": "Levantine Arabic heritage",
    "pronunciation": "Maj-do-LEEN",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g308",
    "name": "Majida",
    "arabic": "مَاجِدَة",
    "meaning": "Glorious, noble-minded, esteemed",
    "origin": "Classical Arabic",
    "pronunciation": "MAA-ji-dah",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g309",
    "name": "Majidah",
    "arabic": "مَاجِدَة",
    "meaning": "Illustrious, noble, honored",
    "origin": "Classical Arabic",
    "pronunciation": "MAA-ji-dah",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g310",
    "name": "Makarim",
    "arabic": "مَكَارِم",
    "meaning": "Highest moral virtues, noble generosity and character",
    "origin": "Prophetic Hadith ('Makarim al-Akhlaq')",
    "pronunciation": "Ma-KAA-rim",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "b_new_1",
    "name": "Zayd",
    "arabic": "زَيْد",
    "meaning": "Growth, abundance, one who prospers",
    "origin": "Zayd ibn Harithah (RA), the beloved companion mentioned by name in the Quran",
    "pronunciation": "ZAYD",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b_new_2",
    "name": "Mus'ab",
    "arabic": "مُصْعَب",
    "meaning": "Courageous, refined, enduring champion",
    "origin": "Mus'ab ibn Umayr (RA), first ambassador of Islam in Madinah",
    "pronunciation": "MOOS-ab",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b_new_5",
    "name": "Rayyan",
    "arabic": "رَيَّان",
    "meaning": "Lush, flourishing; the celestial gate of Jannah for fasting believers",
    "origin": "Prophetic Hadith on Bab Ar-Rayyan (Sahih Bukhari)",
    "pronunciation": "Ray-YAHN",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b_new_6",
    "name": "Tariq",
    "arabic": "طَارِق",
    "meaning": "The luminous night star, piercing through darkness with light",
    "origin": "Surah At-Tariq (86:1)",
    "pronunciation": "TAH-rik",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b_new_7",
    "name": "Imran",
    "arabic": "عِمْرَان",
    "meaning": "Prosperity, elevated dwelling, righteous family builder",
    "origin": "Father of Maryam (AS) & Surah Ali 'Imran",
    "pronunciation": "Im-RAHN",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "b_new_8",
    "name": "Hudhaifah",
    "arabic": "حُذَيْفَة",
    "meaning": "Wise confidant, keeper of deep trust and vision",
    "origin": "Hudhaifah ibn Al-Yaman (RA), keeper of secret trusts",
    "pronunciation": "Hoo-DHAY-fah",
    "isQuranic": false,
    "gender": "boy"
  },
  {
    "id": "b_new_9",
    "name": "Barakah",
    "arabic": "بَرَكَة",
    "meaning": "Divine abundance, blessing, continuous spiritual goodness",
    "origin": "Barakah (Umm Ayman RA), beloved nurse of the Prophet ﷺ",
    "pronunciation": "BAH-rah-kah",
    "isQuranic": true,
    "gender": "boy"
  },
  {
    "id": "g_new_6",
    "name": "Juwayriyyah",
    "arabic": "جُوَيْرِيَة",
    "meaning": "Young flower, radiant damask rose, freed captive of honor",
    "origin": "Mother of the Believers Juwayriyyah bint Al-Harith (RA)",
    "pronunciation": "Joo-way-REE-yah",
    "isQuranic": false,
    "gender": "girl"
  },
  {
    "id": "g_new_8",
    "name": "Tasneem",
    "arabic": "تَسْنِيم",
    "meaning": "Fountain of sublime pure water in the highest gardens of Jannah",
    "origin": "Surah Al-Mutaffifin (83:27)",
    "pronunciation": "Tas-NEEM",
    "isQuranic": true,
    "gender": "girl"
  },
  {
    "id": "g_new_9",
    "name": "Salsabil",
    "arabic": "سَلْسَبِيل",
    "meaning": "Gentle crystalline spring flowing softly in Paradise",
    "origin": "Surah Al-Insan (76:18)",
    "pronunciation": "Sal-sah-BEEL",
    "isQuranic": true,
    "gender": "girl"
  },
  {
    "id": "g_new_11",
    "name": "Sidra",
    "arabic": "سِدْرَة",
    "meaning": "The Lote Tree of the Ultimate Celestial Boundary (Sidrat al-Muntaha)",
    "origin": "Surah An-Najm (53:14)",
    "pronunciation": "SID-rah",
    "isQuranic": true,
    "gender": "girl"
  },
  {
    "id": "g_new_12",
    "name": "Rahmah",
    "arabic": "رَحْمَة",
    "meaning": "Infinite divine mercy, tenderness, and compassionate embrace",
    "origin": "Quranic core concept mentioned hundreds of times",
    "pronunciation": "RAH-mah",
    "isQuranic": true,
    "gender": "girl"
  },
  {
    "id": "g_new_13",
    "name": "Afnan",
    "arabic": "أَفْنَان",
    "meaning": "Lush fruitful branches blooming in the gardens of Jannah",
    "origin": "Surah Ar-Rahman (55:48)",
    "pronunciation": "Af-NAHN",
    "isQuranic": true,
    "gender": "girl"
  },
  {
    "id": "g_new_15",
    "name": "Sundus",
    "arabic": "سُنْدُس",
    "meaning": "Finest emerald silk garments worn by the righteous in Paradise",
    "origin": "Surah Al-Kahf (18:31) & Surah Al-Insan (76:21)",
    "pronunciation": "SOON-doos",
    "isQuranic": true,
    "gender": "girl"
  }
];
