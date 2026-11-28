import styles from "./Content.module.scss";
import AdminNavCard from "../../../layouts/AdminNavCard/AdminNavCard";
import { contentChildren } from "../../../data/temporaryDataTest/tempData";

export default function Content() {
  return (
    <section className={styles.content}>
      <h1>Contenus du site</h1>
      <AdminNavCard cardInfo={contentChildren}></AdminNavCard>
    </section>
  );
}
