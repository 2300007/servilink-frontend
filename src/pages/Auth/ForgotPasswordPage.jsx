import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CircleCheck } from 'lucide-react';
import AuthLayout from '../../layouts/AuthLayout.jsx';
import Alert from '../../components/common/Alert.jsx';
import Button from '../../components/common/Button.jsx';
import TextField from '../../components/forms/TextField.jsx';
import PasswordField from '../../components/forms/PasswordField.jsx';
import OtpInput from '../../components/forms/OtpInput.jsx';
import { useIsMobile } from '../../hooks/useMediaQuery.js';
import { useCountdown } from '../../hooks/useCountdown.js';
import { requestPasswordReset, resetPassword, verifyResetCode } from '../../services/authService.js';
import { PATHS } from '../../routes/paths.js';
import { MESSAGES, isEmail, isEmailOrPhone, isStrongPassword } from '../../utils/validation.js';
import { cx } from '../../utils/classNames.js';
import styles from './AuthForm.module.css';

/*
 * Forgot-password flow on one route, steps kept in memory (the reset token never goes in the URL):
 *   request → 02a / M04   verify → 02b / M05   reset → 02c / M06   done → State "Reset Password — Success" / M07
 * Desktop and mobile frames use different copy; both are kept below.
 */
const STEPS = ['request', 'verify', 'reset', 'done'];
const RESEND_SECONDS = 60;
const CODE_LENGTH = 6;

const COPY = {
  desktop: {
    request: {
      title: 'نسيت كلمة المرور؟',
      subtitle: 'اكتب رقم هاتفك أو بريدك المسجّل، وسنرسل لك رمز تحقق.',
      label: 'رقم الهاتف أو البريد الإلكتروني',
      placeholder: '01X XXXX XXXX',
      hint: 'سيصلك رمز مكوّن من 6 أرقام',
      submit: 'إرسال رمز التحقق',
    },
    verify: { title: 'أدخل رمز التحقق', submit: 'تأكيد الرمز' },
    reset: {
      title: 'كلمة مرور جديدة',
      subtitle: 'اختر كلمة مرور جديدة لحسابك.',
      hint: '8 أحرف على الأقل.',
      confirm: 'تأكيد كلمة المرور الجديدة',
    },
    done: { subtitle: 'يمكنك الآن تسجيل الدخول بكلمة المرور الجديدة' },
  },
  mobile: {
    request: {
      title: 'نسيت كلمة المرور؟',
      subtitle: 'اكتب بريدك أو رقمك وهنبعتلك رمز من 6 أرقام.',
      label: 'البريد الإلكتروني أو رقم الهاتف',
      placeholder: 'name@example.com',
      hint: undefined,
      submit: 'إرسال الرمز',
    },
    verify: { title: 'أدخل الرمز', submit: 'تأكيد' },
    reset: {
      title: 'كلمة مرور جديدة',
      subtitle: '8 أحرف على الأقل، وفيها رقم.',
      hint: undefined,
      confirm: 'تأكيد كلمة المرور',
    },
    done: { subtitle: 'دلوقتي تقدر تسجّل دخول بكلمة المرور الجديدة.' },
  },
};

export default function ForgotPasswordPage() {
  const navigate = useNavigate();
  const copy = useIsMobile() ? COPY.mobile : COPY.desktop;

  const [step, setStep] = useState('request');
  const [identifier, setIdentifier] = useState('');
  const [resetToken, setResetToken] = useState('');
  const countdown = useCountdown(0);

  // Mobile back button walks back through the steps, then leaves the page
  const onBack = () => {
    const i = STEPS.indexOf(step);
    if (i > 0 && step !== 'done') setStep(STEPS[i - 1]);
    else navigate(PATHS.login);
  };

  return (
    <AuthLayout onBack={onBack}>
      {step === 'request' && (
        <RequestStep
          copy={copy.request}
          identifier={identifier}
          setIdentifier={setIdentifier}
          onSent={(resendAfter) => {
            countdown.restart(resendAfter ?? RESEND_SECONDS);
            setStep('verify');
          }}
        />
      )}
      {step === 'verify' && (
        <VerifyStep
          copy={copy.verify}
          identifier={identifier}
          countdown={countdown}
          onVerified={(token) => {
            setResetToken(token);
            setStep('reset');
          }}
        />
      )}
      {step === 'reset' && <ResetStep copy={copy.reset} resetToken={resetToken} onDone={() => setStep('done')} />}
      {step === 'done' && <DoneStep copy={copy.done} />}
    </AuthLayout>
  );
}

function Head({ title, subtitle }) {
  return (
    <div className={styles.head}>
      <h2 className={styles.title}>{title}</h2>
      {subtitle && <p className={cx(styles.subtitle, styles.stepSubtitle)}>{subtitle}</p>}
    </div>
  );
}

function ServerError({ show }) {
  if (!show) return null;
  return (
    <Alert tone="danger" title="حصلت مشكلة" className={styles.alert}>
      حاول تاني بعد شوية.
    </Alert>
  );
}

// ---------- 02a / M04 ----------
function RequestStep({ copy, identifier, setIdentifier, onSent }) {
  const [error, setError] = useState('');
  const [serverError, setServerError] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const inputRef = useRef(null);

  const check = (v) => (!v.trim() ? MESSAGES.required : !isEmailOrPhone(v) ? MESSAGES.emailOrPhone : '');

  const onSubmit = async (e) => {
    e.preventDefault();
    const message = check(identifier);
    setError(message);
    if (message) return inputRef.current?.focus();

    setSubmitting(true);
    setServerError(false);
    try {
      const res = await requestPasswordReset({ identifier });
      onSent(res?.resendAfter);
    } catch {
      setServerError(true);
      setSubmitting(false);
    }
  };

  return (
    <>
      <Head title={copy.title} subtitle={copy.subtitle} />
      <ServerError show={serverError} />
      <form className={styles.form} onSubmit={onSubmit} noValidate>
        <TextField
          ref={inputRef}
          label={copy.label}
          name="identifier"
          dir="ltr"
          inputMode="email"
          autoComplete="username"
          placeholder={copy.placeholder}
          hint={copy.hint}
          value={identifier}
          onChange={(e) => {
            setIdentifier(e.target.value);
            if (error) setError('');
          }}
          onBlur={() => identifier && setError(check(identifier))}
          error={error}
          autoFocus
        />
        <Button type="submit" variant="cta" block loading={submitting} className={styles.submit}>
          {submitting ? 'جاري الإرسال...' : copy.submit}
        </Button>
      </form>
      <p className={styles.footer}>
        <span className={styles.desktopOnly}>
          تذكّرت كلمة المرور؟{' '}
          <Link to={PATHS.login} className={styles.textLink}>
            تسجيل الدخول
          </Link>
        </span>
        <Link to={PATHS.login} className={cx(styles.mobileOnly, styles.backLink)}>
          رجوع لتسجيل الدخول
        </Link>
      </p>
    </>
  );
}

// ---------- 02b / M05 ----------
function VerifyStep({ copy, identifier, countdown, onVerified }) {
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [serverError, setServerError] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);

  const destination = isEmail(identifier) ? 'بريدك المسجّل' : 'رقم هاتفك المسجّل';

  const onSubmit = async (e) => {
    e.preventDefault();
    if (code.length < CODE_LENGTH) return setError(MESSAGES.code);

    setSubmitting(true);
    setServerError(false);
    try {
      const { resetToken } = await verifyResetCode({ identifier, code });
      onVerified(resetToken);
    } catch (err) {
      if (err.status === 422) setError(MESSAGES.code);
      else setServerError(true);
      setSubmitting(false);
    }
  };

  const onResend = async () => {
    setResending(true);
    try {
      const res = await requestPasswordReset({ identifier });
      setCode('');
      setError('');
      countdown.restart(res?.resendAfter ?? RESEND_SECONDS);
    } catch {
      setServerError(true);
    } finally {
      setResending(false);
    }
  };

  return (
    <>
      <div className={styles.head}>
        <h2 className={styles.title}>{copy.title}</h2>
        <p className={cx(styles.subtitle, styles.stepSubtitle)}>
          <span className={styles.desktopOnly}>أرسلنا رمزًا من 6 أرقام إلى {destination}</span>
          <span className={styles.mobileOnly}>
            بعتنا رمز من 6 أرقام على <bdi className="num">{identifier}</bdi>
          </span>
        </p>
      </div>
      <ServerError show={serverError} />
      <form className={styles.form} onSubmit={onSubmit} noValidate>
        <OtpInput
          length={CODE_LENGTH}
          value={code}
          onChange={(v) => {
            setCode(v);
            if (error) setError('');
          }}
          error={error}
          autoFocus
        />
        {error && (
          <p className={styles.codeError} role="alert">
            {error}
          </p>
        )}

        {/* Mobile: countdown sits between the boxes and the button (M05) */}
        <p className={cx(styles.resend, styles.mobileOnly)}>
          <ResendControl countdown={countdown} resending={resending} onResend={onResend} />
        </p>

        <Button type="submit" variant="cta" block loading={submitting} className={styles.submit}>
          {submitting ? 'جاري التأكيد...' : copy.submit}
        </Button>
      </form>
      <p className={cx(styles.footer, styles.resend, styles.desktopOnly)}>
        لم يصلك الرمز؟ <ResendControl countdown={countdown} resending={resending} onResend={onResend} />
      </p>
    </>
  );
}

function ResendControl({ countdown, resending, onResend }) {
  if (countdown.running) {
    return (
      <span aria-live="polite">
        إعادة الإرسال بعد <span className="num">{countdown.mmss}</span>
      </span>
    );
  }
  return (
    <button type="button" className={styles.resendBtn} onClick={onResend} disabled={resending}>
      {resending ? 'جاري الإرسال...' : 'إعادة الإرسال'}
    </button>
  );
}

// ---------- 02c / M06 ----------
function ResetStep({ copy, resetToken, onDone }) {
  const [values, setValues] = useState({ password: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const refs = { password: useRef(null), confirm: useRef(null) };

  const rules = {
    password: (v) => (!v ? MESSAGES.required : !isStrongPassword(v) ? MESSAGES.password : ''),
    confirm: (v) => (!v ? MESSAGES.required : v !== values.password ? MESSAGES.passwordMatch : ''),
  };

  const setField = (name) => (e) => {
    setValues((v) => ({ ...v, [name]: e.target.value }));
    if (errors[name]) setErrors((er) => ({ ...er, [name]: '' }));
  };
  const onBlur = (name) => () => values[name] && setErrors((er) => ({ ...er, [name]: rules[name](values[name]) }));

  const onSubmit = async (e) => {
    e.preventDefault();
    const found = { password: rules.password(values.password), confirm: rules.confirm(values.confirm) };
    setErrors(found);
    const first = ['password', 'confirm'].find((k) => found[k]);
    if (first) return refs[first].current?.focus();

    setSubmitting(true);
    setServerError(false);
    try {
      await resetPassword({ resetToken, password: values.password });
      onDone();
    } catch {
      setServerError(true);
      setSubmitting(false);
    }
  };

  return (
    <>
      <Head title={copy.title} subtitle={copy.subtitle} />
      <ServerError show={serverError} />
      <form className={styles.form} onSubmit={onSubmit} noValidate>
        <PasswordField
          ref={refs.password}
          label="كلمة المرور الجديدة"
          name="new-password"
          autoComplete="new-password"
          placeholder="••••••••"
          hint={copy.hint}
          value={values.password}
          onChange={setField('password')}
          onBlur={onBlur('password')}
          error={errors.password}
          autoFocus
        />
        <PasswordField
          ref={refs.confirm}
          label={copy.confirm}
          name="confirm-password"
          autoComplete="new-password"
          placeholder="••••••••"
          value={values.confirm}
          onChange={setField('confirm')}
          onBlur={onBlur('confirm')}
          error={errors.confirm}
        />
        <Button type="submit" variant="cta" block loading={submitting} className={styles.submit}>
          {submitting ? 'جاري الحفظ...' : 'حفظ كلمة المرور'}
        </Button>
      </form>
    </>
  );
}

// ---------- State "Reset Password — Success" / M07 ----------
function DoneStep({ copy }) {
  return (
    <div className={styles.successBody} role="status">
      <span className={styles.successIcon} aria-hidden="true">
        <CircleCheck size={28} />
      </span>
      <Head title="تم تغيير كلمة المرور" subtitle={copy.subtitle} />
      <Button to={PATHS.login} variant="cta" block className={cx(styles.submit, styles.successAction)}>
        تسجيل الدخول
      </Button>
    </div>
  );
}
