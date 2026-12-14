/**
 * Portfolio content model.
 *
 * Add a recording in three steps (details in README → "Adding audio samples"):
 *   1. Drop the master file in `audio-src/` and run `npm run audio`.
 *      This writes web-ready MP3s to `public/audio/` and real durations and
 *      waveform peaks to `src/data/audio-manifest.json`.
 *   2. Add an entry to `samples` below with `status: 'published'`.
 *   3. Commit. Categories without a published sample never render.
 *
 * Nothing in this file may be invented: no made-up clients, credits or durations.
 */
import manifest from './audio-manifest.json';

export type Localized = { ar: string; en: string };

export type CategoryId =
  | 'commercials'
  | 'voice-over'
  | 'documentary'
  | 'storytelling'
  | 'dubbing'
  | 'broadcast'
  | 'educational';

export interface Category {
  id: CategoryId;
  label: Localized;
}

export const categories: readonly Category[] = [
  { id: 'commercials', label: { ar: 'الإعلانات التجارية', en: 'Commercials' } },
  { id: 'voice-over', label: { ar: 'التعليق الصوتي', en: 'Voice-over' } },
  { id: 'documentary', label: { ar: 'الأفلام الوثائقية', en: 'Documentaries' } },
  { id: 'storytelling', label: { ar: 'السرد القصصي', en: 'Storytelling' } },
  { id: 'dubbing', label: { ar: 'الدوبلاج والأداء الصوتي', en: 'Dubbing & Character Performance' } },
  { id: 'broadcast', label: { ar: 'البث الإذاعي والتلفزيوني', en: 'Radio & Broadcasting' } },
  { id: 'educational', label: { ar: 'المحتوى التعليمي', en: 'Educational Content' } },
];

export interface Sample {
  /** Stable slug; also the audio file base name in public/audio/. */
  id: string;
  /** 'placeholder' entries are never rendered on the public site. */
  status: 'published' | 'placeholder';
  /** Leave out until the kind of work is confirmed; uncategorised samples show no category label. */
  category?: CategoryId;
  /** Featured in the hero player. Only the first featured, published sample is used. */
  featured?: boolean;
  title: Localized;
  description?: Localized;
  /** Language of the performance. Ahmed's verified performance language is Arabic. */
  language: 'ar';
  /** Optional dialect / register, only as confirmed by Ahmed (e.g. Modern Standard Arabic). */
  delivery?: Localized;
  /** Client or project credit. Only with the client's approval. */
  credit?: Localized;
}

export const samples: readonly Sample[] = [
  {
    // Supplied by Bakr on 2026-12-14 (84.9 s). Title, category and description
    // are generic until Ahmed confirms what the recording is.
    id: 'voice-sample-01',
    status: 'published',
    featured: true,
    title: { ar: 'نموذج من صوت أحمد', en: 'A sample of Ahmed’s voice' },
    language: 'ar',
  },
  // TODO(Ahmed): add more recordings; this entry shows the full shape and never renders.
  {
    id: 'sample-placeholder',
    status: 'placeholder',
    category: 'voice-over',
    title: { ar: 'عنوان النموذج', en: 'Sample title' },
    description: { ar: 'وصف قصير للنموذج.', en: 'Short description of the sample.' },
    language: 'ar',
  },
];

export interface AudioAsset {
  sources: { src: string; type: string }[];
  /** Seconds, measured from the actual file by scripts/prepare-audio.mjs. */
  duration: number;
  /** Normalised 0–1 peak amplitudes measured from the actual file. */
  peaks: number[];
}

const audioManifest = manifest as Record<string, AudioAsset>;

export function audioFor(id: string): AudioAsset | undefined {
  return audioManifest[id];
}

export function publishedSamples(list: readonly Sample[] = samples): Sample[] {
  return list.filter((s) => s.status === 'published');
}

/** The sample played from the hero, if any. */
export function featuredSample(list: readonly Sample[] = samples): Sample | undefined {
  return publishedSamples(list).find((s) => s.featured && audioFor(s.id));
}

/** Categories that actually contain published work, in their canonical order. */
export function activeCategories(list: readonly Sample[] = samples): Category[] {
  const used = new Set(publishedSamples(list).map((s) => s.category).filter(Boolean));
  return categories.filter((c) => used.has(c.id));
}
