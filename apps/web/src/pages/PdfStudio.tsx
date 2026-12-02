/**
 * PDF Studio — merge, split, reorder, rotate, delete pages,
 * image-to-PDF, text extract, info, PDF-to-image.
 *
 * All conversions run through the JobEngine (see Queue / History);
 * inspections (info, text) run inline and show their results here.
 * Password-protected PDFs are rejected by the converters with a clear
 * error — never decrypted.
 */
import { useMemo, useState } from 'react';
import {
  deletePages,
  extractText,
  getPdfInfo,
  imageToPdf,
  mergePdfs,
  pdfToImage,
  reorderPdf,
  rotatePdf,
  splitPdf,
  type PdfInfo,
  type PdfRotation,
} from '@filemorph/converters';
import { Dropzone } from '../components/Dropzone';
import { JobList } from '../components/JobList';
import {
  buttonClass,
  Card,
  Field,
  inputClass,
  Notice,
  secondaryButtonClass,
} from '../components/ui';
import { formatBytes } from '../lib/format';
import type { PickedFile } from '../lib/files';
import { pageListSchema } from '../lib/routing';
import { runConversion, useAppStore } from '../store';

function canvasAvailable(): boolean {
  try {
    return (
      typeof document !== 'undefined' &&
      document.createElement('canvas').getContext('2d') !== null
    );
  } catch {
    return false;
  }
}

export function PdfStudio() {
  const jobs = useAppStore((s) => s.jobs);
  const [picked, setPicked] = useState<PickedFile[]>([]);
  const [images, setImages] = useState<PickedFile[]>([]);
  const [pageInput, setPageInput] = useState('');
  const [orderInput, setOrderInput] = useState('');
  const [angle, setAngle] = useState<PdfRotation>(90);
  const [renderPage, setRenderPage] = useState('1');
  const [info, setInfo] = useState<PdfInfo | null>(null);
  const [text, setText] = useState<{ pages: string[]; pageCount: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const validPdfs = useMemo(
    () => picked.filter((p) => p.validation.ok),
    [picked],
  );
  const firstPdf = validPdfs[0];
  const validImages = useMemo(
    () =>
      images.filter(
        (p) =>
          p.validation.ok &&
          (p.detected?.formatId === 'png' || p.detected?.formatId === 'jpeg'),
      ),
    [images],
  );
  const canRender = canvasAvailable();
  const pdfJobs = useMemo(
    () => jobs.filter((j) => j.operation.startsWith('pdf-')),
    [jobs],
  );

  const parsePages = (raw: string): number[] | null => {
    const parsed = pageListSchema.safeParse(raw);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Invalid page list.');
      return null;
    }
    setError(null);
    return parsed.data;
  };

  const needPdf = (): PickedFile | null => {
    if (!firstPdf) {
      setError('Drop a valid PDF first.');
      return null;
    }
    return firstPdf;
  };

  const runInline = async (fn: () => Promise<void>) => {
    setError(null);
    setBusy(true);
    try {
      await fn();
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold text-slate-900">PDF Studio</h1>
        <p className="mt-1 text-sm text-slate-600">
          Merge, split, reorder, rotate and delete pages, build a PDF from
          images, extract text, or render a page to PNG. Password-protected
          PDFs are not supported.
        </p>
      </div>

      <Card title="1 · Choose PDF file(s)">
        <Dropzone
          accept="application/pdf,.pdf"
          multiple
          label="Drop PDF file(s) here or choose files"
          onFiles={setPicked}
        />
        {picked.length > 0 ? (
          <p className="mt-2 text-xs text-slate-500">
            {validPdfs.length} of {picked.length} file(s) valid for conversion.
            Merge uses all valid files in order; other operations use the
            first valid file ({firstPdf?.file.name ?? 'none'}).
          </p>
        ) : null}
      </Card>

      {error ? <Notice tone="error">{error}</Notice> : null}

      <div className="grid gap-4 md:grid-cols-2">
        <Card title="Info & text">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              className={secondaryButtonClass}
              disabled={!firstPdf || busy}
              onClick={() =>
                void runInline(async () => {
                  const pdf = needPdf();
                  if (!pdf) return;
                  setInfo(await getPdfInfo(pdf.bytes));
                })
              }
            >
              Show info
            </button>
            <button
              type="button"
              className={secondaryButtonClass}
              disabled={!firstPdf || busy}
              onClick={() =>
                void runInline(async () => {
                  const pdf = needPdf();
                  if (!pdf) return;
                  setText(await extractText(pdf.bytes));
                })
              }
            >
              Extract text
            </button>
          </div>
          {info ? (
            <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm">
              <dt className="font-medium text-slate-700">Pages</dt>
              <dd>{info.pageCount}</dd>
              <dt className="font-medium text-slate-700">Size</dt>
              <dd>{formatBytes(info.size)}</dd>
              {info.title ? (
                <>
                  <dt className="font-medium text-slate-700">Title</dt>
                  <dd>{info.title}</dd>
                </>
              ) : null}
              {info.author ? (
                <>
                  <dt className="font-medium text-slate-700">Author</dt>
                  <dd>{info.author}</dd>
                </>
              ) : null}
              <dt className="font-medium text-slate-700">Encrypted</dt>
              <dd>No (encrypted PDFs are rejected)</dd>
            </dl>
          ) : null}
          {text ? (
            <div className="mt-3 space-y-2">
              <p className="text-sm font-medium text-slate-700">
                Extracted text — {text.pageCount} page(s)
              </p>
              {text.pages.map((pageText, i) => (
                <div key={i} className="rounded border border-slate-200 p-2">
                  <p className="text-xs font-medium text-slate-500">
                    Page {i + 1}
                  </p>
                  <pre className="whitespace-pre-wrap text-sm text-slate-800">
                    {pageText || '(no text on this page)'}
                  </pre>
                </div>
              ))}
            </div>
          ) : null}
        </Card>

        <Card title="Merge (all valid PDFs, in order)">
          <p className="mb-3 text-sm text-slate-600">
            Combines every valid PDF you dropped, preserving file and page
            order.
          </p>
          <button
            type="button"
            className={buttonClass}
            disabled={validPdfs.length === 0}
            onClick={() => {
              const inputs = validPdfs.map((p) => p.bytes);
              runConversion(
                {
                  name: 'Merged PDF',
                  operation: 'pdf-merge',
                  inputName: validPdfs.map((p) => p.file.name).join(', '),
                  inputSize: validPdfs.reduce((s, p) => s + p.file.size, 0),
                },
                async () => mergePdfs(inputs),
              );
            }}
          >
            Merge {validPdfs.length > 0 ? `${validPdfs.length} PDF(s)` : ''}
          </button>
        </Card>

        <Card title="Split by page list">
          <Field label="Pages (e.g. 1, 3-5)" hint="1-based page numbers; ranges are inclusive.">
            <input
              className={inputClass}
              value={pageInput}
              onChange={(e) => setPageInput(e.target.value)}
              placeholder="1, 3-5"
            />
          </Field>
          <button
            type="button"
            className={`${buttonClass} mt-3`}
            disabled={!firstPdf}
            onClick={() => {
              const pdf = needPdf();
              const pages = parsePages(pageInput);
              if (!pdf || !pages) return;
              runConversion(
                {
                  name: `Split ${pdf.file.name}`,
                  operation: 'pdf-split',
                  inputName: pdf.file.name,
                  inputSize: pdf.file.size,
                },
                async () => splitPdf(pdf.bytes, pages),
              );
            }}
          >
            Split
          </button>
        </Card>

        <Card title="Reorder pages">
          <Field
            label="New order (e.g. 3, 1, 2)"
            hint="A permutation of every page, 1-based. All pages must appear exactly once."
          >
            <input
              className={inputClass}
              value={orderInput}
              onChange={(e) => setOrderInput(e.target.value)}
              placeholder="3, 1, 2"
            />
          </Field>
          <button
            type="button"
            className={`${buttonClass} mt-3`}
            disabled={!firstPdf}
            onClick={() => {
              const pdf = needPdf();
              const order = parsePages(orderInput);
              if (!pdf || !order) return;
              runConversion(
                {
                  name: `Reordered ${pdf.file.name}`,
                  operation: 'pdf-reorder',
                  inputName: pdf.file.name,
                  inputSize: pdf.file.size,
                },
                async () => reorderPdf(pdf.bytes, order),
              );
            }}
          >
            Reorder
          </button>
        </Card>

        <Card title="Rotate / delete pages">
          <div className="space-y-3">
            <Field label="Pages (e.g. 2, 4-5)">
              <input
                className={inputClass}
                value={pageInput}
                onChange={(e) => setPageInput(e.target.value)}
                placeholder="2, 4-5"
              />
            </Field>
            <Field label="Rotation angle">
              <select
                className={inputClass}
                value={angle}
                onChange={(e) => setAngle(Number(e.target.value) as PdfRotation)}
              >
                <option value={90}>90°</option>
                <option value={180}>180°</option>
                <option value={270}>270°</option>
                <option value={0}>0° (reset)</option>
              </select>
            </Field>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                className={buttonClass}
                disabled={!firstPdf}
                onClick={() => {
                  const pdf = needPdf();
                  const pages = parsePages(pageInput);
                  if (!pdf || !pages) return;
                  runConversion(
                    {
                      name: `Rotated ${pdf.file.name}`,
                      operation: 'pdf-rotate',
                      inputName: pdf.file.name,
                      inputSize: pdf.file.size,
                    },
                    async () => rotatePdf(pdf.bytes, pages, angle),
                  );
                }}
              >
                Rotate
              </button>
              <button
                type="button"
                className={secondaryButtonClass}
                disabled={!firstPdf}
                onClick={() => {
                  const pdf = needPdf();
                  const pages = parsePages(pageInput);
                  if (!pdf || !pages) return;
                  runConversion(
                    {
                      name: `Pages deleted from ${pdf.file.name}`,
                      operation: 'pdf-delete-pages',
                      inputName: pdf.file.name,
                      inputSize: pdf.file.size,
                    },
                    async () => deletePages(pdf.bytes, pages),
                  );
                }}
              >
                Delete pages
              </button>
            </div>
          </div>
        </Card>

        <Card title="Image to PDF">
          <p className="mb-3 text-sm text-slate-600">
            One page per image, page sized to the image. PNG and JPEG only —
            WebP is not embeddable by the PDF engine.
          </p>
          <Dropzone
            accept="image/png,image/jpeg"
            multiple
            label="Drop PNG / JPEG image(s) here"
            onFiles={setImages}
          />
          <button
            type="button"
            className={`${buttonClass} mt-3`}
            disabled={validImages.length === 0}
            onClick={() => {
              runConversion(
                {
                  name: 'Images to PDF',
                  operation: 'pdf-image-to-pdf',
                  inputName: validImages.map((p) => p.file.name).join(', '),
                  inputSize: validImages.reduce((s, p) => s + p.file.size, 0),
                },
                async () =>
                  imageToPdf(
                    validImages.map((p) => ({
                      data: p.bytes,
                      mime:
                        p.detected?.formatId === 'png'
                          ? 'image/png'
                          : 'image/jpeg',
                      name: p.file.name,
                    })),
                  ),
              );
            }}
          >
            Build PDF from {validImages.length} image(s)
          </button>
        </Card>

        <Card title="PDF to image (PNG)">
          {!canRender ? (
            <Notice tone="warn">
              PDF-to-image needs a browser canvas, and none is available in
              this runtime — so this button stays disabled.
            </Notice>
          ) : null}
          <div className="mt-3 space-y-3">
            <Field label="Page to render (1-based)">
              <input
                className={inputClass}
                value={renderPage}
                onChange={(e) => setRenderPage(e.target.value)}
                inputMode="numeric"
              />
            </Field>
            <button
              type="button"
              className={buttonClass}
              disabled={!firstPdf || !canRender}
              onClick={() => {
                const pdf = needPdf();
                const page = Number(renderPage);
                if (!pdf || !Number.isInteger(page) || page < 1) {
                  setError('Enter a valid 1-based page number.');
                  return;
                }
                runConversion(
                  {
                    name: `Page ${page} of ${pdf.file.name} as PNG`,
                    operation: 'pdf-to-image',
                    inputName: pdf.file.name,
                    inputSize: pdf.file.size,
                  },
                  async () => pdfToImage(pdf.bytes, { page, scale: 2 }),
                );
              }}
            >
              Render page to PNG
            </button>
          </div>
        </Card>
      </div>

      {pdfJobs.length > 0 ? (
        <Card title="PDF jobs (this session)">
          <JobList jobs={pdfJobs} emptyText="No PDF jobs yet." />
        </Card>
      ) : null}
    </div>
  );
}
