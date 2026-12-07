import { useEffect, useState } from "react";
import Button from "../../../../components/Button/Button";
import tableStyles from "../../../../components/AdminList/AdminList.module.scss";
import styles from "../../Content/ContentList/ContentList.module.scss";
import { careRoundEndpoint, careRoundPath, formatCareRoundDate, type CareRound } from "./careRoundApi";

export default function CareRoundList() {
  const [rounds, setRounds] = useState<CareRound[]>();
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function loadRounds() {
      try {
        const response = await fetch(careRoundEndpoint, { signal: controller.signal });
        if (!response.ok) throw new Error();
        const data: CareRound[] = await response.json();
        if (!controller.signal.aborted) setRounds(data);
      } catch {
        if (!controller.signal.aborted) setError("Impossible de charger les tournées.");
      }
    }

    void loadRounds();
    return () => controller.abort();
  }, []);

  return (
    <section>
      <h1>Tournées</h1>
      <div className={styles.addBtn}>
        <Button theme="admin" to={`${careRoundPath}/new`}>Ajouter une tournée</Button>
      </div>
      {error && <p role="alert">{error}</p>}
      {!error && !rounds && <p role="status">Chargement…</p>}
      {rounds?.length === 0 && <p>Aucune tournée enregistrée.</p>}
      {rounds && rounds.length > 0 && (
        <table className={tableStyles.adminTable}>
          <thead>
            <tr>
              <th scope="col">Date</th>
              <th scope="col">Premier passage</th>
              <th scope="col">Actions</th>
            </tr>
          </thead>
          <tbody>
            {rounds.map((round) => (
              <tr key={round.id}>
                <td><time dateTime={round.date}>{formatCareRoundDate(round.date)}</time></td>
                <td>
                  <time dateTime={round.firstVisitTime}>{round.firstVisitTime}</time>
                </td>
                <td>
                  <div className={tableStyles.buttonBlock}>
                    <Button
                      theme="admin"
                      to={`${careRoundPath}/${round.id}`}
                      ariaLabel={`Ouvrir la tournée du ${formatCareRoundDate(round.date)} à ${round.firstVisitTime}`}
                    >
                      Ouvrir
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
