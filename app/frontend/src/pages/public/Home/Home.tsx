import Hero from "../../../components/Hero/Hero";
import styles from "./Home.module.scss";
import HomePreview from "../../../layouts/HomePreview/HomePreview";
import FaqBanner from "../../../layouts/FaqBanner/FaqBanner";
import { useData } from "../../../hooks/useData";
import { type TeamMember } from "../Team/Team";
import type { PublicCare } from "../../../types/PublicCare";

type HomeType = {
  title: string;
  subtitle: string;
  careTitle: string;
  teamTitle: string;
  careSubtitle: string;
  teamSubtitle: string;
};



type HomeProps = {
  careRequest: {
    data: PublicCare[] | null;
    isLoading: boolean;
    error: string | null;
  };
};

export default function Home({ careRequest }: HomeProps) {
  const homeRequest = useData<HomeType[]>("homes");
  const teamRequest = useData<TeamMember[]>("teams");

  const home = homeRequest.data?.[0];
  const team = teamRequest.data ?? [];
  const care = careRequest.data ?? [];


  return (
    <>
      <title>Cabinet infirmier à La Réole - Soins et contact</title>
      <meta
        name="description"
        content="Découvrez notre cabinet infirmier à La Réole : soins proposés, présentation de l'équipe et informations pratiques pour nous contacter."
      />
      {homeRequest.isLoading && (
  <section className={styles.heroPlaceholder}>
    <p role="status">Chargement de l'accueil…</p>
  </section>
)}

{home && <Hero title={home.title} subtitle={home.subtitle} />}

          {careRequest.isLoading && <p role="status">Chargement des soins...</p>}

{home && (
  <div className={styles.previewSlot}>
    {careRequest.isLoading && (
      <p role="status">Chargement des soins…</p>
    )}

    {careRequest.error && <p role="alert">{careRequest.error}</p>}

    {!careRequest.isLoading && !careRequest.error && (
      <HomePreview
        cards={care.slice(0, 4).map((item) => ({
          id: item.id,
          img: `/images/icons/care/${item.icon}`,
          imgAlt: "",
          title: item.title,
        }))}
        title={home.careTitle}
        subtitle={home.careSubtitle}
      />
    )}
  </div>
)}
{home && (
  <div className={styles.teamPreviewSlot}>
    {teamRequest.isLoading && (
      <p role="status">Chargement de l'équipe…</p>
    )}

    {teamRequest.error && <p role="alert">{teamRequest.error}</p>}

    {!teamRequest.isLoading && !teamRequest.error && (
          <HomePreview
            cards={team.map((member) => ({
              id: member.id,
              title: member.name,
              subtitle: member.jobTitle,
              img: `/images/photos/${member.image}`,
              imgAlt: member.imageAlt,
            }))}
            variant="team"
            title={home.teamTitle}
            subtitle={home.teamSubtitle}
          />
        )}
      </div>
    )}
          <FaqBanner></FaqBanner>
    </>
    
  );
}
