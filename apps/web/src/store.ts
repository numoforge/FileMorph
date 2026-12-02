/**
 * App store (Zustand): JobEngine jobs, persisted history, settings.
 *
 * Jobs run through @filemorph/core's JobEngine with bounded
 * concurrency. Completed outputs are kept ONLY in memory (module-level
 * map) — history persisted via core storage is metadata only, never
 * file bytes, so nothing that could reconstruct a user's file is
 * stored. Settings persist in localStorage.
 */
import { create } from 'zustand';
import {
  DEFAULT_MAX_BYTES,
  JobEngine,
  clearHistory as coreClearHistory,
  loadHistory,
  saveHistoryEntry,
  type ConversionResult,
  type Job,
  type JobMeta,
  type JobTask,
} from '@filemorph/core';
import { settingsSchema, type SettingsInput } from './lib/routing';

export const SETTINGS_KEY = 'filemorph.settings.v1';

export const DEFAULT_SETTINGS: SettingsInput = {
  maxBytes: DEFAULT_MAX_BYTES,
  concurrency: 2,
};

export const ACTIVE_STATUSES: Job['status'][] = [
  'queued',
  'validating',
  'processing',
  'verifying',
];

export const TERMINAL_STATUSES: Job['status'][] = [
  'completed',
  'failed',
  'cancelled',
];

/** In-memory output blobs, keyed by job id. Never persisted. */
const outputBlobs = new Map<string, Blob>();

export function getOutputBlob(jobId: string): Blob | undefined {
  return outputBlobs.get(jobId);
}

function loadSettings(): SettingsInput {
  try {
    if (typeof localStorage === 'undefined') return DEFAULT_SETTINGS;
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = settingsSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : DEFAULT_SETTINGS;
  } catch {
    return DEFAULT_SETTINGS;
  }
}

interface AppState {
  settings: SettingsInput;
  engine: JobEngine;
  jobs: Job[];
  history: Job[];
  historyLoaded: boolean;
  /** True while any job is queued/validating/processing/verifying. */
  hasActiveJobs: boolean;
  setSettings: (patch: Partial<SettingsInput>) => { ok: boolean; error?: string };
  /** Submit a conversion task; returns the created job. */
  submitJob: (meta: JobMeta, task: JobTask) => Job;
  cancelJob: (id: string) => boolean;
  refreshHistory: () => Promise<void>;
  clearHistory: () => Promise<void>;
}

const savedHistoryIds = new Set<string>();

function attachEngine(
  engine: JobEngine,
  set: (patch: Partial<AppState>) => void,
  get: () => AppState,
): () => void {
  return engine.onChange((jobs) => {
    set({
      jobs,
      hasActiveJobs: jobs.some((j) => ACTIVE_STATUSES.includes(j.status)),
    });
    // Persist newly-terminal jobs (metadata only) exactly once each.
    for (const job of jobs) {
      if (!TERMINAL_STATUSES.includes(job.status)) continue;
      if (savedHistoryIds.has(job.id)) continue;
      savedHistoryIds.add(job.id);
      void saveHistoryEntry(job).then(() => {
        const { history } = get();
        if (!history.some((h) => h.id === job.id)) {
          set({ history: [job, ...history] });
        }
      });
    }
  });
}

export const useAppStore = create<AppState>()((set, get) => {
  const settings = loadSettings();
  const engine = new JobEngine({ concurrency: settings.concurrency });
  attachEngine(engine, set, get);

  return {
    settings,
    engine,
    jobs: [],
    history: [],
    historyLoaded: false,
    hasActiveJobs: false,

    setSettings: (patch) => {
      const next = { ...get().settings, ...patch };
      const parsed = settingsSchema.safeParse(next);
      if (!parsed.success) {
        return {
          ok: false,
          error: parsed.error.issues[0]?.message ?? 'Invalid settings.',
        };
      }
      const validated = parsed.data;
      let nextEngine = get().engine;
      if (validated.concurrency !== get().settings.concurrency) {
        // Rebuild the engine so the new limit applies to future jobs.
        // Callers keep this disabled while jobs are active.
        nextEngine = new JobEngine({ concurrency: validated.concurrency });
        attachEngine(nextEngine, set, get);
      }
      try {
        localStorage.setItem(SETTINGS_KEY, JSON.stringify(validated));
      } catch {
        // Private mode / disabled storage: settings still apply in-memory.
      }
      set({ settings: validated, engine: nextEngine });
      return { ok: true };
    },

    submitJob: (meta, task) => {
      const { engine } = get();
      let job: Job;
      const wrapped: JobTask = async (signal, report) => {
        const result: ConversionResult = await task(signal, report);
        // Capture the output blob before the engine marks completion,
        // so the download button can read it on the next render.
        outputBlobs.set(job.id, result.blob);
        return result;
      };
      job = engine.submit(wrapped, meta);
      return job;
    },

    cancelJob: (id) => get().engine.cancel(id),

    refreshHistory: async () => {
      const history = await loadHistory();
      for (const job of history) savedHistoryIds.add(job.id);
      set({ history, historyLoaded: true });
    },

    clearHistory: async () => {
      await coreClearHistory();
      for (const job of get().history) savedHistoryIds.delete(job.id);
      set({ history: [] });
    },
  };
});

/** Convenience wrapper: run a converter that returns a ConversionResult. */
export function runConversion(
  meta: JobMeta,
  fn: (signal: AbortSignal, report: (p: number | null) => void) => Promise<ConversionResult>,
): Job {
  return useAppStore.getState().submitJob(meta, fn);
}

/** Convenience wrapper for synchronous converters (e.g. createZip). */
export function runSyncConversion(
  meta: JobMeta,
  fn: () => ConversionResult,
): Job {
  return runConversion(meta, async () => fn());
}
