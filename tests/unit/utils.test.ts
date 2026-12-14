import { describe, expect, it } from 'vitest';
import { formatTime, isoDuration } from '../../src/utils/time';
import { isValidEmail, validateContact } from '../../src/utils/validation';

describe('formatTime', () => {
  it('formats seconds', () => {
    expect(formatTime(0)).toBe('0:00');
    expect(formatTime(5.9)).toBe('0:05');
    expect(formatTime(65)).toBe('1:05');
    expect(formatTime(3725)).toBe('1:02:05');
  });
  it('returns null for unknown durations instead of inventing one', () => {
    expect(formatTime(NaN)).toBeNull();
    expect(formatTime(Infinity)).toBeNull();
    expect(formatTime(-1)).toBeNull();
    expect(formatTime(undefined)).toBeNull();
  });
  it('builds ISO durations', () => {
    expect(isoDuration(65)).toBe('PT1M5S');
    expect(isoDuration(9)).toBe('PT9S');
  });
});

describe('contact validation', () => {
  const ok = { name: 'Sara', email: 'sara@example.com', message: 'A 30 second Arabic radio spot.' };
  it('accepts a valid message', () => {
    expect(validateContact(ok)).toEqual({});
  });
  it('flags missing and malformed fields', () => {
    expect(validateContact({ name: ' ', email: '', message: '' })).toEqual({
      name: 'required',
      email: 'required',
      message: 'required',
    });
    expect(validateContact({ ...ok, email: 'sara@' }).email).toBe('invalidEmail');
    expect(validateContact({ ...ok, message: 'hi' }).message).toBe('tooShort');
  });
  it('validates emails pragmatically', () => {
    expect(isValidEmail('a.b+c@studio.co')).toBe(true);
    expect(isValidEmail('no spaces@x.com')).toBe(false);
    expect(isValidEmail('missing-domain@x')).toBe(false);
  });
});
