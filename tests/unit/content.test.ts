import { describe, expect, it } from 'vitest';
import { activeCategories, categories, publishedSamples, samples, type Sample } from '../../src/data/portfolio';
import { publishedServices, services } from '../../src/data/services';
import manifest from '../../src/data/audio-manifest.json';

describe('portfolio content model', () => {
  it('has unique sample ids and valid categories', () => {
    const ids = samples.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
    const cats = new Set(categories.map((c) => c.id));
    for (const s of samples) if (s.category) expect(cats.has(s.category)).toBe(true);
  });

  it('never publishes placeholders', () => {
    const fake: Sample[] = [
      { id: 'a', status: 'published', category: 'documentary', title: { ar: 'أ', en: 'A' }, language: 'ar' },
      { id: 'b', status: 'placeholder', category: 'commercials', title: { ar: 'ب', en: 'B' }, language: 'ar' },
    ];
    expect(publishedSamples(fake).map((s) => s.id)).toEqual(['a']);
    // Only categories with published work are shown.
    expect(activeCategories(fake).map((c) => c.id)).toEqual(['documentary']);
  });

  it('every published sample has a measured audio file', () => {
    const m = manifest as Record<string, { duration: number; sources: unknown[] }>;
    for (const s of publishedSamples()) {
      expect(m[s.id], `run "npm run audio" for ${s.id}`).toBeDefined();
      expect(m[s.id]!.duration).toBeGreaterThan(0);
    }
  });

  it('every published sample is performed in Arabic', () => {
    for (const s of publishedSamples()) expect(s.language).toBe('ar');
  });

  it('services: placeholders are never published', () => {
    expect(publishedServices().every((s) => s.status === 'published')).toBe(true);
    expect(services.length).toBeGreaterThan(0);
  });
});
