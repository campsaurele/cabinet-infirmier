import { useState } from "react";
import { toast } from "react-toastify";
import Button from "../../../../components/Button/Button";
import { patientPath, patientRequest, type Patient } from "./patientApi";
import usePatientData from "./usePatientData";
import contentStyles from "../../Content/ContentList/ContentList.module.scss";
import styles from "../../../../components/AdminList/AdminList.module.scss";

export default function PatientList() {
  const { data: patients, error, setData: setPatients } = usePatientData<Patient[]>("patients");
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
        <table className={styles.adminTable}>
          <thead>
            <tr>
              <th scope="col">Nom</th>
              <th scope="col">Prénom</th>
              <th scope="col">Actions</th>
            </tr>
          </thead>
          <tbody>
            {patients.map((patient) => (
              <tr key={patient.id}>
                <td>{patient.lastName}</td>
                <td>{patient.firstName}</td>
                <td>
                  <div className={styles.buttonBlock}>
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
