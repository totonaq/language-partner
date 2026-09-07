import { Outlet } from "react-router";
import { AppSidebar } from "@/widgets/app-sidebar";
import styles from "./RootLayout.module.css";

export function RootLayout() {
  return (
    <div className={styles.layout}>
      <AppSidebar />
      <div className={styles.content}>
        <Outlet />
      </div>
    </div>
  );
}
