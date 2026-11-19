import styles from "./Nav.module.scss";
import { navItems } from "../../data/temporaryDataTest/tempData";

type NavVariant = "mobile" | "header" | "footer" | "footerCompact";

interface NavItems {
  name: string;
  href: string;
}
interface NavProps {
  variant?: NavVariant;
  items?: NavItems[];
}

export default function Nav({
  variant = "header",
  items = navItems,
}: NavProps) {
  return (
    <nav
      className={`${styles.nav} ${styles[variant]}`}
      aria-label={
        variant === "footer" || variant === "footerCompact"
          ? "Navigation de pied de page"
          : "Navigation principale"
      }
    >
      <ul>
        {items.map((item) => (
          <li key={item.href}>
            <a href={item.href}>{item.name}</a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
