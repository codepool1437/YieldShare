import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { SessionLoading } from "./AuthFeedback";
export default function ProtectedRoute() {
  const { user, isLoading } = useAuth();
  const location = useLocation();
  if (isLoading) return <SessionLoading />;
  return user ? <Outlet /> : <Navigate to="/login" replace state={{ from: location }} />;
}
