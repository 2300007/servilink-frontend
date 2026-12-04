import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ArrowLeft, ClipboardList, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import Page from '../../components/common/Page.jsx';
import Card from '../../components/common/Card.jsx';
import Button from '../../components/common/Button.jsx';
import Tabs from '../../components/common/Tabs.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import { ErrorState, SkeletonCards } from '../../components/common/States.jsx';
import RequestCard from '../../components/requests/RequestCard.jsx';
import { useAsync } from '../../hooks/useAsync.js';
import { listRequests } from '../../services/requestService.js';
import { PATHS } from '../../routes/paths.js';
import { formatNumber } from '../../utils/format.js';
import styles from './MyRequests.module.css';

/*
 * 16 My Requests (+ tabs بانتظار الرد / تم القبول / تم الرفض) / M25–M25d.
 * Ongoing requests and recent declines; completed and cancelled ones live in السجل (14).
 */
const GROUPS = {
  all: ['pending', 'accepted', 'in_progress', 'awaiting_confirmation', 'rejected'],
  pending: ['pending'],
  accepted: ['accepted', 'in_progress', 'awaiting_confirmation'],
  rejected: ['rejected'],
};
const TAB_LABELS = { all: 'الكل', pending: 'بانتظار الرد', accepted: 'تم القبول', rejected: 'تم الرفض' };

export default function MyRequestsPage() {
  const [params, setParams] = useSearchParams();
  const tab = GROUPS[params.get('tab')] ? params.get('tab') : 'all';
  const [retry, setRetry] = useState(0);
  const { data, loading, error } = useAsync(() => listRequests(), [retry]);

  const inGroup = (g) => (data ?? []).filter((r) => GROUPS[g].includes(r.status));
  const list = inGroup(tab);
  const tabs = Object.keys(GROUPS).map((g) => ({ value: g, label: TAB_LABELS[g], count: data ? inGroup(g).length : undefined }));

  return (
    <Page
      title="طلباتي"
      subtitle="كل طلباتك النشطة في مكان واحد. افتح أي طلب لمتابعة مراحله."
      actions={
        <Button to={PATHS.findServices} variant="cta" size="lg" className={styles.newBtn}>
          <Plus size={20} aria-hidden="true" />
          طلب خدمة جديدة
        </Button>
      }
    >
      <Tabs items={tabs} value={tab} onChange={(v) => setParams(v === 'all' ? {} : { tab: v }, { replace: true })} label="تصفية الطلبات" />

      <div className={styles.bar}>
        <p className={styles.count}>
          <span className="num">{formatNumber(list.length)}</span> {list.length === 1 ? 'طلب' : 'طلبات'}
        </p>
        <Link to={PATHS.customerHistory} className={styles.historyLink}>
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
          <EmptyState icon={ClipboardList} title={tab === 'all' ? 'لسه مفيش طلبات' : `مفيش طلبات «${TAB_LABELS[tab]}»`} text="ابحث عن مقدم خدمة وابعت له طلب، وهتتابع حالته من هنا.">
            <Button to={PATHS.findServices}>ابحث عن خدمة</Button>
          </EmptyState>
        </Card>
      ) : (
        <div className={styles.list}>
          {list.map((r) => (
            <RequestCard key={r.id} request={r} />
          ))}
        </div>
      )}
    </Page>
  );
}
