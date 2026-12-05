import { Award, Check } from 'lucide-react';
import Page from '../../components/common/Page.jsx';
import Card from '../../components/common/Card.jsx';
import Badge from '../../components/common/Badge.jsx';
import { SkeletonCards } from '../../components/common/States.jsx';
import { useAsync } from '../../hooks/useAsync.js';
import { getLevels } from '../../services/expansionService.js';
import { PATHS } from '../../routes/paths.js';
import { formatNumber } from '../../utils/format.js';
import x from '../Expansion.module.css';

// 35 Membership Levels
export default function LevelsPage() {
  const { data, loading } = useAsync(getLevels, []);
  return (
    <Page title="مستويات العضوية" subtitle="المستوى بيتحسب من مجموع النقاط اللي كسبتها." crumbs={[{ label: 'المكافآت', to: PATHS.rewards }, { label: 'المستويات' }]}>
      {loading ? (
        <SkeletonCards count={3} />
      ) : (
        <>
          <Card>
            <div className={x.between}>
              <strong>مستواك الحالي: {data.level.name}</strong>
              <span className="num">{formatNumber(data.lifetime)} نقطة</span>
            </div>
            <div className={`${x.bar} ${x.barLight}`}>
              <span style={{ width: `${Math.round(data.progress * 100)}%` }} />
            </div>
            {data.next && <p className={x.muted}>باقي <span className="num">{formatNumber(data.toNext)}</span> نقطة للمستوى {data.next.name}</p>}
          </Card>
          <div className={x.grid3}>
            {data.levels.map((l) => (
              <Card key={l.id} className={l.id === data.level.id ? x.tileOn : undefined}>
                <div className={x.between}>
                  <span className={x.row}>
                    <Award size={24} style={{ color: l.color }} aria-hidden="true" />
                    <strong>{l.name}</strong>
                  </span>
                  {l.id === data.level.id && <Badge tone="teal">مستواك</Badge>}
                </div>
                <p className={x.muted}>من <span className="num">{formatNumber(l.min)}</span> نقطة</p>
                <ul className={x.list}>
                  {l.perks.map((p) => (
                    <li key={p} style={{ justifyContent: 'start' }}>
                      <Check size={16} aria-hidden="true" /> {p}
                    </li>
                  ))}
                </ul>
              </Card>
            ))}
          </div>
        </>
      )}
    </Page>
  );
}
