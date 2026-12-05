import { useState } from 'react';
import { Link } from 'react-router-dom';
import { BadgeCheck, Flag, Heart, Megaphone, MessageSquare, MoreVertical, Pencil, User } from 'lucide-react';
import Avatar from '../../components/common/Avatar.jsx';
import Badge from '../../components/common/Badge.jsx';
import Button from '../../components/common/Button.jsx';
import Card from '../../components/common/Card.jsx';
import Modal from '../../components/common/Modal.jsx';
import RadioPills from '../../components/forms/RadioPills.jsx';
import TextField from '../../components/forms/TextField.jsx';
import VerifiedBadge from '../../components/common/VerifiedBadge.jsx';
import { useToast } from '../../hooks/useToast.js';
import { POST_TYPES, reportPost } from '../../services/expansionService.js';
import { toCommunityMember, toCommunityPost, toEditPost, toProvider } from '../../routes/paths.js';
import { currentUser } from '../../services/session.js';
import { timeAgo } from '../../utils/format.js';
import x from '../Expansion.module.css';

export const typeOf = (id) => POST_TYPES.find((t) => t.id === id) ?? POST_TYPES[0];

// Content labels required by the design: personal opinion / verified review / sponsored.
export function ContentLabel({ label, sponsored }) {
  if (sponsored) return <Badge tone="progress" icon={Megaphone}>إعلان ممول</Badge>;
  if (label === 'verified') return <Badge tone="success" icon={BadgeCheck}>تقييم موثّق</Badge>;
  if (label === 'opinion') return <Badge tone="neutral" icon={User}>رأي شخصي</Badge>;
  return null;
}

// Popover - معاينة مقدم الخدمة (opened from «عرض الملف»), links to 05.
export function ProviderMention({ provider }) {
  const [open, setOpen] = useState(false);
  if (!provider) return null;
  return (
    <div className={x.mention}>
      <Avatar name={provider.name} size={40} />
      <div>
        <strong>{provider.name}</strong> {provider.verification === 'verified' && <VerifiedBadge size={16} />}
        <div className={x.muted}>{provider.categoryName} · {provider.area}</div>
      </div>
      <div className={x.menuWrap}>
        <button type="button" className={x.linkBtn} aria-expanded={open} onClick={() => setOpen((o) => !o)}>عرض الملف</button>
        {open && (
          <div className={x.menu} style={{ padding: 16, minWidth: 240 }} role="dialog" aria-label="معاينة مقدم الخدمة">
            <strong>{provider.name}</strong>
            <p className={x.muted}>{provider.bio}</p>
            <Button size="sm" variant="primary" to={toProvider(provider.id)}>الملف الكامل</Button>
          </div>
        )}
      </div>
    </div>
  );
}

// Modal - إبلاغ عن منشور
export function ReportModal({ postId, open, onClose }) {
  const toast = useToast();
  const [reason, setReason] = useState('');
  const [details, setDetails] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async () => {
    setBusy(true);
    await reportPost(postId, { reason, details });
    setBusy(false);
    onClose();
    toast('وصلنا البلاغ، وفريق الإشراف هيراجعه');
  };
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="إبلاغ عن منشور"
      description="البلاغ سري، وصاحب المنشور مش هيعرف مين بلّغ."
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>إلغاء</Button>
          <Button variant="destructive" disabled={!reason} loading={busy} onClick={submit}>إرسال البلاغ</Button>
        </>
      }
    >
      <RadioPills
        label="سبب البلاغ"
        name="reason"
        value={reason}
        onChange={setReason}
        options={['إعلان غير معلن', 'معلومة غير صحيحة', 'إساءة أو تحرش', 'بيانات شخصية', 'محتوى مكرر'].map((v) => ({ value: v, label: v }))}
      />
      <TextField label="تفاصيل (اختياري)" multiline value={details} onChange={(e) => setDetails(e.target.value)} />
    </Modal>
  );
}

export function PostCard({ post, full = false, onComment }) {
  const [menu, setMenu] = useState(false);
  const [report, setReport] = useState(false);
  const [liked, setLiked] = useState(false);
  const t = typeOf(post.type);
  const mine = post.authorId && post.authorId === (currentUser()?.id ?? 'c1');
  return (
    <Card className={x.post}>
      <div className={x.postHead}>
        <Avatar name={post.author?.name} size={44} />
        <div>
          {post.sponsored ? <strong>{post.author.name}</strong> : <Link to={toCommunityMember(post.authorId)}><strong>{post.author?.name}</strong></Link>}
          <span className={x.muted}>{post.community?.name} · {timeAgo(post.at)}</span>
        </div>
        <Badge tone={t.tone}>{t.label}</Badge>
        <ContentLabel label={post.label} sponsored={post.sponsored} />
        <div className={x.menuWrap}>
          <button type="button" className={x.iconBtn} aria-label="خيارات المنشور" aria-expanded={menu} onClick={() => setMenu((m) => !m)}>
            <MoreVertical size={20} aria-hidden="true" />
          </button>
          {menu && (
            <div className={x.menu} role="menu">
              {mine && (
                <Link to={toEditPost(post.id)} className={x.linkBtn} style={{ padding: '8px 12px' }} role="menuitem">
                  <Pencil size={16} aria-hidden="true" /> تعديل
                </Link>
              )}
              <button type="button" role="menuitem" onClick={() => { setMenu(false); setReport(true); }}>
                <Flag size={16} aria-hidden="true" /> إبلاغ
              </button>
            </div>
          )}
        </div>
      </div>
      <p className={x.postBody}>{post.body}</p>
      <ProviderMention provider={post.mentionProvider} />
      <div className={x.postActions}>
        <button type="button" className={x.linkBtn} aria-pressed={liked} onClick={() => setLiked((l) => !l)}>
          <Heart size={18} fill={liked ? 'currentColor' : 'none'} aria-hidden="true" /> <span className="num">{post.likes + (liked ? 1 : 0)}</span> مفيد
        </button>
        {full ? (
          <button type="button" className={x.linkBtn} onClick={onComment}>
            <MessageSquare size={18} aria-hidden="true" /> علّق
          </button>
        ) : (
          <Link to={toCommunityPost(post.id)} className={x.linkBtn}>
            <MessageSquare size={18} aria-hidden="true" /> <span className="num">{post.comments.length}</span> تعليق
          </Link>
        )}
      </div>
      <ReportModal postId={post.id} open={report} onClose={() => setReport(false)} />
    </Card>
  );
}

export function CommunityCard({ c, onToggle, busy }) {
  return (
    <div className={x.tile}>
      <div className={x.between}>
        <Link to={`/community/c/${c.id}`}><h3>{c.name}</h3></Link>
        {c.primary && <Badge tone="teal">مجتمعك الأساسي</Badge>}
      </div>
      <p>{c.description}</p>
      <div className={x.between}>
        <span className={x.muted}><span className="num">{c.members.toLocaleString('ar-EG')}</span> عضو · {c.area}</span>
        {onToggle && (
          <Button size="sm" variant={c.joined ? 'secondary' : 'primary'} loading={busy} onClick={() => onToggle(c)}>
            {c.joined ? 'مغادرة' : 'انضم'}
          </Button>
        )}
      </div>
    </div>
  );
}
