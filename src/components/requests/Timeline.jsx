import { Check, Clock } from 'lucide-react';
import { cx } from '../../utils/classNames.js';
import styles from './Timeline.module.css';

/*
 * Vertical stepper: «بعد الإرسال» (12) and «مراحل الطلب» (13).
 * steps: [{ title, note, state: 'done' | 'current' | 'todo' | 'failed' }]
 */
export default function Timeline({ steps }) {
  return (
    <ol className={styles.list}>
      {steps.map((s) => (
        <li key={s.title} className={cx(styles.step, styles[s.state])} aria-current={s.state === 'current' ? 'step' : undefined}>
          <span className={styles.dot} aria-hidden="true">
            {s.state === 'done' && <Check size={16} strokeWidth={3} />}
            {s.state === 'current' && <Clock size={16} strokeWidth={2.5} />}
          </span>
          <span className={styles.text}>
            <span className={styles.title}>{s.title}</span>
            {s.note && <span className={styles.note}>{s.note}</span>}
          </span>
        </li>
      ))}
    </ol>
  );
}
