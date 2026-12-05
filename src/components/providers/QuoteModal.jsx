import { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import Modal from '../common/Modal.jsx';
import Button from '../common/Button.jsx';
import Select from '../forms/Select.jsx';
import TextField from '../forms/TextField.jsx';
import { requestQuote } from '../../services/expansionService.js';
import { PATHS } from '../../routes/paths.js';

// Modal - طلب عرض سعر (05c). The quote is not binding until the customer accepts it.
export default function QuoteModal({ provider, open, onClose }) {
  const [f, setF] = useState({ service: provider.services?.[0] ?? '', area: '', size: '', details: '', when: 'flexible' });
  const [err, setErr] = useState({});
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const set = (k) => (e) => setF((v) => ({ ...v, [k]: e.target.value }));

  const submit = async () => {
    const e = {};
    if (!f.area.trim()) e.area = 'اكتب مكان الشغل';
    if (f.details.trim().length < 10) e.details = 'وصّف الشغل في 10 حروف على الأقل';
    setErr(e);
    if (Object.keys(e).length) return;
    setBusy(true);
    await requestQuote(provider.id, f);
    setBusy(false);
    setSent(true);
  };
  const close = () => {
    setSent(false);
    onClose();
  };

  if (sent)
    return (
      <Modal open={open} onClose={close} title="تم إرسال طلب عرض السعر" footer={<Button variant="cta" to={PATHS.myRequests}>طلباتي</Button>}>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <CheckCircle2 size={36} color="var(--color-success)" aria-hidden="true" />
          <p style={{ margin: 0 }}>{provider.name} هترد عليك بعرض سعر. العرض مش ملزم إلا لما توافق عليه.</p>
        </div>
      </Modal>
    );

  return (
    <Modal
      open={open}
      onClose={close}
      title="طلب عرض سعر"
      description={`من ${provider.name}. عرض السعر غير ملزم لحد ما توافق عليه.`}
      footer={
        <>
          <Button variant="secondary" onClick={close}>إلغاء</Button>
          <Button variant="cta" loading={busy} onClick={submit}>أرسل الطلب</Button>
        </>
      }
    >
      <Select label="الخدمة" value={f.service} onChange={set('service')} options={(provider.services ?? []).map((s) => ({ value: s, label: s }))} />
      <TextField label="مكان الشغل" required value={f.area} onChange={set('area')} error={err.area} placeholder="المنطقة والعنوان" />
      <TextField label="المساحة أو الكمية (اختياري)" value={f.size} onChange={set('size')} placeholder="مثال: شقة 120 م²" />
      <TextField label="تفاصيل الشغل" required multiline value={f.details} onChange={set('details')} error={err.details} />
      <Select
        label="الميعاد"
        value={f.when}
        onChange={set('when')}
        options={[
          { value: 'flexible', label: 'مرن' },
          { value: 'week', label: 'خلال أسبوع' },
          { value: 'month', label: 'خلال شهر' },
        ]}
      />
    </Modal>
  );
}
