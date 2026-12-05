import LoginForm from "../../../layouts/LoginForm/LoginForm";
import styles from "./Login.module.scss";

export default function Login() {
  return (
    <>
      <title>Connexion à l'espace professionnel - Cabinet infirmier</title>
      <meta
        name="description"
        content="Accédez à l'espace professionnel du cabinet infirmier à La Réole. Connexion réservée aux utilisateurs autorisés."
      />
      <section className={styles.loginSection}>
        <div className={styles.login}>
          <h1 className={styles.title}>Connexion à l'administration</h1>
          <small className={styles.subtitle}>
            Accès réservé aux membres du cabinet.
          </small>
          <LoginForm></LoginForm>
        </div>
      </section>
    </>
  );
}
