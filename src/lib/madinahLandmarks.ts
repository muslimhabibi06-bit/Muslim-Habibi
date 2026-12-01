export type MadinahSiteCategory =
  | 'sanctuary'
  | 'historic_mosque'
  | 'battlefield_mountain'
  | 'cemetery_heritage'
  | 'miqat_well';

export interface MadinahDua {
  title: string;
  arabic: string;
  transliteration: string;
  translation: string;
  source: string;
}

export interface MadinahIslamicSite {
  id: string;
  name: string;
  arabicName: string;
  category: MadinahSiteCategory;
  subLabel: string;
  era: string;
  lat: number;
  lng: number;
  address: string;
  historicalContext: string;
  virtue: string;
  etiquette: string;
  dua: MadinahDua;
}

export const MADINAH_SITE_CATEGORY_META: Record<
  MadinahSiteCategory,
  { label: string; shortLabel: string; emoji: string; color: string; pillColor: string }
> = {
  sanctuary: {
    label: 'Prophetic Sanctuary',
    shortLabel: 'Sanctuary',
    emoji: '🕌',
    color: '#10b981',
    pillColor: 'text-emerald-300 border-emerald-500/30 bg-emerald-500/15',
  },
  historic_mosque: {
    label: 'Historic Mosques',
    shortLabel: 'Mosques',
    emoji: '🕋',
    color: '#d4af37',
    pillColor: 'text-amber-300 border-amber-500/30 bg-amber-500/15',
  },
  battlefield_mountain: {
    label: 'Mountains & Battles',
    shortLabel: 'Mountains',
    emoji: '⛰️',
    color: '#f97316',
    pillColor: 'text-orange-300 border-orange-500/30 bg-orange-500/15',
  },
  cemetery_heritage: {
    label: 'Martyrs & Heritage',
    shortLabel: 'Heritage',
    emoji: '🌿',
    color: '#38bdf8',
    pillColor: 'text-sky-300 border-sky-500/30 bg-sky-500/15',
  },
  miqat_well: {
    label: 'Miqat & Blessed Wells',
    shortLabel: 'Miqat & Wells',
    emoji: '💧',
    color: '#a855f7',
    pillColor: 'text-purple-300 border-purple-500/30 bg-purple-500/15',
  },
};

export const MADINAH_ISLAMIC_SITES: MadinahIslamicSite[] = [
  {
    id: 'madinah_site_nabawi',
    name: "Al-Masjid An-Nabawi (The Prophet's Mosque)",
    arabicName: 'المسجد النبوي الشريف',
    category: 'sanctuary',
    subLabel: 'Second Holiest Mosque in Islam',
    era: '1 AH / 622 CE',
    lat: 24.4672,
    lng: 39.6111,
    address: 'Central Haram Zone, Madinah Al-Munawwarah',
    historicalContext:
      "Built directly by Prophet Muhammad ﷺ and his Companions upon his arrival in Madinah in 1 AH on the site where his camel Al-Qaswa knelt. Originally constructed of mud-brick and palm trunks, it served as the spiritual, educational, and communal heart of the early Muslim Ummah and houses the Prophet's Sacred Chamber beneath the Green Dome.",
    virtue:
      'One prayer in Al-Masjid An-Nabawi is better than a thousand prayers anywhere else except Al-Masjid Al-Haram (Sahih al-Bukhari & Muslim).',
    etiquette:
      'Enter calmly with the right foot, lower your voice in reverence, recite the masjid-entry dua, and offer two rak‘ahs of Tahiyyat al-Masjid.',
    dua: {
      title: 'Dua Upon Entering & Greeting',
      arabic: 'بِسْمِ اللَّهِ وَالصَّلَاةُ وَالسَّلَامُ عَلَى رَسُولِ اللَّهِ، اللَّهُمَّ افْتَحْ لِي أَبْوَابَ رَحْمَتِكَ',
      transliteration:
        'Bismillāhi waṣ-ṣalātu was-salāmu ʿalā Rasūlillāh, Allāhumma-ftaḥ lī abwāba raḥmatik.',
      translation:
        'In the name of Allah, and blessings and peace be upon the Messenger of Allah. O Allah, open for me the gates of Your mercy.',
      source: 'Sahih Muslim 713 / Abu Dawud 465',
    },
  },
  {
    id: 'madinah_site_rawdah',
    name: 'Ar-Rawdah Ash-Sharifah (The Noble Garden)',
    arabicName: 'الروضة الشريفة',
    category: 'sanctuary',
    subLabel: 'Garden from the Gardens of Paradise',
    era: '1 AH / 622 CE',
    lat: 24.4676,
    lng: 39.6116,
    address: "Between the Prophet's Minbar & Sacred Chamber",
    historicalContext:
      "The sacred space stretching between the Prophet's ﷺ pulpit (Minbar) and the room of Aisha (RA). Marked today by distinctive emerald-green carpets and white-and-gold pillars recalling key moments in prophetic history—such as the Pillar of Repentance (Abu Lubabah) and Pillar of Delegations.",
    virtue:
      'The Prophet ﷺ said: "Between my house and my pulpit lies a garden from the gardens of Paradise (Rawdah min Riyad al-Jannah)." (Sahih al-Bukhari 1196).',
    etiquette:
      'Book your Nusuk permit in advance, maintain serene stillness without crowding others, pray two short rak‘ahs, and invoke heartfelt duas.',
    dua: {
      title: 'Salawat & Peace at the Sacred Chamber',
      arabic:
        'السَّلَامُ عَلَيْكَ يَا رَسُولَ اللَّهِ وَرَحْمَةُ اللَّهِ وَبَرَكَاتُهُ، اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ',
      transliteration:
        'As-salāmu ʿalayka yā Rasūlallāhi wa raḥmatullāhi wa barakātuh, Allāhumma ṣalli ʿalā Muḥammadin wa ʿalā āli Muḥammad.',
      translation:
        'Peace be upon you, O Messenger of Allah, and the mercy and blessings of Allah. O Allah, send prayers upon Muhammad and the family of Muhammad.',
      source: 'Authentic Sunnah Greeting (Ibn Umar practice)',
    },
  },
  {
    id: 'madinah_site_baqi',
    name: 'Jannat al-Baqi (Baqi al-Gharqad)',
    arabicName: 'جنة البقيع',
    category: 'cemetery_heritage',
    subLabel: 'Resting Place of the Companions & Ahl al-Bayt',
    era: '1 AH / 622 CE',
    lat: 24.4672,
    lng: 39.6161,
    address: 'East Courtyard of Al-Masjid An-Nabawi, Madinah',
    historicalContext:
      'Established on the eastern edge of Al-Masjid An-Nabawi during the first year of Hijrah. Upwards of ten thousand Companions, Mothers of the Believers, Uthman ibn Affan (RA), Fatimah (RA), Hasan ibn Ali (RA), and Imam Malik (RH) rest here, frequently visited by the Prophet ﷺ at night to pray for forgiveness on their behalf.',
    virtue:
      'Prophet Muhammad ﷺ regularly walked out to Al-Baqi to supplicate for its inhabitants and remind believers of the Hereafter.',
    etiquette:
      'Stand respectfully facing the cemetery, recite the authentic prophetic greeting for the deceased, and pray sincerely for their mercy and pardon.',
    dua: {
      title: 'Prophetic Dua for the People of Al-Baqi',
      arabic:
        'السَّلَامُ عَلَيْكُمْ دَارَ قَوْمٍ مُؤْمِنِينَ، وَإِنَّا إِنْ شَاءَ اللَّهُ بِكُمْ لَاحِقُونَ، اللَّهُمَّ اغْفِرْ لِأَهْلِ بَقِيعِ الْغَرْقَدِ',
      transliteration:
        'As-salāmu ʿalaykum dāra qawmin muʾminīn, wa innā in shāʾAllāhu bikum lāḥiqūn, Allāhumma-ghfir li-ahli Baqīʿ al-Gharqad.',
      translation:
        'Peace be upon you, abode of believing people; indeed, Allah willing, we shall join you. O Allah, forgive the people of Baqi al-Gharqad.',
      source: 'Sahih Muslim 974',
    },
  },
  {
    id: 'madinah_site_quba',
    name: 'Masjid Quba',
    arabicName: 'مسجد قباء',
    category: 'historic_mosque',
    subLabel: 'First Mosque Founded on Piety',
    era: '1 AH / 622 CE',
    lat: 24.4394,
    lng: 39.6172,
    address: 'Quba Boulevard, Southern Madinah',
    historicalContext:
      'The very first mosque built in Islamic history when the Prophet ﷺ paused in the village of Quba during the Hijrah from Makkah. He personally carried stones alongside the Ansar and Muhajirun to lay its foundations, and later visited it every Saturday riding or walking.',
    virtue:
      'Whoever purifies himself at home and comes to Masjid Quba and prays two rak‘ahs therein receives a reward like that of performing an Umrah (Ibn Majah 1412, Sahih).',
    etiquette:
      'Perform wudu before leaving your residence, walk along Quba Boulevard if able, and offer two unhurried rak‘ahs of Tahiyyat al-Masjid.',
    dua: {
      title: 'Dua for Purity of Heart & Accepted Worship',
      arabic:
        'اللَّهُمَّ اجْعَلْنِي مِنَ التَّوَّابِينَ وَاجْعَلْنِي مِنَ الْمُتَطَهِّرِينَ، رَبَّنَا تَقَبَّلْ مِنَّا إِنَّكَ أَنْتَ السَّمِيعُ الْعَلِيمُ',
      transliteration:
        'Allāhumma-jʿalnī minat-tawwābīna wajʿalnī minal-mutaṭahhirīn, Rabbanā taqabbal minnā innaka Antas-Samīʿul-ʿAlīm.',
      translation:
        'O Allah, make me among those who turn often in repentance and purify themselves. Our Lord, accept from us; indeed You are the All-Hearing, All-Knowing.',
      source: 'Quran 2:127 & Jami at-Tirmidhi 55',
    },
  },
  {
    id: 'madinah_site_uhud',
    name: 'Mount Uhud & Martyrs of Uhud',
    arabicName: 'جبل أحد ومقبرة الشهداء',
    category: 'battlefield_mountain',
    subLabel: 'Mountain That Loves Us & Martyrs Ground',
    era: '3 AH / 625 CE',
    lat: 24.5033,
    lng: 39.6119,
    address: 'Sayyid al-Shuhada District, North Madinah',
    historicalContext:
      "Site of the pivotal Battle of Uhud in Shawwal 3 AH alongside Jabal ar-Rumat (the Archers' Hill). Seventy noble Companions achieved martyrdom here, including Sayyid al-Shuhada Hamza ibn Abd al-Muttalib (RA) and Mus'ab ibn Umayr (RA). Spanning over 7 km north of Madinah, the mountain remains a cherished emblem of prophetic love and steadfastness.",
    virtue:
      'The Prophet ﷺ looked at Uhud and declared: "This is a mountain that loves us and we love it." (Sahih al-Bukhari 4422).',
    etiquette:
      'Greet the Martyrs of Uhud with salam and dua from outside the enclosure, reflect on obedience and sacrifice, and refrain from climbing or collecting stones.',
    dua: {
      title: 'Dua for Steadfastness & Martyrs of Uhud',
      arabic:
        'سَلَامٌ عَلَيْكُمْ بِمَا صَبَرْتُمْ فَنِعْمَ عُقْبَى الدَّارِ، رَبَّنَا أَفْرِغْ عَلَيْنَا صَبْرًا وَثَبِّتْ أَقْدَامَنَا',
      transliteration:
        'Salāmun ʿalaykum bimā ṣabartum fa-niʿma ʿuqbad-dār. Rabbanā afrigh ʿalaynā ṣabran wa thabbit aqdāmanā.',
      translation:
        'Peace be upon you for what you patiently endured; how excellent is the final home! Our Lord, pour patience upon us and make our feet firm.',
      source: 'Quran 13:24 & Quran 2:250',
    },
  },
  {
    id: 'madinah_site_qiblatayn',
    name: 'Masjid Al-Qiblatayn',
    arabicName: 'مسجد القبلتين',
    category: 'historic_mosque',
    subLabel: 'Mosque of the Two Qiblahs',
    era: '2 AH / 624 CE',
    lat: 24.4842,
    lng: 39.5786,
    address: 'Wadi al-Aqiq / Khalid ibn Al-Walid Rd, Madinah',
    historicalContext:
      'Formerly known as Masjid Banu Salimah. In Sha‘ban 2 AH during Dhuhr prayer, revelation descended commanding the Muslims to turn their faces from Bayt al-Maqdis (Jerusalem) toward the Sacred Mosque in Makkah (Quran 2:144). The congregation famously turned 180 degrees mid-prayer in complete obedience.',
    virtue:
      'Commemorates the historic unification of the Ummah around the Kaaba as the eternal Qiblah.',
    etiquette:
      'Enter peacefully, offer two rak‘ahs facing the Kaaba with humility, and reflect on swift obedience to divine guidance.',
    dua: {
      title: 'Dua for Guidance to the Straight Path',
      arabic:
        'رَبَّنَا لَا تُزِغْ قُلُوبَنَا بَعْدَ إِذْ هَدَيْتَنَا وَهَبْ لَنَا مِنْ لَدُنْكَ رَحْمَةً إِنَّكَ أَنْتَ الْوَهَّابُ',
      transliteration:
        'Rabbanā lā tuzigh qulūbanā baʿda idh hadaytanā wa hab lanā min ladunka raḥmatan innaka Antal-Wahhāb.',
      translation:
        'Our Lord, do not let our hearts deviate after You have guided us, and grant us mercy from Yourself. Truly You are the Bestower.',
      source: 'Quran 3:8',
    },
  },
  {
    id: 'madinah_site_khandaq',
    name: 'Seven Mosques & Battle of the Trench',
    arabicName: 'المساجد السبعة · غزوة الخندق',
    category: 'battlefield_mountain',
    subLabel: 'Site of Al-Ahzab & Masjid Al-Fath',
    era: '5 AH / 627 CE',
    lat: 24.4773,
    lng: 39.5955,
    address: 'Western Slope of Mount Sela, Madinah',
    historicalContext:
      'Marks the defensive perimeter where Salman al-Farisi (RA) advised digging a protective trench in 5 AH during the Siege of the Confederates (Al-Ahzab). On the higher rock ridge stands Masjid Al-Fath, where Prophet Muhammad ﷺ supplicated earnestly for three days until Allah sent the eastern wind that dispersed the coalition.',
    virtue:
      "Demonstrates Allah's direct answer to collective trust (tawakkul), unity, and earnest dua in times of hardship.",
    etiquette:
      'Visit Masjid Al-Fath, remember the sacrifice of the trench builders, and supplicate with the authentic dua the Prophet ﷺ recited here.',
    dua: {
      title: 'Prophetic Dua at the Battle of the Trench',
      arabic:
        'اللَّهُمَّ مُنْزِلَ الْكِتَابِ، سَرِيعَ الْحِسَابِ، اهْزِمِ الْأَحْزَابَ، اللَّهُمَّ اهْزِمْهُمْ وَزَلْزِلْهُمْ',
      transliteration:
        'Allāhumma munzilal-kitāb, sarīʿal-ḥisāb, ihzimil-aḥzāb, Allāhumma-hzimhum wa zalzilhum.',
      translation:
        'O Allah, Revealer of the Book, Swift in reckoning, defeat the confederates; O Allah, defeat them and shake their resolve.',
      source: 'Sahih al-Bukhari 2933 & Muslim 1742',
    },
  },
  {
    id: 'madinah_site_ghamamah',
    name: 'Masjid Al-Ghamamah',
    arabicName: 'مسجد الغمامة',
    category: 'historic_mosque',
    subLabel: 'Historic Eid & Rain Prayer Ground',
    era: 'Prophetic Era',
    lat: 24.4658,
    lng: 39.6056,
    address: 'Al-Manakhah Square, Southwest of Haram Courtyard',
    historicalContext:
      'Located just a few hundred meters southwest of Al-Masjid An-Nabawi. Prophet Muhammad ﷺ led the final Eid prayers of his life here as well as Salat al-Istisqa (prayer for rain), during which a protective cloud (ghamamah) appeared and shaded him—giving the distinctive multi-domed basalt-stone mosque its name.',
    virtue:
      'Preserves the prophetic sunnah of gathering the entire city in open courtyards for Eid and communal supplication for rain.',
    etiquette:
      'Walk calmly from Bab Al-Salam, observe the classic Hejazi domes, and pray for mercy and beneficial sustenance.',
    dua: {
      title: 'Dua for Beneficial Rain & Provision',
      arabic: 'اللَّهُمَّ اسْقِنَا غَيْثًا مُغِيثًا مَرِيئًا مَرِيعًا نَافِعًا غَيْرَ ضَارٍّ، عَاجِلًا غَيْرَ آجِلٍ',
      transliteration:
        'Allāhumma-sqinā ghaythan mughīthan marīʾan marīʿan nāfiʿan ghayra ḍārr, ʿājilan ghayra ājil.',
      translation:
        'O Allah, bless us with saving, pleasant, fertile, beneficial rain that brings no harm, soon and without delay.',
      source: 'Sunan Abi Dawud 1169',
    },
  },
  {
    id: 'madinah_site_jumuah',
    name: "Masjid Al-Jumu'ah (First Friday Prayer)",
    arabicName: 'مسجد الجمعة',
    category: 'historic_mosque',
    subLabel: 'First Jumu‘ah of Prophet Muhammad ﷺ',
    era: '1 AH / 622 CE',
    lat: 24.4555,
    lng: 39.6152,
    address: 'Wadi Ranuna, Between Quba & Masjid An-Nabawi',
    historicalContext:
      "After departing Quba on Friday morning in Rabi al-Awwal 1 AH, Prophet Muhammad ﷺ reached the valley of Banu Salim ibn Awf (Wadi Ranuna) at midday. There he delivered his historic first Friday sermon and led the Muslim community's first Jumu'ah prayer in Madinah.",
    virtue:
      'Commemorates the inaugural Friday gathering of Islam in the Illuminated City.',
    etiquette:
      'Send abundant salutations upon the Prophet ﷺ—especially on Fridays—and pause to reflect on his welcoming address of peace and brotherhood.',
    dua: {
      title: 'Dua for Brotherhood & Peace (Inspired by First Khutbah)',
      arabic:
        'اللَّهُمَّ أَلِّفْ بَيْنَ قُلُوبِنَا، وَأَصْلِحْ ذَاتَ بَيْنِنَا، وَاهْدِنَا سُبُلَ السَّلَامِ',
      transliteration:
        'Allāhumma allif bayna qulūbinā, wa aṣliḥ dhāta bayninā, wahdinā subulas-salām.',
      translation:
        'O Allah, unite our hearts in love, reconcile our affairs, and guide us to the pathways of peace.',
      source: 'Sunan Abi Dawud 969',
    },
  },
  {
    id: 'madinah_site_ijabah',
    name: 'Masjid Al-Ijabah',
    arabicName: 'مسجد الإجابة',
    category: 'historic_mosque',
    subLabel: 'Mosque of the Answered Supplications',
    era: 'Prophetic Era',
    lat: 24.4706,
    lng: 39.6197,
    address: 'Al-Baniyyan / As-Sittin Rd, North-East of Al-Baqi',
    historicalContext:
      'Situated northeast of Jannat al-Baqi in the historic quarter of Banu Mu‘awiyah. As narrated in Sahih Muslim, Prophet Muhammad ﷺ entered this mosque, prayed two prolonged rak‘ahs, and earnestly supplicated for three major protections for his Ummah—Allah granted two (protection against universal famine and total annihilation by enemies) and taught him the third.',
    virtue:
      'Verified in Sahih Muslim (2890) as a place of profound prophetic intercession for the entire Muslim nation.',
    etiquette:
      'Pray two quiet rak‘ahs and ask Allah for unity, protection, and harmony among believers everywhere.',
    dua: {
      title: 'Dua for Protection & Unity of the Ummah',
      arabic:
        'اللَّهُمَّ احْفَظْ أُمَّةَ مُحَمَّدٍ ﷺ وَارْحَمْهَا وَأَصْلِحْ شَأْنَهَا كُلَّهُ وَلَا تَكِلْنَا إِلَى أَنْفُسِنَا طَرْفَةَ عَيْنٍ',
      transliteration:
        'Allāhumma-ḥfaẓ ummata Muḥammadin wa-rḥamhā wa aṣliḥ shaʾnahā kullahū wa lā takilnā ilā anfusinā ṭarfata ʿayn.',
      translation:
        'O Allah, protect and have mercy upon the Ummah of Muhammad ﷺ, rectify all our affairs, and do not leave us to ourselves even for the blink of an eye.',
      source: 'Sahih Ibn Hibban 970 / Sahih Muslim 2890 context',
    },
  },
  {
    id: 'madinah_site_abubakr',
    name: 'Masjid Abu Bakr As-Siddiq & Masjid Umar',
    arabicName: 'مسجد أبي بكر الصديق وعمر بن الخطاب',
    category: 'historic_mosque',
    subLabel: 'Al-Musalla Quarter Sanctuaries',
    era: '1st Century AH',
    lat: 24.4648,
    lng: 39.6058,
    address: 'Al-Manakhah Square near Masjid Al-Ghamamah',
    historicalContext:
      'Standing close beside Masjid Al-Ghamamah in the historic Al-Musalla area, these sister mosques mark sites associated with the residences and Eid prayer grounds led by Caliph Abu Bakr As-Siddiq (RA) and Caliph Umar ibn Al-Khattab (RA) following the prophetic sunnah.',
    virtue:
      'Recalls the unwavering loyalty, truthfulness, and justice of the Rightly Guided Caliphs in Madinah.',
    etiquette:
      'Reflect upon the legacy of Abu Bakr and Umar (may Allah be pleased with them) and pray for upright companionship.',
    dua: {
      title: 'Dua for Truthfulness & Righteous Company',
      arabic: 'رَبِّ أَدْخِلْنِي مُدْخَلَ صِدْقٍ وَأَخْرِجْنِي مُخْرَجَ صِدْقٍ وَاجْعَلْ لِي مِنْ لَدُنْكَ سُلْطَانًا نَصِيرًا',
      transliteration:
        'Rabbi adkhilnī mudkhala ṣidqin wa akhrijnī mukhraja ṣidqin wajʿal lī min ladunka sulṭānan naṣīrā.',
      translation:
        'My Lord, grant me an entry of truth and an exit of truth, and grant me from Yourself a supporting authority.',
      source: 'Quran 17:80',
    },
  },
  {
    id: 'madinah_site_saqifah',
    name: 'Saqifah Bani Sa‘idah Courtyard',
    arabicName: 'سقيفة بني ساعدة',
    category: 'cemetery_heritage',
    subLabel: 'Historic Civic Courtyard of Consensus',
    era: '11 AH / 632 CE',
    lat: 24.4685,
    lng: 39.6062,
    address: 'Northwest Garden Courtyard near Al-Masjid An-Nabawi',
    historicalContext:
      'A shaded garden courtyard just northwest of Al-Masjid An-Nabawi belonging to the Ansar clan of Banu Sa‘idah. Here, immediately following the passing of Prophet Muhammad ﷺ in 11 AH, the Muhajirun and Ansar gathered in consultative council (Shura) and pledged allegiance to Abu Bakr As-Siddiq (RA) as the first Caliph, preserving the unity of the Ummah.',
    virtue:
      'Living monument to Islamic consultation (Shura), mutual respect between Muhajirun and Ansar, and peaceful succession.',
    etiquette:
      'Walk calmly through the historic garden space and ask Allah for wise counsel and unity in community affairs.',
    dua: {
      title: 'Dua for Sound Counsel & Upright Stewardship',
      arabic: 'رَبَّنَا آتِنَا مِنْ لَدُنْكَ رَحْمَةً وَهَيِّئْ لَنَا مِنْ أَمْرِنَا رَشَدًا',
      transliteration: 'Rabbanā ātinā min ladunka raḥmatan wa hayyiʾ lanā min amrinā rashadā.',
      translation:
        'Our Lord, grant us mercy from Yourself and prepare for us from our affair right guidance.',
      source: 'Quran 18:10',
    },
  },
  {
    id: 'madinah_site_miqat',
    name: 'Miqat Dhul-Hulayfah (Abyar Ali)',
    arabicName: 'ميقات ذي الحليفة · مسجد الشجرة',
    category: 'miqat_well',
    subLabel: 'Sacred Miqat Boundary for Madinah',
    era: 'Farewell Pilgrimage 10 AH',
    lat: 24.4142,
    lng: 39.5430,
    address: 'Abyar Ali District, 12 km SW of Al-Masjid An-Nabawi',
    historicalContext:
      'Designated by Prophet Muhammad ﷺ as the furthest and grandest Miqat station, specifically for residents of Madinah and pilgrims arriving through it for Hajj or Umrah. Known also as Masjid Al-Shajarah ("Mosque of the Tree"), where the Prophet ﷺ rested, performed ghusl, donned Ihram, and began the Talbiyah on his Farewell Pilgrimage.',
    virtue:
      'Threshold of pure intention where millions of pilgrims enter the state of Ihram heading toward Makkah.',
    etiquette:
      'Perform ghusl, put on Ihram garments, pray two rak‘ahs, make the intention (Niyyah) upon departure, and raise your voice gently in Talbiyah.',
    dua: {
      title: 'The Prophetic Talbiyah Upon Entering Ihram',
      arabic:
        'لَبَّيْكَ اللَّهُمَّ لَبَّيْكَ، لَبَّيْكَ لَا شَرِيكَ لَكَ لَبَّيْكَ، إِنَّ الْحَمْدَ وَالنِّعْمَةَ لَكَ وَالْمُلْكَ، لَا شَرِيكَ لَكَ',
      transliteration:
        'Labbaykallāhumma labbayk, labbayka lā sharīka laka labbayk. Innal-ḥamda wan-niʿmata laka wal-mulk, lā sharīka lak.',
      translation:
        'Here I am at Your service, O Allah, here I am. Here I am, You have no partner, here I am. Truly all praise, grace, and sovereignty belong to You; You have no partner.',
      source: 'Sahih al-Bukhari 1549 & Muslim 1184',
    },
  },
  {
    id: 'madinah_site_ghars',
    name: "Bi'r Ghars (The Blessed Well near Quba)",
    arabicName: 'بئر غرس المباركة',
    category: 'miqat_well',
    subLabel: 'Historic Prophetic Well',
    era: '1 AH / 622 CE',
    lat: 24.4457,
    lng: 39.6223,
    address: 'Al-Awali / Northeast of Masjid Quba, Madinah',
    historicalContext:
      "Located approximately 1.5 km northeast of Masjid Quba in the Al-Awali oasis. Prophet Muhammad ﷺ drank from Bi'r Ghars, praised its sweet water, made wudu beside it, and requested that he be washed with seven skins of water drawn from this well upon his passing—carried out by Ali ibn Abi Talib (RA).",
    virtue:
      'Celebrated in authentic narrations (Ibn Majah) as one of the blessed springs of Madinah Al-Munawwarah.',
    etiquette:
      'Pause respectfully at the restored historical oasis heritage site and offer gratitude for pure water and sustenance.',
    dua: {
      title: 'Dua for Pure Sustenance & Blessing in Madinah',
      arabic: 'اللَّهُمَّ بَارِكْ لَنَا فِي مَدِينَتِنَا وَفِي صَاعِنَا وَفِي مُدِّنَا، اللَّهُمَّ ارْزُقْنِي رِزْقًا حَلَالًا طَيِّبًا',
      transliteration:
        'Allāhumma bārik lanā fī Madīnatinā wa fī ṣāʿinā wa fī muddinā, Allāhumma-rzuqnī rizqan ḥalālan ṭayyibā.',
      translation:
        'O Allah, bless us in our Madinah, in our measures and sustenance; O Allah, grant me pure, lawful provision.',
      source: 'Sahih Muslim 1373 & Ibn Majah 925',
    },
  },
];
