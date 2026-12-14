/**
 * Achievements, qualifications and experience: verbatim from Ahmed's own
 * profile page (captured 2026-12-14). Add only what Ahmed has published or confirmed.
 */
import type { Localized } from './portfolio';

export interface Achievement {
  type: 'award' | 'qualification' | 'experience';
  /** Display date, already localised (e.g. "٢٠٢٦" / "2026"). Optional. */
  date?: Localized;
  text: Localized;
}

export const achievements: readonly Achievement[] = [
  {
    type: 'award',
    date: { ar: '٢٠٢٦', en: '2026' },
    text: {
      ar: 'المركز الثاني في مسابقة جولدين فويس، فئة اللون الوثائقي',
      en: 'Second place, Golden Voice competition, documentary category',
    },
  },
  {
    type: 'award',
    date: { ar: 'أكتوبر ٢٠٢٥', en: 'October 2025' },
    text: { ar: 'المركز الأول في مسابقة المذيع الأفضل', en: 'First place, Best Presenter competition' },
  },
  {
    type: 'award',
    text: {
      ar: 'المركز الثاني في فئة الفصيح بمسابقة «صوت وطنك»، الموسم الخامس، على منصة «بيت العيلة» في تيك توك',
      en: 'Second place, classical Arabic category, Sawt Watnak season five, Beit Al-Aila platform on TikTok',
    },
  },
  {
    type: 'qualification',
    text: { ar: 'دبلومة TOT من مؤسسة راديو الإذاعة للتدريب', en: 'TOT diploma, Radio Al-Izaa’a training institute' },
  },
  {
    type: 'experience',
    text: { ar: 'مدرّب سابق في راديو الإذاعة', en: 'Former trainer at Radio Al-Izaa’a' },
  },
  {
    type: 'experience',
    text: {
      ar: 'مدرّب بقسم الإلقاء الوجداني في مجموعة الصقر للإبداع',
      en: 'Trainer in the Emotional Recitation Department, Al-Sakr Creativity Group',
    },
  },
];

export const achievementTypeLabel: Record<Achievement['type'], Localized> = {
  award: { ar: 'جائزة', en: 'Award' },
  qualification: { ar: 'مؤهّل', en: 'Qualification' },
  experience: { ar: 'خبرة', en: 'Experience' },
};
