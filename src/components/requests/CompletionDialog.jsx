import { Check, CircleCheck, Clock } from 'lucide-react';
import Modal from '../common/Modal.jsx';
import Button from '../common/Button.jsx';
import styles from './RequestDialogs.module.css';

// 17 Service Completion Confirmation / M Sheet - تأكيد إتمام الخدمة.
export default function CompletionDialog({ open, onClose, onConfirm, busy, request, viewer }) {
  if (!request) return null;
  const otherConfirmed = viewer === 'customer' ? request.providerConfirmedAt : request.customerConfirmedAt;
  const otherLabel = viewer === 'customer' ? 'مقدم الخدمة' : 'العميل';
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="تأكيد إتمام الخدمة"
      description={`هل تمت خدمة «${request.title}» بالكامل؟`}
      footer={
        <div className={styles.footer}>
          <Button variant="secondary" size="lg" onClick={onClose}>
            رجوع
          </Button>
          <Button variant="cta" size="lg" className={styles.grow} onClick={onConfirm} loading={busy}>
            <Check size={18} aria-hidden="true" />
            نعم، تمت الخدمة
          </Button>
        </div>
      }
    >
      <ul className={styles.facts}>
        <li>
          {otherConfirmed ? <CircleCheck size={18} aria-hidden="true" /> : <Clock size={18} aria-hidden="true" />}
          {otherConfirmed ? `${otherLabel} أكّد الإتمام` : `${otherLabel} لم يؤكد بعد`}
        </li>
        <li>
          <Clock size={18} aria-hidden="true" />
          {otherConfirmed ? 'بتأكيدك تتحول الحالة إلى «مكتمل»' : `بعد تأكيدك هنستنى تأكيد ${otherLabel}`}
          {viewer === 'customer' && ' ويتاح التقييم'}
        </li>
      </ul>
    </Modal>
  );
}
