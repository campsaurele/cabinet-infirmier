import Header from "./layouts/Header/Header";
import Footer from "./layouts/Footer/Footer";
import Hero from "./components/Hero/Hero";

function App() {
  return (
    <>
      <Header></Header>
      <main>
        <Hero />
      </main>
      <Footer variant="compact"></Footer>
    </>
  );
}

export default App;
