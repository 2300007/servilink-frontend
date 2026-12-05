import { Link, useSearchParams } from 'react-router-dom';
import { Award, Gift, History, Layers, Ticket, Sparkles } from 'lucide-react';
import Page from '../../components/common/Page.jsx';
import Card, { CardLink } from '../../components/common/Card.jsx';
import Button from '../../components/common/Button.jsx';
import StatCard from '../../components/common/StatCard.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import { ErrorState, SkeletonCards } from '../../components/common/States.jsx';
import { useAsync } from '../../hooks/useAsync.js';
import { getRewardsHome } from '../../services/expansionService.js';
import { PATHS, toReward } from '../../routes/paths.js';
import { formatDate, formatNumber } from '../../utils/format.js';
import { useState } from 'react';
import x from '../Expansion.module.css';

// 30 Rewards Dashboard (+ Loading / Empty / Error via ?demo=empty|error).
export default function RewardsDashboardPage() {
  const [params] = useSearchParams();
  const demo = params.get('demo');
  const [v, setV] = useState(0);
  const { data, loading, error } = useAsync(() => getRewardsHome({ demo }), [demo, v]);

  return (
    <Page
      title="المكافآت والنقاط"
      subtitle="اكسب نقاط على كل خدمة مكتملة واستبدلها بخصومات وعروض."
      actions={
        <div className={x.row}>
          <Button variant="secondary" to={PATHS.pointsHistory}>
            <History size={18} aria-hidden="true" /> سجل النقاط
          </Button>
          <Button variant="secondary" to={PATHS.coupons}>
            <Ticket size={18} aria-hidden="true" /> كوبوناتي
          </Button>
        </div>
      }
    >
      {loading ? (
        <SkeletonCards count={3} />
      ) : error ? (
        <ErrorState title="تعذّر تحميل المكافآت" onRetry={() => setV((n) => n + 1)} />
      ) : (
        <>
          <div className={x.hero}>
            <div>
              <p>رصيدك الحالي</p>
              <span className={`${x.big} num`}>{formatNumber(data.wallet.balance)}</span> <span>نقطة</span>
            </div>
            <div>
              <div className={x.row}>
                <Award size={22} aria-hidden="true" style={{ color: data.level.color }} />
                <strong>المستوى {data.level.name}</strong>
              </div>
              {data.next ? (
                <>
                  <div className={x.bar}>
                    <span style={{ width: `${Math.round(data.progress * 100)}%` }} />
                  </div>
                  <p>
                    باقي <span className="num">{formatNumber(data.toNext)}</span> نقطة للمستوى {data.next.name}
                  </p>
                </>
              ) : (
                <p>وصلت لأعلى مستوى</p>
              )}
            </div>
            <Button variant="cta" to={PATHS.levels}>
              <Layers size={18} aria-hidden="true" /> المستويات والمزايا
            </Button>
          </div>

          <div className={x.grid4}>
            <StatCard label="نقاط مكتسبة" value={data.wallet.earned} icon={Sparkles} />
            <StatCard label="نقاط مستبدلة" value={data.wallet.redeemed} icon={Gift} />
            <StatCard label="كوبونات نشطة" value={data.coupons.length} icon={Ticket} />
            <StatCard label="تنتهي قريبًا" value={data.wallet.expiring} icon={History} hint={data.wallet.expiringAt ? `قبل ${formatDate(data.wallet.expiringAt)}` : undefined} />
          </div>

          {data.wallet.balance === 0 && (
            <EmptyState icon={Gift} title="لسه ما عندكش نقاط" text="هتاخد نقاط بعد ما الخدمة تتأكد إنها اكتملت. اطلب أول خدمة وابدأ تجمع.">
              <Button variant="cta" to={PATHS.findServices}>
                ابحث عن خدمة
              </Button>
            </EmptyState>
          )}

          <Card title="مكافآت تقدر تستبدلها">
            <div className={x.grid4}>
              {data.rewards.map((r) => (
                <Link key={r.id} to={toReward(r.id)} className={x.tile}>
                  <span className={x.tileIcon}>
                    <Gift size={22} aria-hidden="true" />
                  </span>
                  <h3>{r.title}</h3>
                  <p>{r.partner}</p>
                  <span className={`${x.points} num`}>{formatNumber(r.points)} نقطة</span>
                </Link>
              ))}
            </div>
          </Card>

          <div className={x.grid2}>
            <Card title="عروض الشركاء" action={<CardLink to={PATHS.coupons}>عرض الكل</CardLink>}>
              <ul className={x.list}>
                {data.offers.map((o) => (
                  <li key={o.id}>
                    <div>
                      <strong>{o.title}</strong>
                      <div className={x.muted}>{o.partner}</div>
                    </div>
                    <Button variant="secondary" size="sm" to={toReward(o.id)}>
                      <span className="num">{formatNumber(o.points)}</span> نقطة
                    </Button>
                  </li>
                ))}
              </ul>
            </Card>
            <Card title="آخر الحركات" action={<CardLink to={PATHS.pointsHistory}>السجل</CardLink>}>
              {data.history.length === 0 ? (
                <p className={x.muted}>مفيش حركات لسه.</p>
              ) : (
                <ul className={x.list}>
                  {data.history.map((h) => (
                    <li key={h.id}>
                      <span>{h.label}</span>
                      <span className={`${h.points > 0 ? x.plus : x.minus} num`}>
                        {h.points > 0 ? '+' : ''}
                        {formatNumber(h.points)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          </div>
          <p className={x.note}>النقاط بتتضاف بس بعد تأكيد اكتمال الخدمة، ومينفعش تتحول لفلوس.</p>
        </>
      )}
    </Page>
  );
}
