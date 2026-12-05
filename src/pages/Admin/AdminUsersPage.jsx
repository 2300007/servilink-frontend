import { useCallback, useState } from 'react';
import { Link, useOutletContext, useSearchParams } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import Avatar from '../../components/common/Avatar.jsx';
import Button from '../../components/common/Button.jsx';
import Drawer from '../../components/common/Drawer.jsx';
import Modal from '../../components/common/Modal.jsx';
import Stars from '../../components/common/Stars.jsx';
import Tabs from '../../components/common/Tabs.jsx';
import { ErrorState, SkeletonCards } from '../../components/common/States.jsx';
import { useAsync } from '../../hooks/useAsync.js';
import { useToast } from '../../hooks/useToast.js';
import { getUser, listUsers, setUserStatus } from '../../services/adminService.js';
import { toAdminReview, toProvider } from '../../routes/paths.js';
import { formatDay, formatNumber, timeAgo } from '../../utils/format.js';
import { cx } from '../../utils/classNames.js';
import { ROLE, SUSPEND_REASONS, USER_STATUS } from './adminMeta.js';
import a from './Admin.module.css';

// A4 المستخدمون: tabs (?type=), search (?q=), detail drawer (?id=), suspend / reactivate.
const TYPES = ['all', 'customer', 'provider', 'company', 'suspended'];

export default function AdminUsersPage() {
  const [params, setParams] = useSearchParams();
  const type = TYPES.includes(params.get('type')) ? params.get('type') : 'all';
  const q = params.get('q') ?? '';
  const openId = params.get('id');
  const [version, setVersion] = useState(0);
  const { data, loading, error } = useAsync(() => listUsers({ type, q }), [type, q, version]);
  const [action, setAction] = useState(null); // { user, kind: 'suspend' | 'activate' }

  const setParam = (patch) => {
    const next = new URLSearchParams(params);
    Object.entries(patch).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
    setParams(next, { replace: true });
  };
  const clearAction = useCallback(() => setAction(null), []);
  const closeDrawer = useCallback(() => setParam({ id: null }), [params]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className={a.page}>
      <div className={a.head}>
        <h1>المستخدمون</h1>
        <p>كل العملاء ومقدمي الخدمة على المنصة. تقدر توقف أي حساب مخالف.</p>
      </div>

      <Tabs
        label="نوع المستخدم"
        value={type}
        onChange={(v) => setParam({ type: v === 'all' ? null : v })}
        items={[
          { value: 'all', label: 'الكل', count: data?.counts.all },
          { value: 'customer', label: 'العملاء' },
          { value: 'provider', label: 'مقدمو الخدمة' },
          { value: 'company', label: 'الشركات' },
          { value: 'suspended', label: 'موقوفون' },
        ]}
      />

      {q && (
        <p className={a.muted}>
          نتائج البحث عن «{q}»{' '}
          <button type="button" className={a.panelLink} onClick={() => setParam({ q: null })}>
            <X size={14} aria-hidden="true" /> مسح البحث
          </button>
        </p>
      )}

      <section className={a.panel}>
        {loading && !data ? (
          <SkeletonCards count={4} lines={2} />
        ) : error ? (
          <ErrorState onRetry={() => setVersion((n) => n + 1)} />
        ) : data.items.length === 0 ? (
          <p className={a.empty}>
            <Search size={20} aria-hidden="true" /> مفيش مستخدمين مطابقين.
          </p>
        ) : (
          <div className={a.tableWrap}>
            <table className={a.table}>
              <thead>
                <tr>
                  <th>المستخدم</th>
                  <th>النوع</th>
                  <th>انضم في</th>
                  <th>الطلبات</th>
                  <th>الحالة</th>
                  <th>
                    <span className="visually-hidden">إجراءات</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {data.items.map((u) => (
                  <tr key={u.id}>
                    <td>
                      <span className={a.who}>
                        <Avatar name={u.name} size={40} />
                        <span>
                          <strong>{u.name}</strong>
                          <small className="num">{u.contact}</small>
                        </span>
                      </span>
                    </td>
                    <td data-label="النوع">
                      <span className={cx(a.chip, a[ROLE[u.role].tone])}>{ROLE[u.role].label}</span>
                    </td>
                    <td data-label="انضم في" className={a.muted}>
                      {formatDay(u.joinedAt)}
                    </td>
                    <td data-label="الطلبات" className="num">
                      {formatNumber(u.requests)}
                    </td>
                    <td data-label="الحالة">
                      <span className={cx(a.pill, a[USER_STATUS[u.status].tone])}>{USER_STATUS[u.status].label}</span>
                    </td>
                    <td>
                      <div className={a.actionsCell}>
                        <button type="button" className={a.btnSoft} onClick={() => setParam({ id: u.id })}>
                          عرض
                        </button>
                        {u.status === 'suspended' ? (
                          <button type="button" className={a.btnSuccess} onClick={() => setAction({ user: u, kind: 'activate' })}>
                            تفعيل
                          </button>
                        ) : (
                          <button type="button" className={a.btnDanger} onClick={() => setAction({ user: u, kind: 'suspend' })}>
                            إيقاف
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {openId && <UserDrawer id={openId} version={version} onClose={closeDrawer} onAction={setAction} />}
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

function UserDrawer({ id, version, onClose, onAction }) {
  const { data: u, loading, error } = useAsync(() => getUser(id), [id, version]);
  const provider = u?.role === 'provider';

  return (
    <Drawer
      open
      title="تفاصيل المستخدم"
      onClose={onClose}
      footer={
        u && (
          <>
            {provider && u.status === 'pending_verification' && (
              <Button to={toAdminReview(u.id)} variant="secondary">
                مراجعة التوثيق
              </Button>
            )}
            {provider && u.status !== 'pending_verification' && (
              <Button to={toProvider(u.id)} variant="secondary">
                الملف العام
              </Button>
            )}
            {u.status === 'suspended' ? (
              <Button onClick={() => onAction({ user: u, kind: 'activate' })}>تفعيل الحساب</Button>
            ) : (
              <Button variant="destructive" onClick={() => onAction({ user: u, kind: 'suspend' })}>
                إيقاف الحساب
              </Button>
            )}
          </>
        )
      }
    >
      {loading ? (
        <SkeletonCards count={2} lines={2} />
      ) : error ? (
        <ErrorState title="المستخدم غير موجود" />
      ) : (
        <>
          <div className={a.idHead}>
            <Avatar name={u.name} size={56} />
            <div>
              <strong>{u.name}</strong>
              <span className={cx(a.chip, a[ROLE[u.role].tone])}>{ROLE[u.role].label}</span>{' '}
              <span className={cx(a.chip, a[USER_STATUS[u.status].tone])}>{USER_STATUS[u.status].label}</span>
            </div>
          </div>
          {u.status === 'suspended' && u.suspendReason && <p className={a.quote}>سبب الإيقاف: {u.suspendReason}</p>}
          <dl className={a.dl}>
            <dt>رقم الهاتف</dt>
            <dd className="num" dir="ltr">
              {u.phone}
            </dd>
            <dt>البريد</dt>
            <dd dir="ltr">{u.email || '—'}</dd>
            <dt>المنطقة</dt>
            <dd>{u.area || '—'}</dd>
            {provider && (
              <>
                <dt>التخصص</dt>
                <dd>{u.categoryName}</dd>
              </>
            )}
            <dt>انضم في</dt>
            <dd>{formatDay(u.joinedAt)}</dd>
          </dl>
          <div className={a.statRow}>
            <div className={a.stat}>
              <strong className="num">{formatNumber(u.requests)}</strong>
              <span>طلبات</span>
            </div>
            <div className={a.stat}>
              <strong className="num">{formatNumber(u.completed)}</strong>
              <span>مكتملة</span>
            </div>
            <div className={a.stat}>
              <strong className="num">{formatNumber(u.reportsAgainst)}</strong>
              <span>بلاغات ضده</span>
            </div>
          </div>
          {provider && u.rating != null && (
            <div className={a.section}>
              <h3>التقييم</h3>
              <Stars value={u.rating} /> <span className="num">{formatNumber(u.rating)}</span>
            </div>
          )}
          <div className={a.section}>
            <h3>آخر نشاط</h3>
            {u.activity.length === 0 ? (
              <p className={a.muted}>مفيش نشاط لسه.</p>
            ) : (
              <ul className={a.activity}>
                {u.activity.map((x, i) => (
                  <li key={i}>
                    <span>{x.text}</span>
                    <time dateTime={x.at}>{timeAgo(x.at)}</time>
                  </li>
                ))}
              </ul>
            )}
          </div>
          {provider && (
            <Link to={toAdminReview(u.id)} className={a.panelLink}>
              عرض مستندات التوثيق
            </Link>
          )}
        </>
      )}
    </Drawer>
  );
}

// إيقاف (reason required) / تفعيل confirm. Also used by A6.
export function StatusDialog({ action, onClose, onDone }) {
  const toast = useToast();
  const { refreshCounts } = useOutletContext() ?? {};
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const user = action?.user;
  const suspend = action?.kind === 'suspend';
  const close = useCallback(() => {
    setReason('');
    setError('');
    onClose();
  }, [onClose]);

  const submit = async () => {
    if (suspend && !reason) return setError('اختار سبب الإيقاف');
    setBusy(true);
    try {
      await setUserStatus(user.id, { status: suspend ? 'suspended' : 'active', reason });
      toast(suspend ? `تم إيقاف حساب ${user.name}` : `تم تفعيل حساب ${user.name}`);
      refreshCounts?.();
      setReason('');
      onDone();
    } catch (err) {
      toast(err.message || 'تعذّر تنفيذ الإجراء', 'danger');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      open={!!action}
      title={suspend ? `إيقاف حساب ${user?.name ?? ''}؟` : `تفعيل حساب ${user?.name ?? ''}؟`}
      description={
        suspend
          ? 'المستخدم مش هيقدر يسجل دخول أو يستقبل طلبات لحد ما تفعّل الحساب تاني. الطلبات الجارية مش هتتلغي تلقائيًا.'
          : 'المستخدم هيقدر يسجل دخول ويستخدم المنصة تاني فورًا.'
      }
      onClose={close}
      dismissible={!busy}
      footer={
        <>
          <Button variant={suspend ? 'destructive' : 'primary'} loading={busy} onClick={submit}>
            {busy ? 'جارٍ التنفيذ...' : suspend ? 'إيقاف الحساب' : 'تفعيل الحساب'}
          </Button>
          <Button variant="secondary" onClick={close} disabled={busy}>
            إلغاء
          </Button>
        </>
      }
    >
      {suspend && (
        <fieldset className={a.modalBody} style={{ border: 0, padding: 0, margin: 0 }}>
          <legend className={a.muted} style={{ marginBottom: 8 }}>
            سبب الإيقاف
          </legend>
          <div className={a.reasons}>
            {SUSPEND_REASONS.map((r) => (
              <label key={r} className={a.reason}>
                <input
                  type="radio"
                  name="suspend-reason"
                  value={r}
                  checked={reason === r}
                  onChange={() => {
                    setReason(r);
                    setError('');
                  }}
                />
                {r}
              </label>
            ))}
          </div>
          {error && (
            <p className={a.fieldError} role="alert">
              {error}
            </p>
          )}
        </fieldset>
      )}
    </Modal>
  );
}
