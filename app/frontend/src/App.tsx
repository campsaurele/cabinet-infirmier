import Header from "./layouts/Header/Header";
import Footer from "./layouts/Footer/Footer";
import Home from "./pages/Home/Home";
import { Routes, Route } from "react-router";

function App() {
  return (
    <>
      <Header></Header>
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/care" element={<h1>Nos soins</h1>} />
          <Route path="/team" element={<h1>Notre équipe</h1>} />
          <Route path="/contact" element={<h1>Contact</h1>} />
          <Route path="*" element={<h1>Page introuvable</h1>} />
        </Routes>
      </main>
      <Footer></Footer>
    </>
  );
}

export default App;
