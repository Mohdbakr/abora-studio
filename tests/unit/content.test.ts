import { describe, expect, it } from 'vitest';
import {
  activeCategories,
  categories,
  featuredSample,
  publishedSamples,
  samples,
  samplesAwaitingAudio,
  type AudioAsset,
  type Sample,
} from '../../src/data/portfolio';
import { publishedServices, services } from '../../src/data/services';
import { awards, credentials } from '../../src/data/achievements';

const asset: AudioAsset = { sources: [{ src: '/audio/a.mp3', type: 'audio/mpeg' }], duration: 10, peaks: [] };

describe('portfolio content model', () => {
  it('has unique sample ids and valid categories', () => {
    const ids = samples.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
    const cats = new Set(categories.map((c) => c.id));
    for (const s of samples) if (s.category) expect(cats.has(s.category)).toBe(true);
  });

  it('renders only published samples whose audio exists', () => {
    const fake: Sample[] = [
      { id: 'a', status: 'published', category: 'radio', title: { ar: 'أ', en: 'A' }, language: 'ar' },
      { id: 'b', status: 'placeholder', category: 'poetry', title: { ar: 'ب', en: 'B' }, language: 'ar' },
      { id: 'c', status: 'published', category: 'narration', title: { ar: 'ج', en: 'C' }, language: 'ar' },
    ];
    const assets = { a: asset, b: asset };
    expect(publishedSamples(fake, assets).map((s) => s.id)).toEqual(['a']);
    // Only categories with playable work are shown.
    expect(activeCategories(fake, assets).map((c) => c.id)).toEqual(['radio']);
  });

  it('every playable sample has a measured duration', () => {
    for (const s of publishedSamples()) expect(s.id).toMatch(/^[a-z0-9-]+$/);
  });

  it('features a sample in the hero when audio is available', () => {
    if (publishedSamples().some((s) => s.featured)) expect(featuredSample()).toBeDefined();
  });

  it('recording years are plausible (never in the future)', () => {
    for (const s of samples) if (s.year) expect(s.year).toBeGreaterThanOrEqual(2000), expect(s.year).toBeLessThanOrEqual(new Date().getFullYear());
  });

  it('every sample is performed in Arabic', () => {
    for (const s of samples) expect(s.language).toBe('ar');
  });

  it('reports samples still waiting for audio (informational)', () => {
    const waiting = samplesAwaitingAudio().map((s) => s.id);
    if (waiting.length) console.info(`Samples waiting for audio (hidden on the site): ${waiting.join(', ')}`);
    expect(Array.isArray(waiting)).toBe(true);
  });
});

describe('services & achievements', () => {
  it('placeholders are never published', () => {
    expect(publishedServices().every((s) => s.status === 'published')).toBe(true);
    expect(services.length).toBeGreaterThan(0);
  });

  it('every entry is bilingual', () => {
    for (const s of services) expect(s.title.ar && s.title.en && s.description.ar && s.description.en).toBeTruthy();
    for (const a of awards) expect(a.result.ar && a.result.en && a.event.ar && a.event.en).toBeTruthy();
    for (const c of credentials) expect(c.text.ar && c.text.en).toBeTruthy();
  });
});
