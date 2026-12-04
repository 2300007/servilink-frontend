import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import styles from '../Landing.module.css';

export default function SectionHeader({ id, title, subtitle, linkLabel, linkTo }) {
  return (
    <div className={styles.sectionHeader}>
      <div>
        <h2 id={id} className={styles.sectionTitle}>
          {title}
        </h2>
        {subtitle && <p className={styles.sectionSubtitle}>{subtitle}</p>}
      </div>
      {linkLabel && (
        <Link to={linkTo} className={styles.sectionLink}>
          {linkLabel}
          <ArrowRight size={16} className="icon-directional" aria-hidden="true" />
        </Link>
      )}
    </div>
  );
}
