import { cx } from '../../utils/classNames.js';
import { formatNumber } from '../../utils/format.js';
import styles from './ui.module.css';

// Filter pills used as tabs (16 My Requests, 23 Incoming, A2/A4/A5 …). items: [{ value, label, count? }]
export default function Tabs({ items, value, onChange, label }) {
  return (
    <div className={styles.tabs} role="tablist" aria-label={label}>
      {items.map((t) => (
        <button
          key={t.value}
          type="button"
          role="tab"
          aria-selected={value === t.value}
          className={cx(styles.tab, value === t.value && styles.tabActive)}
          onClick={() => onChange(t.value)}
        >
          {t.label}
          {t.count != null && <span className={`${styles.tabCount} num`}>{formatNumber(t.count)}</span>}
        </button>
      ))}
    </div>
  );
}
