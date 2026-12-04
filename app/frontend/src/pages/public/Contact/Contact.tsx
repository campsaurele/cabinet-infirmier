import styles from "./Contact.module.scss";
import Button from "../../../components/Button/Button";
import phoneIcon from "../../../assets/images/icons/phone.svg";
import { useData } from "../../../hooks/useData";

type ContactType = {
  id: number,
  title: string,
  description: string,
}

export default function Contact() {

  const { data: contact, isLoading, error } = useData<ContactType[]>("contact_infos");


  return (
    <>
      <title>Contact et horaires - Cabinet infirmier à La Réole</title>
      <meta
        name="description"
        content="Contactez notre cabinet infirmier à La Réole pour organiser vos soins. Retrouvez nos coordonnées, nos horaires et notre secteur d'intervention."
      />
      <section className={styles.contact}>
        <h1 className={styles.title}>Contactez notre cabinet</h1>
        <p>
          Une question ou besoin d'organiser vos soins ?<br />
          Contactez notre cabinet.
        </p>
        <div className={styles.desktopBlock}>
          <div className={styles.call}>
            <h2>Parlons de votre demande</h2>
            <p>
              Appelez le cabinet pour organiser vos soins et connaître les
              disponibilités
            </p>
            <Button icon={phoneIcon} variant="outline" href="tel:0500000000">
              Appeler le cabinet
            </Button>
          </div>
          <div>
            <h2 className={styles.practicalTitle}>Informations pratiques</h2>
            {isLoading && <p role="status">Chargement du contenus...</p>}
            {error && <p role="error">{error}</p>}
            <ul className={styles.infoList}>
              {contact?.map((infoItem) => (
                <li key={infoItem.id}>
                  <h3 className={styles.infoItemTitle}>{infoItem.title}</h3>
                  <p className={styles.infoItemDescription}>
                    {infoItem.description}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </>
  );
}
