import styles from "./Card.module.scss";

type CardVariant = "team" | "care";

export interface CardInfo {
  id: number;
  img: string;
  title: string;
  subtitle?: string;
  description?: string;
}

interface CardProps {
  variant?: CardVariant;
  cardInfo: CardInfo;
  showDescription?: boolean;
}

export default function Card({
  variant = "care",
  cardInfo,
  showDescription = false,
}: CardProps) {
  return (
    <div key={cardInfo.id} className={`${styles.card} ${styles[variant]}`}>
      <img src={cardInfo.img} alt="" />
      <div className={styles.title}>
        <h3>{cardInfo.title}</h3>
        {cardInfo.subtitle && (
          <p className={styles.subtitle}>{cardInfo.subtitle}</p>
        )}
      </div>
      {showDescription && cardInfo.description && (
        <p className={styles.description}>{cardInfo.description}</p>
      )}
    </div>
  );
}
