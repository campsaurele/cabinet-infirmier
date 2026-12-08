import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import Button from "../../../../components/Button/Button";
import AdminList from "../../../../components/AdminList/AdminList";
import styles from "../../Content/ContentList/ContentList.module.scss";
import { careRoundEndpoint, careRoundPath, type CareRound } from "./careRoundApi";

export default function CareRoundList() {
  const [rounds, setRounds] = useState<CareRound[]>();
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState<number | null>(null);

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

  async function deleteRound(round: CareRound) {
    if (deletingId !== null) return;

    if (!window.confirm(`Supprimer « ${round.name} » à ${round.firstVisitTime} et tous ses passages ?`)) return;

    setDeletingId(round.id);
    try {
      const response = await fetch(`${careRoundEndpoint}/${round.id}`, { method: "DELETE" });
      if (!response.ok) {
        toast.error("Impossible de supprimer la tournée.");
        return;
      }

      setRounds((current) => current?.filter(({ id }) => id !== round.id));
      toast.success("Tournée supprimée.");
    } catch {
      toast.error("Impossible de contacter le serveur.");
    } finally {
      setDeletingId(null);
    }
  }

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
        <AdminList
          list={rounds}
          columns={[
            { label: "Nom", render: (round) => round.name },
            { label: "Heure début", render: (round) => <time dateTime={round.firstVisitTime}>{round.firstVisitTime}</time> },
          ]}
          renderActions={(round) => (
            <>
              <Button
                theme="admin"
                to={`${careRoundPath}/${round.id}`}
                ariaLabel={`Ouvrir ${round.name} à ${round.firstVisitTime}`}
              >
                Ouvrir
              </Button>
              <Button
                theme="danger"
                disabled={deletingId !== null}
                ariaLabel={`Supprimer ${round.name} à ${round.firstVisitTime}`}
                onClick={() => void deleteRound(round)}
              >
                {deletingId === round.id ? "Suppression…" : "Supprimer"}
              </Button>
            </>
          )}
        />
      )}
    </section>
  );
}
