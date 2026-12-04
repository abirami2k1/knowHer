/**
 * What each route is called. A single-page app that never changes its title
 * leaves a screen-reader user with no idea they have moved, and gives the
 * browser's history and tab list nothing to tell apart.
 *
 * The public pages are also what a search result shows, so their titles are
 * written to be read by a stranger, not by someone already signed in.
 */
const TITLES: Record<string, string> = {
  // Public site
  '/': 'knowHer — a warm, fearless period & cycle companion',
  '/method': 'How the cycle charting works',
  '/about': 'About knowHer',
  '/privacy': 'Privacy and your data',
  '/learn': 'Learn — cycle basics and Sivi’s writing',
  '/login': 'Sign in',
  '/signup': 'Create your account',
  '/forgot-password': 'Reset your password',
  '/onboarding': 'Welcome',

  // The app
  '/app': 'Today',
  '/app/log': 'Daily log',
  '/app/cycle': 'Your chart',
  '/app/history': 'Your history',
  '/app/trends': 'Your patterns',
  '/app/learn': 'Learn',
  '/app/profile': 'Your account',
  '/app/admin': 'Posts',
};

/**
 * "Daily log · knowHer". The landing page carries its own full title rather
 * than being suffixed, because "knowHer · knowHer" helps nobody.
 */
export function titleFor(pathname: string): string {
  const exact = TITLES[pathname];
  if (exact) return pathname === '/' ? exact : `${exact} · knowHer`;

  if (pathname.startsWith('/learn/') || pathname.startsWith('/app/learn/')) {
    return 'Reading · knowHer';
  }
  if (pathname.startsWith('/app/admin/')) return 'Editing · knowHer';
  return 'knowHer';
}
