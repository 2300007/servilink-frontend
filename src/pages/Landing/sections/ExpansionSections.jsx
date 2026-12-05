import { Link } from 'react-router-dom';
import { Building2, Car, Gift, MessagesSquare, ShieldCheck, Sparkles, User, Users } from 'lucide-react';
import Container from '../../../components/layout/Container.jsx';
import Button from '../../../components/common/Button.jsx';
import { PATHS } from '../../../routes/paths.js';
import x from '../../Expansion.module.css';

// 01 Landing: four bands added before the final CTA (Companies, Roadside, Rewards, Community).
export function CompaniesSection() {
  return (
    <section className={x.band} aria-labelledby="companies-title">
      <Container>
        <div className={x.bandHead}>
          <div>
            <h2 id="companies-title">أفراد وشركات في مكان واحد</h2>
            <p>اختار فني فرد للشغل السريع، أو شركة بفريق وعقد للمشروعات الكبيرة.</p>
          </div>
          <Button variant="secondary" to={PATHS.findServices}>تصفح مقدمي الخدمة</Button>
        </div>
        <div className={x.grid2} style={{ gridTemplateColumns: '1fr 1fr' }}>
          <Link to={PATHS.findServices} className={x.tile}>
            <span className={x.tileIcon}><User size={24} aria-hidden="true" /></span>
            <h3>فنيين أفراد</h3>
            <p>سباكة وكهرباء ونجارة وتكييف، بتقييمات حقيقية من عملاء خلّصوا طلباتهم.</p>
          </Link>
          <Link to={PATHS.findServices} className={x.tile}>
            <span className={x.tileIcon}><Building2 size={24} aria-hidden="true" /></span>
            <h3>شركات موثّقة</h3>
            <p>سجل تجاري موثّق، فريق ثابت، ومشروعات سابقة. اطلب عرض سعر مجاني وغير ملزم.</p>
          </Link>
        </div>
      </Container>
    </section>
  );
}

export function RoadsideBanner() {
  return (
    <section className={`${x.band} ${x.bandDark}`} aria-labelledby="roadside-title">
      <Container>
        <div className={x.between}>
          <div className={x.row}>
            <span className={x.tileIcon}><Car size={26} aria-hidden="true" /></span>
            <div>
              <h2 id="roadside-title" style={{ margin: 0 }}>عربيتك عطلت على الطريق؟</h2>
              <p style={{ margin: '4px 0 0', opacity: 0.85 }}>ونش، بطارية، كاوتش أو بنزين. أقرب مقدم خدمة يوصلك، والوقت والسعر تقديري قبل ما تأكد.</p>
            </div>
          </div>
          <Button variant="cta" size="lg" to={PATHS.roadside}>اطلب مساعدة الآن</Button>
        </div>
      </Container>
    </section>
  );
}

export function RewardsPromo() {
  const items = [
    [Sparkles, 'اكسب نقاط', 'على كل خدمة مكتملة وكل تقييم موثّق.'],
    [Gift, 'استبدلها', 'بخصومات على خدمات ServiLink وعروض الشركاء.'],
    [ShieldCheck, 'اطلع مستوى', 'برونزي ثم فضي ثم ذهبي، بمزايا أكتر.'],
  ];
  return (
    <section className={x.band} aria-labelledby="rewards-title">
      <Container>
        <div className={x.bandHead}>
          <div>
            <h2 id="rewards-title">كل خدمة بتجيبلك نقاط</h2>
            <p>النقاط بتتضاف بعد تأكيد اكتمال الخدمة، ومينفعش تتحول لفلوس.</p>
          </div>
          <Button variant="secondary" to={PATHS.rewards}>اعرف أكتر عن المكافآت</Button>
        </div>
        <div className={x.grid3}>
          {items.map(([Icon, t, d]) => (
            <div key={t} className={x.tile}>
              <span className={x.tileIcon}><Icon size={24} aria-hidden="true" /></span>
              <h3>{t}</h3>
              <p>{d}</p>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}

export function CommunityHighlights() {
  const posts = [
    ['سارة م. · مدينة نصر', 'محتاجة سباك شاطر في الحي السابع، حد يرشحلي؟', 'طلب ترشيح'],
    ['هبة ي. · مدينة نصر', 'قبل ما تغيّر خلاط المطبخ اقفل المحبس الرئيسي الأول.', 'نصيحة'],
    ['أحمد ع. · مصر الجديدة', 'المياه هتقطع بكرة من 9 لـ 3 في شارع الحجاز.', 'تنبيه للجيران'],
  ];
  return (
    <section className={x.band} aria-labelledby="community-title">
      <Container>
        <div className={x.bandHead}>
          <div>
            <h2 id="community-title">اسأل جيرانك</h2>
            <p>مجتمعات محلية لكل منطقة: أسئلة وترشيحات ونصايح. الترشيح رأي شخصي، والتقييم الموثّق من طلب مكتمل.</p>
          </div>
          <Button variant="secondary" to={PATHS.community}>
            <Users size={18} aria-hidden="true" /> انضم للمجتمع
          </Button>
        </div>
        <div className={x.grid3}>
          {posts.map(([who, body, type]) => (
            <Link key={who} to={PATHS.community} className={x.tile}>
              <span className={x.muted}><MessagesSquare size={14} aria-hidden="true" /> {type}</span>
              <h3 style={{ fontSize: 'var(--fs-body)' }}>{body}</h3>
              <p>{who}</p>
            </Link>
          ))}
        </div>
      </Container>
    </section>
  );
}
