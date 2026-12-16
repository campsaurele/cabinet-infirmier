import Nav from "../../../components/Nav/Nav.tsx";
import Logo from "../../../components/Logo/Logo.tsx";
import styles from "./OffcanvaPublic.module.scss";
import Button from "../../../components/Button/Button.tsx";
import closeIcon from "../../../assets/images/icons/closeButton.svg";

interface OffcanvasProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function OffcanvaPublic({ isOpen, onClose }: OffcanvasProps) {
  return (
    <div
      id="public-menu"
      className={`${styles.offcanvas} ${isOpen ? styles.open : ""}`}
    >
      <div className={styles.header}>
        <Logo />

        <Button icon={closeIcon} ariaLabel="Fermer le menu" onClick={onClose} />
      </div>

      <div className={styles.navigation}>
        <Nav variant="mobile" onNavigate={onClose} />
      </div>
    </div>
  );
}
