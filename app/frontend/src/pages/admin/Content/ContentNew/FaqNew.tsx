import FormField from "../../../../components/FormField/FormField";
import type { SubmitEvent } from "react";
import { useNavigate } from "react-router";
import { toast } from "react-toastify";
import Button from "../../../../components/Button/Button";
import styles from "../Content.module.scss";

export default function FaqNew() {
  const navigate = useNavigate();
  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);
    const newCare = {
      question: formData.get("question"),
      answer: formData.get("answer"),
      displayOrder: 6,
      isVisible: true,
    };

    try {
      const response = await fetch("/api/faqs", {
        method: "POST",
        headers: { "Content-Type": "application/ld+json" },
        body: JSON.stringify(newCare),
      });

      if (!response.ok) {
        if (response.status === 401 || response.status === 403) {
          toast.error("Vous n'avez pas l'autorisation d'ajouter la question");
        } else {
          toast.error("Impossible d'ajouter la question.");
        }

        return;
      }
      navigate("/admin/content/faq");
      toast.success("Question ajouter à la faq");
    } catch {
      toast.error("Impossible de contacter le serveur.");
    }
  }
  return (
    <section>
      <h1>Ajouter une question</h1>
      <form className={styles.newForm} onSubmit={handleSubmit}>
        <FormField
          id="faq-question"
          name="question"
          label="Question"
          required
        />

        <FormField id="faq-answer" name="answer" label="Réponse" required />

        <div className={styles.btnAdd}>
          <Button type="submit" theme="admin">
            Ajouter question
          </Button>
        </div>
      </form>
    </section>
  );
}
