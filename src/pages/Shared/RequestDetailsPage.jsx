import { useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Check, ChevronDown, CircleCheck, ClipboardList, Clock, Hash, MessageCircle, Play, SearchX, Star, X } from 'lucide-react';
import Page from '../../components/common/Page.jsx';
import Card from '../../components/common/Card.jsx';
import Alert from '../../components/common/Alert.jsx';
import Avatar from '../../components/common/Avatar.jsx';
import Badge from '../../components/common/Badge.jsx';
import Button from '../../components/common/Button.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import StatusBadge from '../../components/common/StatusBadge.jsx';
import Stars from '../../components/common/Stars.jsx';
import VerifiedBadge from '../../components/common/VerifiedBadge.jsx';
import { ConfirmDialog } from '../../components/common/Modal.jsx';
import { ErrorState, SkeletonCards } from '../../components/common/States.jsx';
import MobileTopBar from '../../components/navigation/MobileTopBar.jsx';
import Timeline from '../../components/requests/Timeline.jsx';
import DeclineSheet from '../../components/requests/DeclineSheet.jsx';
import CompletionDialog from '../../components/requests/CompletionDialog.jsx';
import RequestEventCard from '../../components/requests/RequestEventCard.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { useAsync } from '../../hooks/useAsync.js';
import { useToast } from '../../hooks/useToast.js';
import { acceptRequest, cancelRequest, confirmCompletion, getRequest, rejectRequest, startRequest } from '../../services/requestService.js';
import { PATHS, homeFor, toMessages, toProvider, toRateRequest, toRequest } from '../../routes/paths.js';
import { formatDate, formatDay, formatNumber } from '../../utils/format.js';
import { TIME_LABELS } from '../../utils/requestStatus.js';
import { cx } from '../../utils/classNames.js';
import styles from './RequestDetails.module.css';

/*
 * 13 Request Details (customer) / provider variant / M26, M42
 * + States: Provider confirms completion, Completed (rate now), Already rated
 * + 24/24b Request Accepted and 25/25b Service Completed via ?view=accepted|completed.
 */
export default function RequestDetailsPage() {
  const { requestId } = useParams();
  const { user } = useAuth();
  const viewer = user.role; // customer | provider
  const navigate = useNavigate();
  const toast = useToast();
  const [params, setParams] = useSearchParams();
  const [version, setVersion] = useState(0);
  const { data: r, loading, error } = useAsync(() => getRequest(requestId), [requestId, version]);
  const [dialog, setDialog] = useState(null); // decline | complete | cancel
  const [busy, setBusy] = useState(false);

  const listPath = viewer === 'provider' ? PATHS.incomingRequests : PATHS.myRequests;
  const listLabel = viewer === 'provider' ? 'الطلبات الواردة' : 'طلباتي';

  const run = async (fn, { message, view } = {}) => {
    setBusy(true);
    try {
      await fn();
      setDialog(null);
      if (message) toast(message);
      setVersion((v) => v + 1);
      if (view) setParams({ view }, { replace: true });
    } catch (err) {
      toast(err?.message || 'تعذّر تنفيذ الإجراء، حاول مرة أخرى', 'danger');
    } finally {
      setBusy(false);
    }
  };

  if (error?.status === 404 || (!loading && !error && !r)) {
    return (
      <Page>
        <Card>
          <EmptyState icon={SearchX} title="الطلب غير موجود" text="ممكن يكون الرابط غلط أو الطلب مش تبعك.">
            <Button to={listPath}>ارجع لـ{listLabel}</Button>
          </EmptyState>
        </Card>
      </Page>
    );
  }
  if (error) return <Page><ErrorState onRetry={() => setVersion((v) => v + 1)} /></Page>;
  if (loading && !r) return <Page><SkeletonCards count={3} lines={4} /></Page>;

  const other = viewer === 'customer' ? r.providerName : r.customerName;
  const chatPath = r.conversationId ? toMessages(viewer, r.conversationId) : null;

  // ---- 24 / 25 event screens ----
  const view = params.get('view');
  if ((view === 'accepted' && ['accepted', 'in_progress'].includes(r.status)) || (view === 'completed' && r.status === 'completed')) {
    return (
      <>
        <MobileTopBar title={view === 'accepted' ? 'تم قبول الطلب' : 'تمت الخدمة'} onBack={() => setParams({}, { replace: true })} />
        <Page>
          <RequestEventCard
            kind={view}
            request={r}
            viewer={viewer}
            primary={
              view === 'completed' && viewer === 'customer' && !r.rating ? (
                <Button to={toRateRequest(r.id)} size="lg">
                  قيّم الخدمة
                </Button>
              ) : (
                <Button size="lg" onClick={() => setParams({}, { replace: true })}>
                  عرض تفاصيل الطلب
                </Button>
              )
            }
            secondary={
              view === 'completed' ? (
                <Button to={homeFor(viewer)} variant="secondary" size="lg">
                  العودة للرئيسية
                </Button>
              ) : (
                chatPath && (
                  <Button to={chatPath} variant="secondary" size="lg">
                    <MessageCircle size={18} aria-hidden="true" />
                    فتح المحادثة
                  </Button>
                )
              )
            }
          />
        </Page>
      </>
    );
  }

  const isActive = ['accepted', 'in_progress', 'awaiting_confirmation'].includes(r.status);
  const myConfirmed = viewer === 'customer' ? r.customerConfirmedAt : r.providerConfirmedAt;
  const showCompletion = isActive || r.status === 'completed';

  return (
    <>
      <MobileTopBar title="تفاصيل الطلب" fallback={listPath} />
      <Page crumbs={[{ label: listLabel, to: listPath }, { label: 'تفاصيل الطلب' }]}>
        <header className={styles.head}>
          <h1 className={styles.title}>{r.title}</h1>
          <div className={styles.badges}>
            <Badge tone="progress" icon={ClipboardList}>
              طلب خدمة
            </Badge>
            <StatusBadge status={r.status} />
            <span className={styles.number}>
              رقم الطلب <span className="num">#{r.number}</span>
            </span>
          </div>
        </header>

        <div className={styles.layout}>
          <div className={styles.main}>
            {/* Provider: respond to a new request */}
            {viewer === 'provider' && r.status === 'pending' && (
              <Card title="طلب جديد بانتظار ردك" className={styles.respond}>
                <p className={styles.muted}>راجع التفاصيل ورد على العميل. القبول معناه إنك هتتواصل معه لتأكيد الموعد.</p>
                <div className={styles.actionRow}>
                  <Button variant="cta" size="lg" loading={busy} onClick={() => run(() => acceptRequest(r.id), { message: 'تم قبول الطلب', view: 'accepted' })}>
                    <Check size={18} aria-hidden="true" />
                    قبول الطلب
                  </Button>
                  <Button variant="secondary" size="lg" onClick={() => setDialog('decline')}>
                    <X size={18} aria-hidden="true" />
                    اعتذار
                  </Button>
                </div>
              </Card>
            )}

            {r.status === 'rejected' && (
              <Alert tone="danger" title={viewer === 'customer' ? 'اعتذر مقدم الخدمة عن الطلب' : 'اعتذرت عن هذا الطلب'}>
                {r.rejectReason || 'بدون سبب.'}
                {viewer === 'customer' && ' تقدر تطلب الخدمة من مقدم خدمة تاني.'}
              </Alert>
            )}
            {r.status === 'cancelled' && (
              <Alert tone="info" title="تم إلغاء الطلب">
                {r.cancelReason || 'ألغى العميل الطلب.'}
              </Alert>
            )}

            <Card title="مراحل الطلب">
              <Timeline steps={buildSteps(r)} />
            </Card>

            {showCompletion && (
              <Card title="تأكيد إتمام الخدمة">
                <ul className={styles.confirmations}>
                  <ConfirmRow label={viewer === 'provider' ? 'مقدم الخدمة (أنت)' : 'مقدم الخدمة'} at={r.providerConfirmedAt} />
                  <ConfirmRow label={viewer === 'customer' ? 'العميل (أنت)' : 'العميل'} at={r.customerConfirmedAt} />
                </ul>
                <div className={styles.actionRow}>
                  {r.status === 'completed' ? (
                    viewer === 'customer' &&
                    (r.rating ? (
                      <p className={styles.yourRating}>
                        تقييمك: <Stars value={r.rating.stars} /> <span className="num">{r.rating.stars} / 5</span>
                      </p>
                    ) : (
                      <>
                        <Button to={toRateRequest(r.id)} variant="cta" size="lg">
                          <Star size={18} aria-hidden="true" />
                          قيّم الخدمة
                        </Button>
                        <span className={styles.muted}>التقييم متاح مرة واحدة لكل طلب مكتمل.</span>
                      </>
                    ))
                  ) : myConfirmed ? (
                    <span className={styles.muted}>أكّدت الإتمام. بانتظار تأكيد {viewer === 'customer' ? 'مقدم الخدمة' : 'العميل'}.</span>
                  ) : (
                    <>
                      {viewer === 'provider' && r.status === 'accepted' && (
                        <Button variant="secondary" size="lg" loading={busy} onClick={() => run(() => startRequest(r.id), { message: 'تم تحديث الحالة إلى «قيد التنفيذ»' })}>
                          <Play size={18} aria-hidden="true" className="icon-directional" />
                          بدء التنفيذ
                        </Button>
                      )}
                      <Button variant="cta" size="lg" onClick={() => setDialog('complete')}>
                        <Check size={18} aria-hidden="true" />
                        تأكيد إتمام الخدمة
                      </Button>
                      <span className={styles.muted}>{viewer === 'customer' ? 'أكّد فقط إذا تمت الخدمة فعلًا.' : 'أكّد بعد الانتهاء من تنفيذ الخدمة.'}</span>
                    </>
                  )}
                </div>
              </Card>
            )}

            <Card title="تفاصيل الطلب">
              <dl className={styles.facts}>
                <Fact label="الخدمة" value={r.service || r.title} />
                <Fact label="التصنيف" value={r.categoryName} />
                <Fact
                  label={r.scheduledAt ? 'الموعد المؤكد' : 'الموعد المفضل'}
                  value={
                    r.scheduledAt || r.preferredDate ? (
                      <span className="num">
                        {formatDate(r.scheduledAt ?? r.preferredDate, 'ar', { weekday: 'long', day: 'numeric', month: 'long' })}
                        {r.preferredTime && ` · ${TIME_LABELS[r.preferredTime]}`}
                      </span>
                    ) : (
                      '—'
                    )
                  }
                />
                <Fact label="المنطقة" value={[r.area, r.address].filter(Boolean).join('، ') || '—'} />
                <Fact label="رقم الطلب" value={<span className="num">#{r.number}</span>} />
                <Fact label="تاريخ الإنشاء" value={<span className="num">{formatDay(r.createdAt)}</span>} />
                <Fact label="وصف المشكلة" value={r.description} full />
                {r.photos?.length > 0 && <Fact label="الصور المرفقة" value={`${formatNumber(r.photos.length)} صور`} full />}
              </dl>
            </Card>

            {viewer === 'customer' && r.status === 'pending' && (
              <div>
                <Button variant="ghost" className={styles.cancel} onClick={() => setDialog('cancel')}>
                  إلغاء الطلب
                </Button>
              </div>
            )}
          </div>

          <aside className={styles.side}>
            <Card title={viewer === 'customer' ? 'مقدم الخدمة' : 'العميل'}>
              <div className={styles.person}>
                <Avatar name={other} size={64} />
                <div>
                  <p className={styles.personName}>
                    {viewer === 'customer' ? <Link to={toProvider(r.providerId)}>{other}</Link> : other}
                    {viewer === 'customer' && r.providerVerified && <VerifiedBadge size={18} />}
                  </p>
                  <p className={styles.muted}>{viewer === 'customer' ? `${r.categoryName} · ${r.providerArea}` : r.area}</p>
                </div>
              </div>
              {viewer === 'customer' && <p className={styles.hint}>اضغط على الاسم لعرض الملف الشخصي.</p>}
              {viewer === 'provider' && isActive && r.customerPhone && (
                <p className={styles.hint}>
                  هاتف العميل: <span dir="ltr" className="num">{r.customerPhone}</span>
                </p>
              )}
              {chatPath && (
                <Button to={chatPath} variant="secondary">
                  <MessageCircle size={18} aria-hidden="true" />
                  راسل
                </Button>
              )}
            </Card>

            {r.related?.length > 0 && (
              <Card title="الطلبات المرتبطة بالمحادثة">
                <ul className={styles.related}>
                  {r.related.map((x, i) => (
                    <RelatedItem key={x.id} item={x} index={r.related.length - i} current={x.id === r.id} viewer={viewer} />
                  ))}
                </ul>
                <p className={styles.hint}>الاتفاق في الرسائل لا يغيّر حالة الطلب. الحالة تتغير من هذه الصفحة فقط.</p>
                {chatPath && (
                  <Link to={chatPath} className={styles.textLink}>
                    فتح المحادثة
                  </Link>
                )}
              </Card>
            )}
          </aside>
        </div>
      </Page>

      <DeclineSheet
        open={dialog === 'decline'}
        busy={busy}
        onClose={() => setDialog(null)}
        onConfirm={(reason) => run(() => rejectRequest(r.id, { reason }), { message: 'تم إرسال الاعتذار للعميل' })}
      />
      <CompletionDialog
        open={dialog === 'complete'}
        busy={busy}
        request={r}
        viewer={viewer}
        onClose={() => setDialog(null)}
        onConfirm={() =>
          run(() => confirmCompletion(r.id), {
            message: 'تم تأكيد الإتمام',
            view: (viewer === 'customer' ? r.providerConfirmedAt : r.customerConfirmedAt) ? 'completed' : undefined,
          })
        }
      />
      <ConfirmDialog
        open={dialog === 'cancel'}
        title="إلغاء الطلب؟"
        description="هيتلغي الطلب ومقدم الخدمة مش هيقدر يقبله. تقدر تبعت طلب جديد في أي وقت."
        confirmLabel="إلغاء الطلب"
        cancelLabel="رجوع"
        onCancel={() => setDialog(null)}
        onConfirm={() => run(() => cancelRequest(r.id), { message: 'تم إلغاء الطلب' }).then(() => navigate(PATHS.customerHistory))}
      />
    </>
  );
}

// «مراحل الطلب»: sent → reply → accepted/time → in progress → awaiting both → completed.
function buildSteps(r) {
  const at = (s) => r.history?.find((h) => h.status === s)?.at;
  const date = (v) => (v ? `تاريخ: ${formatDay(v)}` : 'تاريخ: —');
  if (r.status === 'rejected' || r.status === 'cancelled') {
    return [
      { title: 'تم إرسال الطلب', note: date(r.createdAt), state: 'done' },
      { title: r.status === 'rejected' ? 'اعتذر مقدم الخدمة' : 'تم إلغاء الطلب', note: date(at(r.status)), state: 'failed' },
    ];
  }
  const steps = [
    { title: 'تم إرسال الطلب', note: date(r.createdAt) },
    { title: 'بانتظار رد مقدم الخدمة', note: r.status === 'pending' ? 'المرحلة الحالية' : date(at('accepted')) },
    { title: 'تم قبول الطلب / تم تأكيد الموعد', note: r.scheduledAt ? `الموعد: ${formatDay(r.scheduledAt)}` : 'الموعد: —' },
    { title: 'قيد تنفيذ الخدمة', note: date(at('in_progress')) },
    { title: 'بانتظار تأكيد إتمام الخدمة', note: 'يؤكد كل من مقدم الخدمة والعميل' },
    { title: 'مكتمل', note: r.completedAt ? date(r.completedAt) : 'بعد تأكيد الطرفين' },
  ];
  // Step i is done when the request has moved past it. "sent" is always done.
  const doneUpTo = { pending: 1, accepted: 3, in_progress: 4, awaiting_confirmation: 4, completed: 6 }[r.status];
  return steps.map((s, i) => ({ ...s, state: i < doneUpTo ? 'done' : i === doneUpTo ? 'current' : 'todo' }));
}

function ConfirmRow({ label, at }) {
  return (
    <li className={cx(styles.confirmRow, at && styles.confirmed)}>
      <span className={styles.confirmIcon} aria-hidden="true">
        {at ? <CircleCheck size={20} /> : <Clock size={20} />}
      </span>
      <span>
        <span className={styles.confirmLabel}>{label}</span>
        <span className={styles.muted}>{at ? `أكّد إتمام الخدمة · تاريخ: ${formatDay(at)}` : 'لم يؤكد بعد'}</span>
      </span>
    </li>
  );
}

function Fact({ label, value, full }) {
  return (
    <div className={cx(styles.fact, full && styles.factFull)}>
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}

function RelatedItem({ item, index, current, viewer }) {
  const [open, setOpen] = useState(current);
  return (
    <li className={cx(styles.relatedItem, open && styles.relatedOpen)}>
      <button type="button" className={styles.relatedHead} aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <span>
          طلب <span className="num">{formatNumber(index)}</span> · {item.title}
        </span>
        {!open && <StatusBadge status={item.status} />}
        <ChevronDown size={18} className={styles.chev} aria-hidden="true" />
      </button>
      {open && (
        <div className={styles.relatedBody}>
          <StatusBadge status={item.status} />
          <p className={styles.muted}>
            <Hash size={12} aria-hidden="true" /> رقم الطلب <span className="num">#{item.number}</span> · تاريخ الإرسال{' '}
            <span className="num">{formatDay(item.createdAt)}</span>
          </p>
          {!current && (
            <Link to={toRequest(item.id, viewer)} className={styles.textLink}>
              عرض الطلب <ArrowLeft size={14} className="icon-directional" aria-hidden="true" />
            </Link>
          )}
        </div>
      )}
    </li>
  );
}
