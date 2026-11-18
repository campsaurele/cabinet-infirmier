import styles from "./Legal.module.scss";

export default function Legal() {
  return (
    <div className={styles.legal}>
      <a href="">Espace professionnel</a>
      <div className={styles.row}>
        <a href="">Mentions légales</a> - <a href="">Confidentialités</a>
      </div>
      <p>© 2026 Cabinet infirmier</p>
    </div>
  );
}
