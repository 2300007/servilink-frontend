import { useContext, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { ChromeContext } from '../../context/ChromeContext.jsx';
import styles from './MobileTopBar.module.css';

// Mobile detail-page bar: back arrow + title (M22, M26 …). While mounted, the app/public header hides on mobile.
export default function MobileTopBar({ title, fallback = '/', onBack, end }) {
  const { setMobileBar } = useContext(ChromeContext);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    setMobileBar(true);
    return () => setMobileBar(false);
  }, [setMobileBar]);

  const back = onBack ?? (() => (location.key !== 'default' ? navigate(-1) : navigate(fallback)));

  return (
    <div className={styles.bar}>
      <button type="button" className={styles.back} onClick={back} aria-label="رجوع">
        <ArrowLeft size={22} className="icon-directional" aria-hidden="true" />
      </button>
      <h1 className={styles.title}>{title}</h1>
      {end && <div className={styles.end}>{end}</div>}
    </div>
  );
}
