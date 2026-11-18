import styles from "./Nav.module.scss";

type NavVariant = "mobile" | "header" | "footer";

interface NavProps {
  variant?: NavVariant;
}

const navItems = [
  { name: "Accueil", href: "/home" },
  { name: "Nos soins", href: "/care" },
  { name: "Notre équipe", href: "/team" },
  { name: "FAQ", href: "/faq" },
  { name: "Contact", href: "/contact" },
];

export default function Nav({ variant = "header" }: NavProps) {
  return (
    <nav
      className={`${styles.nav} ${styles[variant]}`}
      aria-label={
        variant === "footer"
          ? "Navigation de pied de page"
          : "Navigation principale"
      }
    >
      <ul>
        {navItems.map((item) => (
          <li key={item.href}>
            <a href={item.href}>{item.name}</a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
