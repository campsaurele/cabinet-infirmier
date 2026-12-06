import FormField from "../../../../components/FormField/FormField";
import type { SubmitEvent } from "react";
import { useNavigate } from "react-router";
import { toast } from "react-toastify";

import styles from "../Content.module.scss";
import Button from "../../../../components/Button/Button";

export default function TeamNew() {
  const navigate = useNavigate();
  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);
    const newTeam = {
      name: formData.get("name"),
      jobTitle: formData.get("jobTitle"),
      description: formData.get("description"),
      image: formData.get("image"),
      imageAlt: "Photo de profil de " + formData.get("name"),
    };

    try {
      const response = await fetch("/api/teams", {
        method: "POST",
        headers: { "Content-Type": "application/ld+json" },
        body: JSON.stringify(newTeam),
      });

      if (!response.ok) {
        if (response.status === 401 || response.status === 403) {
          toast.error("Vous n'avez pas l'autorisation d'ajouter un membre.");
        } else {
          toast.error("Impossible d'ajouter le membre.");
        }

        return;
      }
      navigate("/admin/content/team");
      toast.success("Membre ajouter à la liste");
    } catch {
      toast.error("Impossible de contacter le serveur.");
    }
  }
  return (
    <section>
      <h1>Ajouter un membre</h1>
      <form className={styles.form} onSubmit={handleSubmit}>
        <FormField id="team-name" name="name" label="Prénom Nom" required />

        <FormField
          id="team-job-title"
          name="jobTitle"
          label="Titre professionnel"
          required
        />

        <FormField
          id="team-description"
          name="description"
          label="Description"
          required
        />
        <fieldset className={styles.photoField}>
          <legend>Photo du membre</legend>

          <div className={styles.photoOptions}>
            <label className={styles.photoOption}>
              <input
                type="radio"
                name="image"
                value="nurseProfil1.svg"
                defaultChecked
              />
              <img src="/images/photos/nurseProfil1.svg" alt="" />
              <span>Photo 1</span>
            </label>

            <label className={styles.photoOption}>
              <input type="radio" name="image" value="nurseProfil2.svg" />
              <img src="/images/photos/nurseProfil2.svg" alt="" />
              <span>Photo 2</span>
            </label>
          </div>
        </fieldset>

        <div className={styles.formBtn}>
          <Button type="submit" theme="admin">
            Ajouter le membre
          </Button>
        </div>
      </form>
    </section>
  );
}
