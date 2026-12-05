import { Copy, Ticket } from 'lucide-react';
import Page from '../../components/common/Page.jsx';
import Card from '../../components/common/Card.jsx';
import Button from '../../components/common/Button.jsx';
import Badge from '../../components/common/Badge.jsx';
import { SkeletonCards } from '../../components/common/States.jsx';
import { useAsync } from '../../hooks/useAsync.js';
import { useToast } from '../../hooks/useToast.js';
import { getCoupons } from '../../services/expansionService.js';
import { PATHS, toReward } from '../../routes/paths.js';
import { formatDate, formatNumber } from '../../utils/format.js';
import x from '../Expansion.module.css';

// 34 Coupons & Partner Offers
export default function CouponsPage() {
  const toast = useToast();
  const { data, loading } = useAsync(getCoupons, []);
  return (
    <Page title="الكوبونات وعروض الشركاء" crumbs={[{ label: 'المكافآت', to: PATHS.rewards }, { label: 'الكوبونات' }]}>
      {loading ? (
        <SkeletonCards count={3} />
      ) : (
        <>
          <Card title="كوبوناتي">
            {data.coupons.length === 0 ? (
              <p className={x.muted}>لسه ما استبدلتش أي مكافأة.</p>
            ) : (
              <ul className={x.list}>
                {data.coupons.map((c) => (
                  <li key={c.id}>
                    <div className={x.row}>
                      <span className={x.tileIcon}><Ticket size={20} aria-hidden="true" /></span>
                      <div>
                        <strong>{c.title}</strong>
                        <div className={x.muted}>{c.status === 'active' ? 'صالح حتى' : 'انتهى في'} {formatDate(c.expiresAt)}</div>
                      </div>
                    </div>
                    <div className={x.row}>
                      <span className={x.code}>{c.code}</span>
                      {c.status === 'active' ? (
                        <Button variant="ghost" size="sm" onClick={() => navigator.clipboard?.writeText(c.code).then(() => toast('تم نسخ الكود'))}>
                          <Copy size={16} aria-hidden="true" /> نسخ
                        </Button>
                      ) : (
                        <Badge tone="neutral">منتهي</Badge>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Card>
          <Card title="عروض الشركاء">
            <div className={x.grid3}>
              {data.offers.map((o) => (
                <div key={o.id} className={x.tile}>
                  <h3>{o.title}</h3>
                  <p>{o.partner}</p>
                  <div className={x.between}>
                    <span className={`${x.points} num`}>{formatNumber(o.points)} نقطة</span>
                    <Button size="sm" variant="secondary" to={toReward(o.id)}>التفاصيل</Button>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </>
      )}
    </Page>
  );
}
