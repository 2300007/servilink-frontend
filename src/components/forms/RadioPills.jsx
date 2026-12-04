import { forwardRef } from 'react';
import { cx } from '../../utils/classNames.js';
import FormField from './FormField.jsx';
import styles from './RadioPills.module.css';

// Small radio group shown as pills (e.g. «ذكر / أنثى» in R2 / M09).
const RadioPills = forwardRef(function RadioPills(
  { label, name, options, value, onChange, error, hint, required, className },
  ref,
) {
  return (
    <FormField as="fieldset" label={label} error={error} hint={hint} required={required} className={className}>
      {(fieldProps) => (
        <div className={styles.group} role="radiogroup" aria-describedby={fieldProps['aria-describedby']}>
          {options.map((opt, i) => (
            <label key={opt.value} className={cx(styles.pill, value === opt.value && styles.checked, error && styles.invalid)}>
              <input
                ref={i === 0 ? ref : undefined}
                type="radio"
                name={name}
                value={opt.value}
                checked={value === opt.value}
                onChange={() => onChange(opt.value)}
                className={styles.input}
              />
              <span className={styles.dot} aria-hidden="true" />
              {opt.label}
            </label>
          ))}
        </div>
      )}
    </FormField>
  );
});

export default RadioPills;
