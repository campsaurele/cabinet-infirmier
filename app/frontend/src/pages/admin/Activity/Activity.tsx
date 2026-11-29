import styles from "./Activity.module.scss";
import AdminNavCard from "../../../layouts/AdminNavCard/AdminNavCard";
import { activityChildren } from "../../../data/temporaryDataTest/tempData";

export default function Activity() {
  return (
    <section className={styles.activity}>
      <h1>Activités du cabinet</h1>
      <AdminNavCard variant="item" cardInfo={activityChildren}></AdminNavCard>
    </section>
  );
}
