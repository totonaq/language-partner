import { RouterProvider } from "react-router";
import { QueryProvider } from "@/app/config/QueryProvider";
import { router } from "@/app/config/router";
import { useRestoreSession } from "@/entities/user";
import "@/app/styles/global.css";

export function App() {
  useRestoreSession();

  return (
    <QueryProvider>
      <RouterProvider router={router} />
    </QueryProvider>
  );
}
