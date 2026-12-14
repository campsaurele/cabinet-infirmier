import styles from "./Logo.module.scss";
import logoPublic from "../../assets/images/icons/logo/logoPublic.svg";
import logoAdmin from "../../assets/images/icons/logo/logoAdmin.svg";
import logoWhite from "../../assets/images/icons/logo/logoWhite.svg";

type logoVariant = "public" | "admin" | "white";

interface logoProps {
  variant?: logoVariant;
}

const logoIcons: Record<logoVariant, string> = {
  public: logoPublic,
  admin: logoAdmin,
  white: logoWhite,
};

export default function Logo({ variant = "public" }: logoProps) {
  return (
    <a
      href={variant === "admin" ? "/admin" : "/"}
      className={`${styles.logo} ${styles[variant]}`}
    >
      <span className={styles.logoRow}>
        <img src={logoIcons[variant]} alt="Logo" className={styles.logoIcon} width={48}
  height={48} />

        <span className={styles.logoName}>
          <span>Cabinet</span>
          <span>Infirmier</span>
        </span>
      </span>
      {variant === "admin" && (
        <span className={styles.logoAdminSubtitle}>Administration</span>
      )}
    </a>
  );
}
