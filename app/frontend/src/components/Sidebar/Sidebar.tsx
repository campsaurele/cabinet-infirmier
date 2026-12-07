import styles from "./Sidebar.module.scss";
import Logo from "../Logo/Logo";
import Button from "../Button/Button";
import { navAdmin } from "../../data/temporaryDataTest/tempData";
import { useContext } from "react";
import { Link, useNavigate } from "react-router";
import { toast } from "react-toastify";
import { AuthContext } from "../../contexts/AuthContext";

interface SidebarProps {
  onNavigate?: () => void;
}

export default function Sidebar({ onNavigate }: SidebarProps) {
  const auth = useContext(AuthContext);
  const navigate = useNavigate();

  async function handleLogout() {
    if (auth === undefined) {
      throw new Error("Sidebar doit être placé dans AuthProvider.");
    }

    try {
      await auth.logout();
      navigate("/admin/login", { replace: true });
      toast.success("Déconnexion réussie");
    } catch {
      toast.error("Impossible de vous déconnecter.");
    }
  }

  return (
    <div className={styles.sidebar}>
      <div className={styles.nav}>
        <div className={styles.header}>
          <Logo variant="admin" />
        </div>
        <ul className={styles.mainList}>
          {navAdmin.map((item) => (
            <li
              key={item.href}
              className={item.children ? styles.hasChildren : undefined}
            >
              <Link to={item.href} onClick={onNavigate}>{item.name}</Link>
              {item.children && (
                <ul className={styles.childrenList}>
                  {item.children.map((child) => (
                    <li key={child.href}>
                      <Link to={child.href} onClick={onNavigate}>{child.name}</Link>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ul>
      </div>
      <div className={styles.button}>
        <Button theme="admin" variant="outline" to="/">
          Retour au site
        </Button>
        <Button theme="admin" variant="filled" onClick={handleLogout}>
          Se déconnecter
        </Button>
      </div>
    </div>
  );
}
