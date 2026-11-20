import Button from "../../components/Button/Button";
import styles from "./HomePreview.module.scss";
import Card from "../../components/Card/Card";
import { careCards, teamCards } from "../../data/temporaryDataTest/tempData";

type HomePreviewVariant = "care" | "team";

const cardsByVariant = {
  care: {
    info: careCards,
    button: "tous nos soins",
    title: "Nos principaux soins",
  },
  team: { info: teamCards, button: "notre équipe", title: "Notre équipe" },
};

interface HomePreviewProps {
  variant?: HomePreviewVariant;
}
export default function HomePreview({ variant = "care" }: HomePreviewProps) {
  const infos = cardsByVariant[variant].info;
  const buttons = cardsByVariant[variant].button;
  const title = cardsByVariant[variant].title;

  return (
    <section className={styles.preview}>
      <h2 className={styles.previewTitle}>{title}</h2>
      {variant === "team" && (
        <p className={styles.previewDescription}>
          Une équipe de professionnelles à votre écoute.
        </p>
      )}
      <div className={styles.previewCards}>
        {infos.map((info) => (
          <Card key={info.id} cardInfo={info} variant={variant} />
        ))}
      </div>
      <div className={styles.previewAction}>
        <Button href="/care">Découvrir {buttons}</Button>
      </div>
    </section>
  );
}
