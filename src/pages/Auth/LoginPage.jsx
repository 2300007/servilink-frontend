import { useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import AuthLayout from '../../layouts/AuthLayout.jsx';
import Alert from '../../components/common/Alert.jsx';
import Button from '../../components/common/Button.jsx';
import TextField from '../../components/forms/TextField.jsx';
import PasswordField from '../../components/forms/PasswordField.jsx';
import Checkbox from '../../components/forms/Checkbox.jsx';
import SegmentedControl from '../../components/forms/SegmentedControl.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { PATHS, toRegister } from '../../routes/paths.js';
import { MESSAGES, isEmailOrPhone, validate } from '../../utils/validation.js';
import styles from './AuthForm.module.css';

/*
 * 02 Login (+ "Provider selected", "After sign-up", "State - Login — Error & Loading") / M03, M03b, M03c.
 * Query params: ?role=provider preselects the provider tab; ?registered=1 shows the "account created" banner.
 */
const ROLES = [
  { value: 'customer', label: 'عميل' },
  { value: 'provider', label: 'مقدم خدمة' },
];

const HOME_BY_ROLE = { customer: PATHS.customerDashboard, provider: PATHS.providerDashboard };

const RULES = {
  identifier: (v) => (!v.trim() ? MESSAGES.required : !isEmailOrPhone(v) ? MESSAGES.emailOrPhone : ''),
  password: (v) => (!v ? MESSAGES.required : ''),
};

export default function LoginPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { login } = useAuth();

  const [role, setRole] = useState(params.get('role') === 'provider' ? 'provider' : 'customer');
  const [values, setValues] = useState({ identifier: '', password: '', remember: false });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const justRegistered = params.get('registered') === '1' && !formError;

  const refs = { identifier: useRef(null), password: useRef(null) };

  const setField = (name) => (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setValues((v) => ({ ...v, [name]: value }));
    if (errors[name]) setErrors((er) => ({ ...er, [name]: '' })); // clear once the user edits
  };

  // Validate a field on blur (spec §5)
  const onBlur = (name) => () => {
    if (!values[name]) return; // don't nag on empty fields until submit
    setErrors((er) => ({ ...er, [name]: RULES[name](values[name]) }));
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    const found = validate(values, RULES);
    setErrors(found);
    const first = Object.keys(RULES).find((k) => found[k]);
    if (first) {
      refs[first].current?.focus();
      return;
    }

    setSubmitting(true);
    try {
      const user = await login({ ...values, role });
      // ?next= comes from RequireAuth; only same-site paths are followed
      const next = params.get('next');
      const section = next?.split(/[/?#]/)[1];
      const otherRole = ['customer', 'provider', 'admin'].includes(section) && section !== user.role;
      const safeNext = next && next.startsWith('/') && !next.startsWith('//') && !otherRole ? next : null;
      navigate(safeNext ?? HOME_BY_ROLE[user.role] ?? PATHS.landing, { replace: true });
    } catch (err) {
      setFormError(err.status === 401 || !err.status ? 'invalid' : 'server');
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout>
      <div className={styles.head}>
        <h2 className={styles.title}>تسجيل الدخول</h2>
        <p className={styles.subtitle}>أهلًا بعودتك! سجّل دخولك لمتابعة طلباتك ومحادثاتك.</p>
      </div>

      {formError === 'invalid' && (
        <Alert tone="danger" title="البيانات غير صحيحة" className={styles.alert}>
          راجع البريد/الهاتف وكلمة المرور وحاول تاني.
        </Alert>
      )}
      {formError === 'server' && (
        <Alert tone="danger" title="حصلت مشكلة" className={styles.alert}>
          مش قادرين نسجّل دخولك دلوقتي. حاول تاني بعد شوية.
        </Alert>
      )}
      {justRegistered && (
        <Alert tone="success" title="تم إنشاء حسابك بنجاح!" className={styles.alert}>
          سجّل الدخول بالبيانات اللى أنشأت بيها الحساب للمتابعة.
        </Alert>
      )}

      <form className={styles.form} onSubmit={onSubmit} noValidate>
        <SegmentedControl label="سجّل الدخول كـ" name="role" options={ROLES} value={role} onChange={setRole} />

        <TextField
          ref={refs.identifier}
          label="البريد الإلكتروني أو رقم الهاتف"
          name="identifier"
          type="text"
          dir="ltr"
          inputMode="email"
          autoComplete="username"
          placeholder="name@example.com"
          value={values.identifier}
          onChange={setField('identifier')}
          onBlur={onBlur('identifier')}
          error={errors.identifier}
        />

        <PasswordField
          ref={refs.password}
          label="كلمة المرور"
          name="password"
          autoComplete="current-password"
          placeholder="••••••••"
          value={values.password}
          onChange={setField('password')}
          onBlur={onBlur('password')}
          error={errors.password}
        />

        <div className={styles.row}>
          <Checkbox label="تذكّرني" checked={values.remember} onChange={setField('remember')} />
          <Link to={PATHS.forgotPassword} className={styles.link}>
            نسيت كلمة المرور؟
          </Link>
        </div>

        <Button type="submit" variant="cta" block loading={submitting} className={styles.submit}>
          {submitting ? 'جاري الدخول...' : 'تسجيل الدخول'}
        </Button>
      </form>

      <p className={styles.footer}>
        ليس لديك حساب؟{' '}
        <Link to={toRegister(role === 'provider' ? 'provider' : undefined)} className={styles.registerLink}>
          <span className={styles.desktopOnly}>إنشاء حساب</span>
          <span className={styles.mobileOnly}>إنشاء حساب جديد</span>
        </Link>
      </p>
    </AuthLayout>
  );
}
