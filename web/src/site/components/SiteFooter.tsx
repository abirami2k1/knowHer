import { Link } from 'react-router-dom';
import { BRAND, FOOTER } from '@/site/copy';

export function SiteFooter() {
  return (
    <footer className="border-t border-line bg-surface-sunken">
      <div className="mx-auto max-w-5xl px-6 py-14 sm:px-8">
        <div className="flex flex-col gap-10 sm:flex-row sm:justify-between">
          <div className="max-w-sm">
            <p className="font-display text-xl text-ink">{BRAND.name}</p>
            <p className="mt-3 text-sm leading-relaxed text-muted">{FOOTER.blurb}</p>
          </div>

          <div className="flex gap-12">
            {FOOTER.columns.map((column) => (
              <nav key={column.heading} aria-label={column.heading}>
                <p className="eyebrow text-muted">{column.heading}</p>
                <ul className="mt-3 space-y-1">
                  {column.links.map(({ to, label }) => (
                    <li key={to + label}>
                      <Link
                        to={to}
                        className="flex min-h-9 items-center text-sm text-ink-soft transition-colors hover:text-primary"
                      >
                        {label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>

        {/*
          The disclaimer is not fine print to be hidden. It is the same promise
          the rest of the site makes, stated once more where a reader looking
          for it will look.
        */}
        <p className="mt-12 max-w-2xl border-t border-line pt-6 text-sm leading-relaxed text-muted">
          {FOOTER.disclaimer}
        </p>
        <p className="mt-4 text-sm text-muted">
          © {new Date().getFullYear()} {BRAND.name}
        </p>
      </div>
    </footer>
  );
}
