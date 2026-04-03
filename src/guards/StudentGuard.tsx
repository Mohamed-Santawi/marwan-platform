import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { LoadingSpinner } from "../components/LoadingSpinner";

export const StudentGuard = () => {
  const { user, role, loading } = useAuth();

  if (loading) {
    return <LoadingSpinner />;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // To keep strict boundaries between shells
  if (role === "admin") {
    return <Navigate to="/admin" replace />;
  }

  return <Outlet />;
};
