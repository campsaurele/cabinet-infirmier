import LoginForm from "../../../layouts/LoginForm/LoginForm";
import styles from "./Login.module.scss";
import Button from "../../../components/Button/Button";

import type { SubmitEvent } from "react";
import { toast } from "react-toastify";
import { useNavigate } from "react-router";

export default function Login() {
  const navigate = useNavigate();

  async function handleCreateAdmin(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    const toastId = toast.loading("Création du compte en cours…");

    try {
      const response = await fetch("/api/admin/login/createAdmin", {
        method: "POST",
      });

      const message = await response.text();

      toast.update(toastId, {
        render: message || "Une réponse inattendue a été reçue.",
        type: response.ok ? "success" : "error",
        isLoading: false,
        autoClose: 4000,
        closeButton: true,
      });
      if (response.ok) {
        navigate("/admin");
      }
    } catch {
      toast.update(toastId, {
        render: "Impossible de contacter le serveur.",
        type: "error",
        isLoading: false,
        autoClose: 4000,
        closeButton: true,
      });
    }
  }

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
          <form onSubmit={handleCreateAdmin} method="POST">
            <Button type="submit" theme="admin" variant="filled">
              Créer Admin
            </Button>
          </form>
        </div>
      </section>
    </>
  );
}
