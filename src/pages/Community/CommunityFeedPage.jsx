import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Compass, PenSquare, Users } from 'lucide-react';
import Page from '../../components/common/Page.jsx';
import Card, { CardLink } from '../../components/common/Card.jsx';
import Button from '../../components/common/Button.jsx';
import Tabs from '../../components/common/Tabs.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import { ErrorState, SkeletonCards } from '../../components/common/States.jsx';
import { useAsync } from '../../hooks/useAsync.js';
import { COMMUNITY_RULES, POST_TYPES, getFeed } from '../../services/expansionService.js';
import { PATHS } from '../../routes/paths.js';
import { formatNumber } from '../../utils/format.js';
import { PostCard } from './communityParts.jsx';
import x from '../Expansion.module.css';

// 50 Community Feed (+ Empty / Loading / Error via ?demo=empty|error)
export default function CommunityFeedPage() {
  const [params] = useSearchParams();
  const demo = params.get('demo');
  const [v, setV] = useState(0);
  const [type, setType] = useState('all');
  const { data, loading, error } = useAsync(() => getFeed({ demo }), [demo, v]);
  const posts = data?.posts.filter((p) => type === 'all' || p.type === type) ?? [];

  return (
    <Page
      title="المجتمع"
      subtitle={data ? `${data.community.name} · ${formatNumber(data.community.members)} عضو` : 'اسأل جيرانك واعرف ترشيحاتهم.'}
      actions={
        <div className={x.row}>
          <Button variant="secondary" to={PATHS.communityDiscover}><Compass size={18} aria-hidden="true" /> اكتشف مجتمعات</Button>
          <Button variant="cta" to={PATHS.communityNew}><PenSquare size={18} aria-hidden="true" /> منشور جديد</Button>
        </div>
      }
    >
      <div className={x.grid2}>
        <div className={x.post}>
          <Tabs items={[{ value: 'all', label: 'الكل' }, ...POST_TYPES.slice(0, 4).map((t) => ({ value: t.id, label: t.label }))]} value={type} onChange={setType} label="نوع المنشور" />
          {loading ? (
            <SkeletonCards count={3} />
          ) : error ? (
            <ErrorState title="تعذّر تحميل المنشورات" onRetry={() => setV((n) => n + 1)} />
          ) : posts.length === 0 ? (
            <EmptyState icon={Users} title="لسه مفيش منشورات هنا" text="ابدأ أنت: اسأل سؤال أو شارك نصيحة مع جيرانك.">
              <Button variant="cta" to={PATHS.communityNew}>اكتب أول منشور</Button>
            </EmptyState>
          ) : (
            posts.map((p) => <PostCard key={p.id} post={p} />)
          )}
        </div>
        <div className={x.post}>
          <Card title="مجتمعاتي" action={<CardLink to={PATHS.communityJoined}>الكل</CardLink>}>
            <ul className={x.list}>
              {(data?.joined ?? []).map((c) => (
                <li key={c.id}>
                  <CardLink to={`/community/c/${c.id}`}>{c.name}</CardLink>
                  <span className={`${x.muted} num`}>{formatNumber(c.members)}</span>
                </li>
              ))}
            </ul>
          </Card>
          <Card title="قواعد المجتمع">
            <ul>
              {COMMUNITY_RULES.map((r) => <li key={r}>{r}</li>)}
            </ul>
          </Card>
        </div>
      </div>
    </Page>
  );
}
