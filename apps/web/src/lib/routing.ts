/**
 * Hash routing (no router dependency) + Zod schemas for user input.
 *
 * Routes are plain hash fragments so the app works as static files on
 * GitHub Pages with no server-side routing.
 */
import { z } from 'zod';

export type RouteId =
  | 'dashboard'
  | 'tools'
  | 'image'
  | 'pdf'
  | 'archive'
  | 'utilities'
  | 'queue'
  | 'history'
  | 'settings'
  | 'about';

export const ROUTES: { id: RouteId; path: string; label: string }[] = [
  { id: 'dashboard', path: '', label: 'Dashboard' },
  { id: 'tools', path: 'tools', label: 'All Tools' },
  { id: 'image', path: 'image', label: 'Image Studio' },
  { id: 'pdf', path: 'pdf', label: 'PDF Studio' },
  { id: 'archive', path: 'archive', label: 'Archive Manager' },
  { id: 'utilities', path: 'utilities', label: 'File Utilities' },
  { id: 'queue', path: 'queue', label: 'Queue' },
  { id: 'history', path: 'history', label: 'History' },
  { id: 'settings', path: 'settings', label: 'Settings' },
  { id: 'about', path: 'about', label: 'About' },
];

/** Parse a location.hash value (e.g. "#/pdf") into a route id. */
export function parseHash(hash: string): RouteId {
  const path = hash.replace(/^#\/?/, '').split('?')[0].split('/')[0];
  const found = ROUTES.find((r) => r.path === path);
  return found ? found.id : 'dashboard';
}

export function hashFor(route: RouteId): string {
  const found = ROUTES.find((r) => r.id === route);
  return `#/${found?.path ?? ''}`;
}

// ---------------------------------------------------------------------------
// Zod schemas
// ---------------------------------------------------------------------------

/** Settings form: max file size 1–500 MiB, concurrency 1–4. */
export const settingsSchema = z.object({
  maxBytes: z
    .number()
    .int()
    .min(1 * 1024 * 1024, 'Maximum file size must be at least 1 MiB.')
    .max(500 * 1024 * 1024, 'Maximum file size must be at most 500 MiB.'),
  concurrency: z
    .number()
    .int()
    .min(1, 'Concurrency must be at least 1.')
    .max(4, 'Concurrency must be at most 4.'),
});

export type SettingsInput = z.infer<typeof settingsSchema>;

/**
 * Parse a page list like "1, 3-5, 8" into 1-based page numbers.
 * Ranges are inclusive; duplicates are kept (split allows them).
 */
export const pageListSchema = z
  .string()
  .trim()
  .min(1, 'Enter at least one page number.')
  .transform((raw, ctx) => {
    const pages: number[] = [];
    for (const part of raw.split(',')) {
      const token = part.trim();
      if (token === '') continue;
      const range = token.match(/^(\d+)\s*-\s*(\d+)$/);
      if (range) {
        const start = Number(range[1]);
        const end = Number(range[2]);
        if (end < start) {
          ctx.addIssue({
            code: 'custom',
            message: `Invalid range "${token}": end is before start.`,
          });
          return z.NEVER;
        }
        if (end - start > 10_000) {
          ctx.addIssue({
            code: 'custom',
            message: `Range "${token}" is too large.`,
          });
          return z.NEVER;
        }
        for (let p = start; p <= end; p++) pages.push(p);
        continue;
      }
      if (!/^\d+$/.test(token)) {
        ctx.addIssue({
          code: 'custom',
          message: `"${token}" is not a page number or range (e.g. "1, 3-5").`,
        });
        return z.NEVER;
      }
      pages.push(Number(token));
    }
    if (pages.length === 0) {
      ctx.addIssue({ code: 'custom', message: 'Enter at least one page number.' });
      return z.NEVER;
    }
    if (pages.some((p) => p < 1)) {
      ctx.addIssue({ code: 'custom', message: 'Page numbers start at 1.' });
      return z.NEVER;
    }
    return pages;
  });

/**
 * Image conversion options (UI-level contract: quality 1–100, mapped
 * to 0–1 when calling `convertImage`). Validated with Zod before the
 * job is submitted.
 */
export const imageOptionsSchema = z
  .object({
    format: z.enum(['png', 'jpeg', 'webp']),
    quality: z.number().min(1).max(100).optional(),
    width: z.number().int().positive().max(16384).optional(),
    height: z.number().int().positive().max(16384).optional(),
    rotate: z.union([z.literal(0), z.literal(90), z.literal(180), z.literal(270)]).optional(),
    flipHorizontal: z.boolean().optional(),
    flipVertical: z.boolean().optional(),
  })
  .refine(
    (v) => v.format !== 'png' || v.quality === undefined,
    'Quality only applies to jpeg/webp output.',
  );

export type ImageOptions = z.infer<typeof imageOptionsSchema>;
