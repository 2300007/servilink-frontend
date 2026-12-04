import { useCallback, useState } from 'react';
import { Link, useNavigate, useOutletContext, useParams } from 'react-router-dom';
import { ArrowRight, Eye, FileText, IdCard, ShieldCheck } from 'lucide-react';
import Alert from '../../components/common/Alert.jsx';
import Avatar from '../../components/common/Avatar.jsx';
import Button from '../../components/common/Button.jsx';
import Modal from '../../components/common/Modal.jsx';
import { ErrorState, SkeletonCards } from '../../components/common/States.jsx';
import Checkbox from '../../components/forms/Checkbox.jsx';
import TextField from '../../components/forms/TextField.jsx';
import { useAsync } from '../../hooks/useAsync.js';
import { useToast } from '../../hooks/useToast.js';
import { decideVerification, getVerificationReview } from '../../services/adminService.js';
import { PATHS } from '../../routes/paths.js';
import { formatDate, formatNumber } from '../../utils/format.js';
import { cx } from '../../utils/classNames.js';
import { VERIFY_STATUS } from './adminMeta.js';
import a from './Admin.module.css';
import styles from './AdminReview.module.css';

// A3 مراجعة توثيق: documents, checklist, internal note, approve / reject with a reason the provider reads (21).
const CHECKLIST = ['الاسم مطابق لبطاقة الهوية', 'صورة البطاقة واضحة وكاملة', 'البطاقة سارية', 'الشهادة باسم نفس الشخص'];
const QUICK_REASONS = ['صورة البطاقة غير واضحة', 'الاسم غير مطابق للبطاقة', 'البطاقة منتهية الصلاحية', 'الشهادة غير مقروءة'];

export default function AdminVerificationReviewPage() {
  const { providerId } = useParams();
  const [reload, setReload] = useState(0);
  const { data, loading, error } = useAsync(() => getVerificationReview(providerId), [providerId, reload]);

  return (
    <div className={a.page}>
      <div className={a.head}>
        <Link to={PATHS.adminVerifications} className={a.backLink}>
          <ArrowRight size={18} aria-hidden="true" />
          طلبات التوثيق
        </Link>
        <h1>مراجعة توثيق{data ? `: ${data.name}` : ''}</h1>
      </div>
      {loading ? (
        <SkeletonCards count={2} />
      ) : error ? (
        <ErrorState title={error.status === 404 ? 'الطلب غير موجود' : undefined} onRetry={() => setReload((n) => n + 1)} />
      ) : (
        <Review d={data} />
      )}
    </div>
  );
}

function Review({ d }) {
  const toast = useToast();
  const navigate = useNavigate();
  const { refreshCounts } = useOutletContext() ?? {};
  const [checks, setChecks] = useState(() => CHECKLIST.map(() => false));
  const [note, setNote] = useState(d.adminNote);
  const [viewing, setViewing] = useState(null);
  const [rejectOpen, setRejectOpen] = useState(false);
  const [reason, setReason] = useState('');
  const [reasonError, setReasonError] = useState('');
  const [checkError, setCheckError] = useState('');
  const [busy, setBusy] = useState(null);
  const closeView = useCallback(() => setViewing(null), []);
  const closeReject = useCallback(() => setRejectOpen(false), []);
  const pending = d.status === 'pending';
  const st = VERIFY_STATUS[d.status];

  const decide = async (decision) => {
    if (decision === 'approve' && !checks.every(Boolean)) {
      setCheckError('راجع كل بنود قائمة التحقق قبل التوثيق.');
      return;
    }
    if (decision === 'reject' && !reason.trim()) {
      setReasonError('اكتب سبب الرفض عشان مقدم الخدمة يعرف يصلّح إيه.');
      return;
    }
    setBusy(decision);
    try {
      await decideVerification(d.id, { decision, reason, note });
      refreshCounts?.();
      toast(decision === 'approve' ? `تم توثيق ${d.name}` : 'تم رفض الطلب وإبلاغ مقدم الخدمة');
      navigate(`${PATHS.adminVerifications}?tab=${decision === 'approve' ? 'verified' : 'rejected'}`);
    } catch (err) {
      toast(err.message || 'تعذّر حفظ القرار', 'danger');
      setBusy(null);
    }
  };

  return (
    <>
      <div className={styles.grid}>
        <div className={styles.side}>
          <section className={cx(a.panel, styles.profile)}>
            <Avatar name={d.name} size={80} />
            <h2>{d.name}</h2>
            <p className={a.muted}>
              {d.categoryName} · {d.area}
            </p>
            <span className={cx(a.pill, a[st.tone])}>
              <st.icon size={16} aria-hidden="true" />
              &nbsp;{st.label}
            </span>
            <dl className={cx(a.dl, styles.facts)}>
              <dt>رقم الهاتف</dt>
              <dd className="num" dir="ltr">
                {d.phone}
              </dd>
              <dt>البريد</dt>
              <dd dir="ltr">{d.email || '—'}</dd>
              <dt>تاريخ التسجيل</dt>
              <dd>{formatDate(d.joinedAt, 'ar', { day: 'numeric', month: 'long', year: 'numeric' })}</dd>
              <dt>سنوات الخبرة</dt>
              <dd>{formatNumber(d.experience ?? 0)} سنوات</dd>
            </dl>
          </section>

          {pending && (
            <section className={a.panel}>
              <div className={a.panelHead}>
                <h2>قائمة التحقق</h2>
              </div>
              <div className={styles.checks}>
                {CHECKLIST.map((label, i) => (
                  <Checkbox
                    key={label}
                    label={label}
                    checked={checks[i]}
                    onChange={(e) => {
                      setCheckError('');
                      setChecks((c) => c.map((v, k) => (k === i ? e.target.checked : v)));
                    }}
                  />
                ))}
              </div>
              {checkError && (
                <p className={a.fieldError} role="alert">
                  {checkError}
                </p>
              )}
            </section>
          )}
        </div>

        <div className={styles.main}>
          {d.status === 'rejected' && d.rejectReason && (
            <Alert tone="danger" title="سبب الرفض المرسل لمقدم الخدمة">
              {d.rejectReason}
            </Alert>
          )}
          <section className={a.panel}>
            <div className={a.panelHead}>
              <div>
                <h2>المستندات المرفوعة</h2>
                <p>اضغط على أي مستند لعرضه بالحجم الكامل.</p>
              </div>
            </div>
            {d.docs.length === 0 ? (
              <p className={a.empty}>لم يرفع مقدم الخدمة أي مستندات.</p>
            ) : (
              <div className={styles.docs}>
                {d.docs.map((doc) => {
                  const pdf = doc.type === 'application/pdf';
                  return (
                    <button key={doc.key} type="button" className={styles.doc} onClick={() => setViewing(doc)}>
                      <span className={cx(styles.thumb, pdf && styles.thumbPdf)}>
                        {pdf ? <FileText size={22} aria-hidden="true" /> : <IdCard size={22} aria-hidden="true" />}
                      </span>
                      <span className={styles.docMeta}>
                        <strong>{doc.label}</strong>
                        <small dir="ltr">{pdf ? 'PDF' : 'JPG'} · {doc.name}</small>
                      </span>
                      <span className={styles.docView}>
                        <Eye size={18} aria-hidden="true" />
                        عرض
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </section>

          <section className={a.panel}>
            <TextField
              label="ملاحظة داخلية (لا تظهر لمقدم الخدمة)"
              multiline
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="اكتب ملاحظة لزملائك في فريق الإدارة..."
              readOnly={!pending}
            />
          </section>
        </div>
      </div>

      {pending && (
        <section className={cx(a.panel, styles.decision)}>
          <p className={a.muted}>القرار يُرسل إشعارًا لمقدم الخدمة فورًا.</p>
          <div className={styles.decisionBtns}>
            <button type="button" className={styles.rejectBtn} onClick={() => setRejectOpen(true)} disabled={!!busy}>
              رفض
            </button>
            <button type="button" className={styles.approveBtn} onClick={() => decide('approve')} disabled={!!busy} aria-busy={busy === 'approve' || undefined}>
              <ShieldCheck size={20} aria-hidden="true" />
              {busy === 'approve' ? 'جارٍ التوثيق...' : 'قبول وتوثيق'}
            </button>
          </div>
        </section>
      )}

      <Modal open={!!viewing} title={viewing?.label} description={viewing?.name} onClose={closeView}>
        {viewing && (
          <div className={cx(styles.preview, viewing.type === 'application/pdf' && styles.thumbPdf)}>
            {viewing.type === 'application/pdf' ? <FileText size={56} aria-hidden="true" /> : <IdCard size={56} aria-hidden="true" />}
            <span>معاينة المستند تظهر هنا بعد ربط التخزين.</span>
          </div>
        )}
      </Modal>

      <Modal
        open={rejectOpen}
        title="رفض طلب التوثيق"
        description="السبب ده هيظهر لمقدم الخدمة في صفحة حالة التوثيق عشان يصلّحه ويرفع تاني."
        onClose={closeReject}
        footer={
          <>
            <Button variant="destructive" loading={busy === 'reject'} onClick={() => decide('reject')}>
              {busy === 'reject' ? 'جارٍ الرفض...' : 'تأكيد الرفض'}
            </Button>
            <Button variant="secondary" onClick={() => setRejectOpen(false)} disabled={!!busy}>
              إلغاء
            </Button>
          </>
        }
      >
        <div className={a.modalBody}>
          <div className={styles.quick}>
            {QUICK_REASONS.map((r) => (
              <button
                key={r}
                type="button"
                className={cx(styles.quickChip, reason === r && styles.quickOn)}
                onClick={() => {
                  setReason(r);
                  setReasonError('');
                }}
              >
                {r}
              </button>
            ))}
          </div>
          <TextField
            label="سبب الرفض"
            required
            multiline
            value={reason}
            error={reasonError}
            onChange={(e) => {
              setReason(e.target.value);
              setReasonError('');
            }}
            placeholder="مثال: صورة البطاقة غير واضحة، الأركان مقطوعة."
          />
        </div>
      </Modal>
    </>
  );
}
