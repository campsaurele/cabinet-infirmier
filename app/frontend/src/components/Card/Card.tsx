import styles from "./Card.module.scss";
import { Link } from "react-router";

type CardVariant = "team" | "care" | "admin";


export interface CardInfo {
  id?: number;
  img?: string;
  imgAlt?: string;
  title: string;
  href?: string;
  subtitle?: string;
  linkLabel?: string;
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
  if (variant === "admin" && cardInfo.href) {
    return (
      <Link to={cardInfo.href} className={`${styles.card} ${styles.admin}`}>
        <h2>{cardInfo.title}</h2>
        <p>{cardInfo.description}</p>
        <span>{cardInfo.linkLabel} →</span>
      </Link>
    );
  }

  return (
    <div className={styles.card}>
      {cardInfo.img && <img src={ cardInfo.img } alt={cardInfo.imgAlt} />}
      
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
