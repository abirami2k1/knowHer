import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderToStaticMarkup } from 'react-dom/server';
import { Route, Routes, StaticRouter } from 'react-router';
import { AuthContext, type AuthContextValue } from '@/context/auth-context';
import { SiteLayout } from '@/site/SiteLayout';
import About from '@/site/pages/About';
import Landing from '@/site/pages/Landing';
import Method from '@/site/pages/Method';
import Privacy from '@/site/pages/Privacy';
import PublicLearn from '@/site/pages/PublicLearn';
import PublicReader from '@/site/pages/PublicReader';

/**
 * Renders the public pages to static HTML at build time.
 *
 * Why this exists: a crawler that does not run JavaScript — which is every
 * social preview bot, and Google on a bad day — would otherwise find an empty
 * div where the site should be. Making Sivi's writing public is pointless if
 * nothing can read it.
 *
 * The constraint this imposes is a good one: every page reachable from here
 * must render with no browser, no session and no network. The site components
 * obey that; the pieces that genuinely need data (the library lists) fetch in
 * the browser and ship placeholders in the static HTML.
 */

/**
 * A signed-out session, frozen. The header reads this to decide between
 * "Start tracking" and "Your dashboard", and the static HTML is served to
 * everyone, so it must assume the stranger.
 */
const ANONYMOUS: AuthContextValue = {
  status: 'anon',
  email: null,
  signUp: async () => undefined,
  confirmSignUp: async () => undefined,
  resendCode: async () => undefined,
  signIn: async () => undefined,
  signOut: () => undefined,
  requestPasswordReset: async () => undefined,
  confirmPasswordReset: async () => undefined,
  changePassword: async () => undefined,
};

const PAGES = {
  '/': Landing,
  '/method': Method,
  '/about': About,
  '/privacy': Privacy,
  '/learn': PublicLearn,
} as const;

export type PrerenderPath = keyof typeof PAGES;

export const PRERENDER_PATHS = Object.keys(PAGES) as PrerenderPath[];

/** A fresh client per page: no state survives from one page's HTML into the next. */
function newQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: { queries: { retry: false, staleTime: Infinity } },
  });
}

function shell(queryClient: QueryClient, location: string, children: React.ReactNode): string {
  return renderToStaticMarkup(
    <QueryClientProvider client={queryClient}>
      <AuthContext.Provider value={ANONYMOUS}>
        <StaticRouter location={location}>
          <SiteLayout>{children}</SiteLayout>
        </StaticRouter>
      </AuthContext.Provider>
    </QueryClientProvider>,
  );
}

export function render(path: PrerenderPath): string {
  const Page = PAGES[path];
  return shell(newQueryClient(), path, <Page />);
}

/** One article or post, with its content handed in rather than fetched. */
export interface PieceSeed {
  kind: 'article' | 'post';
  slug: string;
  /** The whole knowledge list (an article is found inside it) or one post. */
  article?: unknown;
  post?: unknown;
}

/**
 * Renders a single library piece to static HTML.
 *
 * The reader fetches through React Query, so rather than teaching it a second
 * way to get its data, the build seeds the cache with what it already pulled
 * from the API. The component is then the same one the browser runs — which
 * is the only way the static page and the live page stay in step.
 */
export function renderPiece(seed: PieceSeed): string {
  const queryClient = newQueryClient();
  if (seed.kind === 'post') {
    queryClient.setQueryData(['blog', 'post', seed.slug], seed.post);
  } else {
    queryClient.setQueryData(['knowledge'], [seed.article]);
  }
  // Through a real route, not bare: PublicReader reads :kind and :slug from
  // useParams, which is empty unless something actually matched.
  return shell(
    queryClient,
    `/learn/${seed.kind}/${seed.slug}`,
    <Routes>
      <Route path="/learn/:kind/:slug" element={<PublicReader />} />
    </Routes>,
  );
}
