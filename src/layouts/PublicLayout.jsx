import { Outlet } from 'react-router-dom';
import PublicHeader from '../components/navigation/PublicHeader.jsx';
import PublicFooter from '../components/layout/PublicFooter.jsx';

// Guest pages (Landing and, later, the auth screens): public header + full-width page + footer.
export default function PublicLayout() {
  return (
    <>
      <PublicHeader />
      <main>
        <Outlet />
      </main>
      <PublicFooter />
    </>
  );
}
