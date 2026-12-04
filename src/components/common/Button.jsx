import { Link } from 'react-router-dom';
import { LoaderCircle } from 'lucide-react';
import { cx } from '../../utils/classNames.js';
import styles from './Button.module.css';

// Variants from Design System v2 §4: cta | primary | secondary | ghost | destructive
// Sizes: md (44, default) | lg (48) | sm (36). Pass `to` to render a router Link.
// `loading` shows a spinner before the label and blocks clicks (pass the loading label as children).
export default function Button({
  variant = 'primary',
  size = 'md',
  block = false,
  loading = false,
  disabled,
  to,
  type = 'button',
  className,
  children,
  ...rest
}) {
  const classes = cx(styles.btn, styles[variant], styles[size], block && styles.block, loading && styles.loading, className);
  if (to) {
    return (
      <Link to={to} className={classes} {...rest}>
        {children}
      </Link>
    );
  }
  return (
    <button type={type} className={classes} disabled={disabled || loading} aria-busy={loading || undefined} {...rest}>
      {loading && <LoaderCircle size={18} className={styles.spinner} aria-hidden="true" />}
      {children}
    </button>
  );
}
