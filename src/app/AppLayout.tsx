import { NavLink, Outlet } from 'react-router-dom';
import { LayoutDashboard, ListTodo, LogIn, User } from 'lucide-react';
import { useIsAuthenticated } from '@/shared/lib/useAuth';

const navItemClass = ({ isActive }: { isActive: boolean }) =>
  [
    'flex flex-col items-center gap-1 rounded-lg px-3 py-2 text-xs font-medium transition-colors',
    isActive ? 'bg-primary text-primary-fg' : 'text-subtle hover:bg-muted hover:text-fg',
  ].join(' ');

/**
 * App shell = GNB (top) + LNB (left rail).
 * Route map (requirement):
 *   - Dashboard icon  → "/"        (대시보드)
 *   - Task icon       → "/task"    (할 일)
 *   - Account slot    → "/profile" when signed in (회원정보 아이콘),
 *                       "/sign-in" when signed out (로그인 아이콘)
 * The shell stays visible whether or not the user is signed in so the account
 * icon can toggle between login / profile.
 */
export function AppLayout() {
  const authed = useIsAuthenticated();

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

        <div className="mt-auto">
          {authed ? (
            <NavLink to="/profile" className={navItemClass} title="회원정보">
              <User size={22} aria-hidden />
              <span>회원정보</span>
            </NavLink>
          ) : (
            <NavLink to="/sign-in" className={navItemClass} title="로그인">
              <LogIn size={22} aria-hidden />
              <span>로그인</span>
            </NavLink>
          )}
        </div>
      </nav>

      <main className="flex-1 px-6 py-8">
        <Outlet />
      </main>
    </div>
  );
}
