/**
 * DOM-free store smoke tests: defaults, settings validation, job
 * submission through the real JobEngine, cancel, and history
 * persistence (IndexedDB is unavailable in node, so core storage
 * falls back to its in-memory store).
 */
import { describe, expect, it } from 'vitest';
import { getOutputBlob, useAppStore } from '../src/store';

function waitFor(
  check: () => boolean,
  timeoutMs = 5000,
): Promise<void> {
  const start = Date.now();
  return new Promise((resolve, reject) => {
    const tick = () => {
      if (check()) return resolve();
      if (Date.now() - start > timeoutMs) {
        return reject(new Error('waitFor timed out'));
      }
      setTimeout(tick, 10);
    };
    tick();
  });
}

describe('app store', () => {
  it('starts with sane defaults', () => {
    const s = useAppStore.getState();
    expect(s.settings.maxBytes).toBe(100 * 1024 * 1024);
    expect(s.settings.concurrency).toBe(2);
    expect(s.jobs).toEqual([]);
    expect(s.hasActiveJobs).toBe(false);
  });

  it('rejects invalid settings and keeps the old ones', () => {
    const before = useAppStore.getState().settings;
    const result = useAppStore.getState().setSettings({ concurrency: 99 });
    expect(result.ok).toBe(false);
    expect(result.error).toBeTruthy();
    expect(useAppStore.getState().settings).toEqual(before);
  });

  it('rebuilds the engine when concurrency changes', () => {
    const before = useAppStore.getState().engine;
    const result = useAppStore.getState().setSettings({ concurrency: 1 });
    expect(result.ok).toBe(true);
    expect(useAppStore.getState().settings.concurrency).toBe(1);
    expect(useAppStore.getState().engine).not.toBe(before);
    // Restore the default for later tests.
    expect(useAppStore.getState().setSettings({ concurrency: 2 }).ok).toBe(true);
  });

  it('runs a job to completion and keeps its output blob in memory', async () => {
    const job = useAppStore.getState().submitJob(
      {
        name: 'test job',
        operation: 'test-op',
        inputName: 'in.txt',
        inputSize: 3,
      },
      async (_signal, report) => {
        report(null); // indeterminate progress
        return { blob: new Blob(['abc']), name: 'out.txt', meta: {} };
      },
    );
    // submit() returns a snapshot; the engine may already have moved
    // the job to 'validating' synchronously, so assert "not terminal".
    expect(['queued', 'validating', 'processing']).toContain(job.status);
    await waitFor(
      () =>
        useAppStore
          .getState()
          .jobs.find((j) => j.id === job.id)?.status === 'completed',
    );
    const done = useAppStore.getState().jobs.find((j) => j.id === job.id);
    expect(done?.outputName).toBe('out.txt');
    expect(done?.outputSize).toBe(3);
    expect(await getOutputBlob(job.id)?.text()).toBe('abc');
  });

  it('persists completed jobs to history (metadata only)', async () => {
    const s = useAppStore.getState();
    await waitFor(() => s.history.length > 0 || useAppStore.getState().history.length > 0);
    await useAppStore.getState().refreshHistory();
    const history = useAppStore.getState().history;
    expect(history.some((j) => j.operation === 'test-op')).toBe(true);
  });

  it('cancels a queued job', async () => {
    // Block the single slot with a slow job so the next one stays queued.
    useAppStore.getState().setSettings({ concurrency: 1 });
    const slow = useAppStore.getState().submitJob(
      { name: 'slow', operation: 'test-slow', inputName: 'a', inputSize: 1 },
      async () => {
        await new Promise((r) => setTimeout(r, 200));
        return { blob: new Blob(['x']), name: 'slow.out', meta: {} };
      },
    );
    const queued = useAppStore.getState().submitJob(
      { name: 'queued', operation: 'test-queued', inputName: 'b', inputSize: 1 },
      async () => ({ blob: new Blob(['y']), name: 'q.out', meta: {} }),
    );
    expect(useAppStore.getState().cancelJob(queued.id)).toBe(true);
    await waitFor(
      () =>
        useAppStore
          .getState()
          .jobs.find((j) => j.id === queued.id)?.status === 'cancelled',
    );
    await waitFor(
      () =>
        useAppStore
          .getState()
          .jobs.find((j) => j.id === slow.id)?.status === 'completed',
    );
    expect(useAppStore.getState().setSettings({ concurrency: 2 }).ok).toBe(true);
  });
});
