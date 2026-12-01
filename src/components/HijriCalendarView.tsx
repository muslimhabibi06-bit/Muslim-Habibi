import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import moment from 'moment-hijri';
import { 
  Calendar as CalendarIcon, 
  ChevronLeft, 
  ChevronRight, 
  Moon, 
  Sun, 
  Sparkles, 
  Clock, 
  Star, 
  Compass, 
  Flame, 
  BookOpen, 
  Info, 
  ArrowRight,
  RefreshCw,
  Bell
} from 'lucide-react';
import { getPrayerTimes, formatTime } from '../services/prayerService.ts';
import sanctuaryClockBg from '../assets/images/sanctuary_clock_bg_1795771954680.jpg';

interface HijriEvent {
  title: string;
  arabicTitle: string;
  hijriDay: number;
  hijriMonth: number; // 1 to 12
  monthName: string;
  description: string;
  virtue: string;
  isMajor?: boolean;
}

const ISLAMIC_EVENTS: HijriEvent[] = [
  {
    title: 'Islamic New Year',
    arabicTitle: 'رأس السنة الهجرية',
    hijriDay: 1,
    hijriMonth: 1,
    monthName: 'Muharram',
    description: 'The first day of the Islamic lunar calendar marking the Hijrah of the Prophet ﷺ from Makkah to Madinah.',
    virtue: 'Sacred month of Muharram; good deeds carry heightened reward.',
    isMajor: true
  },
  {
    title: 'Day of Ashura',
    arabicTitle: 'يوم عاشوراء',
    hijriDay: 10,
    hijriMonth: 1,
    monthName: 'Muharram',
    description: 'Commemorates Allah saving Prophet Musa (AS) and Bani Israel from Pharaoh. Fasting on this day expiates the sins of the previous year.',
    virtue: 'Sunnah to fast on the 9th and 10th (or 10th and 11th) of Muharram.',
    isMajor: true
  },
  {
    title: 'Mawlid an-Nabi',
    arabicTitle: 'المولد النبوي الشريف',
    hijriDay: 12,
    hijriMonth: 3,
    monthName: "Rabi' al-Awwal",
    description: 'The birth of the Messenger of Allah, Prophet Muhammad ﷺ, the Mercy to all worlds.',
    virtue: 'Time to increase in sending blessings (Salawat) upon the Prophet ﷺ and studying the Seerah.'
  },
  {
    title: "Isra and Mi'raj",
    arabicTitle: 'الإسراء والمعراج',
    hijriDay: 27,
    hijriMonth: 7,
    monthName: 'Rajab',
    description: 'The miraculous Night Journey from Makkah to Al-Quds and ascension through the seven heavens where the 5 daily prayers were ordained.',
    virtue: 'Rajab is one of the four sacred months. Deepen prayer devotion.',
    isMajor: true
  },
  {
    title: "Mid-Sha'ban (Nisf Sha'ban)",
    arabicTitle: 'ليلة النصف من شعبان',
    hijriDay: 15,
    hijriMonth: 8,
    monthName: "Sha'ban",
    description: 'Night of forgiveness preceding the holy month of Ramadan.',
    virtue: 'Recommended for voluntary night prayers and preparation for Ramadan.'
  },
  {
    title: '1st of Ramadan (Fasting Begins)',
    arabicTitle: 'أول رمضان المبارك',
    hijriDay: 1,
    hijriMonth: 9,
    monthName: 'Ramadan',
    description: 'The blessed month of obligatory fasting, Quran revelation, and spiritual elevation.',
    virtue: 'Gates of Paradise are opened, gates of Hell are closed, and devils are chained.',
    isMajor: true
  },
  {
    title: 'Laylat al-Qadr (Night of Decree)',
    arabicTitle: 'ليلة القدر',
    hijriDay: 27,
    hijriMonth: 9,
    monthName: 'Ramadan',
    description: 'Better than a thousand months (83+ years of continuous worship). Sought in the odd nights of the last ten days.',
    virtue: 'Worship on this night equals more than 1,000 months of good deeds.',
    isMajor: true
  },
  {
    title: 'Eid al-Fitr',
    arabicTitle: 'عيد الفطر المبارك',
    hijriDay: 1,
    hijriMonth: 10,
    monthName: 'Shawwal',
    description: 'Celebration of completing the blessed month of Ramadan fasting. Day of charity (Zakat al-Fitr), joy, and community prayer.',
    virtue: 'Followed by the Sunnah of fasting 6 days of Shawwal.',
    isMajor: true
  },
  {
    title: 'Day of Arafah',
    arabicTitle: 'يوم عرفة',
    hijriDay: 9,
    hijriMonth: 12,
    monthName: 'Dhul-Hijjah',
    description: 'The pinnacle of Hajj pilgrimage. Fasting on this day expiates sins of the past year and coming year for non-pilgrims.',
    virtue: 'Best day of the entire year for Dua and supplication.',
    isMajor: true
  },
  {
    title: 'Eid al-Adha',
    arabicTitle: 'عيد الأضحى المبارك',
    hijriDay: 10,
    hijriMonth: 12,
    monthName: 'Dhul-Hijjah',
    description: 'Feast of Sacrifice commemorating Prophet Ibrahim\'s (AS) devotion. Days of Tashreeq and Qurbani.',
    virtue: 'Days of eating, drinking, and glorifying the remembrance of Allah (Takbeerat).',
    isMajor: true
  }
];

const HIJRI_MONTH_NAMES = [
  'Muharram',
  'Safar',
  "Rabi' al-Awwal",
  "Rabi' al-Thani",
  'Jumada al-Ula',
  'Jumada al-Akhirah',
  'Rajab',
  "Sha'ban",
  'Ramadan',
  'Shawwal',
  "Dhu al-Qi'dah",
  'Dhu al-Hijjah'
];

export default function HijriCalendarView({ onNavigate }: { onNavigate?: (tab: string, extra?: any) => void }) {
  // Current real date
  const now = useMemo(() => new Date(), []);
  
  // Hijri offset tracker for navigation
  const [currentMoment, setCurrentMoment] = useState(() => moment());
  const [selectedDayObj, setSelectedDayObj] = useState<any>(null);
  
  // Date converter states
  const [gregInput, setGregInput] = useState<string>(() => new Date().toISOString().slice(0, 10));
  const [hijriConvertedOutput, setHijriConvertedOutput] = useState<string>('');

  const currentHijriMonthNum = currentMoment.iMonth() + 1; // 1-12
  const currentHijriYear = currentMoment.iYear();
  const currentHijriMonthName = HIJRI_MONTH_NAMES[currentMoment.iMonth()] || currentMoment.format('iMMMM');

  // Compute days in the displayed Hijri month
  const calendarDays = useMemo(() => {
    const daysInMonth = moment.iDaysInMonth(currentHijriYear, currentMoment.iMonth());
    const days = [];

    for (let day = 1; day <= daysInMonth; day++) {
      const m = moment(`${currentHijriYear}/${currentHijriMonthNum}/${day}`, 'iYYYY/iM/iD');
      const gregDate = m.toDate();
      const dayOfWeek = gregDate.getDay(); // 0: Sun, 1: Mon, etc.
      
      const isWhiteDay = day === 13 || day === 14 || day === 15;
      const isMondayOrThursday = dayOfWeek === 1 || dayOfWeek === 4;
      const isToday = m.isSame(moment(), 'day');

      // Check if any Islamic event on this day
      const event = ISLAMIC_EVENTS.find(e => e.hijriMonth === currentHijriMonthNum && e.hijriDay === day);

      days.push({
        hijriDay: day,
        hijriMonth: currentHijriMonthNum,
        hijriYear: currentHijriYear,
        gregDate,
        gregFormatted: m.format('D MMM'),
        dayName: m.format('ddd'),
        dayOfWeek,
        isWhiteDay,
        isMondayOrThursday,
        isToday,
        event,
        momentObj: m
      });
    }
    return days;
  }, [currentHijriYear, currentHijriMonthNum, currentMoment]);

  // First day offset for empty grid cells
  const firstDayOfWeek = calendarDays.length > 0 ? calendarDays[0].dayOfWeek : 0;

  // Handlers for month navigation
  const nextHijriMonth = () => {
    setCurrentMoment(prev => moment(prev).add(1, 'iMonth'));
  };

  const prevHijriMonth = () => {
    setCurrentMoment(prev => moment(prev).subtract(1, 'iMonth'));
  };

  const resetToToday = () => {
    setCurrentMoment(moment());
    setSelectedDayObj(null);
  };

  // Convert Gregorian to Hijri
  const handleConvertGregToHijri = () => {
    if (!gregInput) return;
    const m = moment(gregInput, 'YYYY-MM-DD');
    if (m.isValid()) {
      setHijriConvertedOutput(m.format('iD iMMMM iYYYY [AH] (dddd)'));
    } else {
      setHijriConvertedOutput('Invalid Date');
    }
  };

  // Calculate Lunar Moon Phase
  const moonPhase = useMemo(() => {
    const todayHijriDay = moment().iDate();
    let phaseName = 'Waxing Crescent';
    let iconEmoji = '🌒';
    let percentage = Math.round((todayHijriDay / 29.5) * 100);

    if (todayHijriDay === 1) {
      phaseName = 'New Moon (Hilal)';
      iconEmoji = '🌑';
    } else if (todayHijriDay < 7) {
      phaseName = 'Waxing Crescent';
      iconEmoji = '🌒';
    } else if (todayHijriDay >= 7 && todayHijriDay <= 9) {
      phaseName = 'First Quarter';
      iconEmoji = '🌓';
    } else if (todayHijriDay > 9 && todayHijriDay < 14) {
      phaseName = 'Waxing Gibbous';
      iconEmoji = '🌔';
    } else if (todayHijriDay >= 14 && todayHijriDay <= 16) {
      phaseName = 'Full Moon (Badr - White Days)';
      iconEmoji = '🌕';
    } else if (todayHijriDay > 16 && todayHijriDay < 22) {
      phaseName = 'Waning Gibbous';
      iconEmoji = '🌖';
    } else if (todayHijriDay >= 22 && todayHijriDay <= 24) {
      phaseName = 'Last Quarter';
      iconEmoji = '🌗';
    } else {
      phaseName = 'Waning Crescent';
      iconEmoji = '🌘';
    }

    return {
      todayHijriDay,
      phaseName,
      iconEmoji,
      percentage: Math.min(100, Math.max(0, percentage))
    };
  }, []);

  return (
    <div className="space-y-10 animate-in fade-in duration-300 pb-20 max-w-7xl mx-auto">
      
      {/* Atmospheric Header & Moon Phase Console */}
      <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-brand-sidebar/90 via-[#081b28]/85 to-brand-depth/95 shadow-2xl p-6 sm:p-8 space-y-8">
        <img
          src={sanctuaryClockBg}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover opacity-20 pointer-events-none select-none"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-brand-depth/90 via-brand-depth/70 to-transparent pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-brand-primary text-xs font-black uppercase tracking-[0.25em]">
              <CalendarIcon size={16} />
              <span>Sacred Islamic Lunar Calendar · التقويم الهجري</span>
            </div>
            <h2 className="text-3xl md:text-5xl font-black text-white italic tracking-tight tabular-nums">
              {currentHijriMonthName} {currentHijriYear} AH
            </h2>
            <p className="text-xs md:text-sm text-slate-300 font-light max-w-2xl">
              Track Islamic holy months, fasting reminders (White Days & Sunnah fasts), upcoming sacred events, and moon phases.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={resetToToday}
              className="min-h-[42px] px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white hover:text-brand-primary text-xs font-bold transition-all cursor-pointer flex items-center gap-2"
            >
              <RefreshCw size={14} />
              <span>Jump to Today</span>
            </button>
          </div>
        </div>

        {/* Hairline-Divided Moon Phase & Date Strip */}
        <div className="relative z-10 pt-6 border-t border-white/10 grid grid-cols-1 sm:grid-cols-3 gap-6 sm:divide-x sm:divide-white/10 tabular-nums">
          <div className="flex items-center gap-4 sm:pr-4">
            <span className="text-3xl">{moonPhase.iconEmoji}</span>
            <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Current Moon Phase</p>
              <p className="text-sm font-bold text-white">{moonPhase.phaseName}</p>
              <p className="text-[10px] text-brand-primary font-mono font-bold">Day {moonPhase.todayHijriDay} of Lunar Cycle</p>
            </div>
          </div>

          <div className="flex items-center gap-4 sm:px-4">
            <Flame size={22} className="text-orange-400 shrink-0" />
            <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Next White Days Fast</p>
              <p className="text-sm font-bold text-white">13th, 14th & 15th {currentHijriMonthName}</p>
              <p className="text-[10px] text-slate-400">Sunnah of the Prophet ﷺ</p>
            </div>
          </div>

          <div className="flex items-center gap-4 sm:pl-4">
            <Sparkles size={22} className="text-purple-400 shrink-0" />
            <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Today's Corresponding Date</p>
              <p className="text-sm font-bold text-white font-mono">{moment().format('dddd, D MMMM YYYY')}</p>
              <p className="text-[10px] text-emerald-400 font-bold">{moment().format('iD iMMMM iYYYY')} AH</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Calendar View Grid & Side Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left 8 Cols: Hijri Month Calendar Grid Container */}
        <div className="lg:col-span-8 p-5 sm:p-7 rounded-3xl bg-gradient-to-br from-brand-sidebar/85 via-[#081b28]/80 to-brand-depth/95 border border-white/10 shadow-2xl space-y-6">
          <div className="flex items-center justify-between">
            <button
              onClick={prevHijriMonth}
              className="min-h-[40px] px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 hover:text-white transition-all cursor-pointer flex items-center gap-1.5 text-xs font-bold"
            >
              <ChevronLeft size={16} />
              <span>Previous</span>
            </button>

            <div className="text-center tabular-nums">
              <h3 className="text-2xl font-black text-white uppercase tracking-tight">
                {currentHijriMonthName} {currentHijriYear}
              </h3>
              <p className="text-xs text-slate-400 font-mono">
                {calendarDays[0]?.momentObj.format('MMMM YYYY')} – {calendarDays[calendarDays.length - 1]?.momentObj.format('MMMM YYYY')}
              </p>
            </div>

            <button
              onClick={nextHijriMonth}
              className="min-h-[40px] px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 hover:text-white transition-all cursor-pointer flex items-center gap-1.5 text-xs font-bold"
            >
              <span>Next</span>
              <ChevronRight size={16} />
            </button>
          </div>

          {/* Weekday Labels */}
          <div className="grid grid-cols-7 gap-2 text-center border-b border-white/10 pb-2">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d, i) => (
              <div key={d} className={`text-[11px] font-black uppercase tracking-wider py-1 ${
                i === 5 ? 'text-emerald-400' : 'text-slate-400'
              }`}>
                {d}
              </div>
            ))}
          </div>

          {/* Day Cells Grid */}
          <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
            {Array.from({ length: firstDayOfWeek }).map((_, i) => (
              <div key={`empty-${i}`} className="min-h-[70px] md:min-h-[82px]" />
            ))}

            {calendarDays.map((dayItem) => {
              const isSelected = selectedDayObj?.hijriDay === dayItem.hijriDay;
              return (
                <button
                  type="button"
                  key={dayItem.hijriDay}
                  onClick={() => setSelectedDayObj(dayItem)}
                  className={`min-h-[74px] md:min-h-[88px] p-2 md:p-2.5 text-left rounded-xl border transition-all cursor-pointer flex flex-col justify-between ${
                    dayItem.isToday
                      ? 'border-amber-400/70 bg-amber-400/15'
                      : isSelected
                      ? 'border-brand-primary bg-brand-primary/20'
                      : dayItem.event
                      ? 'border-purple-400/40 bg-purple-500/[0.08]'
                      : 'border-white/5 bg-white/[0.02] hover:bg-white/[0.06] hover:border-white/15'
                  }`}
                >
                  <div className="flex items-center justify-between w-full tabular-nums">
                    <span className={`text-base md:text-lg font-black ${
                      dayItem.isToday ? 'text-amber-300' : 'text-white'
                    }`}>
                      {dayItem.hijriDay}
                    </span>

                    <div className="flex items-center gap-1">
                      {dayItem.isWhiteDay && (
                        <span className="w-2 h-2 rounded-full bg-orange-400" title="White Day Fast (Ayyam al-Beed)" />
                      )}
                      {dayItem.isMondayOrThursday && !dayItem.isWhiteDay && (
                        <span className="w-1.5 h-1.5 rounded-full bg-blue-400" title="Sunnah Fast Day" />
                      )}
                    </div>
                  </div>

                  <div className="space-y-0.5 w-full">
                    {dayItem.event && (
                      <p className="text-[8px] md:text-[9px] font-bold text-amber-300 line-clamp-1 leading-tight">
                        ★ {dayItem.event.title}
                      </p>
                    )}
                    <p className="text-[9px] md:text-[10px] font-mono text-slate-400 tabular-nums">
                      {dayItem.gregFormatted}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Legend */}
          <div className="flex flex-wrap items-center justify-center gap-6 pt-4 border-t border-white/10 text-[11px] text-slate-400">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
              <span>Today's Date</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-orange-400" />
              <span>White Days (13, 14, 15)</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-blue-400" />
              <span>Mon / Thu Sunnah Fast</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-purple-400" />
              <span>Islamic Event</span>
            </div>
          </div>
        </div>

        {/* Right 4 Cols: Selected Day Inspector & Date Converter */}
        <div className="lg:col-span-4 space-y-6">
          
          <div className="p-6 rounded-3xl bg-gradient-to-br from-brand-sidebar/85 via-[#081b28]/80 to-brand-depth/95 border border-white/10 shadow-2xl space-y-4">
            <h4 className="text-xs font-black text-brand-primary uppercase tracking-widest flex items-center gap-2">
              <Sparkles size={14} />
              <span>Day Inspection</span>
            </h4>

            {selectedDayObj ? (
              <div className="space-y-4">
                <div className="space-y-1 tabular-nums">
                  <p className="text-2xl font-black text-white">
                    {selectedDayObj.hijriDay} {HIJRI_MONTH_NAMES[selectedDayObj.hijriMonth - 1]} {selectedDayObj.hijriYear} AH
                  </p>
                  <p className="text-xs font-mono text-slate-300">
                    {selectedDayObj.momentObj.format('dddd, MMMM D, YYYY')}
                  </p>
                </div>

                {selectedDayObj.event && (
                  <div className="pt-3 border-t border-white/10 space-y-1.5">
                    <p className="text-xs font-black text-amber-300 uppercase tracking-wide">
                      ★ {selectedDayObj.event.title}
                    </p>
                    <p className="arabic-text text-lg text-white text-right">
                      {selectedDayObj.event.arabicTitle}
                    </p>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      {selectedDayObj.event.description}
                    </p>
                  </div>
                )}

                {selectedDayObj.isWhiteDay && (
                  <p className="text-orange-300 text-xs font-bold pt-2 border-t border-white/10">
                    White Day Fast: Fasting the 13th, 14th & 15th carries the reward of fasting a lifetime.
                  </p>
                )}

                {selectedDayObj.isMondayOrThursday && (
                  <p className="text-blue-300 text-xs font-bold pt-2 border-t border-white/10">
                    Sunnah Fast Day: Deeds are presented to Allah on Mondays and Thursdays.
                  </p>
                )}
              </div>
            ) : (
              <div className="py-4 text-slate-400 text-xs space-y-2">
                <p>Tap any day on the calendar grid to inspect holy events, fasting recommendations, and details.</p>
              </div>
            )}
          </div>

          {/* Quick Date Converter */}
          <div className="p-6 rounded-3xl bg-gradient-to-br from-brand-sidebar/85 via-[#081b28]/80 to-brand-depth/95 border border-white/10 shadow-2xl space-y-4">
            <h4 className="text-xs font-black text-brand-primary uppercase tracking-widest flex items-center gap-2">
              <Clock size={14} />
              <span>Date Converter</span>
            </h4>

            <div className="space-y-3">
              <label className="text-[10px] font-bold text-slate-400 uppercase block">Select Gregorian Date</label>
              <div className="flex gap-2">
                <input
                  type="date"
                  value={gregInput}
                  onChange={(e) => setGregInput(e.target.value)}
                  className="flex-1 px-3 py-2 rounded-xl border border-white/15 bg-black/30 text-white text-xs outline-none focus:border-brand-primary"
                />
                <button
                  onClick={handleConvertGregToHijri}
                  className="px-4 py-2 bg-brand-primary hover:brightness-110 text-brand-depth rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer"
                >
                  Convert
                </button>
              </div>

              {hijriConvertedOutput && (
                <div className="pt-2 border-t border-white/10">
                  <p className="text-xs font-mono font-bold text-emerald-400">{hijriConvertedOutput}</p>
                </div>
              )}
            </div>
          </div>

        </div>

      </div>

      {/* Major Islamic Events Timeline Across the Year */}
      <div className="space-y-6">
        <div className="flex items-baseline justify-between border-b border-white/10 pb-4">
          <div>
            <h3 className="text-xl font-black text-white italic">Major Islamic Holy Events Timeline</h3>
            <p className="text-xs text-slate-400 mt-0.5">Annual sacred occasions across the 12 Hijri months.</p>
          </div>
          <span className="text-xs font-bold text-brand-primary font-mono tabular-nums">
            1447–1448 AH
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {ISLAMIC_EVENTS.map((ev, idx) => (
            <div 
              key={idx}
              className="p-5 rounded-2xl bg-gradient-to-br from-brand-sidebar/80 via-[#081b28]/75 to-brand-depth/90 border border-white/10 hover:border-brand-primary/35 shadow-lg space-y-2.5 flex flex-col justify-between transition-all"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-wider tabular-nums">
                  <span className="font-mono text-slate-300">
                    {ev.hijriDay} {ev.monthName}
                  </span>
                  {ev.isMajor && (
                    <span className="text-amber-300">Major</span>
                  )}
                </div>

                <h4 className="text-base font-black text-white">{ev.title}</h4>
                <p className="arabic-text text-base text-brand-primary">{ev.arabicTitle}</p>
                <p className="text-xs text-slate-300 leading-relaxed font-light">{ev.description}</p>
              </div>

              <div className="pt-2 border-t border-white/10">
                <p className="text-[11px] text-emerald-400 font-medium">{ev.virtue}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
