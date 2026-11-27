import styles from "./CareDetail.module.scss";
import { useParams } from "react-router";
import Button from "../../../components/Button/Button";
import backArrow from "../../../assets/images/icons/backArrow.svg";
import { careItems } from "../../../data/temporaryDataTest/tempData";

export default function CareDetail() {
  const { slug } = useParams<{ slug: string }>();

  const care = careItems.find((item) => item.href === `/care/${slug}`);

  if (!care) {
    return <h1>Soin introuvable</h1>;
  }

  return (
    <>
      <title>{`${care.title} - Cabinet infirmier La Réole`}</title>
      <meta name="description" content={care.description} />
      <section className={styles.careDetail}>
        <div className={styles.carePartOne}>
          <div className={styles.careTop}>
            <img src={care.img} alt="" />
            <Button icon={backArrow} to="/care">
              Tous les soins
            </Button>
          </div>
          <div className={styles.careDiv}>
            <h1 className={styles.careTitle}>{care.title}</h1>
            <p className={styles.careSubtitle}>{care.subtitle}</p>
            <p className={styles.careDescription}>{care.description}</p>
          </div>
        </div>
        <div className={styles.practicalDiv}>
          <h2 className={styles.practicalTitle}>
            Comment se déroule la prise en charge ?
          </h2>
          <p className={styles.practicalInfo}>{care.information}</p>
        </div>
        <div className={styles.contact}>
          <h2 className={styles.contactTitle}>Besoin de renseignements ?</h2>
          <p>
            Contactez le cabinet pour les modalités de prise en charge et les
            disponibilités.
          </p>
        </div>
      </section>
    </>
  );
}
