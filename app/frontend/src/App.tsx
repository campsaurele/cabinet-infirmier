import Header from "./layouts/Header/Header";
import Footer from "./layouts/Footer/Footer";
import Hero from "./components/Hero/Hero";
import HomePreview from "./layouts/HomePreview/HomePreview";
import FaqBanner from "./layouts/FaqBanner/FaqBanner";

function App() {
  return (
    <>
      <Header></Header>
      <main>
        <Hero />
        <HomePreview></HomePreview>
        <HomePreview variant="team"></HomePreview>
        <FaqBanner></FaqBanner>
      </main>
      <Footer></Footer>
    </>
  );
}

export default App;
