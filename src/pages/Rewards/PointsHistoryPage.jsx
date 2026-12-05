import { useState } from 'react';
import Page from '../../components/common/Page.jsx';
import Card from '../../components/common/Card.jsx';
import Tabs from '../../components/common/Tabs.jsx';
import { SkeletonCards } from '../../components/common/States.jsx';
import { useAsync } from '../../hooks/useAsync.js';
import { getPointsHistory } from '../../services/expansionService.js';
import { PATHS } from '../../routes/paths.js';
import { formatDate, formatNumber } from '../../utils/format.js';
import x from '../Expansion.module.css';

const KINDS = [
  { value: 'all', label: 'الكل' },
  { value: 'earn', label: 'مكتسبة' },
  { value: 'redeem', label: 'مستبدلة' },
  { value: 'expire', label: 'منتهية' },
];

// 33 Points History
export default function PointsHistoryPage() {
  const [kind, setKind] = useState('all');
  const { data, loading } = useAsync(() => getPointsHistory({ kind }), [kind]);
  return (
    <Page title="سجل النقاط" crumbs={[{ label: 'المكافآت', to: PATHS.rewards }, { label: 'سجل النقاط' }]}>
      <Tabs items={KINDS} value={kind} onChange={setKind} label="نوع الحركة" />
      <Card>
        {loading ? (
          <SkeletonCards count={3} lines={2} />
        ) : data.length === 0 ? (
          <p className={x.muted}>مفيش حركات هنا.</p>
        ) : (
          <ul className={x.list}>
            {data.map((h) => (
              <li key={h.id}>
                <div>
                  <strong>{h.label}</strong>
                  <div className={x.muted}>{formatDate(h.at)}</div>
                </div>
                <span className={`${h.points > 0 ? x.plus : x.minus} num`}>
                  {h.points > 0 ? '+' : ''}
                  {formatNumber(h.points)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </Page>
  );
}
