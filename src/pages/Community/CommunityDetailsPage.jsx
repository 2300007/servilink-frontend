import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { PenSquare, Star, Users } from 'lucide-react';
import Page from '../../components/common/Page.jsx';
import Card from '../../components/common/Card.jsx';
import Button from '../../components/common/Button.jsx';
import Avatar from '../../components/common/Avatar.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import { SkeletonCards } from '../../components/common/States.jsx';
import { useAsync } from '../../hooks/useAsync.js';
import { useToast } from '../../hooks/useToast.js';
import { getCommunity, setJoined, setPrimary } from '../../services/expansionService.js';
import { PATHS } from '../../routes/paths.js';
import { formatNumber } from '../../utils/format.js';
import { PostCard } from './communityParts.jsx';
import x from '../Expansion.module.css';

// 53 Community Details
export default function CommunityDetailsPage() {
  const { id } = useParams();
  const toast = useToast();
  const [v, setV] = useState(0);
  const { data: c, loading } = useAsync(() => getCommunity(id), [id, v]);
  if (loading && !c) return <Page><SkeletonCards count={3} /></Page>;
  if (!c) return <Page><EmptyState icon={Users} title="المجتمع ده مش موجود" /></Page>;
  const refresh = () => setV((n) => n + 1);
  return (
    <Page
      title={c.name}
      subtitle={c.description}
      crumbs={[{ label: 'المجتمع', to: PATHS.community }, { label: c.name }]}
      actions={
        <div className={x.row}>
          {c.joined && !c.primary && (
            <Button variant="ghost" onClick={() => setPrimary(c.id).then(() => { toast('بقى مجتمعك الأساسي'); refresh(); })}>
              <Star size={18} aria-hidden="true" /> اجعله الأساسي
            </Button>
          )}
          <Button variant={c.joined ? 'secondary' : 'cta'} onClick={() => setJoined(c.id, !c.joined).then(refresh)}>{c.joined ? 'مغادرة' : 'انضم للمجتمع'}</Button>
          {c.joined && <Button variant="cta" to={`${PATHS.communityNew}?c=${c.id}`}><PenSquare size={18} aria-hidden="true" /> منشور</Button>}
        </div>
      }
    >
      <div className={x.grid2}>
        <div className={x.post}>
          {c.posts.length === 0 ? <EmptyState icon={Users} title="لسه مفيش منشورات" /> : c.posts.map((p) => <PostCard key={p.id} post={p} />)}
        </div>
        <div className={x.post}>
          <Card title="عن المجتمع">
            <ul className={x.list}>
              <li><span className={x.muted}>الأعضاء</span><span className="num">{formatNumber(c.members)}</span></li>
              <li><span className={x.muted}>المنشورات</span><span className="num">{formatNumber(c.posts.length)}</span></li>
              <li><span className={x.muted}>المنطقة</span><span>{c.area}</span></li>
              <li><span className={x.muted}>المشرفون</span><span>{c.moderators.join('، ')}</span></li>
            </ul>
          </Card>
          <Card title="أعضاء نشطين">
            <ul className={x.list}>
              {c.activeMembers.map((m) => (
                <li key={m.id} style={{ justifyContent: 'start' }}><Avatar name={m.name} size={32} /> {m.name}</li>
              ))}
            </ul>
          </Card>
          <Card title="القواعد">
            <ul>{c.rules.map((r) => <li key={r}>{r}</li>)}</ul>
          </Card>
        </div>
      </div>
    </Page>
  );
}
