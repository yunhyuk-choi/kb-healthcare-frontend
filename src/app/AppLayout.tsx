import { Suspense } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { ErrorBoundary } from 'react-error-boundary';
import { LayoutDashboard, ListTodo, LogIn, LogOut, User } from 'lucide-react';
import { cn } from '@/lib/cn';
import { useIsAuthenticated } from '@/stores/authStore';
import { useLogout } from '@/feature/auth/hooks/useLogout';
import { Spinner } from '@/components/ui/Feedback';
import { RouteErrorFallback } from './RouteErrorFallback';

const navBase =
  'flex flex-col items-center gap-1 rounded-control px-3 py-2 text-xs font-medium transition-colors';
const navInactive = 'text-fg-muted hover:bg-muted hover:text-fg';

const navItemClass = ({ isActive }: { isActive: boolean }) =>
  cn(navBase, isActive ? 'bg-primary text-primary-fg' : navInactive);

/**
 * App shell = GNB (top) + LNB (left rail). Pure UI / navigation only.
 * Route map (requirement):
 *   Dashboard → "/", Task → "/task",
 *   Account slot → "/profile" when signed in, "/sign-in" when signed out.
 * The shell stays visible signed-in or not so the account icon can toggle.
 * The Outlet is wrapped in an ErrorBoundary so a page crash keeps the nav alive.
 */
export function AppLayout() {
  const authed = useIsAuthenticated();
  const location = useLocation();
  const logout = useLogout();

  return (
    <div className="flex min-h-screen">
      <nav
        aria-label="주요 메뉴"
        className="flex w-20 shrink-0 flex-col items-center gap-2 border-r border-border bg-surface py-4"
      >
        <NavLink to="/" end className={navItemClass} title="대시보드">
          <LayoutDashboard size={22} aria-hidden />
          <span>대시보드</span>
        </NavLink>

        <NavLink to="/task" className={navItemClass} title="할 일">
          <ListTodo size={22} aria-hidden />
          <span>할 일</span>
        </NavLink>

        <div className="mt-auto flex flex-col gap-2">
          {authed ? (
            <>
              {/* Logout sits above 회원정보 so login can be re-tested repeatedly. */}
              <button
                type="button"
                onClick={logout}
                className={cn(navBase, navInactive, 'cursor-pointer')}
                title="로그아웃"
              >
                <LogOut size={22} aria-hidden />
                <span>로그아웃</span>
              </button>
              <NavLink to="/profile" className={navItemClass} title="회원정보">
                <User size={22} aria-hidden />
                <span>회원정보</span>
              </NavLink>
            </>
          ) : (
            <NavLink to="/sign-in" className={navItemClass} title="로그인">
              <LogIn size={22} aria-hidden />
              <span>로그인</span>
            </NavLink>
          )}
        </div>
      </nav>

      <main className="flex-1 px-6 py-8">
        {/* key on pathname → boundary resets when navigating to a new route */}
        <ErrorBoundary FallbackComponent={RouteErrorFallback} key={location.pathname}>
          <Suspense fallback={<Spinner />}>
            <Outlet />
          </Suspense>
        </ErrorBoundary>
      </main>
    </div>
  );
}
