import { Check } from 'lucide-react';
import styles from './VerifiedBadge.module.css';

// Verified-provider check (gradient token "verified"). The exported asset
// 03 - Assets/Icons/ServiLink_Verified_Check_Icon.svg has 30px of shadow padding, so it is drawn here instead.
export default function VerifiedBadge({ size = 20 }) {
  return (
    <span className={styles.badge} style={{ '--size': `${size}px` }} role="img" aria-label="موثّق" title="موثّق">
      <Check size={size * 0.65} strokeWidth={3} aria-hidden="true" />
    </span>
  );
}
