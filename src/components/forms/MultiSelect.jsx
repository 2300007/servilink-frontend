import { forwardRef, useEffect, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import { cx } from '../../utils/classNames.js';
import FormField from './FormField.jsx';
import fieldStyles from './TextField.module.css';
import styles from './MultiSelect.module.css';

/*
 * Dropdown with checkboxes (e.g. «مناطق العمل», "you can choose more than one").
 * `options` may be grouped: [{ label, options: [{ value, label }] }]. `value` is an array.
 */
const MultiSelect = forwardRef(function MultiSelect(
  { label, error, hint, required, placeholder, options = [], value = [], onChange, id },
  ref,
) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);

  const flat = options.flatMap((o) => o.options ?? [o]);
  const selectedLabels = flat.filter((o) => value.includes(o.value)).map((o) => o.label);

  useEffect(() => {
    if (!open) return undefined;
    const onDoc = (e) => !wrapRef.current?.contains(e.target) && setOpen(false);
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', onDoc);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDoc);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const toggle = (v) => onChange(value.includes(v) ? value.filter((x) => x !== v) : [...value, v]);

  const renderOption = (o) => (
    <li key={o.value}>
      <label className={styles.option}>
        <input type="checkbox" checked={value.includes(o.value)} onChange={() => toggle(o.value)} className={styles.input} />
        <span className={styles.box} aria-hidden="true">
          <Check size={14} strokeWidth={3} />
        </span>
        {o.label}
      </label>
    </li>
  );

  return (
    <FormField label={label} error={error} hint={hint} required={required} id={id}>
      {(fieldProps) => (
        <div className={styles.wrap} ref={wrapRef}>
          <button
            ref={ref}
            type="button"
            className={cx(fieldStyles.control, styles.trigger, error && fieldStyles.invalid)}
            aria-haspopup="listbox"
            aria-expanded={open}
            onClick={() => setOpen((o) => !o)}
            {...fieldProps}
          >
            <span className={cx(styles.value, !selectedLabels.length && styles.placeholder)}>
              {selectedLabels.length ? selectedLabels.join('، ') : placeholder}
            </span>
            <ChevronDown size={18} className={styles.chevron} aria-hidden="true" />
          </button>
          {open && (
            <div className={styles.menu}>
              {options.map((o) =>
                o.options ? (
                  <div key={o.label} role="group" aria-label={o.label}>
                    <p className={styles.groupLabel}>{o.label}</p>
                    <ul className={styles.list}>{o.options.map(renderOption)}</ul>
                  </div>
                ) : (
                  <ul key={o.value} className={styles.list}>
                    {renderOption(o)}
                  </ul>
                ),
              )}
            </div>
          )}
        </div>
      )}
    </FormField>
  );
});

export default MultiSelect;
