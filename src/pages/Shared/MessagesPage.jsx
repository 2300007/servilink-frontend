import { useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Camera, Check, ChevronDown, ClipboardList, Image as ImageIcon, MessageCircle, MoreVertical, Search, Send, X } from 'lucide-react';
import Avatar from '../../components/common/Avatar.jsx';
import Button from '../../components/common/Button.jsx';
import Card from '../../components/common/Card.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import Page from '../../components/common/Page.jsx';
import StatusBadge from '../../components/common/StatusBadge.jsx';
import VerifiedBadge from '../../components/common/VerifiedBadge.jsx';
import { ErrorState, SkeletonCards } from '../../components/common/States.jsx';
import ConversationList from '../../components/requests/ConversationList.jsx';
import { ChromeContext } from '../../context/ChromeContext.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { useDismiss } from '../../hooks/useDismiss.js';
import { useIsMobile } from '../../hooks/useMediaQuery.js';
import { useToast } from '../../hooks/useToast.js';
import { getConversation, listConversations, sendMessage } from '../../services/chatService.js';
import { PATHS, toProvider, toRequest } from '../../routes/paths.js';
import { formatDay, formatNumber, formatTime } from '../../utils/format.js';
import { REQUEST_STATUS } from '../../utils/requestStatus.js';
import { cx } from '../../utils/classNames.js';
import styles from './Messages.module.css';

const FILTERS = [
  { value: 'all', label: 'الكل' },
  { value: 'linked', label: 'مرتبطة بطلب' },
  { value: 'unread', label: 'غير مقروءة' },
];
const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
const MAX_IMAGES = 5;

// 10 Chat / 10b (provider, mirrored) / M31 Messages / M32–M33 Chat. `?c=` holds the open conversation.
export default function MessagesPage() {
  const { user } = useAuth();
  const role = user.role;
  const isMobile = useIsMobile();
  const [params, setParams] = useSearchParams();
  const activeId = params.get('c');

  const [items, setItems] = useState(null);
  const [listError, setListError] = useState(null);
  const [retry, setRetry] = useState(0);
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    let alive = true;
    setListError(null);
    listConversations()
      .then((data) => alive && setItems(data))
      .catch((err) => alive && setListError(err));
    return () => {
      alive = false;
    };
  }, [retry]);

  // Desktop opens the latest conversation by default; mobile starts on the list (M31).
  useEffect(() => {
    if (!isMobile && !activeId && items?.length) setParams({ c: items[0].id }, { replace: true });
  }, [isMobile, activeId, items, setParams]);

  const open = (id) => setParams(id ? { c: id } : {});

  const shown = useMemo(() => {
    const term = q.trim();
    return (items ?? []).filter(
      (c) =>
        (filter === 'all' || (filter === 'linked' ? c.requests.length > 0 : c.unread > 0)) &&
        (!term || c.otherName.includes(term) || c.lastMessage?.text?.includes(term)),
    );
  }, [items, q, filter]);

  // Keep the sidebar preview in step with what was just read / sent.
  const patch = (id, change) => setItems((list) => list?.map((c) => (c.id === id ? { ...c, ...change } : c)));

  if (listError) {
    return (
      <Page title="الرسائل">
        <ErrorState onRetry={() => setRetry((n) => n + 1)} />
      </Page>
    );
  }

  if (items && items.length === 0) {
    return (
      <Page title="الرسائل" subtitle="المحادثة بتبدأ من ملف مقدم الخدمة أو من الطلب.">
        <Card>
          <EmptyState
            icon={MessageCircle}
            title="مفيش محادثات لسه"
            text={role === 'provider' ? 'هتظهر هنا رسائل العملاء أول ما حد يراسلك.' : 'افتح ملف مقدم خدمة واضغط «راسل» لما يكون عندك استفسار.'}
          >
            {role === 'customer' && <Button to={PATHS.findServices}>ابحث عن خدمة</Button>}
          </EmptyState>
        </Card>
      </Page>
    );
  }

  const showList = !isMobile || !activeId;
  const showChat = !isMobile || !!activeId;

  return (
    <div className={styles.layout}>
      {showList && (
        <aside className={styles.sidebar} aria-label="المحادثات">
          <h1 className={styles.title}>الرسائل</h1>
          <label className={styles.search}>
            <Search size={18} aria-hidden="true" />
            <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="ابحث في المحادثات" aria-label="ابحث في المحادثات" />
          </label>
          <div className={styles.filters} role="group" aria-label="تصفية المحادثات">
            {FILTERS.map((f) => (
              <button key={f.value} type="button" className={cx(styles.filter, filter === f.value && styles.filterOn)} aria-pressed={filter === f.value} onClick={() => setFilter(f.value)}>
                {filter === f.value && <Check size={16} aria-hidden="true" />}
                {f.label}
              </button>
            ))}
          </div>
          {!items ? (
            <SkeletonCards count={3} lines={2} />
          ) : shown.length ? (
            <ConversationList conversations={shown} role={role} activeId={activeId} onSelect={open} />
          ) : (
            <p className={styles.noMatch}>مفيش محادثات مطابقة.</p>
          )}
        </aside>
      )}

      {showChat && (
        <section className={styles.chat} aria-label="المحادثة">
          {activeId ? (
            <ChatPane key={activeId} id={activeId} role={role} isMobile={isMobile} onBack={() => open(null)} onActivity={patch} />
          ) : (
            <div className={styles.placeholder}>
              <EmptyState icon={MessageCircle} title="اختار محادثة" text="اختار محادثة من القائمة لعرض الرسائل." />
            </div>
          )}
        </section>
      )}
    </div>
  );
}

function ChatPane({ id, role, isMobile, onBack, onActivity }) {
  const toast = useToast();
  const { setMobileBar, setHideTabs } = useContext(ChromeContext);
  const [conv, setConv] = useState(null);
  const [error, setError] = useState(null);
  const [retry, setRetry] = useState(0);
  const [text, setText] = useState('');
  const [images, setImages] = useState([]);
  const [sending, setSending] = useState(false);
  const scrollRef = useRef(null);
  const galleryRef = useRef(null);
  const cameraRef = useRef(null);

  // M32: full-screen chat on mobile (own header, no tab bar).
  useEffect(() => {
    if (!isMobile) return undefined;
    setMobileBar(true);
    setHideTabs(true);
    return () => {
      setMobileBar(false);
      setHideTabs(false);
    };
  }, [isMobile, setMobileBar, setHideTabs]);

  useEffect(() => {
    let alive = true;
    setError(null);
    getConversation(id)
      .then((data) => {
        if (!alive) return;
        setConv(data);
        onActivity(id, { unread: 0 });
      })
      .catch((err) => alive && setError(err));
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, retry]);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [conv?.messages.length]);

  const previews = useMemo(() => images.map((f) => URL.createObjectURL(f)), [images]);
  useEffect(() => () => previews.forEach((u) => URL.revokeObjectURL(u)), [previews]);

  const addImages = (list) => {
    const picked = [...list];
    const valid = picked.filter((f) => IMAGE_TYPES.includes(f.type) && f.size <= MAX_IMAGE_BYTES);
    if (valid.length < picked.length) toast('الصورة غير مدعومة أو أكبر من 10 ميجابايت', 'danger');
    if (images.length + valid.length > MAX_IMAGES) toast(`الحد الأقصى ${MAX_IMAGES} صور في المرة`, 'danger');
    setImages((cur) => [...cur, ...valid].slice(0, MAX_IMAGES));
  };

  const send = async (e) => {
    e.preventDefault();
    const body = text.trim();
    if ((!body && !images.length) || sending) return;
    setSending(true);
    try {
      const sent = [];
      // Each photo is its own message; the text rides on the last one (as in 10 — «دي صورة التسريب»).
      if (images.length) {
        for (const [i, image] of images.entries()) {
          sent.push(await sendMessage(id, { image, text: i === images.length - 1 ? body : '' }));
        }
      } else {
        sent.push(await sendMessage(id, { text: body }));
      }
      setConv((c) => ({ ...c, messages: [...c.messages, ...sent] }));
      onActivity(id, { lastMessage: sent.at(-1) });
      setText('');
      setImages([]);
    } catch (err) {
      toast(err?.message || 'تعذّر إرسال الرسالة، حاول مرة أخرى', 'danger');
    } finally {
      setSending(false);
    }
  };

  const header = conv && <ChatHeader conv={conv} role={role} isMobile={isMobile} onBack={onBack} />;

  if (error) {
    return (
      <div className={styles.placeholder}>
        {isMobile && <MobileBack onBack={onBack} />}
        {error.status === 404 ? (
          <EmptyState icon={MessageCircle} title="المحادثة غير موجودة" text="ممكن تكون اتحذفت أو الرابط غير صحيح." />
        ) : (
          <ErrorState onRetry={() => setRetry((n) => n + 1)} />
        )}
      </div>
    );
  }

  if (!conv) {
    return (
      <div className={styles.placeholder}>
        <SkeletonCards count={3} lines={2} />
      </div>
    );
  }

  return (
    <>
      {header}
      {conv.requests.length > 0 &&
        (isMobile ? (
          <Link to={toRequest(conv.requests[0].id, role)} className={styles.requestBar}>
            <ClipboardList size={22} aria-hidden="true" />
            <span className={styles.requestBarText}>
              طلب <span className="num">{formatNumber(conv.requests.length)}</span> · {conv.requests[0].title}
            </span>
            <StatusBadge status={conv.requests[0].status} />
          </Link>
        ) : (
          <div className={styles.related}>
            <p className={styles.relatedTitle}>الطلبات المرتبطة بهذه المحادثة</p>
            <ul className={styles.relatedList}>
              {conv.requests.map((r, i) => (
                <RelatedRequest key={r.id} item={r} index={conv.requests.length - i} role={role} defaultOpen={i === 0} />
              ))}
            </ul>
          </div>
        ))}

      <div className={styles.scroller} ref={scrollRef}>
        <Thread conv={conv} />
      </div>

      <form className={styles.composer} onSubmit={send}>
        {images.length > 0 && (
          <ul className={styles.pending} aria-label="صور جاهزة للإرسال">
            {previews.map((src, i) => (
              <li key={src} className={styles.thumb}>
                <img src={src} alt={images[i].name} />
                <button type="button" aria-label={`إزالة ${images[i].name}`} onClick={() => setImages((cur) => cur.filter((_, j) => j !== i))}>
                  <X size={14} aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        )}
        <div className={styles.composerRow}>
          <input
            className={styles.input}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="اكتب رسالتك…"
            aria-label="اكتب رسالتك"
            maxLength={1000}
          />
          {[
            { ref: galleryRef, icon: ImageIcon, label: 'إرفاق صورة', capture: undefined },
            { ref: cameraRef, icon: Camera, label: 'التقاط صورة', capture: 'environment' },
          ].map(({ ref, icon: Icon, label, capture }) => (
            <span key={label}>
              <input
                ref={ref}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple={!capture}
                capture={capture}
                hidden
                onChange={(e) => {
                  addImages(e.target.files);
                  e.target.value = '';
                }}
              />
              <button type="button" className={styles.iconBtn} aria-label={label} title={label} onClick={() => ref.current?.click()}>
                <Icon size={22} aria-hidden="true" />
              </button>
            </span>
          ))}
          <Button type="submit" className={styles.send} loading={sending} disabled={!text.trim() && !images.length} aria-label="إرسال">
            <Send size={20} aria-hidden="true" className="icon-directional" />
            <span className={styles.sendLabel}>إرسال</span>
          </Button>
        </div>
      </form>
    </>
  );
}

function MobileBack({ onBack }) {
  return (
    <button type="button" className={styles.back} onClick={onBack} aria-label="رجوع للمحادثات">
      <ArrowLeft size={22} className="icon-directional" aria-hidden="true" />
    </button>
  );
}

function ChatHeader({ conv, role, isMobile, onBack }) {
  const [menu, setMenu] = useState(false);
  const menuRef = useRef(null);
  useDismiss(menuRef, menu, () => setMenu(false));
  const profile = role === 'customer' ? toProvider(conv.otherId) : null;
  const avatar = <Avatar name={conv.otherName} size={isMobile ? 44 : 48} />;

  return (
    <header className={styles.head}>
      {isMobile && <MobileBack onBack={onBack} />}
      {profile ? (
        <Link to={profile} aria-label={`ملف ${conv.otherName}`}>
          {avatar}
        </Link>
      ) : (
        avatar
      )}
      <div className={styles.headText}>
        <p className={styles.headName}>
          {conv.otherName}
          {conv.otherVerified && <VerifiedBadge size={18} />}
        </p>
        <p className={styles.headSub}>{conv.otherSubtitle}</p>
      </div>
      {isMobile && (
        <div className={styles.menuWrap} ref={menuRef}>
          <button type="button" className={styles.iconBtn} aria-label="خيارات" aria-expanded={menu} onClick={() => setMenu((m) => !m)}>
            <MoreVertical size={20} aria-hidden="true" />
          </button>
          {menu && (
            <ul className={styles.menu} role="menu">
              {profile && (
                <li role="none">
                  <Link role="menuitem" to={profile}>
                    عرض الملف
                  </Link>
                </li>
              )}
              {conv.requests.map((r) => (
                <li role="none" key={r.id}>
                  <Link role="menuitem" to={toRequest(r.id, role)}>
                    عرض الطلب <span className="num">#{r.number}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </header>
  );
}

function RelatedRequest({ item, index, role, defaultOpen }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <li className={cx(styles.relatedItem, open && styles.relatedOpen)}>
      <button type="button" className={styles.relatedHead} aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <ChevronDown size={18} className={styles.chev} aria-hidden="true" />
        <span className={styles.relatedName}>
          طلب <span className="num">{formatNumber(index)}</span> · {item.title}
        </span>
        {!open && <StatusBadge status={item.status} />}
      </button>
      {open && (
        <div className={styles.relatedBody}>
          <StatusBadge status={item.status} />
          <p className={styles.muted}>
            رقم الطلب <span className="num">#{item.number}</span> · تاريخ الإرسال <span className="num">{formatDay(item.createdAt)}</span>
          </p>
          <Link to={toRequest(item.id, role)} className={styles.textLink}>
            عرض الطلب <ArrowLeft size={14} className="icon-directional" aria-hidden="true" />
          </Link>
        </div>
      )}
    </li>
  );
}

const dayKey = (iso) => new Date(iso).toDateString();
function dayLabel(iso) {
  const d = new Date(iso);
  const today = new Date();
  const yesterday = new Date(Date.now() - 864e5);
  if (d.toDateString() === today.toDateString()) return 'اليوم';
  if (d.toDateString() === yesterday.toDateString()) return 'أمس';
  return formatDay(iso);
}

// Messages + «تم إرسال طلب خدمة من هذه المحادثة» events, grouped by day. Own messages sit at the start side.
function Thread({ conv }) {
  const entries = [
    ...conv.messages.map((m) => ({ kind: 'msg', at: m.at, m })),
    ...conv.requests.map((r) => ({ kind: 'request', at: r.createdAt, r })),
  ].sort((a, b) => a.at.localeCompare(b.at));

  if (!entries.length) {
    return (
      <div className={styles.thread}>
        <p className={styles.startHint}>ابدأ المحادثة: اسأل عن الموعد أو السعر أو تفاصيل الشغل.</p>
      </div>
    );
  }

  let lastDay = null;
  return (
    <ol className={styles.thread} aria-live="polite">
      {entries.map((e) => {
        const day = dayKey(e.at);
        const sep = day !== lastDay;
        lastDay = day;
        return [
          sep && (
            <li key={`d-${day}`} className={styles.day}>
              {dayLabel(e.at)}
            </li>
          ),
          e.kind === 'request' ? (
            <li key={`r-${e.r.id}`} className={styles.system}>
              <ClipboardList size={14} aria-hidden="true" />
              تم إرسال طلب خدمة من هذه المحادثة · {REQUEST_STATUS[e.r.status]?.label}
            </li>
          ) : (
            <li key={e.m.id} className={cx(styles.msg, e.m.from === conv.myRole ? styles.mine : styles.theirs)}>
              {e.m.image && (
                <a href={e.m.image} target="_blank" rel="noreferrer" className={styles.photo}>
                  <img src={e.m.image} alt="صورة مرسلة" />
                </a>
              )}
              {e.m.text && <p className={styles.text}>{e.m.text}</p>}
              <time className={`${styles.time} num`} dateTime={e.m.at}>
                {formatTime(e.m.at)}
              </time>
            </li>
          ),
        ];
      })}
    </ol>
  );
}
