import styles from "./Header.module.scss";
import Logo from "../../components/Logo/Logo";
import Button from "../../components/Button/Button.tsx";
import phoneIcon from "../../assets/images/icons/phone.svg";
import burgerIcon from "../../assets/images/icons/burgerButton.svg";

export default function Header() {
  return (
    <header className={styles.header}>
      <Logo href="/home"></Logo>

      <nav
        className={styles.desktopNav}
        aria-label="Navigation principale"
      ></nav>

      <div className={styles.mobileActions}>
        <Button
          ariaLabel="Appeler le cabinet"
          icon={phoneIcon}
          variant="outline"
          href="tel:+33123456789"
        ></Button>
        <Button
          ariaLabel="Ouvrir le menu"
          icon={burgerIcon}
          variant="filled"
          onClick={() => console.log("Menu ouvert")}
        ></Button>
      </div>

      <div className={styles.desktopActions}>
        <Button href="/contact">Nous contacter</Button>
      </div>
    </header>
  );
}
