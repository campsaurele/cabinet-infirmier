import { useData } from "../../../../hooks/useData";
import type { SubmitEvent } from "react";
import { toast } from "react-toastify";
import { useNavigate } from "react-router";
import styles from "./HomeEdit.module.scss";
import FormField from "../../../../components/FormField/FormField";
import Button from "../../../../components/Button/Button";

type HomeData = {
  id: number;
  title: string;
  subtitle: string;
  careTitle: string;
  careSubtitle: string;
  teamTitle: string;
  teamSubtitle: string;
};

export default function HomeEdit() {
  const { data, isLoading, error } = useData<HomeData[]>("homes");
  const home = data?.[0];
  const navigate = useNavigate();
  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!home) {
      return;
    }

    const formData = new FormData(event.currentTarget);

    const updatedHome = {
      title: formData.get("title"),
      subtitle: formData.get("subtitle"),
      careTitle: formData.get("careTitle"),
      careSubtitle: formData.get("careSubtitle"),
      teamTitle: formData.get("teamTitle"),
      teamSubtitle: formData.get("teamSubtitle"),
    };

    try {
      const response = await fetch(`/api/homes/${home?.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/merge-patch+json",
        },
        body: JSON.stringify(updatedHome),
      });

      if (response.ok) {
        navigate("/admin/content");
        toast.success("Le contenu de l'accueil a été modifié.");
      } else if (response.status === 401 || response.status === 403) {
        toast.error("Vous n'avez pas l'autorisation de modifier ce contenu.");
      } else {
        toast.error("Impossible de modifier le contenu de l'accueil.");
      }
    } catch {
      toast.error("Impossible de contacter le serveur.");
    }
  }

  if (isLoading) {
    return <p role="status">Chargement du contenu…</p>;
  }

  if (error) {
    return <p role="alert">{error}</p>;
  }

  if (!home) {
    return <p>Le contenu de l'accueil est indisponible.</p>;
  }

  return (
    <section>
      <h1>Éditer l'accueil</h1>
      <form className={styles.homeForm} onSubmit={handleSubmit}>
        <div>
          <h2>Introduction</h2>
          <FormField
            id="title"
            name="title"
            label="Titre principal"
            defaultValue={home.title}
            required
          ></FormField>
          <FormField
            id="subtitle"
            name="subtitle"
            label="Sous-titre principal"
            defaultValue={home.subtitle}
            required
          ></FormField>
        </div>
        <div>
          <h2>Section soins</h2>
          <FormField
            id="careTitle"
            name="careTitle"
            label="Titre des soins"
            defaultValue={home.careTitle}
            required
          ></FormField>
          <FormField
            id="careSubtitle"
            name="careSubtitle"
            label="Sous-titre des soins"
            defaultValue={home.careSubtitle}
            required
          ></FormField>
        </div>
        <div>
          <h2>Section équipe</h2>
          <FormField
            id="teamTitle"
            name="teamTitle"
            label="Titre de l'équipe"
            defaultValue={home.teamTitle}
            required
          ></FormField>
          <FormField
            id="teamSubtitle"
            name="teamSubtitle"
            label="Sous-titre de l'équipe"
            defaultValue={home.teamSubtitle}
            required
          ></FormField>
        </div>
        <div className={styles.patchBtn}>
          <Button type="submit" theme="admin">
            Modifier l'accueil
          </Button>
        </div>
      </form>
    </section>
  );
}
