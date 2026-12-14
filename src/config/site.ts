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
  repository: 'https://github.com/Mohdbakr/abora-studio',
  defaultLocale: 'ar',
  locales: ['ar', 'en'] as const,

  person: {
    nameAr: 'أحمد بكر',
    nameEn: 'Ahmed Bakr',
    /** Verified: Arabic is Ahmed's voice-over language. Do not add languages without confirmation. */
    performanceLanguages: ['ar'] as const,
  },

  contact: {
    /**
     * TODO(Ahmed): public contact email, e.g. 'hello@aborastudio.com'.
     * null = no email is shown anywhere on the site.
     */
    email: null as string | null,

    /**
     * Form provider endpoint, e.g. 'https://formspree.io/f/abcdwxyz'.
     * A Formspree form endpoint is public by design (it is not a secret).
     * null = the form shows an explicit "not connected yet" state and cannot submit.
     * Can also be supplied at build time with the PUBLIC_FORM_ENDPOINT env variable.
     */
    formEndpoint: null as string | null,
  },

  /**
   * TODO(Ahmed): verified public profiles only, e.g.
   * { label: 'Instagram', url: 'https://instagram.com/…' }.
   * Empty = no social links rendered and none in structured data.
   */
  social: [] as ReadonlyArray<{ label: string; url: string }>,
} as const;

export type Locale = (typeof site.locales)[number];

/** Resolve the form endpoint: build-time env variable wins over the config value. */
export function getFormEndpoint(): string | null {
  const fromEnv = import.meta.env['PUBLIC_FORM_ENDPOINT'] as string | undefined;
  const value = (fromEnv && fromEnv.trim()) || site.contact.formEndpoint;
  return value && /^https:\/\//.test(value) ? value : null;
}
