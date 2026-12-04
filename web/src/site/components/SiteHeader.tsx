import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { BRAND, NAV } from '@/site/copy';

/**
 * The public header. It knows one thing the marketing copy does not: whether
 * she is already signed in — in which case the call to action is not "start
 * tracking" but "your dashboard", because she is not a prospect any more.
 */
export function SiteHeader() {
  const { status } = useAuth();
  const [open, setOpen] = useState(false);
  const signedIn = status === 'authed';

  return (
    <header className="sticky top-0 z-30 border-b border-line/70 bg-paper/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-5xl items-center gap-4 px-6 py-3.5 sm:px-8">
        <Link
          to="/"
          className="font-display text-xl tracking-[-0.01em] text-ink"
          onClick={() => setOpen(false)}
        >
          {BRAND.name}
        </Link>

        <nav aria-label="Site" className="ml-auto hidden items-center gap-1 md:flex">
          {NAV.map(({ to, label }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex min-h-11 items-center rounded-pill px-3.5 text-sm font-medium transition-colors ${
                  isActive ? 'text-primary' : 'text-ink-soft hover:bg-surface-sunken hover:text-ink'
                }`
              }
            >
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2 md:ml-0">
          {signedIn ? (
            <Link
              to="/app"
              className="flex min-h-11 items-center rounded-pill bg-primary px-4 text-sm font-medium text-paper transition-colors hover:bg-primary/90"
            >
              Your dashboard
            </Link>
          ) : (
            <>
              <Link
                to="/login"
                className="hidden min-h-11 items-center rounded-pill px-3.5 text-sm font-medium text-ink-soft transition-colors hover:bg-surface-sunken hover:text-ink sm:flex"
              >
                Sign in
              </Link>
              <Link
                to="/signup"
                className="flex min-h-11 items-center rounded-pill bg-primary px-4 text-sm font-medium text-paper transition-colors hover:bg-primary/90"
              >
                Start tracking
              </Link>
            </>
          )}

          <button
            type="button"
            onClick={() => setOpen((wasOpen) => !wasOpen)}
            aria-expanded={open}
            aria-controls="site-menu"
            aria-label={open ? 'Close menu' : 'Open menu'}
            className="flex size-11 items-center justify-center rounded-pill text-ink-soft transition-colors hover:bg-surface-sunken md:hidden"
          >
            {open ? <X aria-hidden className="size-5" /> : <Menu aria-hidden className="size-5" />}
          </button>
        </div>
      </div>

      {open && (
        <nav
          id="site-menu"
          aria-label="Site"
          className="border-t border-line bg-paper px-6 pb-4 md:hidden"
        >
          <ul>
            {NAV.map(({ to, label }) => (
              <li key={to}>
                <NavLink
                  to={to}
                  onClick={() => setOpen(false)}
                  className={({ isActive }) =>
                    `flex min-h-12 items-center border-b border-line/60 text-[15px] font-medium ${
                      isActive ? 'text-primary' : 'text-ink'
                    }`
                  }
                >
                  {label}
                </NavLink>
              </li>
            ))}
            {!signedIn && (
              <li>
                <Link
                  to="/login"
                  onClick={() => setOpen(false)}
                  className="flex min-h-12 items-center text-[15px] font-medium text-ink"
                >
                  Sign in
                </Link>
              </li>
            )}
          </ul>
        </nav>
      )}
    </header>
  );
}
