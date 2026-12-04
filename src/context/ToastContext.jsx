import { createContext, useCallback, useMemo, useState } from 'react';
import { CircleCheck, CircleX, Info } from 'lucide-react';
import styles from './Toast.module.css';

// "Toast - تم حفظ التغييرات / تعذّر الحفظ" and "M Toast - تم التعديل". Auto-hides after 3.5 s.
export const ToastContext = createContext(() => {});

const ICONS = { success: CircleCheck, danger: CircleX, info: Info };

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const show = useCallback((message, tone = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, message, tone }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3500);
  }, []);

  const value = useMemo(() => show, [show]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className={styles.region} aria-live="polite" role="status">
        {toasts.map(({ id, message, tone }) => {
          const Icon = ICONS[tone];
          return (
            <div key={id} className={`${styles.toast} ${styles[tone]}`}>
              <Icon size={20} aria-hidden="true" />
              {message}
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}
