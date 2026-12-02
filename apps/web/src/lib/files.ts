/**
 * File reading + immediate validation helpers.
 *
 * Every picked file is read into bytes once and validated with
 * @filemorph/core (`validateFile` + `detectFormat`) so the user gets
 * feedback before any conversion starts. Nothing is uploaded: bytes
 * stay in memory in this tab only.
 */
import {
  detectFormat,
  validateFile,
  type DetectedFormat,
  type ValidationResult,
} from '@filemorph/core';

export async function readBytes(file: File | Blob): Promise<Uint8Array> {
  return new Uint8Array(await file.arrayBuffer());
}

export interface PickedFile {
  file: File;
  bytes: Uint8Array;
  validation: ValidationResult;
  detected: DetectedFormat | null;
}

/** Read a File and validate it against the current size limit. */
export async function pickFile(
  file: File,
  maxBytes: number,
): Promise<PickedFile> {
  const bytes = await readBytes(file);
  const validation = validateFile(
    { name: file.name, size: file.size, type: file.type },
    bytes,
    { maxBytes },
  );
  const detected = detectFormat(bytes, file.name);
  return { file, bytes, validation, detected };
}

/** Read + validate several files; never throws for a single bad file. */
export async function pickFiles(
  files: File[],
  maxBytes: number,
): Promise<PickedFile[]> {
  return Promise.all(files.map((f) => pickFile(f, maxBytes)));
}
