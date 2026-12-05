import { useState } from 'react';
import { NavLink, useParams } from 'react-router-dom';
import { Award, Coins, Gift, Scale, Users } from 'lucide-react';
import Button from '../../components/common/Button.jsx';
import Drawer from '../../components/common/Drawer.jsx';
import Modal from '../../components/common/Modal.jsx';
import StatCard from '../../components/common/StatCard.jsx';
import { ErrorState, SkeletonCards } from '../../components/common/States.jsx';
import TextField from '../../components/forms/TextField.jsx';
import { useAsync } from '../../hooks/useAsync.js';
import { useToast } from '../../hooks/useToast.js';
import {
  ROADSIDE_PROBLEMS, adjustPoints, adminList, getRewardsOverview, moderate, resolveDispute, toggleCategory, toggleRule,
} from '../../services/expansionService.js';
import { RS_STATUS } from '../Roadside/roadsideMeta.js';
import { formatNumber } from '../../utils/format.js';
import { cx } from '../../utils/classNames.js';
import { ago } from './adminMeta.js';
import ui from '../../components/common/ui.module.css';
import a from './Admin.module.css';

const TONE = { info: 'toneInfo', progress: 'toneProgress', success: 'toneSuccess', danger: 'toneDanger', neutral: 'toneNeutral', teal: 'toneInfo' };
const Pill = ({ tone = 'neutral', children }) => <span className={cx(a.pill, a[TONE[tone]])} style={{ minWidth: 88 }}>{children}</span>;
const Points = ({ n }) => <span className="num" style={{ color: n < 0 ? 'var(--color-danger)' : 'var(--color-success)', fontWeight: 700 }}>{n > 0 ? '+' : ''}{formatNumber(n)}</span>;

function Head({ title, text, children }) {
  return (
    <div className={a.head} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'end', gap: 16, flexWrap: 'wrap' }}>
      <div>
        <h1>{title}</h1>
        <p>{text}</p>
      </div>
      {children}
    </div>
  );
}

// Data table: cols = [{ label, render(row) }]
function Table({ cols, rows, empty = 'مفيش بيانات.' }) {
  if (!rows.length) return <p className={a.empty}>{empty}</p>;
  return (
    <div className={a.tableWrap}>
      <table className={a.table}>
        <thead><tr>{cols.map((c) => <th key={c.label}>{c.label}</th>)}</tr></thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id}>{cols.map((c) => <td key={c.label} data-label={c.label}>{c.render(r)}</td>)}</tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function useList(key) {
  const [v, setV] = useState(0);
  const res = useAsync(() => adminList(key), [key, v]);
  return { ...res, reload: () => setV((n) => n + 1) };
}

function Panel({ res, children }) {
  return (
    <section className={a.panel}>
      {res.loading && !res.data ? <SkeletonCards count={3} lines={2} /> : res.error ? <ErrorState onRetry={res.reload} /> : children(res.data)}
    </section>
  );
}

// ---------- A7–A13 Rewards (tabs: /admin/rewards/:tab) ----------
const TABS = [
  ['overview', 'نظرة عامة'], ['rules', 'قواعد النقاط'], ['transactions', 'الحركات'], ['disputes', 'النزاعات'],
  ['coupons', 'الكوبونات'], ['partners', 'الشركاء'], ['levels', 'المستويات'], ['redemptions', 'الاستبدالات'],
];

export function AdminRewardsPage() {
  const { tab = 'overview' } = useParams();
  const [adjust, setAdjust] = useState(false);
  const [v, setV] = useState(0);
  return (
    <div className={a.page}>
      <Head title="المكافآت والنقاط" text="قواعد النقاط والحركات والكوبونات والشركاء والمستويات.">
        <Button variant="primary" onClick={() => setAdjust(true)}>تعديل نقاط يدوي</Button>
      </Head>
      <nav className={ui.tabs} aria-label="أقسام المكافآت">
        {TABS.map(([k, l]) => (
          <NavLink key={k} to={`/admin/rewards/${k}`} className={cx(ui.tab, tab === k && ui.tabActive)}>{l}</NavLink>
        ))}
      </nav>
      <RewardsTab key={`${tab}${v}`} tab={tab} />
      <AdjustModal open={adjust} onClose={() => setAdjust(false)} onDone={() => setV((n) => n + 1)} />
    </div>
  );
}

function RewardsTab({ tab }) {
  if (tab === 'overview') return <RewardsOverview />;
  if (tab === 'rules') return <RulesTab />;
  if (tab === 'transactions' || tab === 'disputes') return <TransactionsTab disputes={tab === 'disputes'} />;
  if (tab === 'partners') return <PartnersTab />;
  if (tab === 'levels') return <LevelsTab />;
  if (tab === 'redemptions') return <RedemptionsTab />;
  return <CouponsTab />;
}

function RewardsOverview() {
  const res = useAsync(getRewardsOverview, []);
  if (res.loading) return <SkeletonCards count={2} />;
  const d = res.data;
  return (
    <>
      <div className={ui.stats}>
        <StatCard label="نقاط اتصرفت" value={d.issued} icon={Coins} />
        <StatCard label="نقاط اتستبدلت" value={d.redeemed} icon={Gift} />
        <StatCard label="أعضاء نشطين" value={d.activeMembers} icon={Users} />
        <StatCard label="نزاعات مفتوحة" value={d.disputes} icon={Scale} />
      </div>
      <section className={a.panel}>
        <h2>آخر الحركات</h2>
        <Table cols={TX_COLS} rows={d.recent} />
      </section>
    </>
  );
}

const TX_KIND = { earn: ['اكتساب', 'success'], redeem: ['استبدال', 'info'], adjust: ['تعديل يدوي', 'progress'], expire: ['انتهاء', 'neutral'] };
const TX_COLS = [
  { label: 'المستخدم', render: (t) => <strong>{t.user}</strong> },
  { label: 'النوع', render: (t) => <Pill tone={TX_KIND[t.kind][1]}>{TX_KIND[t.kind][0]}</Pill> },
  { label: 'السبب', render: (t) => t.reason },
  { label: 'النقاط', render: (t) => <Points n={t.points} /> },
  { label: 'منذ', render: (t) => <span className={a.muted}>{ago(t.at)}</span> },
];

function RulesTab() {
  const res = useList('rules');
  return (
    <Panel res={res}>
      {(rows) => (
        <Table
          rows={rows}
          cols={[
            { label: 'الإجراء', render: (r) => <strong>{r.action}</strong> },
            { label: 'النقاط', render: (r) => <Points n={r.points} /> },
            { label: 'الحالة', render: (r) => <Pill tone={r.active ? 'success' : 'neutral'}>{r.active ? 'مفعّلة' : 'موقوفة'}</Pill> },
            { label: 'إجراء', render: (r) => <Button size="sm" variant="secondary" onClick={() => toggleRule(r.id).then(res.reload)}>{r.active ? 'إيقاف' : 'تفعيل'}</Button> },
          ]}
        />
      )}
    </Panel>
  );
}

function TransactionsTab({ disputes }) {
  const res = useList('transactions');
  const [open, setOpen] = useState(null);
  return (
    <Panel res={res}>
      {(rows) => (
        <>
          <Table
            empty="مفيش نزاعات مفتوحة."
            rows={disputes ? rows.filter((t) => t.status === 'disputed') : rows}
            cols={[
              ...TX_COLS,
              {
                label: 'الحالة',
                render: (t) =>
                  t.status === 'disputed' ? (
                    <Button size="sm" variant="primary" onClick={() => setOpen(t)}>مراجعة</Button>
                  ) : (
                    <Pill tone="neutral">مكتملة</Pill>
                  ),
              },
            ]}
          />
          <DisputeDrawer tx={open} onClose={() => setOpen(null)} onDone={res.reload} />
        </>
      )}
    </Panel>
  );
}

// Drawer - نزاع نقاط
function DisputeDrawer({ tx, onClose, onDone }) {
  const toast = useToast();
  const [busy, setBusy] = useState('');
  const decide = async (d) => {
    setBusy(d);
    await resolveDispute(tx.id, d);
    setBusy('');
    toast(d === 'approve' ? 'اتضافت النقاط للعميل' : 'تم رفض النزاع');
    onClose();
    onDone();
  };
  return (
    <Drawer
      open={!!tx}
      onClose={onClose}
      title="نزاع نقاط"
      subtitle={tx ? `${tx.user} · ${tx.reason}` : ''}
      footer={
        <>
          <Button variant="destructive" loading={busy === 'reject'} onClick={() => decide('reject')}>رفض النزاع</Button>
          <Button variant="primary" loading={busy === 'approve'} onClick={() => decide('approve')}>إضافة النقاط</Button>
        </>
      }
    >
      {tx && (
        <div className={a.section}>
          <p className={a.quote}>{tx.dispute}</p>
          <p className={a.muted}>النقاط بتتضاف بس لو الخدمة اتأكد إنها اكتملت. راجع الطلب قبل القرار.</p>
        </div>
      )}
    </Drawer>
  );
}

// Modal - تعديل نقاط يدوي
function AdjustModal({ open, onClose, onDone }) {
  const toast = useToast();
  const [f, setF] = useState({ user: '', points: '', reason: '' });
  const [err, setErr] = useState({});
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF((v) => ({ ...v, [k]: e.target.value }));
  const submit = async () => {
    const n = Number(f.points);
    const e = {};
    if (!f.user.trim()) e.user = 'اكتب اسم أو رقم المستخدم';
    if (!n) e.points = 'اكتب عدد نقاط (موجب للإضافة وسالب للخصم)';
    if (f.reason.trim().length < 5) e.reason = 'السبب مطلوب للسجل';
    setErr(e);
    if (Object.keys(e).length) return;
    setBusy(true);
    await adjustPoints({ user: f.user.trim(), points: n, reason: f.reason.trim() });
    setBusy(false);
    toast('تم تعديل النقاط');
    setF({ user: '', points: '', reason: '' });
    onClose();
    onDone();
  };
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="تعديل نقاط يدوي"
      description="كل تعديل بيتسجل باسمك في سجل الحركات."
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>إلغاء</Button>
          <Button variant="primary" loading={busy} onClick={submit}>حفظ التعديل</Button>
        </>
      }
    >
      <div className={a.modalBody}>
        <TextField label="المستخدم" required value={f.user} onChange={set('user')} error={err.user} />
        <TextField label="النقاط" required value={f.points} onChange={set('points')} error={err.points} inputMode="numeric" placeholder="مثال: 100 أو -50" />
        <TextField label="السبب" required multiline value={f.reason} onChange={set('reason')} error={err.reason} />
      </div>
    </Modal>
  );
}

function CouponsTab() {
  const res = useList('coupons');
  return (
    <Panel res={res}>
      {(rows) => (
        <Table
          rows={rows}
          cols={[
            { label: 'الكوبون', render: (c) => <strong>{c.title}</strong> },
            { label: 'الكود', render: (c) => <span className="num">{c.code}</span> },
            { label: 'الحالة', render: (c) => <Pill tone={c.status === 'active' ? 'success' : 'neutral'}>{c.status === 'active' ? 'نشط' : 'منتهي'}</Pill> },
          ]}
        />
      )}
    </Panel>
  );
}

function PartnersTab() {
  const res = useList('partners');
  return (
    <Panel res={res}>
      {(rows) => (
        <Table
          rows={rows}
          cols={[
            { label: 'الشريك', render: (p) => <strong>{p.name}</strong> },
            { label: 'المجال', render: (p) => p.category },
            { label: 'العروض', render: (p) => <span className="num">{formatNumber(p.offers)}</span> },
            { label: 'الاستبدالات', render: (p) => <span className="num">{formatNumber(p.redemptions)}</span> },
            { label: 'الحالة', render: (p) => <Pill tone={p.status === 'approved' ? 'success' : 'progress'}>{p.status === 'approved' ? 'معتمد' : 'قيد المراجعة'}</Pill> },
          ]}
        />
      )}
    </Panel>
  );
}

function LevelsTab() {
  const res = useList('levels');
  return (
    <Panel res={res}>
      {(rows) => (
        <Table
          rows={rows}
          cols={[
            { label: 'المستوى', render: (l) => <span style={{ display: 'inline-flex', gap: 8, alignItems: 'center' }}><Award size={18} color={l.color} aria-hidden="true" /> <strong>{l.name}</strong></span> },
            { label: 'من', render: (l) => <span className="num">{formatNumber(l.min)} نقطة</span> },
            { label: 'المزايا', render: (l) => l.perks.join('، ') },
          ]}
        />
      )}
    </Panel>
  );
}

const RD = { used: ['مستخدم', 'success'], active: ['نشط', 'info'], expired: ['منتهي', 'neutral'] };
function RedemptionsTab() {
  const res = useList('redemptions');
  return (
    <Panel res={res}>
      {(rows) => (
        <Table
          rows={rows}
          cols={[
            { label: 'المستخدم', render: (r) => <strong>{r.user}</strong> },
            { label: 'المكافأة', render: (r) => r.reward },
            { label: 'النقاط', render: (r) => <Points n={-r.points} /> },
            { label: 'منذ', render: (r) => <span className={a.muted}>{ago(r.at)}</span> },
            { label: 'الحالة', render: (r) => <Pill tone={RD[r.status][1]}>{RD[r.status][0]}</Pill> },
          ]}
        />
      )}
    </Panel>
  );
}

// ---------- A14 Communities ----------
export function AdminCommunitiesPage() {
  const res = useList('communities');
  return (
    <div className={a.page}>
      <Head title="المجتمعات" text="المجتمعات المحلية والمشرفين عليها." />
      <Panel res={res}>
        {(rows) => (
          <Table
            rows={rows}
            cols={[
              { label: 'المجتمع', render: (c) => <strong>{c.name}</strong> },
              { label: 'المنطقة', render: (c) => c.area },
              { label: 'الأعضاء', render: (c) => <span className="num">{formatNumber(c.members)}</span> },
              { label: 'المنشورات', render: (c) => <span className="num">{formatNumber(c.posts)}</span> },
              { label: 'المشرفون', render: (c) => c.moderators.join('، ') },
            ]}
          />
        )}
      </Panel>
    </div>
  );
}

// ---------- A15 Moderation ----------
export function AdminModerationPage() {
  const res = useList('moderation');
  const toast = useToast();
  const act = (id, action) =>
    moderate(id, action).then(() => {
      toast(action === 'remove' ? 'اتحذف المنشور' : 'اتقفل البلاغ والمنشور فضل');
      res.reload();
    });
  return (
    <div className={a.page}>
      <Head title="البلاغات والإشراف" text="بلاغات منشورات المجتمع. الأقدم الأول." />
      <Panel res={res}>
        {(rows) => (
          <Table
            empty="مفيش بلاغات."
            rows={rows}
            cols={[
              { label: 'المنشور', render: (m) => <span className={a.who}><span><strong>{m.excerpt}</strong><small>{m.community}</small></span></span> },
              { label: 'السبب', render: (m) => m.reason },
              { label: 'المُبلّغ', render: (m) => m.reporter },
              { label: 'منذ', render: (m) => <span className={a.muted}>{ago(m.at)}</span> },
              {
                label: 'إجراء',
                render: (m) =>
                  m.status === 'open' ? (
                    <div className={a.actionsCell}>
                      <Button size="sm" variant="secondary" onClick={() => act(m.id, 'keep')}>إبقاء</Button>
                      <Button size="sm" variant="destructive" onClick={() => act(m.id, 'remove')}>حذف المنشور</Button>
                    </div>
                  ) : (
                    <Pill tone="neutral">{m.action === 'remove' ? 'اتحذف' : 'محلول'}</Pill>
                  ),
              },
            ]}
          />
        )}
      </Panel>
    </div>
  );
}

// ---------- A16 Service Categories ----------
export function AdminCategoriesPage() {
  const res = useList('categories');
  return (
    <div className={a.page}>
      <Head title="التصنيفات" text="تصنيفات الخدمات الظاهرة في البحث والتسجيل." />
      <Panel res={res}>
        {(rows) => (
          <Table
            rows={rows}
            cols={[
              { label: 'التصنيف', render: (c) => <span><strong>{c.name}</strong> {c.isNew && <Pill tone="info">جديد</Pill>}</span> },
              { label: 'مقدمو الخدمة', render: (c) => <span className="num">{formatNumber(c.providers)}</span> },
              { label: 'الطلبات', render: (c) => <span className="num">{formatNumber(c.requests)}</span> },
              { label: 'الحالة', render: (c) => <Pill tone={c.active ? 'success' : 'neutral'}>{c.active ? 'ظاهر' : 'مخفي'}</Pill> },
              { label: 'إجراء', render: (c) => <Button size="sm" variant="secondary" onClick={() => toggleCategory(c.id).then(res.reload)}>{c.active ? 'إخفاء' : 'إظهار'}</Button> },
            ]}
          />
        )}
      </Panel>
    </div>
  );
}

// ---------- A17 Roadside Requests ----------
export function AdminRoadsidePage() {
  const res = useList('roadside');
  return (
    <div className={a.page}>
      <Head title="المساعدة على الطريق" text="طلبات الطوارئ على الطريق وحالتها لحظة بلحظة." />
      <Panel res={res}>
        {(rows) => (
          <Table
            rows={rows}
            cols={[
              { label: 'الطلب', render: (r) => <span className={a.who}><span><strong className="num">{r.number}</strong><small>{r.customerName}</small></span></span> },
              { label: 'المشكلة', render: (r) => ROADSIDE_PROBLEMS.find((p) => p.id === r.problem)?.label },
              { label: 'المكان', render: (r) => r.location },
              { label: 'مقدم الخدمة', render: (r) => r.providerName },
              { label: 'منذ', render: (r) => <span className={a.muted}>{ago(r.createdAt)}</span> },
              { label: 'الحالة', render: (r) => <Pill tone={RS_STATUS[r.status].tone}>{RS_STATUS[r.status].label}</Pill> },
            ]}
          />
        )}
      </Panel>
    </div>
  );
}
