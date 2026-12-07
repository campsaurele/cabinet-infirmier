import styles from "./FormField.module.scss";

type FormFieldType =
  | "text"
  | "number"
  | "date"
  | "time"
  | "email"
  | "password"
  | "file"
  | "textarea"
  | "hidden"
  | "radio";

interface FormFieldProps {
  id: string;
  label: string;
  name: string;
  type?: FormFieldType;
  placeholder?: string;
  autoComplete?: string;
  required?: boolean;
  defaultValue?: string;
  min?: number;
  max?: number;
}

export default function FormField({
  id,
  label,
  name,
  type = "text",
  placeholder,
  autoComplete,
  required = false,
  defaultValue,
  min,
  max,
}: FormFieldProps) {
  return (
    <div className={styles.block}>
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        name={name}
        type={type}
        placeholder={placeholder}
        autoComplete={autoComplete}
        required={required}
        className={styles.input}
        defaultValue={defaultValue}
        min={min}
        max={max}
      />
    </div>
  );
}
