import { createBrowserRouter } from "react-router";
import { ProtectedRoute, RequireOnboarded } from "@/entities/user";
import { RootLayout } from "./RootLayout";

// Data mode is used here for route config + lazy-loading only — this
// project does NOT use react-router loaders/actions. TanStack Query owns
// all data fetching (see pages/home for why), unlike the Remix tutorial
// where loaders were the default way to fetch data.
export const router = createBrowserRouter([
  {
    path: "/",
    Component: RootLayout,
    children: [
      {
        index: true,
        lazy: async () => {
          const { HomePage } = await import("@/pages/home");
          return { Component: HomePage };
        },
      },
      {
        path: "login",
        lazy: async () => {
          const { LoginPage } = await import("@/pages/login");
          return { Component: LoginPage };
        },
      },
      {
        path: "register",
        lazy: async () => {
          const { RegisterPage } = await import("@/pages/register");
          return { Component: RegisterPage };
        },
      },
      {
        path: "profile",
        lazy: async () => {
          const { ProfilePage } = await import("@/pages/profile");
          return {
            Component: () => (
              <ProtectedRoute>
                <ProfilePage />
              </ProtectedRoute>
            ),
          };
        },
      },
      {
        // Not wrapped in RequireOnboarded — that would create a redirect loop.
        path: "onboarding",
        lazy: async () => {
          const { OnboardingPage } = await import("@/pages/onboarding");
          return {
            Component: () => (
              <ProtectedRoute>
                <OnboardingPage />
              </ProtectedRoute>
            ),
          };
        },
      },
      {
        path: "scenarios",
        lazy: async () => {
          const { ScenarioPickerPage } = await import("@/pages/scenario-picker");
          return {
            Component: () => (
              <ProtectedRoute>
                <RequireOnboarded>
                  <ScenarioPickerPage />
                </RequireOnboarded>
              </ProtectedRoute>
            ),
          };
        },
      },
      {
        path: "session/:id",
        lazy: async () => {
          const { SessionPage } = await import("@/pages/session");
          return {
            Component: () => (
              <ProtectedRoute>
                <RequireOnboarded>
                  <SessionPage />
                </RequireOnboarded>
              </ProtectedRoute>
            ),
          };
        },
      },
      {
        path: "history",
        lazy: async () => {
          const { HistoryPage } = await import("@/pages/history");
          return {
            Component: () => (
              <ProtectedRoute>
                <RequireOnboarded>
                  <HistoryPage />
                </RequireOnboarded>
              </ProtectedRoute>
            ),
          };
        },
      },
      {
        path: "session/:id/report",
        lazy: async () => {
          const { SessionReportPage } = await import("@/pages/session-report");
          return {
            Component: () => (
              <ProtectedRoute>
                <RequireOnboarded>
                  <SessionReportPage />
                </RequireOnboarded>
              </ProtectedRoute>
            ),
          };
        },
      },
    ],
  },
]);
