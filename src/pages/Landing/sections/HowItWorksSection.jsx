import { CalendarCheck, CircleCheck, ClipboardList, MessageCircle, Search, Star, User } from 'lucide-react';
import Container from '../../../components/layout/Container.jsx';
import Badge from '../../../components/common/Badge.jsx';
import { useIsMobile } from '../../../hooks/useMediaQuery.js';
import SectionHeader from './SectionHeader.jsx';
import styles from '../Landing.module.css';

const STEPS_DESKTOP = [
  { icon: Search, title: 'ابحث', text: 'اكتب الخدمة اللي محتاجها أو اختار تصنيف.' },
  { icon: User, title: 'قارن', text: 'افتح ملفات مقدمي الخدمة وشوف خدماتهم وأعمالهم.' },
  { icon: MessageCircle, title: 'تواصل واطلب', text: 'راسل مقدم الخدمة أو ابعت طلب خدمة بتفاصيلك.' },
  { icon: CircleCheck, title: 'تابع وقيّم', text: 'تابع حالة طلبك، وبعد اكتمال الخدمة قيّم تجربتك.' },
];

const STEPS_MOBILE = [
  { icon: Search, title: 'ابحث وقارن', text: 'اختار التصنيف والمنطقة، وقارن بالتقييمات.' },
  { icon: MessageCircle, title: 'اطلب وراسل', text: 'ابعت طلبك واتكلم مع مقدم الخدمة قبل ما يقبل.' },
  { icon: Star, title: 'تابع وقيّم', text: 'تابع حالة الطلب لحد ما يخلص، وبعدين قيّم.' },
];

// Explains the three status words used across the product.
const LEGEND = [
  { tone: 'neutral', icon: MessageCircle, label: 'محادثة', text: 'رسائل للاستفسار — مش حجز' },
  { tone: 'progress', icon: ClipboardList, label: 'طلب خدمة', text: 'طلب بتفاصيلك — بانتظار رد مقدم الخدمة' },
  { tone: 'success', icon: CalendarCheck, label: 'حجز مؤكد', text: 'موعد تم تأكيده' },
];

export default function HowItWorksSection() {
  const isMobile = useIsMobile();
  const steps = isMobile ? STEPS_MOBILE : STEPS_DESKTOP;

  return (
    <section id="how-it-works" className={styles.how} aria-labelledby="how-title">
      <Container>
        <SectionHeader
          id="how-title"
          title={isMobile ? 'إزاي المنصة بتشتغل' : 'إزاي المنصة بتشتغل؟'}
          subtitle="أربع خطوات بسيطة من البحث لحد تقييم الخدمة."
        />
        <ol className={styles.steps}>
          {steps.map(({ icon: Icon, title, text }, i) => (
            <li key={title} className={styles.stepCard}>
              <div className={styles.stepHead}>
                <span className={styles.iconTile}>
                  <Icon size={20} aria-hidden="true" />
                </span>
                <span className={`${styles.stepNum} num`}>{i + 1}</span>
              </div>
              <div>
                <h3 className={styles.stepTitle}>{title}</h3>
                <p className={styles.cardText}>{text}</p>
              </div>
            </li>
          ))}
        </ol>
        <ul className={styles.legend}>
          {LEGEND.map(({ tone, icon, label, text }) => (
            <li key={label}>
              <Badge tone={tone} icon={icon}>
                {label}
              </Badge>
              <span>{text}</span>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
