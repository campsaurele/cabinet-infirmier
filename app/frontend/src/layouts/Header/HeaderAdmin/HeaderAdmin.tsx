import styles from "./HeaderAdmin.module.scss";
import Logo from "../../../components/Logo/Logo";
import Button from "../../../components/Button/Button";
import burgerIcon from "../../../assets/images/icons/burgerButton.svg";
import backArrow from "../../../assets/images/icons/backArrow.svg";
import OffcanvaAdmin from "../../Offcanva/OffcanvaAdmin/OffcanvaAdmin";
import { useContext, useState } from "react";
import { AuthContext } from "../../../contexts/AuthContext";

type HeaderAdminVariant = "admin" | "login";

interface HeaderAdminProps {
  variant?: HeaderAdminVariant;
}

export default function HeaderAdmin({ variant = "admin" }: HeaderAdminProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const auth = useContext(AuthContext);

  if (auth === undefined) {
    throw new Error("HeaderAdmin doit être placé dans AuthProvider.");
  }

  return (
    <header className={styles.header}>
      {variant === "login" && (
        <>
          <div>
            <Logo variant="admin"></Logo>
          </div>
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
        <>
          <div className={styles.mobileLogo}>
            <Logo variant="admin"></Logo>
          </div>
          <div className={styles.mobileActions}>
            <Button
              ariaLabel={isMenuOpen ? "Fermer le menu" : "Ouvrir le menu"}
              variant="filled"
              theme="admin"
              icon={burgerIcon}
              onClick={() => setIsMenuOpen((previous) => !previous)}
            ></Button>
            <OffcanvaAdmin
              isOpen={isMenuOpen}
              onClose={() => setIsMenuOpen(false)}
            ></OffcanvaAdmin>
          </div>
          <div className={styles.desktopHeader}>
            <p>Espace d'administration et de gestion</p>
            <p>Bonjour {auth.user?.username}</p>
          </div>
        </>
      )}
    </header>
  );
}
