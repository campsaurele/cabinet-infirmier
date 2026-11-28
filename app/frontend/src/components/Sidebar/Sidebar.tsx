import styles from "./Sidebar.module.scss";
import Logo from "../Logo/Logo";
import Button from "../Button/Button";
import { navAdmin } from "../../data/temporaryDataTest/tempData";

export default function Sidebar() {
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
              <a href={item.href}>{item.name}</a>
              {item.children && (
                <ul className={styles.childrenList}>
                  {item.children.map((child) => (
                    <li key={child.href}>
                      <a href={child.href}>{child.name}</a>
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
        <Button theme="admin" variant="filled">
          Se déconnecter
        </Button>
      </div>
    </div>
  );
}
