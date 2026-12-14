import styles from "./Care.module.scss";
import CareItem from "../../../components/CareItem/CareItem";
import ContactBanner from "../../../layouts/ContactBanner/ContactBanner";
import type { PublicCare } from "../../../types/PublicCare";



type CareProps = {
  careRequest: {
    data: PublicCare[] | null;
    isLoading: boolean;
    error: string | null;
  };
};

export default function Care({careRequest}: CareProps) {
  const { data: care, isLoading, error } = careRequest;
  return (
    <>
      <title>Nos soins infirmiers à La Réole</title>
      <meta
        name="description"
        content="Retrouvez les soins proposés par notre cabinet infirmier à La Réole : prises de sang, pansements, soins courants et accompagnement personnalisé."
      />
      <section className={styles.careSection}>
        <h1 className={styles.title}>Nos soins</h1>
        <p className={styles.subtitle}>
          Une prise en charge complète, adaptée à vos besoins, à domicile ou au
          cabinet.
        </p>
        {isLoading && <p role="status">Chargement du contenus...</p>}
        {error && <p role="error">{error}</p>}
        {care && (
          <div className={styles.careItems}>
            {care.map((care) => {
              return (
                <CareItem
                  key={care.id}
                  img={`/images/icons/care/${care.icon}`}
                  title={care.title}
                  summary={care.summary}
                  href={`/care/${care.id}/${care.slug}`}
                />
              );
            })}
          </div>
        )}
        <ContactBanner />
      </section>
    </>
  );
}
