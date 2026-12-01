import { ISLAMIC_BABY_NAMES } from '../data/islamicBabyNamesData';
import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Book, 
  Map, 
  Compass, 
  Info, 
  Heart, 
  Baby, 
  ChevronRight, 
  Star, 
  Sparkles,
  MapPin,
  Clock,
  ArrowLeft
} from 'lucide-react';
import HajjMap from './HajjMap';
import HajjUmrahHub from './HajjUmrahHub';
import kaabaPilgrimageBg from '../assets/images/resource_kaaba_pilgrimage_1795771955872.jpg';

const BABY_NAMES = {
  boys: ISLAMIC_BABY_NAMES.filter(n => n.gender === "boy"),
  girls: ISLAMIC_BABY_NAMES.filter(n => n.gender === "girl")
};

const HAJJ_STEPS = [
  { 
    title: "Entering Ihram", 
    day: "Day 1",
    date: "8th Dhul Hijjah",
    desc: "The spiritual commencement. Bathe, wear the Ihram garments, and make your intention (Niyyah).", 
    rituals: ["Ghusl & Ihram", "Niyyah for Hajj", "Start Talbiyah"],
    supplication: "Labbayka Allahumma Labbayk. Labbayka la sharika laka labbayk. Inna al-hamda wa-n-ni'mata laka wa-l-mulk, la sharika lak.",
    meaning: "I am at Your service, O Allah, I am at Your service. You have no partner, I am at your service. Surely all praise and grace are Yours, and the Sovereignty. You have no partner."
  },
  { 
    title: "Destination Mina", 
    day: "Day 1",
    date: "8th Dhul Hijjah",
    desc: "Gathering in the tent city of Mina. Spend the day in prayer and meditation.", 
    rituals: ["Pray Dhuhr, Asr, Maghrib, Isha", "Stay overnight in Mina", "Mental preparation"],
    supplication: "Focus on constant Talbiyah and Dhikr throughout the stay.",
    meaning: "Seeking closeness to Allah through quiet reflection in the sacred valley."
  },
  { 
    title: "Day of Arafah", 
    day: "Day 2",
    date: "9th Dhul Hijjah",
    desc: "The pinnacle of Hajj. Pilgrims gather at the plain of Arafat for the Standing (Wuquf).", 
    rituals: ["Wuquf (Standing)", "Supplications until sunset", "Seeking forgiveness"],
    supplication: "La ilaha illa-Allah wahdahu la sharika lah, lahu al-mulku wa lahu al-hamd, wa huwa 'ala kulli shay'in qadir.",
    meaning: "There is no god but Allah alone, Who has no partner. To Him belongs the Kingdom and to Him belongs all praise, and He has power over all things."
  },
  { 
    title: "Muzdalifah Night", 
    day: "Day 2 Night",
    date: "9th-10th Dhul Hijjah",
    desc: "Stay under the stars. Collect pebbles for the stoning ritual.", 
    rituals: ["Combined Maghrib & Isha", "Night stay", "Pebble collection (7-49+)"],
    supplication: "SubhanAllah, Alhamdulillah, La ilaha illa Allah, Allahu Akbar.",
    meaning: "Praising Allah and acknowledging His Greatness in the quiet of the night."
  },
  { 
    title: "Nahr (Stoning & Sacrifice)", 
    day: "Day 3 (Eid)",
    date: "10th Dhul Hijjah",
    desc: "The day of action. Stoning Jamrat al-Aqaba, Sacrifice, and Shaving hair.", 
    rituals: ["Stoning Jamrat al-Aqaba", "Qurbani (Sacrifice)", "Halaq (Shaving) or Taqsir (Trimming)", "Tawaf al-Ifadah"],
    supplication: "Allahu Akbar - with every pebble thrown.",
    meaning: "Symbolic rejection of temptation and sacrifice in the way of Allah."
  },
  { 
    title: "Days of Tashreeq", 
    day: "Days 4-6",
    date: "11th-13th Dhul Hijjah",
    desc: "Final days in Mina. Stone the three Jamarat pillars each day.", 
    rituals: ["Stoning 3 Jamarat", "Tadhakur (Remembrance)", "Farewell Tawaf (Wada)"],
    supplication: "Allahumma ij'alhu Hajjan mabruran wa dhanban maghfuran.",
    meaning: "O Allah, make it an accepted Hajj and make my sins forgiven."
  }
];

interface IslamicGuidesProps {
  initialTab?: 'hajj' | 'names';
  searchQuery?: string;
  isPremium: boolean;
  onShowPremium: () => void;
  addHasanat: (amount: number) => void;
  incrementDua: () => void;
}

export default function IslamicGuides({ 
  initialTab = 'hajj', 
  searchQuery = '',
  isPremium,
  onShowPremium,
  addHasanat,
  incrementDua
}: IslamicGuidesProps) {
  const [activeTab, setActiveTab] = useState<'hajj' | 'names'>(initialTab);
  const [nameGender, setNameGender] = useState<'boys' | 'girls'>('boys');
  const [expandedStep, setExpandedStep] = useState<number | null>(null);
  const [hajjView, setHajjView] = useState<'hub' | 'guide' | 'map'>('hub');

  const filteredHajjSteps = HAJJ_STEPS.filter(step => 
    step.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    step.desc.toLowerCase().includes(searchQuery.toLowerCase()) ||
    step.rituals.some(r => r.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const filteredBabyNames = (nameGender === 'boys' ? BABY_NAMES.boys : BABY_NAMES.girls).filter(n =>
    n.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    n.meaning.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-10">
      <div className="flex gap-8 border-b border-white/10 w-full sm:w-fit mx-auto justify-center">
        <button 
          onClick={() => setActiveTab('hajj')}
          className={`pb-3 text-xs sm:text-sm font-black uppercase tracking-wider transition-all border-b-2 cursor-pointer ${activeTab === 'hajj' ? 'border-brand-primary text-brand-primary' : 'border-transparent text-slate-400 hover:text-white'}`}
        >
          Hajj Guide
        </button>
        <button 
          onClick={() => setActiveTab('names')}
          className={`pb-3 text-xs sm:text-sm font-black uppercase tracking-wider transition-all border-b-2 cursor-pointer ${activeTab === 'names' ? 'border-brand-primary text-brand-primary' : 'border-transparent text-slate-400 hover:text-white'}`}
        >
          Names
        </button>
      </div>

      <AnimatePresence mode="wait">
        {activeTab === 'hajj' ? (
          <motion.div 
            key="hajj"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="w-full"
          >
            {hajjView === 'hub' && (
              <HajjUmrahHub 
                onNavigate={(view) => {
                  if (view === 'hajj') setHajjView('guide');
                  else if (view === 'maps') setHajjView('map');
                  else setHajjView('guide');
                }} 
                addHasanat={addHasanat}
                incrementDua={incrementDua}
              />
            )}

            {hajjView === 'map' && (
              <div className="max-w-4xl mx-auto space-y-6">
                <button onClick={() => setHajjView('hub')} className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors mb-4 ml-4 md:ml-0 cursor-pointer">
                  <ArrowLeft size={16} /> Back to Hub
                </button>
                <HajjMap isPremium={isPremium} onShowPremium={onShowPremium} />
              </div>
            )}

            {hajjView === 'guide' && (
              <div className="max-w-4xl mx-auto space-y-8">
                <button onClick={() => setHajjView('hub')} className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors mb-2 ml-4 md:ml-0 cursor-pointer">
                  <ArrowLeft size={16} /> Back to Hub
                </button>
                <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-sidebar/90 via-[#081b28]/85 to-brand-depth/95 border border-white/10 p-6 sm:p-8 text-center space-y-3 shadow-2xl">
                  <img
                    src={kaabaPilgrimageBg}
                    alt=""
                    aria-hidden="true"
                    className="absolute inset-0 w-full h-full object-cover opacity-20 pointer-events-none select-none"
                  />
                  <div className="relative z-10 space-y-2">
                    <h3 className="text-2xl md:text-4xl font-black text-white tracking-tight">The Journey of a Lifetime</h3>
                    <p className="text-sm md:text-base text-slate-300 font-medium max-w-xl mx-auto">A step-by-step spiritual guide to performing Umrah and Hajj correctly.</p>
                  </div>
                </div>

                <div className="space-y-4 px-4 md:px-0">
                  {filteredHajjSteps.map((step, idx) => (
                    <div 
                      key={idx} 
                      className="p-5 sm:p-6 rounded-2xl bg-gradient-to-br from-brand-sidebar/80 via-[#081b28]/75 to-brand-depth/90 border border-white/10 hover:border-brand-primary/35 shadow-xl flex flex-col gap-5 cursor-pointer group transition-all"
                      onClick={() => setExpandedStep(expandedStep === idx ? null : idx)}
                    >
                       <div className="flex gap-4 md:gap-6 items-start">
                          <div className="w-11 h-11 md:w-14 md:h-14 bg-brand-primary/10 rounded-xl flex items-center justify-center text-brand-primary font-black text-lg md:text-xl shrink-0 tabular-nums">
                             {idx + 1}
                          </div>
                          <div className="flex-1 min-w-0">
                             <div className="flex items-center justify-between mb-1 md:mb-2 gap-2">
                                <h4 className="text-lg md:text-2xl font-black text-white uppercase tracking-tight">{step.title}</h4>
                                <div className="flex flex-col items-end shrink-0">
                                  <span className="text-[10px] font-black text-brand-primary uppercase tracking-widest">{step.day}</span>
                                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{step.date}</span>
                                </div>
                             </div>
                             <p className="text-slate-300 text-xs md:text-sm leading-relaxed font-medium">{step.desc}</p>
                          </div>
                          <div className={`p-2 transition-transform shrink-0 ${expandedStep === idx ? 'text-brand-primary rotate-90' : 'text-slate-500'}`}>
                             <ChevronRight size={18} />
                          </div>
                       </div>

                       <AnimatePresence>
                          {expandedStep === idx && (
                            <motion.div 
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: 'auto', opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              className="overflow-hidden space-y-5 pt-4 pl-0 md:pl-20 border-t border-white/10"
                            >
                               <div className="space-y-2">
                                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Rituals & Actions</p>
                                  <p className="text-xs md:text-sm text-slate-200 font-semibold">
                                    {step.rituals.join('  •  ')}
                                  </p>
                               </div>

                               <div className="pt-4 border-t border-white/10 space-y-2">
                                  <p className="text-[10px] font-black text-brand-primary uppercase tracking-widest">Key Supplication</p>
                                  <p className="text-sm md:text-lg text-white font-serif leading-relaxed italic">"{step.supplication}"</p>
                                  <p className="text-xs text-slate-400 font-medium leading-relaxed">
                                    {step.meaning}
                                  </p>
                               </div>
                            </motion.div>
                          )}
                       </AnimatePresence>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        ) : (
          <motion.div 
            key="names"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="max-w-5xl mx-auto space-y-10"
          >
            <div className="text-center space-y-2 md:space-y-3 px-4">
               <h3 className="text-2xl md:text-4xl font-black text-white">Beautiful Islamic Names</h3>
               <p className="text-sm md:text-base text-slate-400 font-medium">Choosing a name with a righteous meaning for your newborn.</p>
            </div>

            <div className="flex gap-8 justify-center border-b border-white/10 px-4">
               <button 
                 onClick={() => setNameGender('boys')}
                 className={`flex items-center justify-center gap-2 pb-3 text-xs md:text-sm font-black uppercase tracking-wider border-b-2 transition-all cursor-pointer ${nameGender === 'boys' ? 'border-sky-400 text-sky-300' : 'border-transparent text-slate-400 hover:text-white'}`}
               >
                  <Baby className="w-4 h-4" /> Boys
               </button>
               <button 
                 onClick={() => setNameGender('girls')}
                 className={`flex items-center justify-center gap-2 pb-3 text-xs md:text-sm font-black uppercase tracking-wider border-b-2 transition-all cursor-pointer ${nameGender === 'girls' ? 'border-rose-400 text-rose-300' : 'border-transparent text-slate-400 hover:text-white'}`}
               >
                  <Heart className="w-4 h-4" /> Girls
               </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 px-4 md:px-0">
               {filteredBabyNames.map((n, idx) => (
                 <div key={idx} className="p-5 rounded-2xl bg-gradient-to-br from-brand-sidebar/80 via-[#081b28]/75 to-brand-depth/90 border border-white/10 hover:border-brand-primary/35 shadow-lg group transition-all">
                    <div className="flex items-center justify-between mb-1.5">
                       <h5 className="text-base md:text-lg font-black text-white group-hover:text-brand-primary transition-colors">{n.name}</h5>
                       <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Arabic</span>
                    </div>
                    <p className="text-xs text-slate-300 font-medium">{n.meaning}</p>
                 </div>
               ))}
               <div className="lg:col-span-3 text-center py-8 opacity-50">
                  <p className="text-xs font-bold text-slate-500 uppercase tracking-[0.4em]">200+ More Names being verified</p>
               </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
