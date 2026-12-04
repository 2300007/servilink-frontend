import { useState } from 'react';
import { Eye, Pencil } from 'lucide-react';
import Button from '../../components/common/Button.jsx';
import Page from '../../components/common/Page.jsx';
import { ErrorState, SkeletonCards } from '../../components/common/States.jsx';
import MobileTopBar from '../../components/navigation/MobileTopBar.jsx';
import ProviderProfileView from '../../components/providers/ProviderProfileView.jsx';
import { useAsync } from '../../hooks/useAsync.js';
import { useAuth } from '../../hooks/useAuth.js';
import { getProvider } from '../../services/catalogService.js';
import { PATHS } from '../../routes/paths.js';
import styles from './Preview.module.css';

// 19 Provider Profile — Preview: the public profile exactly as customers see it, with the actions disabled.
export default function ProviderProfilePreviewPage() {
  const { user } = useAuth();
  const [retry, setRetry] = useState(0);
  const { data: provider, loading, error } = useAsync(() => getProvider(user.id), [user.id, retry]);

  return (
    <>
      <MobileTopBar title="معاينة الملف" fallback={PATHS.providerProfileEditor} />
      <Page>
        <div className={styles.banner} role="status">
          <Eye size={20} aria-hidden="true" />
          <p>وضع المعاينة — هكذا يظهر ملفك للعملاء. الأزرار غير قابلة للاستخدام هنا.</p>
          <Button to={PATHS.providerProfileEditor} variant="secondary" size="sm" className={styles.back}>
            <Pencil size={16} aria-hidden="true" />
            العودة للتعديل
          </Button>
        </div>
        {error ? (
          <ErrorState onRetry={() => setRetry((n) => n + 1)} />
        ) : loading ? (
          <SkeletonCards count={3} />
        ) : (
          <ProviderProfileView provider={provider} actions={{ onRequest: () => {}, onMessage: () => {}, disabled: true }} />
        )}
      </Page>
    </>
  );
}
