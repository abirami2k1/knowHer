import { createBrowserRouter } from 'react-router-dom';
import { AppShell } from '@/components/AppShell';
import { RequireAuth } from '@/components/RequireAuth';
import { RequireAuthor } from '@/components/RequireAuthor';
import { TitleSync } from '@/components/TitleSync';
import AdminPosts from '@/pages/admin/AdminPosts';
import EditPost from '@/pages/admin/EditPost';
import Login from '@/pages/auth/Login';
import SignUp from '@/pages/auth/SignUp';
import ForgotPassword from '@/pages/auth/ForgotPassword';
import Cycle from '@/pages/Cycle';
import History from '@/pages/History';
import Home from '@/pages/Home';
import Learn from '@/pages/Learn';
import Log from '@/pages/Log';
import Onboarding from '@/pages/onboarding/Onboarding';
import Profile from '@/pages/Profile';
import Reader from '@/pages/Reader';
import Trends from '@/pages/Trends';
import { SiteLayout } from '@/site/SiteLayout';
import About from '@/site/pages/About';
import Landing from '@/site/pages/Landing';
import Method from '@/site/pages/Method';
import Privacy from '@/site/pages/Privacy';
import PublicLearn from '@/site/pages/PublicLearn';
import PublicReader from '@/site/pages/PublicReader';

/**
 * Two surfaces, one bundle.
 *
 *   /…       the public site — open to anyone, prerendered at build time
 *   /app/…   the product — behind RequireAuth, mobile-first, bottom nav
 *
 * They are split because one URL cannot be both a page a search engine can
 * read and a private dashboard. `/` used to be the signed-in home; moving the
 * app under /app is what makes the front door possible at all. The PWA's
 * start_url points at /app, so an installed knowHer opens the product, not the
 * marketing page.
 *
 * /login, /signup, /forgot-password and /onboarding sit outside both shells: they are doorways,
 * and neither a site header nor a bottom nav belongs on them.
 */
export const router = createBrowserRouter([
  {
    element: <TitleSync />,
    children: [
      {
        element: <SiteLayout />,
        children: [
          { index: true, element: <Landing /> },
          { path: 'method', element: <Method /> },
          { path: 'about', element: <About /> },
          { path: 'privacy', element: <Privacy /> },
          { path: 'learn', element: <PublicLearn /> },
          { path: 'learn/:kind/:slug', element: <PublicReader /> },
        ],
      },

      { path: '/login', element: <Login /> },
      { path: '/signup', element: <SignUp /> },
      { path: '/forgot-password', element: <ForgotPassword /> },

      {
        element: <RequireAuth />,
        children: [
          { path: '/onboarding', element: <Onboarding /> },
          {
            path: '/app',
            element: <AppShell />,
            children: [
              { index: true, element: <Home /> },
              { path: 'log', element: <Log /> },
              { path: 'cycle', element: <Cycle /> },
              { path: 'history', element: <History /> },
              { path: 'trends', element: <Trends /> },
              { path: 'learn', element: <Learn /> },
              { path: 'learn/:kind/:slug', element: <Reader /> },
              { path: 'profile', element: <Profile /> },
              {
                element: <RequireAuthor />,
                children: [
                  { path: 'admin', element: <AdminPosts /> },
                  { path: 'admin/new', element: <EditPost /> },
                  { path: 'admin/:id', element: <EditPost /> },
                ],
              },
            ],
          },
        ],
      },
    ],
  },
]);
