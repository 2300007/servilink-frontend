import { Link } from 'react-router-dom';
import { ArrowLeft, CalendarDays, ClipboardList, Hash, LayoutGrid, MapPin } from 'lucide-react';
import Avatar from '../common/Avatar.jsx';
import Badge from '../common/Badge.jsx';
import CategoryIcon from '../common/CategoryIcon.jsx';
import StatusBadge from '../common/StatusBadge.jsx';
import { toRequest } from '../../routes/paths.js';
import { formatDay } from '../../utils/format.js';
import styles from './RequestCard.module.css';

/*
 * One request row (16 My Requests, 23 Incoming, 14 History / M25, M41, M37).
 * `viewer` decides who "the other side" is. `children` adds extra actions (e.g. accept / decline).
 */
export default function RequestCard({ request: r, viewer = 'customer', children, statusLabel }) {
  const otherName = viewer === 'provider' ? r.customerName : r.providerName;
  const to = toRequest(r.id, viewer);

  return (
    <article className={styles.card}>
      <span className={styles.iconTile} aria-hidden="true">
        <CategoryIcon name={r.categoryIcon} size={24} />
      </span>

      <div className={styles.body}>
        <div className={styles.titleRow}>
          <h3 className={styles.title}>
            <Link to={to} className={styles.titleLink}>
              {r.title}
            </Link>
          </h3>
          <Badge tone="progress" icon={ClipboardList} className={styles.kind}>
            طلب خدمة
          </Badge>
        </div>

        <p className={styles.mobileMeta}>
          {r.categoryName} · {otherName}
        </p>

        <ul className={styles.meta}>
          <li>
            <LayoutGrid size={14} aria-hidden="true" />
            {r.categoryName}
          </li>
          <li>
            <CalendarDays size={14} aria-hidden="true" />
            <span className="num">{formatDay(r.preferredDate ?? r.createdAt)}</span>
          </li>
          {r.area && (
            <li>
              <MapPin size={14} aria-hidden="true" />
              {r.area}
            </li>
          )}
          <li>
            <Hash size={14} aria-hidden="true" />
            رقم الطلب <span className="num">#{r.number}</span>
          </li>
        </ul>

        <p className={styles.person}>
          <Avatar name={otherName} size={28} />
          {otherName}
        </p>
      </div>

      <div className={styles.side}>
        <StatusBadge status={r.status} label={statusLabel} />
        <div className={styles.actions}>
          {children}
          <Link to={to} className={styles.details}>
            عرض التفاصيل
            <ArrowLeft size={18} className="icon-directional" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}
