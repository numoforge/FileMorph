/**
 * DOM-free smoke tests: hash routing + Zod validation schemas.
 * Run with the root vitest binary (node env).
 */
import { describe, expect, it } from 'vitest';
import {
  hashFor,
  imageOptionsSchema,
  pageListSchema,
  parseHash,
  settingsSchema,
} from '../src/lib/routing';

describe('hash routing', () => {
  it('parses known hashes', () => {
    expect(parseHash('')).toBe('dashboard');
    expect(parseHash('#/')).toBe('dashboard');
    expect(parseHash('#/pdf')).toBe('pdf');
    expect(parseHash('#/archive')).toBe('archive');
    expect(parseHash('#/settings')).toBe('settings');
  });

  it('falls back to dashboard for unknown hashes', () => {
    expect(parseHash('#/nope')).toBe('dashboard');
    expect(parseHash('#/pdf/extra')).toBe('pdf');
  });

  it('round-trips through hashFor', () => {
    expect(hashFor('pdf')).toBe('#/pdf');
    expect(hashFor('dashboard')).toBe('#/');
    expect(parseHash(hashFor('queue'))).toBe('queue');
  });
});

describe('settingsSchema', () => {
  it('accepts the defaults', () => {
    expect(
      settingsSchema.safeParse({ maxBytes: 100 * 1024 * 1024, concurrency: 2 })
        .success,
    ).toBe(true);
  });

  it('rejects out-of-range values', () => {
    expect(settingsSchema.safeParse({ maxBytes: 0, concurrency: 2 }).success).toBe(
      false,
    );
    expect(
      settingsSchema.safeParse({ maxBytes: 600 * 1024 * 1024, concurrency: 2 })
        .success,
    ).toBe(false);
    expect(
      settingsSchema.safeParse({ maxBytes: 10 * 1024 * 1024, concurrency: 0 })
        .success,
    ).toBe(false);
    expect(
      settingsSchema.safeParse({ maxBytes: 10 * 1024 * 1024, concurrency: 5 })
        .success,
    ).toBe(false);
  });

  it('rejects non-integers', () => {
    expect(
      settingsSchema.safeParse({ maxBytes: 1.5, concurrency: 2 }).success,
    ).toBe(false);
  });
});

describe('pageListSchema', () => {
  it('parses single pages and ranges', () => {
    expect(pageListSchema.safeParse('1').data).toEqual([1]);
    expect(pageListSchema.safeParse('1, 3-5, 8').data).toEqual([1, 3, 4, 5, 8]);
    expect(pageListSchema.safeParse(' 2 ,4 ').data).toEqual([2, 4]);
  });

  it('rejects garbage and reversed ranges', () => {
    expect(pageListSchema.safeParse('').success).toBe(false);
    expect(pageListSchema.safeParse('a, 2').success).toBe(false);
    expect(pageListSchema.safeParse('5-2').success).toBe(false);
    expect(pageListSchema.safeParse('0').success).toBe(false);
  });
});

describe('imageOptionsSchema', () => {
  it('accepts a valid webp conversion', () => {
    expect(
      imageOptionsSchema.safeParse({
        format: 'webp',
        quality: 80,
        width: 800,
        rotate: 90,
      }).success,
    ).toBe(true);
  });

  it('rejects quality on png output and bad angles', () => {
    expect(
      imageOptionsSchema.safeParse({ format: 'png', quality: 80 }).success,
    ).toBe(false);
    expect(
      imageOptionsSchema.safeParse({ format: 'jpeg', rotate: 45 }).success,
    ).toBe(false);
    expect(
      imageOptionsSchema.safeParse({ format: 'avif' }).success,
    ).toBe(false);
  });
});
