import { useState } from 'react';
import { Award, CalendarCheck, CircleCheck, ClipboardList, Clock, Gift, Search } from 'lucide-react';
import { getRewardsHome } from '../../services/expansionService.js';
import x from '../Expansion.module.css';
import Page from '../../components/common/Page.jsx';
import Card, { CardLink } from '../../components/common/Card.jsx';
import Button from '../../components/common/Button.jsx';
import StatCard from '../../components/common/StatCard.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import { ErrorState, SkeletonCards } from '../../components/common/States.jsx';
import RequestTable from '../../components/requests/RequestTable.jsx';
import ConversationList from '../../components/requests/ConversationList.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { useAsync } from '../../hooks/useAsync.js';
import { getRequestStats, listRequests } from '../../services/requestService.js';
import { listConversations } from '../../services/chatService.js';
import { PATHS } from '../../routes/paths.js';
import styles from './CustomerDashboard.module.css';

const HINT = 'خلال آخر 30 يومًا';

// 06 Customer Dashboard / M20 Customer Home (+ State - Empty (new user))
export default function CustomerDashboardPage() {
  const { user } = useAuth();
  const [retry, setRetry] = useState(0);
  const stats = useAsync(getRequestStats, [retry]);
  const active = useAsync(() => listRequests({ status: 'active' }), [retry]);
  const chats = useAsync(listConversations, [retry]);
  const firstName = user.name.split(' ')[0];
  const isNew = stats.data && Object.values(stats.data).every((v) => !v);

  return (
    <Page
      title={`أهلًا، ${firstName}`}
      subtitle="تابع طلباتك ومحادثاتك من هنا."
      actions={
        <Button to={PATHS.findServices} variant="cta" size="lg" className={styles.cta}>
          <Search size={20} aria-hidden="true" />
          ابحث عن خدمة
        </Button>
      }
    >
      <div className={styles.stats}>
        <StatCard label="طلبات نشطة" value={isNew ? null : stats.data?.active} icon={ClipboardList} hint={HINT} />
        <StatCard label="بانتظار رد" value={isNew ? null : stats.data?.pending} icon={Clock} hint={HINT} />
        <StatCard label="مواعيد مؤكدة قادمة" value={isNew ? null : stats.data?.upcoming} icon={CalendarCheck} hint={HINT} />
        <StatCard label="خدمات مكتملة" value={isNew ? null : stats.data?.completed} icon={CircleCheck} hint={HINT} />
      </div>
      <PointsCard />

      {active.error ? (
        <ErrorState onRetry={() => setRetry((n) => n + 1)} />
      ) : active.loading ? (
        <SkeletonCards count={2} />
      ) : active.data.length === 0 ? (
        <Card>
          <EmptyState icon={Search} title="لسه مفيش طلبات" text="ابدأ بالبحث عن خدمة أو اسأل المساعد الذكي يساعدك تحدد اللي محتاجه.">
            <Button to={PATHS.findServices}>ابدأ البحث</Button>
            <Button to={PATHS.aiAssistant} variant="secondary">
              اسأل المساعد الذكي
            </Button>
          </EmptyState>
        </Card>
      ) : (
        <Card title="طلباتي النشطة" action={<CardLink to={PATHS.myRequests}>كل الطلبات</CardLink>} className={styles.flatMobile}>
          <RequestTable requests={active.data.slice(0, 4)} />
        </Card>
      )}

      {chats.data?.length > 0 && (
        <section className={styles.chats}>
          <h2 className={styles.chatsTitle}>محادثات حديثة</h2>
          <ConversationList conversations={chats.data.slice(0, 3)} role="customer" />
        </section>
      )}
    </Page>
  );
}

// 06: rewards points card under the stats → 30 Rewards.
function PointsCard() {
  const { data } = useAsync(() => getRewardsHome(), []);
  if (!data) return null;
  return (
    <Card>
      <div className={x.between}>
        <div className={x.row}>
          <span className={x.tileIcon}>
            <Gift size={22} aria-hidden="true" />
          </span>
          <div>
            <strong>
              رصيدك <span className="num">{data.wallet.balance.toLocaleString('ar-EG')}</span> نقطة
            </strong>
            <div className={x.muted}>
              <Award size={14} aria-hidden="true" /> المستوى {data.level.name}
              {data.next && <> · باقي <span className="num">{data.toNext.toLocaleString('ar-EG')}</span> نقطة للمستوى {data.next.name}</>}
            </div>
          </div>
        </div>
        <Button variant="secondary" to={PATHS.rewards}>
          استبدل نقاطك
        </Button>
      </div>
    </Card>
  );
}
