import Hero from "../../../components/Hero/Hero";
import HomePreview from "../../../layouts/HomePreview/HomePreview";
import FaqBanner from "../../../layouts/FaqBanner/FaqBanner";

export default function Home() {
  return (
    <>
      <title>Cabinet infirmier à La Réole - Soins et contact</title>
      <meta
        name="description"
        content="Découvrez notre cabinet infirmier à La Réole : soins proposés, présentation de l'équipe et informations pratiques pour nous contacter."
      />
      <Hero />
      <HomePreview></HomePreview>
      <HomePreview variant="team"></HomePreview>
      <FaqBanner></FaqBanner>
    </>
  );
}
