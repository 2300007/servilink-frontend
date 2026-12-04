import { api, ApiError, mockResponse } from './apiClient.js';
import { USE_MOCKS } from './config.js';
import { currentUser } from './session.js';
import { CURRENT, conversations, customers, notifications, requests, reviews } from './mock/db.js';
import { providers } from './mock/providers.js';
import { categories } from './mock/categories.js';
import { ACTIVE_STATUSES } from '../utils/requestStatus.js';

// Endpoint paths are placeholders: there is no API contract yet.
const now = () => new Date().toISOString();
const me = () => currentUser() ?? { role: 'customer', id: CURRENT.customerId };

function enrich(r) {
  const provider = providers.find((p) => p.id === r.providerId);
  const customer = customers.find((c) => c.id === r.customerId);
  const conversation = conversations.find((c) => c.customerId === r.customerId && c.providerId === r.providerId);
  return {
    ...r,
    providerName: provider?.name ?? '',
    providerArea: provider?.area ?? '',
    providerVerified: provider?.verification === 'verified',
    customerName: customer?.name ?? '',
    customerPhone: customer?.phone ?? '',
    categoryName: categories.find((c) => c.id === r.categoryId)?.name ?? '',
    categoryIcon: categories.find((c) => c.id === r.categoryId)?.icon ?? '',
    conversationId: conversation?.id ?? null,
  };
}

function mine(r, user = me()) {
  return user.role === 'provider' ? r.providerId === user.id : r.customerId === user.id;
}

function find(id) {
  const r = requests.find((x) => x.id === id && mine(x));
  if (!r) throw new ApiError('الطلب غير موجود', 404);
  return r;
}

function setStatus(r, status, extra = {}) {
  Object.assign(r, { status, ...extra });
  r.history = [...(r.history ?? []), { status, at: now() }];
}

function notify(role, userId, type, title, body, link) {
  notifications.unshift({ id: `n${Date.now()}`, role, userId, type, title, body, at: now(), read: false, link });
}

/** status: one status, 'active', 'closed' or empty for all. Newest first. */
export function listRequests({ status } = {}) {
  if (USE_MOCKS) {
    const list = requests
      .filter((r) => mine(r))
      .filter((r) =>
        !status ? true : status === 'active' ? ACTIVE_STATUSES.includes(r.status) : status === 'closed' ? !ACTIVE_STATUSES.includes(r.status) : r.status === status,
      )
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map(enrich);
    return mockResponse(list, 350);
  }
  return api.get('/requests', { params: { status } });
}

export async function getRequest(id) {
  if (USE_MOCKS) {
    const r = find(id);
    const related = requests
      .filter((x) => x.customerId === r.customerId && x.providerId === r.providerId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map(enrich);
    return mockResponse({ ...enrich(r), related }, 300);
  }
  return api.get(`/requests/${id}`);
}

// Dashboard KPIs (06 / 08). Window: last 30 days.
export function getRequestStats() {
  if (USE_MOCKS) {
    const user = me();
    const list = requests.filter((r) => mine(r, user));
    const count = (fn) => list.filter(fn).length;
    const stats = {
      active: count((r) => ACTIVE_STATUSES.includes(r.status)),
      pending: count((r) => r.status === 'pending'),
      upcoming: count((r) => r.status === 'accepted'),
      completed: count((r) => r.status === 'completed'),
      awaiting: count((r) => r.status === 'awaiting_confirmation'),
    };
    if (user.role === 'provider') {
      const own = reviews.filter((r) => r.providerId === user.id);
      stats.rating = own.length ? Math.round((own.reduce((s, r) => s + r.stars, 0) / own.length) * 10) / 10 : 0;
      stats.reviews = own.length;
      const total = count((r) => r.status !== 'pending');
      stats.acceptance = total ? Math.round((count((r) => !['rejected', 'pending'].includes(r.status)) / total) * 100) : 0;
    }
    return mockResponse(stats, 250);
  }
  return api.get('/requests/stats');
}

// 12 Request Form → «State - Request Sent — Success»
export async function createRequest({ providerId, categoryId, service, title, description, area, address, preferredDate, preferredTime, photos = [] }) {
  if (USE_MOCKS) {
    const user = me();
    const number = Math.max(...requests.map((r) => r.number)) + 1;
    const r = {
      id: `r${Date.now()}`, number, customerId: user.id, providerId, categoryId, service, title, description, area, address,
      preferredDate, preferredTime, createdAt: now(), status: 'pending', photos: photos.map((f) => f.name), history: [{ status: 'pending', at: now() }],
    };
    requests.unshift(r);
    if (!conversations.some((c) => c.customerId === user.id && c.providerId === providerId)) {
      conversations.push({ id: `cv${Date.now()}`, customerId: user.id, providerId, messages: [], readBy: { customer: now(), provider: null } });
    }
    notify('provider', providerId, 'request', `طلب جديد: «${title}»`, `من ${user.name}`, { kind: 'request', id: r.id });
    return mockResponse(enrich(r), 700);
  }
  const form = new FormData();
  Object.entries({ providerId, categoryId, service, title, description, area, address, preferredDate, preferredTime }).forEach(([k, v]) => v && form.append(k, v));
  photos.forEach((f) => form.append('photos[]', f));
  return api.post('/requests', form);
}

// ---- Provider actions (23 / 13 provider) ----
export async function acceptRequest(id, { scheduledAt } = {}) {
  if (USE_MOCKS) {
    const r = find(id);
    setStatus(r, 'accepted', { scheduledAt: scheduledAt ?? r.preferredDate });
    notify('customer', r.customerId, 'accepted', `قبل مقدم الخدمة طلبك «${r.title}»`, 'تم القبول', { kind: 'request', id });
    return mockResponse(enrich(r), 500);
  }
  return api.post(`/requests/${id}/accept`, { scheduledAt });
}

export async function rejectRequest(id, { reason }) {
  if (USE_MOCKS) {
    const r = find(id);
    setStatus(r, 'rejected', { rejectReason: reason });
    notify('customer', r.customerId, 'rejected', `اعتذر مقدم الخدمة عن طلب «${r.title}»`, 'تم الرفض', { kind: 'request', id });
    return mockResponse(enrich(r), 500);
  }
  return api.post(`/requests/${id}/reject`, { reason });
}

export async function startRequest(id) {
  if (USE_MOCKS) {
    const r = find(id);
    setStatus(r, 'in_progress');
    return mockResponse(enrich(r), 400);
  }
  return api.post(`/requests/${id}/start`);
}

// Completion needs both sides (17 Service Completion Confirmation): whoever confirms first moves it to "awaiting".
export async function confirmCompletion(id) {
  if (USE_MOCKS) {
    const user = me();
    const r = find(id);
    if (user.role === 'provider') {
      r.providerConfirmedAt = now();
      if (r.customerConfirmedAt) setStatus(r, 'completed', { completedAt: now() });
      else {
        setStatus(r, 'awaiting_confirmation');
        notify('customer', r.customerId, 'confirm', `أنهى مقدم الخدمة «${r.title}»؟ أكّد الإتمام وقيّم الخدمة`, 'بانتظار تأكيدك', { kind: 'request', id });
      }
    } else {
      r.customerConfirmedAt = now();
      if (r.providerConfirmedAt) setStatus(r, 'completed', { completedAt: now() });
      else setStatus(r, 'awaiting_confirmation');
    }
    return mockResponse(enrich(r), 500);
  }
  return api.post(`/requests/${id}/confirm-completion`);
}

// ---- Customer actions ----
export async function cancelRequest(id, { reason } = {}) {
  if (USE_MOCKS) {
    const r = find(id);
    setStatus(r, 'cancelled', { cancelReason: reason });
    return mockResponse(enrich(r), 400);
  }
  return api.post(`/requests/${id}/cancel`, { reason });
}

// 15 Rating Form: one review per completed request.
export async function rateRequest(id, { stars, comment }) {
  if (USE_MOCKS) {
    const user = me();
    const r = find(id);
    if (r.status !== 'completed') throw new ApiError('لا يمكن تقييم طلب غير مكتمل', 422);
    if (r.rating) throw new ApiError('تم تقييم هذا الطلب من قبل', 409);
    r.rating = { stars, comment, at: now() };
    reviews.unshift({ id: `rv${Date.now()}`, providerId: r.providerId, customerName: user.name, stars, comment, at: now(), requestId: id });
    notify('provider', r.providerId, 'review', `قيّمك ${user.name} بـ ${stars} نجوم`, 'تقييم جديد', { kind: 'request', id });
    return mockResponse(enrich(r), 600);
  }
  return api.post(`/requests/${id}/rating`, { stars, comment });
}

// Admin screens (A1 / A5) reuse the same display fields.
export { enrich };
