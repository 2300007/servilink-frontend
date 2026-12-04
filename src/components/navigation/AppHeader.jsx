import { useContext } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { ChromeContext } from '../../context/ChromeContext.jsx';
import Container from '../layout/Container.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { homeFor, PATHS } from '../../routes/paths.js';
import { cx } from '../../utils/classNames.js';
import logo from '../../assets/logo/ServiLink_Logo_Full_Color.png';
import NotificationsMenu from './NotificationsMenu.jsx';
import AccountMenu from './AccountMenu.jsx';
import { NAV } from './navConfig.js';
import styles from './AppHeader.module.css';

const ALL_NOTIFICATIONS = { customer: PATHS.customerNotifications, provider: PATHS.providerNotifications };

// Signed-in top bar (06 / 08 desktop; M20 / M40 mobile: logo + avatar + bell, nav moves to the tab bar).
export default function AppHeader() {
  const { user } = useAuth();
  const { mobileBar } = useContext(ChromeContext);
  const items = NAV[user.role] ?? [];

  return (
    <header className={cx(styles.header, mobileBar && styles.hideMobile)}>
      <Container>
        <div className={styles.bar}>
          <Link to={homeFor(user.role)} className={styles.brand}>
            <img src={logo} alt="ServiLink" className={styles.logo} />
          </Link>

          <nav className={styles.nav} aria-label="القائمة الرئيسية">
            {items.map((item) => (
              <NavLink key={item.to} to={item.to} end={item.end} className={({ isActive }) => cx(styles.navLink, isActive && styles.active)}>
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className={styles.actions}>
            <NotificationsMenu role={user.role} allPath={ALL_NOTIFICATIONS[user.role]} />
            <span className={styles.desktopOnly}>
              <AccountMenu />
            </span>
            <span className={styles.mobileOnly}>
              <AccountMenu compact />
            </span>
          </div>
        </div>
      </Container>
    </header>
  );
}
