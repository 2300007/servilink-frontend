import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { CircleCheck, SearchX, Send } from 'lucide-react';
import Page from '../../components/common/Page.jsx';
import Card from '../../components/common/Card.jsx';
import Alert from '../../components/common/Alert.jsx';
import Avatar from '../../components/common/Avatar.jsx';
import Button from '../../components/common/Button.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import StatusBadge from '../../components/common/StatusBadge.jsx';
import { StarInput } from '../../components/common/Stars.jsx';
import { ErrorState, SkeletonCards } from '../../components/common/States.jsx';
import MobileTopBar from '../../components/navigation/MobileTopBar.jsx';
import TextField from '../../components/forms/TextField.jsx';
import { useAsync } from '../../hooks/useAsync.js';
import { getRequest, rateRequest } from '../../services/requestService.js';
import { PATHS, toRequest } from '../../routes/paths.js';
import styles from './Rating.module.css';

// 15 Rating Form / M29 (+ State - Review — Submitted / M30). One rating per completed request.
export default function RatingPage() {
  const { requestId } = useParams();
  const [retry, setRetry] = useState(0);
  const { data: r, loading, error } = useAsync(() => getRequest(requestId), [requestId, retry]);
  const [stars, setStars] = useState(0);
  const [comment, setComment] = useState('');
  const [starsError, setStarsError] = useState('');
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!stars) return setStarsError('اختار عدد النجوم');
    setSubmitting(true);
    setFormError('');
    try {
      await rateRequest(requestId, { stars, comment: comment.trim() });
      setDone(true);
    } catch (err) {
      setFormError(err?.message || 'تعذّر إرسال التقييم، حاول مرة أخرى');
    } finally {
      setSubmitting(false);
    }
  };

  const shell = (content, title = 'قيّم الخدمة') => (
    <>
      <MobileTopBar title={title} fallback={toRequest(requestId)} />
      <Page>{content}</Page>
    </>
  );

  if (error?.status === 404) {
    return shell(
      <Card>
        <EmptyState icon={SearchX} title="الطلب غير موجود">
          <Button to={PATHS.myRequests}>ارجع لطلباتي</Button>
        </EmptyState>
      </Card>,
    );
  }
  if (error) return shell(<ErrorState onRetry={() => setRetry((n) => n + 1)} />);
  if (loading) return shell(<SkeletonCards count={1} lines={5} />);

  if (done) {
    return shell(
      <Card className={styles.thanks}>
        <span className={styles.thanksIcon} aria-hidden="true">
          <CircleCheck size={36} />
        </span>
        <h1 className={styles.thanksTitle}>شكرًا على تقييمك</h1>
        <p className={styles.muted}>تقييمك هيظهر في ملف مقدم الخدمة حسب سياسة التقييم.</p>
        <Button to={PATHS.customerHistory} size="lg">
          الرجوع للسجل
        </Button>
      </Card>,
      'تم إرسال التقييم',
    );
  }

  const blocked = r.status !== 'completed' ? 'التقييم متاح بعد ما الطلب يبقى «مكتمل».' : r.rating ? 'قيّمت هذا الطلب من قبل. التقييم متاح مرة واحدة فقط.' : '';

  return shell(
    <Card className={styles.card}>
      <div>
        <h1 className={styles.title}>قيّم الخدمة</h1>
        <p className={styles.muted}>التقييم متاح لأن الطلب «مكتمل» بعد تأكيد الطرفين. يمكنك التقييم مرة واحدة فقط.</p>
      </div>

      <div className={styles.summary}>
        <Avatar name={r.providerName} size={48} />
        <div className={styles.summaryText}>
          <p className={styles.summaryName}>
            {r.providerName} · {r.categoryName}
          </p>
          <p className={styles.muted}>
            {r.title} · رقم الطلب <span className="num">#{r.number}</span>
          </p>
        </div>
        <StatusBadge status={r.status} />
      </div>

      {blocked ? (
        <Alert tone="info">{blocked}</Alert>
      ) : (
        <form className={styles.form} onSubmit={submit} noValidate>
          {formError && <Alert tone="danger">{formError}</Alert>}
          <fieldset className={styles.fieldset}>
            <legend className={styles.label}>
              تقييمك <span className={styles.req}>*</span>
            </legend>
            <StarInput
              value={stars}
              invalid={!!starsError}
              onChange={(n) => {
                setStars(n);
                setStarsError('');
              }}
            />
            {starsError && (
              <p className={styles.error} role="alert">
                {starsError}
              </p>
            )}
          </fieldset>
          <TextField
            label="رأيك في الخدمة (اختياري)"
            multiline
            rows={4}
            maxLength={500}
            placeholder="اكتب تجربتك بإيجاز…"
            hint="يظهر رأيك في ملف مقدم الخدمة مع التقييم."
            value={comment}
            onChange={(e) => setComment(e.target.value)}
          />
          <div className={styles.actions}>
            <Button type="submit" variant="cta" size="lg" loading={submitting}>
              <Send size={18} aria-hidden="true" className="icon-directional" />
              إرسال التقييم
            </Button>
            <Button to={toRequest(r.id)} variant="secondary" size="lg">
              إلغاء
            </Button>
          </div>
        </form>
      )}
    </Card>,
  );
}
