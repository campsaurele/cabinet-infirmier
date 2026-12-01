import styles from "./Hero.module.scss";
import Button from "../Button/Button.tsx";
import phoneIcon from "../../assets/images/icons/phone.svg";



interface heroProps {

  title: string,
  subtitle: string,

}



export default function Hero({title, subtitle}: heroProps) {

  return (
    <section className={styles.hero}>
      <h1>{title}</h1>
      <p>
        {subtitle}
      </p>
      <div className={styles.button}>
        <Button
          to="/contact"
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
