import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CircleX, FileText, IdCard, Upload } from 'lucide-react';
import Alert from '../../components/common/Alert.jsx';
import Badge from '../../components/common/Badge.jsx';
import Button from '../../components/common/Button.jsx';
import Card from '../../components/common/Card.jsx';
import Modal from '../../components/common/Modal.jsx';
import Page from '../../components/common/Page.jsx';
import { ErrorState, SkeletonCards } from '../../components/common/States.jsx';
import FileUpload from '../../components/forms/FileUpload.jsx';
import MobileTopBar from '../../components/navigation/MobileTopBar.jsx';
import Timeline from '../../components/requests/Timeline.jsx';
import { useAsync } from '../../hooks/useAsync.js';
import { useToast } from '../../hooks/useToast.js';
import { getMyVerification, submitVerification } from '../../services/providerService.js';
import { PATHS } from '../../routes/paths.js';
import { formatDay } from '../../utils/format.js';
import { MESSAGES, isValidDocument } from '../../utils/validation.js';
import { VERIFICATION } from '../../utils/verificationStatus.js';
import styles from './Verification.module.css';

const HEADLINE = {
  none: { title: 'لم ترفع مستندات التوثيق بعد', text: 'ارفع بطاقة الرقم القومي (الوجهين) لتراجعها الإدارة. شارة التوثيق تظهر للعملاء بعد الموافقة فقط.' },
  pending: { title: 'طلبك قيد المراجعة', text: 'ستراجع الإدارة المستندات. لن تظهر شارة التوثيق قبل الموافقة.' },
  verified: { title: 'تم توثيق حسابك', text: 'شارة التوثيق ظاهرة الآن للعملاء في ملفك ونتائج البحث.' },
  rejected: { title: 'لم تتم الموافقة على طلب التوثيق', text: 'راجع سبب الرفض ثم أعد رفع المستندات المطلوبة.' },
};

function steps(v) {
  const sent = { title: 'تم رفع المستندات', note: `تاريخ الإرسال: ${v.submittedAt ? formatDay(v.submittedAt) : '—'}` };
  const decided = v.decidedAt ? formatDay(v.decidedAt) : '—';
  switch (v.status) {
    case 'pending':
      return [
        { ...sent, state: 'done' },
        { title: 'قيد المراجعة', note: 'مدة المراجعة غير محددة بعد', state: 'current' },
        { title: 'قرار الإدارة', note: 'تم التوثيق أو مرفوض', state: 'todo' },
      ];
    case 'verified':
      return [
        { ...sent, state: 'done' },
        { title: 'قيد المراجعة', note: 'انتهت المراجعة', state: 'done' },
        { title: 'تم التوثيق', note: `تاريخ القرار: ${decided}`, state: 'done' },
      ];
    case 'rejected':
      return [
        { ...sent, state: 'done' },
        { title: 'قيد المراجعة', note: 'انتهت المراجعة', state: 'done' },
        { title: 'مرفوض', note: `تاريخ القرار: ${decided}`, state: 'failed' },
      ];
    default:
      return [
        { title: 'رفع المستندات', note: 'بطاقة الرقم القومي (الوجهين)، والشهادات اختيارية', state: 'current' },
        { title: 'قيد المراجعة', note: 'بعد الإرسال', state: 'todo' },
        { title: 'قرار الإدارة', note: 'تم التوثيق أو مرفوض', state: 'todo' },
      ];
  }
}

// 21 Provider Verification Status / M45 (+ State - Verification — Rejected / Verified).
export default function VerificationStatusPage() {
  const [params, setParams] = useSearchParams();
  const [retry, setRetry] = useState(0);
  const { data: v, loading, error } = useAsync(getMyVerification, [retry]);
  const canUpload = v && ['none', 'rejected'].includes(v.status);
  const uploadOpen = canUpload && params.get('upload') === '1';
  const openUpload = (open) => setParams(open ? { upload: '1' } : {}, { replace: true });

  const actions = (
    <div className={styles.headActions}>
      {canUpload && (
        <Button variant="cta" onClick={() => openUpload(true)}>
          <Upload size={18} aria-hidden="true" />
          {v.status === 'rejected' ? 'إعادة رفع المستندات' : 'رفع مستندات التوثيق'}
        </Button>
      )}
      <Button to={PATHS.providerProfileEditor} variant={canUpload ? 'ghost' : 'secondary'} className={styles.backBtn}>
        العودة لملفي
      </Button>
    </div>
  );

  return (
    <>
      <MobileTopBar title="حالة التوثيق" fallback={PATHS.providerProfileEditor} />
      <Page
        title="حالة التوثيق"
        subtitle="تابع مراجعة مستنداتك من هنا."
        crumbs={[{ label: 'ملفي وخدماتي', to: PATHS.providerProfileEditor }, { label: 'حالة التوثيق' }]}
        actions={v && actions}
        className={styles.page}
      >
        {error ? (
          <ErrorState onRetry={() => setRetry((n) => n + 1)} />
        ) : loading ? (
          <SkeletonCards count={2} lines={4} />
        ) : (
          <div className={styles.layout}>
            <div className={styles.main}>
              <StatusCard v={v} />
              {v.documents && <DocumentsCard documents={v.documents} />}
            </div>
            <Card title="معنى كل حالة" className={styles.legend}>
              <ul className={styles.legendList}>
                {Object.entries(VERIFICATION).map(([key, m]) => (
                  <li key={key}>
                    <Badge tone={m.tone} icon={m.icon}>
                      {m.label}
                    </Badge>
                    <p className={styles.muted}>{m.meaning}</p>
                  </li>
                ))}
              </ul>
            </Card>
          </div>
        )}
      </Page>

      <UploadDialog
        open={!!uploadOpen}
        onClose={() => openUpload(false)}
        onDone={() => {
          openUpload(false);
          setRetry((n) => n + 1);
        }}
      />
    </>
  );
}

function StatusCard({ v }) {
  const m = VERIFICATION[v.status] ?? VERIFICATION.none;
  const h = HEADLINE[v.status] ?? HEADLINE.none;
  const Icon = m.icon;
  return (
    <Card className={styles.status}>
      <div className={styles.statusHead}>
        <span className={styles.statusIcon} data-tone={m.tone} aria-hidden="true">
          <Icon size={24} />
        </span>
        <div>
          <Badge tone={m.tone} icon={m.icon}>
            {m.label}
          </Badge>
          <h2 className={styles.statusTitle}>{h.title}</h2>
          <p className={styles.muted}>{h.text}</p>
        </div>
      </div>
      {v.status === 'rejected' && (
        <div className={styles.reason}>
          <CircleX size={20} aria-hidden="true" />
          <div>
            <p className={styles.reasonTitle}>سبب الرفض</p>
            <p>{v.rejectReason || '—'}</p>
          </div>
        </div>
      )}
      <Timeline steps={steps(v)} />
    </Card>
  );
}

function DocumentsCard({ documents }) {
  const rows = [
    { icon: IdCard, label: 'الوجه الأمامي للبطاقة', file: documents.idFront },
    { icon: IdCard, label: 'الوجه الخلفي للبطاقة', file: documents.idBack },
    ...(documents.certificates ?? []).map((f, i) => ({ icon: FileText, label: `شهادة ${i + 1} (اختياري)`, file: f })),
  ].filter((r) => r.file);
  return (
    <Card title="المستندات المرسلة">
      <ul className={styles.docs}>
        {rows.map((r) => (
          <li key={r.label}>
            <span className={styles.docIcon}>
              <r.icon size={18} aria-hidden="true" />
            </span>
            <span>
              <span className={styles.docLabel}>{r.label}</span>
              <span className={styles.docName} dir="ltr">
                {r.file.name}
              </span>
            </span>
          </li>
        ))}
      </ul>
      <p className={styles.muted}>المستندات للمراجعة فقط ولا تظهر للعملاء.</p>
    </Card>
  );
}

function UploadDialog({ open, onClose, onDone }) {
  const toast = useToast();
  const [files, setFiles] = useState({ idFront: null, idBack: null, certificate: null });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (open) {
      setFiles({ idFront: null, idBack: null, certificate: null });
      setErrors({});
      setFormError('');
    }
  }, [open]);

  const select = (key) => (file) => {
    if (!isValidDocument(file)) return setErrors((e) => ({ ...e, [key]: MESSAGES.document }));
    setFiles((f) => ({ ...f, [key]: file }));
    setErrors((e) => ({ ...e, [key]: '' }));
  };

  const submit = async () => {
    const found = {
      idFront: files.idFront ? '' : 'ارفع الوجه الأمامي للبطاقة',
      idBack: files.idBack ? '' : 'ارفع الوجه الخلفي للبطاقة',
    };
    setErrors(found);
    if (found.idFront || found.idBack) return;
    setBusy(true);
    setFormError('');
    try {
      await submitVerification({ idFront: files.idFront, idBack: files.idBack, certificates: files.certificate ? [files.certificate] : [] });
      toast('تم إرسال المستندات للمراجعة');
      onDone();
    } catch (err) {
      setFormError(err?.message || 'تعذّر رفع المستندات، حاول مرة أخرى');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="رفع مستندات التوثيق"
      description="PDF أو JPG أو PNG، حتى 10 ميجابايت لكل ملف. المستندات للمراجعة فقط ولا تظهر للعملاء."
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={busy}>
            إلغاء
          </Button>
          <Button variant="cta" onClick={submit} loading={busy}>
            إرسال للمراجعة
          </Button>
        </>
      }
    >
      <div className={styles.uploads}>
        {formError && <Alert tone="danger">{formError}</Alert>}
        <FileUpload label="الوجه الأمامي للبطاقة" required file={files.idFront} error={errors.idFront} onSelect={select('idFront')} onRemove={() => setFiles((f) => ({ ...f, idFront: null }))} />
        <FileUpload label="الوجه الخلفي للبطاقة" required file={files.idBack} error={errors.idBack} onSelect={select('idBack')} onRemove={() => setFiles((f) => ({ ...f, idBack: null }))} />
        <FileUpload label="شهادة (اختياري)" file={files.certificate} error={errors.certificate} onSelect={select('certificate')} onRemove={() => setFiles((f) => ({ ...f, certificate: null }))} />
      </div>
    </Modal>
  );
}
