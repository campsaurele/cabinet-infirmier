import styles from "./PracticalInfo.module.scss";

interface PracticalInfoItem {
  id: number;
  title: string;
  description: string;
  icon: string;
}

interface PracticalInfoProps {
  items: PracticalInfoItem[];
}

export default function PracticalInfo({ items }: PracticalInfoProps) {
  return (
    <section className={styles.practicalInfo}>
      <h3>Informations pratiques</h3>
      <ul className={styles.list}>
        {items.map((item) => (
          <li key={item.id} className={styles.item}>
            <img src={item.icon} alt="" />
            <div className={styles.content}>
              <h4>{item.title}</h4>
              <p>{item.description}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
