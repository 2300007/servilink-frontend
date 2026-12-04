import { SearchX } from 'lucide-react';
import Button from '../components/common/Button.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import Page from '../components/common/Page.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { PATHS, homeFor } from '../routes/paths.js';

export default function NotFoundPage() {
  const { user } = useAuth();
  return (
    <Page>
      <EmptyState icon={SearchX} title="الصفحة غير موجودة" text="الرابط ده مش موجود أو اتنقل لمكان تاني.">
        <Button to={user ? homeFor(user.role) : PATHS.landing}>{user ? 'الرجوع للرئيسية' : 'الصفحة الرئيسية'}</Button>
        <Button to={PATHS.findServices} variant="secondary">
          ابحث عن خدمة
        </Button>
      </EmptyState>
    </Page>
  );
}
