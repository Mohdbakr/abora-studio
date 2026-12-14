#!/usr/bin/env node
/**
 * Builds the showreel from excerpts of the published samples.
 * Run with `npm run showreel` (requires ffmpeg + ffprobe).
 *
 *   src/data/showreel.json   ← which sample, from/to seconds, crossfade length
 *        ↓
 *   public/audio/showreel.mp3            ← the reel, 128 kbps MP3
 *   src/data/audio-manifest.json         ← adds/updates the "showreel" entry
 *
 * Only Ahmed's own recordings are used: nothing is generated or re-voiced.
 * Each excerpt is level-matched (EBU R128 loudness, -18 LUFS) so the reel
 * doesn't jump in volume between pieces, with short fades and crossfades.
 */
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = new URL('..', import.meta.url).pathname;
const config = JSON.parse(readFileSync(join(ROOT, 'src/data/showreel.json'), 'utf8'));
const MANIFEST = join(ROOT, 'src/data/audio-manifest.json');
const OUT = join(ROOT, 'public/audio/showreel.mp3');
const BARS = 96;
const xf = config.crossfade;

const inputs = [];
const chains = [];
config.segments.forEach((s, i) => {
  inputs.push('-i', join(ROOT, 'public/audio', `${s.sample}.mp3`));
  const len = s.to - s.from;
  chains.push(
    `[${i}:a]atrim=${s.from}:${s.to},asetpts=PTS-STARTPTS,aformat=sample_rates=44100:channel_layouts=stereo,` +
      `loudnorm=I=-18:TP=-1.5:LRA=11,aresample=44100,afade=t=in:d=0.15,afade=t=out:st=${(len - 0.4).toFixed(2)}:d=0.4[s${i}]`,
  );
});
let last = 's0';
for (let i = 1; i < config.segments.length; i++) {
  const out = i === config.segments.length - 1 ? 'out' : `x${i}`;
  chains.push(`[${last}][s${i}]acrossfade=d=${xf}:c1=tri:c2=tri[${out}]`);
  last = out;
}
execFileSync('ffmpeg', [
  '-loglevel', 'error', '-y', ...inputs, '-filter_complex', chains.join(';'), '-map', '[out]',
  '-map_metadata', '-1', '-id3v2_version', '0', '-write_xing', '1', '-c:a', 'libmp3lame', '-b:a', '128k', OUT,
]);

const duration = Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=nw=1:nk=1', OUT]).toString().trim());
const pcm = execFileSync('ffmpeg', ['-loglevel', 'error', '-i', OUT, '-ac', '1', '-ar', '8000', '-f', 's16le', '-'], { maxBuffer: 1024 * 1024 * 256 });
const samples = new Int16Array(pcm.buffer, pcm.byteOffset, Math.floor(pcm.length / 2));
const size = Math.max(1, Math.floor(samples.length / BARS));
const raw = Array.from({ length: BARS }, (_, b) => {
  let max = 0;
  for (let i = b * size; i < Math.min(samples.length, (b + 1) * size); i++) max = Math.max(max, Math.abs(samples[i]));
  return max;
});
const top = Math.max(...raw, 1);
const manifest = JSON.parse(readFileSync(MANIFEST, 'utf8'));
manifest.showreel = {
  sources: [{ src: '/audio/showreel.mp3', type: 'audio/mpeg' }],
  duration: Number(duration.toFixed(2)),
  peaks: raw.map((v) => Number((v / top).toFixed(3))),
};
writeFileSync(MANIFEST, JSON.stringify(manifest, null, 2) + '\n');
console.log(`✓ showreel: ${duration.toFixed(1)} s from ${config.segments.length} excerpts → public/audio/showreel.mp3`);
