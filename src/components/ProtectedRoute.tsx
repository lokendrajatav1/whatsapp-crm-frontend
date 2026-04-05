import { Navigate, Outlet } from 'react-router-dom';
import { useAuthStore } from '../store/auth';

interface ProtectedRouteProps {
  allowedRoles?: ('SUPER_ADMIN' | 'ADMIN' | 'TEAM_LEADER' | 'SALES_EXEC' | 'ACCOUNT_MANAGER' | 'FINANCE' | 'AGENT')[];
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
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
}
