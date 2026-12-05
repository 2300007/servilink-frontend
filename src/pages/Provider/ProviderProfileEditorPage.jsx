import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Camera, Eye, FileText, ImageIcon, Plus, Star, Trash2, Upload, X } from 'lucide-react';
import Alert from '../../components/common/Alert.jsx';
import Avatar from '../../components/common/Avatar.jsx';
import Badge from '../../components/common/Badge.jsx';
import Button from '../../components/common/Button.jsx';
import Card from '../../components/common/Card.jsx';
import Page from '../../components/common/Page.jsx';
import Stars from '../../components/common/Stars.jsx';
import { ErrorState, SkeletonCards } from '../../components/common/States.jsx';
import Select from '../../components/forms/Select.jsx';
import TextField from '../../components/forms/TextField.jsx';
import { useAsync } from '../../hooks/useAsync.js';
import { useAuth } from '../../hooks/useAuth.js';
import { useForm } from '../../hooks/useForm.js';
import { useToast } from '../../hooks/useToast.js';
import { getCategories, getLocationOptions } from '../../services/catalogService.js';
import { getMyProviderProfile, updateMyProviderProfile } from '../../services/providerService.js';
import { PATHS } from '../../routes/paths.js';
import { formatNumber } from '../../utils/format.js';
import { MESSAGES, isEmail, isPhoneEG } from '../../utils/validation.js';
import { VERIFICATION } from '../../utils/verificationStatus.js';
import styles from './ProfileEditor.module.css';
import { CompanyEditorCard } from '../../components/providers/CompanyPanels.jsx';

const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_IMAGE = 10 * 1024 * 1024;
const MAX_SERVICES = 15;
const MAX_GALLERY = 12;
const isUrl = (v) => /^https?:\/\/[^\s.]+\.[^\s]{2,}$/i.test(v.trim());

const RULES = {
  name: (v) => (!v.trim() ? MESSAGES.required : v.trim().length < 2 ? 'اكتب اسمك الكامل' : ''),
  phone: (v) => (!v.trim() ? MESSAGES.required : !isPhoneEG(v) ? MESSAGES.phone : ''),
  email: (v) => (v.trim() && !isEmail(v) ? MESSAGES.email : ''),
  areaId: (v) => (!v ? 'اختار منطقة الخدمة' : ''),
  categoryId: (v) => (!v ? 'اختار التصنيف' : ''),
  bio: (v) => (v.length > 600 ? MESSAGES.maxLength(600) : ''),
  facebook: (v) => (v.trim() && !isUrl(v) ? 'الرابط لازم يبدأ بـ https://' : ''),
  instagram: (v) => (v.trim() && !isUrl(v) ? 'الرابط لازم يبدأ بـ https://' : ''),
  website: (v) => (v.trim() && !isUrl(v) ? 'الرابط لازم يبدأ بـ https://' : ''),
  whatsapp: (v) => (v.trim() && !isPhoneEG(v) ? MESSAGES.phone : ''),
};

// 09 Provider Profile Editor. Everything here is what customers see on the public profile (19 / 05).
export default function ProviderProfileEditorPage() {
  const [retry, setRetry] = useState(0);
  const profile = useAsync(getMyProviderProfile, [retry]);
  const locations = useAsync(getLocationOptions, []);
  const categories = useAsync(getCategories, []);

  return (
    <Page
      title={profile.data?.kind === 'company' ? 'ملف الشركة' : 'ملفي وخدماتي'}
      subtitle="هذه البيانات تظهر للعملاء في ملفك العام ونتائج البحث."
      actions={
        <Button to={PATHS.providerProfilePreview} variant="secondary">
          <Eye size={18} aria-hidden="true" />
          معاينة الملف الشخصي
        </Button>
      }
    >
      {profile.error ? (
        <ErrorState onRetry={() => setRetry((n) => n + 1)} />
      ) : profile.loading ? (
        <SkeletonCards count={3} lines={4} />
      ) : (
        <>
        {profile.data.kind === 'company' && <CompanyEditorCard profile={profile.data} />}
        <Editor
          key={retry}
          profile={profile.data}
          areaOptions={locations.data ?? []}
          categoryOptions={(categories.data ?? []).map((c) => ({ value: c.id, label: c.name }))}
        />
        </>
      )}
    </Page>
  );
}

function Editor({ profile, areaOptions, categoryOptions }) {
  const navigate = useNavigate();
  const toast = useToast();
  const { updateUser } = useAuth();
  const photoRef = useRef(null);
  const galleryRef = useRef(null);
  const [photo, setPhoto] = useState(undefined);
  const [services, setServices] = useState(profile.services);
  const [newService, setNewService] = useState('');
  const [serviceError, setServiceError] = useState('');
  const [gallery, setGallery] = useState(profile.gallery);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const { values, bind, validateFields } = useForm(
    {
      name: profile.name,
      phone: profile.phone,
      email: profile.email,
      areaId: profile.areaId,
      categoryId: profile.categoryId,
      specialty: profile.specialty,
      bio: profile.bio,
      ...profile.links,
    },
    RULES,
  );

  const photoPreview = useMemo(() => (photo ? URL.createObjectURL(photo) : null), [photo]);
  const galleryUrls = useMemo(() => gallery.map((g) => (g instanceof File ? URL.createObjectURL(g) : g)), [gallery]);
  useEffect(() => () => photoPreview && URL.revokeObjectURL(photoPreview), [photoPreview]);
  useEffect(() => () => galleryUrls.forEach((u, i) => gallery[i] instanceof File && URL.revokeObjectURL(u)), [galleryUrls, gallery]);
  const shownPhoto = photo === null ? null : photoPreview ?? profile.photo;

  const validImage = (f) => IMAGE_TYPES.includes(f.type) && f.size <= MAX_IMAGE;

  const addService = () => {
    const name = newService.trim();
    if (!name) return setServiceError('اكتب اسم الخدمة');
    if (services.some((s) => s === name)) return setServiceError('الخدمة دي موجودة بالفعل');
    if (services.length >= MAX_SERVICES) return setServiceError(`الحد الأقصى ${MAX_SERVICES} خدمة`);
    setServices((list) => [...list, name]);
    setNewService('');
    setServiceError('');
  };

  const addGallery = (files) => {
    const picked = [...files];
    const valid = picked.filter(validImage);
    if (valid.length < picked.length) toast('بعض الصور غير مدعومة أو أكبر من 10 ميجابايت', 'danger');
    if (gallery.length + valid.length > MAX_GALLERY) toast(`الحد الأقصى ${MAX_GALLERY} صورة`, 'danger');
    setGallery((list) => [...list, ...valid].slice(0, MAX_GALLERY));
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!validateFields(Object.keys(RULES))) {
      toast('راجع الحقول المطلوبة', 'danger');
      return;
    }
    setSaving(true);
    setFormError('');
    try {
      const { facebook, instagram, website, whatsapp, ...rest } = values;
      const saved = await updateMyProviderProfile({ ...rest, services, gallery, photo, links: { facebook, instagram, website, whatsapp } });
      updateUser({ name: saved.name, photo: saved.photo });
      toast('تم حفظ التغييرات');
      navigate(PATHS.providerDashboard);
    } catch (err) {
      setFormError(err?.message || 'تعذّر حفظ التغييرات، حاول مرة أخرى');
      toast('تعذّر حفظ التغييرات', 'danger');
    } finally {
      setSaving(false);
    }
  };

  const v = VERIFICATION[profile.verification] ?? VERIFICATION.none;

  return (
    <form className={styles.layout} onSubmit={submit} noValidate>
      <div className={styles.main}>
        {formError && <Alert tone="danger">{formError}</Alert>}

        <Card title="البيانات الأساسية">
          <div className={styles.photoRow}>
            <Avatar name={values.name || profile.name} src={shownPhoto} size={96} />
            <div className={styles.photoText}>
              <p className={styles.muted}>تظهر الصورة للعملاء في نتائج البحث وملفك العام.</p>
              <div className={styles.row}>
                <input
                  ref={photoRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  hidden
                  onChange={(e) => {
                    const f = e.target.files[0];
                    e.target.value = '';
                    if (f && !validImage(f)) return toast('الصورة غير مدعومة أو أكبر من 10 ميجابايت', 'danger');
                    if (f) setPhoto(f);
                  }}
                />
                <Button variant="secondary" size="sm" onClick={() => photoRef.current?.click()}>
                  <Camera size={16} aria-hidden="true" />
                  تغيير الصورة
                </Button>
                {shownPhoto && (
                  <Button variant="ghost" size="sm" onClick={() => setPhoto(null)}>
                    <Trash2 size={16} aria-hidden="true" />
                    حذف الصورة
                  </Button>
                )}
              </div>
            </div>
          </div>
          <div className={styles.grid}>
            <TextField label="الاسم" required autoComplete="name" {...bind('name')} />
            <TextField label="رقم الهاتف الظاهر للعملاء" required type="tel" inputMode="tel" dir="ltr" hint="يظهر في ملفك العام بعد قبول الطلب." {...bind('phone')} />
            <TextField label="البريد الإلكتروني (اختياري)" type="email" dir="ltr" placeholder="name@example.com" {...bind('email')} />
            <Select label="منطقة الخدمة" required placeholder="المحافظة / المنطقة" options={areaOptions} {...bind('areaId')} />
          </div>
        </Card>

        <Card title="التخصص والنبذة">
          <div className={styles.grid}>
            <Select label="التصنيف" required placeholder="اختار التصنيف" options={categoryOptions} {...bind('categoryId')} />
            <TextField label="التخصص" placeholder="مثال: تأسيس وصيانة" maxLength={60} {...bind('specialty')} />
            <TextField
              label="النبذة"
              multiline
              rows={4}
              maxLength={600}
              placeholder="اكتب عن خبرتك وطريقة عملك…"
              hint="تظهر كما هي في ملفك العام."
              className={styles.full}
              {...bind('bio')}
            />
          </div>
        </Card>

        <Card title="الخدمات">
          {services.length > 0 ? (
            <ul className={styles.chips}>
              {services.map((s) => (
                <li key={s} className={styles.chip}>
                  {s}
                  <button type="button" aria-label={`حذف ${s}`} onClick={() => setServices((list) => list.filter((x) => x !== s))}>
                    <X size={14} aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className={styles.muted}>أضف الخدمات اللي بتقدمها عشان العملاء يلاقوك في البحث.</p>
          )}
          <div className={styles.addRow}>
            <TextField
              label="إضافة خدمة"
              placeholder="اسم الخدمة"
              maxLength={40}
              value={newService}
              error={serviceError}
              onChange={(e) => {
                setNewService(e.target.value);
                setServiceError('');
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addService();
                }
              }}
              className={styles.addField}
            />
            <Button variant="secondary" onClick={addService} className={styles.addBtn}>
              <Plus size={18} aria-hidden="true" />
              إضافة
            </Button>
          </div>
        </Card>

        <Card title="معرض الأعمال">
          <ul className={styles.gallery}>
            {galleryUrls.map((src, i) => (
              <li key={`${i}-${src ?? 'placeholder'}`} className={styles.tile}>
                {src ? (
                  <img src={src} alt={`صورة من أعمالك ${i + 1}`} />
                ) : (
                  <span className={styles.placeholder}>
                    <ImageIcon size={22} aria-hidden="true" />
                    صورة من أعمالك
                  </span>
                )}
                <button type="button" className={styles.removeTile} aria-label={`حذف الصورة ${i + 1}`} onClick={() => setGallery((list) => list.filter((_, j) => j !== i))}>
                  <Trash2 size={16} aria-hidden="true" />
                </button>
              </li>
            ))}
            {gallery.length < MAX_GALLERY && (
              <li>
                <input
                  ref={galleryRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  multiple
                  hidden
                  onChange={(e) => {
                    addGallery(e.target.files);
                    e.target.value = '';
                  }}
                />
                <button type="button" className={styles.addTile} onClick={() => galleryRef.current?.click()}>
                  <span className={styles.addIcon}>
                    <Upload size={20} aria-hidden="true" />
                  </span>
                  إضافة صورة
                </button>
              </li>
            )}
          </ul>
          <p className={styles.muted}>صور من أعمالك السابقة. يمكنك الحذف أو الإضافة في أي وقت.</p>
        </Card>

        <Card title="روابط التواصل">
          <div className={styles.grid}>
            <TextField label="فيسبوك" dir="ltr" placeholder="https://facebook.com/..." {...bind('facebook')} />
            <TextField label="إنستجرام" dir="ltr" placeholder="https://instagram.com/..." {...bind('instagram')} />
            <TextField label="موقع إلكتروني" dir="ltr" placeholder="https://..." {...bind('website')} />
            <TextField label="واتساب" type="tel" dir="ltr" placeholder="01X XXXX XXXX" {...bind('whatsapp')} />
          </div>
          <p className={styles.muted}>كل الروابط اختيارية، وتظهر للعملاء ما تضيفه فقط.</p>
        </Card>

        <div className={styles.actions}>
          <Button type="submit" variant="cta" size="lg" loading={saving}>
            حفظ التغييرات
          </Button>
          <Button to={PATHS.providerDashboard} variant="secondary" size="lg">
            إلغاء
          </Button>
        </div>
      </div>

      <aside className={styles.side}>
        <Card title="التوثيق">
          <Badge tone={v.tone} icon={v.icon} className={styles.badge}>
            {v.label}
          </Badge>
          <p className={styles.muted}>
            {profile.verification === 'verified'
              ? 'شارة التوثيق ظاهرة للعملاء في ملفك ونتائج البحث.'
              : 'ارفع بطاقة الرقم القومي لتراجعها الإدارة. الشارة تظهر للعملاء بعد الموافقة فقط.'}
          </p>
          {['none', 'rejected'].includes(profile.verification) && (
            <Button to={`${PATHS.providerVerification}?upload=1`} variant="secondary" size="sm">
              <Upload size={16} aria-hidden="true" />
              {profile.verification === 'rejected' ? 'إعادة رفع المستندات' : 'رفع مستندات التوثيق'}
            </Button>
          )}
          <Link to={PATHS.providerVerification} className={styles.textLink}>
            عرض حالة التوثيق
          </Link>
        </Card>

        <Card title="الشهادات">
          {profile.certificates.length ? (
            <ul className={styles.files}>
              {profile.certificates.map((f, i) => (
                <li key={f.name}>
                  <span className={styles.fileIcon}>
                    <FileText size={18} aria-hidden="true" />
                  </span>
                  <span>
                    <span className={styles.muted}>شهادة {formatNumber(i + 1)}</span>
                    <span className={styles.fileName} dir="ltr">
                      {f.name}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className={styles.muted}>مفيش شهادات مرفوعة.</p>
          )}
          <p className={styles.muted}>أدِر الشهادات من صفحة التوثيق.</p>
        </Card>

        <Card title="التقييمات">
          {profile.reviews ? (
            <p className={styles.rating}>
              <Stars value={profile.rating} />
              <span className="num">{formatNumber(profile.rating, 'ar', { minimumFractionDigits: 1 })}</span>
              <span className={styles.muted}>
                (<span className="num">{formatNumber(profile.reviews)}</span> تقييم)
              </span>
            </p>
          ) : (
            <p className={styles.rating}>
              <Star size={16} aria-hidden="true" /> لم يتم التقييم بعد
            </p>
          )}
          <p className={styles.muted}>يضيف العملاء التقييمات بعد اكتمال الطلب، ولا يمكن تعديلها من هنا.</p>
        </Card>
      </aside>
    </form>
  );
}
