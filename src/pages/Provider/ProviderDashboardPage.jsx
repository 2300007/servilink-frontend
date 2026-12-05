import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarCheck, CircleCheck, Eye, Hourglass, Inbox, Star, UserRound } from 'lucide-react';
import Button from '../../components/common/Button.jsx';
import Card, { CardLink } from '../../components/common/Card.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import Page from '../../components/common/Page.jsx';
import StatCard from '../../components/common/StatCard.jsx';
import { ErrorState, SkeletonCards } from '../../components/common/States.jsx';
import ConversationList from '../../components/requests/ConversationList.jsx';
import RequestTable from '../../components/requests/RequestTable.jsx';
import { useAsync } from '../../hooks/useAsync.js';
import { useAuth } from '../../hooks/useAuth.js';
import { useIsMobile } from '../../hooks/useMediaQuery.js';
import { listConversations } from '../../services/chatService.js';
import { getMyProviderProfile } from '../../services/providerService.js';
import { getRequestStats, listRequests } from '../../services/requestService.js';
import { PATHS, toRequest } from '../../routes/paths.js';
import { formatDay, formatNumber, formatTime } from '../../utils/format.js';
import ui from '../../components/common/ui.module.css';
import styles from './ProviderDashboard.module.css';
import { CompanyDashboardPanel } from '../../components/providers/CompanyPanels.jsx';

const HINT = 'خلال آخر 30 يومًا';
const STEP_WORDS = ['', 'خطوة', 'خطوتين', '3 خطوات', '4 خطوات', '5 خطوات'];

// 08 Provider Dashboard / M40 Provider Home. «أكمل ملفك» leads while the profile is incomplete.
export default function ProviderDashboardPage() {
  const { user } = useAuth();
  const isMobile = useIsMobile();
  const [retry, setRetry] = useState(0);
  const stats = useAsync(getRequestStats, [retry]);
  const active = useAsync(() => listRequests({ status: 'active' }), [retry]);
  const profile = useAsync(getMyProviderProfile, [retry]);
  const chats = useAsync(listConversations, [retry]);
  const firstName = user.name.split(' ')[0];
  const s = stats.data;

  // Pending first, then the rest by date (08 «الطلبات الواردة»).
  const incoming = [...(active.data ?? [])].sort((a, b) => (a.status === 'pending') === (b.status === 'pending') ? 0 : a.status === 'pending' ? -1 : 1);
  const schedule = (active.data ?? [])
    .filter((r) => ['accepted', 'in_progress'].includes(r.status) && r.scheduledAt)
    .sort((a, b) => a.scheduledAt.localeCompare(b.scheduledAt));
  const unreadChats = (chats.data ?? []).filter((c) => c.unread > 0);
  const c = profile.data?.completeness;

  return (
    <Page
      title={`أهلًا، ${firstName}`}
      subtitle={isMobile ? 'راجع الطلبات الجديدة ورد على العملاء بسرعة.' : 'راجع الطلبات الجديدة ورد عليها، وكمّل ملفك عشان العملاء يلاقوك.'}
      actions={
        <Button to={PATHS.providerProfilePreview} variant="secondary" className={styles.preview}>
          <Eye size={18} aria-hidden="true" />
          معاينة ملفي العام
        </Button>
      }
    >
      {profile.data?.kind === 'company' && <CompanyDashboardPanel profile={profile.data} />}
      {c && c.done < c.total && (
        <section className={styles.banner} aria-label="اكتمال الملف">
          <span className={styles.bannerIcon} aria-hidden="true">
            <UserRound size={24} />
          </span>
          <div className={styles.bannerText}>
            <h2 className={styles.bannerTitle}>كمّل ملفك الشخصي</h2>
            <p>
              {isMobile
                ? 'الملف الكامل بيظهر أعلى في البحث.'
                : `ناقص: ${c.steps.filter((x) => !x.done).map((x) => x.label).join('، ')} — الملف الناقص بيظهر أقل في البحث.`}
            </p>
            <div className={styles.progressRow}>
              <span className={styles.progress} role="progressbar" aria-valuenow={c.percent} aria-valuemin={0} aria-valuemax={100} aria-label="نسبة اكتمال الملف">
                <span style={{ inlineSize: `${c.percent}%` }} />
              </span>
              <span className={`${styles.progressText} num`}>
                {isMobile ? `${formatNumber(c.percent)}%` : `${STEP_WORDS[c.done]} من خمسة`}
              </span>
            </div>
          </div>
          <Button to={PATHS.providerProfileEditor} variant={isMobile ? 'secondary' : 'cta'} className={styles.bannerCta}>
            أكمل ملفك
          </Button>
        </section>
      )}

      <div className={styles.stats}>
        <StatCard label="طلبات جديدة" value={s?.pending} icon={Inbox} hint={isMobile ? null : HINT} />
        {isMobile ? (
          <StatCard label="مواعيد قادمة" value={s?.upcoming} icon={CalendarCheck} />
        ) : (
          <StatCard label="بانتظار تأكيد العميل" value={s?.awaiting} icon={Hourglass} hint={HINT} />
        )}
        {isMobile ? (
          <StatCard label="التقييم" value={s?.reviews ? s.rating : null} icon={Star} format={(v) => formatNumber(v, 'ar', { minimumFractionDigits: 1 })} />
        ) : (
          <StatCard label="حجوزات قادمة" value={s?.upcoming} icon={CalendarCheck} hint={HINT} />
        )}
        <StatCard label={isMobile ? 'مكتملة' : 'أعمال مكتملة'} value={s?.completed} icon={CircleCheck} hint={isMobile ? null : HINT} />
      </div>

      <div className={styles.split}>
        <div className={styles.main}>
          {active.error ? (
            <ErrorState onRetry={() => setRetry((n) => n + 1)} />
          ) : active.loading ? (
            <SkeletonCards count={2} />
          ) : incoming.length === 0 ? (
            <Card title="الطلبات الواردة">
              <EmptyState icon={Inbox} title="مفيش طلبات واردة دلوقتي" text="هتوصلك الطلبات الجديدة هنا، وهنبعتلك إشعار بيها.">
                <Button to={PATHS.providerProfileEditor} variant="secondary">
                  حدّث ملفك وخدماتك
                </Button>
              </EmptyState>
            </Card>
          ) : (
            <Card title="الطلبات الواردة" action={<CardLink to={PATHS.incomingRequests}>عرض الكل</CardLink>} className={styles.flatMobile}>
              <RequestTable requests={incoming.slice(0, 4)} viewer="provider" />
            </Card>
          )}
        </div>

        <div className={styles.side}>
          <Card title={isMobile ? 'مواعيد قادمة' : 'الجدول القادم'} className={styles.flatMobile}>
            {schedule.length ? (
              <ul className={styles.schedule}>
                {schedule.slice(0, 4).map((r) => (
                  <li key={r.id}>
                    <Link to={toRequest(r.id, 'provider')} className={styles.slot}>
                      <span className={`${styles.slotTime} num`}>
                        {formatDay(r.scheduledAt)}
                        {r.preferredTime ? '' : ` · ${formatTime(r.scheduledAt)}`}
                      </span>
                      <span className={styles.slotText}>
                        {r.title} · {r.customerName} · {r.area}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState icon={Inbox} title="لا توجد مواعيد مؤكدة" text="الحجوزات المؤكدة هتظهر هنا بتاريخها ووقتها." className={styles.innerEmpty} />
            )}
          </Card>

          {!isMobile && (
            <Card title="رسائل جديدة" action={<CardLink to={PATHS.providerMessages}>كل الرسائل</CardLink>}>
              {unreadChats.length ? (
                <ConversationList conversations={unreadChats.slice(0, 3)} role="provider" />
              ) : (
                <p className={ui.emptyText}>مفيش رسائل جديدة.</p>
              )}
            </Card>
          )}
        </div>
      </div>
    </Page>
  );
}
