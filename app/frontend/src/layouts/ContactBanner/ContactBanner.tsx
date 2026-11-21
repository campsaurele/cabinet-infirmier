import styles from "./ContactBanner.module.scss";
import Button from "../../components/Button/Button";

export default function ContactBanner() {
  return (
    <div className={styles.contactBanner}>
      <h3 className={styles.title}>
        Vous n'avez pas trouvé l'information souhaitée ?
      </h3>
      <Button to="/contact">Contacter le cabinet</Button>
    </div>
  );
}
