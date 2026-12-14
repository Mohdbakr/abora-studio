/**
 * Achievements, training and teaching: from Ahmed's own profile page
 * (captured 2026-12-14). Add only what Ahmed has published or confirmed.
 * Leave a field out rather than guess it (organiser, year, edition, evidence).
 */
import type { Localized } from './portfolio';

export interface Award {
  /** Placement, e.g. "Second place". */
  result: Localized;
  /** Competition or event. */
  event: Localized;
  category?: Localized;
  edition?: Localized;
  /** Organiser or platform. */
  organiser?: Localized;
  /** Display date, already localised. */
  date?: Localized;
  /** Link to an official announcement or certificate, once Ahmed supplies one. */
  evidence?: string;
}

export interface Credential {
  /** training = training Ahmed received; teaching = training Ahmed delivered. */
  type: 'training' | 'teaching';
  text: Localized;
  evidence?: string;
}

export const awards: readonly Award[] = [
  {
    result: { ar: 'المركز الثاني', en: 'Second place' },
    event: { ar: 'مسابقة جولدين فويس', en: 'Golden Voice competition' },
    category: { ar: 'فئة اللون الوثائقي', en: 'Documentary category' },
    date: { ar: '٢٠٢٦', en: '2026' },
  },
  {
    result: { ar: 'المركز الأول', en: 'First place' },
    event: { ar: 'مسابقة المذيع الأفضل', en: 'Best Presenter competition' },
    date: { ar: 'أكتوبر ٢٠٢٥', en: 'October 2025' },
  },
  {
    result: { ar: 'المركز الثاني', en: 'Second place' },
    event: { ar: 'مسابقة «صوت وطنك»', en: 'Sawt Watnak (“Your Homeland’s Voice”)' },
    category: { ar: 'فئة الفصيح', en: 'Classical Arabic category' },
    edition: { ar: 'الموسم الخامس', en: 'Season five' },
    organiser: { ar: 'منصة «بيت العيلة» على تيك توك', en: 'Beit Al-Aila, on TikTok' },
  },
];

export const credentials: readonly Credential[] = [
  {
    type: 'training',
    text: {
      ar: 'دبلومة TOT (إعداد المدرّبين) من مؤسسة راديو الإذاعة للتدريب',
      en: 'TOT (Training of Trainers) diploma, Radio Al-Izaa’a training institute',
    },
  },
  {
    type: 'teaching',
    text: { ar: 'مدرّب سابق في راديو الإذاعة', en: 'Former trainer at Radio Al-Izaa’a' },
  },
  {
    type: 'teaching',
    text: {
      ar: 'مدرّب بقسم الإلقاء الوجداني في مجموعة الصقر للإبداع',
      en: 'Trainer in the Emotional Recitation Department, Al-Sakr Creativity Group',
    },
  },
];

export const credentialTypeLabel: Record<Credential['type'], Localized> = {
  training: { ar: 'تدريب حصل عليه', en: 'Professional training' },
  teaching: { ar: 'تدريب قدّمه', en: 'Training delivered' },
};

export const awardFieldLabel = {
  category: { ar: 'الفئة', en: 'Category' },
  edition: { ar: 'الدورة', en: 'Edition' },
  organiser: { ar: 'الجهة', en: 'Organiser' },
  date: { ar: 'التاريخ', en: 'Date' },
} as const satisfies Record<string, Localized>;
