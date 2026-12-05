import { useState } from 'react';
import { Search, Users } from 'lucide-react';
import Page from '../../components/common/Page.jsx';
import Tabs from '../../components/common/Tabs.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import { SkeletonCards } from '../../components/common/States.jsx';
import TextField from '../../components/forms/TextField.jsx';
import { useAsync } from '../../hooks/useAsync.js';
import { listCommunities, setJoined } from '../../services/expansionService.js';
import { PATHS } from '../../routes/paths.js';
import { useNavigate } from 'react-router-dom';
import { CommunityCard } from './communityParts.jsx';
import x from '../Expansion.module.css';

// 51 Discover / 52 Joined (same page, `joined` prop picks the tab).
export default function CommunitiesPage({ joined = false }) {
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const [v, setV] = useState(0);
  const [busy, setBusy] = useState(null);
  const { data, loading } = useAsync(() => listCommunities({ q, joined }), [q, joined, v]);
  const toggle = async (c) => {
    setBusy(c.id);
    await setJoined(c.id, !c.joined);
    setBusy(null);
    setV((n) => n + 1);
  };
  return (
    <Page title={joined ? 'مجتمعاتي' : 'اكتشف مجتمعات'} crumbs={[{ label: 'المجتمع', to: PATHS.community }, { label: joined ? 'مجتمعاتي' : 'اكتشف' }]}>
      <Tabs
        items={[{ value: 'discover', label: 'اكتشف' }, { value: 'joined', label: 'مجتمعاتي' }]}
        value={joined ? 'joined' : 'discover'}
        onChange={(t) => navigate(t === 'joined' ? PATHS.communityJoined : PATHS.communityDiscover)}
        label="المجتمعات"
      />
      {!joined && <TextField label="ابحث بالاسم أو المنطقة" value={q} onChange={(e) => setQ(e.target.value)} startAdornment={<Search size={18} aria-hidden="true" />} />}
      {loading && !data ? (
        <SkeletonCards count={3} />
      ) : data.length === 0 ? (
        <EmptyState icon={Users} title={joined ? 'لسه ما انضمتش لأي مجتمع' : 'مفيش نتائج'} />
      ) : (
        <div className={x.grid2} style={{ gridTemplateColumns: '1fr 1fr' }}>
          {data.map((c) => <CommunityCard key={c.id} c={c} onToggle={toggle} busy={busy === c.id} />)}
        </div>
      )}
    </Page>
  );
}
