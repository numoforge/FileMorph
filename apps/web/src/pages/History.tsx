import { useEffect, useState } from 'react';
import { JobList } from '../components/JobList';
import { buttonClass, Card, Notice } from '../components/ui';
import { useAppStore } from '../store';

export function History() {
  const history = useAppStore((s) => s.history);
  const historyLoaded = useAppStore((s) => s.historyLoaded);
  const refreshHistory = useAppStore((s) => s.refreshHistory);
  const clearHistory = useAppStore((s) => s.clearHistory);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!historyLoaded) void refreshHistory();
  }, [historyLoaded, refreshHistory]);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold text-slate-900">History</h1>
        <p className="mt-1 text-sm text-slate-600">
          Past jobs, stored in this browser (IndexedDB, metadata only — job
          names, sizes and status, never file contents). Outputs are kept in
          memory only for the current session, so a completed job from an
          earlier visit cannot be re-downloaded here.
        </p>
      </div>

      {message ? <Notice tone="ok">{message}</Notice> : null}

      <Card
        title={`History (${history.length} entr${history.length === 1 ? 'y' : 'ies'})`}
        actions={
          <button
            type="button"
            className={buttonClass}
            disabled={history.length === 0}
            onClick={() =>
              void clearHistory().then(() => setMessage('History cleared.'))
            }
          >
            Clear history
          </button>
        }
      >
        <JobList
          jobs={history}
          emptyText="No history yet."
          showDownload={false}
        />
      </Card>
    </div>
  );
}
