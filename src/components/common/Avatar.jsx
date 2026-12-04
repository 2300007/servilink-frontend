import { cx } from '../../utils/classNames.js';
import styles from './Avatar.module.css';

// Letter avatar (first letter of the name) until real photos exist.
export default function Avatar({ name = '', src, size = 48, className }) {
  return (
    <span className={cx(styles.avatar, className)} style={{ '--avatar-size': `${size}px` }} aria-hidden="true">
      {src ? <img src={src} alt="" /> : name.trim().charAt(0)}
    </span>
  );
}
