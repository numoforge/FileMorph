import { downloadBlob } from '../lib/download';

/** Download button for a finished job's output blob. */
export function DownloadButton({
  blob,
  name,
  label = 'Download',
}: {
  blob: Blob;
  name: string;
  label?: string;
}) {
  return (
    <button
      type="button"
      onClick={() => downloadBlob(blob, name)}
      className="rounded-md bg-emerald-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-600"
    >
      {label} ({name})
    </button>
  );
}
