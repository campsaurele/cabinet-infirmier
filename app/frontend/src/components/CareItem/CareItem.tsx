import styles from "./CareItem.module.scss";
import iconArrow from "../../assets/images/icons/iconArrow.svg";
import { Link } from "react-router";

interface CareItemProps {
  id: number;
  img: string;
  title: string;
  summary: string;
  href: string;
}

export default function CareItem({
  id,
  img,
  title,
  summary,
  href,
}: CareItemProps) {
  return (
    <Link to={href} key={id} className={styles.careItem}>
      <img src={img} alt="" />
      <div>
        <h2 className={styles.title}>{title}</h2>
        <p className={styles.summary}>{summary}</p>
      </div>
      <img src={iconArrow} alt="" />
    </Link>
  );
}
