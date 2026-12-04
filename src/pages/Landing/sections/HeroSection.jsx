import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Clock, ClipboardList, MapPin, MessageCircle, Search, Sparkles } from 'lucide-react';
import Container from '../../../components/layout/Container.jsx';
import Button from '../../../components/common/Button.jsx';
import Badge from '../../../components/common/Badge.jsx';
import Avatar from '../../../components/common/Avatar.jsx';
import { useAsync } from '../../../hooks/useAsync.js';
import { useIsMobile } from '../../../hooks/useMediaQuery.js';
import { getFeaturedCategories } from '../../../services/catalogService.js';
import { PATHS, toFindServices, toRegister } from '../../../routes/paths.js';
import styles from '../Landing.module.css';

// Desktop (01) and mobile (M01) use different hero copy.
const COPY = {
  desktop: {
    badge: 'خدمات محلية في مصر',
    title: 'اوصل لمقدم الخدمة المناسب في منطقتك بسهولة',
    lead: 'قارن بين مقدمي الخدمات، راسلهم، واطلب الخدمة من مكان واحد — وتابع طلبك خطوة بخطوة.',
    placeholder: 'إيه الخدمة اللي محتاجها؟',
  },
  mobile: {
    badge: 'منصة خدمات منزلية في مصر',
    title: 'كل خدمات البيت في مكان واحد',
    lead: 'قارن بين مقدمي الخدمة في منطقتك، اقرأ تقييماتهم، واطلب الخدمة وتابعها لحد ما تخلص.',
    placeholder: 'محتاج إيه؟ سباكة، كهرباء...',
  },
};

export default function HeroSection() {
  const isMobile = useIsMobile();
  const copy = isMobile ? COPY.mobile : COPY.desktop;
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const { data: chips } = useAsync(getFeaturedCategories, []);

  const onSubmit = (e) => {
    e.preventDefault();
    navigate(toFindServices({ q: query.trim() }));
  };

  return (
    <section className={styles.hero}>
      <Container>
        <div className={styles.heroGrid}>
          <div className={styles.heroText}>
            <span className={styles.heroBadge}>
              {isMobile ? <Sparkles size={16} aria-hidden="true" /> : <MapPin size={16} aria-hidden="true" />}
              {copy.badge}
            </span>
            <h1 className={styles.heroTitle}>{copy.title}</h1>
            <p className={styles.heroLead}>{copy.lead}</p>

            <form className={styles.search} role="search" onSubmit={onSubmit}>
              <Search size={20} className={styles.searchIcon} aria-hidden="true" />
              <input
                type="search"
                className={styles.searchInput}
                placeholder={copy.placeholder}
                aria-label="ابحث عن خدمة"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              <Button type="submit" variant="cta" size="lg" className={styles.searchBtn} aria-label="ابحث عن خدمة">
                <Search size={isMobile ? 22 : 18} aria-hidden="true" />
                <span className={styles.searchBtnLabel}>ابحث عن خدمة</span>
              </Button>
            </form>

            {chips?.length > 0 && (
              <div className={styles.chips}>
                <span className={styles.chipsLabel}>ابدأ بتصنيف:</span>
                {chips.map((c) => (
                  <Link key={c.id} to={toFindServices({ category: c.id })} className={styles.chip}>
                    {c.short}
                  </Link>
                ))}
              </div>
            )}

            <div className={styles.heroAuth}>
              <Button to={PATHS.login} variant="secondary" size="lg" block>
                تسجيل الدخول
              </Button>
              <Button to={toRegister()} variant="primary" size="lg" block>
                أنشئ حساب
              </Button>
            </div>
          </div>

          <HeroIllustration />
        </div>
      </Container>
    </section>
  );
}

// Decorative preview of the chat → request → booking flow (desktop only).
function HeroIllustration() {
  return (
    <div className={styles.heroPanel} aria-hidden="true">
      <div className={styles.previewCard}>
        <div className={styles.previewProvider}>
          <Avatar name="محمد" size={48} />
          <div>
            <strong>محمد عبد الله</strong>
            <span className={styles.previewMeta}>
              سباكة · مدينة نصر · <span className="num">4.8</span>★
            </span>
          </div>
        </div>
      </div>
      <div className={styles.previewCard}>
        <Badge tone="neutral" icon={MessageCircle}>
          محادثة
        </Badge>
        <p className={styles.previewMessage}>أهلًا، ممكن تفاصيل أكتر عن المشكلة؟</p>
      </div>
      <div className={styles.previewCard}>
        <div className={styles.previewRow}>
          <Badge tone="progress" icon={ClipboardList}>
            طلب خدمة
          </Badge>
          <Badge tone="info" icon={Clock}>
            بانتظار الرد
          </Badge>
        </div>
        <strong className={styles.previewTitle}>تصليح تسريب تحت الحوض</strong>
        <span className={styles.previewMeta}>بانتظار رد مقدم الخدمة</span>
      </div>
      <p className={styles.previewFlow}>محادثة ← طلب خدمة ← حجز مؤكد</p>
    </div>
  );
}
