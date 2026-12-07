import styles from "./OffcanvaAdmin.module.scss";
import Logo from "../../../components/Logo/Logo";
import Sidebar from "../../../components/Sidebar/Sidebar";
import Button from "../../../components/Button/Button";
import closeIcon from "../../../assets/images/icons/closeButton.svg";

interface OffcanvasProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function OffcanvaAdmin({ isOpen, onClose }: OffcanvasProps) {
  return (
    <div className={`${styles.offcanvas} ${isOpen ? styles.open : ""}`}>
      <div className={styles.header}>
        <Logo variant="admin" />

        <Button
          icon={closeIcon}
          ariaLabel="Fermer le menu"
          theme="admin"
          onClick={onClose}
        />
      </div>
      <div className={styles.sidebar}>
        <Sidebar onNavigate={onClose} />
      </div>
    </div>
  );
}
