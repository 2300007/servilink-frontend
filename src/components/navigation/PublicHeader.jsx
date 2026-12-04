import { useContext, useEffect, useState } from 'react';
import { ChromeContext } from '../../context/ChromeContext.jsx';
import { createPortal } from 'react-dom';
import { Link, useLocation } from 'react-router-dom';
import { Briefcase, Info, LayoutGrid, Menu, Search, Shield, X } from 'lucide-react';
import Button from '../common/Button.jsx';
import Container from '../layout/Container.jsx';
import { PATHS, toRegister } from '../../routes/paths.js';
import logo from '../../assets/logo/ServiLink_Logo_Full_Color.png';
import styles from './PublicHeader.module.css';

// Guest header: 01 Landing (desktop) and M01 (mobile). The mobile menu is "M Sheet - القائمة (زائر)".
const HOW_IT_WORKS = { pathname: PATHS.landing, hash: '#how-it-works' };

const NAV = [
  { label: 'التصنيفات', to: PATHS.findServices, icon: LayoutGrid },
  { label: 'كيف تعمل المنصة', to: HOW_IT_WORKS, icon: Info },
  { label: 'لمقدمي الخدمة', to: toRegister('provider'), icon: Briefcase },
];

const MOBILE_NAV = [...NAV, { label: 'ابحث عن خدمة', to: PATHS.findServices, icon: Search }];

// `minimal` (R1–R5 Register): only «تسجيل الدخول» on desktop; hidden on mobile, where the page has its own top bar.
export default function PublicHeader({ minimal = false }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const { mobileBar } = useContext(ChromeContext);
  const location = useLocation();

  // Close the drawer on navigation and on Escape
  useEffect(() => setMenuOpen(false), [location]);
  useEffect(() => {
    if (!menuOpen) return undefined;
    const onKey = (e) => e.key === 'Escape' && setMenuOpen(false);
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [menuOpen]);

  return (
    <header className={minimal || mobileBar ? `${styles.header} ${styles.minimal}` : styles.header}>
      <Container>
        <div className={styles.bar}>
          <Link to={PATHS.landing} className={styles.brand}>
            <img src={logo} alt="ServiLink" className={styles.logo} />
          </Link>

          <nav className={styles.nav} aria-label="القائمة الرئيسية">
            {NAV.map((item) => (
              <Link key={item.label} to={item.to} className={styles.navLink}>
                {item.label}
              </Link>
            ))}
          </nav>

          <div className={styles.actions}>
            <Link to={PATHS.login} className={styles.loginLink}>
              تسجيل الدخول
            </Link>
            {!minimal && (
              <>
                <Button to={toRegister()} variant="primary" className={styles.registerBtn}>
                  إنشاء حساب
                </Button>
                <Link to={PATHS.adminLogin} className={styles.iconBtn} aria-label="دخول الإدارة" title="دخول الإدارة">
                  <Shield size={22} aria-hidden="true" />
                </Link>
                <button
                  type="button"
                  className={`${styles.iconBtn} ${styles.menuBtn}`}
                  aria-label="فتح القائمة"
                  aria-expanded={menuOpen}
                  onClick={() => setMenuOpen(true)}
                >
                  <Menu size={22} aria-hidden="true" />
                </button>
              </>
            )}
          </div>
        </div>
      </Container>

      {/* Portal: the header's backdrop-filter would otherwise trap position:fixed */}
      {menuOpen &&
        createPortal(
        <div className={styles.overlay} onClick={() => setMenuOpen(false)}>
          <aside
            className={styles.drawer}
            role="dialog"
            aria-modal="true"
            aria-label="القائمة"
            onClick={(e) => e.stopPropagation()}
          >
            <div className={styles.drawerHead}>
              <img src={logo} alt="ServiLink" className={styles.logo} />
              <button
                type="button"
                className={styles.iconBtn}
                aria-label="إغلاق القائمة"
                onClick={() => setMenuOpen(false)}
                autoFocus
              >
                <X size={22} aria-hidden="true" />
              </button>
            </div>
            <nav className={styles.drawerNav}>
              {MOBILE_NAV.map(({ label, to, icon: Icon }) => (
                <Link key={label} to={to} className={styles.drawerLink}>
                  <Icon size={22} aria-hidden="true" />
                  {label}
                </Link>
              ))}
            </nav>
            <div className={styles.drawerActions}>
              <Button to={PATHS.login} variant="secondary" size="lg" block>
                تسجيل الدخول
              </Button>
              <Button to={toRegister()} variant="primary" size="lg" block>
                إنشاء حساب
              </Button>
            </div>
            <p className={`${styles.copy} num`}>© 2026 ServiLink</p>
          </aside>
        </div>,
          document.body,
        )}
    </header>
  );
}
