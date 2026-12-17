import { lazy, Suspense } from 'react';
import { BrowserRouter, Link, Route, Routes } from 'react-router-dom';
import { HomePage } from './components/layout/HomePage';
import { RootLayout } from './components/layout/RootLayout';

const CaseStudyPage = lazy(() => import('./components/layout/CaseStudyPage'));

function NotFoundPage() {
  return (
    <section
      aria-labelledby="not-found-heading"
      className="mx-auto max-w-6xl px-5 py-24 sm:px-8"
    >
      <p className="text-text-muted font-mono text-xs">404</p>
      <h1
        id="not-found-heading"
        className="text-text-primary mt-3 text-3xl font-semibold tracking-[-0.025em]"
      >
        Route not found
      </h1>
      <p className="text-text-secondary mt-3 text-sm">
        The requested path does not exist.
      </p>
      <Link
        to="/"
        className="text-accent mt-6 inline-flex min-h-[44px] items-center font-mono text-xs hover:underline"
      >
        ← Back to home
      </Link>
    </section>
  );
}

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<RootLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route
          path="/work/:slug"
          element={
            <Suspense
              fallback={
                <div className="text-text-muted mx-auto max-w-6xl px-5 py-20 font-mono text-xs sm:px-8">
                  Loading case study…
                </div>
              }
            >
              <CaseStudyPage />
            </Suspense>
          }
        />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}

export default App;
