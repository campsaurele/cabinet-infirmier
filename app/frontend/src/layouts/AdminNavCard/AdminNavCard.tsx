import styles from "./AdminNavCard.module.scss";
import Card from "../../components/Card/Card";
import CareItem from "../../components/CareItem/CareItem";

type NavCardVariant = "card" | "item";

interface AdminNavItem {
  name: string;
  href: string;
  description?: string;
  linkLabel?: string;
}

interface AdminNavCardProps {
  variant?: NavCardVariant;
  cardInfo: AdminNavItem[];
}

export default function AdminNavCard({
  variant = "card",
  cardInfo,
}: AdminNavCardProps) {
  return (
    <div className={styles.list}>
      {cardInfo.map((item) =>
        variant === "item" ? (
          <CareItem
            key={item.href}
            variant="admin"
            title={item.name}
            summary={item.description ?? ""}
            href={item.href}
          />
        ) : (
          <Card
            key={item.href}
            variant="admin"
            cardInfo={{
              title: item.name,
              description: item.description,
              href: item.href,
              linkLabel: item.linkLabel,
            }}
          />
        ),
      )}
    </div>
  );
}
