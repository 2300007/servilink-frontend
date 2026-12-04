import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { CircleCheck, CircleX, History as HistoryIcon, Info, Star, X } from 'lucide-react';
import Avatar from '../../components/common/Avatar.jsx';
import Badge from '../../components/common/Badge.jsx';
import Button from '../../components/common/Button.jsx';
import Card from '../../components/common/Card.jsx';
import CategoryIcon from '../../components/common/CategoryIcon.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import Page from '../../components/common/Page.jsx';
import Stars from '../../components/common/Stars.jsx';
import Tabs from '../../components/common/Tabs.jsx';
import { ErrorState, SkeletonCards } from '../../components/common/States.jsx';
import MobileTopBar from '../../components/navigation/MobileTopBar.jsx';
import { useAsync } from '../../hooks/useAsync.js';
import { useAuth } from '../../hooks/useAuth.js';
import { listRequests } from '../../services/requestService.js';
import { PATHS, homeFor, toRateRequest, toRequest } from '../../routes/paths.js';
import { formatDay, formatNumber } from '../../utils/format.js';
import styles from './History.module.css';

// 14 History / 14b (provider) / M37–M37d. Finished requests only: completed (green), cancelled and rejected (red).
const STATUS = {
  completed: { label: 'مكتمل', tone: 'success', icon: CircleCheck },
  cancelled: { label: 'ملغي', tone: 'danger', icon: X },
  rejected: { label: 'مرفوض', tone: 'danger', icon: CircleX },
};
const TABS = [
  { value: 'all', label: 'الكل' },
  { value: 'completed', label: 'مكتمل' },
  { value: 'cancelled', label: 'ملغي' },
  { value: 'rejected', label: 'مرفوض' },
];

const closedAt = (r) => r.completedAt ?? r.history?.at(-1)?.at ?? r.createdAt;

export default function HistoryPage() {
  const { user } = useAuth();
  const viewer = user.role;
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const tab = STATUS[params.get('tab')] ? params.get('tab') : 'all';
  const [retry, setRetry] = useState(0);
  const { data, loading, error } = useAsync(() => listRequests({ status: 'closed' }), [retry]);

  const all = (data ?? []).filter((r) => STATUS[r.status]).sort((a, b) => closedAt(b).localeCompare(closedAt(a)));
  const list = tab === 'all' ? all : all.filter((r) => r.status === tab);
  const other = (r) => (viewer === 'provider' ? r.customerName : r.providerName);

  const rating = (r, mobile) => {
    if (r.status !== 'completed') return <span className={styles.na}>لا ينطبق</span>;
    if (r.rating)
      return (
        <span className={styles.rated}>
          <Stars value={r.rating.stars} />
          <span className="num">{formatNumber(r.rating.stars)}/5</span>
        </span>
      );
    if (viewer === 'customer' && mobile)
      return (
        <Button to={toRateRequest(r.id)} variant="cta" size="sm">
          قيّم الآن
        </Button>
      );
    return (
      <span className={styles.notRated} title="لم يتم التقييم بعد">
        <Star size={16} aria-hidden="true" />
        <span className={styles.srOnly}>لم يتم التقييم بعد</span>
      </span>
    );
  };

  let body;
  if (error) body = <ErrorState onRetry={() => setRetry((n) => n + 1)} />;
  else if (loading) body = <SkeletonCards count={4} lines={2} />;
  else if (!list.length)
    body = (
      <Card>
        <EmptyState
          icon={HistoryIcon}
          title={all.length ? 'مفيش طلبات في التصنيف ده' : 'السجل فاضي لسه'}
          text={all.length ? 'جرّب تصنيف تاني.' : 'هتظهر هنا الطلبات بعد ما تكتمل أو تتلغي أو تترفض.'}
        >
          {!all.length && (
            <Button to={viewer === 'provider' ? PATHS.incomingRequests : PATHS.myRequests}>{viewer === 'provider' ? 'الطلبات الواردة' : 'طلباتي'}</Button>
          )}
        </EmptyState>
      </Card>
    );
  else
    body = (
      <>
        {/* Desktop table (14) */}
        <Card className={styles.tableCard}>
          <table className={styles.table}>
            <thead className={styles.srOnlyHead}>
              <tr>
                <th scope="col">الخدمة</th>
                <th scope="col">{viewer === 'provider' ? 'العميل' : 'مقدم الخدمة'}</th>
                <th scope="col">التاريخ</th>
                <th scope="col">الحالة</th>
                <th scope="col">التقييم</th>
              </tr>
            </thead>
            <tbody>
              {list.map((r) => {
                const s = STATUS[r.status];
                return (
                  <tr key={r.id} className={styles.row} onClick={() => navigate(toRequest(r.id, viewer))}>
                    <td>
                      <Link to={toRequest(r.id, viewer)} className={styles.service} onClick={(e) => e.stopPropagation()}>
                        {r.title}
                      </Link>
                      <span className={styles.meta}>
                        {r.categoryName} · رقم الطلب <span className="num">#{r.number}</span>
                      </span>
                    </td>
                    <td>
                      <span className={styles.person}>
                        <Avatar name={other(r)} size={32} />
                        {other(r)}
                      </span>
                    </td>
                    <td className={`${styles.date} num`}>{formatDay(closedAt(r))}</td>
                    <td>
                      <Badge tone={s.tone} icon={s.icon}>
                        {s.label}
                      </Badge>
                    </td>
                    <td className={styles.ratingCell}>{rating(r, false)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </Card>

        {/* Mobile cards (M37) */}
        <ul className={styles.cards}>
          {list.map((r) => {
            const s = STATUS[r.status];
            return (
              <li key={r.id} className={styles.card}>
                <Link to={toRequest(r.id, viewer)} className={styles.cardHead}>
                  <span className={styles.catIcon}>
                    <CategoryIcon name={r.categoryIcon} size={26} />
                  </span>
                  <span>
                    <span className={styles.cardTitle}>{r.title}</span>
                    <span className={styles.meta}>
                      {r.categoryName} · {other(r)}
                    </span>
                  </span>
                </Link>
                <div className={styles.cardFoot}>
                  <Badge tone={s.tone} icon={s.icon}>
                    {s.label}
                  </Badge>
                  {rating(r, true)}
                </div>
              </li>
            );
          })}
        </ul>
      </>
    );

  return (
    <>
      <MobileTopBar title="السجل" fallback={homeFor(viewer)} />
      <Page title="السجل" subtitle="الطلبات المنتهية فقط: المكتملة والملغاة والمرفوضة." className={styles.page}>
        <div className={styles.bar}>
          <Tabs items={TABS} value={tab} onChange={(v) => setParams(v === 'all' ? {} : { tab: v }, { replace: true })} label="تصفية السجل" />
          {data && (
            <p className={styles.count}>
              <span className="num">{formatNumber(list.length)}</span> {list.length === 1 ? 'طلب منتهي' : 'طلبات منتهية'}
            </p>
          )}
        </div>
        {body}
        <p className={styles.note}>
          <Info size={16} aria-hidden="true" />
          {viewer === 'provider'
            ? 'التقييم بيضيفه العميل بعد اكتمال الطلب. الطلبات النشطة تجدها في «الطلبات الواردة».'
            : 'التقييم يتم من صفحة تفاصيل الطلب بعد اكتماله. الطلبات النشطة تجدها في «طلباتي».'}
        </p>
      </Page>
    </>
  );
}
