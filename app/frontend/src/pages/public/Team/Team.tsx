import styles from "./Team.module.scss";
import { teamCommitments } from "../../../data/temporaryDataTest/tempData";
import Card from "../../../components/Card/Card";
import { useData } from "../../../hooks/useData";

export type TeamMember = {
  id: number;
  name: string;
  jobTitle: string;
  description: string;
  image: string;
  imageAlt: string;
};

export default function Team() {
  const { data: team, isLoading, error } = useData<TeamMember[]>("teams");

  return (
    <>
      <title>Notre équipe - Cabinet infirmier à La Réole</title>
      <meta
        name="description"
        content="Découvrez les infirmières de notre cabinet à La Réole et leurs engagements pour un accompagnement fondé sur l'écoute et le professionnalisme."
      />

      <section className={styles.team}>
        <h1 className={styles.title}>Notre équipe</h1>
        <p className={styles.sub}>
          Découvrez les infirmières qui vous accompagnent au quotidien, avec
          professionnalisme, écoute et bienveillance.
        </p>
        {isLoading && <p role="status">Chargement du contenus...</p>}
        {error && <p role="error">{error}</p>}
        <div className={styles.cardList}>
          {team?.map((member) => (
            <Card
              key={member.id}
              variant="team"
              cardInfo={{
                title: member.name,
                subtitle: member.jobTitle,
                description: member.description,
                img: `/images/photos/${member.image}`,
                imgAlt: member.imageAlt,
              }}
              showDescription
            ></Card>
          ))}
        </div>
        <div className={styles.commitment}>
          <h2>Nos engagements</h2>
          <ul className={styles.commitment_List}>
            {teamCommitments.map((commitment) => (
              <li key={commitment.id}>
                <h3 className={styles.commitmentTitle}>{commitment.title}</h3>
                <p className={styles.commitmentDesc}>
                  {commitment.description}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
