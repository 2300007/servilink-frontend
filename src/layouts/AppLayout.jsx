import { Outlet } from 'react-router-dom';
import AppHeader from '../components/navigation/AppHeader.jsx';
import BottomNav from '../components/navigation/BottomNav.jsx';
import PublicFooter from '../components/layout/PublicFooter.jsx';
import styles from './AppLayout.module.css';

// Signed-in customer / provider pages: app header, page, footer (desktop) and tab bar (mobile).
export default function AppLayout() {
  return (
    <div className={styles.shell}>
      <AppHeader />
      <main className={styles.main}>
        <Outlet />
      </main>
      <div className={styles.footer}>
        <PublicFooter />
      </div>
      <BottomNav />
    </div>
  );
}
