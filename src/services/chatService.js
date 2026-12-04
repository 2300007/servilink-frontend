import { api, ApiError, mockResponse } from './apiClient.js';
import { USE_MOCKS } from './config.js';
import { currentUser } from './session.js';
import { CURRENT, conversations, customers, requests } from './mock/db.js';
import { providers } from './mock/providers.js';
import { categories } from './mock/categories.js';

// 10 Chat / 10b (provider) / M31–M33. Conversations are per customer–provider pair and linked to their requests.
const me = () => currentUser() ?? { role: 'customer', id: CURRENT.customerId };
const now = () => new Date().toISOString();

function view(c, user = me()) {
  const isProvider = user.role === 'provider';
  const other = isProvider ? customers.find((x) => x.id === c.customerId) : providers.find((x) => x.id === c.providerId);
  const last = c.messages.at(-1) ?? null;
  const otherSide = isProvider ? 'customer' : 'provider';
  const myRead = c.readBy[user.role];
  const unread = c.messages.filter((m) => m.from === otherSide && (!myRead || m.at > myRead)).length;
  const linked = requests
    .filter((r) => r.customerId === c.customerId && r.providerId === c.providerId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .map((r) => ({ id: r.id, number: r.number, title: r.title, status: r.status, createdAt: r.createdAt }));
  return {
    id: c.id,
    otherId: other?.id,
    otherName: other?.name ?? '',
    otherRole: otherSide,
    otherSubtitle: isProvider ? other?.area : `${categories.find((k) => k.id === other?.categoryId)?.name ?? ''} · ${other?.area ?? ''}`,
    otherVerified: !isProvider && other?.verification === 'verified',
    lastMessage: last,
    unread,
    requests: linked,
  };
}

const mine = (c, user = me()) => (user.role === 'provider' ? c.providerId === user.id : c.customerId === user.id);

export function listConversations() {
  if (USE_MOCKS) {
    const user = me();
    const list = conversations
      .filter((c) => mine(c, user))
      .map((c) => view(c, user))
      .sort((a, b) => (b.lastMessage?.at ?? '').localeCompare(a.lastMessage?.at ?? ''));
    return mockResponse(list, 300);
  }
  return api.get('/conversations');
}

export function getConversation(id) {
  if (USE_MOCKS) {
    const user = me();
    const c = conversations.find((x) => x.id === id && mine(x, user));
    if (!c) return Promise.reject(new ApiError('المحادثة غير موجودة', 404));
    c.readBy[user.role] = now();
    return mockResponse({ ...view(c, user), messages: [...c.messages], myRole: user.role }, 250);
  }
  return api.get(`/conversations/${id}`);
}

// Find (or start) the conversation with a provider from their profile («راسل»).
export function getConversationWith(providerId) {
  if (USE_MOCKS) {
    const user = me();
    let c = conversations.find((x) => x.customerId === user.id && x.providerId === providerId);
    if (!c) {
      c = { id: `cv${Date.now()}`, customerId: user.id, providerId, messages: [], readBy: { customer: now(), provider: null } };
      conversations.push(c);
    }
    return mockResponse({ id: c.id }, 150);
  }
  return api.post('/conversations', { providerId });
}

/** image: a File (Modal - إرسال صورة في المحادثة). Mocks keep an object URL for preview. */
export function sendMessage(id, { text = '', image } = {}) {
  if (USE_MOCKS) {
    const user = me();
    const c = conversations.find((x) => x.id === id && mine(x, user));
    if (!c) return Promise.reject(new ApiError('المحادثة غير موجودة', 404));
    const msg = { id: `m${Date.now()}`, from: user.role, text: text.trim(), at: now(), image: image ? URL.createObjectURL(image) : undefined };
    c.messages.push(msg);
    c.readBy[user.role] = now();
    return mockResponse(msg, 350);
  }
  const form = new FormData();
  if (text) form.append('text', text);
  if (image) form.append('image', image);
  return api.post(`/conversations/${id}/messages`, form);
}

export function getUnreadMessagesCount() {
  if (USE_MOCKS) {
    const user = me();
    return mockResponse(conversations.filter((c) => mine(c, user)).reduce((n, c) => n + view(c, user).unread, 0), 100);
  }
  return api.get('/conversations/unread-count');
}
