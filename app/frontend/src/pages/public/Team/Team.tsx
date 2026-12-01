import styles from "./Team.module.scss";
import { teamCommitments } from "../../../data/temporaryDataTest/tempData";
import Card from "../../../components/Card/Card";
import { useState, useEffect } from "react";

import nurseProfil1 from "../../../assets/images/photos/nurseProfil1.svg";
import nurseProfil2 from "../../../assets/images/photos/nurseProfil2.svg";

export const photosByFilename: Partial<Record<string, string>> = {
  "nurseProfil1.svg": nurseProfil1,
  "nurseProfil2.svg": nurseProfil2,
}; 

export type TeamMember = {
  id: number,
  name: string,
  jobTitle: string,
  description: string,
  image: string,
  imageAlt: string,
}

export default function Team() {
  const [team,setTeam] = useState<TeamMember[]>([]);
  const [isLoading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

   useEffect(() => {
    const controller = new AbortController();
  
    async function fetchData() {
      try {
        const response = await fetch("/api/public/team", {
          signal: controller.signal,
        });
  
        if (!response.ok) {
          throw new Error(`Erreur HTTP ${response.status}`);
        }
  
        const data: TeamMember[] = await response.json();
        setTeam(data);
      } catch {
        if (!controller.signal.aborted) {
          setError("Erreur lors du chargement du contenu.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }
  
    void fetchData();
      return () => controller.abort();
}, []);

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
      {team && (
        <div className={styles.cardList}>
          {team.map((member) => (
            <Card
            key={member.id}
            variant="team"
            cardInfo={{title: member.name, subtitle: member.jobTitle, description: member.description, img: photosByFilename[member.image], imgAlt: member.imageAlt}}
            showDescription
            ></Card>
          ))}
        </div>
          )}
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
