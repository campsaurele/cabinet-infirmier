import FormField from "../../components/FormField/FormField";
import Button from "../../components/Button/Button";
import styles from "./LoginForm.module.scss";

export default function LoginForm() {
  return (
    <form className={styles.formLogin} action="">
      <FormField
        id="login"
        name="login"
        label="Adresse e-mail"
        type="email"
        required
      ></FormField>
      <FormField
        id="password"
        name="password"
        label="Mot de passe"
        type="password"
        required
      ></FormField>
      <Button type="submit" theme="admin" variant="filled">
        Se connecter
      </Button>
    </form>
  );
}
