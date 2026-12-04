import { useEffect, useState } from 'react';
import Modal from '../common/Modal.jsx';
import Button from '../common/Button.jsx';
import TextField from '../forms/TextField.jsx';
import { cx } from '../../utils/classNames.js';
import styles from './RequestDialogs.module.css';

// M Sheet - سبب الاعتذار (provider declines a request). «سبب آخر» needs a message.
const REASONS = ['مش فاضي في الموعد ده', 'المنطقة بعيدة', 'خارج تخصصي', 'سبب آخر'];

export default function DeclineSheet({ open, onClose, onConfirm, busy }) {
  const [reason, setReason] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      setReason('');
      setMessage('');
      setError('');
    }
  }, [open]);

  const submit = () => {
    if (!reason) return setError('اختار سبب الاعتذار');
    if (reason === 'سبب آخر' && !message.trim()) return setError('اكتب السبب للعميل');
    onConfirm([reason === 'سبب آخر' ? '' : reason, message.trim()].filter(Boolean).join(' — '));
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="اعتذار عن الطلب"
      description="اختار السبب، وهيوصل للعميل عشان يقدر يطلب من حد تاني."
      footer={
        <div className={styles.footer}>
          <Button variant="secondary" size="lg" onClick={onClose}>
            رجوع
          </Button>
          <Button variant="destructive" size="lg" className={styles.grow} onClick={submit} loading={busy}>
            تأكيد الاعتذار
          </Button>
        </div>
      }
    >
      <div className={styles.body}>
        <div className={styles.chips} role="radiogroup" aria-label="سبب الاعتذار">
          {REASONS.map((r) => (
            <button
              key={r}
              type="button"
              role="radio"
              aria-checked={reason === r}
              className={cx(styles.chip, reason === r && styles.chipDanger)}
              onClick={() => {
                setReason(r);
                setError('');
              }}
            >
              {r}
            </button>
          ))}
        </div>
        <TextField multiline rows={3} aria-label="رسالة للعميل" placeholder="رسالة للعميل (اختياري)…" value={message} maxLength={300} onChange={(e) => setMessage(e.target.value)} />
        {error && (
          <p className={styles.error} role="alert">
            {error}
          </p>
        )}
      </div>
    </Modal>
  );
}
