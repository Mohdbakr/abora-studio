/**
 * Ahmed's areas of work. Each one is demonstrated by his own recordings or
 * stated on his own profile (captured 2026-12-14). Only 'published' entries render;
 * the Services section and its nav link disappear when none are published.
 */
import type { Localized } from './portfolio';

export interface Service {
  id: string;
  status: 'published' | 'placeholder';
  title: Localized;
  description: Localized;
}

export const services: readonly Service[] = [
  {
    id: 'poetry',
    status: 'published',
    title: { ar: 'الإلقاء الشعري', en: 'Poetry recitation' },
    description: {
      ar: 'إلقاء يُبرز إيقاع الأبيات ويحمل معناها وإحساسها إلى المستمع.',
      en: 'Recitation that brings out the rhythm of the verse and carries its meaning and feeling.',
    },
  },
  {
    id: 'narration',
    status: 'published',
    title: { ar: 'السرد والحكايات', en: 'Narration & storytelling' },
    description: {
      ar: 'سرد روائي وحكايات للأطفال، بنبرة تتبع المشهد وتتصاعد معه.',
      en: 'Novel narration and children’s stories, with a tone that follows the scene as it builds.',
    },
  },
  {
    id: 'documentary-promo',
    status: 'published',
    title: { ar: 'التعليق الوثائقي والترويجي', en: 'Documentary & promo voice-over' },
    description: {
      ar: 'تعليق وثائقي بالفصحى، وبرومو ترويجي بالعامية المصرية.',
      en: 'Documentary voice-over in Modern Standard Arabic and promotional voice-over in Egyptian colloquial.',
    },
  },
  {
    id: 'radio',
    status: 'published',
    title: { ar: 'العمل الإذاعي', en: 'Radio work' },
    description: {
      ar: 'إعلانات إذاعية، ومقدّمات البرامج، والمواجيز الإخبارية.',
      en: 'Radio ads, programme intros and news bulletins.',
    },
  },
  {
    id: 'supplication',
    status: 'published',
    title: { ar: 'الدعاء', en: 'Supplication (du’a)' },
    description: {
      ar: 'أداء هادئ وكامل للأدعية بالفصحى.',
      en: 'Calm, complete supplications in Modern Standard Arabic.',
    },
  },
  {
    id: 'audio-engineering',
    status: 'published',
    title: { ar: 'الهندسة الصوتية', en: 'Audio engineering' },
    description: {
      ar: 'إلى جانب الأداء، يعمل أحمد في الهندسة الصوتية، ويسجّل بميكروفون وواجهة صوتية من Maono.',
      en: 'Alongside performance, Ahmed works in audio engineering and records on a Maono microphone and audio interface.',
    },
  },
];

export const publishedServices = (list: readonly Service[] = services) =>
  list.filter((s) => s.status === 'published');
