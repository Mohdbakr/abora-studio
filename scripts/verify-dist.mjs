#!/usr/bin/env node
/**
 * Production output checks, run after `astro build` (locally and in CI).
 * Fails the build if anything that would break on GitHub Pages / aborastudio.com
 * is found: missing pages, broken internal links or assets, wrong base path,
 * wrong language attributes, missing SEO tags, or test fixtures in the output.
 */
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const DIST = new URL('../dist/', import.meta.url).pathname;
const SITE = 'https://aborastudio.com';
const errors = [];
const fail = (msg) => errors.push(msg);

const walk = (dir) =>
  readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });

if (!existsSync(DIST)) {
  console.error('dist/ not found. Run `npm run build` first.');
  process.exit(1);
}

const files = walk(DIST);
const htmlFiles = files.filter((f) => f.endsWith('.html'));

// 1. Required files
for (const f of ['index.html', 'ar/index.html', 'en/index.html', '404.html', 'CNAME', 'robots.txt', 'sitemap-index.xml', 'favicon.ico']) {
  if (!existsSync(join(DIST, f))) fail(`missing required file: ${f}`);
}
if (existsSync(join(DIST, 'CNAME')) && readFileSync(join(DIST, 'CNAME'), 'utf8').trim() !== 'aborastudio.com')
  fail('CNAME must contain exactly "aborastudio.com"');
if (files.some((f) => f.includes('test-fixtures') || /fixture-tone/.test(f))) fail('test fixtures leaked into dist/');

// 2. Resolve every internal URL in every HTML file
const resolveLocal = (url) => {
  const path = decodeURI(url.split(/[?#]/)[0]);
  if (!path.startsWith('/')) return true; // relative URLs are not used by this site
  const target = join(DIST, path);
  if (path.endsWith('/')) return existsSync(join(target, 'index.html'));
  return existsSync(target);
};

const attrRe = /\s(?:href|src|content)="([^"]+)"/g;
const srcsetRe = /\ssrcset="([^"]+)"/g;

for (const file of htmlFiles) {
  const rel = relative(DIST, file);
  const html = readFileSync(file, 'utf8');
  const urls = [...html.matchAll(attrRe)].map((m) => m[1]);
  for (const m of html.matchAll(srcsetRe)) urls.push(...m[1].split(',').map((s) => s.trim().split(/\s+/)[0]));

  for (const raw of urls) {
    const url = raw.replace(/&amp;/g, '&');
    if (url.includes('/abora-studio/')) fail(`${rel}: project-page base path in URL ${url}`);
    if (url.startsWith(SITE)) {
      if (!resolveLocal(url.slice(SITE.length) || '/')) fail(`${rel}: absolute URL points to a missing file: ${url}`);
    } else if (url.startsWith('/') && !url.startsWith('//')) {
      if (!resolveLocal(url)) fail(`${rel}: broken internal link/asset: ${url}`);
    }
  }

  // In-page anchors must exist
  const ids = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
  for (const m of html.matchAll(/\shref="#([^"]*)"/g)) {
    if (m[1] && !ids.has(m[1])) fail(`${rel}: anchor #${m[1]} has no matching id`);
  }
}

// 3. Language pages: lang/dir, SEO
const expectPage = (path, lang, dir) => {
  const file = join(DIST, path, 'index.html');
  if (!existsSync(file)) return;
  const html = readFileSync(file, 'utf8');
  if (!html.includes(`<html lang="${lang}" dir="${dir}"`)) fail(`${path}: expected <html lang="${lang}" dir="${dir}">`);
  if (!html.includes(`<link rel="canonical" href="${SITE}/${lang}/">`)) fail(`${path}: canonical must be ${SITE}/${lang}/`);
  for (const h of ['ar', 'en', 'x-default'])
    if (!html.includes(`hreflang="${h}"`)) fail(`${path}: missing hreflang="${h}"`);
  for (const tag of ['og:title', 'og:description', 'og:image', 'twitter:card'])
    if (!html.includes(tag)) fail(`${path}: missing ${tag}`);
  if (!/<meta name="description" content="[^"]{50,}"/.test(html)) fail(`${path}: missing meta description`);
  if (!html.includes('application/ld+json')) fail(`${path}: missing structured data`);
  if ((html.match(/<h1[\s>]/g) ?? []).length !== 1) fail(`${path}: expected exactly one <h1>`);
  if (/\sautoplay[\s>=]/.test(html)) fail(`${path}: audio must never autoplay`);
  const ld = html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s);
  if (ld) {
    try {
      JSON.parse(ld[1]);
    } catch {
      fail(`${path}: structured data is not valid JSON`);
    }
  }
};
expectPage('ar', 'ar', 'rtl');
expectPage('en', 'en', 'ltr');

// 4. Root serves the Arabic homepage itself (filed under /ar/), with a way to English
const root = existsSync(join(DIST, 'index.html')) ? readFileSync(join(DIST, 'index.html'), 'utf8') : '';
if (!root.includes('<html lang="ar" dir="rtl"')) fail('index.html: root must render the Arabic page');
if (!root.includes(`<link rel="canonical" href="${SITE}/ar/">`)) fail('index.html: canonical must be /ar/');
if (/http-equiv="refresh"|location\.replace/.test(root)) fail('index.html: root must not redirect');
if (!root.includes('href="/en/"')) fail('index.html: missing language switch to /en/');

// 5. Sitemap lists both languages and not the root redirect
const sitemap = existsSync(join(DIST, 'sitemap-0.xml')) ? readFileSync(join(DIST, 'sitemap-0.xml'), 'utf8') : '';
for (const u of [`${SITE}/ar/`, `${SITE}/en/`]) if (!sitemap.includes(`<loc>${u}</loc>`)) fail(`sitemap missing ${u}`);

// 6. Weight budget (warn-level numbers are generous; this catches accidents like a 20 MB WAV)
const big = files.filter((f) => statSync(f).size > 2.5 * 1024 * 1024);
for (const f of big) fail(`file over 2.5 MB in dist (compress it): ${relative(DIST, f)}`);

if (errors.length) {
  console.error(`✗ dist verification failed (${errors.length}):`);
  for (const e of errors) console.error('  - ' + e);
  process.exit(1);
}
console.log(`✓ dist verified: ${htmlFiles.length} HTML files, ${files.length} files, all internal links and assets resolve.`);
