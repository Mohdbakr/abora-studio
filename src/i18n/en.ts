import type { Dictionary } from './types';

/**
 * English copy, for international clients looking for Arabic voice talent.
 * Ahmed performs in Arabic: never describe him as an English voice-over artist.
 */
export const en: Dictionary = {
  locale: 'en',
  dir: 'ltr',
  otherLanguageName: 'العربية',
  otherLanguageLabel: 'اقرأ هذه الصفحة بالعربية',

  meta: {
    title: 'Ahmed Bakr | Arabic Voice Artist & Audio Creative',
    description:
      'ABORA Studio is the studio of Ahmed Bakr, an Arabic voice artist. Listen to his voice and get in touch about Arabic voice-over for your next production.',
    ogImageAlt: 'The Ahmed Bakr Voice Over logo beside a portrait of Ahmed',
  },

  a11y: {
    skipToContent: 'Skip to content',
    mainNav: 'Main navigation',
    openMenu: 'Open menu',
    closeMenu: 'Close menu',
    homeLink: 'ABORA Studio, home',
    decorativeNote: 'Decoration inspired by sound waves',
  },

  nav: {
    about: 'About',
    listen: 'Listen',
    services: 'Services',
    clients: 'Worldwide',
    contact: 'Contact',
  },

  hero: {
    eyebrow: 'ABORA Studio',
    name: 'Ahmed Bakr',
    role: 'Arabic Voice Artist',
    headline: 'Every story deserves a voice worth hearing.',
    intro:
      'Arabic voice-over, narration and poetry recitation in Modern Standard Arabic and Egyptian colloquial, for producers and brands who want to sound true to Arabic-speaking audiences.',
    ctaListen: 'Listen to my work',
    ctaContact: 'Start a project',
    portraitAlt: 'Ahmed Bakr in a black suit, photographed against a light backdrop',
    featuredLabel: 'Hear Ahmed’s voice',
  },

  about: {
    kicker: 'About Ahmed',
    title: 'A voice is more than words',
    paragraphs: [
      'Ahmed Bakr is an Arabic voice artist and poetry reciter, performing in Modern Standard Arabic and Egyptian colloquial Arabic. Correct delivery is only the start for him: what matters is that the meaning and the feeling reach the listener.',
      'His work spans poetry recitation, narration and storytelling, documentary and promotional voice-over, radio, and supplication (du’a).',
      'He records on a Maono microphone and audio interface and also works in audio engineering. ABORA Studio is his personal brand, the place where his Arabic voice meets your story.',
      'Ahmed performs in Arabic only. This English edition is here so that teams anywhere in the world can find, hear and work with him directly.',
    ],
    quote: 'Every voice tells a story.',
    quoteSource: 'ABORA Studio',
    achievementsTitle: 'Achievements & experience',
  },

  listen: {
    kicker: 'Listen',
    title: 'Hear the voice before you read about it',
    intro: 'Arabic recordings across documentary, promo, radio, narration, poetry and supplication. Filter by the kind of work or the variety of Arabic you need, then press play.',
    allCategories: 'All',
    filterLabel: 'Filter by type of work',
    varietyFilterLabel: 'Filter by variety of Arabic',
    allVarieties: 'All Arabic',
    noMatch: 'No sample matches both filters yet. Try another combination, or ask Ahmed for a custom sample.',
    styleLabel: 'Style',
    sourceLabel: 'Text',
    productionLabel: 'Production',
    typeLabel: 'Recording',
    emptyTitle: 'Samples are on their way',
    emptyBody:
      'A selection of Ahmed’s Arabic work will be available to listen to here soon. In the meantime, get in touch to request a sample for your project.',
    emptyCta: 'Request a sample',
    languageLabel: 'Language',
    arabic: 'Arabic',
  },

  player: {
    play: 'Play',
    pause: 'Pause',
    seek: 'Playback position',
    volume: 'Volume',
    mute: 'Mute',
    unmute: 'Unmute',
    loading: 'Loading…',
    error: 'This recording can’t be played right now.',
    elapsed: 'Elapsed time',
    duration: 'Duration',
    unknownDuration: '--:--',
    waveformNote: 'Waveform drawn from the recording itself',
  },

  services: {
    kicker: 'Services',
    title: 'What Ahmed does',
    intro: 'His areas of work, as you can hear them in his recordings.',
  },

  clients: {
    kicker: 'Working worldwide',
    title: 'Authentic Arabic voice, for productions anywhere.',
    body:
      'Arabic-speaking audiences can hear the difference between a voice that belongs and one that doesn’t. Ahmed offers Arabic voice-over to international agencies, production companies and brands who want their work to land with Arabic listeners.',
    audiencesLabel: 'Who it’s for',
    audiences: [
      'Advertising agencies',
      'Production companies',
      'Documentary producers',
      'Localization teams',
      'International brands',
      'Content creators',
    ],
    note: 'All recordings are performed in Arabic: Modern Standard and Egyptian colloquial.',
  },

  contact: {
    kicker: 'Contact',
    title: 'Let’s give your story its voice.',
    intro: 'Tell us about your project: what it is, who it’s for, and how it should feel.',
    emailLabel: 'Email',
    directLabel: 'Or reach Ahmed directly',
    whatsappLabel: 'WhatsApp',
    phoneLabel: 'Phone',
    socialLabel: 'Follow Ahmed',
    form: {
      name: 'Name',
      email: 'Email',
      company: 'Company or organisation',
      optional: '(optional)',
      projectType: 'Project type',
      projectTypeHint: 'For example: TV commercial, documentary, e-learning',
      message: 'Message',
      submit: 'Send message',
      sending: 'Sending…',
      success: 'Thank you, your message has been sent. We’ll be in touch soon.',
      failure: 'Your message wasn’t sent. Please try again in a moment.',
      networkFailure: 'We couldn’t connect. Check your internet connection and try again.',
      notConfiguredTitle: 'The contact form isn’t connected yet',
      notConfiguredBody:
        'This form hasn’t been linked to a delivery service, so it can’t send messages yet.',
      notConfiguredFallback: 'Until then, please contact Ahmed by email or WhatsApp.',
      required: 'This field is required.',
      invalidEmail: 'Enter a valid email address, like name@example.com',
      tooShort: 'Please tell us a little more about your project.',
      errorSummary: 'Please correct the highlighted fields.',
      honeypot: 'Leave this field empty',
    },
  },

  footer: {
    tagline: 'Every voice tells a story.',
    rights: 'All rights reserved.',
    backToTop: 'Back to top',
  },

  notFound: {
    title: 'This page is silent',
    body: 'We couldn’t find the page you were looking for.',
    cta: 'Back to the home page',
  },
};
