import { useState, type SubmitEvent } from "react";
import { useNavigate } from "react-router";
import { toast } from "react-toastify";
import Button from "../../../../components/Button/Button";
import FormField from "../../../../components/FormField/FormField";
import styles from "../../Content/Content.module.scss";
import { careRoundEndpoint, careRoundPath } from "./careRoundApi";

export default function CareRoundNew() {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) return;

    const formData = new FormData(event.currentTarget);
    setIsSubmitting(true);

    try {
      const response = await fetch(careRoundEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.get("name"),
          firstVisitTime: formData.get("firstVisitTime"),
        }),
      });

      if (!response.ok) {
        if (response.status === 401 || response.status === 403) {
          toast.error("Vous n’avez pas l’autorisation d’ajouter une tournée.");
        } else if (response.status === 422) {
          toast.error("Renseignez un nom de 1 à 255 caractères et une heure valide.");
        } else {
          toast.error("Impossible d’ajouter la tournée.");
        }
        return;
      }

      toast.success("Tournée ajoutée.");
      navigate(careRoundPath);
    } catch {
      toast.error("Impossible de contacter le serveur.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section>
      <h1>Ajouter une tournée</h1>
      <form className={styles.form} onSubmit={handleSubmit}>
        <FormField id="care-round-name" name="name" label="Nom de la tournée" placeholder="Tournée du matin" required />
        <FormField
          id="care-round-first-visit-time"
          name="firstVisitTime"
          label="Heure du premier passage"
          type="time"
          required
        />
        <div className={styles.formBtn}>
          <Button type="submit" theme="admin" disabled={isSubmitting}>
            {isSubmitting ? "Enregistrement…" : "Ajouter la tournée"}
          </Button>
        </div>
      </form>
    </section>
  );
}
