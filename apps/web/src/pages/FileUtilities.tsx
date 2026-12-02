/**
 * File Utilities — file info (incl. SHA-256), duplicate detection,
 * batch rename plan preview.
 *
 * Rename planning is preview-only: the plan is applied when you
 * download each file under its new name. Nothing on disk is renamed
 * (the app cannot touch your filesystem).
 */
import { useMemo, useState } from 'react';
import {
  findDuplicates,
  getFileInfo,
  planBatchRename,
  type DuplicateGroup,
  type FileInfo,
} from '@filemorph/converters';
import { Dropzone } from '../components/Dropzone';
import {
  buttonClass,
  Card,
  Field,
  inputClass,
  Notice,
} from '../components/ui';
import { downloadBytes } from '../lib/download';
import { formatBytes } from '../lib/format';
import type { PickedFile } from '../lib/files';

export function FileUtilities() {
  const [picked, setPicked] = useState<PickedFile[]>([]);
  const [infos, setInfos] = useState<FileInfo[]>([]);
  const [groups, setGroups] = useState<DuplicateGroup[] | null>(null);
  const [pattern, setPattern] = useState('{name}-{n}.{ext}');
  const [plan, setPlan] = useState<{ from: string; to: string }[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const valid = useMemo(() => picked.filter((p) => p.validation.ok), [picked]);
  const byName = useMemo(
    () => new Map(picked.map((p) => [p.file.name, p])),
    [picked],
  );

  const computeInfo = async (): Promise<FileInfo[]> => {
    setError(null);
    setBusy(true);
    try {
      const result: FileInfo[] = [];
      for (const p of valid) {
        result.push(
          await getFileInfo(
            { name: p.file.name, size: p.file.size, type: p.file.type },
            p.bytes,
          ),
        );
      }
      setInfos(result);
      return result;
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
      return [];
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold text-slate-900">File Utilities</h1>
        <p className="mt-1 text-sm text-slate-600">
          Inspect files, find duplicates by content hash, and preview a batch
          rename before applying it on download.
        </p>
      </div>

      {error ? <Notice tone="error">{error}</Notice> : null}

      <Card title="Choose files">
        <Dropzone multiple label="Drop files here or choose files" onFiles={setPicked} />
        <p className="mt-2 text-xs text-slate-500">
          {valid.length} of {picked.length} file(s) valid.
        </p>
      </Card>

      <Card title="File info (SHA-256)">
        <button
          type="button"
          className={buttonClass}
          disabled={valid.length === 0 || busy}
          onClick={() => void computeInfo()}
        >
          Inspect {valid.length} file(s)
        </button>
        {infos.length > 0 ? (
          <table className="mt-3 w-full text-sm">
            <thead>
              <tr className="text-left text-slate-500">
                <th className="py-1 pr-2">Name</th>
                <th className="py-1 pr-2">Format</th>
                <th className="py-1 pr-2">Size</th>
                <th className="py-1">SHA-256</th>
              </tr>
            </thead>
            <tbody>
              {infos.map((info) => (
                <tr key={info.name} className="border-t border-slate-100 align-top">
                  <td className="break-all py-1 pr-2">{info.name}</td>
                  <td className="py-1 pr-2">
                    {info.format}
                    <span className="block text-xs text-slate-500">{info.mime}</span>
                  </td>
                  <td className="py-1 pr-2">{formatBytes(info.size)}</td>
                  <td className="break-all py-1 font-mono text-xs">{info.sha256}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : null}
      </Card>

      <Card title="Duplicate detection">
        <p className="mb-3 text-sm text-slate-600">
          Groups files with identical content (SHA-256). Only groups with more
          than one file are shown.
        </p>
        <button
          type="button"
          className={buttonClass}
          disabled={valid.length === 0 || busy}
          onClick={() =>
            void computeInfo().then((result) =>
              setGroups(
                findDuplicates(
                  result.map((i) => ({ name: i.name, hash: i.sha256 })),
                ),
              ),
            )
          }
        >
          Hash &amp; find duplicates
        </button>
        {groups ? (
          groups.length === 0 ? (
            <p className="mt-3 text-sm text-slate-600">
              No duplicates found among the inspected files.
            </p>
          ) : (
            <ul className="mt-3 space-y-3">
              {groups.map((g) => (
                <li key={g.hash} className="rounded border border-slate-200 p-3 text-sm">
                  <p className="font-mono text-xs text-slate-500">
                    SHA-256 {g.hash.slice(0, 16)}…
                  </p>
                  <ul className="mt-1 list-disc pl-5">
                    {g.names.map((n) => (
                      <li key={n}>{n}</li>
                    ))}
                  </ul>
                </li>
              ))}
            </ul>
          )
        ) : null}
      </Card>

      <Card title="Batch rename — preview, then apply on download">
        <Field
          label="Rename pattern"
          hint="Placeholders: {name} basename, {ext} extension, {n} 1-based index (zero-padded). Collisions are rejected."
        >
          <input
            className={inputClass}
            value={pattern}
            onChange={(e) => setPattern(e.target.value)}
          />
        </Field>
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            className={buttonClass}
            disabled={valid.length === 0}
            onClick={() => {
              setError(null);
              try {
                setPlan(
                  planBatchRename(
                    valid.map((p) => ({ name: p.file.name })),
                    pattern,
                  ),
                );
              } catch (err) {
                setPlan(null);
                setError(err instanceof Error ? err.message : String(err));
              }
            }}
          >
            Preview plan
          </button>
          <button
            type="button"
            className={`${buttonClass} ml-2`}
            disabled={!plan}
            onClick={() => {
              if (!plan) return;
              for (const entry of plan) {
                const p = byName.get(entry.from);
                if (p) downloadBytes(p.bytes, entry.to, p.file.type || 'application/octet-stream');
              }
            }}
          >
            Download renamed copies
          </button>
        </div>
        {plan ? (
          <table className="mt-3 w-full text-sm">
            <thead>
              <tr className="text-left text-slate-500">
                <th className="py-1 pr-2">From</th>
                <th className="py-1">To</th>
              </tr>
            </thead>
            <tbody>
              {plan.map((row) => (
                <tr key={row.from} className="border-t border-slate-100">
                  <td className="break-all py-1 pr-2">{row.from}</td>
                  <td className="break-all py-1">{row.to}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : null}
      </Card>
    </div>
  );
}
