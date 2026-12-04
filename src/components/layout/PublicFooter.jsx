import { Link } from 'react-router-dom';
import { Shield } from 'lucide-react';
import Container from './Container.jsx';
import { useIsMobile } from '../../hooks/useMediaQuery.js';
import { PATHS, toRegister } from '../../routes/paths.js';
import logoWhite from '../../assets/logo/ServiLink_Logo_Full_White.png';
import styles from './PublicFooter.module.css';

const HOW_IT_WORKS = { pathname: PATHS.landing, hash: '#how-it-works' };

const COLUMNS = [
  {
    title: 'المنصة',
    links: [
      { label: 'عن ServiLink', to: PATHS.landing },
      { label: 'كيف تعمل المنصة', to: HOW_IT_WORKS },
      { label: 'التصنيفات', to: PATHS.findServices },
    ],
  },
  {
    title: 'للعملاء',
    links: [
      { label: 'ابحث عن خدمة', to: PATHS.findServices },
      { label: 'المساعد الذكي', to: PATHS.aiAssistant },
      { label: 'تسجيل الدخول', to: PATHS.login },
    ],
  },
  {
    title: 'لمقدمي الخدمة',
    links: [
      { label: 'انضم كمقدم خدمة', to: toRegister('provider') },
      { label: 'إدارة ملفك', to: `${PATHS.login}?role=provider` },
    ],
  },
];

const MOBILE_LINKS = [
  { label: 'عن ServiLink', to: PATHS.landing },
  { label: 'كيف تعمل المنصة', to: HOW_IT_WORKS },
  { label: 'انضم كمقدم خدمة', to: toRegister('provider') },
  { label: 'تسجيل الدخول', to: PATHS.login },
];

export default function PublicFooter() {
  const isMobile = useIsMobile();

  if (isMobile) {
    return (
      <footer className={styles.footer}>
        <Container>
          <div className={styles.mobileHead}>
            <span className={`${styles.wordmark} wordmark`}>ServiLink</span>
            <Link to={PATHS.adminLogin} className={styles.shield} aria-label="دخول الإدارة">
              <Shield size={22} aria-hidden="true" />
            </Link>
          </div>
          <p className={styles.tagline}>منصة مصرية بتوصلك بمقدمي الخدمات المحليين.</p>
          <ul className={styles.mobileLinks}>
            {MOBILE_LINKS.map((l) => (
              <li key={l.label}>
                <Link to={l.to}>{l.label}</Link>
              </li>
            ))}
          </ul>
          <p className={`${styles.copy} num`}>© 2026 ServiLink</p>
        </Container>
      </footer>
    );
  }

  return (
    <footer className={styles.footer}>
      <Container>
        <div className={styles.top}>
          <div className={styles.about}>
            <img src={logoWhite} alt="ServiLink" className={styles.logo} />
            <p className={styles.tagline}>
              منصة مصرية بتوصلك بمقدمي الخدمات المحليين: قارن، تواصل، واطلب الخدمة من مكان واحد.
            </p>
          </div>
          <div className={styles.columns}>
            {COLUMNS.map((col) => (
              <div key={col.title}>
                <h3 className={styles.colTitle}>{col.title}</h3>
                <ul className={styles.links}>
                  {col.links.map((l) => (
                    <li key={l.label}>
                      <Link to={l.to}>{l.label}</Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
        <div className={styles.bottom}>
          <span className="num">© 2026 ServiLink</span>
          <div className={styles.legal}>
            <Link to={PATHS.landing}>الشروط والأحكام</Link>
            <Link to={PATHS.landing}>سياسة الخصوصية</Link>
          </div>
        </div>
      </Container>
    </footer>
  );
}
