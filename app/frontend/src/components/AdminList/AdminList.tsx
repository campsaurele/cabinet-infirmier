import styles from "./AdminList.module.scss";
import Button from "../Button/Button";

type AdminListItem = {
  id: number;
  title: string;
};

type AdminListProps = {
  list: AdminListItem[];
  editBasePath: string;
  onDelete: (id: number) => void;
};

export default function AdminList({
  list,
  editBasePath,
  onDelete,
}: AdminListProps) {
  return (
    <ul className={styles.adminList} role="list">
      {list.map((item) => (
        <li key={item.id}>
          <p>{item.title}</p>
          <div className={styles.buttonBlock}>
            <Button
              theme="admin"
              to={`${editBasePath}/${item.id}/edit`}
              ariaLabel={`Modifier ${item.title}`}
            >
              Modifier
            </Button>
            <Button
              theme="danger"
              ariaLabel={`Supprimer ${item.title}`}
              onClick={() => onDelete(item.id)}
            >
              Supprimer
            </Button>
          </div>
        </li>
      ))}
    </ul>
  );
}
