import { createBrowserRouter } from 'react-router-dom';
import { AppLayout } from './AppLayout';
import { RequireAuth } from './RequireAuth';
import { NotFoundPage } from './NotFoundPage';
import { DashboardPage } from '@/feature/dashboard/page/DashboardPage';
import { SignInPage } from '@/feature/auth/page/SignInPage';
import { TaskListPage } from '@/feature/tasks/page/TaskListPage';
import { TaskDetailPage } from '@/feature/tasks/page/TaskDetailPage';
import { ProfilePage } from '@/feature/user/page/ProfilePage';

// The shell (GNB/LNB) wraps every in-app route — including /sign-in — so the
// account icon stays visible and can toggle login ↔ profile. Data pages are
// guarded individually; unauthenticated users are redirected to /sign-in (still
// inside the shell, so the login icon shows).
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
