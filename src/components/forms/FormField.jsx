import { useId } from 'react';
import { AlertCircle } from 'lucide-react';
import { cx } from '../../utils/classNames.js';
import styles from './TextField.module.css';

/*
 * Shared field shell: label (with * when required), the control, then hint or error.
 * `children(fieldProps)` receives { id, aria-invalid, aria-describedby, required } for the control.
 * Pass `as="fieldset"` for groups (radios, checkboxes); the label then becomes a <legend>.
 */
export default function FormField({ label, error, hint, required, id, as = 'div', className, children }) {
  const autoId = useId();
  const controlId = id ?? autoId;
  const messageId = `${controlId}-msg`;
  const message = error || hint;
  const isGroup = as === 'fieldset';
  const Wrapper = as;

  const fieldProps = {
    id: controlId,
    'aria-invalid': error ? 'true' : undefined,
    'aria-describedby': message ? messageId : undefined,
    required,
  };

  const labelContent = (
    <>
      {label}
      {required && <span className={styles.required}> *</span>}
    </>
  );

  return (
    <Wrapper className={cx(styles.field, isGroup && styles.fieldset, className)}>
      {label &&
        (isGroup ? (
          <legend className={styles.label}>{labelContent}</legend>
        ) : (
          <label htmlFor={controlId} className={styles.label}>
            {labelContent}
          </label>
        ))}
      {children(fieldProps)}
      {message && (
        <p id={messageId} className={cx(styles.message, error && styles.error)}>
          {error && <AlertCircle size={14} aria-hidden="true" />}
          {message}
        </p>
      )}
    </Wrapper>
  );
}
