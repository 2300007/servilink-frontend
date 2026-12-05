import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { CheckCircle2, Copy, Gift } from 'lucide-react';
import Page from '../../components/common/Page.jsx';
import Card from '../../components/common/Card.jsx';
import Button from '../../components/common/Button.jsx';
import Modal from '../../components/common/Modal.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import { SkeletonCards } from '../../components/common/States.jsx';
import { useAsync } from '../../hooks/useAsync.js';
import { useToast } from '../../hooks/useToast.js';
import { getReward, redeemReward } from '../../services/expansionService.js';
import { PATHS } from '../../routes/paths.js';
import { formatDate, formatNumber } from '../../utils/format.js';
import x from '../Expansion.module.css';

// 31 Reward Details → Modal «تأكيد الاستبدال» → 32 Redemption Success.
export default function RewardDetailsPage() {
  const { rewardId } = useParams();
  const toast = useToast();
  const { data: r, loading } = useAsync(() => getReward(rewardId), [rewardId]);
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(null);

  const crumbs = [{ label: 'المكافآت', to: PATHS.rewards }, { label: r?.title ?? 'المكافأة' }];
  if (loading) return <Page crumbs={crumbs}><SkeletonCards count={2} /></Page>;
  if (!r) return <Page crumbs={crumbs}><EmptyState icon={Gift} title="المكافأة دي مش متاحة" /></Page>;

  const onRedeem = async () => {
    setBusy(true);
    try {
      setDone(await redeemReward(r.id));
      setConfirm(false);
    } catch (e) {
      toast(e.message, 'danger');
    } finally {
      setBusy(false);
    }
  };

  if (done)
    return (
      <Page crumbs={[{ label: 'المكافآت', to: PATHS.rewards }, { label: 'تم الاستبدال' }]}>
        <Card>
          <div className={x.center}>
            <span className={x.success}><CheckCircle2 size={36} aria-hidden="true" /></span>
            <h1 style={{ margin: 0 }}>تم الاستبدال بنجاح</h1>
            <p className={x.muted}>{done.coupon.title} · صالح حتى {formatDate(done.coupon.expiresAt)}</p>
            <span className={x.code}>{done.coupon.code}</span>
            <div className={x.row}>
              <Button variant="secondary" onClick={() => navigator.clipboard?.writeText(done.coupon.code).then(() => toast('تم نسخ الكود'))}>
                <Copy size={18} aria-hidden="true" /> انسخ الكود
              </Button>
              <Button variant="cta" to={PATHS.coupons}>كوبوناتي</Button>
            </div>
            <p className={x.muted}>رصيدك دلوقتي <span className="num">{formatNumber(done.balance)}</span> نقطة</p>
          </div>
        </Card>
      </Page>
    );

  const enough = r.balance >= r.points;
  return (
    <Page crumbs={crumbs} title={r.title} subtitle={r.partner}>
      <div className={x.grid2}>
        <Card title="الشروط">
          <ul>
            {(r.terms ?? []).map((t) => <li key={t}>{t}</li>)}
            <li>صالح <span className="num">{formatNumber(r.validDays ?? 30)}</span> يوم من الاستبدال</li>
          </ul>
        </Card>
        <Card>
          <div className={x.center}>
            <span className={x.tileIcon}><Gift size={22} aria-hidden="true" /></span>
            <span className={`${x.points} num`} style={{ fontSize: 28 }}>{formatNumber(r.points)} نقطة</span>
            <p className={x.muted}>رصيدك <span className="num">{formatNumber(r.balance)}</span> نقطة</p>
            <Button variant="cta" disabled={!enough} onClick={() => setConfirm(true)}>استبدل الآن</Button>
            {!enough && <p className={x.muted}>محتاج <span className="num">{formatNumber(r.points - r.balance)}</span> نقطة زيادة</p>}
          </div>
        </Card>
      </div>
      <Modal
        open={confirm}
        onClose={() => setConfirm(false)}
        title="تأكيد الاستبدال"
        description={`هيتخصم ${formatNumber(r.points)} نقطة من رصيدك مقابل «${r.title}». مينفعش نرجّع النقاط بعد الاستبدال.`}
        footer={
          <>
            <Button variant="secondary" onClick={() => setConfirm(false)}>إلغاء</Button>
            <Button variant="cta" loading={busy} onClick={onRedeem}>تأكيد الاستبدال</Button>
          </>
        }
      >
        <p className={x.muted}>
          الرصيد بعد الاستبدال: <span className="num">{formatNumber(r.balance - r.points)}</span> نقطة
        </p>
      </Modal>
    </Page>
  );
}
