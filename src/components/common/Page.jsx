import { Fragment } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import Container from '../layout/Container.jsx';
import { cx } from '../../utils/classNames.js';
import styles from './ui.module.css';

// Page frame: breadcrumbs, title, subtitle, actions on the end side, then content.
export default function Page({ title, subtitle, crumbs, actions, children, className }) {
  return (
    <Container>
      <div className={cx(styles.page, className)}>
        {(title || crumbs) && (
          <div>
            {crumbs && <Breadcrumbs items={crumbs} />}
            <div className={styles.pageHead}>
              <div>
                {title && <h1 className={styles.pageTitle}>{title}</h1>}
                {subtitle && <p className={styles.pageSubtitle}>{subtitle}</p>}
              </div>
              {actions}
            </div>
          </div>
        )}
        {children}
      </div>
    </Container>
  );
}

export function Breadcrumbs({ items }) {
  return (
    <nav aria-label="مسار التنقل" className={styles.crumbs}>
      {items.map((c, i) => (
        <Fragment key={c.label}>
          {i > 0 && <ArrowLeft size={14} className="icon-directional" aria-hidden="true" />}
          {c.to ? <Link to={c.to}>{c.label}</Link> : <span aria-current="page">{c.label}</span>}
        </Fragment>
      ))}
    </nav>
  );
}
