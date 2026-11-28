import styles from "./Home.module.scss";
import AdminNavCard from "../../../layouts/AdminNavCard/AdminNavCard";
import { navAdmin } from "../../../data/temporaryDataTest/tempData";

export default function Home() {
  return (
    <section className={styles.home}>
      <h1>Espace d'administration et de gestion</h1>
      <AdminNavCard cardInfo={navAdmin}></AdminNavCard>
    </section>
  );
}
