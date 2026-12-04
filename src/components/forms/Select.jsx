import { forwardRef } from 'react';
import { ChevronDown } from 'lucide-react';
import { cx } from '../../utils/classNames.js';
import FormField from './FormField.jsx';
import styles from './TextField.module.css';

/*
 * Native <select> (keeps keyboard and mobile pickers). `options` = [{ value, label }]
 * or grouped: [{ label, options: [...] }] → <optgroup>.
 */
const Select = forwardRef(function Select(
  { label, error, hint, required, placeholder, options = [], value, className, id, ...selectProps },
  ref,
) {
  return (
    <FormField label={label} error={error} hint={hint} required={required} id={id} className={className}>
      {(fieldProps) => (
        <div className={cx(styles.control, error && styles.invalid)}>
          <select
            ref={ref}
            className={cx(styles.input, styles.select, !value && styles.placeholder)}
            value={value}
            {...fieldProps}
            {...selectProps}
          >
            <option value="" disabled>
              {placeholder}
            </option>
            {options.map((o) =>
              o.options ? (
                <optgroup key={o.label} label={o.label}>
                  {o.options.map((c) => (
                    <option key={c.value} value={c.value}>
                      {c.label}
                    </option>
                  ))}
                </optgroup>
              ) : (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ),
            )}
          </select>
          <ChevronDown size={18} className={styles.chevron} aria-hidden="true" />
        </div>
      )}
    </FormField>
  );
});

export default Select;
