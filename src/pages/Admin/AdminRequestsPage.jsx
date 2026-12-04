import { useCallback, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { X } from 'lucide-react';
import Alert from '../../components/common/Alert.jsx';
import Button from '../../components/common/Button.jsx';
import Drawer from '../../components/common/Drawer.jsx';
import Modal from '../../components/common/Modal.jsx';
import StatusBadge from '../../components/common/StatusBadge.jsx';
import Tabs from '../../components/common/Tabs.jsx';
import { ErrorState, SkeletonCards } from '../../components/common/States.jsx';
import TextField from '../../components/forms/TextField.jsx';
import { useAsync } from '../../hooks/useAsync.js';
import { useToast } from '../../hooks/useToast.js';
import { cancelRequestAsAdmin, getAdminRequest, listAllRequests } from '../../services/adminService.js';
import { ACTIVE_STATUSES, REQUEST_STATUS, TIME_LABELS } from '../../utils/requestStatus.js';
import { formatDay, formatNumber, timeAgo } from '../../utils/format.js';
import a from './Admin.module.css';

// A5 كل الطلبات: tabs (?tab=), search (?q= from the top bar), detail drawer (?id=), admin cancel.
const TABS = ['all', 'pending', 'accepted', 'rejected'];
const shortDate = (iso) => {
  const days = (Date.now() - Date.parse(iso)) / 864e5;
  return days < 1 ? 'اليوم' : days < 2 ? 'أمس' : formatDay(iso);
};

export default function AdminRequestsPage() {
  const [params, setParams] = useSearchParams();
  const tab = TABS.includes(params.get('tab')) ? params.get('tab') : 'all';
  const q = params.get('q') ?? '';
  const openId = params.get('id');
  const [version, setVersion] = useState(0);
  const { data, loading, error } = useAsync(() => listAllRequests({ tab, q }), [tab, q, version]);

  const setParam = (patch) => {
    const next = new URLSearchParams(params);
    Object.entries(patch).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
    setParams(next, { replace: true });
  };
  const closeDrawer = useCallback(() => setParam({ id: null }), [params]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className={a.page}>
      <div className={a.head}>
        <h1>كل الطلبات</h1>
        <p>متابعة كل الطلبات بين العملاء ومقدمي الخدمة، والتدخل لو فيه مشكلة.</p>
      </div>

      <Tabs
        label="حالة الطلب"
        value={tab}
        onChange={(v) => setParam({ tab: v === 'all' ? null : v })}
        items={[
          { value: 'all', label: 'الكل' },
          { value: 'pending', label: 'بانتظار الرد' },
          { value: 'accepted', label: 'تم القبول' },
          { value: 'rejected', label: 'تم الرفض' },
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
          <p className={a.empty}>مفيش طلبات في القسم ده.</p>
        ) : (
          <div className={a.tableWrap}>
            <table className={a.table}>
              <thead>
                <tr>
                  <th>رقم الطلب</th>
                  <th>الخدمة</th>
                  <th>العميل</th>
                  <th>مقدم الخدمة</th>
                  <th>التاريخ</th>
                  <th>الحالة</th>
                  <th>
                    <span className="visually-hidden">إجراء</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {data.items.map((r) => (
                  <tr key={r.id}>
                    <td>
                      <strong className="num" style={{ color: 'var(--color-primary)' }}>
                        #{r.number}
                      </strong>
                    </td>
                    <td data-label="الخدمة">{r.title}</td>
                    <td data-label="العميل">{r.customerName}</td>
                    <td data-label="مقدم الخدمة">{r.providerName}</td>
                    <td data-label="التاريخ" className={a.muted}>
                      {shortDate(r.createdAt)}
                    </td>
                    <td data-label="الحالة">
                      <StatusBadge status={r.status} />
                    </td>
                    <td>
                      <div className={a.actionsCell}>
                        <button type="button" className={a.btnSoft} onClick={() => setParam({ id: r.id })}>
                          عرض
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {openId && <RequestDrawer id={openId} onClose={closeDrawer} onChanged={() => setVersion((n) => n + 1)} />}
    </div>
  );
}

function RequestDrawer({ id, onClose, onChanged }) {
  const toast = useToast();
  const [version, setVersion] = useState(0);
  const { data: r, loading, error } = useAsync(() => getAdminRequest(id), [id, version]);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [reason, setReason] = useState('');
  const [reasonError, setReasonError] = useState('');
  const [busy, setBusy] = useState(false);
  const closeCancel = useCallback(() => setCancelOpen(false), []);
  const canCancel = r && ACTIVE_STATUSES.includes(r.status);

  const submitCancel = async () => {
    if (!reason.trim()) return setReasonError('اكتب سبب الإلغاء، هيوصل للطرفين.');
    setBusy(true);
    try {
      await cancelRequestAsAdmin(id, { reason });
      toast(`تم إلغاء الطلب #${r.number} وإبلاغ الطرفين`);
      setCancelOpen(false);
      setReason('');
      setVersion((n) => n + 1);
      onChanged();
    } catch (err) {
      toast(err.message || 'تعذّر إلغاء الطلب', 'danger');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Drawer
      open
      title={r ? `طلب #${r.number}` : 'تفاصيل الطلب'}
      subtitle={r ? `اتعمل ${timeAgo(r.createdAt)}` : undefined}
      onClose={onClose}
      footer={
        canCancel && (
          <Button variant="destructive" onClick={() => setCancelOpen(true)}>
            إلغاء الطلب
          </Button>
        )
      }
    >
      {loading && !r ? (
        <SkeletonCards count={2} lines={2} />
      ) : error ? (
        <ErrorState title="الطلب غير موجود" />
      ) : (
        <>
          <div>
            <StatusBadge status={r.status} />
            <h3 style={{ margin: '12px 0 4px', fontSize: 18 }}>{r.title}</h3>
            <p className={a.muted} style={{ margin: 0 }}>
              {r.categoryName}
            </p>
          </div>
          {r.status === 'cancelled' && r.cancelReason && (
            <Alert tone="danger" title={r.cancelledBy === 'admin' ? 'ألغته الإدارة' : 'سبب الإلغاء'}>
              {r.cancelReason}
            </Alert>
          )}
          {r.status === 'rejected' && r.rejectReason && <Alert tone="danger" title="سبب الرفض">{r.rejectReason}</Alert>}
          {r.reports > 0 && <Alert tone="info">على الطلب ده {formatNumber(r.reports)} بلاغ.</Alert>}
          <dl className={a.dl}>
            <dt>العميل</dt>
            <dd>{r.customerName}</dd>
            <dt>مقدم الخدمة</dt>
            <dd>{r.providerName}</dd>
            <dt>المنطقة</dt>
            <dd>{[r.area, r.address].filter(Boolean).join(' · ')}</dd>
            <dt>الموعد المفضل</dt>
            <dd>
              {r.preferredDate ? formatDay(r.preferredDate) : '—'} {TIME_LABELS[r.preferredTime] ?? ''}
            </dd>
          </dl>
          {r.description && (
            <div className={a.section}>
              <h3>وصف المشكلة</h3>
              <p className={a.quote}>{r.description}</p>
            </div>
          )}
          <div className={a.section}>
            <h3>سجل الحالة</h3>
            <ul className={a.activity}>
              {[...(r.history ?? [])].reverse().map((h, i) => (
                <li key={i}>
                  <span>{REQUEST_STATUS[h.status]?.label ?? h.status}</span>
                  <time dateTime={h.at}>{timeAgo(h.at)}</time>
                </li>
              ))}
            </ul>
          </div>
        </>
      )}

      <Modal
        open={cancelOpen}
        title={`إلغاء الطلب #${r?.number ?? ''}؟`}
        description="الإلغاء نهائي، والعميل ومقدم الخدمة هيوصلهم إشعار بالسبب."
        onClose={closeCancel}
        dismissible={!busy}
        footer={
          <>
            <Button variant="destructive" loading={busy} onClick={submitCancel}>
              {busy ? 'جارٍ الإلغاء...' : 'تأكيد الإلغاء'}
            </Button>
            <Button variant="secondary" onClick={closeCancel} disabled={busy}>
              رجوع
            </Button>
          </>
        }
      >
        <TextField
          label="سبب الإلغاء"
          required
          multiline
          value={reason}
          error={reasonError}
          onChange={(e) => {
            setReason(e.target.value);
            setReasonError('');
          }}
          placeholder="مثال: بلاغ احتيال مؤكد من العميل."
        />
      </Modal>
    </Drawer>
  );
}
