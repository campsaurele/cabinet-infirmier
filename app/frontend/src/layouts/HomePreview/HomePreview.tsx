import Button from "../../components/Button/Button";
import styles from "./HomePreview.module.scss";
import Card, { type CardInfo}  from "../../components/Card/Card";

type HomePreviewVariant = "care" | "team";


const cardsByVariant = {
  care: {
    button: "tous nos soins",
    href: "/care",
  },
  team: {
    button: "notre équipe",
    href: "/team",
  },
};

interface HomePreviewProps {
  variant?: HomePreviewVariant;
  title: string,
  subtitle: string,
  cards: CardInfo[],
}
export default function HomePreview({ variant = "care", title, subtitle, cards }: HomePreviewProps) {
  const buttons = cardsByVariant[variant].button;
  const href = cardsByVariant[variant].href;

  return (
    <section className={styles.preview}>
      <h2 className={styles.previewTitle}>{title}</h2>
      
        <p className={styles.previewDescription}>
          {subtitle}
        </p>
      
      <div className={styles.previewCards}>
        {cards.map((info) => (
          <Card key={info.id} cardInfo={info} variant={variant} />
        ))}
      </div>
      <div className={styles.previewAction}>
        <Button href={href}>Découvrir {buttons}</Button>
      </div>
    </section>
  );
}
