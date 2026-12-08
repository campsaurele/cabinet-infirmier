import type { ReactNode } from "react";
import styles from "./AdminList.module.scss";

type AdminListColumn<Item> = {
  label: string;
  render: (item: Item) => ReactNode;
};

type AdminListProps<Item> = {
  list: Item[];
  columns: [AdminListColumn<Item>, ...AdminListColumn<Item>[]];
  renderActions: (item: Item) => ReactNode;
};

export default function AdminList<Item extends { id: number }>({
  list,
  columns,
  renderActions,
}: AdminListProps<Item>) {
  const [title, ...details] = columns;

  return (
    <>
      {list.length > 0 && (
        <ul className={`${styles.cardList} ${styles.mobileList}`} role="list">
          {list.map((item) => (
            <li className={styles.card} key={item.id}>
              <h2>{title.render(item)}</h2>
              {details.length > 0 && (
                <dl>
                  {details.map((column) => (
                    <div key={column.label}>
                      <dt>{column.label}</dt>
                      <dd>{column.render(item)}</dd>
                    </div>
                  ))}
                </dl>
              )}
              <div className={styles.buttonBlock}>{renderActions(item)}</div>
            </li>
          ))}
        </ul>
      )}
      <table className={`${styles.adminTable} ${styles.desktopTable}`}>
        <thead>
          <tr>
            {columns.map(({ label }) => <th key={label} scope="col">{label}</th>)}
            <th scope="col">Actions</th>
          </tr>
        </thead>
        <tbody>
          {list.map((item) => (
            <tr key={item.id}>
              {columns.map(({ label, render }) => <td key={label}>{render(item)}</td>)}
              <td><div className={styles.buttonBlock}>{renderActions(item)}</div></td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
