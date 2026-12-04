import { Outlet } from 'react-router-dom';
import TopNav from '../components/navigation/TopNav.jsx';
import Container from '../components/layout/Container.jsx';
import styles from './MainLayout.module.css';

export default function MainLayout() {
  return (
    <div className={styles.shell}>
      <TopNav />
      <main className={styles.main}>
        <Container>
          <Outlet />
        </Container>
      </main>
    </div>
  );
}
