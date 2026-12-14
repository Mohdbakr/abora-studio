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
      ar: 'أؤدّي بالفصحى والعامية المصرية: الإعلانات، والتعليق الوثائقي، والسرد الأدبي وحكايات الأطفال، والإلقاء الشعري، والتقديم الإذاعي والأخبار، والمحتوى الديني. وكل العيّنات التي تسمعها هنا بصوتي أنا.',
      en: 'I perform in Modern Standard Arabic and Egyptian colloquial: commercials, documentary, literary narration and children’s stories, poetry, radio presenting and news, and religious content. Every sample on this page is my own voice.',
    },
  },
  {
    // Bakr's brief (2026-12-14) lists "audio recording and production" among Ahmed's capabilities.
    // Delivery formats, turnaround, revisions and remote/directed sessions are still unconfirmed: don't add them.
    id: 'recording',
    status: 'published',
    title: { ar: 'تسجيل وإنتاج صوتي', en: 'Recording and production' },
    description: {
      ar: 'أسجّل بأدواتي الخاصة، وبحكم عملي في هندسة الصوت أتولّى إنتاج التسجيل الصوتي حتى يخرج جاهزًا لمشروعك. اكتب لي في رسالتك كيف تريد جلسة التسجيل، وبأي صيغة تحتاج الملفات، ونتّفق عليها معًا.',
      en: 'I record on my own setup and, with my background in audio engineering, handle the production of the voice track so it’s ready for your project. Tell me in your brief how you’d like the session run and which file formats you need, and we’ll agree it together.',
    },
    detail: { ar: 'ميكروفون وكارت صوت من Maono', en: 'Maono microphone and audio interface' },
  },
  {
    id: 'direct',
    status: 'published',
    title: { ar: 'تتعامل معي مباشرة', en: 'You work with me directly' },
    description: {
      ar: 'رسالتك تصل إليّ أنا بلا وسيط؛ أتّفق معك على التفاصيل بنفسي، وأؤدّي العمل بصوتي.',
      en: 'Your message comes straight to me, with no go-between. I agree the details with you myself and perform the work in my own voice.',
    },
  },
];

export const publishedServices = (list: readonly Service[] = services) =>
  list.filter((s) => s.status === 'published');
