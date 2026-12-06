import type { SubmitEvent } from "react";
import { useNavigate, useParams } from "react-router";
import { toast } from "react-toastify";
import { useData } from "../../../../hooks/useData";
import FormField from "../../../../components/FormField/FormField";
import Button from "../../../../components/Button/Button";
import { slugify } from "../../../../functions/slugify";
import styles from "../Content.module.scss";

type ContentEditVariant = "care" | "team" | "faq";

type ContentChange = {
  resource: "care_publics" | "teams" | "faqs";
  successToast: string;
  url: string;
};

const contentConfig: Record<ContentEditVariant, ContentChange> = {
  care: {
    resource: "care_publics",
    successToast: "Le soin a été modifié.",
    url: "/admin/content/care",
  },
  team: {
    resource: "teams",
    successToast: "Le membre a été modifié.",
    url: "/admin/content/team",
  },
  faq: {
    resource: "faqs",
    successToast: "La question a été modifiée.",
    url: "/admin/content/faq",
  },
};

type CareData = {
  id: number;
  title: string;
  subtitle: string;
  summary: string;
  description: string;
  practicalInformation: string;
};

type TeamData = {
  id: number;
  name: string;
  jobTitle: string;
  description: string;
  image: string;
  imageAlt: string;
};

type FaqData = {
  id: number;
  question: string;
  answer: string;
};

type ContentData = CareData | TeamData | FaqData;

interface ContentEditProps {
  variant: ContentEditVariant;
}

export default function ContentEdit({ variant }: ContentEditProps) {
  const { resource, successToast, url } = contentConfig[variant];
  const { id: routeId } = useParams<{ id: string }>();
  const id = Number(routeId);
  const { data, isLoading, error } = useData<ContentData>(resource, id);
  const actualData = data;
  const navigate = useNavigate();

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!actualData) {
      return;
    }
    const formData = new FormData(event.currentTarget);

    try {
      let updatedData;

      if (variant === "care") {
        const title = formData.get("title");

        if (typeof title !== "string" || title.trim() === "") {
          toast.error("Veuillez renseigner le titre du soin.");
          return;
        }

        updatedData = {
          title: title,
          slug: slugify(title),
          subtitle: formData.get("subtitle"),
          summary: formData.get("summary"),
          practicalInformation: formData.get("practicalInfo"),
          description: formData.get("description"),
        };
      } else if (variant === "team") {
        updatedData = {
          name: formData.get("name"),
          jobTitle: formData.get("jobTitle"),
          description: formData.get("description"),
          image: formData.get("image"),
          imageAlt: "Photo de profil de " + formData.get("name"),
        };
      } else {
        updatedData = {
          question: formData.get("question"),
          answer: formData.get("answer"),
        };

        const response = await fetch(`/api/${resource}/${id}`, {
          method: "PATCH",
          headers: {
            "Content-Type": "application/merge-patch+json",
          },
          body: JSON.stringify(updatedData),
        });

        if (!response.ok) {
          if (response.status === 401 || response.status === 403) {
            toast.error(
              "Vous n'avez pas l'autorisation de modifier ce contenu.",
            );
          } else {
            toast.error("Impossible de modifier le soin.");
          }

          return;
        }
      }

      toast.success(successToast);
      navigate(`/admin/content/${url}`);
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

  if (!actualData) {
    return <p>Le soin est indisponible.</p>;
  }

  return (
    <section>
      {variant === "care" && "subtitle" in actualData && (
        <>
          <h1>{`Modifier le soin n°${actualData.id} ${actualData.title}`}</h1>
          <form className={styles.form} onSubmit={handleSubmit}>
            <FormField
              id="care-title"
              name="title"
              label="Titre du soin"
              defaultValue={actualData.title}
              required
            />
            <FormField
              id="care-subtitle"
              name="subtitle"
              label="Sous-titre"
              defaultValue={actualData.subtitle}
              required
            />
            <FormField
              id="care-summary"
              name="summary"
              label="Résumé"
              defaultValue={actualData.summary}
              required
            />
            <FormField
              id="care-practical-info"
              name="practicalInfo"
              label="Informations pratiques"
              defaultValue={actualData.practicalInformation}
              required
            />
            <FormField
              id="care-description"
              name="description"
              label="Description"
              defaultValue={actualData.description}
              required
            />
            <div className={styles.formBtn}>
              <Button type="submit" theme="admin">
                Modifier le soin
              </Button>
            </div>
          </form>
        </>
      )}
      {variant === "team" && "jobTitle" in actualData && (
        <>
          <h1>{`Modifier le membre n°${actualData.id} ${actualData.name}`}</h1>
          <form className={styles.form} onSubmit={handleSubmit}>
            <FormField
              id="team-name"
              name="name"
              label="Prénom Nom"
              defaultValue={actualData.name}
              required
            />
            <FormField
              id="team-job-title"
              name="jobTitle"
              label="Titre professionnel"
              defaultValue={actualData.jobTitle}
              required
            />
            <FormField
              id="team-description"
              name="description"
              label="Description"
              defaultValue={actualData.description}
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
                    defaultChecked={actualData.image === "nurseProfil1.svg"}
                    required
                  />
                  <img src="/images/photos/nurseProfil1.svg" alt="" />
                  <span>Photo 1</span>
                </label>
                <label className={styles.photoOption}>
                  <input
                    type="radio"
                    name="image"
                    value="nurseProfil2.svg"
                    defaultChecked={actualData.image === "nurseProfil2.svg"}
                    required
                  />
                  <img src="/images/photos/nurseProfil2.svg" alt="" />
                  <span>Photo 2</span>
                </label>
              </div>
            </fieldset>
            <div className={styles.formBtn}>
              <Button type="submit" theme="admin">
                Modifier le membre
              </Button>
            </div>
          </form>
        </>
      )}
      {variant === "faq" && "question" in actualData && (
        <>
          <h1>{`Modifier la question n°${actualData.id}`}</h1>
          <form className={styles.form} onSubmit={handleSubmit}>
            <FormField
              id="faq-question"
              name="question"
              label="Question"
              defaultValue={actualData.question}
              required
            />
            <FormField
              id="faq-answer"
              name="answer"
              label="Réponse"
              defaultValue={actualData.answer}
              required
            />
            <div className={styles.formBtn}>
              <Button type="submit" theme="admin">
                Modifier la question
              </Button>
            </div>
          </form>
        </>
      )}
    </section>
  );
}
