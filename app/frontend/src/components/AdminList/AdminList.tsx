import styles from "./AdminList.module.scss";
import Button from "../Button/Button";

type AdminListItem = {
  id: number;
  title: string;
};

type AdminListProps = {
  list: AdminListItem[];
  columnLabel: string;
  editBasePath: string;
  onDelete?: (id: number) => void;
};

export default function AdminList({
  list,
  columnLabel,
  editBasePath,
  onDelete,
}: AdminListProps) {
  return (
    <table className={styles.adminTable}>
      <thead>
        <tr>
          <th scope="col">{columnLabel}</th>
          <th scope="col">Actions</th>
        </tr>
      </thead>
      <tbody>
        {list.map((item) => (
          <tr key={item.id}>
            <td>{item.title}</td>
            <td>
              <div className={styles.buttonBlock}>
                <Button
                  theme="admin"
                  to={`${editBasePath}/edit/${item.id}`}
                  ariaLabel={`Modifier ${item.title}`}
                >
                  Modifier
                </Button>
                {onDelete && (
                  <Button
                    theme="danger"
                    ariaLabel={`Supprimer ${item.title}`}
                    onClick={() => onDelete(item.id)}
                  >
                    Supprimer
                  </Button>
                )}
              </div>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
