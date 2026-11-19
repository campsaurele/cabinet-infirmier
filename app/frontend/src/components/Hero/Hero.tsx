import styles from "./Hero.module.scss";
import Button from "../Button/Button.tsx";
import phoneIcon from "../../assets/images/icons/phone.svg";

export default function Hero() {
  return (
    <section className={styles.hero}>
      <h1>Des soins infirmiers de proximité, au service de votre santé</h1>
      <p>
        Notre cabinet infirmier vous accompagne à domicile ou au cabinet, avec
        professionnalisme et bienveillance.
      </p>
      <div className={styles.button}>
        <Button
          href="/contact"
          variant="outline"
          icon={phoneIcon}
          ariaLabel="Contact"
        >
          Nous contacter
        </Button>
      </div>
    </section>
  );
}
