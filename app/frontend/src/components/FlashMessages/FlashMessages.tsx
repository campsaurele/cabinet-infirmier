import styles from "./FlashMessages.module.scss";
import { type TypeFlash } from "../../data/type";

interface FlashMessageProps  {
  flash: TypeFlash | null

}

export default function FlashMessages({flash}: FlashMessageProps) {

  return (
    <div role="status">
      {flash && (
        <p className={styles[flash.type]}>
          {flash.message}
        </p>
      )}
    </div>
  );
}
