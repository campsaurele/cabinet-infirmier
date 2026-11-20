import styles from "./FaqBanner.module.scss";
import Button from "../../components/Button/Button";
import faqMobile from "../../assets/images/backgrounds/faqBannerMobile.webp";
import faqDesktop from "../../assets/images/backgrounds/faqBannerDesktop.webp";

export default function FaqBanner() {
  return (
    <section className={styles.faqSection}>
      <div className={styles.banner}>
        <div className={styles.content}>
          <div>
            <h2>Une question ?</h2>
            <p className={styles.subtitle}>Nous avons des réponses</p>
          </div>

          <p className={styles.description}>
            Découvrez les réponses aux questions les plus fréquentes sur nos
            soins, nos interventions et nos modalités de prise en charge.
          </p>

          <Button href="/faq">Consulter la FAQ</Button>
        </div>

        <picture className={styles.imageFrame}>
          <source media="(min-width: 1024px)" srcSet={faqDesktop} />
          <img className={styles.image} src={faqMobile} alt="" />
        </picture>
      </div>
    </section>
  );
}
