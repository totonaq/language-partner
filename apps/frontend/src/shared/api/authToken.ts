import { create } from "zustand";

interface AuthTokenState {
  accessToken: string | null;
  // True until the initial silent refresh (see useRestoreSession) settles.
  // Without this, "not logged in yet" and "definitely logged out" are both
  // just accessToken === null — ProtectedRoute needs to tell them apart to
  // avoid redirecting to /login before the refresh cookie got a chance.
  isRestoring: boolean;
  setAccessToken: (accessToken: string | null) => void;
  setIsRestoring: (isRestoring: boolean) => void;
}

// Lives in shared (not entities/user) on purpose: httpClient below needs to
// read it, and shared may never import from entities — that dependency
// would point the wrong way in the FSD layer order.
export const useAuthTokenStore = create<AuthTokenState>((set) => ({
  accessToken: null,
  isRestoring: true,
  setAccessToken: (accessToken) => set({ accessToken }),
  setIsRestoring: (isRestoring) => set({ isRestoring }),
}));
