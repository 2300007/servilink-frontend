import { Link } from 'react-router-dom';
import { ChevronRight, MapPin, Star, Wrench } from 'lucide-react';
import Container from '../../../components/layout/Container.jsx';
import Avatar from '../../../components/common/Avatar.jsx';
import Button from '../../../components/common/Button.jsx';
import { useAsync } from '../../../hooks/useAsync.js';
import { useIsMobile } from '../../../hooks/useMediaQuery.js';
import { getFeaturedProviders } from '../../../services/catalogService.js';
import { PATHS, toProvider } from '../../../routes/paths.js';
import { formatNumber } from '../../../utils/format.js';
import VerifiedBadge from '../../../components/common/VerifiedBadge.jsx';
import SectionHeader from './SectionHeader.jsx';
import styles from '../Landing.module.css';

// Developer note (01 Landing): the providers here are demo data; show the section only with real profiles.
export default function ProvidersSection() {
  const isMobile = useIsMobile();
  const { data: providers } = useAsync(() => getFeaturedProviders({ limit: 3 }), []);

  if (!providers?.length) return null;

  return (
    <section className={styles.providers} aria-labelledby="providers-title">
      <Container>
        {isMobile ? (
          <>
            <h2 id="providers-title" className={styles.sectionTitle}>
              مقدمو خدمة موثّقون
            </h2>
            <ul className={styles.providerList}>
              {providers.slice(0, 2).map((p) => (
                <li key={p.id}>
                  <ProviderRow provider={p} />
                </li>
              ))}
            </ul>
          </>
        ) : (
          <>
            <SectionHeader
              id="providers-title"
              title="مقدمو خدمة على المنصة"
              subtitle="مقدمو خدمة موثّقون بتقييمات من عملاء أكملوا طلباتهم"
              linkLabel="ابحث عن مقدم خدمة"
              linkTo={PATHS.findServices}
            />
            <ul className={styles.providerGrid}>
              {providers.map((p) => (
                <li key={p.id}>
                  <ProviderCard provider={p} />
                </li>
              ))}
            </ul>
          </>
        )}
      </Container>
    </section>
  );
}

function Rating({ provider }) {
  return (
    <span className={styles.rating}>
      <Star size={16} aria-hidden="true" />
      <span className="num">{formatNumber(provider.rating)}</span>
      <span>
        (<span className="num">{formatNumber(provider.reviews)}</span> تقييم)
      </span>
    </span>
  );
}

function ProviderCard({ provider }) {
  return (
    <article className={styles.providerCard}>
      <Link to={toProvider(provider.id)} className={styles.providerHead}>
        <Avatar name={provider.name} size={48} />
        <div>
          <h3 className={styles.providerName}>{provider.name}</h3>
          <div className={styles.providerMeta}>
            <span>
              <Wrench size={14} aria-hidden="true" />
              {provider.categoryName}
            </span>
            <span>
              <MapPin size={14} aria-hidden="true" />
              {provider.area}
            </span>
          </div>
        </div>
      </Link>
      <p className={styles.cardText}>{provider.bio}</p>
      <ul className={styles.serviceTags}>
        {provider.services.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ul>
      <div className={styles.providerFooter}>
        <Rating provider={provider} />
        <div className={styles.providerActions}>
          {/* Guests must sign in first (navigation map: «راسل» → 02 Login) */}
          <Button to={PATHS.login} variant="cta" size="sm">
            اطلب الخدمة
          </Button>
          <Button to={PATHS.login} variant="secondary" size="sm">
            راسل
          </Button>
        </div>
      </div>
    </article>
  );
}

function ProviderRow({ provider }) {
  return (
    <Link to={toProvider(provider.id)} className={styles.providerRow}>
      <Avatar name={provider.name} size={56} />
      <div className={styles.providerRowBody}>
        <strong className={styles.providerName}>
          {provider.name}
          {provider.verified && <VerifiedBadge size={20} />}
        </strong>
        <span className={styles.providerRowMeta}>
          {provider.categoryName} · {provider.area}
        </span>
        <Rating provider={provider} />
      </div>
      <ChevronRight size={22} className={`${styles.rowChevron} icon-directional`} aria-hidden="true" />
    </Link>
  );
}
