import FormField from "../../../../components/FormField/FormField";
import type { SubmitEvent } from "react";
import { useNavigate } from "react-router";
import { toast } from "react-toastify";
import Button from "../../../../components/Button/Button";
import styles from "../Content.module.scss";
import { slugify } from "../../../../functions/slugify";

export default function CareNew() {
  const navigate = useNavigate();
  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);

    const title = formData.get("title");

    if (typeof title !== "string" || title.trim() === "") {
      toast.error("Veuillez renseigner le titre du soin.");
      return;
    }

    const slug = slugify(title);

    const newCare = {
      title: title,
      subtitle: formData.get("subtitle"),
      summary: formData.get("summary"),
      slug: slug,
      practicalInformation: formData.get("practicalInfo"),
      icon: "careDaily.svg",
      description: formData.get("description"),
      isVisible: true,
      displayOrder: 6,
    };

    try {
      const response = await fetch("/api/care_publics", {
        method: "POST",
        headers: { "Content-Type": "application/ld+json" },
        body: JSON.stringify(newCare),
      });

      if (!response.ok) {
        if (response.status === 401 || response.status === 403) {
          toast.error("Vous n'avez pas l'autorisation d'ajouter un soin.");
        } else {
          toast.error("Impossible d'ajouter le soin.");
        }

        return;
      }
      navigate("/admin/content/care");
      toast.success("Soin ajouter à la liste");
    } catch {
      toast.error("Impossible de contacter le serveur.");
    }
  }
  return (
    <section>
      <h1>Ajouter un soin</h1>
      <form className={styles.newForm} onSubmit={handleSubmit}>
        <FormField
          id="care-title"
          name="title"
          label="Titre du soin"
          required
        />

        <FormField
          id="care-subtitle"
          name="subtitle"
          label="Sous-titre"
          required
        />

        <FormField id="care-summary" name="summary" label="Résumé" required />

        <FormField
          id="care-practical-info"
          name="practicalInfo"
          label="Informations pratiques"
          required
        />

        <FormField
          id="care-description"
          name="description"
          label="Description"
          required
        />

        <div className={styles.btnAdd}>
          <Button type="submit" theme="admin">
            Ajouter le soin
          </Button>
        </div>
      </form>
    </section>
  );
}
