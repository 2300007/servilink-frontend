import { useState } from 'react';
import { Star } from 'lucide-react';
import { cx } from '../../utils/classNames.js';
import styles from './ui.module.css';

export default function Stars({ value = 0, size = 16 }) {
  return (
    <span className={styles.stars} role="img" aria-label={`${value} من 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star key={n} size={size} fill={n <= Math.round(value) ? 'currentColor' : 'none'} className={n <= Math.round(value) ? undefined : styles.starOff} aria-hidden="true" />
      ))}
    </span>
  );
}

const LABELS = ['', 'سيئ', 'مقبول', 'جيد', 'جيد جدًا', 'ممتاز'];

// 15 Rating Form: 5 large stars, radio semantics so keyboard works.
export function StarInput({ value, onChange, name = 'stars', invalid }) {
  const [hover, setHover] = useState(0);
  const shown = hover || value;
  return (
    <div>
      <div className={styles.starInput} role="radiogroup" aria-label="التقييم" aria-invalid={invalid || undefined} onMouseLeave={() => setHover(0)}>
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={value === n}
            aria-label={`${n} — ${LABELS[n]}`}
            name={name}
            className={cx(styles.starBtn, n <= shown && styles.starOn)}
            onMouseEnter={() => setHover(n)}
            onClick={() => onChange(n)}
          >
            <Star size={26} fill={n <= shown ? 'currentColor' : 'none'} aria-hidden="true" />
          </button>
        ))}
      </div>
      <p aria-live="polite" style={{ minHeight: 22, marginTop: 4, color: 'var(--color-muted)' }}>
        {LABELS[shown]}
      </p>
    </div>
  );
}
