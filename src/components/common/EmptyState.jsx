import { cx } from '../../utils/classNames.js';
import styles from './ui.module.css';

export default function EmptyState({ icon: Icon, title, text, children, className }) {
  return (
    <div className={cx(styles.empty, className)}>
      {Icon && (
        <span className={styles.emptyIcon} aria-hidden="true">
          <Icon size={26} />
        </span>
      )}
      <p className={styles.emptyTitle}>{title}</p>
      {text && <p className={styles.emptyText}>{text}</p>}
      {children && <div className={styles.emptyActions}>{children}</div>}
    </div>
  );
}
