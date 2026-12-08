import styles from "./ContentList.module.scss";
import { useData } from "../../../../hooks/useData";
import { useState } from "react";
import { toast } from "react-toastify";
import AdminList from "../../../../components/AdminList/AdminList";
import Button from "../../../../components/Button/Button";

const columnLabels = {
  care_publics: "Soin",
  teams: "Nom",
  faqs: "Question",
};

type ContentItem = {
  id: number;
  title?: string;
  name?: string;
  question?: string;
};

type ContentListProps = {
  title: string;
  resource: keyof typeof columnLabels;
  basePath: string;
  addLabel: string;
};

export default function ContentList({
  title,
  resource,
  basePath,
  addLabel,
}: ContentListProps) {
  const [deletedIds, setDeletedIds] = useState<number[]>([]);
  const { data, isLoading, error } = useData<ContentItem[]>(resource);
  const list = (data ?? [])
    .filter((item) => !deletedIds.includes(item.id))
    .map((item) => ({
      id: item.id,
      title: item.title ?? item.name ?? item.question ?? "",
    }));

  async function confirmDelete(id: number) {
    const confirmed = window.confirm(
      "Voulez-vous vraiment supprimer cet élément ?",
    );

    if (!confirmed) {
      return;
    }

    try {
      const response = await fetch(`/api/${resource}/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        if (response.status === 401 || response.status === 403) {
          toast.error(
            "Vous n'avez pas l'autorisation de supprimer ce contenu.",
          );
        } else {
          toast.error("Impossible de supprimer cet élément.");
        }

        return;
      }

      setDeletedIds((previousIds) => [...previousIds, id]);
      toast.success("L'élément a été supprimé.");
    } catch {
      toast.error("Impossible de contacter le serveur.");
    }
  }

  return (
    <section>
      <h1>{title}</h1>
      <div className={styles.addBtn}>
        <Button theme="admin" to={`${basePath}/new`}>
          {addLabel}
        </Button>
      </div>

      {isLoading && <p role="status">Chargement…</p>}
      {error && <p role="alert">{error}</p>}

      {!error && (
        <AdminList
          list={list}
          columns={[{ label: columnLabels[resource], render: (item) => item.title }]}
          renderActions={(item) => (
            <>
              <Button theme="admin" to={`${basePath}/edit/${item.id}`} ariaLabel={`Modifier ${item.title}`}>
                Modifier
              </Button>
              <Button theme="danger" ariaLabel={`Supprimer ${item.title}`} onClick={() => void confirmDelete(item.id)}>
                Supprimer
              </Button>
            </>
          )}
        />
      )}
    </section>
  );
}
