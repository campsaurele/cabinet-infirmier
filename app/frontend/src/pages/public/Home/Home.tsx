import Hero from "../../../components/Hero/Hero";
import HomePreview from "../../../layouts/HomePreview/HomePreview";
import FaqBanner from "../../../layouts/FaqBanner/FaqBanner";
import { useData } from "../../../hooks/useData";
import { type TeamMember } from "../Team/Team";

type HomeType = {
  title: string;
  subtitle: string;
  careTitle: string;
  teamTitle: string;
  careSubtitle: string;
  teamSubtitle: string;
};

type CarePreviewType = {
  id: number;
  title: string;
  icon: string;
};

export default function Home() {
  const homeRequest = useData<HomeType[]>("homes");
  const teamRequest = useData<TeamMember[]>("teams");
  const careRequest = useData<CarePreviewType[]>("care_publics");

  const home = homeRequest.data?.[0];
  const team = teamRequest.data ?? [];
  const care = careRequest.data ?? [];

  const isLoading =
    homeRequest.isLoading || teamRequest.isLoading || careRequest.isLoading;

  const error = homeRequest.error ?? teamRequest.error ?? careRequest.error;
  return (
    <>
      <title>Cabinet infirmier à La Réole - Soins et contact</title>
      <meta
        name="description"
        content="Découvrez notre cabinet infirmier à La Réole : soins proposés, présentation de l'équipe et informations pratiques pour nous contacter."
      />
      {isLoading && <p role="status">Chargement du contenu...</p>}
      {error && <p role="alert">{error}</p>}

      {!isLoading && !error && !home && (
        <p>Le contenu de l'accueil est indisponible.</p>
      )}

      {!isLoading && !error && home && (
        <>
          <Hero title={home.title} subtitle={home.subtitle} />
          <HomePreview
            cards={care.slice(0, 4).map((care) => ({
              id: care.id,
              img: `/images/icons/care/${care.icon}`,
              title: care.title,
            }))}
            title={home.careTitle}
            subtitle={home.careSubtitle}
          ></HomePreview>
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
          ></HomePreview>
          <FaqBanner></FaqBanner>
        </>
      )}
    </>
  );
}
