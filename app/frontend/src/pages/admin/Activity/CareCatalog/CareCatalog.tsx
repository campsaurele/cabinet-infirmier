import { useEffect, useRef, useState, type SubmitEvent } from "react";
import { toast } from "react-toastify";
import Button from "../../../../components/Button/Button";
import FormField from "../../../../components/FormField/FormField";
import tableStyles from "../../../../components/AdminList/AdminList.module.scss";
import formStyles from "../../Content/Content.module.scss";
import { patientJson } from "../Patient/patientApi";
import usePatientData from "../Patient/usePatientData";
import type { Care } from "../CareRound/careRoundApi";
import styles from "./CareCatalog.module.scss";

const endpoint = "/api/admin/cares";

export default function CareCatalog() {
  const { data: cares, error, setData: setCares } = usePatientData<Care[]>("cares");
  const [editing, setEditing] = useState<Care>();
  const [isSaving, setIsSaving] = useState(false);
  const formHeading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (editing) formHeading.current?.focus();
  }, [editing]);

  async function saveCare(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSaving || !cares) return;

    const form = event.currentTarget;
    const data = new FormData(form);
    const url = editing ? `${endpoint}/${editing.id}` : endpoint;
    setIsSaving(true);

    try {
      const response = await fetch(url, patientJson(editing ? "PATCH" : "POST", {
        name: data.get("name"),
        defaultDurationMinutes: Number(data.get("defaultDurationMinutes")),
      }));
      if (!response.ok) {
        toast.error(response.status === 422
          ? "Vérifiez le nom du soin et sa durée."
          : "Impossible d’enregistrer le soin.");
        return;
      }

      const saved: Care = await response.json();
      setCares((current) => [...(current ?? []).filter(({ id }) => id !== saved.id), saved]
        .sort((a, b) => a.name.localeCompare(b.name, "fr") || a.id - b.id));
      form.reset();
      setEditing(undefined);
      toast.success(editing ? "Soin modifié." : "Soin ajouté au catalogue.");
    } catch {
      toast.error("Impossible de contacter le serveur.");
    } finally {
      setIsSaving(false);
    }
  }

  async function deleteCare(care: Care) {
    if (isSaving || !window.confirm(`Supprimer « ${care.name} » du catalogue ?`)) return;

    setIsSaving(true);
    try {
      const response = await fetch(`${endpoint}/${care.id}`, { method: "DELETE" });
      if (!response.ok) {
        toast.error(response.status === 409
          ? "Ce soin est déjà prévu dans un passage et ne peut pas être supprimé."
          : "Impossible de supprimer le soin.");
        return;
      }

      setCares((current) => current?.filter(({ id }) => id !== care.id));
      if (editing?.id === care.id) setEditing(undefined);
      toast.success("Soin supprimé du catalogue.");
    } catch {
      toast.error("Impossible de contacter le serveur.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <section className={styles.catalog}>
      <h1>Catalogue de soins</h1>
      {error && <p role="alert">Impossible de charger le catalogue de soins.</p>}
      {!error && !cares && <p role="status">Chargement des soins…</p>}
      {cares?.length === 0 && <p>Aucun soin dans le catalogue.</p>}
      {cares && cares.length > 0 && (
        <table className={tableStyles.adminTable}>
          <thead>
            <tr>
              <th scope="col">Nom</th>
              <th scope="col">Durée</th>
              <th scope="col">Actions</th>
            </tr>
          </thead>
          <tbody>
            {cares.map((care) => (
              <tr key={care.id}>
                <td>{care.name}</td>
                <td>{care.defaultDurationMinutes} min</td>
                <td>
                  <div className={tableStyles.buttonBlock}>
                    <Button
                      theme="admin"
                      disabled={isSaving}
                      ariaLabel={`Modifier ${care.name}`}
                      onClick={() => setEditing(care)}
                    >
                      Modifier
                    </Button>
                    <Button
                      theme="danger"
                      disabled={isSaving}
                      ariaLabel={`Supprimer ${care.name}`}
                      onClick={() => void deleteCare(care)}
                    >
                      Supprimer
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <h2 ref={formHeading} tabIndex={-1}>
        {editing ? `Modifier « ${editing.name} »` : "Créer un soin"}
      </h2>
      <form key={editing?.id ?? "new"} className={formStyles.form} onSubmit={saveCare}>
        <FormField id="catalog-care-name" name="name" label="Nom du soin" defaultValue={editing?.name} required />
        <FormField
          id="catalog-care-duration"
          name="defaultDurationMinutes"
          label="Durée par défaut (min)"
          type="number"
          min={1}
          max={2147483647}
          defaultValue={editing ? String(editing.defaultDurationMinutes) : undefined}
          required
        />
        <div className={`${formStyles.formBtn} ${tableStyles.buttonBlock}`}>
          {editing && (
            <Button theme="admin" variant="outline" disabled={isSaving} onClick={() => setEditing(undefined)}>
              Annuler
            </Button>
          )}
          <Button type="submit" theme="admin" disabled={isSaving || !cares}>
            {editing ? "Enregistrer" : "Créer le soin"}
          </Button>
        </div>
      </form>
    </section>
  );
}
