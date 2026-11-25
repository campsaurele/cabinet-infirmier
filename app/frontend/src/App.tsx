import Header from "./layouts/Header/Header";
import Footer from "./layouts/Footer/Footer";
import Home from "./pages/Home/Home";
import Care from "./pages/Care/Care";
import CareDetail from "./pages/CareDetail/CareDetail";
import Faq from "./pages/Faq/Faq";
import { Routes, Route, useLocation } from "react-router";
import Contact from "./pages/Contact/Contact";
import Team from "./pages/Team/Team";
import Legal from "./pages/Legal/Legal";

function App() {
  const { pathname } = useLocation();
  const isHome = pathname === "/";

  return (
    <>
      <Header overlay={isHome}></Header>
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/care" element={<Care />} />
          <Route path="/care/:slug" element={<CareDetail />} />
          <Route path="/team" element={<Team />} />
          <Route path="/faq" element={<Faq />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/legal" element={<Legal />} />
          <Route path="*" element={<h1>Page introuvable</h1>} />
        </Routes>
      </main>
      <Footer variant={isHome ? "full" : "compact"}></Footer>
    </>
  );
}

export default App;
