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

/**
 * Category groups for clients browsing by the kind of work they need.
 * Every published recording must sit in one of these (Bakr's brief, 2026-12-14).
 */
export type CategoryId = 'commercial' | 'documentary' | 'narration' | 'poetry' | 'radio' | 'news' | 'children' | 'religious';

export interface Category {
  id: CategoryId;
  label: Localized;
}

export const categories: readonly Category[] = [
  { id: 'commercial', label: { ar: 'إعلانات وترويج', en: 'Commercial & advertising' } },
  { id: 'documentary', label: { ar: 'تعليق وثائقي', en: 'Documentary' } },
  { id: 'narration', label: { ar: 'سرد أدبي', en: 'Literary narration' } },
  { id: 'poetry', label: { ar: 'شعر وإلقاء', en: 'Poetry & recitation' } },
  { id: 'radio', label: { ar: 'إذاعة وتقديم', en: 'Radio & broadcasting' } },
  { id: 'news', label: { ar: 'أخبار ومحتوى معلوماتي', en: 'News & information' } },
  { id: 'children', label: { ar: 'حكايات الأطفال', en: 'Children’s stories' } },
  { id: 'religious', label: { ar: 'ديني وروحاني', en: 'Religious & inspirational' } },
];

/** Variety of Arabic, only where stated on Ahmed's profile or confirmed by him. */
export type VarietyId = 'msa' | 'egyptian';
export const varieties: readonly { id: VarietyId; label: Localized }[] = [
  { id: 'msa', label: { ar: 'الفصحى', en: 'Modern Standard Arabic' } },
  { id: 'egyptian', label: { ar: 'العامية المصرية', en: 'Egyptian colloquial Arabic' } },
];

/**
 * What kind of recording this is. Only set when the facts support it:
 *   demo          a voice sample recorded to showcase Ahmed's voice
 *   personal      an independent performance
 *   commissioned  recorded for a client
 *   published     broadcast or publicly published
 *   competition   recorded as an entry in a voice or presenting competition
 */
export type RecordingType = 'demo' | 'personal' | 'commissioned' | 'published' | 'competition';
export const recordingTypeLabel: Record<RecordingType, Localized> = {
  demo: { ar: 'نموذج صوتي', en: 'Voice demo' },
  personal: { ar: 'أداء شخصي', en: 'Personal performance' },
  commissioned: { ar: 'عمل بتكليف', en: 'Commissioned work' },
  published: { ar: 'عمل منشور', en: 'Published work' },
  competition: { ar: 'مشاركة في مسابقة', en: 'Competition entry' },
};

export interface Sample {
  /** Stable slug; also the audio file base name in public/audio/. */
  id: string;
  /** 'placeholder' entries are never rendered on the public site. */
  status: 'published' | 'placeholder';
  /** Leave out until the kind of work is confirmed; uncategorised samples show no category label. */
  category?: CategoryId;
  /** Hero player priority (1 = first choice). The best-ranked sample with audio is used. */
  featured?: number;
  /** The specific kind of piece, e.g. "Novel narration". */
  kind?: Localized;
  title: Localized;
  description?: Localized;
  /** Language of the performance. Ahmed's verified performance language is Arabic. */
  language: 'ar';
  /** Variety of Arabic, only as stated on Ahmed's profile or confirmed by him. */
  variety?: VarietyId;
  /** Voice style, only where Ahmed's own description states it. */
  style?: Localized;
  /** Text / source: the author, poem or script performed. Never a client. */
  source?: Localized;
  /** Client / production: the organisation the recording was made for or with. */
  production?: Localized;
  /** Kind of recording, only where verified (see RecordingType). */
  recordingType?: RecordingType;
  /** Year recorded, as confirmed by Ahmed. */
  year?: number;
  /** The kind of production this performance suits (not where this recording was used). */
  use?: Localized;
}

/**
 * Samples. A 'published' sample appears on the site as soon as its audio file
 * exists in the manifest (run `npm run audio`); until then it stays hidden.
 * Titles, descriptions, sources and productions are from Ahmed's profile page,
 * reviewed and completed by Ahmed in his reply to the portfolio review form
 * (email of 2026-12-15, copy in project files portfolio-forms/ahmed-reply/).
 * Where his text source and client were the same organisation, only the
 * production line is shown. The "profile asset" comment names the file on
 * his profile page, to match downloads.
 */
export const samples: readonly Sample[] = [
  {
    // profile asset F35TBX6R.mp3 (1:18)
    id: 'novel-dar-al-fasiqeen',
    status: 'published',
    category: 'narration',
    kind: { ar: 'سرد روائي', en: 'Novel narration' },
    title: { ar: 'سأريكم دار الفاسقين', en: 'Sa’areekum Dar Al-Fasiqeen' },
    description: {
      ar: 'سرد بالفصحى، بنبرة متحفّظة تتصاعد مع المشهد.',
      en: 'Narration in Modern Standard Arabic, with a restrained tone that builds with the scene.',
    },
    language: 'ar',
    variety: 'msa',
    style: { ar: 'متحفّظ يتصاعد مع المشهد', en: 'Restrained, building with the scene' },
    source: { ar: 'محمد صادق', en: 'Mohamed Sadek' },
    production: { ar: 'منصة جولدن فويس', en: 'Golden Voice platform' },
    year: 2026,
    use: { ar: 'الكتب الصوتية والسرد الروائي', en: 'Audiobooks and novel narration' },
  },
  {
    // profile asset 6A3FABHG.mp3 (0:51)
    id: 'poem-al-samt-qatal',
    status: 'published',
    category: 'poetry',
    kind: { ar: 'إلقاء شعري', en: 'Poetry recitation' },
    title: { ar: 'الصمت قتل', en: 'Al-Samt Qatal (Silence Kills)' },
    description: {
      ar: 'مقتطف من مطلع القصيدة، بإلقاء درامي يبرز إيقاع الأبيات.',
      en: 'An excerpt from the poem’s opening, delivered dramatically to bring out the rhythm of the verses.',
    },
    language: 'ar',
    variety: 'msa',
    style: { ar: 'درامي', en: 'Dramatic' },
    source: { ar: 'قصيدة للشاعر أحمد جنيدو', en: 'Poem by Ahmed Juneidu' },
    production: { ar: 'لصالح الشاعر نفسه', en: 'For the poet himself' },
    year: 2026,
    use: { ar: 'الأمسيات والتسجيلات الشعرية', en: 'Poetry evenings and recordings' },
  },
  {
    // profile asset 2BEFCMZR.mp3 (0:32)
    id: 'promo-al-sakr',
    status: 'published',
    category: 'commercial',
    kind: { ar: 'تعليق صوتي ترويجي', en: 'Promotional voice-over' },
    title: { ar: 'برومو الصقر', en: 'Al-Sakr Promo' },
    description: {
      ar: 'مقتطف بالعامية المصرية يفتتح بفكرة الموهبة وكيف تترك أثرًا.',
      en: 'An Egyptian colloquial excerpt opening with the idea of talent and the mark it leaves.',
    },
    language: 'ar',
    variety: 'egyptian',
    style: { ar: 'إلقاء ترويجي بنبرة مذيع', en: 'Promotional read in a broadcaster’s tone' },
    production: { ar: 'مجموعة الصقر للإبداع', en: 'Al-Sakr Creativity Group' },
    // The original promo was published; this is an excerpt from it.
    recordingType: 'published',
    year: 2026,
    use: { ar: 'الفيديوهات الترويجية والتعريفية', en: 'Promotional and explainer videos' },
  },
  {
    // profile asset HEFUNDTI.mp3 (0:49). Featured first on Ahmed's own profile.
    id: 'documentary-stellar-death',
    status: 'published',
    featured: 2,
    category: 'documentary',
    kind: { ar: 'تعليق صوتي وثائقي', en: 'Documentary voice-over' },
    title: { ar: 'الموت النجمي', en: 'The Death of a Star' },
    description: {
      ar: 'مقتطف وثائقي بالفصحى يشرح دورة حياة النجوم: نهاية ثم بداية.',
      en: 'A Modern Standard Arabic documentary excerpt on the life cycle of stars: an ending, then a beginning.',
    },
    language: 'ar',
    variety: 'msa',
    style: { ar: 'وثائقي', en: 'Documentary' },
    source: { ar: 'محمد صادق', en: 'Mohamed Sadek' },
    production: { ar: 'مسابقة اللون الوثائقي، جولدن فويس', en: 'Golden Voice documentary competition' },
    recordingType: 'competition',
    // Ahmed's form said "2060"; Bakr confirmed 2026 on 2026-12-16.
    year: 2026,
    use: { ar: 'الأفلام والمقاطع الوثائقية', en: 'Documentary films and clips' },
  },
  {
    // profile asset H6BYDWSH.mp3 (0:29)
    id: 'radio-ad-meeza-al-sakr',
    status: 'published',
    category: 'commercial',
    kind: { ar: 'إعلان إذاعي', en: 'Radio ad' },
    title: { ar: 'إعلان إذاعي لراديو ميزة الصقر', en: 'Meeza Al-Sakr radio ad' },
    description: {
      ar: 'إعلان كامل بالعامية المصرية عن عودة الإذاعة، بالموسيقى المصاحبة.',
      en: 'A complete Egyptian colloquial ad for the station’s return, with its original music.',
    },
    language: 'ar',
    variety: 'egyptian',
    style: { ar: 'أداء إعلاني حيوي', en: 'Lively ad read' },
    production: { ar: 'راديو ميزة الصقر', en: 'Meeza Al-Sakr Radio' },
    // Published by the station's page.
    recordingType: 'published',
    year: 2026,
    use: { ar: 'الإعلانات والفواصل الإذاعية', en: 'Radio ads and spots' },
  },
  {
    // profile asset QX7SEP4R.mp3 (0:27)
    id: 'kids-donkey-and-tiger',
    status: 'published',
    category: 'children',
    kind: { ar: 'حكاية للأطفال', en: 'Children’s story' },
    title: { ar: 'حكاية الحمار والنمر', en: 'The Donkey and the Tiger' },
    description: {
      ar: 'مقتطف من بداية الحكاية بالعامية المصرية، مع خلفية موسيقية هادئة.',
      en: 'The opening of the tale in Egyptian colloquial, over a gentle music bed.',
    },
    language: 'ar',
    variety: 'egyptian',
    style: { ar: 'حكائي', en: 'Storytelling' },
    production: { ar: 'مسابقة أفضل مذيع، راديو الإذاعة', en: 'Best Presenter competition, Radio Al-Izaa’a' },
    recordingType: 'competition',
    year: 2025,
    use: { ar: 'حكايات الأطفال الصوتية', en: 'Children’s audio stories' },
  },
  {
    // profile asset HQ5BW3XD.mp3 (1:54)
    id: 'radio-show-my-son-and-i',
    status: 'published',
    category: 'radio',
    kind: { ar: 'برنامج إذاعي', en: 'Radio program' },
    title: { ar: 'أنا وابني كبرنا سوا', en: 'My Son and I Grew Up Together' },
    description: {
      ar: 'مقدمة البرنامج ومقتطف من حلقة «ابني مش أنا... ولا نسخة مني» بالعامية المصرية، مع موسيقى هادئة.',
      en: 'The show’s intro and an excerpt from the episode “My son isn’t me… or a copy of me,” in Egyptian colloquial with gentle music.',
    },
    language: 'ar',
    variety: 'egyptian',
    source: { ar: 'من تأليف أحمد بكر', en: 'Written by Ahmed Bakr' },
    production: { ar: 'راديو الإذاعة', en: 'Radio Al-Izaa’a' },
    year: 2025,
    use: { ar: 'البرامج الإذاعية والبرامج الصوتية', en: 'Radio shows and podcasts' },
  },
  {
    // profile asset 6ETVELAN.mp3 (1:32)
    id: 'news-bulletin',
    status: 'published',
    category: 'news',
    kind: { ar: 'موجز إخباري', en: 'News bulletin' },
    title: { ar: 'موجز لأهم الأنباء', en: 'Top News Bulletin' },
    description: {
      ar: 'موجز إخباري كامل بالفصحى من غير موسيقى: تحية، وأربعة أخبار في السياسة والاقتصاد والثقافة والرياضة، وخاتمة باسم أحمد.',
      en: 'A full Modern Standard Arabic bulletin with no music: a greeting, four stories across politics, economy, culture and sports, and a sign-off in Ahmed’s name.',
    },
    language: 'ar',
    variety: 'msa',
    style: { ar: 'إلقاء إخباري بنبرة مذيع', en: 'News read in a broadcaster’s tone' },
    // "On Air" in the recording is Radio Al-Izaa'a, per Ahmed.
    production: { ar: 'مسابقة أفضل مذيع، راديو الإذاعة', en: 'Best Presenter competition, Radio Al-Izaa’a' },
    recordingType: 'competition',
    year: 2025,
    use: { ar: 'نشرات الأخبار والمواجيز الإذاعية', en: 'News bulletins and radio briefs' },
  },
  {
    // profile asset MZ5AAPWM.mp3 (1:40)
    id: 'dua-al-sahar',
    status: 'published',
    category: 'religious',
    kind: { ar: 'دعاء', en: 'Islamic supplication (du’a)' },
    title: { ar: 'دعاء السَّحَر', en: 'Dua Al-Sahar' },
    description: {
      ar: 'دعاء كامل بالفصحى بأداء هادئ، من تسجيل منشور على صفحة زاد الصقر الإسلامية.',
      en: 'A complete supplication in Modern Standard Arabic, calmly delivered; from a recording published on the Zad Al-Sakr Islamic page.',
    },
    language: 'ar',
    variety: 'msa',
    style: { ar: 'هادئ', en: 'Calm' },
    // Published on the Zad Al-Sakr Islamic page, per Ahmed's profile.
    recordingType: 'published',
    production: { ar: 'زاد الصقر الإسلامية', en: 'Zad Al-Sakr Islamic' },
    year: 2026,
    use: { ar: 'المحتوى الديني والتعبّدي', en: 'Religious and devotional content' },
  },
  {
    // Supplied in the project thread on 2026-12-14 (84.9 s); title and category
    // confirmed by Bakr the same day, with the request to feature it in the hero.
    id: 'documentary-hyenas',
    status: 'published',
    featured: 1,
    category: 'documentary',
    kind: { ar: 'تعليق صوتي وثائقي', en: 'Documentary voice-over' },
    title: { ar: 'الضباع', en: 'Hyenas' },
    description: {
      ar: 'تعليق وثائقي بالفصحى عن الضباع.',
      en: 'Modern Standard Arabic documentary narration about hyenas.',
    },
    language: 'ar',
    variety: 'msa',
    style: { ar: 'وثائقي', en: 'Documentary' },
    source: { ar: 'محمد صادق', en: 'Mohamed Sadek' },
    production: { ar: 'مسابقة اللون الوثائقي، جولدن فويس', en: 'Golden Voice documentary competition' },
    recordingType: 'competition',
    year: 2026,
    use: { ar: 'الأفلام الوثائقية عن الحياة البرية', en: 'Wildlife documentaries' },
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

/** Samples that are ready to show: published AND their audio has been prepared. */
export function publishedSamples(list: readonly Sample[] = samples, assets: Record<string, AudioAsset> = audioManifest): Sample[] {
  return list.filter((s) => s.status === 'published' && !!assets[s.id]);
}

/** Published entries still waiting for their audio file (reported by tests, never rendered). */
export function samplesAwaitingAudio(list: readonly Sample[] = samples): Sample[] {
  return list.filter((s) => s.status === 'published' && !audioManifest[s.id]);
}

/** The sample played from the hero: the best-ranked featured sample that has audio. */
export function featuredSample(list: readonly Sample[] = samples): Sample | undefined {
  return publishedSamples(list)
    .filter((s) => s.featured)
    .sort((a, b) => (a.featured ?? 99) - (b.featured ?? 99))[0];
}

/** Arabic varieties that actually appear in playable work, in canonical order. */
export function activeVarieties(list: readonly Sample[] = samples, assets: Record<string, AudioAsset> = audioManifest) {
  const used = new Set(publishedSamples(list, assets).map((s) => s.variety).filter(Boolean));
  return varieties.filter((v) => used.has(v.id));
}

/** Categories that actually contain playable work, in their canonical order. */
export function activeCategories(list: readonly Sample[] = samples, assets: Record<string, AudioAsset> = audioManifest): Category[] {
  const used = new Set(publishedSamples(list, assets).map((s) => s.category).filter(Boolean));
  return categories.filter((c) => used.has(c.id));
}
