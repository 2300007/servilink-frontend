import { Link } from 'react-router-dom';
import { Briefcase, ClipboardList, ShieldCheck, User } from 'lucide-react';
import Avatar from '../../components/common/Avatar.jsx';
import { ErrorState, SkeletonCards } from '../../components/common/States.jsx';
import { useAsync } from '../../hooks/useAsync.js';
import { getAdminOverview } from '../../services/adminService.js';
import { PATHS, toAdminReview } from '../../routes/paths.js';
import { formatDay, formatNumber, timeAgo } from '../../utils/format.js';
import { cx } from '../../utils/classNames.js';
import { PRIORITY, ReportIcon, ago } from './adminMeta.js';
import a from './Admin.module.css';
import styles from './AdminDashboard.module.css';

// A1 نظرة عامة
export default function AdminDashboardPage() {
  const { data, loading, error } = useAsync(getAdminOverview, []);

  return (
    <div className={a.page}>
      <div className={a.head}>
        <h1>نظرة عامة</h1>
        <p>متابعة صحة المنصة: المستخدمون، الطلبات، والتوثيق الذي ينتظر قرارك.</p>
      </div>
      {loading ? (
        <SkeletonCards count={4} />
      ) : error ? (
        <ErrorState onRetry={() => window.location.reload()} />
      ) : (
        <Overview d={data} />
      )}
    </div>
  );
}

function Overview({ d }) {
  const weekDiff = d.requestsThisWeek - d.requestsLastWeek;
  const max = Math.max(1, ...d.weeks.map((w) => w.count));
  const total = d.weeks.reduce((s, w) => s + w.count, 0);

  return (
    <>
      <div className={styles.kpis}>
        <Kpi icon={User} label="المستخدمون" value={d.users} hint={`+${formatNumber(d.newUsersThisMonth)} هذا الشهر`} good />
        <Kpi icon={Briefcase} label="مقدمو الخدمة" value={d.providers} hint={`${formatNumber(d.verifiedProviders)} موثّق`} />
        <Kpi
          icon={ClipboardList}
          label="طلبات هذا الأسبوع"
          value={d.requestsThisWeek}
          hint={`${weekDiff >= 0 ? '+' : ''}${formatNumber(weekDiff)} عن الأسبوع الماضي`}
          good={weekDiff >= 0}
        />
        <Kpi
          icon={ShieldCheck}
          label="توثيق بانتظار المراجعة"
          value={d.pendingVerifications}
          hint={!d.oldestPendingAt ? 'لا يوجد طلبات' : Date.parse(d.oldestPendingAt) > Date.now() - 864e5 ? 'أقدمها اليوم' : `أقدمها ${timeAgo(d.oldestPendingAt)}`}
          to={PATHS.adminVerifications}
          accent
        />
      </div>

      <div className={styles.row}>
        <section className={cx(a.panel, styles.chartPanel)}>
          <div className={a.panelHead}>
            <div>
              <h2>الطلبات خلال آخر ٨ أسابيع</h2>
              <p>إجمالي {formatNumber(total)} طلب</p>
            </div>
          </div>
          <ol className={styles.bars} aria-label="عدد الطلبات لكل أسبوع">
            {d.weeks.map((w, i) => {
              const label = i === 7 ? w.label : formatDay(w.label);
              return (
                <li key={i} className={cx(styles.bar, i === 7 && styles.barNow)}>
                  <span className={`${styles.barValue} num`}>{formatNumber(w.count)}</span>
                  <span className={styles.barFill} style={{ height: `${Math.max(4, (w.count / max) * 100)}%` }} title={`${label}: ${w.count}`} />
                  <span className={styles.barLabel}>{label}</span>
                </li>
              );
            })}
          </ol>
        </section>

        <section className={a.panel}>
          <div className={a.panelHead}>
            <h2>حالة الطلبات هذا الشهر</h2>
          </div>
          <ul className={styles.mix}>
            {d.statusMix.map((s) => (
              <li key={s.key}>
                <div className={styles.mixTop}>
                  <span>{s.label}</span>
                  <strong className="num">{formatNumber(s.value)}%</strong>
                </div>
                <span className={styles.track}>
                  <span className={cx(styles.fill, styles[s.tone])} style={{ width: `${s.value}%` }} />
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <div className={styles.row}>
        <section className={a.panel}>
          <div className={a.panelHead}>
            <h2>طلبات توثيق بانتظار المراجعة</h2>
            <Link to={PATHS.adminVerifications} className={a.panelLink}>
              عرض الكل
            </Link>
          </div>
          {d.pendingList.length === 0 ? (
            <p className={a.empty}>مفيش طلبات توثيق مستنية مراجعة.</p>
          ) : (
            <div className={a.tableWrap}>
              <table className={a.table}>
                <thead>
                  <tr>
                    <th>مقدم الخدمة</th>
                    <th>التخصص</th>
                    <th>قُدِّم منذ</th>
                    <th>
                      <span className="visually-hidden">إجراء</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {d.pendingList.map((p) => (
                    <tr key={p.id}>
                      <td>
                        <span className={a.who}>
                          <Avatar name={p.name} size={32} />
                          <strong>{p.name}</strong>
                        </span>
                      </td>
                      <td data-label="التخصص">{p.categoryName}</td>
                      <td data-label="قُدِّم منذ" className={a.muted}>
                        {ago(p.submittedAt)}
                      </td>
                      <td>
                        <div className={a.actionsCell}>
                          <Link to={toAdminReview(p.id)} className={a.btnTeal}>
                            مراجعة
                          </Link>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className={a.panel}>
          <div className={a.panelHead}>
            <h2>أحدث البلاغات</h2>
            <Link to={PATHS.adminReports} className={a.panelLink}>
              عرض الكل
            </Link>
          </div>
          {d.latestReports.length === 0 ? (
            <p className={a.empty}>مفيش بلاغات مفتوحة.</p>
          ) : (
            <ul className={styles.reports}>
              {d.latestReports.map((r) => (
                <li key={r.id}>
                  <Link to={`${PATHS.adminReports}?id=${r.id}`} className={styles.report}>
                    <span className={cx(styles.reportIcon, a[PRIORITY[r.priority].tone])}>
                      <ReportIcon size={20} aria-hidden="true" />
                    </span>
                    <span className={styles.reportText}>
                      <strong>{r.reason}</strong>
                      <small>
                        من: {r.reporterRole === 'customer' ? 'عميل' : 'مقدم خدمة'} · {r.context}
                      </small>
                      <small>{timeAgo(r.at)}</small>
                    </span>
                    <span className={cx(a.chip, styles.prio, a[PRIORITY[r.priority].tone])}>{PRIORITY[r.priority].label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}

function Kpi({ icon: Icon, label, value, hint, good, accent, to }) {
  const body = (
    <>
      <div className={styles.kpiTop}>
        <span>{label}</span>
        <span className={styles.kpiIcon} aria-hidden="true">
          <Icon size={20} />
        </span>
      </div>
      <strong className={`${styles.kpiValue} num`}>{formatNumber(value)}</strong>
      <span className={cx(styles.kpiHint, good && styles.kpiGood)}>{hint}</span>
    </>
  );
  return to ? (
    <Link to={to} className={cx(styles.kpi, accent && styles.kpiAccent)}>
      {body}
    </Link>
  ) : (
    <div className={styles.kpi}>{body}</div>
  );
}
