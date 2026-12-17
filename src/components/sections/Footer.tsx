import { siteMeta } from '../../data/site';

const CURRENT_YEAR = new Date().getFullYear();

export function Footer() {
  return (
    <footer className="relative z-10 py-12">
      <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-3 px-5 sm:flex-row sm:items-center sm:px-8">
        <p className="text-text-tertiary text-xs">
          <span className="text-text-primary font-medium">
            {siteMeta.wordmark}
          </span>{' '}
          · {siteMeta.stackNote}
        </p>
        <p className="text-text-muted text-[11px]">
          © {CURRENT_YEAR} {siteMeta.name}
        </p>
      </div>
    </footer>
  );
}
