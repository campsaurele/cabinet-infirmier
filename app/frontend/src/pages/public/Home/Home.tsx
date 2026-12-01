import Hero from "../../../components/Hero/Hero";
import HomePreview from "../../../layouts/HomePreview/HomePreview";
import FaqBanner from "../../../layouts/FaqBanner/FaqBanner";
import { useState, useEffect } from "react";
import { type TeamMember } from "../Team/Team";
import { photosByFilename } from "../Team/Team";
import { careCards } from "../../../data/temporaryDataTest/tempData";

type HomeType = {
  title: string,
  subtitle: string,
  careTitle: string,
  teamTitle: string,
  careSubtitle: string,
  teamSubtitle: string,
}
/*type CareType = {
  title: string,
  icon: string
}*/


export default function Home() {

  const [home,setHome] = useState<HomeType | null>(null);
  const [team,setTeam] = useState<TeamMember[]>([]);
 // const [care,setCare] = useState<CareType[]>([]);
  const [isLoading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

useEffect(() => {
  const controller = new AbortController();

  async function fetchData<T>(
    path: "home" | "team" | "care",
  ): Promise<T> {
    const response = await fetch(`/api/public/${path}`, {
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new Error(`Erreur HTTP ${response.status} sur /api/public/${path}`);
    }

    return response.json();
  }

  async function loadHome() {
    try {
      const [homeData, teamData] = await Promise.all([
        fetchData<HomeType[]>("home"),
        fetchData<TeamMember[]>("team"),
       // fetchData<CareType[]>("care"),
      ]);

      if (controller.signal.aborted) return;

      setHome(homeData[0] ?? null);
      setTeam(teamData);
      //setCare(careData);
    } catch (error) {
      if (!controller.signal.aborted) {
        setError("Impossible de charger le contenu de l’accueil.");
        console.error(error);
      }
    } finally {
      if (!controller.signal.aborted) {
        setLoading(false);
      }
    }
  }

  void loadHome();

  return () => controller.abort();
}, []);


  return (
    <>
      <title>Cabinet infirmier à La Réole - Soins et contact</title>
      <meta
        name="description"
        content="Découvrez notre cabinet infirmier à La Réole : soins proposés, présentation de l'équipe et informations pratiques pour nous contacter."
      />
      {isLoading && <p role="status">Chargement du contenus...</p>}
      {error && <p role="error">{error}</p>}
      {home && (
        <>
          <Hero title={home.title} subtitle={home.subtitle} />
          <HomePreview cards={careCards} title={home.careTitle} subtitle={home.careSubtitle}></HomePreview>
          <HomePreview cards={team.map((member) => ({ id: member.id, title: member.name, subtitle: member.jobTitle, img: photosByFilename[member.image], imgAlt: member.imageAlt}))} variant="team" title={home.teamTitle} subtitle={home.teamSubtitle}></HomePreview>
          <FaqBanner></FaqBanner>
        </>
      )}
    </>
  );
}
