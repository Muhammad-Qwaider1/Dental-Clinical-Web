import { Navigate, useLocation } from "react-router-dom";
import { useAuth, getRoleHomePath } from "./useAuth";
import type { UserRole } from "@/types";

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRole: UserRole;
}

export function ProtectedRoute({ children, allowedRole }: ProtectedRouteProps) {
  const { isAuthenticated, user } = useAuth();
  const location = useLocation();

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (user.role !== allowedRole) {
    // Redirect to correct dashboard for their actual role
    return <Navigate to={getRoleHomePath(user.role)} replace />;
  }

  return <>{children}</>;
}