import { forwardRef } from 'react';
import { cx } from '../../utils/classNames.js';
import FormField from './FormField.jsx';
import styles from './TextField.module.css';

// Text input or textarea (`multiline`) inside the shared FormField shell (label above, hint/error below).
const TextField = forwardRef(function TextField(
  { label, error, hint, required, startAdornment, endAdornment, multiline, className, id, ...inputProps },
  ref,
) {
  return (
    <FormField label={label} error={error} hint={hint} required={required} id={id} className={className}>
      {(fieldProps) => (
        <div className={cx(styles.control, multiline && styles.multiline, error && styles.invalid)}>
          {startAdornment}
          {multiline ? (
            <textarea ref={ref} className={styles.input} rows={3} {...fieldProps} {...inputProps} />
          ) : (
            <input ref={ref} className={styles.input} {...fieldProps} {...inputProps} />
          )}
          {endAdornment}
        </div>
      )}
    </FormField>
  );
});

export default TextField;
