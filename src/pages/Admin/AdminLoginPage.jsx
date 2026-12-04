import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { ArrowRight, Lock, ShieldCheck, Smartphone } from 'lucide-react';
import Alert from '../../components/common/Alert.jsx';
import Button from '../../components/common/Button.jsx';
import OtpInput from '../../components/forms/OtpInput.jsx';
import PasswordField from '../../components/forms/PasswordField.jsx';
import TextField from '../../components/forms/TextField.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { useForm } from '../../hooks/useForm.js';
import { adminLogin, verifyAdmin2fa } from '../../services/adminService.js';
import { PATHS } from '../../routes/paths.js';
import { MESSAGES, isEmail } from '../../utils/validation.js';
import styles from './AdminLogin.module.css';

/* A0 work email + password → A0b 6-digit authenticator code. Mock code: 123456. */
const RULES = {
  email: (v) => (!v.trim() ? MESSAGES.required : !isEmail(v) ? MESSAGES.email : ''),
  password: (v) => (!v ? MESSAGES.required : ''),
};

export default function AdminLoginPage() {
  const { user, startSession } = useAuth();
  const navigate = useNavigate();
  const form = useForm({ email: '', password: '' }, RULES);
  const [challengeId, setChallengeId] = useState(null);
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (user?.role === 'admin') return <Navigate to={PATHS.adminDashboard} replace />;

  const submitCredentials = async (e) => {
    e.preventDefault();
    if (!form.validateFields(['email', 'password'])) return;
    setBusy(true);
    setError('');
    try {
      const res = await adminLogin(form.values);
      setChallengeId(res.challengeId);
    } catch (err) {
      setError(err.message || 'تعذّر تسجيل الدخول');
    } finally {
      setBusy(false);
    }
  };

  const submitCode = async (e) => {
    e.preventDefault();
    if (code.length < 6) return setError('اكتب الرمز المكون من 6 أرقام');
    setBusy(true);
    setError('');
    try {
      const session = await verifyAdmin2fa({ challengeId, code });
      startSession(session, false);
      navigate(PATHS.adminDashboard, { replace: true });
    } catch (err) {
      setError(err.message || MESSAGES.code);
      setCode('');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className={styles.page}>
      <Link to={PATHS.landing} className={styles.back}>
        <ArrowRight size={20} aria-hidden="true" />
        العودة للموقع
      </Link>

      <main className={styles.card}>
        <span className={styles.icon}>
          {challengeId ? <Smartphone size={24} aria-hidden="true" /> : <ShieldCheck size={24} aria-hidden="true" />}
        </span>

        {!challengeId ? (
          <form onSubmit={submitCredentials} noValidate className={styles.form}>
            <div className={styles.head}>
              <h1>لوحة الإدارة</h1>
              <p>دخول خاص بفريق إدارة منصة ServiLink فقط.</p>
            </div>
            {error && <Alert tone="danger">{error}</Alert>}
            <TextField label="البريد الإلكتروني للعمل" type="email" dir="ltr" autoComplete="username" placeholder="admin@servilink.com" {...form.bind('email')} />
            <PasswordField label="كلمة المرور" autoComplete="current-password" {...form.bind('password')} />
            <Button type="submit" size="lg" block loading={busy}>
              {busy ? 'جارٍ التحقق...' : 'متابعة'}
            </Button>
            <p className={styles.note}>
              <Lock size={18} aria-hidden="true" />
              سيُطلب منك رمز تحقق من تطبيق المصادقة بعد كلمة المرور. كل عمليات الدخول مسجّلة.
            </p>
          </form>
        ) : (
          <form onSubmit={submitCode} noValidate className={styles.form}>
            <div className={styles.head}>
              <h1>التحقق بخطوتين</h1>
              <p>اكتب الرمز المكون من 6 أرقام من تطبيق المصادقة.</p>
            </div>
            {error && <Alert tone="danger">{error}</Alert>}
            <OtpInput value={code} onChange={setCode} error={!!error} autoFocus />
            <Button type="submit" size="lg" block loading={busy} disabled={code.length < 6}>
              {busy ? 'جارٍ التحقق...' : 'تأكيد ودخول'}
            </Button>
            <button
              type="button"
              className={styles.link}
              onClick={() => {
                setChallengeId(null);
                setCode('');
                setError('');
              }}
            >
              استخدام حساب آخر
            </button>
          </form>
        )}
      </main>
    </div>
  );
}
