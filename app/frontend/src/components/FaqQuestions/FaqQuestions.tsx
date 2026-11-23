import styles from "./FaqQuestions.module.scss";
import arrow from "../../assets/images/icons/iconArrow.svg";
import { useState } from "react";

interface FaqProps {
  id: number;
  question: string;
  answer: string;
}

export default function FaqQuestion({ id, question, answer }: FaqProps) {
  const [isQuestionOpen, setIsQuestionOpen] = useState(false);
  return (
    <button
      key={id}
      type="button"
      className={`${styles.fullBlock} ${isQuestionOpen ? styles.open : styles.close}`}
      onClick={() => setIsQuestionOpen((previous) => !previous)}
      aria-expanded={isQuestionOpen}
    >
      <div className={styles.questionBlock}>
        <h2 className={styles.question}>{question}</h2>
        <img className={styles.arrow} src={arrow} alt="" />
      </div>
      <div className={styles.answerBlock}>
        <p className={styles.answer}>{answer}</p>
      </div>
    </button>
  );
}
