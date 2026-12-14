import { describe, expect, it } from 'vitest';
import { localeFromPath, otherLocale, preferredLocale, swapLocalePath } from '../../src/utils/i18n';
import { ar } from '../../src/i18n/ar';
import { en } from '../../src/i18n/en';

describe('language routing helpers', () => {
  it('swaps the language segment and keeps the rest of the path', () => {
    expect(swapLocalePath('/ar/', 'en')).toBe('/en/');
    expect(swapLocalePath('/en/', 'ar')).toBe('/ar/');
    expect(swapLocalePath('/ar/some/page/', 'en')).toBe('/en/some/page/');
    expect(swapLocalePath('/', 'en')).toBe('/en/');
  });

  it('reads the locale from a path', () => {
    expect(localeFromPath('/en/')).toBe('en');
    expect(localeFromPath('/ar/x/')).toBe('ar');
    expect(localeFromPath('/fr/')).toBeNull();
  });

  it('defaults to Arabic unless English was explicitly stored', () => {
    expect(preferredLocale(null)).toBe('ar');
    expect(preferredLocale('fr')).toBe('ar');
    expect(preferredLocale('en')).toBe('en');
    expect(otherLocale('ar')).toBe('en');
  });
});

describe('dictionaries', () => {
  const keys = (o: unknown, prefix = ''): string[] =>
    o && typeof o === 'object' && !Array.isArray(o)
      ? Object.entries(o).flatMap(([k, v]) => keys(v, `${prefix}${k}.`))
      : [prefix];

  it('Arabic and English define exactly the same keys', () => {
    expect(keys(ar).sort()).toEqual(keys(en).sort());
  });

  it('have no empty strings', () => {
    const values = (o: unknown): unknown[] =>
      o && typeof o === 'object' ? Object.values(o).flatMap(values) : [o];
    for (const v of [...values(ar), ...values(en)]) expect(String(v).trim()).not.toBe('');
  });

  it('never claim English voice-over', () => {
    const text = JSON.stringify(en).toLowerCase();
    expect(text).not.toMatch(/english voice|english voice-over|voice-over in english/);
    expect(text).toContain('arabic');
  });

  it('use the correct direction per language', () => {
    expect(ar.dir).toBe('rtl');
    expect(en.dir).toBe('ltr');
  });
});
