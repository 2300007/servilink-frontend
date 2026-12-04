import { useCallback, useState } from 'react';
import { Link, useOutletContext, useSearchParams } from 'react-router-dom';
import Avatar from '../../components/common/Avatar.jsx';
import Button from '../../components/common/Button.jsx';
import Drawer from '../../components/common/Drawer.jsx';
import { ErrorState, SkeletonCards } from '../../components/common/States.jsx';
import TextField from '../../components/forms/TextField.jsx';
import { useAsync } from '../../hooks/useAsync.js';
import { useToast } from '../../hooks/useToast.js';
import { listReports, resolveReport } from '../../services/adminService.js';
import { PATHS } from '../../routes/paths.js';
import { formatNumber, timeAgo } from '../../utils/format.js';
import { cx } from '../../utils/classNames.js';
import { PRIORITY, REPORT_STATUS, ROLE, ReportIcon, USER_STATUS, ago } from './adminMeta.js';
import { StatusDialog } from './AdminUsersPage.jsx';
import a from './Admin.module.css';

// A6 البلاغات: urgent and oldest first; drawer (?id=) with suspend-target and close-as-resolved.
export default function AdminReportsPage() {
  const [params, setParams] = useSearchParams();
  const openId = params.get('id');
  const [version, setVersion] = useState(0);
  const { data, loading, error } = useAsync(listReports, [version]);
  const [action, setAction] = useState(null);
  const clearAction = useCallback(() => setAction(null), []);
  const closeDrawer = useCallback(() => setParams({}, { replace: true }), [setParams]);
  const open = data?.find((r) => r.id === openId);

  return (
    <div className={a.page}>
      <div className={a.head}>
        <h1>البلاغات</h1>
        <p>شكاوى العملاء ومقدمي الخدمة. الأولوية للعاجل والأقدم.</p>
      </div>

      <section className={a.panel}>
        {loading && !data ? (
          <SkeletonCards count={3} lines={2} />
        ) : error ? (
          <ErrorState onRetry={() => setVersion((n) => n + 1)} />
        ) : data.length === 0 ? (
          <p className={a.empty}>مفيش بلاغات.</p>
        ) : (
          <div className={a.tableWrap}>
            <table className={a.table}>
              <thead>
                <tr>
                  <th>البلاغ</th>
                  <th>ضد</th>
                  <th>الأولوية</th>
                  <th>منذ</th>
                  <th>الحالة</th>
                  <th>
                    <span className="visually-hidden">إجراء</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {data.map((r) => {
                  const pr = PRIORITY[r.priority];
                  const st = REPORT_STATUS[r.status];
                  const closed = r.status === 'resolved';
                  return (
                    <tr key={r.id}>
                      <td>
                        <span className={a.who}>
                          <span className={cx(a.chip, a[pr.tone])} style={{ minWidth: 40, height: 40, padding: 0, borderRadius: 12 }}>
                            <ReportIcon size={20} aria-hidden="true" />
                          </span>
                          <span>
                            <strong>{r.reason}</strong>
                            <small style={{ direction: 'rtl', textAlign: 'start' }}>
                              من: {r.reporterName} · {r.context}
                            </small>
                          </span>
                        </span>
                      </td>
                      <td data-label="ضد">{r.targetName}</td>
                      <td data-label="الأولوية">
                        <span className={cx(a.chip, a[pr.tone])} style={{ minWidth: 72, borderRadius: 999 }}>
                          {pr.label}
                        </span>
                      </td>
                      <td data-label="منذ" className={a.muted}>
                        {ago(r.at)}
                      </td>
                      <td data-label="الحالة">
                        <span className={cx(a.pill, a[closed ? 'toneNeutral' : st.tone])} style={{ minWidth: 104 }}>
                          {st.label}
                        </span>
                      </td>
                      <td>
                        <div className={a.actionsCell}>
                          <Button size="sm" variant={closed ? 'secondary' : 'primary'} onClick={() => setParams({ id: r.id }, { replace: true })}>
                            {closed ? 'عرض' : 'مراجعة'}
                          </Button>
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

      {open && (
        <ReportDrawer
          key={open.id}
          report={open}
          onClose={closeDrawer}
          onSuspend={() => setAction({ user: { id: open.targetId, name: open.targetName }, kind: open.targetStatus === 'suspended' ? 'activate' : 'suspend' })}
          onResolved={() => setVersion((n) => n + 1)}
        />
      )}
      <StatusDialog
        action={action}
        onClose={clearAction}
        onDone={() => {
          setAction(null);
          setVersion((n) => n + 1);
        }}
      />
    </div>
  );
}

function ReportDrawer({ report: r, onClose, onSuspend, onResolved }) {
  const toast = useToast();
  const { refreshCounts } = useOutletContext() ?? {};
  const [note, setNote] = useState(r.adminNote ?? '');
  const [busy, setBusy] = useState(false);
  const closed = r.status === 'resolved';
  const pr = PRIORITY[r.priority];
  const suspended = r.targetStatus === 'suspended';

  const resolve = async () => {
    setBusy(true);
    try {
      await resolveReport(r.id, { note });
      toast('تم إغلاق البلاغ كمحلول');
      refreshCounts?.();
      onResolved();
    } catch (err) {
      toast(err.message || 'تعذّر إغلاق البلاغ', 'danger');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Drawer
      open
      title={r.reason}
      subtitle={`${r.context} · ${timeAgo(r.at)}`}
      onClose={onClose}
      footer={
        !closed && (
          <>
            <Button variant={suspended ? 'secondary' : 'destructive'} onClick={onSuspend}>
              {suspended ? 'تفعيل الحساب' : 'إيقاف الحساب المُبلَّغ عنه'}
            </Button>
            <Button loading={busy} onClick={resolve}>
              {busy ? 'جارٍ الإغلاق...' : 'إغلاق كمحلول'}
            </Button>
          </>
        )
      }
    >
      <div>
        <span className={cx(a.chip, a[pr.tone])} style={{ minWidth: 72, borderRadius: 999 }}>
          أولوية {pr.label}
        </span>{' '}
        <span className={cx(a.chip, a[REPORT_STATUS[r.status].tone])} style={{ minWidth: 72, borderRadius: 999 }}>
          {REPORT_STATUS[r.status].label}
        </span>
      </div>

      <div className={a.section}>
        <h3>تفاصيل البلاغ</h3>
        <p className={a.quote}>{r.details || 'المُبلِّغ لم يكتب تفاصيل إضافية.'}</p>
      </div>

      <div className={a.section}>
        <h3>المُبلِّغ</h3>
        <Person name={r.reporterName} role={r.reporterRole} id={r.reporterId} />
      </div>
      <div className={a.section}>
        <h3>المُبلَّغ عنه</h3>
        <Person name={r.targetName} role={r.targetRole} id={r.targetId} status={r.targetStatus} />
        <p className={a.muted} style={{ margin: '8px 0 0', fontSize: 12 }}>
          إجمالي البلاغات ضده: <span className="num">{formatNumber(r.targetReports)}</span>
        </p>
      </div>

      <TextField
        label="ملاحظة الإدارة"
        multiline
        value={note}
        onChange={(e) => setNote(e.target.value)}
        placeholder="إيه اللي اتعمل في البلاغ ده؟"
        readOnly={closed}
      />
    </Drawer>
  );
}

function Person({ name, role, id, status = 'active' }) {
  return (
    <div className={a.who}>
      <Avatar name={name} size={40} />
      <span style={{ flex: 1 }}>
        <strong>{name}</strong>
        <span className={cx(a.chip, a[ROLE[role].tone])} style={{ minWidth: 0, height: 22 }}>
          {ROLE[role].label}
        </span>{' '}
        {status === 'suspended' && (
          <span className={cx(a.chip, a[USER_STATUS.suspended.tone])} style={{ minWidth: 0, height: 22 }}>
            {USER_STATUS.suspended.label}
          </span>
        )}
      </span>
      <Link to={`${PATHS.adminUsers}?id=${id}`} className={a.panelLink}>
        عرض الحساب
      </Link>
    </div>
  );
}
