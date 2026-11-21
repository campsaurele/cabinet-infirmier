import styles from "./Header.module.scss";
import Logo from "../../components/Logo/Logo";
import Button from "../../components/Button/Button.tsx";
import phoneIcon from "../../assets/images/icons/phone.svg";
import burgerIcon from "../../assets/images/icons/burgerButton.svg";
import Nav from "../../components/Nav/Nav.tsx";
import Offcanva from "../Offcanva/Offcanva.tsx";
import { useState } from "react";

interface HeaderProps {
  overlay?: boolean;
}

export default function Header({ overlay = false }: HeaderProps) {
  // BURGER MENU BUTTON STATE
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <header className={`${styles.header} ${overlay ? styles.overlay : ""}`}>
      <Logo></Logo>

      <div className={styles.desktopNav}>
        <Nav />
      </div>

      <div className={styles.mobileActions}>
        <Button
          ariaLabel="Appeler le cabinet"
          icon={phoneIcon}
          variant="outline"
          href="tel:+33123456789"
        ></Button>
        <Button
          ariaLabel={isMenuOpen ? "Fermer le menu" : "Ouvrir le menu"}
          icon={burgerIcon}
          variant="filled"
          onClick={() => setIsMenuOpen((previous) => !previous)}
        ></Button>
      </div>
      <div className={styles.desktopActions}>
        <Button href="/contact">Nous contacter</Button>
      </div>
      <Offcanva isOpen={isMenuOpen} onClose={() => setIsMenuOpen(false)} />
    </header>
  );
}
