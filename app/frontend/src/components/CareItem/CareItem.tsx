import styles from "./CareItem.module.scss";
import iconArrow from "../../assets/images/icons/iconArrow.svg";
import iconArrowAdmin from "../../assets/images/icons/iconeArrowAdmin.svg";
import { Link } from "react-router";

type ItemVariant = "admin" | "public";

interface CareItemProps {
  img?: string;
  title: string;
  summary: string;
  href: string;
  variant?: ItemVariant;
}

export default function CareItem({
  img,
  title,
  summary,
  href,
  variant = "public",
}: CareItemProps) {
  return (
    <Link to={href} className={`${styles.careItem} ${styles[variant]}`}>
      {img && <img src={img} alt="" />}
      <div>
        <h2 className={styles.title}>{title}</h2>
        <p className={styles.summary}>{summary}</p>
      </div>
      <img src={variant === "admin" ? iconArrowAdmin : iconArrow} alt="" />
    </Link>
  );
}
