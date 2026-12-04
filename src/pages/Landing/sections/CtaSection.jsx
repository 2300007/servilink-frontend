import { IdCard, Sparkles } from 'lucide-react';
import Container from '../../../components/layout/Container.jsx';
import Button from '../../../components/common/Button.jsx';
import { useIsMobile } from '../../../hooks/useMediaQuery.js';
import { PATHS, toRegister } from '../../../routes/paths.js';
import styles from '../Landing.module.css';

export default function CtaSection() {
  const isMobile = useIsMobile();

  if (isMobile) {
    return (
      <section className={styles.cta}>
        <Container>
          <div className={styles.darkPanel}>
            <h2 className={styles.ctaTitle}>عندك مهارة أو صنعة؟</h2>
            <p className={styles.ctaText}>سجّل كمقدم خدمة واستقبل طلبات من عملاء في منطقتك.</p>
            <Button to={toRegister('provider')} variant="cta" size="lg" block>
              انضم كمقدم خدمة
            </Button>
          </div>
        </Container>
      </section>
    );
  }

  return (
    <section className={styles.cta}>
      <Container>
        <div className={styles.ctaGrid}>
          <div className={styles.darkPanel}>
            <span className={`${styles.iconTile} ${styles.tileOrange}`}>
              <Sparkles size={20} aria-hidden="true" />
            </span>
            <h2 className={styles.ctaTitle}>مش عارف تبدأ منين؟</h2>
            <p className={styles.ctaText}>
              اوصف مشكلتك للمساعد الذكي بالعربي، وهو يساعدك تحدد التصنيف ويقترح مقدمي خدمة. القرار النهائي ليك.
            </p>
            <Button to={PATHS.aiAssistant} variant="secondary" className={styles.glassBtn}>
              جرّب المساعد الذكي
            </Button>
          </div>
          <div className={styles.lightPanel}>
            <span className={styles.iconTile}>
              <IdCard size={20} aria-hidden="true" />
            </span>
            <h2 className={styles.ctaTitle}>عندك خبرة في خدمة؟</h2>
            <p className={styles.ctaText}>اعمل ملف لخدماتك، اعرض أعمالك، واستقبل طلبات من عملاء في منطقتك.</p>
            <Button to={toRegister('provider')} variant="primary">
              انضم كمقدم خدمة
            </Button>
          </div>
        </div>
      </Container>
    </section>
  );
}
