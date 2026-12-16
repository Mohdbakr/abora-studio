/**
 * Achievements, training and teaching: from Ahmed's own profile page
 * (captured 2026-12-14). Add only what Ahmed has published or confirmed.
 * Leave a field out rather than guess it (organiser, year, edition, evidence).
 */
import type { ImageMetadata } from 'astro';
import type { Localized } from './portfolio';
import bestPresenterPhoto from '../assets/images/evidence/best-presenter-2025.jpg';
import goldenVoiceCertificate from '../assets/images/evidence/golden-voice-certificate-2026.jpg';
import sawtWatnakCertificate from '../assets/images/evidence/sawt-watnak-certificate.jpg';
import alSakrMembershipCard from '../assets/images/evidence/al-sakr-membership.jpg';
import onAirBestCoachCertificate from '../assets/images/evidence/on-air-best-coach-certificate.jpg';

/** A supporting photo (certificate, trophy, card), shown as a thumbnail that opens larger. */
export interface EvidencePhoto {
  src: ImageMetadata;
  alt: Localized;
}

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
  photo?: EvidencePhoto;
  /** A short clarification shown under the entry. */
  note?: Localized;
}

export interface Credential {
  /** training = training Ahmed received; teaching = training Ahmed delivered. */
  type: 'training' | 'teaching' | 'membership';
  text: Localized;
  evidence?: string;
  photo?: EvidencePhoto;
}

export const awards: readonly Award[] = [
  {
    result: { ar: 'المركز الثاني', en: 'Second place' },
    event: { ar: 'مسابقة جولدن فويس', en: 'Golden Voice competition' },
    category: { ar: 'فئة اللون الوثائقي', en: 'Documentary category' },
    // Organiser and month as printed on the certificate.
    organiser: { ar: 'أكاديمية جولدن فويس', en: 'Golden Voice Academy' },
    date: { ar: 'أغسطس ٢٠٢٦', en: 'August 2026' },
    // Ahmed Saleh is his legal name; Ahmed Bakr (his middle name) is his professional name.
    // Confirmed by Bakr 2026-12-14. Published as issued, with this note.
    photo: {
      src: goldenVoiceCertificate,
      alt: {
        ar: 'شهادة أكاديمية جولدن فويس بالمركز الثاني في مسابقة التعليق الصوتي، أغسطس ٢٠٢٦، صادرة باسمه الرسمي Ahmed Saleh',
        en: 'Golden Voice Academy certificate for second place in the voice-over competition, August 2026, issued under his legal name, Ahmed Saleh',
      },
    },
    note: {
      ar: 'صدرت الشهادة باسمه الرسمي Ahmed Saleh، و«أحمد بكر» هو اسمه الفني.',
      en: 'The certificate carries his legal name, Ahmed Saleh. Ahmed Bakr is his professional name.',
    },
  },
  {
    result: { ar: 'المركز الأول', en: 'First place' },
    event: { ar: 'مسابقة المذيع الأفضل', en: 'Best Presenter competition' },
    edition: { ar: 'الدورة الخامسة', en: 'Fifth edition' },
    date: { ar: 'أكتوبر ٢٠٢٥', en: 'October 2025' },
    photo: {
      src: bestPresenterPhoto,
      alt: {
        ar: 'أحمد بكر على المسرح يرفع كأس مسابقة المذيع الأفضل ٢٠٢٥ ويحمل شهادة المركز الأول',
        en: 'Ahmed Bakr on stage raising the Best Presenter 2025 trophy and holding his first-place certificate',
      },
    },
  },
  {
    result: { ar: 'المركز الثاني', en: 'Second place' },
    event: { ar: 'مسابقة «صوت وطنك»', en: 'Sawt Watnak (“Your Homeland’s Voice”)' },
    category: { ar: 'فئة الفصيح', en: 'Classical Arabic category' },
    edition: { ar: 'الموسم الخامس', en: 'Season five' },
    organiser: { ar: 'منصة «بيت العيلة» على تيك توك', en: 'Beit Al-Aila, on TikTok' },
    photo: {
      src: sawtWatnakCertificate,
      alt: {
        ar: 'شهادة شكر وتقدير من منصة بيت العيلة لأحمد بكر من مصر، بالمركز الثاني فصيح في مسابقة صوت وطنك، الموسم الخامس',
        en: 'Beit Al-Aila certificate of appreciation to Ahmed Bakr of Egypt, second place in Classical Arabic, Sawt Watnak competition, season five',
      },
    },
  },
];

export const credentials: readonly Credential[] = [
  {
    type: 'training',
    text: {
      ar: 'دبلومة TOT (إعداد المدرّبين) من مؤسسة راديو الإذاعة للتدريب',
      en: 'TOT (Training of Trainers) diploma, Radio Al-Izaa’a training institute',
    },
    // Added at Bakr's request (2026-12-16). Caption states only what the certificate prints.
    photo: {
      src: onAirBestCoachCertificate,
      alt: {
        ar: 'شهادة تكريم من أكاديمية أون إير للفنون والتدريب لأحمد بكر بالمركز الرابع في مسابقة الكوتش الأفضل، من ١ ديسمبر ٢٠٢٥ إلى ١٥ يناير ٢٠٢٦',
        en: 'On Air Academy for Arts & Training certificate honouring Ahmed Bakr for fourth place in the Best Coach competition, 1 December 2025 to 15 January 2026',
      },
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
  {
    // From his membership card (issued 2026-11-01, valid to 2027-11-01).
    // The card's QR code and membership number are cropped out of the published photo.
    type: 'membership',
    text: {
      ar: 'عضو في مجموعة الصقر للإبداع، وعضويته سارية حتى نوفمبر ٢٠٢٧',
      en: 'Member of Al-Sakr Creativity Group, membership valid to November 2027',
    },
    photo: {
      src: alSakrMembershipCard,
      alt: {
        ar: 'بطاقة عضوية أحمد بكر في مجموعة الصقر للإبداع',
        en: 'Ahmed Bakr’s Al-Sakr Creativity Group membership card',
      },
    },
  },
];

export const credentialTypeLabel: Record<Credential['type'], Localized> = {
  training: { ar: 'تدريب حصل عليه', en: 'Professional training' },
  teaching: { ar: 'تدريب قدّمه', en: 'Training delivered' },
  membership: { ar: 'عضوية', en: 'Membership' },
};

export const awardFieldLabel = {
  category: { ar: 'الفئة', en: 'Category' },
  edition: { ar: 'الدورة', en: 'Edition' },
  organiser: { ar: 'الجهة', en: 'Organiser' },
  date: { ar: 'التاريخ', en: 'Date' },
} as const satisfies Record<string, Localized>;
