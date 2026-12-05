import FormField from "../../components/FormField/FormField";
import Button from "../../components/Button/Button";
import styles from "./LoginForm.module.scss";
import type { SubmitEvent } from "react";
import { useNavigate } from "react-router";
import { useContext } from "react";
import { AuthContext } from "../../contexts/AuthContext";
import { toast } from "react-toastify";

export default function LoginForm() {
  const navigate = useNavigate();
  const auth = useContext(AuthContext);

  if (auth === undefined) {
    throw new Error("LoginForm doit être placé dans AuthProvider.");
  }

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);

    try {
      const response = await fetch("/api/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username: formData.get("username"),
          password: formData.get("password"),
        }),
      });

      if (response.ok) {
        const currentUser = await auth?.refreshUser();

        if (currentUser === null) {
          toast.error("Impossible de récupérer votre session.");
          return;
        }

        toast.success("Connexion réussie.");
        navigate("/admin");
      } else if (response.status === 401) {
        toast.error("Identifiant ou mot de passe incorrect.");
      } else {
        toast.error("Impossible de vous connecter.");
      }
    } catch {
      toast.error("Impossible de contacter le serveur.");
    }
  }

  return (
    <form className={styles.formLogin} onSubmit={handleSubmit}>
      <FormField
        id="username"
        name="username"
        label="Identifiant"
        type="text"
        autoComplete="username"
        required
      ></FormField>
      <FormField
        id="password"
        name="password"
        label="Mot de passe"
        type="password"
        autoComplete="current-password"
        required
      ></FormField>
      <Button type="submit" theme="admin" variant="filled">
        Se connecter
      </Button>
    </form>
  );
}
