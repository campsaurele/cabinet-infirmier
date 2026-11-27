import { Routes, Route, useLocation } from "react-router";
// Favicon
import publicFavicon from "./assets/images/icons/favicon/publicFavicon.ico";
import adminFavicon from "./assets/images/icons/favicon/adminFavicon.ico";
// Layout
import HeaderPublic from "./layouts/Header/HeaderPublic/HeaderPublic";
import HeaderAdmin from "./layouts/Header/HeaderAdmin/HeaderAdmin";
import Footer from "./layouts/Footer/Footer";
// Public Page
import Home from "./pages/public/Home/Home";
import Care from "./pages/public/Care/Care";
import CareDetail from "./pages/public/CareDetail/CareDetail";
import Faq from "./pages/public/Faq/Faq";
import Contact from "./pages/public/Contact/Contact";
import Team from "./pages/public/Team/Team";
import Legal from "./pages/public/Legal/Legal";
// Admin Page
import Login from "./pages/admin/Login/Login";

function App() {
  // Get path from url to deal with contionnal header & footer
  const { pathname } = useLocation();
  const isHome = pathname === "/";
  const isAdmin = pathname.startsWith("/admin");
  const isPublic = !isAdmin;
  const isLogin = pathname === "/admin/login";

  return (
    <>
      <link
        rel="icon"
        type="image/x-icon"
        href={isAdmin ? adminFavicon : publicFavicon}
      />
      {isPublic && <HeaderPublic overlay={isHome} />}
      {isAdmin && (isLogin ? <HeaderAdmin variant="login" /> : <HeaderAdmin />)}
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/care" element={<Care />} />
          <Route path="/care/:slug" element={<CareDetail />} />
          <Route path="/team" element={<Team />} />
          <Route path="/faq" element={<Faq />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/legal" element={<Legal />} />
          <Route path="/admin/login" element={<Login />} />
          <Route path="*" element={<h1>Page introuvable</h1>} />
        </Routes>
      </main>

      {isPublic && <Footer variant={isHome ? "full" : "compact"}></Footer>}
    </>
  );
}

export default App;
