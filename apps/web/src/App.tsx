import { useEffect, useState } from 'react';
import { MobileNav, Sidebar } from './components/Sidebar';
import { parseHash, type RouteId } from './lib/routing';
import { About } from './pages/About';
import { AllTools } from './pages/AllTools';
import { ArchiveManager } from './pages/ArchiveManager';
import { Dashboard } from './pages/Dashboard';
import { FileUtilities } from './pages/FileUtilities';
import { History } from './pages/History';
import { ImageStudio } from './pages/ImageStudio';
import { PdfStudio } from './pages/PdfStudio';
import { Queue } from './pages/Queue';
import { Settings } from './pages/Settings';

function pageFor(route: RouteId) {
  switch (route) {
    case 'tools':
      return <AllTools />;
    case 'image':
      return <ImageStudio />;
    case 'pdf':
      return <PdfStudio />;
    case 'archive':
      return <ArchiveManager />;
    case 'utilities':
      return <FileUtilities />;
    case 'queue':
      return <Queue />;
    case 'history':
      return <History />;
    case 'settings':
      return <Settings />;
    case 'about':
      return <About />;
    case 'dashboard':
    default:
      return <Dashboard />;
  }
}

export default function App() {
  const [route, setRoute] = useState<RouteId>(() =>
    parseHash(window.location.hash),
  );

  useEffect(() => {
    const onHashChange = () => setRoute(parseHash(window.location.hash));
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <a href="#/" className="text-lg font-bold tracking-tight">
            FileMorph
          </a>
          <span className="text-xs text-slate-500">
            Offline · Private · v0.1.0
          </span>
        </div>
      </header>
      <div className="mx-auto flex max-w-6xl gap-6 px-4 py-6">
        <aside className="hidden w-56 shrink-0 md:block">
          <div className="sticky top-6">
            <Sidebar route={route} />
          </div>
        </aside>
        <main className="min-w-0 flex-1">
          <MobileNav route={route} />
          <div className="mt-4 md:mt-0">{pageFor(route)}</div>
        </main>
      </div>
      <footer className="border-t border-slate-200 bg-white">
        <p className="mx-auto max-w-6xl px-4 py-3 text-xs text-slate-500">
          FileMorph processes files locally in your browser. Nothing is
          uploaded, no telemetry is collected.
        </p>
      </footer>
    </div>
  );
}
