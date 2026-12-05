import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Bell, CheckCheck } from 'lucide-react';
import Button from '../../components/common/Button.jsx';
import Card from '../../components/common/Card.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import Page from '../../components/common/Page.jsx';
import { ErrorState, SkeletonCards } from '../../components/common/States.jsx';
import MobileTopBar from '../../components/navigation/MobileTopBar.jsx';
import NotificationIcon from '../../components/navigation/NotificationIcon.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { listNotifications, markAllNotificationsRead, markNotificationRead } from '../../services/notificationService.js';
import { homeFor } from '../../routes/paths.js';
import { notificationLink } from '../../utils/notificationLink.js';
import { timeAgo } from '../../utils/format.js';
import { cx } from '../../utils/classNames.js';
import styles from './Notifications.module.css';

// 22 Notifications / 22b (provider) / M34 / M47. Unread items carry an orange dot; opening one marks it read.
const ACTIONS = {
  accepted: 'تتبع الطلب',
  confirm: 'تأكيد الإتمام',
  message: 'فتح المحادثة',
  request: 'عرض الطلب',
  rejected: 'عرض الطلب',
  cancelled: 'عرض الطلب',
  review: 'عرض التقييم',
  points: 'رصيد النقاط',
  reward: 'كوبوناتي',
  community: 'عرض الرد',
  roadside: 'تتبع الطلب',
};

export default function NotificationsPage() {
  const { user } = useAuth();
  const [items, setItems] = useState(null);
  const [error, setError] = useState(null);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let alive = true;
    setError(null);
    listNotifications()
      .then((data) => alive && setItems(data))
      .catch((err) => alive && setError(err));
    return () => {
      alive = false;
    };
  }, [retry]);

  const read = (id) => {
    setItems((list) => list.map((n) => (n.id === id ? { ...n, read: true } : n)));
    markNotificationRead(id).catch(() => {});
  };
  const readAll = () => {
    setItems((list) => list.map((n) => ({ ...n, read: true })));
    markAllNotificationsRead().catch(() => {});
  };
  const unread = items?.filter((n) => !n.read).length ?? 0;

  let body;
  if (error) body = <ErrorState onRetry={() => setRetry((n) => n + 1)} />;
  else if (!items) body = <SkeletonCards count={3} lines={2} />;
  else if (!items.length)
    body = (
      <Card>
        <EmptyState icon={Bell} title="مفيش إشعارات" text="هنبلغك هنا بأي تحديث على طلباتك ورسائلك." />
      </Card>
    );
  else
    body = (
      <ul className={styles.list}>
        {items.map((n) => {
          const to = notificationLink(n, user.role);
          return (
            <li key={n.id} className={cx(styles.item, !n.read && styles.unread)}>
              {!n.read && <span className={styles.dot} aria-label="غير مقروء" />}
              <NotificationIcon type={n.type} size={22} className={styles.icon} />
              <div className={styles.text}>
                <p className={styles.title}>{n.title}</p>
                <p className={styles.meta}>
                  {n.body} · <span className="num">{timeAgo(n.at)}</span>
                </p>
              </div>
              {to && (
                <Link to={to} className={styles.action} onClick={() => read(n.id)}>
                  {ACTIONS[n.type] ?? 'عرض'}
                  <ArrowLeft size={16} className="icon-directional" aria-hidden="true" />
                </Link>
              )}
            </li>
          );
        })}
      </ul>
    );

  return (
    <>
      <MobileTopBar title="الإشعارات" fallback={homeFor(user.role)} />
      <Page
        title="الإشعارات"
        className={styles.page}
        actions={
          unread > 0 && (
            <Button variant="ghost" size="sm" onClick={readAll}>
              <CheckCheck size={18} aria-hidden="true" />
              تحديد الكل كمقروء
            </Button>
          )
        }
      >
        {body}
      </Page>
    </>
  );
}
