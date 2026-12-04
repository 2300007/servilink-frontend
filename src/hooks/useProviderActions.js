import { useNavigate } from 'react-router-dom';
import { useAuth } from './useAuth.js';
import { getConversationWith } from '../services/chatService.js';
import { PATHS, toMessages, toProvider, toRequestForm } from '../routes/paths.js';

/*
 * «راسل» and «اطلب الخدمة» from search results and profiles.
 * Guests are sent to customer sign-in and brought back to the action afterwards.
 * Providers/admins don't request services, so `canAct` is false for them.
 */
export function useProviderActions() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const canAct = !user || user.role === 'customer';

  const toLogin = (next) => navigate(`${PATHS.login}?role=customer&next=${encodeURIComponent(next)}`);

  const message = async (providerId) => {
    if (!user) return toLogin(toProvider(providerId));
    const { id } = await getConversationWith(providerId);
    navigate(toMessages('customer', id));
  };

  const request = (providerId) => (user ? navigate(toRequestForm(providerId)) : toLogin(toRequestForm(providerId)));

  return { canAct, message, request };
}
