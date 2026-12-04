import { Link } from 'react-router-dom';
import { Briefcase, MapPin, MessageCircle, Star } from 'lucide-react';
import Avatar from '../common/Avatar.jsx';
import Button from '../common/Button.jsx';
import VerifiedBadge from '../common/VerifiedBadge.jsx';
import { toProvider } from '../../routes/paths.js';
import { formatNumber } from '../../utils/format.js';
import styles from './ProviderResultCard.module.css';

// One result (04 Find Services / M21). Desktop: «اطلب الخدمة» + «راسل»; mobile: «عرض الملف» + «راسل».
export default function ProviderResultCard({ provider: p, onMessage, onRequest, canAct }) {
  return (
    <article className={styles.card}>
      <Link to={toProvider(p.id)} className={styles.avatarLink} aria-label={`الملف الشخصي لـ ${p.name}`}>
        <Avatar name={p.name} size={80} className={styles.avatar} />
      </Link>

      <div className={styles.body}>
        <h3 className={styles.name}>
          <Link to={toProvider(p.id)}>{p.name}</Link>
          {p.verified && <VerifiedBadge size={20} />}
        </h3>
        <p className={styles.meta}>
          <span>
            <Briefcase size={14} aria-hidden="true" />
            {p.categoryName}
          </span>
          <span>
            <MapPin size={14} aria-hidden="true" />
            {p.area}
          </span>
        </p>
        <p className={styles.bio}>{p.bio}</p>
        <div className={styles.foot}>
          <ul className={styles.services}>
            {p.services.slice(0, 2).map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
          <span className={styles.rating}>
            <Star size={16} aria-hidden="true" />
            {p.reviews ? (
              <>
                <span className="num">{formatNumber(p.rating)}</span>
                <span>
                  (<span className="num">{formatNumber(p.reviews)}</span> تقييم)
                </span>
              </>
            ) : (
              'لم يتم التقييم بعد'
            )}
          </span>
        </div>
      </div>

      <div className={styles.actions}>
        {canAct && (
          <Button variant="cta" className={styles.requestBtn} onClick={() => onRequest(p.id)}>
            اطلب الخدمة
          </Button>
        )}
        <Button to={toProvider(p.id)} variant="primary" className={styles.profileBtn}>
          عرض الملف
        </Button>
        {canAct && (
          <Button variant="secondary" onClick={() => onMessage(p.id)}>
            <MessageCircle size={18} aria-hidden="true" className={styles.msgIcon} />
            راسل
          </Button>
        )}
      </div>
    </article>
  );
}
