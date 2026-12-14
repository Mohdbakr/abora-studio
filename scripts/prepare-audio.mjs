#!/usr/bin/env node
/**
 * Prepares voice samples for the web. Run locally with `npm run audio`
 * (requires ffmpeg + ffprobe on your PATH).
 *
 *   audio-src/<sample-id>.(wav|aif|aiff|flac|m4a|mp3)   ← masters (not deployed)
 *        ↓
 *   public/audio/<sample-id>.mp3                         ← 128 kbps MP3, served to visitors
 *   src/data/audio-manifest.json                         ← real duration + waveform peaks
 *
 * The file name (without extension) must match the `id` of the entry in
 * src/data/portfolio.ts. The performance itself is not processed: no
 * normalisation, EQ or trimming. Only the delivery format changes.
 */
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { basename, extname, join } from 'node:path';

const ROOT = new URL('..', import.meta.url).pathname;
const SRC = join(ROOT, 'audio-src');
const OUT = join(ROOT, 'public/audio');
const MANIFEST = join(ROOT, 'src/data/audio-manifest.json');
const BARS = 96;
const BITRATE = process.env.AUDIO_BITRATE ?? '128k';
const MASTER_EXT = new Set(['.wav', '.aif', '.aiff', '.flac', '.m4a', '.mp3']);

const has = (cmd) => spawnSync(cmd, ['-version'], { stdio: 'ignore' }).status === 0;
if (!has('ffmpeg') || !has('ffprobe')) {
  console.error('ffmpeg and ffprobe are required. Install them (e.g. `brew install ffmpeg`) and try again.');
  process.exit(1);
}
if (!existsSync(SRC)) {
  mkdirSync(SRC, { recursive: true });
  console.log(`Created ${SRC}. Put master recordings there and run again.`);
  writeFileSync(MANIFEST, '{}\n');
  process.exit(0);
}
mkdirSync(OUT, { recursive: true });

const masters = readdirSync(SRC).filter((f) => MASTER_EXT.has(extname(f).toLowerCase()));
const manifest = {};

for (const file of masters) {
  const id = basename(file, extname(file));
  if (!/^[a-z0-9-]+$/.test(id)) {
    console.error(`✗ ${file}: rename to lowercase-with-dashes (it becomes the sample id and URL).`);
    process.exitCode = 1;
    continue;
  }
  const input = join(SRC, file);
  const output = join(OUT, `${id}.mp3`);

  // 1. Web delivery file (strip metadata such as embedded artwork/location).
  execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', input, '-map', '0:a:0', '-map_metadata', '-1', '-c:a', 'libmp3lame', '-b:a', BITRATE, output]);

  // 2. Real duration of the delivered file.
  const duration = Number(
    execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=nw=1:nk=1', output]).toString().trim(),
  );

  // 3. Real waveform peaks: decode to mono 8 kHz PCM and take the max per bucket.
  const pcm = execFileSync('ffmpeg', ['-loglevel', 'error', '-i', output, '-ac', '1', '-ar', '8000', '-f', 's16le', '-'], {
    maxBuffer: 1024 * 1024 * 512,
  });
  const samples = new Int16Array(pcm.buffer, pcm.byteOffset, Math.floor(pcm.length / 2));
  const size = Math.max(1, Math.floor(samples.length / BARS));
  const raw = Array.from({ length: BARS }, (_, b) => {
    let max = 0;
    for (let i = b * size; i < Math.min(samples.length, (b + 1) * size); i++) max = Math.max(max, Math.abs(samples[i]));
    return max;
  });
  const top = Math.max(...raw, 1);
  const peaks = raw.map((v) => Number((v / top).toFixed(3)));

  manifest[id] = { sources: [{ src: `/audio/${id}.mp3`, type: 'audio/mpeg' }], duration: Number(duration.toFixed(2)), peaks };
  console.log(`✓ ${id}: ${duration.toFixed(1)} s → public/audio/${id}.mp3`);
}

writeFileSync(MANIFEST, JSON.stringify(manifest, null, 2) + '\n');
console.log(`Wrote ${Object.keys(manifest).length} entr${Object.keys(manifest).length === 1 ? 'y' : 'ies'} to src/data/audio-manifest.json`);
