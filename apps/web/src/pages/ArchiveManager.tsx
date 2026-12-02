/**
 * Archive Manager — ZIP create/inspect/extract, gzip, TAR.
 *
 * Extractions list skipped entries with reasons (directories, unsafe
 * names, non-regular TAR entries) instead of silently dropping them.
 * 7Z and RAR are detected and refused with a clear error.
 */
import { useMemo, useState } from 'react';
import {
  createZip,
  extractTar,
  extractZip,
  gzipCompress,
  gzipDecompress,
  inspectZip,
  listTar,
  UNSUPPORTED_ARCHIVES,
  type ExtractedFiles,
  type TarEntryInfo,
  type ZipInspection,
} from '@filemorph/converters';
import { Dropzone } from '../components/Dropzone';
import { DownloadButton } from '../components/DownloadButton';
import { JobList } from '../components/JobList';
import {
  buttonClass,
  Card,
  Notice,
  secondaryButtonClass,
} from '../components/ui';
import { downloadBytes } from '../lib/download';
import { formatBytes } from '../lib/format';
import type { PickedFile } from '../lib/files';
import { runSyncConversion, useAppStore } from '../store';

export function ArchiveManager() {
  const jobs = useAppStore((s) => s.jobs);
  const [zipFiles, setZipFiles] = useState<PickedFile[]>([]);
  const [archive, setArchive] = useState<PickedFile | null>(null);
  const [inspection, setInspection] = useState<ZipInspection | null>(null);
  const [tarList, setTarList] = useState<TarEntryInfo[] | null>(null);
  const [extracted, setExtracted] = useState<ExtractedFiles | null>(null);
  const [gzipOut, setGzipOut] = useState<{ name: string; size: number } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const archiveJobs = useMemo(
    () => jobs.filter((j) => j.operation.startsWith('archive-')),
    [jobs],
  );

  const validZipFiles = useMemo(
    () => zipFiles.filter((p) => p.validation.ok),
    [zipFiles],
  );

  const guardUnsupported = (picked: PickedFile | null): boolean => {
    if (!picked) {
      setError('Drop an archive file first.');
      return false;
    }
    const id = picked.detected?.formatId ?? '';
    if ((UNSUPPORTED_ARCHIVES as readonly string[]).includes(id)) {
      setError(
        `${id.toUpperCase()} archives are not supported in this release (ZIP, gzip and TAR only).`,
      );
      return false;
    }
    return true;
  };

  const run = (fn: () => void) => {
    setError(null);
    try {
      fn();
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Archive Manager</h1>
        <p className="mt-1 text-sm text-slate-600">
          Create and inspect ZIP archives, extract ZIP and TAR, gzip compress
          and decompress. 7Z and RAR are not supported.
        </p>
      </div>

      {error ? <Notice tone="error">{error}</Notice> : null}

      <Card title="Create a ZIP">
        <Dropzone
          multiple
          label="Drop files to pack into a ZIP"
          onFiles={setZipFiles}
        />
        <button
          type="button"
          className={`${buttonClass} mt-3`}
          disabled={validZipFiles.length === 0}
          onClick={() => {
            const files = validZipFiles.map((p) => ({
              name: p.file.name,
              data: p.bytes,
            }));
            runSyncConversion(
              {
                name: 'Created ZIP archive',
                operation: 'archive-create-zip',
                inputName: files.map((f) => f.name).join(', '),
                inputSize: files.reduce((s, f) => s + f.data.length, 0),
              },
              () => createZip(files),
            );
          }}
        >
          Create ZIP from {validZipFiles.length} file(s)
        </button>
      </Card>

      <Card title="Inspect / extract an archive">
        <Dropzone
          accept=".zip,.gz,.tgz,.tar,application/zip,application/gzip,application/x-tar"
          label="Drop a ZIP, gzip or TAR file here"
          onFiles={(picked) => {
            setInspection(null);
            setTarList(null);
            setExtracted(null);
            setGzipOut(null);
            setArchive(picked[0] ?? null);
          }}
        />
        {archive ? (
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              className={secondaryButtonClass}
              onClick={() =>
                run(() => {
                  if (!guardUnsupported(archive)) return;
                  setInspection(inspectZip(archive.bytes));
                  setTarList(null);
                })
              }
            >
              Inspect ZIP
            </button>
            <button
              type="button"
              className={secondaryButtonClass}
              onClick={() =>
                run(() => {
                  if (!guardUnsupported(archive)) return;
                  setExtracted(extractZip(archive.bytes));
                  setInspection(null);
                })
              }
            >
              Extract ZIP
            </button>
            <button
              type="button"
              className={secondaryButtonClass}
              onClick={() =>
                run(() => {
                  if (!guardUnsupported(archive)) return;
                  setTarList(listTar(archive.bytes));
                  setInspection(null);
                })
              }
            >
              List TAR
            </button>
            <button
              type="button"
              className={secondaryButtonClass}
              onClick={() =>
                run(() => {
                  if (!guardUnsupported(archive)) return;
                  setExtracted(extractTar(archive.bytes));
                  setTarList(null);
                })
              }
            >
              Extract TAR
            </button>
            <button
              type="button"
              className={secondaryButtonClass}
              onClick={() =>
                run(() => {
                  if (!guardUnsupported(archive)) return;
                  const out = gzipDecompress(archive.bytes);
                  const name = archive.file.name.replace(/\.gz$/i, '') || 'decompressed';
                  setGzipOut({ name, size: out.length });
                  downloadBytes(out, name, 'application/octet-stream');
                })
              }
            >
              Decompress gzip (downloads result)
            </button>
          </div>
        ) : null}

        {inspection ? (
          <div className="mt-4">
            <p className="text-sm font-medium text-slate-700">
              {inspection.entryCount} entries · {formatBytes(inspection.totalSize)}{' '}
              uncompressed
            </p>
            <table className="mt-2 w-full text-sm">
              <thead>
                <tr className="text-left text-slate-500">
                  <th className="py-1 pr-2">Entry</th>
                  <th className="py-1 pr-2">Size</th>
                  <th className="py-1">Compressed</th>
                </tr>
              </thead>
              <tbody>
                {inspection.entries.map((e) => (
                  <tr key={e.name} className="border-t border-slate-100">
                    <td className="break-all py-1 pr-2">
                      {e.name}
                      {e.isDirectory ? ' (directory)' : ''}
                    </td>
                    <td className="py-1 pr-2">{formatBytes(e.size)}</td>
                    <td className="py-1">{formatBytes(e.compressedSize)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}

        {tarList ? (
          <div className="mt-4">
            <p className="text-sm font-medium text-slate-700">
              {tarList.length} entries
            </p>
            <table className="mt-2 w-full text-sm">
              <thead>
                <tr className="text-left text-slate-500">
                  <th className="py-1 pr-2">Entry</th>
                  <th className="py-1">Size</th>
                </tr>
              </thead>
              <tbody>
                {tarList.map((e) => (
                  <tr key={e.name} className="border-t border-slate-100">
                    <td className="break-all py-1 pr-2">{e.name}</td>
                    <td className="py-1">{formatBytes(e.size)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}

        {extracted ? (
          <div className="mt-4 space-y-3">
            <p className="text-sm font-medium text-slate-700">
              Extracted {extracted.files.length} file(s)
              {extracted.skipped.length > 0
                ? ` · skipped ${extracted.skipped.length}`
                : ''}
            </p>
            <ul className="space-y-2">
              {extracted.files.map((f) => (
                <li
                  key={f.name}
                  className="flex flex-wrap items-center justify-between gap-2 rounded border border-slate-200 px-3 py-2 text-sm"
                >
                  <span className="break-all">
                    {f.name} ({formatBytes(f.data.length)})
                  </span>
                  <DownloadButton
                    blob={new Blob([f.data as BlobPart])}
                    name={f.name.split('/').pop() ?? f.name}
                    label="Download"
                  />
                </li>
              ))}
            </ul>
            {extracted.files.length > 0 ? (
              <button
                type="button"
                className={secondaryButtonClass}
                onClick={() => {
                  for (const f of extracted.files) {
                    downloadBytes(
                      f.data,
                      f.name.split('/').pop() ?? f.name,
                      'application/octet-stream',
                    );
                  }
                }}
              >
                Download all extracted files
              </button>
            ) : null}
            {extracted.skipped.length > 0 ? (
              <div>
                <p className="text-sm font-medium text-slate-700">
                  Skipped entries
                </p>
                <ul className="mt-1 space-y-1 text-sm text-amber-800">
                  {extracted.skipped.map((s) => (
                    <li key={s.name}>
                      {s.name} — {s.reason}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
        ) : null}

        {gzipOut ? (
          <p className="mt-3 text-sm text-emerald-800">
            Decompressed {gzipOut.name} ({formatBytes(gzipOut.size)}) — download
            started.
          </p>
        ) : null}
      </Card>

      <Card title="Gzip compress a file">
        <p className="mb-3 text-sm text-slate-600">
          Compresses the first valid file you drop here into a{' '}
          <code>.gz</code> file.
        </p>
        <Dropzone
          label="Drop a file to gzip-compress"
          onFiles={(picked) => {
            const first = picked.find((p) => p.validation.ok);
            if (!first) return;
            runSyncConversion(
              {
                name: `Gzip ${first.file.name}`,
                operation: 'archive-gzip',
                inputName: first.file.name,
                inputSize: first.file.size,
              },
              () => gzipCompress(first.bytes, first.file.name),
            );
          }}
        />
      </Card>

      {archiveJobs.length > 0 ? (
        <Card title="Archive jobs (this session)">
          <JobList jobs={archiveJobs} emptyText="No archive jobs yet." />
        </Card>
      ) : null}
    </div>
  );
}
