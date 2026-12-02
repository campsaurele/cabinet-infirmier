import useFlash from "../../hooks/useFlash";
import styles from "./FlashMessages.module.scss";

export default function FlashMessages() {
  const flash = useFlash();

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
