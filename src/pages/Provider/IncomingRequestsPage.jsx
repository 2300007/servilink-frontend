import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Check, Inbox } from 'lucide-react';
import Button from '../../components/common/Button.jsx';
import Card from '../../components/common/Card.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import Page from '../../components/common/Page.jsx';
import Tabs from '../../components/common/Tabs.jsx';
import { ErrorState, SkeletonCards } from '../../components/common/States.jsx';
import DeclineSheet from '../../components/requests/DeclineSheet.jsx';
import RequestCard from '../../components/requests/RequestCard.jsx';
import { useAsync } from '../../hooks/useAsync.js';
import { useToast } from '../../hooks/useToast.js';
import { acceptRequest, listRequests, rejectRequest } from '../../services/requestService.js';
import { PATHS } from '../../routes/paths.js';
import { formatNumber } from '../../utils/format.js';
import styles from './Incoming.module.css';

/*
 * 23 Incoming Requests (+ tabs) / M41–M41d. Active requests and recent declines;
 * finished ones live in السجل (14b). On mobile, pending cards carry «قبول / اعتذار» (M41).
 */
const GROUPS = {
  all: ['pending', 'accepted', 'in_progress', 'awaiting_confirmation', 'rejected'],
  pending: ['pending'],
  accepted: ['accepted', 'in_progress', 'awaiting_confirmation'],
  rejected: ['rejected'],
};
const TAB_LABELS = { all: 'الكل', pending: 'بانتظار الرد', accepted: 'تم القبول', rejected: 'تم الرفض' };

export default function IncomingRequestsPage() {
  const toast = useToast();
  const [params, setParams] = useSearchParams();
  const tab = GROUPS[params.get('tab')] ? params.get('tab') : 'all';
  const [retry, setRetry] = useState(0);
  const { data, loading, error } = useAsync(() => listRequests(), [retry]);
  const [busy, setBusy] = useState(null);
  const [declining, setDeclining] = useState(null);
  const [overrides, setOverrides] = useState({});

  const all = (data ?? []).map((r) => ({ ...r, ...overrides[r.id] }));
  const inGroup = (g) => all.filter((r) => GROUPS[g].includes(r.status));
  const list = inGroup(tab);
  const tabs = Object.keys(GROUPS).map((g) => ({ value: g, label: TAB_LABELS[g], count: data ? inGroup(g).length : undefined }));

  const act = async (id, fn, message) => {
    setBusy(id);
    try {
      const updated = await fn();
      setOverrides((o) => ({ ...o, [id]: { status: updated.status } }));
      toast(message);
      return true;
    } catch (err) {
      toast(err?.message || 'تعذّر تنفيذ الإجراء، حاول مرة أخرى', 'danger');
      return false;
    } finally {
      setBusy(null);
    }
  };

  return (
    <Page title="الطلبات الواردة" subtitle="الطلبات التي أرسلها العملاء لك. افتح الطلب للرد عليه أو متابعة تنفيذه.">
      <Tabs items={tabs} value={tab} onChange={(v) => setParams(v === 'all' ? {} : { tab: v }, { replace: true })} label="تصفية الطلبات" />

      <div className={styles.bar}>
        <p className={styles.count}>
          <span className="num">{formatNumber(list.length)}</span> {list.length === 1 ? 'طلب وارد' : 'طلبات واردة'}
        </p>
        <Link to={PATHS.providerHistory} className={styles.historyLink}>
          الطلبات المنتهية في السجل
          <ArrowLeft size={16} className="icon-directional" aria-hidden="true" />
        </Link>
      </div>

      {error ? (
        <ErrorState onRetry={() => setRetry((n) => n + 1)} />
      ) : loading ? (
        <SkeletonCards count={3} />
      ) : list.length === 0 ? (
        <Card>
          <EmptyState
            icon={Inbox}
            title={tab === 'all' ? 'لسه مفيش طلبات واردة' : `مفيش طلبات «${TAB_LABELS[tab]}»`}
            text="كمّل ملفك وخدماتك عشان العملاء يلاقوك ويبعتولك طلبات."
          >
            <Button to={PATHS.providerProfileEditor}>ملفي وخدماتي</Button>
          </EmptyState>
        </Card>
      ) : (
        <div className={styles.list}>
          {list.map((r) => (
            <RequestCard key={r.id} request={r} viewer="provider">
              {r.status === 'pending' && (
                <div className={styles.quick}>
                  <Button variant="secondary" disabled={busy === r.id} onClick={() => setDeclining(r.id)}>
                    اعتذار
                  </Button>
                  <Button loading={busy === r.id} onClick={() => act(r.id, () => acceptRequest(r.id), 'تم قبول الطلب')}>
                    <Check size={18} aria-hidden="true" />
                    قبول
                  </Button>
                </div>
              )}
            </RequestCard>
          ))}
        </div>
      )}

      <DeclineSheet
        open={!!declining}
        busy={busy === declining}
        onClose={() => setDeclining(null)}
        onConfirm={async (reason) => {
          if (await act(declining, () => rejectRequest(declining, { reason }), 'تم إرسال اعتذارك للعميل')) setDeclining(null);
        }}
      />
    </Page>
  );
}
