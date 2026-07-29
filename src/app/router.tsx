/* eslint-disable react-refresh/only-export-components -- this module defines lazy
   route components alongside the router export; Fast Refresh of it isn't meaningful. */
import { lazy } from 'react';
import { createBrowserRouter } from 'react-router-dom';
import { AppLayout } from './AppLayout';
import { RequireAuth } from './RequireAuth';
import { NotFoundPage } from './NotFoundPage';

// Route-based code splitting: each page (and its heavy deps — react-virtual, radix,
// zod, RHF) loads in its own chunk on demand, shrinking the initial bundle.
const DashboardPage = lazy(() =>
  import('@/feature/dashboard/page/DashboardPage').then((m) => ({ default: m.DashboardPage })),
);
const SignInPage = lazy(() =>
  import('@/feature/auth/page/SignInPage').then((m) => ({ default: m.SignInPage })),
);
const TaskListPage = lazy(() =>
  import('@/feature/tasks/page/TaskListPage').then((m) => ({ default: m.TaskListPage })),
);
const TaskDetailPage = lazy(() =>
  import('@/feature/tasks/page/TaskDetailPage').then((m) => ({ default: m.TaskDetailPage })),
);
const ProfilePage = lazy(() =>
  import('@/feature/user/page/ProfilePage').then((m) => ({ default: m.ProfilePage })),
);

// The shell (GNB/LNB) wraps every in-app route — including /sign-in — so the
// account icon stays visible and can toggle login ↔ profile. Data pages are
// guarded individually; unauthenticated users are redirected to /sign-in (still
// inside the shell, so the login icon shows). AppLayout provides the Suspense
// boundary for the lazy pages below.
export const router = createBrowserRouter([
  {
    path: '/',
    element: <AppLayout />,
    children: [
      {
        index: true,
        element: (
          <RequireAuth>
            <DashboardPage />
          </RequireAuth>
        ),
      },
      { path: 'sign-in', element: <SignInPage /> },
      {
        path: 'task',
        element: (
          <RequireAuth>
            <TaskListPage />
          </RequireAuth>
        ),
      },
      {
        path: 'task/:id',
        element: (
          <RequireAuth>
            <TaskDetailPage />
          </RequireAuth>
        ),
      },
      {
        path: 'profile',
        element: (
          <RequireAuth>
            <ProfilePage />
          </RequireAuth>
        ),
      },
    ],
  },
  { path: '*', element: <NotFoundPage /> },
]);
