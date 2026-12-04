import { Link, NavLink } from 'react-router-dom';
import { Languages } from 'lucide-react';
import { useLocale } from '../../hooks/useLocale.js';
import { PATHS } from '../../routes/paths.js';
import Container from '../layout/Container.jsx';
import logo from '../../assets/logo/ServiLink_Logo_Full_Color.png';
import styles from './TopNav.module.css';

// Temporary shell navigation. The real header is built with the Landing screen.
const LINKS = [
  { to: PATHS.landing, label: 'الرئيسية' },
  { to: PATHS.login, label: 'تسجيل الدخول' },
  { to: PATHS.customerDashboard, label: 'العميل' },
  { to: PATHS.providerDashboard, label: 'مقدم الخدمة' },
  { to: PATHS.adminLogin, label: 'الإدارة' },
];

export default function TopNav() {
  const { locale, toggleLocale } = useLocale();

  return (
    <header className={styles.header}>
      <Container>
        <div className={styles.bar}>
          <Link to={PATHS.landing} className={styles.brand} aria-label="ServiLink">
            <img src={logo} alt="ServiLink" className={styles.logo} />
          </Link>
          <nav className={styles.nav}>
            {LINKS.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                end
                className={({ isActive }) => (isActive ? `${styles.link} ${styles.active}` : styles.link)}
              >
                {l.label}
              </NavLink>
            ))}
          </nav>
          <button type="button" className={styles.langBtn} onClick={toggleLocale} aria-label="تغيير اللغة">
            <Languages size={18} aria-hidden="true" />
            <span>{locale === 'ar' ? 'EN' : 'ع'}</span>
          </button>
        </div>
      </Container>
    </header>
  );
}
