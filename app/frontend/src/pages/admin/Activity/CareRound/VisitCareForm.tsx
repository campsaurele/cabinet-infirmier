import { useState, type SubmitEvent } from "react";
import { toast } from "react-toastify";
import Button from "../../../../components/Button/Button";
import { Link } from "react-router";
import formStyles from "../../Content/Content.module.scss";
import { patientJson } from "../Patient/patientApi";
import usePatientData from "../Patient/usePatientData";
import { careRoundEndpoint, type Care, type PlannedCare, type Visit } from "./careRoundApi";
import styles from "./CareRoundDetail.module.scss";

export default function VisitCareForm({
  roundId,
  visits,
  onAdd,
}: {
  roundId: number;
  visits: Visit[];
  onAdd: (visitId: number, care: PlannedCare) => void;
}) {
  const { data: catalog, error } = usePatientData<Care[]>("cares");
  const [visitId, setVisitId] = useState("");
  const [careId, setCareId] = useState("");
  const [duration, setDuration] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const selectedVisit = visits.find((visit) => visit.id === Number(visitId));
  const availableCares = catalog?.filter(
    (care) => !selectedVisit?.cares.some((planned) => planned.careId === care.id),
  );

  function selectCare(value: string) {
    setCareId(value);
    const care = catalog?.find((item) => item.id === Number(value));
    setDuration(care ? String(care.defaultDurationMinutes) : "");
  }

  async function attachCare(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSaving || !selectedVisit || !careId || !duration) return;

    setIsSaving(true);
    try {
      const response = await fetch(
        `${careRoundEndpoint}/${roundId}/visits/${selectedVisit.id}/cares`,
        patientJson("POST", { careId: Number(careId), plannedDurationMinutes: Number(duration) }),
      );
      if (!response.ok) {
        toast.error(response.status === 409
          ? "Ce soin est déjà prévu pour ce passage."
          : "Impossible d'ajouter le soin au passage.");
        return;
      }

      const care: PlannedCare = await response.json();
      onAdd(selectedVisit.id, care);
      selectCare("");
      toast.success("Soin ajouté au passage.");
    } catch {
      toast.error("Impossible de contacter le serveur.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <section className={styles.carePanel}>
      <h2>Ajouter un soin à un passage</h2>
      {error && <p role="alert">Impossible de charger le catalogue de soins.</p>}
      {!error && !catalog && <p role="status">Chargement des soins…</p>}
      {catalog?.length === 0 && (
        <p>Le catalogue est vide. <Link to="/admin/activity/care">Créer un soin</Link></p>
      )}
      {catalog && catalog.length > 0 && (
        <form className={formStyles.form} onSubmit={attachCare}>
          <div className={styles.field}>
            <label htmlFor="care-visit">Passage</label>
            <select
              id="care-visit"
              value={selectedVisit ? visitId : ""}
              disabled={isSaving}
              onChange={(event) => {
                setVisitId(event.target.value);
                selectCare("");
              }}
              required
            >
              <option value="">Sélectionner un passage</option>
              {visits.map((visit) => (
                <option key={visit.id} value={visit.id}>
                  {visit.position}. {visit.patient.lastName} {visit.patient.firstName}
                </option>
              ))}
            </select>
          </div>
          <div className={styles.field}>
            <label htmlFor="visit-care">Soin</label>
            <select
              id="visit-care"
              value={careId}
              disabled={isSaving || !selectedVisit || !availableCares?.length}
              onChange={(event) => selectCare(event.target.value)}
              required
            >
              <option value="">Sélectionner un soin</option>
              {availableCares?.map((care) => (
                <option key={care.id} value={care.id}>{care.name}</option>
              ))}
            </select>
            {catalog.length > 0 && selectedVisit && availableCares?.length === 0 && (
              <p>Tous les soins du catalogue sont déjà prévus pour ce passage.</p>
            )}
          </div>
          <div className={styles.field}>
            <label htmlFor="planned-care-duration">Durée prévue (min)</label>
            <input
              id="planned-care-duration"
              type="number"
              min={1}
              max={2147483647}
              step={1}
              value={duration}
              onChange={(event) => setDuration(event.target.value)}
              disabled={isSaving || !selectedVisit || !careId}
              required
            />
          </div>
          <div className={formStyles.formBtn}>
            <Button type="submit" theme="admin" disabled={isSaving || !selectedVisit || !careId}>
              Ajouter le soin au passage
            </Button>
          </div>
        </form>
      )}
    </section>
  );
}
