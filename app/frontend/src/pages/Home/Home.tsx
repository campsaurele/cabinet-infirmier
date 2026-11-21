import Hero from "../../components/Hero/Hero";
import HomePreview from "../../layouts/HomePreview/HomePreview";
import FaqBanner from "../../layouts/FaqBanner/FaqBanner";

export default function Home() {
  return (
    <>
      <Hero />
      <HomePreview></HomePreview>
      <HomePreview variant="team"></HomePreview>
      <FaqBanner></FaqBanner>
    </>
  );
}
