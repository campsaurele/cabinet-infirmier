import { useState } from "react";
import { toast } from "react-toastify";
import Button from "../../../../components/Button/Button";
import { patientPath, patientRequest, type Patient } from "./patientApi";
import usePatientData from "./usePatientData";
import contentStyles from "../../Content/ContentList/ContentList.module.scss";
import AdminList from "../../../../components/AdminList/AdminList";

type PatientListItem = Patient & { city: string | null };

export default function PatientList() {
  const { data: patients, error, setData: setPatients } = usePatientData<PatientListItem[]>("patients");
  const [deletingId, setDeletingId] = useState<number | null>(null);

  async function deletePatient(patient: Patient) {
    if (deletingId !== null) return;

    const name = `${patient.firstName} ${patient.lastName}`;
    if (!window.confirm(`Voulez-vous vraiment supprimer la fiche de ${name} ?`)) return;

    setDeletingId(patient.id);
    try {
      await patientRequest(`patients/${patient.id}`, { method: "DELETE" });
      setPatients((current) => current?.filter(({ id }) => id !== patient.id));
      toast.success("La fiche patient a été supprimée.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Impossible de supprimer la fiche patient.");
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <section>
      <h1>Patients</h1>
      <div className={contentStyles.addBtn}>
        <Button theme="admin" to={`${patientPath}/new`}>Ajouter un patient</Button>
      </div>
      {error && <p role="alert">{error}</p>}
      {!error && !patients && <p role="status">Chargement…</p>}
      {patients?.length === 0 && <p>Aucun patient enregistré.</p>}
      {patients && patients.length > 0 && (
        <AdminList
          list={patients}
          columns={[
            { label: "Nom", render: (patient) => `${patient.lastName.toLocaleUpperCase("fr-FR")} ${patient.firstName}` },
            { label: "Localisation", render: (patient) => patient.city ?? "Non renseignée" },
          ]}
          renderActions={(patient) => (
            <>
              <Button
                theme="admin"
                to={`${patientPath}/edit/${patient.id}`}
                ariaLabel={`Modifier ${patient.firstName} ${patient.lastName}`}
              >
                Modifier
              </Button>
              <Button
                theme="danger"
                disabled={deletingId !== null}
                ariaLabel={`Supprimer ${patient.firstName} ${patient.lastName}`}
                onClick={() => void deletePatient(patient)}
              >
                {deletingId === patient.id ? "Suppression…" : "Supprimer"}
              </Button>
            </>
          )}
        />
      )}
    </section>
  );
}
