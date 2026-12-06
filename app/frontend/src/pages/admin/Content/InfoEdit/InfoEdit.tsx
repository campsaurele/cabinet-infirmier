import { useData } from "../../../../hooks/useData";
import type { SubmitEvent } from "react";
import { toast } from "react-toastify";
import { useNavigate } from "react-router";
import styles from "../HomeEdit/HomeEdit.module.scss";
import FormField from "../../../../components/FormField/FormField";
import Button from "../../../../components/Button/Button";

type InfoData = {
  id: number;
  title: string;
  description: string;
};

export default function InfoEdit() {
  const { data, isLoading, error } = useData<InfoData[]>("contact_infos");
  const infos = data;
  const navigate = useNavigate();

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!infos) {
      return;
    }

    const formData = new FormData(event.currentTarget);
    try {
      for (const info of infos) {
        const updatedInfo = {
          description: formData.get(`description-${info.id}`),
        };

        const response = await fetch(`/api/contact_infos/${info.id}`, {
          method: "PATCH",
          headers: {
            "Content-Type": "application/merge-patch+json",
          },
          body: JSON.stringify(updatedInfo),
        });

        if (!response.ok) {
          if (response.status === 401 || response.status === 403) {
            toast.error(
              "Vous n'avez pas l'autorisation de modifier ce contenu.",
            );
          } else {
            toast.error("Impossible de modifier les informations de contact.");
          }

          return;
        }
      }
      toast.success("Les informations de contact ont été modifiées.");
      navigate("/admin/content");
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

  if (!infos || infos.length === 0) {
    return <p>Les informations de contact sont indisponibles.</p>;
  }

  return (
    <section>
      <h1>Éditer les informations de contact</h1>
      <form className={styles.homeForm} onSubmit={handleSubmit}>
        {infos?.map((info) => (
          <div key={info.id}>
            <h2>{info.title}</h2>
            <FormField
              id={`description-${info.id}`}
              name={`description-${info.id}`}
              label="Description"
              defaultValue={info.description}
              required
            ></FormField>
          </div>
        ))}

        <div className={styles.patchBtn}>
          <Button type="submit" theme="admin">
            Modifier les informations de contact
          </Button>
        </div>
      </form>
    </section>
  );
}
