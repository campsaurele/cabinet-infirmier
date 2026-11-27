import FaqQuestion from "../../../components/FaqQuestions/FaqQuestions";
import { FaqQuestions } from "../../../data/temporaryDataTest/tempData";
import styles from "./Faq.module.scss";
import ContactBanner from "../../../layouts/ContactBanner/ContactBanner";
import { useState } from "react";

export default function Faq() {
  const [openQuestionById, setOpenQuestionById] = useState<number | null>(null);
  function toggleQuestion(id: number) {
    setOpenQuestionById((previousId) => (previousId === id ? null : id));
  }
  return (
    <>
      <title>Questions fréquentes - Cabinet infirmier à La Réole</title>
      <meta
        name="description"
        content="Retrouvez les réponses aux questions fréquentes sur les soins infirmiers proposés par notre cabinet à La Réole et sur notre organisation."
      />
      <section>
        <h1 className={styles.title}>Questions fréquentes</h1>
        <p className={styles.subtitle}>
          Retrouvez les réponses aux questions les plus fréquentes concernant
          nos soins et notre organisation
        </p>
        <div className={styles.questionsList}>
          {FaqQuestions.map((question) => (
            <FaqQuestion
              key={question.id}
              id={question.id}
              question={question.question}
              answer={question.answer}
              isOpen={openQuestionById === question.id}
              onToggle={() => toggleQuestion(question.id)}
            />
          ))}
        </div>
        <ContactBanner></ContactBanner>
      </section>
    </>
  );
}
