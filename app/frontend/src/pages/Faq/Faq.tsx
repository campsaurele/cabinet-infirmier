import FaqQuestion from "../../components/FaqQuestions/FaqQuestions";
import { FaqQuestions } from "../../data/temporaryDataTest/tempData";
import styles from "./Faq.module.scss";
import ContactBanner from "../../layouts/ContactBanner/ContactBanner";
export default function Faq() {
  return (
    <section>
      <h1 className={styles.title}>Questions fréquentes</h1>
      <p className={styles.subtitle}>
        Retrouvez les réponses aux questions les plus fréquentes concernant nos
        soins et notre organisation
      </p>
      <div className={styles.questionsList}>
        {FaqQuestions.map((question) => (
          <FaqQuestion
            id={question.id}
            question={question.question}
            answer={question.answer}
          />
        ))}
      </div>
      <ContactBanner></ContactBanner>
    </section>
  );
}
