import type { ReactNode } from "react";
import { Navigate } from "react-router";
import { useCurrentUser } from "../model/useCurrentUser";

// Always nest inside ProtectedRoute, never standalone — useCurrentUser is
// only enabled once ProtectedRoute has already confirmed a token exists, so
// this doesn't need to separately consult isRestoring.
export function RequireOnboarded({ children }: { children: ReactNode }) {
  const { data: user, isPending } = useCurrentUser();

  if (isPending) {
    return <p>Loading...</p>;
  }

  if (!user || user.level === null || user.strictness === null) {
    return <Navigate to="/onboarding" replace />;
  }

  return children;
}
