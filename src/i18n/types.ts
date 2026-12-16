import type { Locale } from '../config/site';

/**
 * Every piece of interface and page copy, per language.
 * Arabic and English are written independently (not translated line by line),
 * but they share this shape so neither language can fall behind the other.
 */
export interface Dictionary {
  locale: Locale;
  dir: 'rtl' | 'ltr';
  /** Name of the *other* language, written in that language. */
  otherLanguageName: string;
  otherLanguageLabel: string;

  meta: {
    title: string;
    description: string;
    ogImageAlt: string;
  };

  a11y: {
    skipToContent: string;
    mainNav: string;
    openMenu: string;
    closeMenu: string;
    homeLink: string;
    decorativeNote: string;
  };

  nav: {
    about: string;
    listen: string;
    services: string;
    clients: string;
    contact: string;
  };

  hero: {
    eyebrow: string;
    name: string;
    role: string;
    /** Short service list shown under the headline. */
    services: string[];
    headline: string;
    intro: string;
    ctaListen: string;
    ctaContact: string;
    portraitAlt: string;
    featuredLabel: string;
    showreelTitle: string;
    chaptersLabel: string;
    servicesLabel: string;
  };

  about: {
    kicker: string;
    title: string;
    /** Short statement of approach, shown large above the paragraphs. */
    lead: string;
    paragraphs: string[];
    quote: string;
    quoteSource: string;
    achievementsTitle: string;
    credentialsTitle: string;
    viewPhoto: string;
    closePhoto: string;
  };

  listen: {
    kicker: string;
    title: string;
    intro: string;
    allCategories: string;
    filterLabel: string;
    varietyFilterLabel: string;
    allVarieties: string;
    noMatch: string;
    styleLabel: string;
    sourceLabel: string;
    productionLabel: string;
    typeLabel: string;
    yearLabel: string;
    useLabel: string;
    emptyTitle: string;
    emptyBody: string;
    emptyCta: string;
    languageLabel: string;
    arabic: string;
  };

  player: {
    play: string;
    pause: string;
    seek: string;
    volume: string;
    mute: string;
    unmute: string;
    loading: string;
    error: string;
    elapsed: string;
    duration: string;
    unknownDuration: string;
    waveformNote: string;
  };

  services: {
    kicker: string;
    title: string;
    intro: string;
    offerTitle: string;
    offer: string[];
  };

  clients: {
    kicker: string;
    title: string;
    body: string;
    audiencesLabel: string;
    audiences: string[];
    note: string;
  };

  contact: {
    kicker: string;
    title: string;
    intro: string;
    emailLabel: string;
    directLabel: string;
    whatsappLabel: string;
    phoneLabel: string;
    socialLabel: string;
    processTitle: string;
    process: { title: string; body: string }[];
    whatsappCta: string;
    whatsappMessage: string;
    emailCta: string;
    form: {
      name: string;
      email: string;
      company: string;
      optional: string;
      projectType: string;
      projectTypeHint: string;
      variety: string;
      varietyUnsure: string;
      varietyMsa: string;
      varietyEgyptian: string;
      message: string;
      submit: string;
      sending: string;
      success: string;
      failure: string;
      networkFailure: string;
      notConfiguredTitle: string;
      notConfiguredBody: string;
      notConfiguredFallback: string;
      required: string;
      invalidEmail: string;
      tooShort: string;
      errorSummary: string;
      honeypot: string;
    };
  };

  theme: {
    label: string;
    system: string;
    light: string;
    dark: string;
  };

  footer: {
    tagline: string;
    /** Screen-reader label for the signature that spells out the name. */
    brandLabel: string;
    rights: string;
    backToTop: string;
  };

  notFound: {
    title: string;
    body: string;
    cta: string;
  };
}
