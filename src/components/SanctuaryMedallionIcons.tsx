import React from 'react';
import { motion } from 'motion/react';
import { Lock } from 'lucide-react';

// Theme-adaptive bespoke Islamic vector medallions:
// Uses `currentColor` (bound to brand-primary / brand-accent) and `var(--color-brand-depth)` for crisp contrast across all themes.
export const ThemeIcons = {
  Quran: () => (
    <svg viewBox="0 0 32 32" className="w-7 h-7 sm:w-8 sm:h-8" fill="none">
      <path d="M5 7.5C5 6.4 5.9 5.5 7 5.5H14.5C15.3 5.5 16 6.2 16 7V21.5C16 20.9 15.3 20.5 14.5 20.5H7C5.9 20.5 5 19.6 5 18.5V7.5Z" fill="currentColor" />
      <path d="M27 7.5C27 6.4 26.1 5.5 25 5.5H17.5C16.7 5.5 16 6.2 16 7V21.5C16 20.9 16.7 20.5 17.5 20.5H25C26.1 20.5 27 19.6 27 18.5V7.5Z" fill="currentColor" fillOpacity="0.82" />
      <path d="M8.5 9.5H13M8.5 12.5H13M8.5 15.5H12.5M19 9.5H23.5M19 12.5H23.5M19.5 15.5H23.5" stroke="var(--color-brand-depth)" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M8.5 26.5L16 21.8L23.5 26.5M12 24.5H20" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  Hadith: () => (
    <svg viewBox="0 0 32 32" className="w-7 h-7 sm:w-8 sm:h-8" fill="none">
      <rect x="7" y="4.5" width="18" height="23" rx="2.5" fill="currentColor" />
      <rect x="9.5" y="7" width="13" height="14.5" rx="1.2" stroke="var(--color-brand-depth)" strokeWidth="1.2" />
      <path d="M16 10.5L17.3 13.1L20.1 13.5L18.1 15.4L18.6 18.2L16 16.9L13.4 18.2L13.9 15.4L11.9 13.5L14.7 13.1L16 10.5Z" fill="var(--color-brand-depth)" />
      <path d="M10 24.5H22" stroke="var(--color-brand-depth)" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  ),
  Dua: () => (
    <svg viewBox="0 0 32 32" className="w-7 h-7 sm:w-8 sm:h-8" fill="none">
      <path d="M14.2 10.5V20.5C14.2 22.8 12.4 24.5 10.2 24.5C7.9 24.5 6.2 22.7 6.2 20.5V12.5C6.2 11.7 6.8 11.1 7.6 11.1C8.3 11.1 8.8 11.7 8.8 12.4V16.5M8.8 10.2C8.8 9.4 9.4 8.8 10.2 8.8C11 8.8 11.6 9.4 11.6 10.2V16.5M11.6 9.5C11.6 8.7 12.2 8.1 12.9 8.1C13.6 8.1 14.2 8.7 14.2 9.5" fill="currentColor" />
      <path d="M17.8 10.5V20.5C17.8 22.8 19.6 24.5 21.8 24.5C24.1 24.5 25.8 22.7 25.8 20.5V12.5C25.8 11.7 25.2 11.1 24.4 11.1C23.7 11.1 23.2 11.7 23.2 12.4V16.5M23.2 10.2C23.2 9.4 22.6 8.8 21.8 8.8C21 8.8 20.4 9.4 20.4 10.2V16.5M20.4 9.5C20.4 8.7 19.8 8.1 19.1 8.1C18.4 8.1 17.8 8.7 17.8 9.5" fill="currentColor" />
      <path d="M9 12.5V17.5M11.5 11.5V17.5M20.5 11.5V17.5M23 12.5V17.5" stroke="var(--color-brand-depth)" strokeWidth="1.1" strokeLinecap="round" />
    </svg>
  ),
  Zakat: () => (
    <svg viewBox="0 0 32 32" className="w-7 h-7 sm:w-8 sm:h-8" fill="none">
      <path d="M16.5 8.5C14 8.5 12 10.7 12 13.5C12 16 14 17.8 17 17.8C20 17.8 22 16 22 13.5C22 10.7 20 8.5 17.5 8.5H16.5Z" fill="currentColor" />
      <path d="M14.8 8.2L13.8 5.8H20.2L19.2 8.2H14.8Z" fill="currentColor" />
      <path d="M17 11V15.5M15.4 12.3C15.4 11.6 16.1 11.2 17 11.2C17.9 11.2 18.5 11.6 18.5 12.2C18.5 12.9 17.7 13.2 17 13.3C16.2 13.4 15.4 13.7 15.4 14.4C15.4 15 16.1 15.3 17 15.3C17.9 15.3 18.6 14.9 18.6 14.3" stroke="var(--color-brand-depth)" strokeWidth="1.2" strokeLinecap="round" />
      <path d="M6 21.5H10.5L13.8 23.2H21.2C22.4 23.2 23.3 22.6 24.4 21.7L26.2 20.3C26.7 19.9 27.4 20.1 27.6 20.7C27.8 21.3 27.5 22 27 22.4L23.2 25.3C22.3 26 21.2 26.3 20.1 26.3H12.5L9.5 25H6V21.5Z" fill="currentColor" />
    </svg>
  ),
  Prayer: () => (
    <svg viewBox="0 0 32 32" className="w-7 h-7 sm:w-8 sm:h-8" fill="none">
      <circle cx="16" cy="16" r="10.5" fill="currentColor" />
      <path d="M16 10V16.2L20 18.8" stroke="var(--color-brand-depth)" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  Qibla: () => (
    <svg viewBox="0 0 32 32" className="w-7 h-7 sm:w-8 sm:h-8" fill="none">
      <circle cx="16" cy="17" r="9.5" stroke="currentColor" strokeWidth="2" />
      <path d="M16 4.5L18.5 9H13.5L16 4.5Z" fill="currentColor" />
      <rect x="12" y="13" width="8" height="8.5" rx="1" fill="currentColor" />
      <path d="M12 15.5H20" stroke="var(--color-brand-depth)" strokeWidth="1.3" />
    </svg>
  ),
  Tasbeeh: () => (
    <svg viewBox="0 0 32 32" className="w-7 h-7 sm:w-8 sm:h-8" fill="none">
      <circle cx="16" cy="7" r="1.7" fill="currentColor" />
      <circle cx="20.5" cy="8.2" r="1.7" fill="currentColor" />
      <circle cx="23.5" cy="11.8" r="1.7" fill="currentColor" />
      <circle cx="24" cy="16.4" r="1.7" fill="currentColor" />
      <circle cx="21.5" cy="20.4" r="1.7" fill="currentColor" />
      <circle cx="17.5" cy="22.4" r="1.7" fill="currentColor" />
      <circle cx="13" cy="21.8" r="1.7" fill="currentColor" />
      <circle cx="9.6" cy="18.7" r="1.7" fill="currentColor" />
      <circle cx="8.8" cy="14.2" r="1.7" fill="currentColor" />
      <circle cx="11.2" cy="9.8" r="1.7" fill="currentColor" />
      <path d="M13 22.8L9.5 27M13 22.8L12.2 27.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  ),
  AllahName: () => (
    <span
      className="font-arabic font-black text-[22px] sm:text-[24px] leading-none text-current select-none tracking-normal"
      aria-hidden="true"
    >
      الله
    </span>
  ),
  RamadanPlanner: () => (
    <svg viewBox="0 0 32 32" className="w-7 h-7 sm:w-8 sm:h-8" fill="none">
      <path d="M16 5.5C15.3 7.2 12.2 8.7 10 11.2C8.3 13 7.5 14.8 7.5 17V25.5H24.5V17C24.5 14.8 23.7 13 22 11.2C19.8 8.7 16.7 7.2 16 5.5Z" fill="currentColor" />
      <path d="M18.2 13.6C16.2 13.6 14.6 15.2 14.6 17.2C14.6 19.2 16.2 20.8 18.2 20.8C19 20.8 19.7 20.5 20.3 20C19.8 21.4 18.5 22.3 16.9 22.3C14.7 22.3 13 20.6 13 18.4C13 16.2 14.7 14.5 16.9 14.5C17.4 14.5 17.8 14.6 18.2 14.8V13.6Z" fill="var(--color-brand-depth)" />
      <circle cx="20.2" cy="15.8" r="1.1" fill="var(--color-brand-depth)" />
    </svg>
  ),
  HajjUmrah: () => (
    <svg viewBox="0 0 32 32" className="w-7 h-7 sm:w-8 sm:h-8" fill="none">
      <rect x="6.5" y="7.5" width="19" height="17" rx="1.8" fill="currentColor" />
      <path d="M6.5 12.2H25.5" stroke="var(--color-brand-depth)" strokeWidth="2.1" />
      <path d="M9.5 12.2H12M14.5 12.2H17.5M20 12.2H22.5" stroke="currentColor" strokeWidth="1" />
      <rect x="14.2" y="16.5" width="3.6" height="5" rx="0.6" fill="var(--color-brand-depth)" />
      <path d="M5.5 26H26.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  ),
  MakkahMadina: () => (
    <svg viewBox="0 0 32 32" className="w-7 h-7 sm:w-8 sm:h-8" fill="none">
      <path d="M12 6.5L16 10.5L20 6.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="5.5" y="10.5" width="21" height="14.5" rx="2.6" fill="currentColor" />
      <path d="M13.5 14.2L20 17.75L13.5 21.3V14.2Z" fill="var(--color-brand-depth)" />
      <path d="M11 26.8H21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  ),
  IslamicVideo: () => (
    <svg viewBox="0 0 32 32" className="w-7 h-7 sm:w-8 sm:h-8" fill="none">
      <circle cx="16" cy="16" r="10.5" fill="currentColor" />
      <path d="M13.2 11.4L21.2 16L13.2 20.6V11.4Z" fill="var(--color-brand-depth)" />
    </svg>
  ),
  KhatamJourney: () => (
    <svg viewBox="0 0 32 32" className="w-7 h-7 sm:w-8 sm:h-8" fill="none">
      <path d="M16 5L18.4 10.6L24.4 11.1L19.8 15L21.2 20.9L16 17.7L10.8 20.9L12.2 15L7.6 11.1L13.6 10.6L16 5Z" fill="currentColor" />
      <path d="M8 24.5C11 22.8 21 22.8 24 24.5" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" />
      <circle cx="16" cy="13.5" r="2.2" fill="var(--color-brand-depth)" />
    </svg>
  ),
  Immersion: () => (
    <svg viewBox="0 0 32 32" className="w-7 h-7 sm:w-8 sm:h-8" fill="none">
      <path d="M4.5 16C7.2 10.8 11.4 8.2 16 8.2C20.6 8.2 24.8 10.8 27.5 16C24.8 21.2 20.6 23.8 16 23.8C11.4 23.8 7.2 21.2 4.5 16Z" fill="currentColor" />
      <circle cx="16" cy="16" r="4.2" fill="var(--color-brand-depth)" />
      <circle cx="16" cy="16" r="1.8" fill="currentColor" />
    </svg>
  ),
  AliyahMemorise: () => (
    <svg viewBox="0 0 32 32" className="w-7 h-7 sm:w-8 sm:h-8" fill="none">
      <path d="M10.5 9.5C10.5 7 12.6 5.2 15.2 5.2H16.8C19.4 5.2 21.5 7 21.5 9.5C23.5 10.2 24.8 12.1 24.8 14.3C24.8 16.4 23.6 18.2 21.8 19V22.8C21.8 24.3 20.6 25.5 19.1 25.5H12.9C11.4 25.5 10.2 24.3 10.2 22.8V19C8.4 18.2 7.2 16.4 7.2 14.3C7.2 12.1 8.5 10.2 10.5 9.5Z" fill="currentColor" />
      <path d="M16 9V21M12.2 13L16 15.8L19.8 13" stroke="var(--color-brand-depth)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  IlmGames: () => (
    <svg viewBox="0 0 32 32" className="w-7 h-7 sm:w-8 sm:h-8" fill="none">
      <path d="M9.5 10.5H22.5C25.3 10.5 27.3 12.9 26.8 15.7L25.7 21.8C25.4 23.4 23.7 24.3 22.3 23.6L19.2 21.8H12.8L9.7 23.6C8.3 24.3 6.6 23.4 6.3 21.8L5.2 15.7C4.7 12.9 6.7 10.5 9.5 10.5Z" fill="currentColor" />
      <path d="M11 13.8V18.2M8.8 16H13.2" stroke="var(--color-brand-depth)" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="20" cy="14.6" r="1.2" fill="var(--color-brand-depth)" />
      <circle cx="22.4" cy="17" r="1.2" fill="var(--color-brand-depth)" />
    </svg>
  ),
  IslamicName: () => (
    <svg viewBox="0 0 32 32" className="w-7 h-7 sm:w-8 sm:h-8" fill="none">
      <circle cx="16" cy="16.5" r="8.5" stroke="currentColor" strokeWidth="2" />
      <path d="M15.5 8C15.5 6.4 17 5.5 18.2 6.4C17.8 7.5 16.8 8 15.5 8Z" fill="currentColor" />
      <path d="M5.8 14.5C5.2 14.5 4.8 15.4 4.8 16.5C4.8 17.6 5.2 18.5 5.8 18.5M26.2 14.5C26.8 14.5 27.2 15.4 27.2 16.5C27.2 17.6 26.8 18.5 26.2 18.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <circle cx="13" cy="15.5" r="1.2" fill="currentColor" />
      <circle cx="19" cy="15.5" r="1.2" fill="currentColor" />
      <path d="M13.5 19.3C14.2 20.4 17.8 20.4 18.5 19.3" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  ),
  FindMosque: () => (
    <svg viewBox="0 0 32 32" className="w-7 h-7 sm:w-8 sm:h-8" fill="none">
      <path d="M16 4.5C11 4.5 7 8.4 7 13.4C7 19.8 16 27.5 16 27.5C16 27.5 25 19.8 25 13.4C25 8.4 21 4.5 16 4.5Z" stroke="currentColor" strokeWidth="2" />
      <path d="M16 9C14.1 10.2 12.5 11.7 12.5 13.8V16.8H19.5V13.8C19.5 11.7 17.9 10.2 16 9Z" fill="currentColor" />
      <path d="M16 7.4V9M11.2 11.5V16.8M20.8 11.5V16.8" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  ),
  IslamicEvents: () => (
    <svg viewBox="0 0 32 32" className="w-7 h-7 sm:w-8 sm:h-8" fill="none">
      <rect x="6" y="7.5" width="20" height="18.5" rx="2.5" stroke="currentColor" strokeWidth="2" />
      <path d="M6 12.5H26M11.5 5.5V8.5M20.5 5.5V8.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <circle cx="16" cy="19.2" r="4.2" fill="currentColor" />
      <path d="M17.1 16.9C15.9 16.9 15 17.9 15 19.1C15 20.3 15.9 21.3 17.1 21.3C17.6 21.3 18.1 21.1 18.4 20.8C18.1 21.5 17.4 22 16.5 22C15.2 22 14.2 21 14.2 19.7C14.2 18.4 15.2 17.4 16.5 17.4" fill="var(--color-brand-depth)" />
    </svg>
  ),
  PrayerGuide: () => (
    <svg viewBox="0 0 32 32" className="w-7 h-7 sm:w-8 sm:h-8" fill="none">
      <path d="M5.5 14L15 17.5V26L5.5 22.5V14Z" fill="currentColor" />
      <path d="M26.5 14L17 17.5V26L26.5 22.5V14Z" fill="currentColor" fillOpacity="0.82" />
      <path d="M16 5.5L19.5 10.5L16 14.8L12.5 10.5L16 5.5Z" fill="currentColor" />
      <path d="M8.5 17.8L12.5 19.3M8.5 20.6L12.5 22.1M19.5 19.3L23.5 17.8M19.5 22.1L23.5 20.6" stroke="var(--color-brand-depth)" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  ),
  Pillars: () => (
    <svg viewBox="0 0 32 32" className="w-7 h-7 sm:w-8 sm:h-8" fill="none">
      <path d="M6 12L16 6L26 12H6Z" fill="currentColor" />
      <path d="M8.5 13.5V23.5M12.2 13.5V23.5M16 13.5V23.5M19.8 13.5V23.5M23.5 13.5V23.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
      <rect x="5.5" y="24" width="21" height="2.6" rx="1" fill="currentColor" />
    </svg>
  ),
  NoorTalk: () => (
    <svg viewBox="0 0 32 32" className="w-7 h-7 sm:w-8 sm:h-8" fill="none">
      <path d="M6.5 8.5C6.5 7.4 7.4 6.5 8.5 6.5H23.5C24.6 6.5 25.5 7.4 25.5 8.5V19.5C25.5 20.6 24.6 21.5 23.5 21.5H13.5L8.5 25.5V21.5H8.5C7.4 21.5 6.5 20.6 6.5 19.5V8.5Z" fill="currentColor" />
      <circle cx="12" cy="14" r="1.4" fill="var(--color-brand-depth)" />
      <circle cx="16" cy="14" r="1.4" fill="var(--color-brand-depth)" />
      <circle cx="20" cy="14" r="1.4" fill="var(--color-brand-depth)" />
    </svg>
  ),
  HabibiAI: () => (
    <svg viewBox="0 0 32 32" className="w-7 h-7 sm:w-8 sm:h-8" fill="none">
      <path d="M16 5L18.6 12.4L26 15L18.6 17.6L16 25L13.4 17.6L6 15L13.4 12.4L16 5Z" fill="currentColor" />
      <circle cx="24" cy="8" r="1.8" fill="currentColor" />
      <circle cx="8" cy="23" r="1.5" fill="currentColor" />
    </svg>
  ),
  HalalMarket: () => (
    <svg viewBox="0 0 32 32" className="w-7 h-7 sm:w-8 sm:h-8" fill="none">
      <path d="M8 11H24L25.5 25.5H6.5L8 11Z" fill="currentColor" />
      <path d="M12 11V9C12 6.8 13.8 5 16 5C18.2 5 20 6.8 20 9V11" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M13 17L15.2 19.2L19.5 14.8" stroke="var(--color-brand-depth)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  Wisdom: () => (
    <svg viewBox="0 0 32 32" className="w-7 h-7 sm:w-8 sm:h-8" fill="none">
      <path d="M10.5 7H21.5L26 12.5L16 25.5L6 12.5L10.5 7Z" fill="currentColor" />
      <path d="M6.5 12.5H25.5M12 7L16 25M20 7L16 25" stroke="var(--color-brand-depth)" strokeWidth="1.2" />
    </svg>
  ),
  MarriageDuas: () => (
    <svg viewBox="0 0 32 32" className="w-7 h-7 sm:w-8 sm:h-8" fill="none">
      <path d="M16 25.2C16 25.2 6.5 19.3 6.5 12.8C6.5 9.6 9 7.2 12 7.2C13.9 7.2 15.4 8.2 16 9.5C16.6 8.2 18.1 7.2 20 7.2C23 7.2 25.5 9.6 25.5 12.8C25.5 19.3 16 25.2 16 25.2Z" fill="currentColor" />
      <path d="M12.5 14.5C13.4 16 14.9 17.5 16 18.3C17.1 17.5 18.6 16 19.5 14.5" stroke="var(--color-brand-depth)" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  ),
  IslamicFinance: () => (
    <svg viewBox="0 0 32 32" className="w-7 h-7 sm:w-8 sm:h-8" fill="none">
      <rect x="6.5" y="17.5" width="4.2" height="7.5" rx="1.2" fill="currentColor" />
      <rect x="13.9" y="12.5" width="4.2" height="12.5" rx="1.2" fill="currentColor" />
      <rect x="21.3" y="7.5" width="4.2" height="17.5" rx="1.2" fill="currentColor" />
    </svg>
  ),
  ReadLater: () => (
    <svg viewBox="0 0 32 32" className="w-7 h-7 sm:w-8 sm:h-8" fill="none">
      <path d="M9 6.5C9 5.7 9.7 5 10.5 5H21.5C22.3 5 23 5.7 23 6.5V26.5L16 21.8L9 26.5V6.5Z" fill="currentColor" />
      <path d="M16 9.5V14L18.8 15.6" stroke="var(--color-brand-depth)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  Offline: () => (
    <svg viewBox="0 0 32 32" className="w-7 h-7 sm:w-8 sm:h-8" fill="none">
      <path d="M16 5.5L24.5 9.2V15.8C24.5 21 20.8 25.4 16 27C11.2 25.4 7.5 21 7.5 15.8V9.2L16 5.5Z" fill="currentColor" />
      <path d="M12.5 15.8L15 18.3L19.8 13.5" stroke="var(--color-brand-depth)" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  ActivityPulse: () => (
    <svg viewBox="0 0 32 32" className="w-7 h-7 sm:w-8 sm:h-8" fill="none">
      <circle cx="16" cy="16" r="10.5" fill="currentColor" />
      <path d="M8.5 16H12L14.2 11.2L17.8 20.8L20 16H23.5" stroke="var(--color-brand-depth)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  SystemCore: () => (
    <svg viewBox="0 0 32 32" className="w-7 h-7 sm:w-8 sm:h-8" fill="none">
      <rect x="6" y="7" width="20" height="18" rx="3" fill="currentColor" />
      <path d="M10.5 13L14 16L10.5 19M16 19H21.5" stroke="var(--color-brand-depth)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
};

export function renderMedallionIconById(id: string): React.ReactNode {
  switch (id) {
    case 'quran': return <ThemeIcons.Quran />;
    case 'hadith': return <ThemeIcons.Hadith />;
    case 'adhkar':
    case 'dua': return <ThemeIcons.Dua />;
    case 'marriage_duas': return <ThemeIcons.MarriageDuas />;
    case 'zakat': return <ThemeIcons.Zakat />;
    case 'prayer_times':
    case 'prayers': return <ThemeIcons.Prayer />;
    case 'qibla': return <ThemeIcons.Qibla />;
    case 'tasbih': return <ThemeIcons.Tasbeeh />;
    case 'names': return <ThemeIcons.AllahName />;
    case 'ramadan': return <ThemeIcons.RamadanPlanner />;
    case 'hajj_umrah': return <ThemeIcons.HajjUmrah />;
    case 'hajj_game': return <ThemeIcons.Qibla />;
    case 'makkah_madina': return <ThemeIcons.MakkahMadina />;
    case 'khatam':
    case 'khatam_journey': return <ThemeIcons.KhatamJourney />;
    case 'islamic_video': return <ThemeIcons.IslamicVideo />;
    case 'babynames': return <ThemeIcons.IslamicName />;
    case 'mosques': return <ThemeIcons.FindMosque />;
    case 'calendar':
    case 'calendar_view': return <ThemeIcons.IslamicEvents />;
    case 'prayers_guide':
    case 'five_prayers': return <ThemeIcons.PrayerGuide />;
    case 'five_pillars': return <ThemeIcons.Pillars />;
    case 'wisdom': return <ThemeIcons.Wisdom />;
    case 'feed':
    case 'noortalk': return <ThemeIcons.NoorTalk />;
    case 'chat': return <ThemeIcons.NoorTalk />;
    case 'companion': return <ThemeIcons.HabibiAI />;
    case 'market': return <ThemeIcons.HalalMarket />;
    case 'immerse': return <ThemeIcons.Immersion />;
    case 'memorise': return <ThemeIcons.AliyahMemorise />;
    case 'games': return <ThemeIcons.IlmGames />;
    case 'finance': return <ThemeIcons.IslamicFinance />;
    case 'readlater': return <ThemeIcons.ReadLater />;
    case 'offline': return <ThemeIcons.Offline />;
    case 'activity': return <ThemeIcons.ActivityPulse />;
    case 'system': return <ThemeIcons.SystemCore />;
    case 'creators': return <ThemeIcons.MarriageDuas />;
    default: return <ThemeIcons.Wisdom />;
  }
}

export function SanctuaryMedallionButton({
  id,
  domId,
  label,
  onClick,
  locked = false,
  isPremiumStar = false,
}: {
  id: string;
  domId?: string;
  label: string;
  onClick: () => void;
  locked?: boolean;
  isPremiumStar?: boolean;
}) {
  return (
    <motion.button
      id={domId}
      type="button"
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.94 }}
      onClick={onClick}
      className="flex flex-col items-center gap-2 group cursor-pointer focus:outline-none min-w-0"
    >
      <div className="relative w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-gradient-to-br from-brand-primary/20 via-brand-depth/95 to-brand-sidebar border border-brand-primary/35 group-hover:from-brand-primary/30 group-hover:border-brand-primary/75 text-brand-primary group-hover:text-brand-accent shadow-[0_8px_20px_-6px_rgba(0,0,0,0.65),inset_0_1px_1px_rgba(255,255,255,0.12)] flex items-center justify-center transition-all duration-200 group-hover:scale-105 shrink-0">
        {renderMedallionIconById(id)}
        {locked && (
          <span
            className="absolute -top-0.5 -right-0.5 w-5 h-5 rounded-full bg-brand-depth border border-amber-400/50 text-amber-400 flex items-center justify-center shadow"
            title="Premium feature"
          >
            <Lock size={10} />
          </span>
        )}
        {!locked && isPremiumStar && (
          <span
            className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-amber-400 border border-brand-depth"
            title="Elite feature"
          />
        )}
      </div>
      <span className="text-[11px] sm:text-xs font-semibold text-app-text group-hover:text-brand-accent text-center leading-tight tracking-tight max-w-[88px] sm:max-w-[104px] line-clamp-2 transition-colors">
        {label}
      </span>
    </motion.button>
  );
}
