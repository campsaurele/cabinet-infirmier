import AdminNavCard from "../../../layouts/AdminNavCard/AdminNavCard";
import { activityChildren } from "../../../data/temporaryDataTest/tempData";

export default function Activity() {
  return (
    <section>
      <h1>Activités du cabinet</h1>
      <AdminNavCard variant="item" cardInfo={activityChildren}></AdminNavCard>
    </section>
  );
}
