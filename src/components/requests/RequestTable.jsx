import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import Avatar from '../common/Avatar.jsx';
import CategoryIcon from '../common/CategoryIcon.jsx';
import StatusBadge from '../common/StatusBadge.jsx';
import { toRequest } from '../../routes/paths.js';
import { formatDay } from '../../utils/format.js';
import styles from './RequestTable.module.css';

// «طلباتي النشطة» (06) / provider table (08). On mobile each row becomes a card (M20 / M40).
export default function RequestTable({ requests, viewer = 'customer' }) {
  return (
    <div className={styles.table} role="table" aria-label="الطلبات">
      <div className={styles.head} role="row">
        <span role="columnheader">الخدمة</span>
        <span role="columnheader">{viewer === 'provider' ? 'العميل' : 'الطرف الآخر'}</span>
        <span role="columnheader">التاريخ</span>
        <span role="columnheader">الحالة</span>
        <span role="columnheader">
          <span className="visually-hidden">إجراء</span>
        </span>
      </div>
      {requests.map((r) => {
        const other = viewer === 'provider' ? r.customerName : r.providerName;
        return (
          <div key={r.id} className={styles.row} role="row">
            <span role="cell" className={styles.service}>
              <span className={styles.tile} aria-hidden="true">
                <CategoryIcon name={r.categoryIcon} size={22} />
              </span>
              <span>
                <span className={styles.title}>{r.title}</span>
                <span className={styles.sub}>
                  {r.categoryName}
                  <span className={styles.mobileOnly}> · {other}</span>
                </span>
              </span>
            </span>
            <span role="cell" className={styles.person}>
              <Avatar name={other} size={32} />
              {other}
            </span>
            <span role="cell" className={`${styles.date} num`}>
              {formatDay(r.scheduledAt ?? r.preferredDate ?? r.createdAt)}
            </span>
            <span role="cell">
              <StatusBadge status={r.status} />
            </span>
            <span role="cell">
              <Link to={toRequest(r.id, viewer)} className={styles.link}>
                عرض التفاصيل
                <ArrowLeft size={16} className={`icon-directional ${styles.mobileOnly}`} aria-hidden="true" />
              </Link>
            </span>
          </div>
        );
      })}
    </div>
  );
}
