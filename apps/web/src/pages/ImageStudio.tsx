/**
 * Image Studio — real conversion via @filemorph/converters `convertImage`
 * (canvas-based, PNG / JPEG / WebP output; PNG / JPEG / GIF / WebP / BMP
 * input). Resize / rotate / flip / quality are validated with Zod
 * before the job is submitted. Conversion needs a browser canvas +
 * createImageBitmap; without them the button stays disabled with a reason.
 */
import { useMemo, useState } from 'react';
import {
  convertImage,
  getImageInfo,
  IMAGE_NO_CANVAS_MESSAGE,
  type ImageInfo,
  type SupportedEncodeFormat,
} from '@filemorph/converters';
import { Dropzone } from '../components/Dropzone';
import { JobList } from '../components/JobList';
import {
  buttonClass,
  Card,
  Field,
  inputClass,
  Notice,
} from '../components/ui';
import { formatBytes } from '../lib/format';
import type { PickedFile } from '../lib/files';
import { imageOptionsSchema } from '../lib/routing';
import { runConversion, useAppStore } from '../store';

function canvasEnvAvailable(): boolean {
  try {
    return (
      typeof document !== 'undefined' &&
      document.createElement('canvas').getContext('2d') !== null &&
      typeof globalThis.createImageBitmap === 'function'
    );
  } catch {
    return false;
  }
}

export function ImageStudio() {
  const jobs = useAppStore((s) => s.jobs);
  const [picked, setPicked] = useState<PickedFile[]>([]);
  const [info, setInfo] = useState<ImageInfo | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [format, setFormat] = useState<SupportedEncodeFormat>('webp');
  const [quality, setQuality] = useState('85');
  const [width, setWidth] = useState('');
  const [height, setHeight] = useState('');
  const [rotate, setRotate] = useState('0');
  const [flipH, setFlipH] = useState(false);
  const [flipV, setFlipV] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const first = useMemo(
    () => picked.find((p) => p.validation.ok),
    [picked],
  );
  const canConvert = canvasEnvAvailable();
  const imageJobs = useMemo(
    () => jobs.filter((j) => j.operation.startsWith('image-')),
    [jobs],
  );

  const handleFiles = (next: PickedFile[]) => {
    setPicked(next);
    setInfo(null);
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);
    const valid = next.find((p) => p.validation.ok);
    if (!valid) return;
    setInfo(getImageInfo(valid.bytes, valid.file.name));
    setPreviewUrl(URL.createObjectURL(valid.file));
  };

  const convert = () => {
    setError(null);
    if (!first) {
      setError('Drop a valid image first.');
      return;
    }
    if (!canConvert) {
      setError(IMAGE_NO_CANVAS_MESSAGE);
      return;
    }
    const parsed = imageOptionsSchema.safeParse({
      format,
      quality: format === 'png' ? undefined : Number(quality),
      width: width.trim() === '' ? undefined : Number(width),
      height: height.trim() === '' ? undefined : Number(height),
      rotate: Number(rotate),
      flipHorizontal: flipH,
      flipVertical: flipV,
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Invalid image options.');
      return;
    }
    const opts = parsed.data;
    runConversion(
      {
        name: `Convert ${first.file.name} to ${opts.format}`,
        operation: 'image-convert',
        inputName: first.file.name,
        inputSize: first.file.size,
      },
      async () =>
        convertImage(
          { data: first.bytes, name: first.file.name },
          {
            format: opts.format,
            quality:
              opts.quality === undefined ? undefined : opts.quality / 100,
            width: opts.width,
            height: opts.height,
            rotate: opts.rotate,
            flipH: opts.flipHorizontal,
            flipV: opts.flipVertical,
          },
        ),
    );
  };

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Image Studio</h1>
        <p className="mt-1 text-sm text-slate-600">
          Convert images to PNG, JPEG or WebP, with optional resize, rotate
          and flip. Input: PNG, JPEG, GIF, WebP, BMP. Re-encoding strips
          EXIF/metadata. AVIF, GIF, BMP, TIFF and HEIC encoding are not
          supported.
        </p>
      </div>

      {!canConvert ? (
        <Notice tone="warn">
          Image conversion needs a browser canvas and createImageBitmap, and
          they are not available in this runtime — so the convert button
          stays disabled.
        </Notice>
      ) : null}
      {error ? <Notice tone="error">{error}</Notice> : null}

      <Card title="1 · Choose an image">
        <Dropzone
          accept="image/png,image/jpeg,image/gif,image/webp,image/bmp"
          label="Drop an image here or choose a file"
          onFiles={handleFiles}
        />
        {info && previewUrl ? (
          <div className="mt-4 space-y-2 text-sm">
            <img
              src={previewUrl}
              alt={`Preview of ${first?.file.name ?? 'image'}`}
              className="max-h-64 max-w-full rounded border border-slate-200"
            />
            <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1">
              <dt className="font-medium text-slate-700">Format</dt>
              <dd>{info.format ?? 'unknown'}</dd>
              <dt className="font-medium text-slate-700">Dimensions</dt>
              <dd>
                {info.width !== null && info.height !== null
                  ? `${info.width} × ${info.height} px`
                  : 'unknown'}
              </dd>
              <dt className="font-medium text-slate-700">Size</dt>
              <dd>{formatBytes(info.size)}</dd>
            </dl>
          </div>
        ) : null}
      </Card>

      <Card title="2 · Conversion options">
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Output format">
            <select
              className={inputClass}
              value={format}
              onChange={(e) =>
                setFormat(e.target.value as SupportedEncodeFormat)
              }
            >
              <option value="webp">WebP</option>
              <option value="jpeg">JPEG</option>
              <option value="png">PNG</option>
            </select>
          </Field>
          {format !== 'png' ? (
            <Field
              label={`Quality (${quality}%)`}
              hint="Applies to JPEG / WebP output only."
            >
              <input
                type="range"
                min={1}
                max={100}
                value={quality}
                onChange={(e) => setQuality(e.target.value)}
                className="w-full"
              />
            </Field>
          ) : null}
          <Field label="Width (px, optional)" hint="Leave blank to keep the original width.">
            <input
              className={inputClass}
              value={width}
              onChange={(e) => setWidth(e.target.value)}
              inputMode="numeric"
              placeholder="e.g. 800"
            />
          </Field>
          <Field label="Height (px, optional)" hint="Leave blank to keep the original height.">
            <input
              className={inputClass}
              value={height}
              onChange={(e) => setHeight(e.target.value)}
              inputMode="numeric"
              placeholder="e.g. 600"
            />
          </Field>
          <Field label="Rotate">
            <select
              className={inputClass}
              value={rotate}
              onChange={(e) => setRotate(e.target.value)}
            >
              <option value="0">0°</option>
              <option value="90">90°</option>
              <option value="180">180°</option>
              <option value="270">270°</option>
            </select>
          </Field>
          <div className="flex items-end gap-6 pb-1 text-sm">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={flipH}
                onChange={(e) => setFlipH(e.target.checked)}
              />
              Flip horizontal
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={flipV}
                onChange={(e) => setFlipV(e.target.checked)}
              />
              Flip vertical
            </label>
          </div>
        </div>
        <button
          type="button"
          className={`${buttonClass} mt-4`}
          disabled={!first || !canConvert}
          onClick={convert}
        >
          Convert to {format.toUpperCase()}
        </button>
      </Card>

      {imageJobs.length > 0 ? (
        <Card title="Image jobs (this session)">
          <JobList jobs={imageJobs} emptyText="No image jobs yet." />
        </Card>
      ) : null}
    </div>
  );
}
