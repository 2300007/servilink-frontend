import { formatNumber } from '../../utils/format.js';
import styles from './ui.module.css';

// KPI tile (06 / 08 / A1): label + icon on top, big number, optional window hint.
export default function StatCard({ label, value, icon: Icon, hint, format = formatNumber }) {
  return (
    <div className={styles.stat}>
      <div className={styles.statTop}>
        <span>{label}</span>
        {Icon && (
          <span className={styles.statIcon} aria-hidden="true">
            <Icon size={20} />
          </span>
        )}
      </div>
      <span className={`${styles.statValue} num`}>{value == null ? '—' : format(value)}</span>
      {hint && <span className={styles.statHint}>{hint}</span>}
    </div>
  );
}
