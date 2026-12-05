import { useParams } from 'react-router-dom';
import { MapPin, Star } from 'lucide-react';
import Page from '../../components/common/Page.jsx';
import Card from '../../components/common/Card.jsx';
import Button from '../../components/common/Button.jsx';
import Badge from '../../components/common/Badge.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import { SkeletonCards } from '../../components/common/States.jsx';
import { useAsync } from '../../hooks/useAsync.js';
import { getRoadsideRequest, ROADSIDE_PROBLEMS } from '../../services/expansionService.js';
import { PATHS, toRoadsideTrack } from '../../routes/paths.js';
import { formatDate, formatTime } from '../../utils/format.js';
import { RS_STATUS, range } from './roadsideMeta.js';
import x from '../Expansion.module.css';

// 47 Request Details
export default function RoadsideRequestPage() {
  const { id } = useParams();
  const { data: r, loading } = useAsync(() => getRoadsideRequest(id), [id]);
  if (loading) return <Page><SkeletonCards count={2} /></Page>;
  if (!r) return <Page><EmptyState icon={MapPin} title="الطلب ده مش موجود" /></Page>;
  const st = RS_STATUS[r.status];
  const rows = [
    ['المشكلة', ROADSIDE_PROBLEMS.find((p) => p.id === r.problem)?.label],
    ['المكان', r.location],
    ['العربية', r.car],
    ['مقدم الخدمة', r.providerName],
    ['التكلفة (تقديري)', range(r.cost, 'جنيه')],
    ['التاريخ', `${formatDate(r.createdAt)} · ${formatTime(r.createdAt)}`],
    ['ملاحظات', r.notes || '—'],
  ];
  return (
    <Page
      title={`طلب ${r.number}`}
      crumbs={[{ label: 'المساعدة على الطريق', to: PATHS.roadside }, { label: r.number }]}
      actions={<Badge tone={st.tone}>{st.label}</Badge>}
    >
      <Card>
        {rows.map(([k, v]) => (
          <div key={k} className={x.between} style={{ padding: '10px 0', borderBottom: '1px solid var(--color-line)' }}>
            <span className={x.muted}>{k}</span>
            <span>{v}</span>
          </div>
        ))}
      </Card>
      <div className={x.row}>
        {r.status === 'completed' ? (
          <Button variant="cta" to={PATHS.myRequests}><Star size={18} aria-hidden="true" /> قيّم الخدمة</Button>
        ) : (
          <Button variant="cta" to={toRoadsideTrack(r.id)}>تتبع الطلب</Button>
        )}
        <Button variant="secondary" to={PATHS.roadside}>طلب جديد</Button>
      </div>
    </Page>
  );
}
