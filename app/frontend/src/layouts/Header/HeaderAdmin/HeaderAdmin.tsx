import styles from "./HeaderAdmin.module.scss";
import Logo from "../../../components/Logo/Logo";
import Button from "../../../components/Button/Button";
import burgerIcon from "../../../assets/images/icons/burgerButton.svg";
import backArrow from "../../../assets/images/icons/backArrow.svg";
import { useState } from "react";

type HeaderAdminVariant = "admin" | "login";

interface HeaderAdminProps {
  variant?: HeaderAdminVariant;
}

export default function HeaderAdmin({ variant = "admin" }: HeaderAdminProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <header className={styles.header}>
      <Logo variant="admin"></Logo>
      {variant === "login" && (
        <>
          <div className={styles.desktopButton}>
            <Button theme="admin" variant="outline" to="/">
              Retour au site publique
            </Button>
          </div>
          <div className={styles.mobileButton}>
            <Button
              icon={backArrow}
              theme="admin"
              variant="filled"
              to="/"
              ariaLabel="Retour au site public"
            />
          </div>
        </>
      )}
      {variant === "admin" && (
        <div className={styles.mobileActions}>
          <Button
            ariaLabel={isMenuOpen ? "Fermer le menu" : "Ouvrir le menu"}
            variant="filled"
            theme="admin"
            icon={burgerIcon}
            onClick={() => setIsMenuOpen((previous) => !previous)}
          ></Button>
        </div>
      )}
    </header>
  );
}
