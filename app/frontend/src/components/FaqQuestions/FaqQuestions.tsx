import styles from "./FaqQuestions.module.scss";
import arrow from "../../assets/images/icons/iconArrow.svg";

interface FaqProps {
  id: number;
  question: string;
  answer: string;
  isOpen: boolean;
  onToggle: () => void;
}

export default function FaqQuestion({
  id,
  question,
  answer,
  isOpen = false,
  onToggle,
}: FaqProps) {
  return (
    <button
      key={id}
      type="button"
      className={`${styles.fullBlock} ${isOpen ? styles.open : styles.close}`}
      onClick={onToggle}
      aria-expanded={isOpen}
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
