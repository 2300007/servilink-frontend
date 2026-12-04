import styles from './StepProgress.module.css';

// Segmented progress bar + "الخطوة 2 من 5 · البيانات الشخصية" (R1–R5 / M08–M16).
export default function StepProgress({ current, total, label }) {
  return (
    <div className={styles.wrap}>
      <div
        className={styles.bars}
        role="progressbar"
        aria-valuemin={1}
        aria-valuemax={total}
        aria-valuenow={current}
        aria-label={`الخطوة ${current} من ${total}`}
      >
        {Array.from({ length: total }, (_, i) => (
          <span key={i} className={i < current ? styles.done : styles.todo} />
        ))}
      </div>
      <p className={styles.caption}>
        الخطوة <span className="num">{current}</span> من <span className="num">{total}</span>
        {label && ` · ${label}`}
      </p>
    </div>
  );
}
