import { useState, type SubmitEvent } from "react";
import { useNavigate } from "react-router";
import { toast } from "react-toastify";
import Button from "../../../../components/Button/Button";
import FormField from "../../../../components/FormField/FormField";
import PatientAddressFields from "./PatientAddressFields";
import {
  patientJson,
  patientPath,
  patientRequest,
  readPatientAddress,
  type Address,
} from "./patientApi";
import usePatientData from "./usePatientData";
import styles from "../../Content/Content.module.scss";

export default function PatientNew() {
  const navigate = useNavigate();
  const { data: addresses, error } = usePatientData<Address[]>("addresses");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting || !addresses) return;

    const formData = new FormData(event.currentTarget);
    const patient = {
      firstName: formData.get("firstName"),
      lastName: formData.get("lastName"),
      ...readPatientAddress(formData),
    };

    setIsSubmitting(true);
    try {
      const response = await patientRequest(
        "patients",
        patientJson("POST", patient),
      );
      const { id }: { id: number } = await response.json();
      toast.success("Patient ajouté.");
      navigate(`${patientPath}/edit/${id}`);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Impossible d'ajouter le patient.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section>
      <h1>Ajouter un patient</h1>
      <form className={styles.form} onSubmit={handleSubmit}>
        <FormField
          id="patient-last-name"
          name="lastName"
          label="Nom"
          required
        />
        <FormField
          id="patient-first-name"
          name="firstName"
          label="Prénom"
          required
        />

        {error && <p role="alert">{error}</p>}
        {!error && !addresses && <p role="status">Chargement des adresses…</p>}
        {addresses && (
          <PatientAddressFields
            addresses={addresses}
            legend="Première adresse"
          />
        )}

        <div className={styles.formBtn}>
          <Button
            type="submit"
            theme="admin"
            disabled={isSubmitting || !addresses}
          >
            {isSubmitting ? "Enregistrement…" : "Ajouter le patient"}
          </Button>
        </div>
      </form>
    </section>
  );
}
