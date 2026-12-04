import styles from "./CareDetail.module.scss";
import { useParams } from "react-router";
import { useData } from "../../../hooks/useData";
import Button from "../../../components/Button/Button";
import backArrow from "../../../assets/images/icons/backArrow.svg";

type CareData = {
  id: number;
  title: string;
  slug: string;
  icon: string;
  subtitle: string;
  summary: string;
  description: string;
  practical_information: string;
};

export default function CareDetail() {
  const { id } = useParams<{ id: string }>();
  const {
    data: care,
    isLoading,
    error,
  } = useData<CareData>("care_publics", Number(id));

  if (isLoading) {
    return <p role="status">Chargement du soin...</p>;
  }

  if (error) {
    return <p role="alert">{error}</p>;
  }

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
            <img src={`/images/icons/care/${care.icon}`} alt="" />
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
          <p className={styles.practicalInfo}>{care.practical_information}</p>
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
