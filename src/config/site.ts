/**
 * Site-wide configuration.
 *
 * Everything here is a verified fact or a deliberately empty value.
 * Leave a value as `null` until Ahmed confirms it; the UI hides or
 * explains anything that is not configured instead of faking it.
 */
export const site = {
  url: 'https://aborastudio.com',
  brand: 'ABORA Studio',
  /** What ABORA stands for, as defined by Ahmed. Pronounced "Ah-bor-ah". */
  brandExpansion: 'Ahmed Bakr Original Recording & Arts',
  repository: 'https://github.com/Mohdbakr/abora-studio',
  defaultLocale: 'ar',
  locales: ['ar', 'en'] as const,

  person: {
    nameAr: 'أحمد بكر',
    nameEn: 'Ahmed Bakr',
    /** Verified from Ahmed's profile: Arabic, in Modern Standard Arabic and Egyptian colloquial. */
    performanceLanguages: ['ar'] as const,
    registers: ['Modern Standard Arabic', 'Egyptian colloquial Arabic'] as const,
  },

  contact: {
    /**
     * Public contact email (from Ahmed's profile page).
     * null = no email is shown anywhere on the site.
     */
    email: 'bakrora@gmail.com' as string | null,

    /** Mobile + WhatsApp, as published on Ahmed's profile. E.164 without spaces. */
    phone: '+971551522026' as string | null,
    phoneDisplay: '+971 55 152 2026',

    /**
     * Form provider endpoint, e.g. 'https://formspree.io/f/abcdwxyz'.
     * A Formspree form endpoint is public by design (it is not a secret).
     * null = the form shows an explicit "not connected yet" state and cannot submit.
     * Can also be supplied at build time with the PUBLIC_FORM_ENDPOINT env variable.
     */
    formEndpoint: 'https://formspree.io/f/mbgyzrlv' as string | null,
  },

  /**
   * Verified public profiles only (from Ahmed's profile page), e.g.
   * { label: 'Instagram', url: 'https://instagram.com/…' }.
   * Empty = no social links rendered and none in structured data.
   */
  social: [
    { id: 'instagram', label: 'Instagram', url: 'https://www.instagram.com/bakrora/' },
    { id: 'facebook', label: 'Facebook', url: 'https://www.facebook.com/bakrora' },
    { id: 'tiktok', label: 'TikTok', url: 'https://www.tiktok.com/@bakroraalex' },
  ] as ReadonlyArray<{ id: 'instagram' | 'facebook' | 'tiktok'; label: string; url: string }>,
} as const;

export type Locale = (typeof site.locales)[number];

/** Resolve the form endpoint: build-time env variable wins over the config value. */
export function getFormEndpoint(): string | null {
  const fromEnv = import.meta.env['PUBLIC_FORM_ENDPOINT'] as string | undefined;
  const value = (fromEnv && fromEnv.trim()) || site.contact.formEndpoint;
  return value && /^https:\/\//.test(value) ? value : null;
}
