import type { ReactNode } from "react";
import styles from "./Button.module.scss";
import { Link } from "react-router";

type ButtonVariant = "outline" | "filled" | "transparent";
type ButtonTheme = "public" | "admin" | "danger";
type ButtonType = "button" | "submit";

interface ButtonProps {
  children?: ReactNode;
  variant?: ButtonVariant;
  theme?: ButtonTheme;
  icon?: string;
  href?: string;
  to?: string;
  type?: ButtonType;
  onClick?: () => void;
  ariaLabel?: string;
  disabled?: boolean;
}

export default function Button({
  children,
  variant = "filled",
  theme = "public",
  icon = "",
  href,
  to,
  type = "button",
  onClick,
  ariaLabel,
  disabled = false,
}: ButtonProps) {
  const className = `
    ${styles.button}
    ${styles[variant]}
    ${styles[theme]}
    ${icon && !children ? styles.iconOnly : ""}
  `;

  if (to !== undefined) {
    return (
      <Link to={to} className={className} aria-label={ariaLabel}>
        {icon && (
          <span className={styles.iconBackground}>
            <img src={icon} alt="" />
          </span>
        )}
        {children}
      </Link>
    );
  }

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
      type={type}
      disabled={disabled}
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
