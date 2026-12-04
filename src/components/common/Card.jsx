import { Link } from 'react-router-dom';
import { cx } from '../../utils/classNames.js';
import styles from './ui.module.css';

export default function Card({ title, action, children, className, as: Tag = 'section', ...rest }) {
  return (
    <Tag className={cx(styles.card, className)} {...rest}>
      {(title || action) && (
        <div className={styles.cardHead}>
          {title && <h2 className={styles.cardTitle}>{title}</h2>}
          {action}
        </div>
      )}
      {children}
    </Tag>
  );
}

export function CardLink({ to, children }) {
  return (
    <Link to={to} className={styles.cardLink}>
      {children}
    </Link>
  );
}
