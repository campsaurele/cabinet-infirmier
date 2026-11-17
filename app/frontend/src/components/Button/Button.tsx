import type { ReactNode } from "react";
import styles from "./Button.module.scss";

type ButtonVariant = "outline" | "filled";
type ButtonTheme = "public" | "admin";

interface ButtonProps {
  children?: ReactNode;
  variant?: ButtonVariant;
  theme?: ButtonTheme;
  icon?: string;
  href?: string;
  onClick?: () => void;
  ariaLabel?: string;
}

export default function Button({
  children,
  variant = "filled",
  theme = "public",
  icon = "",
  href,
  onClick,
  ariaLabel,
}: ButtonProps) {
  const className = `
    ${styles.button}
    ${styles[variant]}
    ${styles[theme]}
    ${icon && !children ? styles.iconOnly : ""}
  `;

  if (href !== undefined) {
    return (
      <a href={href} className={className} aria-label={ariaLabel}>
        {icon && (
          <span className={styles.iconBackground}>
            <img src={icon} alt="" />
          </span>
        )}
        {children}
      </a>
    );
  }

  return (
    <button
      type="button"
      className={className}
      aria-label={ariaLabel}
      onClick={onClick}
    >
      {icon && (
        <span className={styles.iconBackground}>
          <img src={icon} alt="" />
        </span>
      )}
      {children}
    </button>
  );
}
