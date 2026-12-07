import { Link } from "react-router";
import styles from "./Legal.module.scss";

interface LegalProps {
  variant?: "full" | "compact";
}

export default function Legal({ variant = "full" }: LegalProps) {
  return (
    <div
      className={`${styles.legal} ${variant === "compact" ? styles.compact : ""}`}
    >
      <Link to="/admin" className={styles.pro}>
        Espace professionnel
      </Link>
      <div className={styles.row}>
        <a href="/legal">Mentions légales et données personnelles</a>
      </div>
      <p>© 2026 Cabinet infirmier</p>
    </div>
  );
}
