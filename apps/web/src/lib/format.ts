/** Small formatting helpers shared by pages. No dependencies. */

export function formatBytes(n: number): string {
  if (!Number.isFinite(n) || n < 0) return '—';
  if (n < 1024) return `${n} B`;
  const units = ['KiB', 'MiB', 'GiB', 'TiB'];
  let value = n / 1024;
  let unit = 0;
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024;
    unit++;
  }
  return `${value.toFixed(value >= 100 ? 0 : 1)} ${units[unit]}`;
}

export function formatDateTime(epochMs: number): string {
  return new Date(epochMs).toLocaleString();
}

export function formatDuration(startMs: number, endMs: number): string {
  const ms = Math.max(0, endMs - startMs);
  if (ms < 1000) return `${ms} ms`;
  return `${(ms / 1000).toFixed(1)} s`;
}

/** Split a filename into stem + extension (no dot), e.g. "a.tar.gz". */
export function splitName(name: string): { stem: string; ext: string } {
  const base = name.split(/[\\/]/).pop() ?? name;
  const dot = base.lastIndexOf('.');
  if (dot <= 0) return { stem: base, ext: '' };
  return { stem: base.slice(0, dot), ext: base.slice(dot + 1) };
}

/** Output name for a conversion: replace the extension, keep the stem. */
export function withExtension(name: string, ext: string): string {
  const { stem } = splitName(name);
  return `${stem}.${ext}`;
}
