import { useParams } from 'react-router-dom';
import { User } from 'lucide-react';
import Page from '../../components/common/Page.jsx';
import Card from '../../components/common/Card.jsx';
import Avatar from '../../components/common/Avatar.jsx';
import StatCard from '../../components/common/StatCard.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import { SkeletonCards } from '../../components/common/States.jsx';
import { useAsync } from '../../hooks/useAsync.js';
import { getMember } from '../../services/expansionService.js';
import { PATHS } from '../../routes/paths.js';
import { formatDate } from '../../utils/format.js';
import { PostCard } from './communityParts.jsx';
import x from '../Expansion.module.css';

// 56 Member Profile
export default function MemberProfilePage() {
  const { memberId } = useParams();
  const { data: m, loading } = useAsync(() => getMember(memberId), [memberId]);
  if (loading) return <Page><SkeletonCards count={2} /></Page>;
  if (!m) return <Page><EmptyState icon={User} title="العضو ده مش موجود" /></Page>;
  return (
    <Page crumbs={[{ label: 'المجتمع', to: PATHS.community }, { label: m.name }]}>
      <Card>
        <div className={x.row}>
          <Avatar name={m.name} size={72} />
          <div>
            <h1 style={{ margin: 0 }}>{m.name}</h1>
            <p className={x.muted}>{m.area} · عضو من {formatDate(m.joinedAt)}</p>
          </div>
        </div>
      </Card>
      <div className={x.grid3}>
        <StatCard label="منشورات" value={m.posts.length} />
        <StatCard label="إجابات مفيدة" value={m.helpful} />
        <StatCard label="مجتمعات" value={m.communities.length} />
      </div>
      <h2 style={{ margin: 0 }}>المنشورات</h2>
      {m.posts.length === 0 ? <p className={x.muted}>مفيش منشورات.</p> : m.posts.map((p) => <PostCard key={p.id} post={p} />)}
    </Page>
  );
}
