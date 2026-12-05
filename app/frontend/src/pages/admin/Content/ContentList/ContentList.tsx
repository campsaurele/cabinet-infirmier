import styles from "./ContentList.module.scss";
import { useData } from "../../../../hooks/useData";
import AdminList from "../../../../components/AdminList/AdminList";
import Button from "../../../../components/Button/Button";
import type { PublicResource } from "../../../../functions/getPublicData";

type ContentItem = {
  id: number;
  title?: string;
  name?: string;
  question?: string;
};

type ContentListProps = {
  title: string;
  resource: PublicResource;
  basePath: string;
  addLabel: string;
};

export default function ContentList({
  title,
  resource,
  basePath,
  addLabel,
}: ContentListProps) {
  const { data, isLoading, error } = useData<ContentItem[]>(resource);

  const list = (data ?? []).map((item) => ({
    id: item.id,
    title: item.title ?? item.name ?? item.question ?? "",
  }));

  function demanderConfirmation(id: number) {
    console.log("Identifiant sélectionné :", id);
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

      {!isLoading && !error && (
        <AdminList
          list={list}
          editBasePath={basePath}
          onDelete={demanderConfirmation}
        />
      )}
    </section>
  );
}
