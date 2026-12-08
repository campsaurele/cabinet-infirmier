import { useState, type SubmitEvent } from "react";
import { useParams } from "react-router";
import { toast } from "react-toastify";
import arrowIcon from "../../../../assets/images/icons/iconeArrowAdmin.svg";
import Button from "../../../../components/Button/Button";
import tableStyles from "../../../../components/AdminList/AdminList.module.scss";
import styles from "./CareRoundDetail.module.scss";
import formStyles from "../../Content/Content.module.scss";
import { addressLabel, patientJson, type Patient, type PatientDetails } from "../Patient/patientApi";
import usePatientData from "../Patient/usePatientData";
import VisitCareForm from "./VisitCareForm";
import {
  careRoundEndpoint,
  careRoundPath,
  type CareRoundDetails,
  type PlannedCare,
  type Visit,
} from "./careRoundApi";

export default function CareRoundDetail() {
  const { id } = useParams();
  return <CareRoundPage key={id} id={id} />;
}

function CareRoundPage({ id }: { id: string | undefined }) {
  const { data: round, error, setData: setRound } = usePatientData<CareRoundDetails>(`care-rounds/${id}`);
  const [isChangingOrder, setIsChangingOrder] = useState(false);
  const [isAddingVisit, setIsAddingVisit] = useState(false);
  const [isSavingMode, setIsSavingMode] = useState(false);

  function addCareToVisit(visitId: number, care: PlannedCare) {
    setRound((current) => current && {
      ...current,
      visits: current.visits.map((visit) => visit.id === visitId
        ? { ...visit, cares: [...visit.cares, care] }
        : visit),
    });
  }

  async function updatePositionMode(visitId: number, positionMode: Visit["positionMode"]) {
    if (!round || isSavingMode) return;

    setIsSavingMode(true);
    try {
      const response = await fetch(
        `${careRoundEndpoint}/${round.id}/visits/${visitId}/position-mode`,
        patientJson("PATCH", { positionMode }),
      );
      if (!response.ok) {
        toast.error("Impossible de modifier le mode du passage.");
        return;
      }

      const saved: Pick<Visit, "positionMode"> = await response.json();
      setRound((current) => current && {
        ...current,
        visits: current.visits.map((visit) => visit.id === visitId
          ? { ...visit, positionMode: saved.positionMode }
          : visit),
      });
    } catch {
      toast.error("Impossible de contacter le serveur.");
    } finally {
      setIsSavingMode(false);
    }
  }

  function applyPositions(positions: Pick<Visit, "id" | "position">[], removedId?: number) {
    setRound((current) => current && {
      ...current,
      visits: current.visits
        .filter((visit) => visit.id !== removedId)
        .map((visit) => {
          const updated = positions.find(({ id }) => id === visit.id);
          return updated ? { ...visit, position: updated.position } : visit;
        })
        .sort((a, b) => a.position - b.position),
    });
  }

  async function removeVisit(visit: Visit) {
    if (!round || isChangingOrder || isAddingVisit) return;

    const patientName = `${visit.patient.firstName} ${visit.patient.lastName}`;
    if (!window.confirm(`Retirer le passage de ${patientName} à la position ${visit.position} ?`)) return;

    setIsChangingOrder(true);
    try {
      const response = await fetch(`${careRoundEndpoint}/${round.id}/visits/${visit.id}`, {
        method: "DELETE",
      });
      if (!response.ok) {
        toast.error("Impossible de retirer le passage.");
        return;
      }

      const positions: Pick<Visit, "id" | "position">[] = await response.json();
      applyPositions(positions, visit.id);
      toast.success("Passage retiré de la tournée.");
    } catch {
      toast.error("Impossible de contacter le serveur.");
    } finally {
      setIsChangingOrder(false);
    }
  }

  async function moveVisit(visit: Visit, direction: "up" | "down") {
    if (!round || isChangingOrder || isAddingVisit) return;

    setIsChangingOrder(true);
    try {
      const response = await fetch(
        `${careRoundEndpoint}/${round.id}/visits/${visit.id}/position`,
        patientJson("PATCH", { direction }),
      );
      if (!response.ok) {
        toast.error(response.status === 409
          ? "Le passage est déjà en bout de liste."
          : "Impossible de déplacer le passage.");
        return;
      }

      const positions: Pick<Visit, "id" | "position">[] = await response.json();
      applyPositions(positions);
      toast.success("Passage déplacé.");
    } catch {
      toast.error("Impossible de contacter le serveur.");
    } finally {
      setIsChangingOrder(false);
    }
  }

  function renderFixedControl(visit: Visit) {
    return (
      <input
        type="checkbox"
        aria-label={`Fixer la position du passage ${visit.position}`}
        checked={visit.positionMode === "fixed"}
        disabled={isSavingMode}
        onChange={(event) => void updatePositionMode(
          visit.id,
          event.target.checked ? "fixed" : "flexible",
        )}
      />
    );
  }

  function renderVisitActions(visit: Visit, index: number, lastIndex: number) {
    return (
      <div className={`${tableStyles.buttonBlock} ${styles.moveActions}`}>
        <Button
          theme="admin"
          icon={arrowIcon}
          disabled={isChangingOrder || isAddingVisit || index === 0}
          ariaLabel={`Monter le passage ${visit.position}`}
          onClick={() => void moveVisit(visit, "up")}
        />
        <Button
          theme="admin"
          icon={arrowIcon}
          disabled={isChangingOrder || isAddingVisit || index === lastIndex}
          ariaLabel={`Descendre le passage ${visit.position}`}
          onClick={() => void moveVisit(visit, "down")}
        />
        <Button
          theme="danger"
          disabled={isChangingOrder || isAddingVisit}
          ariaLabel={`Retirer le passage ${visit.position}`}
          onClick={() => void removeVisit(visit)}
        >
          Retirer
        </Button>
      </div>
    );
  }

  return (
    <section className={styles.detail}>
      <div className={styles.heading}>
        <h1>Tournée</h1>
        {round && (
          <Button theme="admin" to={`${careRoundPath}/${round.id}/map`}>
            Visualiser
          </Button>
        )}
      </div>
      {error && <p role="alert">Impossible de charger cette tournée.</p>}
      {!error && !round && <p role="status">Chargement de la tournée…</p>}
      {round && (
        <>
          <p>
            {round.name}
            {", début à "}
            <time dateTime={round.firstVisitTime}>{round.firstVisitTime}</time>
          </p>
          <h2 id="care-round-visits">Passages</h2>
          {round.visits.length === 0 ? (
            <p>Aucun passage prévu.</p>
          ) : (
            <div className={styles.visits} role="region" aria-labelledby="care-round-visits" tabIndex={0}>
              <ol className={`${tableStyles.cardList} ${styles.visitCards}`} role="list">
                {round.visits.map((visit, index) => (
                  <li key={visit.id} className={tableStyles.card}>
                    <h3>N° {visit.position} · {visit.patient.firstName} {visit.patient.lastName}</h3>
                    <dl>
                      <dt>Adresse d’intervention</dt>
                      <dd>{addressLabel(visit.address)}</dd>
                      <dt>Soins prévus</dt>
                      <dd><VisitCares visit={visit} /></dd>
                      <dt>Durée sur place</dt>
                      <dd>{visitDuration(visit)}</dd>
                    </dl>
                    <label className={styles.fixedLabel}>
                      {renderFixedControl(visit)}
                      Fixe
                    </label>
                    {renderVisitActions(visit, index, round.visits.length - 1)}
                  </li>
                ))}
              </ol>
              <table className={`${tableStyles.adminTable} ${styles.visitTable}`}>
                <thead>
                  <tr>
                    <th scope="col" aria-label="Numéro d’ordre">N°</th>
                    <th scope="col">Nom</th>
                    <th scope="col">Prénom</th>
                    <th scope="col" className={styles.addressColumn}>Adresse d’intervention</th>
                    <th scope="col">Soins prévus</th>
                    <th scope="col">Durée sur place</th>
                    <th scope="col" className={styles.fixedColumn}>Fixe</th>
                    <th scope="col">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {round.visits.map((visit, index) => (
                    <tr key={visit.id}>
                      <td>{visit.position}</td>
                      <td>{visit.patient.lastName}</td>
                      <td>{visit.patient.firstName}</td>
                      <td className={styles.addressColumn}>{addressLabel(visit.address)}</td>
                      <td>
                        <VisitCares visit={visit} />
                      </td>
                      <td>
                        {visitDuration(visit)}
                      </td>
                      <td className={styles.fixedColumn}>
                        {renderFixedControl(visit)}
                      </td>
                      <td>
                        {renderVisitActions(visit, index, round.visits.length - 1)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <VisitForm
            roundId={round.id}
            isSubmitting={isAddingVisit}
            onSubmittingChange={setIsAddingVisit}
            isChangingOrder={isChangingOrder}
            onAdd={(visit) => setRound((current) => current && {
              ...current,
              visits: [...current.visits, visit],
            })}
          />
          {round.visits.length > 0 && (
            <VisitCareForm roundId={round.id} visits={round.visits} onAdd={addCareToVisit} />
          )}
        </>
      )}
    </section>
  );
}

function VisitCares({ visit }: { visit: Visit }) {
  if (visit.cares.length === 0) return "Non renseigné";

  return (
    <ul role="list">
      {visit.cares.map((care) => (
        <li key={care.careId}>{care.name} · {care.plannedDurationMinutes} min</li>
      ))}
    </ul>
  );
}

function visitDuration(visit: Visit) {
  if (visit.cares.length === 0) return "Non renseigné";

  const minutes = visit.cares.reduce((total, care) => total + care.plannedDurationMinutes, 0);
  return `${minutes} min`;
}

function VisitForm({
  roundId,
  onAdd,
  isSubmitting,
  onSubmittingChange,
  isChangingOrder,
}: {
  roundId: number;
  onAdd: (visit: Visit) => void;
  isSubmitting: boolean;
  onSubmittingChange: (submitting: boolean) => void;
  isChangingOrder: boolean;
}) {
  const { data: patients, error } = usePatientData<Patient[]>("patients");
  const [patientId, setPatientId] = useState("");

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting || isChangingOrder) return;

    const fields = new FormData(event.currentTarget);
    const addressId = fields.get("addressId");
    if (!patientId || !addressId) return;

    onSubmittingChange(true);
    try {
      const response = await fetch(`${careRoundEndpoint}/${roundId}/visits`, patientJson("POST", {
        patientId: Number(patientId),
        addressId: Number(addressId),
      }));

      if (!response.ok) {
        const message = response.status === 422
          ? "Vérifiez que l’adresse est toujours attribuée au patient."
          : "Impossible d’ajouter le passage.";
        toast.error(message);
        return;
      }

      const visit: Visit = await response.json();
      onAdd(visit);
      setPatientId("");
      toast.success("Passage ajouté.");
    } catch {
      toast.error("Impossible de contacter le serveur.");
    } finally {
      onSubmittingChange(false);
    }
  }

  return (
    <>
      <h2>Ajouter un passage</h2>
      {error && <p role="alert">Impossible de charger les patients.</p>}
      {!error && !patients && <p role="status">Chargement des patients…</p>}
      {patients?.length === 0 && <p>Aucun patient enregistré.</p>}
      {patients && patients.length > 0 && (
        <form className={formStyles.form} onSubmit={handleSubmit}>
          <div className={styles.field}>
            <label htmlFor="visit-patient">Patient</label>
            <select
              id="visit-patient"
              value={patientId}
              onChange={(event) => setPatientId(event.target.value)}
              disabled={isSubmitting}
              required
            >
              <option value="">Sélectionner un patient</option>
              {patients.map((patient) => (
                <option key={patient.id} value={patient.id}>{patient.lastName} {patient.firstName}</option>
              ))}
            </select>
          </div>
          {patientId && <VisitAddressSelect key={patientId} patientId={patientId} isSubmitting={isSubmitting || isChangingOrder} />}
        </form>
      )}
    </>
  );
}

function VisitAddressSelect({ patientId, isSubmitting }: { patientId: string; isSubmitting: boolean }) {
  const { data: patient, error } = usePatientData<PatientDetails>(`patients/${patientId}`);

  return (
    <>
      <div className={styles.field}>
        <label htmlFor="visit-address">Adresse d’intervention</label>
        <select id="visit-address" name="addressId" defaultValue="" disabled={isSubmitting || !patient} required>
          <option value="">Sélectionner une adresse</option>
          {patient?.addresses.map((address) => (
            <option key={address.id} value={address.id}>{addressLabel(address)}</option>
          ))}
        </select>
        {error && <p role="alert">Impossible de charger les adresses de ce patient.</p>}
        {!error && !patient && <p role="status">Chargement des adresses…</p>}
        {patient?.addresses.length === 0 && <p>Aucune adresse attribuée à ce patient.</p>}
      </div>
      <div className={formStyles.formBtn}>
        <Button type="submit" theme="admin" disabled={isSubmitting || !patient?.addresses.length}>
          {isSubmitting ? "Enregistrement…" : "Ajouter le passage"}
        </Button>
      </div>
    </>
  );
}
