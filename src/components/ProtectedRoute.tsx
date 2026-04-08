import { Navigate, Outlet } from 'react-router-dom';
import { useAuthStore } from '../store/auth';

interface ProtectedRouteProps {
  allowedRoles?: ('SUPER_ADMIN' | 'ADMIN' | 'TEAM_LEADER' | 'SALES_EXEC' | 'ACCOUNT_MANAGER')[];
}

export default function ProtectedRoute({ allowedRoles }: ProtectedRouteProps) {
  const { isAuthenticated, user } = useAuthStore();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Hierarchical Check: Super Admin bypasses all sub-role restrictions
  if (user?.role === 'SUPER_ADMIN') {
    return <Outlet />;
  }

  if (allowedRoles && user && !allowedRoles.includes(user.role)) {
    const dashboardPaths: Record<string, string> = {
      SUPER_ADMIN: '/superadmin/dashboard',
      ADMIN: '/admin/dashboard',
      TEAM_LEADER: '/tl/dashboard',
      SALES_EXEC: '/sales/dashboard',
      ACCOUNT_MANAGER: '/am/dashboard'
    };
    return <Navigate to={dashboardPaths[user.role] || '/'} replace />;
  }

  return <Outlet />;
}
