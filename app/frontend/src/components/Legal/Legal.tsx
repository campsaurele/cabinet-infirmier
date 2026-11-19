import styles from "./Legal.module.scss";

interface LegalProps {
  variant?: "full" | "compact";
}

export default function Legal({ variant = "full" }: LegalProps) {
  return (
    <div
      className={`${styles.legal} ${variant === "compact" ? styles.compact : ""}`}
    >
      <a href="" className={styles.pro}>
        Espace professionnel
      </a>
      <div className={styles.row}>
        <a href="">Mentions légales</a> - <a href="">Confidentialités</a>
      </div>
      <p>© 2026 Cabinet infirmier</p>
    </div>
  );
}
