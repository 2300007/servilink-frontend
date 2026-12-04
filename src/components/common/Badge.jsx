import { cx } from '../../utils/classNames.js';
import styles from './Badge.module.css';

// Status badge (Design System v2 §4): height 28, pill, 12/600, icon at the leading edge.
// tone: neutral | info | progress | success | danger | teal
export default function Badge({ tone = 'neutral', icon: Icon, children, className }) {
  return (
    <span className={cx(styles.badge, styles[tone], className)}>
      {Icon && <Icon size={14} aria-hidden="true" />}
      {children}
    </span>
  );
}
