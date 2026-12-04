import { Check } from 'lucide-react';
import styles from './Checkbox.module.css';

// 20px, radius 6; checked = teal fill + white check (Component Specifications §2, DRAFT).
export default function Checkbox({ label, ...inputProps }) {
  return (
    <label className={styles.wrap}>
      <input type="checkbox" className={styles.input} {...inputProps} />
      <span className={styles.box} aria-hidden="true">
        <Check size={14} strokeWidth={3} />
      </span>
      <span>{label}</span>
    </label>
  );
}
