import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, CircleCheck } from 'lucide-react';
import { PATHS } from '../routes/paths.js';
import logoWhite from '../assets/logo/ServiLink_Logo_Full_White.png';
import styles from './AuthLayout.module.css';

/*
 * Auth screens (02 Login, M03 Login): desktop = brand panel + form side by side;
 * mobile = brand header + form in a bottom sheet.
 * Brand copy defaults to the "أهلًا بعودتك" panel shared by 02 Login and 02a–02c; pages may override it.
 * Mobile bar: logo at the start, back button at the end (M04–M07; M03 shows them swapped).
 * `onBack` lets multi-step pages go to their previous step instead of the previous URL.
 */
const DEFAULT_BRAND = {
  title: 'أهلًا بعودتك',
  text: 'تابع طلباتك، راسل مقدمي الخدمة، واعرف حالة كل طلب في مكان واحد.',
  mobileText: 'تابع طلباتك وراسل مقدمي الخدمة من مكان واحد.',
  points: ['محادثات مرتبطة بطلباتك', 'حالة واضحة لكل طلب', 'بياناتك خاصة ومش بتظهر للعامة'],
};

export default function AuthLayout({
  title = DEFAULT_BRAND.title,
  text = DEFAULT_BRAND.text,
  mobileText = DEFAULT_BRAND.mobileText,
  points = DEFAULT_BRAND.points,
  onBack,
  children,
}) {
  const navigate = useNavigate();
  const location = useLocation();
  const goBack = onBack ?? (() => (location.key !== 'default' ? navigate(-1) : navigate(PATHS.landing)));

  return (
    <div className={styles.page}>
      <aside className={styles.brand}>
        <div className={styles.mobileBar}>
          <Link to={PATHS.landing} className={styles.logoMobile}>
            <img src={logoWhite} alt="ServiLink" />
          </Link>
          <button type="button" className={styles.backBtn} onClick={goBack} aria-label="رجوع">
            <ArrowLeft size={22} className="icon-directional" aria-hidden="true" />
          </button>
        </div>

        <div className={styles.brandInner}>
          <Link to={PATHS.landing} className={styles.logoTile}>
            <img src={logoWhite} alt="ServiLink" />
          </Link>
          <h1 className={styles.brandTitle}>{title}</h1>
          <p className={styles.brandText}>
            <span className={styles.desktopOnly}>{text}</span>
            <span className={styles.mobileOnly}>{mobileText ?? text}</span>
          </p>
          {points.length > 0 && (
            <ul className={styles.points}>
              {points.map((p) => (
                <li key={p}>
                  <CircleCheck size={18} aria-hidden="true" />
                  {p}
                </li>
              ))}
            </ul>
          )}
        </div>
      </aside>

      <main className={styles.formSide}>
        <span className={styles.handle} aria-hidden="true" />
        <div className={styles.formInner}>{children}</div>
      </main>
    </div>
  );
}
