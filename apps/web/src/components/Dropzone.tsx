/**
 * Dropzone: drag-and-drop + file picker with immediate validation.
 *
 * Every dropped file is read and checked with core `validateFile` +
 * `detectFormat` right away, so mislabelled, empty, or oversized files
 * are flagged before any conversion starts. Invalid files are still
 * listed (with their errors) — never silently dropped.
 */
import { useRef, useState } from 'react';
import { pickFiles, type PickedFile } from '../lib/files';
import { useAppStore } from '../store';
import { formatBytes } from '../lib/format';

export function Dropzone({
  accept,
  multiple = false,
  label = 'Drop files here or choose files',
  onFiles,
}: {
  accept?: string;
  multiple?: boolean;
  label?: string;
  onFiles: (picked: PickedFile[]) => void;
}) {
  const maxBytes = useAppStore((s) => s.settings.maxBytes);
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);
  const [picked, setPicked] = useState<PickedFile[]>([]);
  const [reading, setReading] = useState(false);

  const handle = async (files: FileList | File[]) => {
    const list = Array.from(files);
    if (list.length === 0) return;
    setReading(true);
    try {
      const result = await pickFiles(multiple ? list : list.slice(0, 1), maxBytes);
      setPicked(result);
      onFiles(result);
    } finally {
      setReading(false);
    }
  };

  return (
    <div>
      <div
        role="button"
        tabIndex={0}
        aria-label={label}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') inputRef.current?.click();
        }}
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          void handle(e.dataTransfer.files);
        }}
        className={`cursor-pointer rounded-lg border-2 border-dashed px-4 py-8 text-center text-sm ${
          dragOver
            ? 'border-slate-900 bg-slate-100 text-slate-900'
            : 'border-slate-300 bg-slate-50 text-slate-600 hover:border-slate-400'
        }`}
      >
        <p className="font-medium">{label}</p>
        <p className="mt-1 text-xs text-slate-500">
          Max file size {formatBytes(maxBytes)} (change in Settings). Files stay
          on your device.
        </p>
        {reading ? <p className="mt-2 text-xs">Reading files…</p> : null}
      </div>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        className="hidden"
        onChange={(e) => {
          if (e.target.files) void handle(e.target.files);
          e.target.value = '';
        }}
      />
      {picked.length > 0 ? (
        <ul className="mt-3 space-y-2">
          {picked.map((p) => (
            <li
              key={`${p.file.name}-${p.file.size}`}
              className={`rounded-md border px-3 py-2 text-sm ${
                p.validation.ok
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                  : 'border-red-200 bg-red-50 text-red-900'
              }`}
            >
              <span className="font-medium">{p.file.name}</span>{' '}
              <span className="text-xs">
                ({formatBytes(p.file.size)}
                {p.detected ? `, detected: ${p.detected.formatId}` : ', format unknown'})
              </span>
              {!p.validation.ok ? (
                <ul className="mt-1 list-disc pl-5 text-xs">
                  {p.validation.errors.map((err) => (
                    <li key={err}>{err}</li>
                  ))}
                </ul>
              ) : null}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
