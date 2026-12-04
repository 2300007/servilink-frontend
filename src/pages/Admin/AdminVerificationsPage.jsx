import { Link, useSearchParams } from 'react-router-dom';
import Avatar from '../../components/common/Avatar.jsx';
import Tabs from '../../components/common/Tabs.jsx';
import { ErrorState, SkeletonCards } from '../../components/common/States.jsx';
import { useAsync } from '../../hooks/useAsync.js';
import { listVerifications } from '../../services/adminService.js';
import { toAdminReview } from '../../routes/paths.js';
import { formatDay, formatNumber } from '../../utils/format.js';
import { cx } from '../../utils/classNames.js';
import { VERIFY_STATUS, ago } from './adminMeta.js';
import a from './Admin.module.css';

// A2 طلبات التوثيق: tabs pending / verified / rejected (?tab=)
const TABS = ['pending', 'verified', 'rejected'];

export default function AdminVerificationsPage() {
  const [params, setParams] = useSearchParams();
  const tab = TABS.includes(params.get('tab')) ? params.get('tab') : 'pending';
  const { data, loading, error } = useAsync(() => listVerifications({ status: tab }), [tab]);
  const pending = tab === 'pending';

  return (
    <div className={a.page}>
      <div className={a.head}>
        <h1>طلبات التوثيق</h1>
        <p>راجع مستندات مقدمي الخدمة قبل ما يظهروا كـ«موثّقين» للعملاء.</p>
      </div>

      <Tabs
        label="حالة التوثيق"
        value={tab}
        onChange={(v) => setParams(v === 'pending' ? {} : { tab: v }, { replace: true })}
        items={[
          { value: 'pending', label: 'بانتظار المراجعة', count: data?.counts.pending },
          { value: 'verified', label: 'تم التوثيق' },
          { value: 'rejected', label: 'مرفوض' },
        ]}
      />

      <section className={a.panel}>
        {loading ? (
          <SkeletonCards count={3} lines={2} />
        ) : error ? (
          <ErrorState onRetry={() => setParams(params)} />
        ) : data.items.length === 0 ? (
          <p className={a.empty}>{pending ? 'مفيش طلبات توثيق مستنية مراجعة دلوقتي.' : 'مفيش طلبات في القسم ده.'}</p>
        ) : (
          <div className={a.tableWrap}>
            <table className={a.table}>
              <thead>
                <tr>
                  <th>مقدم الخدمة</th>
                  <th>التخصص</th>
                  <th>المنطقة</th>
                  <th>{pending ? 'المستندات' : 'الحالة'}</th>
                  <th>{pending ? 'قُدِّم منذ' : tab === 'verified' ? 'تاريخ التوثيق' : 'تاريخ الرفض'}</th>
                  <th>
                    <span className="visually-hidden">إجراء</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {data.items.map((p) => {
                  const st = VERIFY_STATUS[p.status];
                  return (
                    <tr key={p.id}>
                      <td>
                        <span className={a.who}>
                          <Avatar name={p.name} size={40} />
                          <span>
                            <strong>{p.name}</strong>
                            <small className="num">{p.phone}</small>
                          </span>
                        </span>
                      </td>
                      <td data-label="التخصص">{p.categoryName}</td>
                      <td data-label="المنطقة">{p.area}</td>
                      {pending ? (
                        <td data-label="المستندات" className="num">
                          {formatNumber(p.documents)} ملفات
                        </td>
                      ) : (
                        <td data-label="الحالة">
                          <span className={cx(a.pill, a[st.tone])}>
                            <st.icon size={16} aria-hidden="true" />
                            &nbsp;{st.label}
                          </span>
                        </td>
                      )}
                      <td data-label={pending ? 'قُدِّم منذ' : 'التاريخ'} className={a.muted}>
                        {pending ? ago(p.submittedAt) : formatDay(p.decidedAt ?? p.submittedAt)}
                      </td>
                      <td>
                        <div className={a.actionsCell}>
                          <Link to={toAdminReview(p.id)} className={pending ? a.btnTeal : a.btnSoft}>
                            {pending ? 'مراجعة' : 'عرض'}
                          </Link>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
