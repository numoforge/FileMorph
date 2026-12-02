import { useEffect, useState } from 'react';
import { ROUTES, hashFor, type RouteId } from '../lib/routing';

export function Sidebar({
  route,
  onNavigate,
}: {
  route: RouteId;
  onNavigate?: () => void;
}) {
  return (
    <nav aria-label="Main" className="flex flex-col gap-1">
      {ROUTES.map((r) => {
        const active = r.id === route;
        return (
          <a
            key={r.id}
            href={hashFor(r.id)}
            onClick={onNavigate}
            aria-current={active ? 'page' : undefined}
            className={
              active
                ? 'rounded-md bg-slate-900 px-3 py-2 text-sm font-medium text-white'
                : 'rounded-md px-3 py-2 text-sm text-slate-700 hover:bg-slate-200'
            }
          >
            {r.label}
          </a>
        );
      })}
      <p className="mt-4 px-3 text-xs leading-relaxed text-slate-500">
        Files are processed locally in your browser. Nothing is uploaded.
      </p>
    </nav>
  );
}

/** Mobile top navigation (horizontal scroll) shown below the md breakpoint. */
export function MobileNav({ route }: { route: RouteId }) {
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [route]);
  return (
    <div className="md:hidden">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700"
      >
        {open ? 'Close menu' : 'Menu'}
      </button>
      {open ? (
        <div className="mt-2 rounded-lg border border-slate-200 bg-white p-2 shadow-sm">
          <Sidebar route={route} onNavigate={() => setOpen(false)} />
        </div>
      ) : null}
    </div>
  );
}
