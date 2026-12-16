import { useState } from "react";
import FormField from "../../../../components/FormField/FormField";
import formStyles from "../../Content/Content.module.scss";
import { addressLabel, type Address } from "./patientApi";
import styles from "./Patient.module.scss";

export default function PatientAddressFields({
  addresses,
  legend,
}: {
  addresses: Address[];
  legend: string;
}) {
  const [useExisting, setUseExisting] = useState(false);

  return (
    <fieldset className={`${formStyles.form} ${styles.addressFieldset}`}>
      <legend>{legend}</legend>
      <div className={styles.addressChoice}>
        <label htmlFor="patient-address-mode">Type d'ajout</label>
        <select
          id="patient-address-mode"
          name="addressMode"
          value={useExisting ? "existing" : "new"}
          onChange={(event) =>
            setUseExisting(event.target.value === "existing")
          }
        >
          <option value="new">Créer une nouvelle adresse</option>
          <option value="existing">Choisir une adresse existante</option>
        </select>
      </div>

      {useExisting ? (
        <div className={styles.addressChoice}>
          <label htmlFor="patient-existing-address">Adresse existante</label>
          <select
            id="patient-existing-address"
            name="addressId"
            defaultValue=""
            required
          >
            <option value="">
              {addresses.length === 0
                ? "Aucune adresse disponible"
                : "Sélectionner une adresse"}
            </option>
            {addresses.map((address) => (
              <option key={address.id} value={address.id}>
                {addressLabel(address)}
              </option>
            ))}
          </select>
        </div>
      ) : (
        <>
          <FormField
            id="patient-address-line"
            name="addressLine"
            label="Numéro et voie"
            required
          />
          <FormField
            id="patient-zip-code"
            name="zipCode"
            label="Code postal"
            required
          />
          <FormField id="patient-city" name="city" label="Ville" required />
        </>
      )}
    </fieldset>
  );
}
