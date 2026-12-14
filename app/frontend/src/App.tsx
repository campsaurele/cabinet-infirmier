import { Routes, Route, useLocation } from "react-router";
// Hook
import { useData } from "./hooks/useData";
// Type
import type { PublicCare } from "./types/PublicCare";
import type { ContactInfo } from "./types/ContactInfo";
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
import HomeAdmin from "./pages/admin/Home/Home";
import Dashboard from "./pages/admin/Dashboard/Dashboard";
import Activity from "./pages/admin/Activity/Activity";
import CareCatalog from "./pages/admin/Activity/CareCatalog/CareCatalog";
import CareRoundList from "./pages/admin/Activity/CareRound/CareRoundList";
import CareRoundDetail from "./pages/admin/Activity/CareRound/CareRoundDetail";
import CareRoundMap from "./pages/admin/Activity/CareRound/CareRoundMap";
import CareRoundNew from "./pages/admin/Activity/CareRound/CareRoundNew";
import { careRoundPath } from "./pages/admin/Activity/CareRound/careRoundApi";
import PatientEdit from "./pages/admin/Activity/Patient/PatientEdit";
import PatientList from "./pages/admin/Activity/Patient/PatientList";
import PatientNew from "./pages/admin/Activity/Patient/PatientNew";
import Content from "./pages/admin/Content/Content";
import AdminLayout from "./layouts/AdminLayout/AdminLayout";
import ContentList from "./pages/admin/Content/ContentList/ContentList";

// Admin Form
import HomeEdit from "./pages/admin/Content/HomeEdit/HomeEdit";
import InfoEdit from "./pages/admin/Content/InfoEdit/InfoEdit";
import TeamNew from "./pages/admin/Content/ContentNew/TeamNew";
import CareNew from "./pages/admin/Content/ContentNew/CareNew";
import FaqNew from "./pages/admin/Content/ContentNew/FaqNew";
import ContentEdit from "./pages/admin/Content/ContentEdit/ContentEdit";
// Admin conditionning page
import RequireAdmin from "./components/RequireAdmin/RequireAdmin";

function App() {
  // Get path from url to deal with contionnal header & footer
  const { pathname } = useLocation();
  const isHome = pathname === "/";
  const isAdmin = pathname.startsWith("/admin");
  const isPublic = !isAdmin;
  const isLogin = pathname === "/admin/login";
  const careRequest = useData<PublicCare[]>("care_publics");
  const contactRequest = useData<ContactInfo[]>("contact_infos");

  const pageContent = (
    <Routes>
      <Route path="/" element={<Home careRequest={careRequest}/>} />
      <Route path="/care" element={<Care careRequest={careRequest}  />} />
      <Route path="/care/:id/:slug" element={<CareDetail />} />
      <Route path="/team" element={<Team />} />
      <Route path="/faq" element={<Faq />} />
      <Route path="/contact" element={<Contact contactRequest={contactRequest}/>} />
      <Route path="/legal" element={<Legal />} />
      <Route path="/admin/login" element={<Login />} />
      <Route path="/admin" element={<HomeAdmin />} />
      <Route path="/admin/dashboard" element={<Dashboard />} />
      <Route path="/admin/content" element={<Content />} />
      <Route
        path="/admin/content/care"
        element={
          <ContentList
            title="Soins"
            resource="care_publics"
            basePath="/admin/content/care"
            addLabel="Ajouter un soin"
          />
        }
      />
      <Route
        path="/admin/content/team"
        element={
          <ContentList
            title="Équipe"
            resource="teams"
            basePath="/admin/content/team"
            addLabel="Ajouter un membre"
          />
        }
      />
      <Route
        path="/admin/content/faq"
        element={
          <ContentList
            title="FAQ"
            resource="faqs"
            basePath="/admin/content/faq"
            addLabel="Ajouter un question"
          />
        }
      />
      <Route path="/admin/content/team/new" element={<TeamNew />} />
      <Route path="/admin/content/care/new" element={<CareNew />} />
      <Route path="/admin/content/faq/new" element={<FaqNew />} />
      <Route path="/admin/content/home" element={<HomeEdit />} />
      <Route path="/admin/content/contact" element={<InfoEdit />} />
      <Route
        path="/admin/content/care/edit/:id"
        element={<ContentEdit variant="care" />}
      />
      <Route
        path="/admin/content/team/edit/:id"
        element={<ContentEdit variant="team" />}
      />
      <Route
        path="/admin/content/faq/edit/:id"
        element={<ContentEdit variant="faq" />}
      />
      <Route path="/admin/activity" element={<Activity />} />
      <Route path="/admin/activity/care" element={<CareCatalog />} />
      <Route path={careRoundPath} element={<CareRoundList />} />
      <Route path={`${careRoundPath}/new`} element={<CareRoundNew />} />
      <Route path={`${careRoundPath}/:id`} element={<CareRoundDetail />} />
      <Route path={`${careRoundPath}/:id/map`} element={<CareRoundMap />} />
      <Route path="/admin/activity/patient" element={<PatientList />} />
      <Route path="/admin/activity/patient/new" element={<PatientNew />} />
      <Route path="/admin/activity/patient/edit/:id" element={<PatientEdit />} />
      <Route path="*" element={<h1>Page en cours de construction</h1>} />
    </Routes>
  );

  return (
    <>
      <link
        rel="icon"
        type="image/x-icon"
        href={isAdmin ? adminFavicon : publicFavicon}
      />

      {isAdmin && !isLogin ? (
        <RequireAdmin>
          <AdminLayout>{pageContent}</AdminLayout>
        </RequireAdmin>
      ) : (
        <>
          {isPublic && <HeaderPublic overlay={isHome} />}
          {isAdmin &&
            (isLogin ? <HeaderAdmin variant="login" /> : <HeaderAdmin />)}
          <main className={isPublic ? "publicMain" : ""}>{pageContent}</main>

          {isPublic && <Footer variant={isHome ? "full" : "compact"} care={careRequest.data ?? []} contactRequest={contactRequest} />}
        </>
      )}
    </>
  );
}

export default App;
