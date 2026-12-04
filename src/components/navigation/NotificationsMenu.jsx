import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Bell } from 'lucide-react';
import { useDismiss } from '../../hooks/useDismiss.js';
import { listNotifications, markAllNotificationsRead, markNotificationRead } from '../../services/notificationService.js';
import { notificationLink } from '../../utils/notificationLink.js';
import { timeAgo } from '../../utils/format.js';
import NotificationIcon from './NotificationIcon.jsx';
import styles from './Menus.module.css';

// "Menu - الإشعارات (العميل / مقدم الخدمة)" and "Admin Menu - الإشعارات": the 3 latest + «عرض كل الإشعارات».
export default function NotificationsMenu({ role, allPath, className }) {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState([]);
  const ref = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();
  const close = useCallback(() => setOpen(false), []);
  useDismiss(ref, open, close);

  const load = useCallback(() => listNotifications().then(setItems).catch(() => {}), []);
  useEffect(() => {
    load();
    setOpen(false);
  }, [location.pathname, load]);

  const unread = items.filter((n) => !n.read).length;

  const openItem = async (n) => {
    await markNotificationRead(n.id);
    setOpen(false);
    const to = notificationLink(n, role);
    if (to) navigate(to);
    load();
  };

  return (
    <div className={`${styles.wrap} ${className ?? ''}`} ref={ref}>
      <button
        type="button"
        className={styles.iconBtn}
        aria-label={unread ? `الإشعارات، ${unread} غير مقروءة` : 'الإشعارات'}
        aria-expanded={open}
        aria-haspopup="true"
        onClick={() => setOpen((o) => !o)}
      >
        <Bell size={22} aria-hidden="true" />
        {unread > 0 && <span className={styles.dot} aria-hidden="true" />}
      </button>

      {open && (
        <div className={`${styles.menu} ${styles.notifMenu}`} role="dialog" aria-label="الإشعارات">
          <div className={styles.menuHead}>
            <p className={styles.menuTitle}>الإشعارات</p>
            {unread > 0 && (
              <button type="button" className={styles.textBtn} onClick={() => markAllNotificationsRead().then(load)}>
                تحديد الكل كمقروء
              </button>
            )}
          </div>
          {items.length === 0 ? (
            <p className={styles.empty}>لا توجد إشعارات بعد</p>
          ) : (
            <ul className={styles.nList}>
              {items.slice(0, 3).map((n) => (
                <li key={n.id}>
                  <button type="button" className={styles.nItem} onClick={() => openItem(n)}>
                    <NotificationIcon type={n.type} />
                    <span className={styles.nBody}>
                      <span className={n.read ? styles.nTitle : `${styles.nTitle} ${styles.nUnread}`}>{n.title}</span>
                      <span className={styles.nMeta}>
                        {n.body} · {timeAgo(n.at)}
                      </span>
                    </span>
                    {!n.read && <span className={styles.nDot} aria-label="غير مقروء" />}
                  </button>
                </li>
              ))}
            </ul>
          )}
          <Link to={allPath} className={styles.menuFoot}>
            عرض كل الإشعارات
          </Link>
        </div>
      )}
    </div>
  );
}
