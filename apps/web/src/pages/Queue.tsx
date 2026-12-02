import { JobList } from '../components/JobList';
import { Card } from '../components/ui';
import { useAppStore } from '../store';

export function Queue() {
  const jobs = useAppStore((s) => s.jobs);
  const active = jobs.filter((j) =>
    ['queued', 'validating', 'processing', 'verifying'].includes(j.status),
  );

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Queue</h1>
        <p className="mt-1 text-sm text-slate-600">
          Live jobs from the JobEngine. {active.length} active right now.
          Concurrency is set in Settings.
        </p>
      </div>
      <Card title="All jobs this session">
        <JobList jobs={jobs} emptyText="No jobs yet — run a conversion from any studio." />
      </Card>
    </div>
  );
}
