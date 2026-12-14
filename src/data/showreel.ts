/**
 * The one-minute showreel: excerpts of Ahmed's published samples, joined by
 * scripts/build-showreel.mjs (`npm run showreel`). Edit src/data/showreel.json
 * to change the excerpts, then rebuild; the chapter times follow automatically.
 */
import config from './showreel.json';
import { audioFor, categories, samples, type Localized } from './portfolio';

export interface ShowreelChapter {
  /** Seconds into the reel where this excerpt is fully heard. */
  start: number;
  label: Localized;
  sampleTitle: Localized;
}

export function showreelChapters(): ShowreelChapter[] {
  let t = 0;
  return config.segments.flatMap((seg, i) => {
    const start = i === 0 ? 0 : t - config.crossfade / 2;
    t += seg.to - seg.from - (i === 0 ? 0 : config.crossfade);
    const sample = samples.find((s) => s.id === seg.sample);
    const category = categories.find((c) => c.id === sample?.category);
    if (!sample || !category) return [];
    return [{ start: Math.max(0, Number(start.toFixed(1))), label: category.label, sampleTitle: sample.title }];
  });
}

export const showreelAudio = () => audioFor('showreel');
