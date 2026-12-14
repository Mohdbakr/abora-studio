/**
 * "Beyond the voice": what a client can rely on when working with Ahmed.
 * Each point is stated on his own profile (captured 2026-12-14) or demonstrated
 * by his recordings. Do not add a capability (remote sessions, delivery formats,
 * revisions, mixing) until Ahmed confirms he offers it.
 * Only 'published' entries render; the section and its nav link disappear when none are.
 */
import type { Localized } from './portfolio';

export interface Service {
  id: string;
  status: 'published' | 'placeholder';
  title: Localized;
  description: Localized;
  /** Secondary technical note, shown small. */
  detail?: Localized;
}

export const services: readonly Service[] = [
  {
    id: 'performance',
    status: 'published',
    title: { ar: 'أداء صوتي عربي', en: 'Arabic voice performance' },
    description: {
      ar: 'بالفصحى وبالعامية المصرية: تعليق وثائقي وترويجي، وعمل إذاعي، وسرد وحكايات، وإلقاء شعري، ودعاء. وكل ما تسمعه في هذه الصفحة بصوت أحمد نفسه.',
      en: 'In Modern Standard Arabic and Egyptian colloquial: documentary and promo voice-over, radio, narration and storytelling, poetry and supplication. Every sample on this page is Ahmed’s own voice.',
    },
  },
  {
    id: 'recording',
    status: 'published',
    title: { ar: 'تسجيل بمعدّاته الخاصة', en: 'Recorded on his own setup' },
    description: {
      ar: 'يسجّل أحمد بمعدّاته الخاصة. اذكر في رسالتك طريقة التسجيل وشكل الملفات التي يحتاجها مشروعك، ليتّفق معك عليها.',
      en: 'Ahmed records on his own equipment. Tell him in your brief how you need the session run and the files delivered, and agree it with him directly.',
    },
    detail: { ar: 'ميكروفون وواجهة صوتية من Maono', en: 'Maono microphone and audio interface' },
  },
  {
    id: 'audio-engineering',
    status: 'published',
    title: { ar: 'خبرة في الهندسة الصوتية', en: 'Audio engineering background' },
    description: {
      ar: 'إلى جانب الأداء، يعمل أحمد في الهندسة الصوتية. إن احتاج مشروعك إلى تجهيز التسجيل الصوتي بعد الأداء، فاذكر ذلك في رسالتك.',
      en: 'Alongside performance, Ahmed works in audio engineering. If your project needs the voice track prepared after the session, mention it in your brief.',
    },
  },
  {
    id: 'direct',
    status: 'published',
    title: { ar: 'تعامل مباشر مع أحمد', en: 'You work with Ahmed directly' },
    description: {
      ar: 'رسالتك تصل إلى أحمد نفسه، وهو من يتّفق معك على التفاصيل ويؤدّي العمل بصوته.',
      en: 'Your message reaches Ahmed himself. He agrees the details with you and performs the work in his own voice.',
    },
  },
];

export const publishedServices = (list: readonly Service[] = services) =>
  list.filter((s) => s.status === 'published');
