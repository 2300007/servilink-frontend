import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { MapPin, MessageCircle, Phone } from 'lucide-react';
import Page from '../../components/common/Page.jsx';
import Card from '../../components/common/Card.jsx';
import Button from '../../components/common/Button.jsx';
import Badge from '../../components/common/Badge.jsx';
import Alert from '../../components/common/Alert.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import { SkeletonCards } from '../../components/common/States.jsx';
import { useAsync } from '../../hooks/useAsync.js';
import { advanceRoadside, getRoadsideRequest, ROADSIDE_PROBLEMS } from '../../services/expansionService.js';
import { PATHS, toMessages, toRoadsideRequest } from '../../routes/paths.js';
import { formatTime } from '../../utils/format.js';
import { cx } from '../../utils/classNames.js';
import { RS_FLOW, RS_STATUS, range } from './roadsideMeta.js';
import x from '../Expansion.module.css';

// 46 Tracking. «محاكاة الخطوة التالية» stands in for live updates until there is a backend.
export default function RoadsideTrackPage() {
  const { id } = useParams();
  const [v, setV] = useState(0);
  const { data: r, loading } = useAsync(() => getRoadsideRequest(id), [id, v]);
  if (loading && !r) return <Page><SkeletonCards count={2} /></Page>;
  if (!r) return <Page><EmptyState icon={MapPin} title="الطلب ده مش موجود" /></Page>;

  const at = RS_FLOW.indexOf(r.status);
  const next = RS_FLOW[at + 1];
  const st = RS_STATUS[r.status];
  return (
    <Page
      title={`تتبع الطلب ${r.number}`}
      subtitle={ROADSIDE_PROBLEMS.find((p) => p.id === r.problem)?.label}
      crumbs={[{ label: 'المساعدة على الطريق', to: PATHS.roadside }, { label: 'التتبع' }]}
      actions={<Badge tone={st.tone}>{st.label}</Badge>}
    >
      <div className={x.grid2}>
        <Card>
          <div className={x.map}>
            <div className={x.center}>
              <MapPin size={40} aria-hidden="true" />
              {r.etaMin && r.status !== 'completed' && <strong>يوصل خلال <span className="num">{range(r.etaMin, 'دقيقة')}</span> (تقديري)</strong>}
            </div>
          </div>
        </Card>
        <Card title={r.providerName}>
          <ol className={x.timeline}>
            {RS_FLOW.map((s, i) => {
              const h = r.history.find((e) => e.status === s);
              return (
                <li key={s} className={cx(i <= at && x.done)}>
                  {RS_STATUS[s].label}
                  {h && <span className={`${x.muted} num`}> · {formatTime(h.at)}</span>}
                </li>
              );
            })}
          </ol>
          <div className={x.row} style={{ marginTop: 16 }}>
            <Button variant="secondary" size="sm" onClick={() => (window.location.href = "tel:01000000000")}><Phone size={16} aria-hidden="true" /> اتصل</Button>
            <Button variant="secondary" size="sm" to={toMessages('customer')}><MessageCircle size={16} aria-hidden="true" /> راسل</Button>
          </div>
        </Card>
      </div>
      <Alert tone="info" title="للسلامة">
        خليك في مكان آمن بعيد عن الطريق وشغّل إشارات الانتظار. في الطوارئ اتصل <span className="num">123</span> أو <span className="num">122</span>.
      </Alert>
      <div className={x.between}>
        <Button variant="ghost" to={toRoadsideRequest(r.id)}>تفاصيل الطلب</Button>
        {next && <Button variant="primary" onClick={() => advanceRoadside(r.id, next).then(() => setV((n) => n + 1))}>محاكاة الخطوة التالية: {RS_STATUS[next].label}</Button>}
      </div>
    </Page>
  );
}
