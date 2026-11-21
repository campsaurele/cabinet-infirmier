import Header from "./layouts/Header/Header";
import Footer from "./layouts/Footer/Footer";
import Home from "./pages/Home/Home";
import Care from "./pages/Care/Care";
import { Routes, Route, useLocation } from "react-router";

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
