import styles from "./Team.module.scss";
import { teamCards } from "../../data/temporaryDataTest/tempData";
import { teamCommitments } from "../../data/temporaryDataTest/tempData";
import Card from "../../components/Card/Card";

export default function Team() {
  return (
    <section className={styles.team}>
      <h1 className={styles.title}>Notre équipe</h1>
      <p className={styles.sub}>
        Découvrez les infirmières qui vous accompagnent au quotidien, avec
        professionnalisme, écoute et bienveillance.
      </p>
      <div className={styles.cardList}>
        {teamCards.map((member) => (
          <Card
            key={member.id}
            variant="team"
            cardInfo={member}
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
              <p className={styles.commitmentDesc}>{commitment.description}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
