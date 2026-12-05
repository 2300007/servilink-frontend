import { useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { MessageSquare } from 'lucide-react';
import Page from '../../components/common/Page.jsx';
import Card from '../../components/common/Card.jsx';
import Button from '../../components/common/Button.jsx';
import Avatar from '../../components/common/Avatar.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import { SkeletonCards } from '../../components/common/States.jsx';
import TextField from '../../components/forms/TextField.jsx';
import { useAsync } from '../../hooks/useAsync.js';
import { addComment, getPost } from '../../services/expansionService.js';
import { PATHS, toCommunityMember } from '../../routes/paths.js';
import { timeAgo } from '../../utils/format.js';
import { ContentLabel, PostCard, ProviderMention } from './communityParts.jsx';
import x from '../Expansion.module.css';

// 55 Post Details
export default function PostDetailsPage() {
  const { postId } = useParams();
  const [v, setV] = useState(0);
  const { data: p, loading } = useAsync(() => getPost(postId), [postId, v]);
  const [body, setBody] = useState('');
  const [busy, setBusy] = useState(false);
  const input = useRef(null);
  if (loading && !p) return <Page><SkeletonCards count={2} /></Page>;
  if (!p) return <Page><EmptyState icon={MessageSquare} title="المنشور ده اتحذف أو مش موجود" /></Page>;

  const send = async (e) => {
    e.preventDefault();
    if (!body.trim()) return;
    setBusy(true);
    await addComment(p.id, body.trim());
    setBody('');
    setBusy(false);
    setV((n) => n + 1);
  };
  return (
    <Page crumbs={[{ label: 'المجتمع', to: PATHS.community }, { label: p.community?.name ?? 'منشور', to: `/community/c/${p.communityId}` }, { label: 'المنشور' }]}>
      <PostCard post={p} full onComment={() => input.current?.focus()} />
      <Card title={`التعليقات (${p.comments.length})`}>
        {p.comments.length === 0 && <p className={x.muted}>مفيش تعليقات لسه. كن أول واحد يرد.</p>}
        {p.comments.map((c) => (
          <div key={c.id} className={x.comment}>
            <Avatar name={c.author?.name} size={36} />
            <div>
              <div className={x.row}>
                <Link to={toCommunityMember(c.authorId)}><strong>{c.author?.name}</strong></Link>
                <span className={x.muted}>{timeAgo(c.at)}</span>
                <ContentLabel label={c.label} />
              </div>
              <p className={x.postBody}>{c.body}</p>
              <ProviderMention provider={c.mentionProvider} />
            </div>
          </div>
        ))}
        <form onSubmit={send} className={x.row} style={{ marginTop: 16, alignItems: 'end' }}>
          <TextField ref={input} label="اكتب تعليق" value={body} onChange={(e) => setBody(e.target.value)} className={x.grow} />
          <Button type="submit" variant="primary" loading={busy} disabled={!body.trim()}>إرسال</Button>
        </form>
      </Card>
    </Page>
  );
}
