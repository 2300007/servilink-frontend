import { CircleCheck, ClipboardList } from 'lucide-react';
import Avatar from '../common/Avatar.jsx';
import Badge from '../common/Badge.jsx';
import StatusBadge from '../common/StatusBadge.jsx';
import VerifiedBadge from '../common/VerifiedBadge.jsx';
import { cx } from '../../utils/classNames.js';
import styles from './RequestEventCard.module.css';

/*
 * 24 / 24b Request Accepted and 25 / 25b Service Completed (M27, M28, M43, M44).
 * kind: 'accepted' | 'completed'. `viewer` flips the copy and the person shown.
 */
const STEPS = ['تم القبول', 'في الطريق', 'وصل', 'تم الإنجاز'];

export default function RequestEventCard({ kind, request: r, viewer, primary, secondary }) {
  const accepted = kind === 'accepted';
  const other = viewer === 'customer' ? r.providerName : r.customerName;
  const sub = viewer === 'customer' ? `${r.categoryName}${r.providerVerified ? ' · تم التوثيق' : ''}` : r.area;
  const title = accepted ? (viewer === 'customer' ? 'تم قبول طلبك!' : 'قبلت الطلب') : 'تمت الخدمة بنجاح';
  const text = accepted
    ? viewer === 'customer'
      ? 'مقدم الخدمة هيتواصل معك لتأكيد الموعد والعنوان.'
      : 'تواصل مع العميل لتأكيد الموعد والعنوان.'
    : viewer === 'customer'
      ? 'شكرًا لاستخدامك ServiLink. رأيك يساعد العملاء التانيين في اختيار مقدم الخدمة المناسب.'
      : 'أكّد الطرفان إتمام الخدمة. التقييم بيظهر في ملفك بعد ما العميل يقيّم.';
  const reached = accepted ? 1 : STEPS.length;

  return (
    <section className={styles.card} aria-labelledby="event-title">
      <span className={styles.icon} aria-hidden="true">
        <CircleCheck size={36} />
      </span>
      <h1 id="event-title" className={styles.title}>
        {title}
      </h1>
      <div className={styles.badges}>
        <Badge tone="progress" icon={ClipboardList}>
          طلب خدمة
        </Badge>
        <StatusBadge status={accepted ? 'accepted' : 'completed'} label={accepted ? 'تم قبول الطلب' : undefined} />
      </div>
      <p className={styles.text}>{text}</p>
      <div className={styles.person}>
        <Avatar name={other} size={44} />
        <div>
          <p className={styles.name}>
            {other}
            {viewer === 'customer' && r.providerVerified && <VerifiedBadge size={18} />}
          </p>
          <p className={styles.sub}>{sub}</p>
        </div>
      </div>
      {/* Progress is indicative: the platform has no live tracking yet */}
      <ol className={styles.steps} aria-label="مراحل الخدمة">
        {STEPS.map((s, i) => (
          <li key={s} className={cx(styles.step, i < reached && styles.done, i === reached && accepted && styles.current)}>
            <span className={styles.dot} aria-hidden="true" />
            {s}
          </li>
        ))}
      </ol>
      <div className={styles.actions}>
        {primary}
        {secondary}
      </div>
    </section>
  );
}

