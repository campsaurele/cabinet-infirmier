import { useData } from "../../../../hooks/useData";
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
      <form className={styles.homeForm} action="">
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
          <Button theme="admin">Modifier l'accueil</Button>
        </div>
      </form>
    </section>
  );
}
