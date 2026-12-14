export type FieldError = 'required' | 'invalidEmail' | 'tooShort';

export interface ContactInput {
  name: string;
  email: string;
  company?: string;
  projectType?: string;
  message: string;
}

// Deliberately pragmatic: one @, no spaces, a dot in the domain.
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function isValidEmail(value: string): boolean {
  return EMAIL_RE.test(value.trim());
}

export const MIN_MESSAGE_LENGTH = 10;

export function validateContact(input: ContactInput): Partial<Record<keyof ContactInput, FieldError>> {
  const errors: Partial<Record<keyof ContactInput, FieldError>> = {};
  if (!input.name.trim()) errors.name = 'required';
  if (!input.email.trim()) errors.email = 'required';
  else if (!isValidEmail(input.email)) errors.email = 'invalidEmail';
  const message = input.message.trim();
  if (!message) errors.message = 'required';
  else if (message.length < MIN_MESSAGE_LENGTH) errors.message = 'tooShort';
  return errors;
}
