import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import Container from '../../../components/layout/Container.jsx';
import CategoryIcon from '../../../components/common/CategoryIcon.jsx';
import { useAsync } from '../../../hooks/useAsync.js';
import { getCategories } from '../../../services/catalogService.js';
import { PATHS, toFindServices } from '../../../routes/paths.js';
import { cx } from '../../../utils/classNames.js';
import SectionHeader from './SectionHeader.jsx';
import styles from '../Landing.module.css';

export default function CategoriesSection() {
  const { data: categories } = useAsync(getCategories, []);

  return (
    <section className={styles.categories} aria-labelledby="categories-title">
      <Container>
        <SectionHeader
          id="categories-title"
          title="التصنيفات"
          subtitle="اختار نوع الخدمة وشوف مقدمي الخدمة المتاحين في منطقتك."
          linkLabel="كل التصنيفات"
          linkTo={PATHS.findServices}
        />
        <ul className={styles.categoryGrid}>
          {(categories ?? []).map((c) => (
            <li key={c.id}>
              <Link to={toFindServices({ category: c.id })} className={styles.categoryCard}>
                <span className={cx(styles.iconTile, styles[`accent-${c.accent}`])}>
                  <CategoryIcon name={c.icon} size={22} />
                </span>
                <h3 className={styles.cardTitle}>{c.name}</h3>
                <p className={styles.cardText}>{c.description}</p>
                <span className={styles.cardLink}>
                  استعرض المزوّدين
                  <ArrowRight size={14} className="icon-directional" aria-hidden="true" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
