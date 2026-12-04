import styles from "./Home.module.scss";
import AdminNavCard from "../../../layouts/AdminNavCard/AdminNavCard";
import { navAdmin } from "../../../data/temporaryDataTest/tempData";
import FlashMessages from "../../../components/FlashMessages/FlashMessages";
import { useLocation } from "react-router";

export default function Home() {

const location = useLocation();
const flash = location.state?.flash ?? null;  

  return (
    <section className={styles.home}>
      <h1>Administration et Gestion</h1>
      <FlashMessages flash={flash}></FlashMessages>
      <AdminNavCard cardInfo={navAdmin}></AdminNavCard>
    </section>
  );
}
