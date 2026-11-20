import Header from "./layouts/Header/Header";
import Footer from "./layouts/Footer/Footer";
import Hero from "./components/Hero/Hero";
import HomePreview from "./layouts/HomePreview/HomePreview";

function App() {
  return (
    <>
      <Header></Header>
      <main>
        <Hero />
        <HomePreview></HomePreview>
        <HomePreview variant="team"></HomePreview>
      </main>
      <Footer variant="compact"></Footer>
    </>
  );
}

export default App;
