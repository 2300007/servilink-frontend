import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Briefcase, Building2, Search, User, Wrench } from 'lucide-react';
import PublicHeader from '../../components/navigation/PublicHeader.jsx';
import Alert from '../../components/common/Alert.jsx';
import Button from '../../components/common/Button.jsx';
import StepProgress from '../../components/common/StepProgress.jsx';
import { ConfirmDialog } from '../../components/common/Modal.jsx';
import TextField from '../../components/forms/TextField.jsx';
import PasswordField from '../../components/forms/PasswordField.jsx';
import Select from '../../components/forms/Select.jsx';
import MultiSelect from '../../components/forms/MultiSelect.jsx';
import RadioPills from '../../components/forms/RadioPills.jsx';
import Checkbox from '../../components/forms/Checkbox.jsx';
import FileUpload, { AddFileButton, FileRow } from '../../components/forms/FileUpload.jsx';
import { useForm } from '../../hooks/useForm.js';
import { useIsMobile } from '../../hooks/useMediaQuery.js';
import { register } from '../../services/authService.js';
import { getCategories, getLocationOptions } from '../../services/catalogService.js';
import { PATHS } from '../../routes/paths.js';
import { cx } from '../../utils/classNames.js';
import {
  MESSAGES,
  isEmail,
  isPhoneEG,
  isStrongPassword,
  isValidDocument,
  normalizeDigits,
} from '../../utils/validation.js';
import styles from './Register.module.css';

/*
 * R1–R5 Register (desktop) / M08–M16 Sign-up (mobile).
 * Customer: role → personal → password (3 steps). Provider adds service → verify (5 steps).
 * All steps share one form state; «التالي» validates only the current step's fields.
 */
const STEPS = {
  role: {
    label: 'نوع الحساب',
    title: 'ما نوع الحساب الذي تريد إنشاءه؟',
    subtitle: 'اختر نوع حسابك لنعرض لك الخطوات المناسبة.',
    fields: ['role'],
  },
  personal: {
    label: 'البيانات الشخصية',
    title: 'عرّفنا بنفسك',
    subtitle: 'ستظهر هذه البيانات في ملفك، ويمكنك تعديلها لاحقًا.',
    fields: ['fullName', 'phone', 'email', 'birthDate', 'gender', 'location'],
  },
  password: {
    label: 'كلمة المرور',
    title: 'أمّن حسابك',
    subtitle: 'اختر كلمة مرور قوية لتسجيل الدخول لاحقًا.',
    fields: ['password', 'confirmPassword'],
  },
  kind: {
    label: 'التصنيف',
    title: 'هل تعمل كفرد أم كشركة؟',
    subtitle: 'الفني المستقل يكمل بالبيانات الشخصية، والشركة تكمل ببيانات الشركة.',
    fields: ['providerKind'],
  },
  company: {
    label: 'بيانات الشركة',
    title: 'عرّفنا بشركتك',
    subtitle: 'الشركة بتظهر للعملاء بعلامة «شركة» وبتستقبل طلبات عروض أسعار.',
    fields: ['companyName', 'phone', 'email', 'commercialReg', 'teamSize', 'location'],
  },
  service: {
    label: 'بيانات الخدمة',
    title: 'ما الخدمة التي تقدّمها؟',
    subtitle: 'تساعد هذه البيانات العملاء في العثور عليك.',
    fields: ['category', 'workAreas', 'experience', 'price', 'bio'],
  },
  verify: {
    label: 'توثيق الحساب',
    title: 'وثّق حسابك',
    subtitle: 'ارفع صورة بطاقة الرقم القومي لتراجعها الإدارة. الشهادات اختيارية.',
    fields: ['idFront', 'idBack', 'certificates'],
  },
};

const FLOWS = {
  customer: ['role', 'personal', 'password'],
  provider: ['role', 'kind', 'personal', 'password', 'service', 'verify'],
  company: ['role', 'kind', 'company', 'password', 'service', 'verify'],
};

const KIND_OPTIONS = [
  { value: 'individual', title: 'فرد', text: 'فني مستقل بيقدّم الخدمة بنفسه.', icon: Wrench },
  { value: 'company', title: 'شركة', text: 'شركة عندها فريق وسجل تجاري، وبتقدّم عروض أسعار مكتوبة.', icon: Building2 },
];

const ROLE_OPTIONS = [
  {
    value: 'customer',
    title: 'عميل',
    text: 'أبحث عن خدمة وأطلبها من مقدمي الخدمات.',
    icon: User,
    mobileIcon: Search,
  },
  {
    value: 'provider',
    title: 'مقدم خدمة',
    text: 'أعرض خدماتي وأستقبل طلبات العملاء.',
    icon: Briefcase,
    mobileIcon: Briefcase,
  },
];

const GENDERS = [
  { value: 'male', label: 'ذكر' },
  { value: 'female', label: 'أنثى' },
];

const BIO_MAX = 500;

const required = (v) => (Array.isArray(v) ? v.length === 0 : !String(v ?? '').trim());

function isPastDate(v) {
  const d = new Date(v);
  return !Number.isNaN(d.getTime()) && d.getFullYear() > 1900 && d <= new Date();
}

const RULES = {
  role: (v) => (!v ? MESSAGES.required : ''),
  fullName: (v) => (required(v) ? MESSAGES.required : v.trim().length > 60 ? MESSAGES.maxLength(60) : ''),
  phone: (v) => (required(v) ? MESSAGES.required : !isPhoneEG(v) ? MESSAGES.phone : ''),
  email: (v) => (v.trim() && !isEmail(v) ? MESSAGES.email : ''),
  birthDate: (v) => (!v ? MESSAGES.required : !isPastDate(v) ? MESSAGES.date : ''),
  gender: (v) => (!v ? MESSAGES.required : ''),
  location: (v) => (!v ? MESSAGES.required : ''),
  password: (v) => (!v ? MESSAGES.required : !isStrongPassword(v) ? MESSAGES.password : ''),
  confirmPassword: (v, all) => (!v ? MESSAGES.required : v !== all.password ? MESSAGES.passwordMatch : ''),
  category: (v) => (!v ? MESSAGES.required : ''),
  workAreas: (v) => (required(v) ? MESSAGES.required : ''),
  experience: (v) => {
    if (required(v)) return MESSAGES.required;
    const n = Number(normalizeDigits(v.trim()));
    return Number.isInteger(n) && n >= 0 && n <= 60 ? '' : MESSAGES.number;
  },
  bio: (v) => (v.length > BIO_MAX ? MESSAGES.maxLength(BIO_MAX) : ''),
  providerKind: (v) => (!v ? MESSAGES.required : ''),
  companyName: (v) => (required(v) ? MESSAGES.required : v.trim().length > 80 ? MESSAGES.maxLength(80) : ''),
  teamSize: (v) => {
    if (required(v)) return MESSAGES.required;
    const n = Number(normalizeDigits(String(v).trim()));
    return Number.isInteger(n) && n >= 1 && n <= 5000 ? '' : MESSAGES.number;
  },
  idFront: (v) => (!v ? MESSAGES.required : ''),
  idBack: (v) => (!v ? MESSAGES.required : ''),
  terms: (v) => (!v ? MESSAGES.terms : ''),
};

const INITIAL = {
  role: '',
  providerKind: '',
  companyName: '',
  commercialReg: '',
  teamSize: '',
  fullName: '',
  phone: '',
  email: '',
  birthDate: '',
  gender: '',
  location: '',
  password: '',
  confirmPassword: '',
  category: '',
  workAreas: [],
  experience: '',
  price: '',
  bio: '',
  idFront: null,
  idBack: null,
  certificates: [],
  terms: false,
};

export default function RegisterPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const location = useLocation();
  const isMobile = useIsMobile();
  const topRef = useRef(null);

  const presetRole = ['customer', 'provider'].includes(params.get('role')) ? params.get('role') : '';
  const form = useForm({ ...INITIAL, role: presetRole }, RULES);
  const { values, errors, setValue, setErrors, bind, registerRef, validateFields } = form;

  const [stepIndex, setStepIndex] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [pendingRemove, setPendingRemove] = useState(null); // { field, index? }
  const [locationOptions, setLocationOptions] = useState([]);
  const [categoryOptions, setCategoryOptions] = useState([]);

  const flow = FLOWS[values.role === 'provider' && values.providerKind === 'company' ? 'company' : values.role || 'customer'];
  const stepKey = flow[stepIndex];
  const step = STEPS[stepKey];
  const isLast = stepIndex === flow.length - 1;

  useEffect(() => {
    getLocationOptions().then(setLocationOptions).catch(() => {});
    getCategories()
      .then((list) => setCategoryOptions(list.map((c) => ({ value: c.id, label: c.name }))))
      .catch(() => {});
  }, []);

  // New step → back to the top of the form
  useEffect(() => {
    topRef.current?.scrollIntoView?.({ block: 'start' });
    window.scrollTo(0, 0);
  }, [stepIndex]);

  const goBack = () => {
    setFormError('');
    if (stepIndex > 0) setStepIndex((i) => i - 1);
    else if (location.key !== 'default') navigate(-1);
    else navigate(PATHS.landing);
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    const fields = isLast ? [...step.fields, 'terms'] : step.fields;
    if (!validateFields(fields)) return;
    if (!isLast) {
      setStepIndex((i) => i + 1);
      return;
    }

    const { confirmPassword, terms, ...data } = values;
    if (values.role === 'provider' && values.providerKind === 'company') data.fullName = values.companyName;
    const payload =
      values.role === 'provider'
        ? data
        : Object.fromEntries(Object.entries(data).filter(([k]) => !STEPS.service.fields.includes(k) && !STEPS.verify.fields.includes(k)));

    setSubmitting(true);
    try {
      await register({ ...payload, phone: normalizeDigits(payload.phone.replace(/[\s-]/g, '')) });
      navigate(values.role === 'provider' ? `${PATHS.login}?registered=1&role=provider` : `${PATHS.login}?registered=1`);
    } catch (err) {
      if (err?.status === 409 && err.data?.field === 'phone') {
        setStepIndex(flow.indexOf('personal'));
        setErrors((prev) => ({ ...prev, phone: err.message }));
      } else {
        setFormError(err?.message || 'حدث خطأ، حاول مرة أخرى');
      }
    } finally {
      setSubmitting(false);
    }
  };

  // Files are checked on pick (type + 10 MB), so invalid ones never enter the form
  const pickDocument = (field) => (file) => {
    if (!isValidDocument(file)) {
      setErrors((prev) => ({ ...prev, [field]: MESSAGES.document }));
      return;
    }
    if (field === 'certificates') setValue('certificates', [...values.certificates, file]);
    else setValue(field, file);
  };

  const confirmRemove = () => {
    const { field, index } = pendingRemove;
    if (field === 'certificates') setValue('certificates', values.certificates.filter((_, i) => i !== index));
    else setValue(field, null);
    setPendingRemove(null);
  };

  const termsField = (
    <div className={styles.full}>
      <Checkbox
        ref={registerRef('terms')}
        checked={values.terms}
        onChange={(e) => setValue('terms', e.target.checked)}
        aria-invalid={!!errors.terms}
        aria-describedby={errors.terms ? 'terms-error' : undefined}
        label={
          <>
            أوافق على <a href="#terms" className={styles.inlineLink}>شروط الاستخدام</a> و
            <a href="#privacy" className={styles.inlineLink}>سياسة الخصوصية</a> <span className={styles.req}>*</span>
          </>
        }
      />
      {errors.terms && (
        <p id="terms-error" className={styles.error} role="alert">
          {errors.terms}
        </p>
      )}
    </div>
  );

  const renderStep = () => {
    switch (stepKey) {
      case 'role':
        return (
          <fieldset className={cx(styles.full, styles.roleFieldset)}>
            <legend className={styles.srOnly}>نوع الحساب</legend>
            <div className={styles.roles}>
              {ROLE_OPTIONS.map((opt, i) => {
                const Icon = isMobile ? opt.mobileIcon : opt.icon;
                const checked = values.role === opt.value;
                return (
                  <label key={opt.value} className={cx(styles.roleCard, checked && styles.roleChecked, errors.role && styles.roleInvalid)}>
                    <input
                      ref={i === 0 ? registerRef('role') : undefined}
                      type="radio"
                      name="role"
                      value={opt.value}
                      checked={checked}
                      onChange={() => setValue('role', opt.value)}
                      className={styles.roleInput}
                    />
                    <span className={styles.roleIcon} aria-hidden="true">
                      <Icon size={24} />
                    </span>
                    <span className={styles.roleBody}>
                      <span className={styles.roleTitle}>{opt.title}</span>
                      <span className={styles.roleText}>{opt.text}</span>
                    </span>
                    <span className={styles.radio} aria-hidden="true" />
                  </label>
                );
              })}
            </div>
            {errors.role && (
              <p className={styles.error} role="alert">
                {errors.role}
              </p>
            )}
            <p className={styles.loginHint}>
              عندك حساب؟ <Link to={PATHS.login}>سجّل الدخول</Link>
            </p>
          </fieldset>
        );

      case 'kind':
        return (
          <fieldset className={cx(styles.full, styles.roleFieldset)}>
            <legend className={styles.srOnly}>فرد أم شركة</legend>
            <div className={styles.roles}>
              {KIND_OPTIONS.map((opt, i) => {
                const Icon = opt.icon;
                const checked = values.providerKind === opt.value;
                return (
                  <label key={opt.value} className={cx(styles.roleCard, checked && styles.roleChecked, errors.providerKind && styles.roleInvalid)}>
                    <input
                      ref={i === 0 ? registerRef('providerKind') : undefined}
                      type="radio"
                      name="providerKind"
                      value={opt.value}
                      checked={checked}
                      onChange={() => setValue('providerKind', opt.value)}
                      className={styles.roleInput}
                    />
                    <span className={styles.roleIcon} aria-hidden="true">
                      <Icon size={24} />
                    </span>
                    <span className={styles.roleBody}>
                      <span className={styles.roleTitle}>{opt.title}</span>
                      <span className={styles.roleText}>{opt.text}</span>
                    </span>
                    <span className={styles.radio} aria-hidden="true" />
                  </label>
                );
              })}
            </div>
            {errors.providerKind && (
              <p className={styles.error} role="alert">
                {errors.providerKind}
              </p>
            )}
          </fieldset>
        );

      case 'company':
        return (
          <>
            <TextField label="اسم الشركة" required placeholder="الاسم كما سيظهر للعملاء" autoComplete="organization" {...bind('companyName')} />
            <TextField
              label="رقم هاتف الشركة"
              required
              type="tel"
              inputMode="tel"
              dir="ltr"
              placeholder="01X XXXX XXXX"
              hint="سنستخدمه لتسجيل الدخول والتواصل"
              autoComplete="tel"
              {...bind('phone')}
            />
            <TextField label="البريد الإلكتروني (اختياري)" type="email" dir="ltr" placeholder="info@company.com" autoComplete="email" {...bind('email')} />
            <TextField label="رقم السجل التجاري" placeholder="مثال: 123456" hint="هل هو إلزامي لكل الشركات؟ قرار مفتوح" inputMode="numeric" {...bind('commercialReg')} />
            <TextField label="عدد أفراد الفريق" required inputMode="numeric" placeholder="مثال: 12" {...bind('teamSize')} />
            <Select label="المقر الرئيسي" required placeholder="اختر المحافظة / المنطقة" options={locationOptions} {...bind('location')} />
          </>
        );

      case 'personal':
        return (
          <>
            <TextField label="الاسم الكامل" required placeholder="الاسم كما سيظهر في ملفك" autoComplete="name" {...bind('fullName')} />
            <TextField
              label="رقم الهاتف"
              required
              type="tel"
              inputMode="tel"
              dir="ltr"
              placeholder="01X XXXX XXXX"
              hint="سنستخدمه لتسجيل الدخول والتواصل"
              autoComplete="tel"
              {...bind('phone')}
            />
            <TextField
              label="البريد الإلكتروني (اختياري)"
              type="email"
              dir="ltr"
              placeholder="name@example.com"
              autoComplete="email"
              {...bind('email')}
            />
            <TextField
              label="تاريخ الميلاد"
              required
              type="date"
              max={new Date().toISOString().slice(0, 10)}
              autoComplete="bday"
              {...bind('birthDate')}
            />
            <RadioPills
              label="النوع"
              required
              name="gender"
              options={GENDERS}
              value={values.gender}
              onChange={(v) => setValue('gender', v)}
              error={errors.gender}
              ref={registerRef('gender')}
            />
            <Select
              label="الموقع"
              required
              placeholder="اختر المحافظة / المنطقة"
              options={locationOptions}
              {...bind('location')}
            />
          </>
        );

      case 'password':
        return (
          <>
            <PasswordField
              label="كلمة المرور"
              required
              autoComplete="new-password"
              hint="8 أحرف على الأقل (القاعدة النهائية يحددها الخادم)"
              {...bind('password')}
            />
            <PasswordField label="تأكيد كلمة المرور" required autoComplete="new-password" {...bind('confirmPassword')} />
            {isLast && termsField}
          </>
        );

      case 'service':
        return (
          <>
            <Select
              label="التصنيف الرئيسي"
              required
              placeholder="اختر التصنيف (سباكة، كهرباء...)"
              options={categoryOptions}
              {...bind('category')}
            />
            <MultiSelect
              label="مناطق العمل"
              required
              placeholder="اختر المناطق التي تغطيها"
              hint="يمكنك اختيار أكثر من منطقة"
              options={locationOptions}
              value={values.workAreas}
              onChange={(v) => setValue('workAreas', v)}
              error={errors.workAreas}
              ref={registerRef('workAreas')}
            />
            <TextField
              label="سنوات الخبرة"
              required
              inputMode="numeric"
              placeholder="عدد السنوات، مثل: خمس سنوات"
              {...bind('experience')}
            />
            <TextField
              label="متوسط السعر (اختياري)"
              placeholder="مثال: 200 جنيه للزيارة"
              hint="يظهر للعملاء كسعر تقريبي"
              {...bind('price')}
            />
            <TextField
              label="نبذة عنك (اختياري)"
              multiline
              maxLength={BIO_MAX}
              placeholder="اكتب نبذة قصيرة عن خدماتك وخبرتك"
              className={styles.full}
              {...bind('bio')}
            />
          </>
        );

      case 'verify':
        return (
          <>
            <section className={styles.full}>
              <h2 className={styles.sectionTitle}>بطاقة الرقم القومي</h2>
              <div className={styles.grid}>
                {[
                  ['idFront', 'الوجه الأمامي للبطاقة'],
                  ['idBack', 'الوجه الخلفي للبطاقة'],
                ].map(([field, label]) => (
                  <FileUpload
                    key={field}
                    ref={registerRef(field)}
                    label={label}
                    required
                    hint="الصورة كاملة وواضحة، والأركان الأربعة ظاهرة."
                    error={errors[field]}
                    file={values[field]}
                    onSelect={pickDocument(field)}
                    onRemove={() => setPendingRemove({ field })}
                  />
                ))}
              </div>
            </section>

            <section className={styles.full}>
              <h2 className={styles.sectionTitle}>الشهادات والخبرات (اختياري)</h2>
              <div className={styles.certs}>
                {values.certificates.map((file, index) => (
                  <FileRow
                    key={`${file.name}-${index}`}
                    file={file}
                    onRemove={() => setPendingRemove({ field: 'certificates', index })}
                  />
                ))}
                <AddFileButton label="إضافة شهادة" onSelect={pickDocument('certificates')} />
                {errors.certificates && (
                  <p className={styles.error} role="alert">
                    {errors.certificates}
                  </p>
                )}
              </div>
            </section>

            <Alert tone="info" title="بعد الإرسال" className={styles.full}>
              ستراجع الإدارة مستنداتك، وتظهر شارة «تم التوثيق» في ملفك بعد الموافقة.
            </Alert>

            {termsField}
          </>
        );

      default:
        return null;
    }
  };

  const submitLabel = !isLast ? 'التالي' : values.role === 'provider' ? 'إنشاء الحساب وإرسال للتوثيق' : 'إنشاء الحساب';

  return (
    <div className={styles.page}>
      <PublicHeader minimal />

      {/* M08–M16 top bar */}
      <div className={styles.mobileBar}>
        <button type="button" className={styles.backBtn} onClick={goBack} aria-label="رجوع">
          <ArrowLeft size={22} className="icon-directional" aria-hidden="true" />
        </button>
        <h1 className={styles.mobileTitle}>إنشاء حساب</h1>
      </div>

      <main className={styles.main} ref={topRef}>
        <form className={styles.card} onSubmit={onSubmit} noValidate>
          <StepProgress current={stepIndex + 1} total={flow.length} label={step.label} />

          <div className={styles.head}>
            <h2 className={styles.title}>{step.title}</h2>
            <p className={styles.subtitle}>{step.subtitle}</p>
          </div>

          {formError && (
            <Alert tone="danger" className={styles.alert}>
              {formError}
            </Alert>
          )}

          <div className={styles.grid}>{renderStep()}</div>

          <div className={cx(styles.actions, stepIndex === 0 && styles.actionsSingle)}>
            {stepIndex > 0 && (
              <Button type="button" variant="secondary" size="lg" className={styles.prevBtn} onClick={goBack} disabled={submitting}>
                السابق
              </Button>
            )}
            <Button type="submit" variant="cta" size="lg" className={styles.nextBtn} loading={submitting}>
              {submitLabel}
            </Button>
          </div>
        </form>
      </main>

      <ConfirmDialog
        open={!!pendingRemove}
        title="حذف الملف؟"
        description="سيتم حذف الملف من طلب التوثيق، ويمكنك رفع ملف آخر بدلًا منه."
        confirmLabel="حذف الملف"
        onConfirm={confirmRemove}
        onCancel={() => setPendingRemove(null)}
      />
    </div>
  );
}
