import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Bell, ClipboardList, LayoutGrid, LogOut, Menu, Search, ShieldCheck, TriangleAlert, User, X } from 'lucide-react';
import Avatar from '../components/common/Avatar.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { getAdminCounts } from '../services/adminService.js';
import { PATHS } from '../routes/paths.js';
import { formatNumber } from '../utils/format.js';
import { cx } from '../utils/classNames.js';
import logo from '../assets/logo/ServiLink_Logo_Full_Color.png';
import styles from './AdminLayout.module.css';

/*
 * A1–A6 admin shell: glass sidebar on the start (right) side, top bar with search, date and bell.
 * Below 1024px the sidebar becomes an off-canvas drawer opened from the top bar.
 * Pages refresh the sidebar counts after a decision through the `refreshCounts` outlet context.
 */
const NAV = [
  { to: PATHS.adminDashboard, label: 'لوحة التحكم', icon: LayoutGrid, end: true },
  { to: PATHS.adminVerifications, label: 'طلبات التوثيق', icon: ShieldCheck, count: 'verifications' },
  { to: PATHS.adminUsers, label: 'المستخدمون', icon: User },
  { to: PATHS.adminRequests, label: 'الطلبات', icon: ClipboardList },
  { to: PATHS.adminReports, label: 'البلاغات', icon: TriangleAlert, count: 'reports', tone: 'danger' },
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [counts, setCounts] = useState({});
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');

  const refreshCounts = () => getAdminCounts().then(setCounts).catch(() => {});
  useEffect(() => {
    refreshCounts();
  }, []);
  useEffect(() => setOpen(false), [location.pathname]);

  const onSearch = (e) => {
    e.preventDefault();
    const term = q.trim();
    if (!term) return;
    // Request numbers go to A5, everything else to A4.
    navigate(/^#?\d+$/.test(term) ? `${PATHS.adminRequests}?q=${encodeURIComponent(term)}` : `${PATHS.adminUsers}?q=${encodeURIComponent(term)}`);
    setQ('');
  };

  const onLogout = () => {
    logout();
    navigate(PATHS.adminLogin, { replace: true });
  };

  const today = new Intl.DateTimeFormat('ar-EG', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date());

  return (
    <div className={styles.shell}>
      <aside className={cx(styles.sidebar, open && styles.sidebarOpen)} aria-label="قائمة الإدارة">
        <div className={styles.brand}>
          <Link to={PATHS.adminDashboard} className={styles.logo}>
            <img src={logo} alt="ServiLink" />
          </Link>
          <span className={styles.adminTag}>إدارة</span>
          <button type="button" className={styles.closeNav} onClick={() => setOpen(false)} aria-label="إغلاق القائمة">
            <X size={20} aria-hidden="true" />
          </button>
        </div>

        <p className={styles.navLabel}>القائمة</p>
        <nav className={styles.nav}>
          {NAV.map(({ to, label, icon: Icon, end, count, tone }) => (
            <NavLink key={to} to={to} end={end} className={({ isActive }) => cx(styles.navItem, isActive && styles.navActive)}>
              <Icon size={20} aria-hidden="true" />
              <span>{label}</span>
              {count && counts[count] > 0 && (
                <span className={cx(styles.navCount, tone === 'danger' && styles.navCountDanger, 'num')}>{formatNumber(counts[count])}</span>
              )}
            </NavLink>
          ))}
        </nav>

        <div className={styles.footer}>
          <div className={styles.me}>
            <Avatar name={user?.name} size={44} />
            <div>
              <strong>{user?.name}</strong>
              <span>{user?.title ?? 'مشرف'}</span>
            </div>
          </div>
          <button type="button" className={styles.logout} onClick={onLogout}>
            <LogOut size={18} className="icon-directional" aria-hidden="true" />
            تسجيل الخروج
          </button>
        </div>
      </aside>
      {open && <div className={styles.scrim} onClick={() => setOpen(false)} aria-hidden="true" />}

      <div className={styles.main}>
        <header className={styles.topbar}>
          <button type="button" className={styles.menuBtn} onClick={() => setOpen(true)} aria-label="فتح القائمة">
            <Menu size={22} aria-hidden="true" />
          </button>
          <form className={styles.search} role="search" onSubmit={onSearch}>
            <Search size={18} aria-hidden="true" />
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="ابحث عن مستخدم، مقدم خدمة، أو رقم طلب..."
              aria-label="بحث في لوحة الإدارة"
            />
          </form>
          <span className={styles.date}>{today}</span>
          <Link to={PATHS.adminReports} className={styles.bell} aria-label="البلاغات المفتوحة">
            <Bell size={20} aria-hidden="true" />
            {counts.reports > 0 && <span className={styles.dot} aria-hidden="true" />}
          </Link>
        </header>
        <main className={styles.content}>
          <Outlet context={{ refreshCounts }} />
        </main>
      </div>
    </div>
  );
}
