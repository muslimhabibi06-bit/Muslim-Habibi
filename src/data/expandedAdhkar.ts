import { DhikrCategory, DhikrItem } from './adhkarData.ts';

// Comprehensive Authentic Adhkar, Duas, and Invocations from the Holy Quran, Hisn al-Muslim, and Sunnah
export const EXPANDED_ADHKAR_CATEGORIES: DhikrCategory[] = [
  {
    id: "rabbana_quranic",
    category: "40 Sacred Rabbana Quranic Duas (أدعية ربنا من القرآن الكريم)",
    iconName: "BookOpen",
    items: [
      {
        id: "rb1",
        arabic: "رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ",
        transliteration: "Rabbana atina fid-dunya hasanatan wa fil-akhirati hasanatan wa qina 'adhaban-nar.",
        english: "Our Lord! Grant us good in this world and good in the Hereafter, and save us from the torment of the Fire (Al-Baqarah 2:201).",
        benefit: "The most comprehensive and frequently recited du'a of the Prophet ﷺ.",
        targetCount: 3
      },
      {
        id: "rb2",
        arabic: "رَبَّنَا لَا تُزِغْ قُلُوبَنَا بَعْدَ إِذْ هَدَيْتَنَا وَهَبْ لَنَا مِن لَّدُنكَ رَحْمَةً ۚ إِنَّكَ أَنتَ الْوَهَّابُ",
        transliteration: "Rabbana la tuzigh quloobana ba'da idh hadaytana wa hab lana min ladunka rahmah, innaka Antal-Wahhab.",
        english: "Our Lord! Let not our hearts deviate now after You have guided us, and grant us mercy from Yourself; truly You are the Bestower (Ali 'Imran 3:8).",
        benefit: "Protects the heart from spiritual deviation and strengthens steadfastness upon Iman.",
        targetCount: 3
      },
      {
        id: "rb3",
        arabic: "رَبَّنَا هَبْ لَنَا مِنْ أَزْوَاجِنَا وَذُرِّيَّاتِنَا قُرَّةَ أَعْيُنٍ وَاجْعَلْنَا لِلْمُتَّقِينَ إِمَامًا",
        transliteration: "Rabbana hab lana min azwajina wa dhurriyyatina qurrata a'yunin waj'alna lil-muttaqeena imama.",
        english: "Our Lord! Grant us through our spouses and offspring the coolness of our eyes and make us leaders of the righteous (Al-Furqan 25:74).",
        benefit: "Instills joy, harmony, and righteous character in family and children.",
        targetCount: 3
      },
      {
        id: "rb4",
        arabic: "رَبَّنَا اغْفِرْ لِي وَلِوَالِدَيَّ وَلِلْمُؤْمِنِينَ يَوْمَ يَقُومُ الْحِسَابُ",
        transliteration: "Rabbanagh-fir lee wa li-walidayya wa lil-mu'mineena yawma yaqoomul-hisab.",
        english: "Our Lord! Forgive me and my parents, and all believers on the Day when the reckoning will be established (Ibrahim 14:41).",
        benefit: "Supplication of Prophet Ibrahim (AS) for parents and the entire global Ummah.",
        targetCount: 3
      },
      {
        id: "rb5",
        arabic: "رَّبِّ ارْحَمْهُمَا كَمَا رَبَّيَانِي صَغِيرًا",
        transliteration: "Rabbir-hamhuma kama rabbayanee sagheera.",
        english: "My Lord! Bestow Your mercy upon my parents, even as they brought me up when I was small (Al-Isra 17:24).",
        benefit: "Honoring parents with continuous divine mercy throughout their lives and after.",
        targetCount: 7
      },
      {
        id: "rb6",
        arabic: "رَبِّ زِدْنِي عِلْمًا",
        transliteration: "Rabbi zidnee 'ilma.",
        english: "My Lord! Increase me in knowledge and spiritual wisdom (Ta-Ha 20:114).",
        benefit: "Expands mental capacity, clarity of thought, and deep comprehension.",
        targetCount: 7
      },
      {
        id: "rb7",
        arabic: "رَبِّ اشْرَحْ لِي صَدْرِي وَيَسِّرْ لِي أَمْرِي وَاحْلُلْ عُقْدَةً مِّن لِّسَانِي يَفْقَهُوا قَوْلِي",
        transliteration: "Rabbish-rah lee sadree, wa yassir lee amree, wahlul 'uqdatan min lisanee yafqahoo qawlee.",
        english: "My Lord! Expand for me my chest with assurance, ease for me my task, and untie the knot from my tongue so they may understand my speech (Ta-Ha 20:25-28).",
        benefit: "Relieves speech anxiety, exam stress, public speaking fear, and heavy responsibilities.",
        targetCount: 3
      },
      {
        id: "rb8",
        arabic: "رَبَّنَا عَلَيْكَ تَوَكَّلْنَا وَإِلَيْكَ أَنَبْنَا وَإِلَيْكَ الْمَصِيرُ",
        transliteration: "Rabbana 'alayka tawakkalna wa ilayka anabna wa ilaykal-maseer.",
        english: "Our Lord! In You we have placed our trust, and to You we turn in repentance, and to You is the final return (Al-Mumtahanah 60:4).",
        benefit: "Seals genuine reliance (Tawakkul) upon Allah in all endeavors.",
        targetCount: 3
      },
      {
        id: "rb9",
        arabic: "رَبَّنَا لَا تُؤَاخِذْنَا إِن نَّسِينَا أَوْ أَخْطَأْنَا ۚ رَبَّنَا وَلَا تَحْمِلْ عَلَيْنَا إِصْرًا كَمَا حَمَلْتَهُ عَلَى الَّذِينَ مِن قَبْلِنَا ۚ رَبَّنَا وَلَا تُحَمِّلْنَا مَا لَا طَاقَةَ لَنَا بِهِ ۖ وَاعْفُ عَنَّا وَاغْفِرْ لَنَا وَارْحَمْنَا ۚ أَنتَ مَوْلَانَا فَانصُرْنَا عَلَى الْقَوْمِ الْكَافِرِينَ",
        transliteration: "Rabbana la tu'akhidhna in naseena aw akhta'na, Rabbana wa la tahmil 'alayna isran kama hamaltahu 'alal-ladheena min qablina, Rabbana wa la tuhammilna ma la taqata lana bih, wa'fu 'anna waghfir lana warhamna, Anta Mawlana fansurna 'alal-qawmil-kafireen.",
        english: "Our Lord, do not impose blame upon us if we forget or make a mistake. Our Lord, and lay not upon us a burden like that which You laid upon those before us. Our Lord, and burden us not with that which we have no ability to bear. And pardon us; and forgive us; and have mercy upon us. You are our protector, so give us victory over the disbelieving people (Al-Baqarah 2:286).",
        benefit: "The final verse of Surah Al-Baqarah. The Prophet ﷺ said: Whoever recites the last two verses of Surah Al-Baqarah at night, they will suffice him for everything.",
        targetCount: 1
      },
      {
        id: "rb10",
        arabic: "رَبَّنَا وَسِعْتَ كُلَّ شَيْءٍ رَّحْمَةً وَعِلْمًا فَاغْفِرْ لِلَّذِينَ تَابُوا وَاتَّبَعُوا سَبِيلَكَ وَقِهِمْ عَذَابَ الْجَحِيمِ",
        transliteration: "Rabbana wasi'ta kulla shay'in rahmatan wa 'ilman faghfir lilladheena taboo wattaba'oo sabeelaka wa qihim 'adhabal-jaheem.",
        english: "Our Lord, You have encompassed all things in mercy and knowledge, so forgive those who have repented and followed Your way and protect them from the punishment of Hellfire (Ghafir 40:7).",
        benefit: "Supplication of the Angels who carry the Throne on behalf of the believers.",
        targetCount: 3
      },
      {
        id: "rb11",
        arabic: "رَبَّنَا إِنَّنَا آمَنَّا فَاغْفِرْ لَنَا ذُنُوبَنَا وَقِنَا عَذَابَ النَّارِ",
        transliteration: "Rabbana innana amanna faghfir lana dhunoobana wa qina 'adhaban-nar.",
        english: "Our Lord, indeed we have believed, so forgive us our sins and protect us from the punishment of the Fire (Ali 'Imran 3:16).",
        benefit: "Supplication of the patient, the truthful, and those who seek forgiveness before dawn.",
        targetCount: 3
      },
      {
        id: "rb12",
        arabic: "رَبَّنَا أَفْرِغْ عَلَيْنَا صَبْرًا وَثَبِّتْ أَقْدَامَنَا وَانصُرْنَا عَلَى الْقَوْمِ الْكَافِرِينَ",
        transliteration: "Rabbana afrigh 'alayna sabran wa thabbit aqdamana wansurna 'alal-qawmil-kafireen.",
        english: "Our Lord, pour upon us patience and plant firmly our feet and give us victory over the disbelieving people (Al-Baqarah 2:250).",
        benefit: "Du'a of the righteous army of Talut against Goliath. Bestows steadfastness in adversity.",
        targetCount: 3
      }
    ]
  },
  {
    id: "prophetic_istighfar",
    category: "Istighfar, Repentance & Divine Forgiveness (سيد الاستغفار والتوبة النصوح)",
    iconName: "Sparkles",
    items: [
      {
        id: "ist1",
        arabic: "اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوءُ بِذَنْبِي فَاغْفِرْ لِي فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ",
        transliteration: "Allahumma Anta Rabbee la ilaha illa Ant, khalaqtanee wa ana 'abduk, wa ana 'ala 'ahdika wa wa'dika mastata't, a'oodhu bika min sharri ma sana't, aboo'u laka bi-ni'matika 'alayy, wa aboo'u bi-dhanbee faghfir lee fa-innahu la yaghfirudh-dhunooba illa Ant.",
        english: "O Allah! You are my Lord! None has the right to be worshipped but You. You created me and I am Your servant, and I am faithful to my covenant and my promise to You as much as I can. I seek refuge with You from all the evil I have done. I acknowledge before You all the blessings You have bestowed upon me, and I confess to You all my sins. So I entreat You to forgive me, for none can forgive sins except You (Sayyid al-Istighfar).",
        benefit: "The Master Supplication for Forgiveness. The Prophet ﷺ said: Whoever recites it during the day with conviction and dies that day will be among the people of Paradise, and whoever recites it at night and dies will be among the people of Paradise (Sahih Bukhari 6306).",
        targetCount: 1
      },
      {
        id: "ist2",
        arabic: "أَسْتَغْفِرُ اللَّهَ الْعَظِيمَ الَّذِي لَا إِلَهَ إِلَّا هُوَ الْحَيَّ الْقَيُّومَ وَأَتُوبُ إِلَيْهِ",
        transliteration: "Astaghfirullahal-'Azeemalladhee la ilaha illa Huwal-Hayyul-Qayyoomu wa atoobu ilayh.",
        english: "I seek the forgiveness of Allah the Magnificent, besides Whom there is no deity worthy of worship, the Ever-Living, the Self-Subsisting, and I turn to Him in repentance.",
        benefit: "Whoever says this, his sins will be forgiven even if he had fled from the battlefield (Sunan Abi Dawud 1517).",
        targetCount: 3
      },
      {
        id: "ist3",
        arabic: "رَبِّ اغْفِرْ لِي وَتُبْ عَلَيَّ إِنَّكَ أَنْتَ التَّوَّابُ الرَّحِيمُ",
        transliteration: "Rabbigh-fir lee wa tub 'alayya innaka Antat-Tawwabur-Raheem.",
        english: "My Lord, forgive me and accept my repentance; verily, You are the Acceptor of Repentance, the Most Merciful.",
        benefit: "The Companions counted the Prophet ﷺ saying this 100 times in a single gathering (Sunan Abi Dawud 1516).",
        targetCount: 100
      },
      {
        id: "ist4",
        arabic: "اللَّهُمَّ إِنِّي ظَلَمْتُ نَفْسِي ظُلْمًا كَثِيرًا، وَلَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ، فَاغْفِرْ لِي مَغْفِرَةً مِنْ عِنْدِكَ، وَارْحَمْنِي إِنَّكَ أَنْتَ الْغَفُورُ الرَّحِيمُ",
        transliteration: "Allahumma innee dhalamtu nafsee dhulman katheera, wa la yaghfirudh-dhunooba illa Ant, faghfir lee maghfiratan min 'indik, warhamnee innaka Antal-Ghafoorur-Raheem.",
        english: "O Allah! I have wronged myself greatly and none can forgive sins except You. So grant me forgiveness from Yourself and have mercy on me, for You are the Forgiving, the Merciful.",
        benefit: "Taught directly by the Prophet ﷺ to Abu Bakr as-Siddiq (RA) to recite in Tashahhud / Prayer (Sahih Bukhari 834).",
        targetCount: 1
      },
      {
        id: "ist5",
        arabic: "رَبِّ اغْفِرْ لِي، رَبِّ اغْفِرْ لِي",
        transliteration: "Rabbigh-fir lee, Rabbigh-fir lee.",
        english: "Lord forgive me, Lord forgive me.",
        benefit: "Prophetic Sunnah between the two prostrations (Sajdahs) of prayer (Sunan an-Nasa'i).",
        targetCount: 2
      }
    ]
  },
  {
    id: "prophets_supplications",
    category: "Duas of the Prophets in the Quran (أدعية الأنبياء والمرسلين)",
    iconName: "ShieldCheck",
    items: [
      {
        id: "pr1",
        arabic: "لَّا إِلَٰهَ إِلَّا أَنتَ سُبْحَانَكَ إِنِّي كُنتُ مِنَ الظَّالِمِينَ",
        transliteration: "La ilaha illa Anta subhanaka innee kuntu minadh-dhalimeen.",
        english: "There is no deity except You; exalted are You. Indeed, I have been of the wrongdoers (Al-Anbiya 21:87).",
        benefit: "The Du'a of Prophet Yunus (Dhun-Nun) inside the whale. The Prophet ﷺ said: No Muslim supplicates with this in any distress except that Allah relieves him (Jami` at-Tirmidhi 3505).",
        targetCount: 3
      },
      {
        id: "pr2",
        arabic: "رَبَّنَا ظَلَمْنَا أَنفُسَنَا وَإِن لَّمْ تَغْفِرْ لَنَا وَتَرْحَمْنَا لَنَكُونَنَّ مِنَ الْخَاسِرِينَ",
        transliteration: "Rabbana dhalamna anfusana wa il-lam taghfir lana wa tarhamna lana-koonanna minal-khasireen.",
        english: "Our Lord! We have wronged ourselves, and if You do not forgive us and have mercy upon us, we will surely be among the losers (Al-A'raf 7:23).",
        benefit: "The original du'a of Adam and Hawwa (peace be upon them) that earned complete forgiveness from Allah.",
        targetCount: 3
      },
      {
        id: "pr3",
        arabic: "رَبِّ إِنِّي مَسَّنِيَ الضُّرُّ وَأَنتَ أَرْحَمُ الرَّاحِمِينَ",
        transliteration: "Rabbi innee massaniyad-durru wa Anta Arhamur-Rahimeen.",
        english: "My Lord! Adversity has touched me, and You are the Most Merciful of the merciful (Al-Anbiya 21:83).",
        benefit: "Du'a of Prophet Ayyub (Job) in severe sickness and loss. Unlocks divine healing and restoration.",
        targetCount: 7
      },
      {
        id: "pr4",
        arabic: "رَبِّ إِنِّي لِمَا أَنزَلْتَ إِلَيَّ مِنْ خَيْرٍ فَقِيرٌ",
        transliteration: "Rabbi innee lima anzalta ilayya min khayrin faqeer.",
        english: "My Lord! Truly I am in need of whatever good You bestow upon me (Al-Qasas 28:24).",
        benefit: "Du'a of Prophet Musa when alone and exhausted in Madyan. Led to provision, shelter, marriage, and divine protection.",
        targetCount: 7
      },
      {
        id: "pr5",
        arabic: "رَبِّ لَا تَذَرْنِي فَرْدًا وَأَنتَ خَيْرُ الْوَارِثِينَ",
        transliteration: "Rabbi la tadharnī fardan wa Anta khayrul-waritheen.",
        english: "My Lord! Do not leave me alone and childless, and You are the Best of inheritors (Al-Anbiya 21:89).",
        benefit: "Du'a of Prophet Zakariyya for righteous children and overcoming biological infertility.",
        targetCount: 3
      },
      {
        id: "pr6",
        arabic: "رَبِّ اجْعَلْنِي مُقِيمَ الصَّلَاةِ وَمِن ذُرِّيَّتِي ۚ رَبَّنَا وَتَقَبَّلْ دُعَاءِ",
        transliteration: "Rabbij-'alnee muqeemas-Salati wa min dhurriyyatee, Rabbana wa taqabbal du'a'.",
        english: "My Lord! Make me an establisher of prayer, and from my descendants. Our Lord, and accept my supplication (Ibrahim 14:40).",
        benefit: "Du'a of Prophet Ibrahim for eternal love of prayer in his family lineage.",
        targetCount: 3
      }
    ]
  },
  {
    id: "relief_anxiety_debt",
    category: "Relief from Anxiety, Grief, Distress & Debt (أدعية تفريج الهم والحزن وقضاء الدين)",
    iconName: "Heart",
    items: [
      {
        id: "rad1",
        arabic: "اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْهَمِّ وَالْحَزَنِ، وَالْعَجْزِ وَالْكَسَلِ، وَالْبُخْلِ وَالْجُبْنِ، وَضَلَعِ الدَّيْنِ وَغَلَبَةِ الرِّجَالِ",
        transliteration: "Allahumma innee a'oodhu bika minal-hammi wal-hazan, wal-'ajzi wal-kasal, wal-bukhli wal-jubn, wa dala'id-dayni wa ghalabatir-rijal.",
        english: "O Allah, I seek refuge in You from anxiety and grief, weakness and laziness, miserliness and cowardice, the burden of debt and being overpowered by men.",
        benefit: "Prophetic daily supplication. Relieves chronic stress, paralysis by anxiety, financial strain, and intimidation (Sahih Bukhari 2893).",
        targetCount: 3
      },
      {
        id: "rad2",
        arabic: "اللَّهُمَّ رَحْمَتَكَ أَرْجُو فَلَا تَكِلْنِي إِلَى نَفْسِي طَرْفَةَ عَيْنٍ، وَأَصْلِحْ لِي شَأْنِي كُلَّهُ لَا إِلَهَ إِلَّا أَنْتَ",
        transliteration: "Allahumma rahmataka arjoo fala takilnee ila nafsee tarfata 'ayn, wa aslih lee sha'nee kullahu la ilaha illa Ant.",
        english: "O Allah, it is Your mercy that I hope for, so do not leave me to myself even for the blink of an eye, and rectify for me all of my affairs. None has the right to be worshipped but You.",
        benefit: "The Supplication of the Distressed (Du'a al-Makroob - Sunan Abi Dawud 5090).",
        targetCount: 3
      },
      {
        id: "rad3",
        arabic: "لَا إِلَهَ إِلَّا اللَّهُ الْعَظِيمُ الْحَلِيمُ، لَا إِلَهَ إِلَّا اللَّهُ رَبُّ الْعَرْشِ الْعَظِيمِ، لَا إِلَهَ إِلَّا اللَّهُ رَبُّ السَّمَوَاتِ وَرَبُّ الْأَرْضِ وَرَبُّ الْعَرْشِ الْكَرِيمِ",
        transliteration: "La ilaha illallahul-'Azeemul-Haleem, la ilaha illallahu Rabbul-'Arshil-'Azeem, la ilaha illallahu Rabbus-samawati wa Rabbul-ardi wa Rabbul-'Arshil-Kareem.",
        english: "None has the right to be worshipped but Allah the Incomparably Great, the Clement. None has the right to be worshipped but Allah, Lord of the Mighty Throne. None has the right to be worshipped but Allah, Lord of the heavens and Lord of the earth and Lord of the Noble Throne.",
        benefit: "The Prophetic Du'a of severe crisis and hardship (Sahih Bukhari 6345).",
        targetCount: 1
      },
      {
        id: "rad4",
        arabic: "اللَّهُمَّ اكْفِنِي بِحَلَالِكَ عَنْ حَرَامِكَ، وَأَغْنِنِي بِفَضْلِكَ عَمَّنْ سِوَاكَ",
        transliteration: "Allahummak-finee bi-halalika 'an haramik, wa aghninee bi-fadlika 'amman siwak.",
        english: "O Allah, suffice me with Your lawful provision against what You have prohibited, and make me independent of all others through Your grace and bounty.",
        benefit: "Ali (RA) taught this for paying off mountain-sized debts (Jami` at-Tirmidhi 3563).",
        targetCount: 3
      },
      {
        id: "rad5",
        arabic: "حَسْبِيَ اللَّهُ لَا إِلَهَ إِلَّا هُوَ عَلَيْهِ تَوَكَّلْتُ وَهُوَ رَبُّ الْعَرْشِ الْعَظِيمِ",
        transliteration: "Hasbiyallahu la ilaha illa Huwa 'alayhi tawakkaltu wa Huwa Rabbul-'Arshil-'Azeem.",
        english: "Allah is sufficient for me; none has the right to be worshipped but He. In Him I put my trust, and He is the Lord of the Mighty Throne (At-Tawbah 9:129).",
        benefit: "Recited 7 times morning & evening: Allah suffices the servant in everything that distresses him in this world and the Next (Sunan Abi Dawud 5081).",
        targetCount: 7
      }
    ]
  },
  {
    id: "health_shifa_ruqyah",
    category: "Health, Healing & Shifa Ruqyah (أدعية الشفاء والعافية والرقية الشرعية)",
    iconName: "ShieldCheck",
    items: [
      {
        id: "hs1",
        arabic: "اللَّهُمَّ رَبَّ النَّاسِ أَذْهِبِ الْبَاسَ، اشْفِ أَنْتَ الشَّافِي، لَا شِفَاءَ إِلَّا شِفَاؤُكَ، شِفَاءً لَا يُغَادِرُ سَقَمًا",
        transliteration: "Allahumma Rabban-nasi adh-hibil-ba's, ishfi Antash-Shafee, la shifa'a illa shifa'uk, shifa'an la yughadiru saqama.",
        english: "O Allah, Lord of mankind, remove the disease and bring about healing. You are the Healer; there is no healing except Your healing—a healing that leaves behind no ailment.",
        benefit: "The Prophetic Ruqyah for wiping physical pain and illness (Sahih Bukhari 5743).",
        targetCount: 3
      },
      {
        id: "hs2",
        arabic: "بِسْمِ اللَّهِ (ثَلَاثًا)، أَعُوذُ بِاللَّهِ وَقُدْرَتِهِ مِنْ شَرِّ مَا أَجِدُ وَأُحَاذِرُ (سَبْعًا)",
        transliteration: "Bismillah (3x), A'oodhu billahi wa qudratihee min sharri ma ajidu wa uhadhir (7x).",
        english: "In the name of Allah (3 times). I seek refuge in Allah and His power from the evil of what I feel and what I fear (7 times).",
        benefit: "Place hand on the site of physical pain and recite. Relieves physical aches and pain (Sahih Muslim 2202).",
        targetCount: 7
      },
      {
        id: "hs3",
        arabic: "أَسْأَلُ اللَّهَ الْعَظِيمَ رَبَّ الْعَرْشِ الْعَظِيمِ أَنْ يَشْفِيَكَ",
        transliteration: "As'alullahal-'Azeem Rabbal-'Arshil-'Azeem an yashfiyak.",
        english: "I ask Allah the Magnificent, Lord of the Mighty Throne, to heal you.",
        benefit: "Recited 7 times when visiting any sick person: Allah heals them unless it is their appointed time (Jami` at-Tirmidhi 2083).",
        targetCount: 7
      },
      {
        id: "hs4",
        arabic: "اللَّهُمَّ عَافِنِي فِي بَدَنِي، اللَّهُمَّ عَافِنِي فِي سَمْعِي، اللَّهُمَّ عَافِنِي فِي بَصَرِي، لَا إِلَهَ إِلَّا أَنْتَ",
        transliteration: "Allahumma 'afinee fee badanee, Allahumma 'afinee fee sam'ee, Allahumma 'afinee fee basaree, la ilaha illa Ant.",
        english: "O Allah, grant health to my body; O Allah, grant health to my hearing; O Allah, grant health to my sight. There is no deity worthy of worship except You.",
        benefit: "Preserves vitality, ocular health, auditory clarity, and total bodily wellbeing (Sunan Abi Dawud 5090).",
        targetCount: 3
      },
      {
        id: "hs5",
        arabic: "بِسْمِ اللَّهِ أَرْقِيكَ، مِنْ كُلِّ شَيْءٍ يُؤْذِيكَ، مِنْ شَرِّ كُلِّ نَفْسٍ أَوْ عَيْنِ حَاسِدٍ، اللَّهُ يَشْفِيكَ، بِسْمِ اللَّهِ أَرْقِيكَ",
        transliteration: "Bismillahi arqeek, min kulli shay'in yu'dheek, min sharri kulli nafsin aw 'ayni hasid, Allahu yashfeek, Bismillahi arqeek.",
        english: "In the name of Allah I perform Ruqyah for you, from everything that may harm you, from the evil of every soul or envious eye. May Allah heal you; in the name of Allah I perform Ruqyah for you.",
        benefit: "The Ruqyah recited by the Archangel Jibril (AS) upon the Prophet Muhammad ﷺ (Sahih Muslim 2186).",
        targetCount: 3
      }
    ]
  },
  {
    id: "night_tahajjud_laylatulqadr",
    category: "Tahajjud, Night Prayer & Laylat al-Qadr (أدعية قيام الليل والتهجد وليلة القدر)",
    iconName: "Moon",
    items: [
      {
        id: "nt1",
        arabic: "اللَّهُمَّ إِنَّكَ عَفُوٌّ تُحِبُّ الْعَفْوَ فَاعْفُ عَنِّي",
        transliteration: "Allahumma innaka 'Afuwwun tuhibbul-'afwa fa'fu 'annee.",
        english: "O Allah! Verily You are Oft-Pardoning, and You love to pardon, so pardon me.",
        benefit: "Taught by the Prophet ﷺ to Aisha (RA) as the supreme supplication for Laylat al-Qadr (Jami` at-Tirmidhi 3513).",
        targetCount: 100
      },
      {
        id: "nt2",
        arabic: "اللَّهُمَّ لَكَ الْحَمْدُ أَنْتَ نُورُ السَّمَوَاتِ وَالأَرْضِ وَمَنْ فِيهِنَّ، وَلَكَ الْحَمْدُ أَنْتَ قَيِّمُ السَّمَوَاتِ وَالأَرْضِ وَمَنْ فِيهِنَّ، وَلَكَ الْحَمْدُ أَنْتَ رَبُّ السَّمَوَاتِ وَالأَرْضِ وَمَنْ فِيهِنَّ، أَنْتَ الْحَقُّ وَوَعْدُكَ الْحَقُّ",
        transliteration: "Allahumma lakal-hamdu Anta noorus-samawati wal-ardi wa man feehinn, wa lakal-hamdu Anta qayyimus-samawati wal-ardi wa man feehinn, wa lakal-hamdu Anta Rabbus-samawati wal-ardi wa man feehinn, Antal-Haqqu wa wa'dukal-haqq.",
        english: "O Allah, to You belongs all praise. You are the Light of the heavens and the earth and all that is within them. To You belongs all praise; You are the Sustainer of the heavens and the earth and all that is within them. You are the Ultimate Truth and Your promise is Truth.",
        benefit: "The Prophetic opening du'a at the beginning of Tahajjud in the depths of the night (Sahih Bukhari 1120).",
        targetCount: 1
      },
      {
        id: "nt3",
        arabic: "اللَّهُمَّ اهْدِنِي فِيمَنْ هَدَيْتَ، وَعَافِنِي فِيمَنْ عَافَيْتَ، وَتَوَلَّنِي فِيمَنْ تَوَلَّيْتَ، وَبَارِكْ لِي فِيمَا أَعْطَيْتَ، وَقِنِي شَرَّ مَا قَضَيْتَ، فَإِنَّكَ تَقْضِي وَلَا يُقْضَى عَلَيْكَ، وَإِنَّهُ لَا يَذِلُّ مَنْ وَالَيْتَ، وَلَا يَعِزُّ مَنْ عَادَيْتَ، تَبَارَكْتَ رَبَّنَا وَتَعَالَيْتَ",
        transliteration: "Allahumma-hdinee feeman hadayt, wa 'afinee feeman 'afayt, wa tawallanee feeman tawallayt, wa barik lee feema a'tayt, wa qinee sharra ma qadayt, fa-innaka taqdee wa la yuqda 'alayk, wa innahu la yadhillu man walayt, wa la ya'izzu man 'adayt, tabarakta Rabbana wa ta'alayt.",
        english: "O Allah, guide me among those whom You have guided, pardon me among those whom You have pardoned, turn to me in friendship among those on whom You have turned in friendship, and bless me in what You have bestowed, and save me from the evil of what You have decreed. For verily You decree and none can decree against You.",
        benefit: "Du'a Qunoot al-Witr taught by the Prophet ﷺ to his grandson Al-Hasan (Sunan Abi Dawud 1425).",
        targetCount: 1
      }
    ]
  },
  {
    id: "knowledge_clarity_wisdom",
    category: "Knowledge, Memorization, Exam Success & Focus (أدعية طلب العلم والحفظ والتوفيق في الامتحانات)",
    iconName: "GraduationCap",
    items: [
      {
        id: "kw1",
        arabic: "اللَّهُمَّ إِنِّي أَسْأَلُكَ عِلْمًا نَافِعًا، وَرِزْقًا طَيِّبًا، وَعَمَلًا مُتَقَبَّلًا",
        transliteration: "Allahumma innee as'aluka 'ilman nafi'an, wa rizqan tayyiban, wa 'amalan mutaqabbala.",
        english: "O Allah! I ask You for beneficial knowledge, a pure wholesome livelihood, and deeds that are accepted.",
        benefit: "Recited daily after the Fajr prayer (Sunan Ibn Majah 925). Sets the golden foundation for daily learning and work.",
        targetCount: 3
      },
      {
        id: "kw2",
        arabic: "اللَّهُمَّ لَا سَهْلَ إِلَّا مَا جَعَلْتَهُ سَهْلًا، وَأَنْتَ تَجْعَلُ الْحَزْنَ إِذَا شِئْتَ سَهْلًا",
        transliteration: "Allahumma la sahla illa ma ja'altahu sahla, wa Anta taj'alul-hazna idha shi'ta sahla.",
        english: "O Allah, there is no ease except what You make easy, and You make hardship easy if You will.",
        benefit: "The premier supplication when facing difficult exams, complex work tasks, or challenging interviews (Sahih Ibn Hibban 327).",
        targetCount: 3
      },
      {
        id: "kw3",
        arabic: "اللَّهُمَّ فَقِّهْنِي فِي الدِّينِ وَعَلِّمْنِي التَّأْوِيلَ",
        transliteration: "Allahumma faqqihnee fid-deeni wa 'allimnit-ta'weel.",
        english: "O Allah! Grant me deep understanding of the religion and teach me the interpretation of the Quran.",
        benefit: "The famous Prophetic du'a upon Abdullah ibn Abbas (RA) that made him the greatest Quranic scholar.",
        targetCount: 3
      },
      {
        id: "kw4",
        arabic: "يَا مُعَلِّمَ إِبْرَاهِيمَ عَلِّمْنِي، وَيَا مُفَهِّمَ سُلَيْمَانَ فَهِّمْنِي",
        transliteration: "Ya Mu'allima Ibraheema 'allimnee, wa ya Mufahhima Sulaymana fahhimnee.",
        english: "O Teacher of Ibrahim teach me, and O Granter of understanding to Sulaiman grant me comprehension.",
        benefit: "Supplication used by Imam Ibn Taymiyyah and great scholars when encountering difficult concepts.",
        targetCount: 3
      }
    ]
  },
  {
    id: "praise_gratitude",
    category: "Praise, Tahmeed & Supreme Dhikr (أدعية الحمد والثناء والأذكار المضاعفة)",
    iconName: "Sparkles",
    items: [
      {
        id: "pg1",
        arabic: "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ ، سُبْحَانَ اللَّهِ الْعَظِيمِ",
        transliteration: "Subhanallahi wa bihamdihi, Subhanallahil-'Azeem.",
        english: "Glory be to Allah and His is the praise, Glory be to Allah the Almighty.",
        benefit: "Two words that are light on the tongue, heavy in the Balance, and beloved to the Most Merciful (Sahih Bukhari 6406).",
        targetCount: 100
      },
      {
        id: "pg2",
        arabic: "لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ",
        transliteration: "La hawla wa la quwwata illa billah.",
        english: "There is no power and no strength except with Allah.",
        benefit: "A treasure from the treasures of Paradise (Kanz min kunoozil-Jannah - Sahih Bukhari 4205).",
        targetCount: 100
      },
      {
        id: "pg3",
        arabic: "سُبْحَانَ اللَّهِ ، وَالْحَمْدُ لِلَّهِ ، وَلَا إِلَهَ إِلَّا اللَّهُ ، وَاللَّهُ أَكْبَرُ",
        transliteration: "Subhanallah, wal-hamdulillah, wa la ilaha illallah, wallahu Akbar.",
        english: "Glory be to Allah, Praise be to Allah, There is no deity except Allah, and Allah is the Greatest.",
        benefit: "More beloved to the Prophet ﷺ than everything over which the sun rises (Sahih Muslim 2695).",
        targetCount: 100
      },
      {
        id: "pg4",
        arabic: "اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ كَمَا صَلَّيْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ إِنَّكَ حَمِيدٌ مَجِيدٌ",
        transliteration: "Allahumma salli 'ala Muhammadin wa 'ala aali Muhammadin kama sallayta 'ala Ibraheema wa 'ala aali Ibraheema innaka Hameedun Majeed.",
        english: "Salawat Ibrahimiyyah: Sending blessings upon the Prophet Muhammad ﷺ and his noble family.",
        benefit: "Whoever sends one blessing upon the Prophet ﷺ, Allah blesses him tenfold and erases ten sins (Sahih Muslim).",
        targetCount: 100
      },
      {
        id: "pg5",
        arabic: "الْحَمْدُ لِلَّهِ حَمْدًا كَثِيرًا طَيِّبًا مُبَارَكًا فِيهِ",
        transliteration: "Alhamdu lillahi hamdan katheeran tayyiban mubarakan feeh.",
        english: "Praise be to Allah, an abundant, wholesome, and blessed praise.",
        benefit: "The Prophet ﷺ saw over thirty angels racing to write down this praise first (Sahih Bukhari 799).",
        targetCount: 1
      },
      {
        id: "pg6",
        arabic: "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ عَدَدَ خَلْقِهِ وَرِضَا نَفْسِهِ وَزِنَةَ عَرْشِهِ وَمِدَادَ كَلِمَاتِهِ",
        transliteration: "Subhanallahi wa bihamdihi: 'adada khalqihi, wa rida nafsihi, wa zinata 'arshihi, wa midada kalimatih.",
        english: "Glory be to Allah and praise is due to Him: according to the number of His creation, according to the pleasure of His Self, according to the weight of His Throne, and according to the ink of His words (Sahih Muslim 2726).",
        benefit: "Outweighs hours of continuous standard dhikr in divine weight.",
        targetCount: 3
      },
      {
        id: "pg7",
        arabic: "لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ، وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ",
        transliteration: "La ilaha illallahu wahdahu la shareeka lah, lahul-mulku wa lahul-hamdu wa huwa 'ala kulli shay'in qadeer.",
        english: "None has the right to be worshipped but Allah alone, Who has no partner. His is the dominion and His is the praise, and He is Able to do all things.",
        benefit: "Whoever recites this 100 times in a day gets the reward of freeing 10 slaves, 100 good deeds are recorded, 100 sins erased, and is protected from Satan all day (Sahih Bukhari 3293).",
        targetCount: 100
      }
    ]
  },
  {
    id: "anxiety_relief_duas",
    category: "Duas for Relief from Grief, Anxiety & Debt (أدعية تفريج الكرب وقضاء الدين)",
    iconName: "Heart",
    items: [
      {
        id: "ar1",
        arabic: "اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْهَمِّ وَالْحَزَنِ، وَالْعَجْزِ وَالْكَسَلِ، وَالْبُخْلِ وَالْجُبْنِ، وَضَلَعِ الدَّيْنِ، وَغَلَبَةِ الرِّجَالِ",
        transliteration: "Allahumma innee a'oodhu bika minal-hammi wal-hazani, wal-'ajzi wal-kasali, wal-bukhli wal-jubni, wa dala'id-dayni, wa ghalabatir-rijal.",
        english: "O Allah, I seek refuge in You from grief and sorrow, from helplessness and laziness, from miserliness and cowardice, from being heavily in debt and from being overpowered by men.",
        benefit: "Prophetic antidote for clinical anxiety, emotional burnout, financial hardship, and helplessness (Sahih Bukhari 6369).",
        targetCount: 3
      },
      {
        id: "ar2",
        arabic: "يَا حَيُّ يَا قَيُّومُ بِرَحْمَتِكَ أَسْتَغِيثُ ، أَصْلِحْ لِي شَأْنِي كُلَّهُ ، وَلَا تَكِلْنِي إِلَى نَفْسِي طَرْفَةَ عَيْنٍ",
        transliteration: "Ya Hayyu Ya Qayyoom, bi-rahmatika astagheeth, aslih lee sha'nee kullahu wa la takilnee ila nafsee tarfata 'ayn.",
        english: "O Ever-Living, O Self-Subsisting Sustainer of all! By Your mercy I seek relief. Rectify all my affairs, and do not leave me to myself even for the blink of an eye.",
        benefit: "Supreme call to divine grace during overwhelming life transitions and tough decisions (Sunan an-Nasa'i 10405).",
        targetCount: 3
      },
      {
        id: "ar3",
        arabic: "اللَّهُمَّ رَحْمَتَكَ أَرْجُو فَلَا تَكِلْنِي إِلَى نَفْسِي طَرْفَةَ عَيْنٍ ، وَأَصْلِحْ لِي شَأْنِي كُلَّهُ ، لَا إِلَهَ إِلَّا أَنْتَ",
        transliteration: "Allahumma rahmataka arjoo fala takilnee ila nafsee tarfata 'ayn, wa aslih lee sha'nee kullahu, la ilaha illa Ant.",
        english: "O Allah, it is Your mercy that I hope for, so do not leave me to myself even for the blink of an eye, and set right all my affairs; there is no deity worthy of worship except You.",
        benefit: "Supplication for the distressed (Dua al-Karbo wal-Ham - Sunan Abi Dawud 5090).",
        targetCount: 3
      },
      {
        id: "ar4",
        arabic: "اللَّهُمَّ اكْفِنِي بِحَلَالِكَ عَنْ حَرَامِكَ، وَأَغْنِنِي بِفَضْلِكَ عَمَّنْ سِوَاكَ",
        transliteration: "Allahummak-finee bi-halalika 'an haramik, wa aghninee bi-fadlika 'amman siwak.",
        english: "O Allah, suffice me with what is lawful against what is forbidden, and enrich me by Your grace above all others besides You.",
        benefit: "Prophetic dua for clearing impossible debts and receiving unexpected halal barakah (Jami` at-Tirmidhi 3563).",
        targetCount: 3
      },
      {
        id: "ar5",
        arabic: "اللَّهُمَّ لَا سَهْلَ إِلَّا مَا جَعَلْتَهُ سَهْلًا، وَأَنْتَ تَجْعَلُ الْحَزْنَ إِذَا شِئْتَ سَهْلًا",
        transliteration: "Allahumma la sahla illa ma ja'altahu sahla, wa Anta taj'alul-hazna idha shi'ta sahla.",
        english: "O Allah, nothing is easy except what You make easy, and You can make sorrow and hardship easy if You will.",
        benefit: "Recited before challenging exams, tough interviews, complex tasks, and difficult conversations (Sahih Ibn Hibban 974).",
        targetCount: 3
      },
      {
        id: "ar6",
        arabic: "اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنْ زَوَالِ نِعْمَتِكَ، وَتَحَوُّلِ عَافِيَتِكَ، وَفُجَاءَةِ نِقْمَتِكَ، وَجَمِيعِ سَخَطِكَ",
        transliteration: "Allahumma innee a'oodhu bika min zawali ni'matik, wa tahawwuli 'afiyatik, wa fuja'ati niqmatik, wa jamee'i sakhatik.",
        english: "O Allah, I seek refuge in You from the decline of Your blessings, the departure of Your protection and wellness, the sudden onset of Your punishment, and all of Your displeasure.",
        benefit: "Shields ongoing blessings, physical health, and family prosperity from sudden calamities (Sahih Muslim 2739).",
        targetCount: 3
      }
    ]
  },
  {
    id: "prophetic_invocations_daily",
    category: "Prophetic Invocations for Daily Life (الأدعية اليومية والحياة)",
    iconName: "Compass",
    items: [
      {
        id: "p_daily1",
        arabic: "بِسْمِ اللَّهِ تَوَكَّلْتُ عَلَى اللَّهِ ، لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ",
        transliteration: "Bismillahi tawakkaltu 'alallahi, la hawla wa la quwwata illa billah.",
        english: "In the Name of Allah, I place my trust in Allah; there is no might nor power except with Allah.",
        benefit: "Upon leaving the home. Angels say: 'You are guided, defended, and protected,' and Shaytan moves away from you (Abu Dawud 5095).",
        targetCount: 1
      },
      {
        id: "p_daily2",
        arabic: "سُبْحَانَ الَّذِي سَخَّرَ لَنَا هَٰذَا وَمَا كُنَّا لَهُ مُقْرِنِينَ وَإِنَّا إِلَىٰ رَبِّنَا لَمُنقَلِبُونَ",
        transliteration: "Subhanal-ladhee sakh-khara lana hadha wa ma kunna lahu muqrineen, wa inna ila Rabbina lamunqaliboon.",
        english: "Glory be to Him Who has subjected this to us, and we could never have achieved it on our own, and verily to our Lord we shall return.",
        benefit: "Recited when boarding transportation or travelling (Surah Az-Zukhruf 43:13-14 & Sahih Muslim 1342).",
        targetCount: 1
      },
      {
        id: "p_daily3",
        arabic: "الْحَمْدُ لِلَّهِ الَّذِي أَطْعَمَنَا وَسَقَانَا وَجَعَلَنَا مُسْلِمِينَ",
        transliteration: "Al-hamdu lillahil-ladhee at'amana wa saqana wa ja'alana muslimeen.",
        english: "All praise is due to Allah Who fed us and gave us drink and made us Muslims.",
        benefit: "Gratitude after completing a meal with recognition of sustenance (Abu Dawud 3850).",
        targetCount: 1
      },
      {
        id: "p_daily4",
        arabic: "اللَّهُمَّ صَيِّبًا نَافِعًا",
        transliteration: "Allahumma sayyiban nafi'an.",
        english: "O Allah, make it a beneficial and fruitful rain.",
        benefit: "Du'a when rain begins to fall (Sahih Bukhari 1032), a guaranteed time of accepted prayers.",
        targetCount: 3
      },
      {
        id: "p_daily5",
        arabic: "اللَّهُمَّ إِنِّي أَسْأَلُكَ خَيْرَهَا وَخَيْرَ مَا فِيهَا وَخَيْرَ مَا أُرْسِلَتْ بِهِ، وَأَعُوذُ بِكَ مِنْ شَرِّهَا وَشَرِّ مَا فِيهَا وَشَرِّ مَا أُرْسِلَتْ بِهِ",
        transliteration: "Allahumma innee as'aluka khayraha wa khayra ma feeha wa khayra ma ursilat bih, wa a'oodhu bika min sharriha wa sharri ma feeha wa sharri ma ursilat bih.",
        english: "O Allah, I ask You for its good, the good of what is in it, and the good with which it was sent; and I seek refuge in You from its evil, the evil of what is in it, and the evil with which it was sent.",
        benefit: "Supplication during fierce winds and heavy storms (Sahih Muslim 899).",
        targetCount: 1
      },
      {
        id: "p_daily6",
        arabic: "اللَّهُمَّ أَهْلِلْهُ عَلَيْنَا بِالْيُمْنِ وَالإِيمَانِ وَالسَّلامَةِ وَالإِسْلامِ، رَبِّي وَرَبُّكَ اللَّهُ",
        transliteration: "Allahumma ahlilhu 'alayna bil-yumni wal-eemani was-salamati wal-Islam, Rabbee wa Rabbukallah.",
        english: "O Allah, bring this crescent moon upon us with blessing, faith, security, and Islam. My Lord and your Lord is Allah.",
        benefit: "Supplication when sighting the new crescent moon of any Hijri month (Jami` at-Tirmidhi 3451).",
        targetCount: 1
      }
    ]
  },
  {
    id: "duas_of_prophets",
    category: "Sacred Duas of the Prophets in the Quran (أدعية الأنبياء)",
    iconName: "Flame",
    items: [
      {
        id: "prophet_yunus",
        arabic: "لَّا إِلَٰهَ إِلَّا أَنتَ سُبْحَانَكَ إِنِّي كُنتُ مِنَ الظَّالِمِينَ",
        transliteration: "La ilaha illa Anta subhanaka innee kuntu minadh-dhalimeen.",
        english: "There is no deity except You; exalted are You. Indeed, I have been of the wrongdoers (Al-Anbiya 21:87).",
        benefit: "The Dua of Dhun-Nun (Prophet Yunus AS). No Muslim supplication with this in distress except that Allah relieves him (Jami` at-Tirmidhi 3505).",
        targetCount: 7
      },
      {
        id: "prophet_musa",
        arabic: "رَبِّ إِنِّي لِمَا أَنزَلْتَ إِلَيَّ مِنْ خَيْرٍ فَقِيرٌ",
        transliteration: "Rabbi innee lima anzalta ilayya min khayrin faqeer.",
        english: "My Lord, indeed I am, for whatever good You would send down to me, in desperate need (Al-Qasas 28:24).",
        benefit: "Dua of Prophet Musa (AS) at Madyan when stranded without shelter, work, or spouse; Allah gifted him all three immediately.",
        targetCount: 7
      },
      {
        id: "prophet_ayyub",
        arabic: "أَنِّي مَسَّنِيَ الضُّرُّ وَأَنتَ أَرْحَمُ الرَّاحِمِينَ",
        transliteration: "Annee massaniyad-durru wa Anta Arhamur-Rahimeen.",
        english: "Adversity has touched me, and You are the Most Merciful of the merciful (Al-Anbiya 21:83).",
        benefit: "Dua of Prophet Ayyub (Job AS) for miraculous bodily healing, recovery from chronic affliction, and relief from long trials.",
        targetCount: 7
      },
      {
        id: "prophet_zakariyya",
        arabic: "رَبِّ لَا تَذَرْنِي فَرْدًا وَأَنتَ خَيْرُ الْوَارِثِينَ",
        transliteration: "Rabbi la tadharnee fardan wa Anta Khayrul-Waritheen.",
        english: "My Lord, do not leave me alone and childless, though You are the best of inheritors (Al-Anbiya 21:89).",
        benefit: "Dua of Prophet Zakariyya (AS) seeking righteous children and preservation of legacy.",
        targetCount: 3
      },
      {
        id: "prophet_adam",
        arabic: "رَبَّنَا ظَلَمْنَا أَنفُسَنَا وَإِن لَّمْ تَغْفِرْ لَنَا وَتَرْحَمْنَا لَنَكُونَنَّ مِنَ الْخَاسِرِينَ",
        transliteration: "Rabbana dhalamna anfusana wa il-lam taghfir lana wa tarhamna lanakoonanna minal-khasireen.",
        english: "Our Lord, we have wronged ourselves, and if You do not forgive us and have mercy upon us, we will surely be among the losers (Al-A'raf 7:23).",
        benefit: "The primary repentance dua of Adam and Hawwa (peace be upon them) taught directly by Allah.",
        targetCount: 3
      }
    ]
  },
  {
    id: "duas_illness_shifa",
    category: "Healing, Health & Shifa Ruqyah (الرقية الشرعية والشفاء)",
    iconName: "Heart",
    items: [
      {
        id: "shifa1",
        arabic: "اللَّهُمَّ رَبَّ النَّاسِ أَذْهِبِ الْبَاسَ ، اشْفِ أَنْتَ الشَّافِي ، لا شِفَاءَ إِلا شِفَاؤُكَ ، شِفَاءً لا يُغَادِرُ سَقَمًا",
        transliteration: "Allahumma Rabban-nas, adh-hibil-ba's, ishfi Antash-Shafee, la shifa'a illa shifa'uk, shifa'an la yughadiru saqama.",
        english: "O Allah, Lord of mankind, remove the affliction. Grant healing, for You are the Ultimate Healer. There is no cure except Your cure, a cure that leaves behind no illness.",
        benefit: "Prophetic ruqyah recited when visiting the sick or placing the right hand over pain (Sahih Bukhari 5743).",
        targetCount: 3
      },
      {
        id: "shifa2",
        arabic: "بِسْمِ اللَّهِ (3 مرات) ، أَعُوذُ بِاللَّهِ وَقُدْرَتِهِ مِنْ شَرِّ مَا أَجِدُ وَأُحَاذِرُ (7 مرات)",
        transliteration: "Bismillah (3x), A'oodhu billahi wa qudratihi min sharri ma ajidu wa uhadhir (7x).",
        english: "In the Name of Allah (3x). I seek refuge in Allah and His omnipotence from the evil of what I find and dread (7x).",
        benefit: "Prophet's prescription to Uthman bin Abi Al-As for physical aches and chronic bodily pain (Sahih Muslim 2202).",
        targetCount: 7
      },
      {
        id: "shifa3",
        arabic: "أَسْأَلُ اللَّهَ الْعَظِيمَ رَبَّ الْعَرْشِ الْعَظِيمِ أَنْ يَشْفِيَكَ",
        transliteration: "As'alullahal-'Adheema Rabbal-'Arshil-'Adheemi an yashfiyak.",
        english: "I ask Allah the Tremendous, Lord of the Magnificent Throne, to cure you.",
        benefit: "Whoever recites this 7 times for a sick person whose term has not come, Allah will cure him (Abu Dawud 3106).",
        targetCount: 7
      },
      {
        id: "shifa4",
        arabic: "اللَّهُمَّ عَافِنِي فِي بَدَنِي ، اللَّهُمَّ عَافِنِي فِي سَمْعِي ، اللَّهُمَّ عَافِنِي فِي بَصَرِي ، لا إِلَهَ إِلاَّ أَنْتَ",
        transliteration: "Allahumma 'afinee fee badanee, Allahumma 'afinee fee sam'ee, Allahumma 'afinee fee basaree, la ilaha illa Ant.",
        english: "O Allah, grant wellness to my body. O Allah, grant wellness to my hearing. O Allah, grant wellness to my sight. There is no deity worthy of worship except You.",
        benefit: "Daily preservation of eyesight, hearing, and bodily vitality against decay (Sunan Abi Dawud 5090).",
        targetCount: 3
      }
    ]
  },
  {
    id: "master_istighfar_forgiveness",
    category: "Master Istighfar & Divine Mercy (سيد الاستغفار والمغفرة)",
    iconName: "Shield",
    items: [
      {
        id: "sayyidul_istighfar",
        arabic: "اللَّهُمَّ أَنْتَ رَبِّي لا إِلَهَ إِلاَّ أَنْتَ ، خَلَقْتَنِي وَأَنَا عَبْدُكَ ، وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ ، وَأَبُوءُ بِذَنْبِي فَاغْفِرْ لِي فَإِنَّهُ لا يَغْفِرُ الذُّنُوبَ إِلاَّ أَنْتَ",
        transliteration: "Allahumma Anta Rabbee la ilaha illa Ant, khalaqtanee wa ana 'abduk, wa ana 'ala 'ahdika wa wa'dika mastata't, a'oodhu bika min sharri ma sana't, aboo'u laka bi-ni'matika 'alayya, wa aboo'u bi-dhambee faghfir lee fa-innahu la yaghfirudh-dhunooba illa Ant.",
        english: "O Allah, You are my Lord; there is no deity except You. You created me and I am Your servant, and I uphold Your covenant and promise as much as I am able. I seek refuge in You from the evil of what I have done. I acknowledge before You Your favor upon me, and I acknowledge my sin, so forgive me, for none forgives sins except You.",
        benefit: "Sayyidul Istighfar (The Supreme Master of Repentance). Whoever recites it by day or night with conviction and passes away enters Jannah (Sahih Bukhari 6306).",
        targetCount: 1
      },
      {
        id: "istighfar_prophetic",
        arabic: "أَسْتَغْفِرُ اللَّهَ الَّذِي لا إِلَهَ إِلاَّ هُوَ الْحَيَّ الْقَيُّومَ وَأَتُوبُ إِلَيْهِ",
        transliteration: "Astaghfirullahal-ladhee la ilaha illa Huwal-Hayyul-Qayyoomu wa atoobu ilayh.",
        english: "I seek forgiveness from Allah, beside Whom there is no deity, the Ever-Living, the Self-Subsisting Sustainer, and I turn to Him in repentance.",
        benefit: "Whoever recites this, his sins will be forgiven even if he had fled from the battlefield (Sunan Abi Dawud 1517).",
        targetCount: 3
      },
      {
        id: "subhanallah_bihamdihi_100",
        arabic: "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ",
        transliteration: "Subhanallahi wa bihamdih.",
        english: "Glory be to Allah and all praise is His.",
        benefit: "Whoever says this 100 times in a day, his sins will be wiped away even if they were like the foam of the ocean (Sahih Bukhari 6405).",
        targetCount: 100
      }
    ]
  }
];
