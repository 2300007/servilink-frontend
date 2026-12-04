import { useId } from 'react';
import { cx } from '../../utils/classNames.js';
import styles from './SegmentedControl.module.css';

// Two-or-more option switch (e.g. «عميل / مقدم خدمة»). Native radios keep keyboard support.
export default function SegmentedControl({ label, name, options, value, onChange }) {
  const labelId = useId();

  return (
    <div className={styles.wrap}>
      {label && (
        <span id={labelId} className={styles.label}>
          {label}
        </span>
      )}
      <div className={styles.track} role="radiogroup" aria-labelledby={label ? labelId : undefined}>
        {options.map((opt) => (
          <label key={opt.value} className={cx(styles.option, value === opt.value && styles.active)}>
            <input
              type="radio"
              name={name}
              value={opt.value}
              checked={value === opt.value}
              onChange={() => onChange(opt.value)}
              className={styles.radio}
            />
            {opt.label}
          </label>
        ))}
      </div>
    </div>
  );
}
