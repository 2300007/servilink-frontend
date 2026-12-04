import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { SearchX } from 'lucide-react';
import Page from '../../components/common/Page.jsx';
import Card from '../../components/common/Card.jsx';
import Button from '../../components/common/Button.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import { ErrorState, SkeletonCards } from '../../components/common/States.jsx';
import MobileTopBar from '../../components/navigation/MobileTopBar.jsx';
import ProviderProfileView from '../../components/providers/ProviderProfileView.jsx';
import { useAsync } from '../../hooks/useAsync.js';
import { useProviderActions } from '../../hooks/useProviderActions.js';
import { getProvider } from '../../services/catalogService.js';
import { PATHS } from '../../routes/paths.js';

// 05 Provider Profile — Public / M22 (+ State - Verified provider).
export default function ProviderPublicPage() {
  const { providerId } = useParams();
  const [retry, setRetry] = useState(0);
  const { data: provider, loading, error } = useAsync(() => getProvider(providerId), [providerId, retry]);
  const { canAct, message, request } = useProviderActions();

  return (
    <>
      <MobileTopBar title="ملف مقدم الخدمة" fallback={PATHS.findServices} />
      <Page crumbs={[{ label: 'نتائج البحث', to: PATHS.findServices }, { label: 'الملف الشخصي' }]}>
        {error ? (
          <ErrorState onRetry={() => setRetry((n) => n + 1)} />
        ) : loading ? (
          <SkeletonCards count={3} />
        ) : !provider ? (
          <Card>
            <EmptyState icon={SearchX} title="الملف غير موجود" text="ممكن يكون الرابط غلط أو الحساب اتقفل.">
              <Button to={PATHS.findServices}>ارجع للبحث</Button>
            </EmptyState>
          </Card>
        ) : (
          <ProviderProfileView
            provider={provider}
            actions={canAct ? { onRequest: () => request(provider.id), onMessage: () => message(provider.id) } : null}
          />
        )}
      </Page>
    </>
  );
}
