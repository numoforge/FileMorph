import { useState } from 'react';
import {
  buttonClass,
  Card,
  Field,
  inputClass,
  Notice,
} from '../components/ui';
import { formatBytes } from '../lib/format';
import { useAppStore } from '../store';

export function Settings() {
  const settings = useAppStore((s) => s.settings);
  const hasActiveJobs = useAppStore((s) => s.hasActiveJobs);
  const setSettings = useAppStore((s) => s.setSettings);
  const clearHistory = useAppStore((s) => s.clearHistory);
  const [maxMiB, setMaxMiB] = useState(() =>
    String(Math.round(settings.maxBytes / (1024 * 1024))),
  );
  const [concurrency, setConcurrency] = useState(() =>
    String(settings.concurrency),
  );
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const save = () => {
    setError(null);
    setMessage(null);
    const maxBytes = Math.round(Number(maxMiB) * 1024 * 1024);
    const result = setSettings({ maxBytes, concurrency: Number(concurrency) });
    if (!result.ok) {
      setError(result.error ?? 'Invalid settings.');
      return;
    }
    setMessage('Settings saved. They apply to new files and jobs.');
  };

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Settings</h1>
        <p className="mt-1 text-sm text-slate-600">
          Settings are stored in this browser only (localStorage).
        </p>
      </div>

      {message ? <Notice tone="ok">{message}</Notice> : null}
      {error ? <Notice tone="error">{error}</Notice> : null}

      <Card title="Limits">
        <div className="space-y-4">
          <Field
            label="Maximum file size (MiB)"
            hint={`Currently ${formatBytes(settings.maxBytes)}. Range 1–500 MiB.`}
          >
            <input
              className={inputClass}
              value={maxMiB}
              onChange={(e) => setMaxMiB(e.target.value)}
              inputMode="numeric"
            />
          </Field>
          <Field
            label="Job concurrency"
            hint={
              hasActiveJobs
                ? 'Disabled while jobs are active — changing it rebuilds the engine.'
                : 'How many conversions run at once (1–4). Changing it rebuilds the engine and applies to future jobs.'
            }
          >
            <input
              className={inputClass}
              value={concurrency}
              onChange={(e) => setConcurrency(e.target.value)}
              inputMode="numeric"
              disabled={hasActiveJobs}
            />
          </Field>
          <button type="button" className={buttonClass} onClick={save}>
            Save settings
          </button>
        </div>
      </Card>

      <Card title="Data">
        <p className="mb-3 text-sm text-slate-600">
          History keeps job metadata only (IndexedDB). Clearing it cannot be
          undone.
        </p>
        <button
          type="button"
          className={buttonClass}
          onClick={() =>
            void clearHistory().then(() => setMessage('History cleared.'))
          }
        >
          Clear history
        </button>
      </Card>
    </div>
  );
}
