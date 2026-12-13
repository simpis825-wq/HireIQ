import { Navigate, Outlet, useLocation } from "react-router";
import { useAuthStore } from "../store/useAuthStore";

export default function ProtectedRoute({ roles }) {
  const { user, status } = useAuthStore();
  const location = useLocation();

  if (status === "loading") {
    return <div className="grid min-h-[50vh] place-items-center text-sm text-muted">Loading your session…</div>;
  }
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />;
  return <Outlet />;
}
