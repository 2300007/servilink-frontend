import { useContext } from 'react';
import { NavLink } from 'react-router-dom';
import { ChromeContext } from '../../context/ChromeContext.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { cx } from '../../utils/classNames.js';
import { TABS } from './navConfig.js';
import styles from './BottomNav.module.css';

// Mobile tab bar (M20 customer / M40 provider). Hidden ≥ 768.
export default function BottomNav() {
  const { user } = useAuth();
  const { hideTabs } = useContext(ChromeContext);
  const tabs = TABS[user.role];
  if (!tabs || hideTabs) return null;
  return (
    <nav className={styles.bar} aria-label="التنقل">
      {tabs.map(({ label, to, icon: Icon, end }) => (
        <NavLink key={to} to={to} end={end} className={({ isActive }) => cx(styles.tab, isActive && styles.active)}>
          <span className={styles.icon}>
            <Icon size={24} aria-hidden="true" />
          </span>
          {label}
        </NavLink>
      ))}
    </nav>
  );
}
