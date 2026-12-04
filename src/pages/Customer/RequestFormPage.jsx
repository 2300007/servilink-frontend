import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { CircleCheck, ClipboardList, Info, MessageCircle, SearchX, Send, X } from 'lucide-react';
import Page from '../../components/common/Page.jsx';
import Card from '../../components/common/Card.jsx';
import Alert from '../../components/common/Alert.jsx';
import Avatar from '../../components/common/Avatar.jsx';
import Badge from '../../components/common/Badge.jsx';
import Button from '../../components/common/Button.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import StatusBadge from '../../components/common/StatusBadge.jsx';
import VerifiedBadge from '../../components/common/VerifiedBadge.jsx';
import { ErrorState, SkeletonCards } from '../../components/common/States.jsx';
import MobileTopBar from '../../components/navigation/MobileTopBar.jsx';
import TextField from '../../components/forms/TextField.jsx';
import Select from '../../components/forms/Select.jsx';
import PhotoPicker from '../../components/forms/PhotoPicker.jsx';
import Timeline from '../../components/requests/Timeline.jsx';
import { useForm } from '../../hooks/useForm.js';
import { useAsync } from '../../hooks/useAsync.js';
import { getLocationOptions, getProvider } from '../../services/catalogService.js';
import { createRequest } from '../../services/requestService.js';
import { TIME_SLOTS } from '../../services/mock/db.js';
import { PATHS, toMessages, toProvider, toRequest } from '../../routes/paths.js';
import { formatNumber } from '../../utils/format.js';
import styles from './RequestForm.module.css';

/*
 * 12 Request Form / M23 (+ State - Validation, State - Request Sent — Success / M24).
 * A request is not a booking: it stays «بانتظار الرد» until the provider accepts and confirms a time.
 */
const MIN_DESCRIPTION = 20;
const today = () => new Date().toISOString().slice(0, 10);

const RULES = {
  service: (v) => (!v ? 'اختار الخدمة' : ''),
  title: (v) => (!v.trim() ? 'اكتب عنوان مختصر للمشكلة' : v.trim().length > 80 ? 'الحد الأقصى 80 حرف' : ''),
  description: (v) =>
    v.trim().length < MIN_DESCRIPTION ? `اكتب وصف أوضح (${MIN_DESCRIPTION} حرف على الأقل)` : v.length > 1000 ? 'الحد الأقصى 1000 حرف' : '',
  area: (v) => (!v ? 'اختار منطقة الخدمة' : ''),
  preferredDate: (v) => (v && v < today() ? 'اختار تاريخ من النهارده أو بعده' : ''),
  preferredTime: (v, all) => (all.preferredDate && !v ? 'اختار الوقت المناسب' : ''),
};

export default function RequestFormPage() {
  const { providerId } = useParams();
  const navigate = useNavigate();
  const [retry, setRetry] = useState(0);
  const provider = useAsync(() => getProvider(providerId), [providerId, retry]);
  const locations = useAsync(getLocationOptions, []);
  const form = useForm({ service: '', title: '', description: '', area: '', preferredDate: '', preferredTime: '' }, RULES);
  const { values, bind, setValue, validateFields } = form;
  const [photos, setPhotos] = useState([]);
  const [photoError, setPhotoError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [sent, setSent] = useState(null);
  const [bannerOpen, setBannerOpen] = useState(true);

  const p = provider.data;
  // «مختارة تلقائيًا من خدمات مقدم الخدمة»: preselect the first service
  useEffect(() => {
    if (p?.services?.length && !values.service) setValue('service', p.services[0]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [p]);

  // Areas the provider covers come first
  const areaOptions = useMemo(() => {
    const all = locations.data ?? [];
    if (!p) return all;
    const covered = all.flatMap((g) => g.options).filter((o) => p.workAreas?.includes(o.value));
    return covered.length ? [{ label: 'مناطق يغطيها مقدم الخدمة', options: covered }, ...all] : all;
  }, [locations.data, p]);

  const onSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    if (!validateFields(Object.keys(RULES))) return;
    setSubmitting(true);
    try {
      const area = areaOptions.flatMap((g) => g.options).find((o) => o.value === values.area)?.label ?? values.area;
      const r = await createRequest({ ...values, area, providerId: p.id, categoryId: p.categoryId, photos });
      setSent(r);
      window.scrollTo(0, 0);
    } catch (err) {
      setFormError(err?.message || 'تعذّر إرسال الطلب، حاول مرة أخرى');
    } finally {
      setSubmitting(false);
    }
  };

  if (provider.error) return <Page><ErrorState onRetry={() => setRetry((n) => n + 1)} /></Page>;
  if (provider.loading) return <Page><SkeletonCards count={2} lines={5} /></Page>;
  if (!p) {
    return (
      <Page>
        <Card>
          <EmptyState icon={SearchX} title="مقدم الخدمة غير موجود" text="ممكن يكون الحساب اتقفل.">
            <Button to={PATHS.findServices}>ارجع للبحث</Button>
          </EmptyState>
        </Card>
      </Page>
    );
  }

  // ---- State - Request Sent — Success / M24 ----
  if (sent) {
    return (
      <>
        <MobileTopBar title="تم إرسال الطلب" onBack={() => navigate(PATHS.myRequests)} />
        <Page>
          <div className={styles.successWrap}>
            {bannerOpen && (
              <div className={styles.banner} role="status">
                <Info size={20} aria-hidden="true" />
                <span>تم إرسال طلب الخدمة</span>
                <button type="button" className={styles.bannerClose} aria-label="إغلاق" onClick={() => setBannerOpen(false)}>
                  <X size={18} aria-hidden="true" />
                </button>
              </div>
            )}
            <Card className={styles.success}>
              <span className={styles.successIcon} aria-hidden="true">
                <CircleCheck size={36} />
              </span>
              <h1 className={styles.successTitle}>تم إرسال طلبك</h1>
              <div className={styles.badges}>
                <Badge tone="progress" icon={ClipboardList}>
                  طلب خدمة
                </Badge>
                <StatusBadge status="pending" />
              </div>
              <p className={styles.successText}>الطلب «قيد الانتظار» لحد ما مقدم الخدمة يرد. ده مش حجز مؤكد لسه.</p>
              <div className={styles.successActions}>
                <Button to={toRequest(sent.id)} size="lg">
                  عرض تفاصيل الطلب
                </Button>
                {sent.conversationId && (
                  <Button to={toMessages('customer', sent.conversationId)} variant="secondary" size="lg">
                    <MessageCircle size={18} aria-hidden="true" />
                    فتح المحادثة
                  </Button>
                )}
              </div>
            </Card>
          </div>
        </Page>
      </>
    );
  }

  return (
    <>
      <MobileTopBar title="طلب خدمة" fallback={toProvider(p.id)} />
      <Page
        title={`طلب خدمة من ${p.name}`}
        subtitle="اكتب تفاصيل المشكلة بوضوح — مقدم الخدمة هيراجع الطلب ويرد بالقبول أو الاعتذار."
        crumbs={[{ label: 'ابحث عن خدمة', to: PATHS.findServices }, { label: p.name, to: toProvider(p.id) }, { label: 'طلب خدمة' }]}
      >
        <div className={styles.layout}>
          <Card title="تفاصيل الطلب" className={styles.formCard}>
            {formError && (
              <Alert tone="danger" className={styles.alert}>
                {formError}
              </Alert>
            )}
            <form className={styles.form} onSubmit={onSubmit} noValidate>
              <Select label="الخدمة" required options={p.services.map((s) => ({ value: s, label: s }))} placeholder="اختار الخدمة" hint="مختارة تلقائيًا من خدمات مقدم الخدمة." {...bind('service')} />
              <TextField label="عنوان المشكلة" required placeholder="مثال: تسريب مياه تحت حوض المطبخ" maxLength={80} {...bind('title')} />
              <TextField
                label="وصف المشكلة"
                required
                multiline
                rows={4}
                maxLength={1000}
                placeholder="اشرح المشكلة، من إمتى، وأي تفاصيل تساعد مقدم الخدمة"
                hint="كل ما كان الوصف أوضح، كان الرد أسرع."
                {...bind('description')}
              />
              <div className={styles.row}>
                <Select label="منطقة الخدمة" required placeholder="اختر المدينة / الحي" options={areaOptions} {...bind('area')} />
                <fieldset className={styles.when}>
                  <legend className={styles.whenLabel}>الموعد المفضل (اختياري)</legend>
                  <div className={styles.whenFields}>
                    <TextField type="date" min={today()} aria-label="اليوم" {...bind('preferredDate')} />
                    <Select placeholder="الوقت" options={TIME_SLOTS} aria-label="الوقت" {...bind('preferredTime')} />
                  </div>
                  <p className={styles.whenHint}>الموعد مبدئي لحد ما يتأكد من الطرفين</p>
                </fieldset>
              </div>
              <div>
                <PhotoPicker
                  files={photos}
                  onChange={(f) => {
                    setPhotos(f);
                    setPhotoError('');
                  }}
                  onError={setPhotoError}
                />
                {photoError && (
                  <p className={styles.photoError} role="alert">
                    {photoError}
                  </p>
                )}
              </div>
              <div className={styles.actions}>
                <Button type="submit" variant="cta" size="lg" loading={submitting} className={styles.submit}>
                  <Send size={18} aria-hidden="true" className="icon-directional" />
                  إرسال الطلب
                </Button>
                <Button to={toProvider(p.id)} variant="secondary" size="lg" className={styles.back}>
                  رجوع للملف
                </Button>
              </div>
            </form>
          </Card>

          <aside className={styles.side}>
            <Card title="مقدم الخدمة">
              <div className={styles.provider}>
                <Avatar name={p.name} size={48} />
                <div>
                  <p className={styles.providerName}>
                    {p.name}
                    {p.verified && <VerifiedBadge size={18} />}
                  </p>
                  <p className={styles.muted}>
                    {p.categoryName} · {p.area}
                  </p>
                </div>
              </div>
              <p className={styles.muted}>
                {p.reviews ? (
                  <>
                    <span className="num">{formatNumber(p.rating)}</span> (<span className="num">{formatNumber(p.reviews)}</span> تقييم)
                  </>
                ) : (
                  'لم يتم التقييم بعد'
                )}
              </p>
            </Card>

            <Card title="بعد الإرسال" className={styles.desktopOnly}>
              <Timeline
                steps={[
                  { title: 'الطلب يتبعت', note: 'المرحلة الحالية', state: 'current' },
                  { title: 'مقدم الخدمة يرد', note: 'لم تبدأ بعد', state: 'todo' },
                  { title: 'تأكيد الموعد = حجز مؤكد', note: 'لم تبدأ بعد', state: 'todo' },
                ]}
              />
            </Card>

            <Alert tone="info" title="الطلب مش حجز">
              الطلب بيبقى «قيد الانتظار» لحد ما مقدم الخدمة يقبله ويتأكد الموعد.
            </Alert>
          </aside>
        </div>
      </Page>
    </>
  );
}

