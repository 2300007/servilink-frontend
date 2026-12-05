import { useEffect, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import Page from '../../components/common/Page.jsx';
import Card from '../../components/common/Card.jsx';
import Button from '../../components/common/Button.jsx';
import RadioPills from '../../components/forms/RadioPills.jsx';
import Select from '../../components/forms/Select.jsx';
import TextField from '../../components/forms/TextField.jsx';
import { useToast } from '../../hooks/useToast.js';
import { COMMUNITY_RULES, POST_TYPES, getPost, listCommunities, savePost } from '../../services/expansionService.js';
import { PATHS, toCommunityPost } from '../../routes/paths.js';
import x from '../Expansion.module.css';

// 54 Create Post / 54b Edit Post
export default function PostEditorPage() {
  const { postId } = useParams();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const toast = useToast();
  const [communities, setCommunities] = useState([]);
  const [form, setForm] = useState({ communityId: params.get('c') ?? '', type: 'question', body: '' });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  useEffect(() => {
    listCommunities({ joined: true }).then((list) => {
      setCommunities(list);
      setForm((f) => ({ ...f, communityId: f.communityId || (list.find((c) => c.primary) ?? list[0])?.id || '' }));
    });
    if (postId) getPost(postId).then((p) => p && setForm({ communityId: p.communityId, type: p.type, body: p.body }));
  }, [postId]);

  const submit = async (e) => {
    e.preventDefault();
    if (form.body.trim().length < 10) return setErr('اكتب 10 حروف على الأقل');
    setBusy(true);
    const p = await savePost({ id: postId, ...form, body: form.body.trim() });
    toast(postId ? 'تم حفظ التعديل' : 'تم نشر المنشور');
    navigate(toCommunityPost(p.id));
  };
  const set = (k) => (v) => setForm((f) => ({ ...f, [k]: v?.target ? v.target.value : v }));

  return (
    <Page title={postId ? 'تعديل المنشور' : 'منشور جديد'} crumbs={[{ label: 'المجتمع', to: PATHS.community }, { label: postId ? 'تعديل' : 'منشور جديد' }]}>
      <div className={x.grid2}>
        <Card>
          <form className={x.post} onSubmit={submit} noValidate>
            <Select label="المجتمع" value={form.communityId} onChange={set('communityId')} options={communities.map((c) => ({ value: c.id, label: c.name }))} disabled={!!postId} />
            <RadioPills label="نوع المنشور" name="type" value={form.type} onChange={set('type')} options={POST_TYPES.map((t) => ({ value: t.id, label: t.label }))} />
            <TextField label="المنشور" multiline required value={form.body} onChange={(e) => { setErr(''); set('body')(e); }} error={err} hint="لو بترشّح مقدم خدمة، ده هيظهر كـ «رأي شخصي»." rows={6} />
            <div className={x.row}>
              <Button type="submit" variant="cta" loading={busy}>{postId ? 'حفظ التعديل' : 'انشر'}</Button>
              <Button variant="ghost" onClick={() => navigate(-1)}>إلغاء</Button>
            </div>
          </form>
        </Card>
        <Card title="قبل ما تنشر">
          <ul>{COMMUNITY_RULES.map((r) => <li key={r}>{r}</li>)}</ul>
        </Card>
      </div>
    </Page>
  );
}
