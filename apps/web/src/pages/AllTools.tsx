import { FORMAT_REGISTRY, getSupportedConversions } from '@filemorph/core';
import { Card } from '../components/ui';

export function AllTools() {
  const conversions = getSupportedConversions();
  const byKind = new Map<string, typeof FORMAT_REGISTRY>();
  for (const f of FORMAT_REGISTRY) {
    const list = byKind.get(f.kind) ?? [];
    list.push(f);
    byKind.set(f.kind, list);
  }

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold text-slate-900">All Tools</h1>
        <p className="mt-1 text-sm text-slate-600">
          Everything this build can do, grouped by format kind. A tool marked
          “not available” has no button — it is not faked.
        </p>
      </div>

      <Card title="Supported conversions in this build">
        {conversions.length === 0 ? (
          <p className="text-sm text-slate-500">
            No conversions are registered as supported in this build.
          </p>
        ) : (
          <ul className="space-y-1 text-sm text-slate-700">
            {conversions.map((c) => (
              <li key={`${c.from}->${c.to}`}>
                {c.from} → {c.to}
              </li>
            ))}
          </ul>
        )}
      </Card>

      {[...byKind.entries()].map(([kind, formats]) => (
        <Card key={kind} title={kind}>
          <ul className="space-y-2">
            {formats.map((f) => (
              <li key={f.id} className="text-sm">
                <span className="font-medium text-slate-900">
                  {f.label} ({f.id})
                </span>{' '}
                <span className="text-slate-500">
                  — {f.status}
                  {f.outputFormats.length > 0
                    ? ` · converts to: ${f.outputFormats.join(', ')}`
                    : ' · inspect only'}
                  {` · engine: ${f.engine}`}
                </span>
              </li>
            ))}
          </ul>
        </Card>
      ))}
    </div>
  );
}
