import LoginForm from "../../../layouts/LoginForm/LoginForm";
import styles from "./Login.module.scss";
import Button from "../../../components/Button/Button";
import FlashMessages from "../../../components/FlashMessages/FlashMessages";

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
          <form action="/api/admin/login/createAdmin" method="POST">
            <Button type="submit" theme="admin" variant="filled">
              Créer Admin
            </Button>
          </form>
        </div>
        <FlashMessages />
      </section>
    </>
  );
}
