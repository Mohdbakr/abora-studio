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
    title: { ar: 'أداء صوتي بالعربية', en: 'Arabic voice performance' },
    description: {
      ar: 'بالفصحى والعامية المصرية، في التعليق الوثائقي والترويجي، والعمل الإذاعي، والسرد والحكي، والإلقاء الشعري، والدعاء. وكل العيّنات التي تسمعها هنا بصوت أحمد نفسه.',
      en: 'In Modern Standard Arabic and Egyptian colloquial: documentary and promo voice-over, radio, narration and storytelling, poetry and supplication. Every sample on this page is Ahmed’s own voice.',
    },
  },
  {
    id: 'recording',
    status: 'published',
    title: { ar: 'يسجّل بأدواته الخاصة', en: 'Recorded on his own setup' },
    description: {
      ar: 'يسجّل أحمد بأدواته الخاصة. اكتب في رسالتك كيف تريد جلسة التسجيل، وبأي صيغة تحتاج الملفات، ويتّفق معك عليها مباشرة.',
      en: 'Ahmed records on his own equipment. Tell him in your brief how you need the session run and the files delivered, and agree it with him directly.',
    },
    detail: { ar: 'ميكروفون وكارت صوت من Maono', en: 'Maono microphone and audio interface' },
  },
  {
    id: 'audio-engineering',
    status: 'published',
    title: { ar: 'خلفية في هندسة الصوت', en: 'Audio engineering background' },
    description: {
      ar: 'إلى جانب الأداء، يعمل أحمد في هندسة الصوت. فإن احتاج مشروعك إلى تجهيز الملف الصوتي بعد التسجيل، اذكر ذلك في رسالتك.',
      en: 'Alongside performance, Ahmed works in audio engineering. If your project needs the voice track prepared after the session, mention it in your brief.',
    },
  },
  {
    id: 'direct',
    status: 'published',
    title: { ar: 'تتعامل مع أحمد مباشرة', en: 'You work with Ahmed directly' },
    description: {
      ar: 'رسالتك تصل إلى أحمد نفسه بلا وسيط؛ هو من يتّفق معك على التفاصيل، وهو من يؤدّي العمل بصوته.',
      en: 'Your message reaches Ahmed himself. He agrees the details with you and performs the work in his own voice.',
    },
  },
];

export const publishedServices = (list: readonly Service[] = services) =>
  list.filter((s) => s.status === 'published');
