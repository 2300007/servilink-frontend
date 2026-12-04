import { useAuth } from '../hooks/useAuth.js';
import AppLayout from './AppLayout.jsx';
import PublicLayout from './PublicLayout.jsx';

// Pages open to everyone (Find Services, provider profile, AI assistant):
// signed-in customers/providers see the app header, guests the public one.
export default function ShellLayout() {
  const { user } = useAuth();
  return user && user.role !== 'admin' ? <AppLayout /> : <PublicLayout />;
}
