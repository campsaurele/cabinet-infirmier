import styles from "./Care.module.scss";
import CareItem from "../../../components/CareItem/CareItem";
import { careItems } from "../../../data/temporaryDataTest/tempData";
import ContactBanner from "../../../layouts/ContactBanner/ContactBanner";

export default function Care() {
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
        <div className={styles.careItems}>
          {careItems.map((care) => (
            <CareItem
              key={care.id}
              id={care.id}
              img={care.img}
              title={care.title}
              summary={care.summary}
              href={care.href}
            />
          ))}
        </div>
        <ContactBanner />
      </section>
    </>
  );
}
