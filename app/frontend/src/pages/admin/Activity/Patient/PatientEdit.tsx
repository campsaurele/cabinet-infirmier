import { useState, type SubmitEvent } from "react";
import { useParams } from "react-router";
import { toast } from "react-toastify";
import Button from "../../../../components/Button/Button";
import FormField from "../../../../components/FormField/FormField";
import formStyles from "../../Content/Content.module.scss";
import styles from "./Patient.module.scss";
import PatientAddressFields from "./PatientAddressFields";
import {
  addressLabel,
  patientJson,
  patientRequest,
  readPatientAddress,
  type Address,
  type PatientDetails,
} from "./patientApi";
import usePatientData from "./usePatientData";

export default function PatientEdit() {
  const { id } = useParams();
  return <PatientEditor key={id} path={`patients/${id}`} />;
}

function PatientEditor({ path }: { path: string }) {
  const {
    data: patient,
    error,
    setData: setPatient,
  } = usePatientData<PatientDetails>(path);
  const {
    data: catalog,
    error: catalogError,
    setData: setCatalog,
  } = usePatientData<Address[]>("addresses");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [addressFormVersion, setAddressFormVersion] = useState(0);

  if (error) return <p role="alert">{error}</p>;
  if (!patient) return <p role="status">Chargement du patient…</p>;

  const availableAddresses = catalog?.filter(
    (address) =>
      !patient.addresses.some((attached) => attached.id === address.id),
  );

  async function save(change: () => Promise<void>, successMessage: string) {
    if (isSubmitting) return;

    setIsSubmitting(true);
    try {
      await change();
      toast.success(successMessage);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Impossible d'enregistrer la modification.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  function updateNames(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);

    return save(async () => {
      await patientRequest(
        path,
        patientJson("PATCH", {
          firstName: formData.get("firstName"),
          lastName: formData.get("lastName"),
        }),
      );
    }, "Identité enregistrée.");
  }

  function addAddress(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = readPatientAddress(new FormData(event.currentTarget));

    return save(async () => {
      const response = await patientRequest(
        `${path}/addresses`,
        patientJson("POST", data),
      );
      const address: Address = await response.json();

      setPatient(
        (current) =>
          current && {
            ...current,
            addresses: [
              ...current.addresses.filter((item) => item.id !== address.id),
              address,
            ],
          },
      );
      setCatalog((current) =>
        current?.some((item) => item.id === address.id)
          ? current
          : [...(current ?? []), address],
      );
      setAddressFormVersion((version) => version + 1);
    }, "Adresse ajoutée.");
  }

  function removeAddress(address: Address) {
    if (
      !window.confirm(
        `Retirer cette adresse de la fiche du patient ?\n${addressLabel(address)}`,
      )
    )
      return;

    return save(async () => {
      await patientRequest(`${path}/addresses/${address.id}`, {
        method: "DELETE",
      });
      setPatient(
        (current) =>
          current && {
            ...current,
            addresses: current.addresses.filter(
              (item) => item.id !== address.id,
            ),
          },
      );
    }, "Adresse retirée de la fiche.");
  }

  return (
    <section className={styles.patientPage}>
      <h1>Modifier un patient</h1>
      <form className={formStyles.form} onSubmit={updateNames}>
        <FormField
          id="patient-last-name"
          name="lastName"
          label="Nom"
          defaultValue={patient.lastName}
          required
        />
        <FormField
          id="patient-first-name"
          name="firstName"
          label="Prénom"
          defaultValue={patient.firstName}
          required
        />
        <div className={formStyles.formBtn}>
          <Button type="submit" theme="admin" disabled={isSubmitting}>
            Enregistrer l'identité
          </Button>
        </div>
      </form>

      <h2>Adresses du patient</h2>
      <ul className={styles.patientList}>
        {patient.addresses.map((address) => (
          <li key={address.id} className={styles.addressRow}>
            <span>{addressLabel(address)}</span>
            <Button
              theme="danger"
              disabled={isSubmitting || patient.addresses.length <= 1}
              ariaLabel={`Retirer l'adresse ${addressLabel(address)}`}
              onClick={() => void removeAddress(address)}
            >
              Retirer
            </Button>
          </li>
        ))}
      </ul>
      {patient.addresses.length === 1 && (
        <p>Le patient doit conserver au moins une adresse.</p>
      )}

      {catalogError && <p role="alert">{catalogError}</p>}
      {!catalogError && !catalog && (
        <p role="status">Chargement des adresses…</p>
      )}
      {availableAddresses && (
        <form className={formStyles.form} onSubmit={addAddress}>
          <PatientAddressFields
            key={addressFormVersion}
            addresses={availableAddresses}
            legend="Ajouter une adresse"
          />
          <div className={formStyles.formBtn}>
            <Button type="submit" theme="admin" disabled={isSubmitting}>
              Ajouter l'adresse
            </Button>
          </div>
        </form>
      )}
    </section>
  );
}
