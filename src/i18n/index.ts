import { ar } from './ar';
import { en } from './en';
import type { Dictionary } from './types';
import type { Locale } from '../config/site';

const dictionaries: Record<Locale, Dictionary> = { ar, en };

export function t(locale: Locale): Dictionary {
  return dictionaries[locale];
}

export type { Dictionary };
