import { CircleCheck, CircleX, Info } from 'lucide-react';
import { cx } from '../../utils/classNames.js';
import styles from './Alert.module.css';

const ICONS = { success: CircleCheck, danger: CircleX, info: Info };

// Inline banner (e.g. login error / "account created"). tone: success | danger | info
export default function Alert({ tone = 'info', title, children, className }) {
  const Icon = ICONS[tone];
  return (
    <div className={cx(styles.alert, styles[tone], className)} role={tone === 'danger' ? 'alert' : 'status'}>
      <Icon size={20} className={styles.icon} aria-hidden="true" />
      <div>
        {title && <p className={styles.title}>{title}</p>}
        {children && <p className={styles.text}>{children}</p>}
      </div>
    </div>
  );
}
