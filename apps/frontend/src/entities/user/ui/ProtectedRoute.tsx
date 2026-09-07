import type { ReactNode } from "react";
import { Navigate } from "react-router";
import { useAuthTokenStore } from "@/shared/api";

export function ProtectedRoute({ children }: { children: ReactNode }) {
  const accessToken = useAuthTokenStore((state) => state.accessToken);
  const isRestoring = useAuthTokenStore((state) => state.isRestoring);

  if (isRestoring) {
    return <p>Checking session...</p>;
  }

  if (!accessToken) {
    return <Navigate to="/login" replace />;
  }

  return children;
}
