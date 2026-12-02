import { useEffect } from 'react';
import { Link } from '../components/Link';
import { Card, Notice } from '../components/ui';
import { FORMAT_REGISTRY } from '@filemorph/core';
import { useAppStore } from '../store';

const STUDIOS = [
  {
    to: '#/image',
    title: 'Image Studio',
    body: 'Convert PNG / JPEG / WebP, resize, rotate and flip.',
    status: 'Available',
  },
  {
    to: '#/pdf',
    title: 'PDF Studio',
    body: 'Merge, split, reorder, rotate, delete pages, image-to-PDF, text extract.',
    status: 'Available',
  },
  {
    to: '#/archive',
    title: 'Archive Manager',
    body: 'Create and inspect ZIP, extract ZIP/TAR, gzip compress and decompress.',
    status: 'Available',
  },
  {
    to: '#/utilities',
    title: 'File Utilities',
    body: 'File info with SHA-256, duplicate detection, batch rename planning.',
    status: 'Available',
  },
] as const;

export function Dashboard() {
  const jobs = useAppStore((s) => s.jobs);
  const history = useAppStore((s) => s.history);
  const historyLoaded = useAppStore((s) => s.historyLoaded);
  const refreshHistory = useAppStore((s) => s.refreshHistory);

  useEffect(() => {
    if (!historyLoaded) void refreshHistory();
  }, [historyLoaded, refreshHistory]);

  const active = jobs.filter((j) =>
    ['queued', 'validating', 'processing', 'verifying'].includes(j.status),
  ).length;
  const completed = history.filter((j) => j.status === 'completed').length;
  const failed = history.filter((j) => j.status === 'failed').length;

  const supported = FORMAT_REGISTRY.filter((f) => f.status === 'supported');

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold text-slate-900">FileMorph</h1>
        <p className="mt-1 text-sm text-slate-600">
          Privacy-first, offline file conversion. Every conversion runs in
          this browser tab — files are never uploaded to a server.
        </p>
      </div>

      <Notice>
        No telemetry, no accounts, no external API calls. History stores job
        metadata only (names, sizes, status) — never file contents.
      </Notice>

      <div className="grid grid-cols-3 gap-3">
        <Card>
          <p className="text-2xl font-bold text-slate-900">{active}</p>
          <p className="text-xs text-slate-500">Jobs running / queued</p>
        </Card>
        <Card>
          <p className="text-2xl font-bold text-slate-900">{completed}</p>
          <p className="text-xs text-slate-500">Jobs completed (history)</p>
        </Card>
        <Card>
          <p className="text-2xl font-bold text-slate-900">{failed}</p>
          <p className="text-xs text-slate-500">Jobs failed (history)</p>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {STUDIOS.map((s) => (
          <Card key={s.to} title={s.title}>
            <p className="text-sm text-slate-600">{s.body}</p>
            <p className="mt-2 text-xs text-slate-500">{s.status}</p>
            <Link to={s.to} className="mt-3 inline-block text-sm font-medium text-slate-900 underline">
              Open →
            </Link>
          </Card>
        ))}
      </div>

      <Card title="Formats this build can read">
        <ul className="flex flex-wrap gap-2">
          {supported.map((f) => (
            <li
              key={f.id}
              className="rounded-full bg-slate-100 px-2 py-1 text-xs text-slate-700"
              title={`${f.label} — ${f.engine}`}
            >
              {f.label} ({f.id})
            </li>
          ))}
        </ul>
        <p className="mt-3 text-xs text-slate-500">
          Source: the @filemorph/core format registry. Formats marked
          unsupported (audio, video, HEIC, AVIF, 7Z, RAR) are listed in About.
        </p>
      </Card>
    </div>
  );
}
