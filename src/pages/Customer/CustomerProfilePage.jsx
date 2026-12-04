import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Calendar, Camera, ChevronLeft, History, Mail, MapPin, Pencil, Phone } from 'lucide-react';
import Avatar from '../../components/common/Avatar.jsx';
import Button from '../../components/common/Button.jsx';
import Card from '../../components/common/Card.jsx';
import Page from '../../components/common/Page.jsx';
import { ErrorState, SkeletonCards } from '../../components/common/States.jsx';
import { useAsync } from '../../hooks/useAsync.js';
import { useAuth } from '../../hooks/useAuth.js';
import { useIsMobile } from '../../hooks/useMediaQuery.js';
import { getMyProfile } from '../../services/profileService.js';
import { PATHS } from '../../routes/paths.js';
import { formatDate, formatNumber } from '../../utils/format.js';
import ui from '../../components/common/ui.module.css';
import styles from './Profile.module.css';

const GENDER = { male: 'ذكر', female: 'أنثى' };
export const formatPhone = (p = '') => p.replace(/^(\d{3})(\d{4})(\d{4})$/, '$1 $2 $3');
const birth = (d) => (d ? formatDate(d, 'ar', { day: 'numeric', month: 'long', year: 'numeric' }) : '—');

// 07 Customer Profile — View / M35 My Profile.
export default function CustomerProfilePage() {
  const isMobile = useIsMobile();
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [retry, setRetry] = useState(0);
  const { data: p, loading, error } = useAsync(getMyProfile, [retry]);

  if (error) return <Page title="ملفي الشخصي"><ErrorState onRetry={() => setRetry((n) => n + 1)} /></Page>;
  if (loading) return <Page title="ملفي الشخصي"><SkeletonCards count={2} lines={4} /></Page>;

  if (isMobile) {
    const rows = [
      { icon: Phone, value: <span className="num" dir="ltr">{formatPhone(p.phone)}</span> },
      p.email && { icon: Mail, value: <span dir="ltr">{p.email}</span> },
      { icon: MapPin, value: p.areaLabel },
      { icon: Calendar, value: <span className="num">{birth(p.birthDate)}</span> },
    ].filter(Boolean);
    return (
      <Page className={styles.mobile}>
        <Card className={styles.hero}>
          <Link to={PATHS.customerProfileEdit} className={styles.heroAvatar} aria-label="تغيير الصورة">
            <Avatar name={p.name} src={p.photo} size={80} />
            <span className={styles.camera}>
              <Camera size={16} aria-hidden="true" />
            </span>
          </Link>
          <h1 className={styles.heroName}>{p.name}</h1>
          <p className={styles.muted}>
            عميل منذ <span className="num">{formatDate(p.joinedAt, 'ar', { month: 'long', year: 'numeric' })}</span>
          </p>
          <Button to={PATHS.customerProfileEdit} variant="secondary">
            <Pencil size={18} aria-hidden="true" />
            تعديل الملف
          </Button>
        </Card>

        <Card title="بياناتي">
          <ul className={styles.rows}>
            {rows.map(({ icon: Icon, value }, i) => (
              <li key={i}>
                <span className={styles.rowIcon}>
                  <Icon size={18} aria-hidden="true" />
                </span>
                {value}
              </li>
            ))}
          </ul>
        </Card>

        <Card className={styles.stats}>
          {[
            [p.stats.completed, 'طلب مكتمل'],
            [p.stats.active, 'طلبات نشطة'],
            [p.stats.reviews, 'تقييمات كتبتها'],
          ].map(([n, label]) => (
            <div key={label}>
              <strong className="num">{formatNumber(n)}</strong>
              <span>{label}</span>
            </div>
          ))}
        </Card>

        <Link to={PATHS.customerHistory} className={styles.linkRow}>
          <span className={styles.linkIcon}>
            <History size={20} aria-hidden="true" />
          </span>
          السجل (الطلبات المنتهية)
          <ChevronLeft size={20} className={`${styles.chev} icon-directional`} aria-hidden="true" />
        </Link>
        <button
          type="button"
          className={`${styles.linkRow} ${styles.logout}`}
          onClick={async () => {
            await logout();
            navigate(PATHS.landing, { replace: true });
          }}
        >
          <span className={styles.linkIcon}>
            <ArrowLeft size={20} className="icon-directional" aria-hidden="true" />
          </span>
          تسجيل الخروج
          <ChevronLeft size={20} className={`${styles.chev} icon-directional`} aria-hidden="true" />
        </button>
      </Page>
    );
  }

  return (
    <Page
      title="ملفي الشخصي"
      subtitle="راجع بياناتك وحدّثها عند الحاجة."
      actions={
        <Button to={PATHS.customerProfileEdit} variant="secondary">
          <Pencil size={18} aria-hidden="true" />
          تعديل البيانات
        </Button>
      }
    >
      <Card className={styles.identity}>
        <Avatar name={p.name} src={p.photo} size={96} />
        <div>
          <p className={styles.identityName}>{p.name}</p>
          <p className={styles.muted}>حساب عميل</p>
        </div>
      </Card>
      <Card title="البيانات الشخصية">
        <dl className={ui.facts}>
          {[
            ['الاسم الكامل', p.name],
            ['رقم الهاتف', <span key="p" className="num" dir="ltr">{formatPhone(p.phone)}</span>],
            ['البريد الإلكتروني', p.email ? <span dir="ltr">{p.email}</span> : '—'],
            ['النوع', GENDER[p.gender] ?? '—'],
            ['تاريخ الميلاد', <span key="b" className="num">{birth(p.birthDate)}</span>],
            ['الموقع', p.areaLabel || '—'],
          ].map(([label, value]) => (
            <div key={label} className={ui.fact}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </Card>
    </Page>
  );
}
