import { useEffect, type ReactNode } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { SiteFooter } from '@/site/components/SiteFooter';
import { SiteHeader } from '@/site/components/SiteHeader';

/**
 * The public site's shell: a real header and footer, full width, no bottom
 * nav. Deliberately not the app shell — a visitor who has never signed up is
 * reading a website, not using a phone app squeezed into a laptop.
 *
 * Takes `children` as well as an <Outlet/> so the build-time prerender can
 * render one page into it directly, without a data router.
 */
export function SiteLayout({ children }: { children?: ReactNode }) {
  const { pathname } = useLocation();

  // A multi-page site has to restore scroll itself; without this, following a
  // link from halfway down the landing page opens the next page halfway down.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="flex min-h-dvh flex-col bg-paper">
      <SiteHeader />
      <main id="main" className="flex-1">
        {children ?? <Outlet />}
      </main>
      <SiteFooter />
    </div>
  );
}
