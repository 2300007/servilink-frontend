import { RotateCw } from 'lucide-react';
import Alert from './Alert.jsx';
import Button from './Button.jsx';
import styles from './ui.module.css';

// State - … Loading: skeleton cards in the shape of the result, no fake text or numbers.
export function SkeletonCards({ count = 3, lines = 3 }) {
  return (
    <div className={styles.stack} aria-busy="true" aria-label="جاري التحميل">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className={styles.skeletonCard}>
          <span className={styles.skeleton} style={{ width: '40%', height: 16 }} />
          {Array.from({ length: lines - 1 }, (_, j) => (
            <span key={j} className={styles.skeleton} style={{ width: `${90 - j * 20}%`, height: 12 }} />
          ))}
        </div>
      ))}
    </div>
  );
}

// State - … Error: clear message + retry; whatever the user picked stays.
export function ErrorState({ title = 'تعذّر تحميل البيانات', text = 'تحقق من الاتصال بالإنترنت وحاول مرة أخرى.', onRetry }) {
  return (
    <div className={styles.errorRow}>
      <Alert tone="danger" title={title}>
        {text}
      </Alert>
      {onRetry && (
        <Button variant="primary" onClick={onRetry}>
          <RotateCw size={18} aria-hidden="true" />
          إعادة المحاولة
        </Button>
      )}
    </div>
  );
}
