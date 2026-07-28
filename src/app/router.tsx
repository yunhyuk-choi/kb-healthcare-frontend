import { createBrowserRouter } from 'react-router-dom';
import { AppLayout } from './AppLayout';
import { RequireAuth } from './RequireAuth';
import { DashboardPage } from '@/features/dashboard/DashboardPage';
import { SignInPage } from '@/features/auth/SignInPage';
import { TaskListPage } from '@/features/tasks/TaskListPage';
import { TaskDetailPage } from '@/features/tasks/TaskDetailPage';
import { ProfilePage } from '@/features/user/ProfilePage';
import { NotFoundPage } from '@/features/common/NotFoundPage';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <AppLayout />,
    children: [
      { index: true, element: <DashboardPage /> },
      { path: 'task', element: <TaskListPage /> },
      { path: 'task/:id', element: <TaskDetailPage /> },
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
  { path: '/sign-in', element: <SignInPage /> },
  { path: '*', element: <NotFoundPage /> },
]);
