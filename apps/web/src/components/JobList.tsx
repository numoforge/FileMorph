/**
 * JobList: live jobs with real progress.
 *
 * Progress is a number 0–100 when the engine reports it, otherwise
 * null (indeterminate) — shown as an animated bar, never a fake
 * percentage. Cancel is offered only while a job can still be
 * cancelled; completed jobs offer a download of their in-memory output.
 */
import type { Job } from '@filemorph/core';
import { getOutputBlob, useAppStore } from '../store';
import { formatBytes, formatDateTime, formatDuration } from '../lib/format';
import { DownloadButton } from './DownloadButton';

const STATUS_LABEL: Record<Job['status'], string> = {
  queued: 'Queued',
  validating: 'Validating',
  processing: 'Processing',
  verifying: 'Verifying',
  completed: 'Completed',
  failed: 'Failed',
  cancelled: 'Cancelled',
};

const STATUS_CLASS: Record<Job['status'], string> = {
  queued: 'bg-slate-100 text-slate-700',
  validating: 'bg-sky-100 text-sky-800',
  processing: 'bg-sky-100 text-sky-800',
  verifying: 'bg-sky-100 text-sky-800',
  completed: 'bg-emerald-100 text-emerald-800',
  failed: 'bg-red-100 text-red-800',
  cancelled: 'bg-slate-100 text-slate-500',
};

export function JobList({
  jobs,
  emptyText = 'No jobs yet.',
  showDownload = true,
}: {
  jobs: Job[];
  emptyText?: string;
  showDownload?: boolean;
}) {
  const cancelJob = useAppStore((s) => s.cancelJob);

  if (jobs.length === 0) {
    return <p className="text-sm text-slate-500">{emptyText}</p>;
  }

  return (
    <ul className="space-y-3">
      {jobs.map((job) => {
        const active = ['queued', 'validating', 'processing', 'verifying'].includes(
          job.status,
        );
        const blob = job.status === 'completed' ? getOutputBlob(job.id) : undefined;
        return (
          <li
            key={job.id}
            className="rounded-lg border border-slate-200 bg-white p-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-slate-900">
                  {job.name}
                </p>
                <p className="text-xs text-slate-500">
                  {job.operation} · {job.inputName} ({formatBytes(job.inputSize)}) ·
                  started {formatDateTime(job.createdAt)}
                  {job.finishedAt
                    ? ` · took ${formatDuration(job.createdAt, job.finishedAt)}`
                    : ''}
                </p>
              </div>
              <span
                className={`rounded-full px-2 py-0.5 text-xs font-medium ${STATUS_CLASS[job.status]}`}
              >
                {STATUS_LABEL[job.status]}
                {typeof job.progress === 'number' ? ` ${job.progress}%` : ''}
              </span>
            </div>

            {active ? (
              <div
                className="mt-2 h-2 overflow-hidden rounded-full bg-slate-200"
                role="progressbar"
                aria-label={`Progress of ${job.name}`}
                aria-valuenow={job.progress ?? undefined}
              >
                {typeof job.progress === 'number' ? (
                  <div
                    className="h-full bg-sky-600 transition-all"
                    style={{ width: `${Math.min(100, Math.max(0, job.progress))}%` }}
                  />
                ) : (
                  <div className="h-full w-1/3 animate-pulse bg-sky-600" />
                )}
              </div>
            ) : null}

            {job.error ? (
              <p className="mt-2 text-sm text-red-700">{job.error}</p>
            ) : null}

            {job.status === 'completed' && job.outputName ? (
              <p className="mt-2 text-xs text-slate-500">
                Output: {job.outputName}
                {typeof job.outputSize === 'number'
                  ? ` (${formatBytes(job.outputSize)})`
                  : ''}
              </p>
            ) : null}

            <div className="mt-2 flex flex-wrap gap-2">
              {showDownload && job.status === 'completed' && blob && job.outputName ? (
                <DownloadButton blob={blob} name={job.outputName} />
              ) : null}
              {showDownload &&
              job.status === 'completed' &&
              !blob &&
              job.outputName ? (
                <span className="text-xs text-slate-500">
                  Output is no longer in memory (page was reloaded). Re-run the
                  conversion to download it again.
                </span>
              ) : null}
              {active ? (
                <button
                  type="button"
                  onClick={() => cancelJob(job.id)}
                  className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
              ) : null}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
