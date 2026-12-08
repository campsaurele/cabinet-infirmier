import styles from "./VisitSchedule.module.scss";

export type VisitScheduleItem = {
  id: number;
  position: number;
  patientName: string;
  address: string;
  arrivalTime: string | null;
  dayOffset: number;
  fixed: boolean;
  careDurationMinutes: number | null;
  travelDurationSeconds: number | null;
};

export default function VisitSchedule({ items }: { items: VisitScheduleItem[] }) {
  return (
    <ol className={styles.list} aria-label="Passages et heures d’arrivée estimées">
      {items.map((item, index) => (
        <li key={item.id} className={styles.item}>
          <span className={styles.number} aria-label={`Passage numéro ${item.position}`}>{item.position}</span>
          <div className={styles.details}>
            <p className={styles.name}>{item.patientName}{item.fixed && <span> · fixe</span>}</p>
            <p>{item.address}</p>
            <dl className={styles.durations}>
              <div>
                <dt>Durée des soins</dt>
                <dd>{item.careDurationMinutes === null ? "Non renseignée" : `${item.careDurationMinutes} min`}</dd>
              </div>
              <div>
                <dt>Trajet depuis le passage précédent</dt>
                <dd>{index === 0 ? "Premier passage" : item.travelDurationSeconds === null
                  ? "Indisponible"
                  : `${Math.round(item.travelDurationSeconds / 60)} min`}</dd>
              </div>
            </dl>
          </div>
          <div className={styles.arrival}>
            <span>Arrivée estimée</span>
            {item.arrivalTime ? (
              <time dateTime={item.arrivalTime}>
                {item.arrivalTime}{item.dayOffset > 0 && ` (+${item.dayOffset} j)`}
              </time>
            ) : <span>Indisponible</span>}
          </div>
        </li>
      ))}
    </ol>
  );
}
