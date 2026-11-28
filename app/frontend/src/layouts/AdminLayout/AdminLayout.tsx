import type { ReactNode } from "react";
import styles from "./AdminLayout.module.scss";
import Sidebar from "../../components/Sidebar/Sidebar";
import HeaderAdmin from "../Header/HeaderAdmin/HeaderAdmin";
import Breadcrumb from "../../components/Breadcrumb/Breadcrumb";

interface AdminLayoutProps {
  children: ReactNode;
}

export default function AdminLayout({ children }: AdminLayoutProps) {
  return (
    <div className={styles.adminLayout}>
      <aside className={styles.desktopSidebar}>
        <Sidebar />
      </aside>

      <div className={styles.mainColumn}>
        <HeaderAdmin />
        <main className={styles.main}>
          <Breadcrumb></Breadcrumb>
          {children}
        </main>
      </div>
    </div>
  );
}
