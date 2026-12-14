import type { Locale } from '../config/site';

export const LOCALES: readonly Locale[] = ['ar', 'en'];
export const DEFAULT_LOCALE: Locale = 'ar';
export const LANG_STORAGE_KEY = 'abora-lang';

export function isLocale(value: unknown): value is Locale {
  return value === 'ar' || value === 'en';
}

export function otherLocale(locale: Locale): Locale {
  return locale === 'ar' ? 'en' : 'ar';
}

/** Locale implied by a pathname such as "/en/" or "/ar/anything/". */
export function localeFromPath(pathname: string): Locale | null {
  const first = pathname.split('/').filter(Boolean)[0];
  return isLocale(first) ? first : null;
}

/**
 * Same page in the other language. Paths mirror each other exactly
 * (/ar/x/ <-> /en/x/), so switching never drops the visitor on the homepage.
 */
export function swapLocalePath(pathname: string, target: Locale): string {
  const parts = pathname.split('/').filter(Boolean);
  if (parts.length > 0 && isLocale(parts[0])) parts[0] = target;
  else parts.unshift(target);
  return `/${parts.join('/')}/`;
}

/** Absolute URL for a path on the production site. */
export function absoluteUrl(path: string, site = 'https://aborastudio.com'): string {
  return new URL(path, site).toString();
}

/** Root-page routing decision: stored preference if valid, otherwise Arabic. */
export function preferredLocale(stored: string | null | undefined): Locale {
  return isLocale(stored) ? stored : DEFAULT_LOCALE;
}
