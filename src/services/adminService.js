import { api, ApiError, mockResponse } from './apiClient.js';
import { USE_MOCKS } from './config.js';
import { admins, customers, notifications, reports, requests, reviews } from './mock/db.js';
import { providers } from './mock/providers.js';
import { enrich } from './requestService.js';
import { ACTIVE_STATUSES } from '../utils/requestStatus.js';

/*
 * Admin panel (A0–A6). Endpoint paths are placeholders until the API contract exists.
 * Mock rules: any work email + 8-char password passes A0; the 2FA code 123456 passes A0b.
 */
const now = () => new Date().toISOString();
const DAY = 864e5;
const notify = (role, userId, type, title, body, link) =>
  notifications.unshift({ id: `n${Date.now()}${Math.random().toString(36).slice(2, 5)}`, role, userId, type, title, body, at: now(), read: false, link });

const nameOf = (role, id) => (role === 'provider' ? providers : customers).find((x) => x.id === id)?.name ?? '—';
const userRecord = (id) => customers.find((c) => c.id === id) ?? providers.find((p) => p.id === id);
const roleOf = (id) => (providers.some((p) => p.id === id) ? 'provider' : 'customer');

// A0 / A0b ------------------------------------------------------------------
export async function adminLogin({ email, password }) {
  if (!USE_MOCKS) return api.post('/admin/auth/login', { email, password });
  if (password.length < 8) {
    await mockResponse(null, 600);
    throw new ApiError('البريد أو كلمة المرور غير صحيحة', 401);
  }
  return mockResponse({ challengeId: `ch-${Date.now()}` }, 600);
}

export async function verifyAdmin2fa({ challengeId, code }) {
  if (!USE_MOCKS) return api.post('/admin/auth/2fa', { challengeId, code });
  if (code !== '123456') {
    await mockResponse(null, 500);
    throw new ApiError('الرمز غير صحيح', 401);
  }
  const a = admins[0];
  return mockResponse({ token: 'mock-token-admin', user: { id: a.id, name: a.name, role: 'admin', title: a.title } }, 500);
}

// Sidebar counts -------------------------------------------------------------
export function getAdminCounts() {
  if (!USE_MOCKS) return api.get('/admin/counts');
  return mockResponse(
    {
      verifications: providers.filter((p) => p.verification === 'pending').length,
      reports: reports.filter((r) => r.status !== 'resolved').length,
    },
    100,
  );
}

// A1 ------------------------------------------------------------------------
export function getAdminOverview() {
  if (!USE_MOCKS) return api.get('/admin/overview');
  const t = Date.now();
  const pending = providers.filter((p) => p.verification === 'pending').sort((a, b) => (a.submittedAt ?? '').localeCompare(b.submittedAt ?? ''));
  const weeks = Array.from({ length: 8 }, (_, i) => {
    const end = t - (7 - i) * 7 * DAY;
    const start = end - 7 * DAY;
    return { label: i === 7 ? 'هذا الأسبوع' : new Date(end).toISOString(), count: requests.filter((r) => Date.parse(r.createdAt) > start && Date.parse(r.createdAt) <= end).length };
  });
  const month = requests.filter((r) => t - Date.parse(r.createdAt) < 30 * DAY);
  const share = (fn) => (month.length ? Math.round((month.filter(fn).length / month.length) * 100) : 0);
  return mockResponse(
    {
      users: customers.length + providers.length,
      newUsersThisMonth: [...customers, ...providers].filter((u) => t - Date.parse(u.joinedAt) < 30 * DAY).length,
      providers: providers.length,
      verifiedProviders: providers.filter((p) => p.verification === 'verified').length,
      requestsThisWeek: weeks[7].count,
      requestsLastWeek: weeks[6].count,
      pendingVerifications: pending.length,
      oldestPendingAt: pending[0]?.submittedAt ?? null,
      weeks,
      statusMix: [
        { key: 'completed', label: 'مكتملة', value: share((r) => r.status === 'completed'), tone: 'success' },
        { key: 'active', label: 'تم القبول / قيد التنفيذ', value: share((r) => ['accepted', 'in_progress', 'awaiting_confirmation'].includes(r.status)), tone: 'primary' },
        { key: 'pending', label: 'بانتظار الرد', value: share((r) => r.status === 'pending'), tone: 'info' },
        { key: 'closed', label: 'ملغاة أو مرفوضة', value: share((r) => ['cancelled', 'rejected'].includes(r.status)), tone: 'danger' },
      ],
      pendingList: pending.slice(0, 4).map(verificationRow),
      latestReports: reports.filter((r) => r.status !== 'resolved').slice(0, 3).map(reportRow),
    },
    400,
  );
}

// A2 / A3 -------------------------------------------------------------------
function verificationRow(p) {
  const d = p.documents;
  return {
    id: p.id,
    name: p.name,
    phone: p.phone,
    categoryName: p.categoryName,
    area: p.area,
    documents: d ? 2 + (d.certificates?.length ?? 0) : 0,
    submittedAt: p.submittedAt ?? p.joinedAt,
    decidedAt: p.verifiedAt ?? p.decidedAt ?? null,
    status: p.verification,
  };
}

export function listVerifications({ status = 'pending' } = {}) {
  if (!USE_MOCKS) return api.get('/admin/verifications', { params: { status } });
  const counts = Object.fromEntries(['pending', 'verified', 'rejected'].map((s) => [s, providers.filter((p) => p.verification === s).length]));
  const items = providers
    .filter((p) => p.verification === status)
    .map(verificationRow)
    .sort((a, b) => (status === 'pending' ? a.submittedAt.localeCompare(b.submittedAt) : (b.decidedAt ?? '').localeCompare(a.decidedAt ?? '')));
  return mockResponse({ items, counts }, 350);
}

export function getVerificationReview(providerId) {
  if (!USE_MOCKS) return api.get(`/admin/verifications/${providerId}`);
  const p = providers.find((x) => x.id === providerId);
  if (!p) return Promise.reject(new ApiError('مقدم الخدمة غير موجود', 404));
  const d = p.documents ?? {};
  const docs = [
    d.idFront && { key: 'idFront', label: 'بطاقة الهوية — الوجه', ...d.idFront },
    d.idBack && { key: 'idBack', label: 'بطاقة الهوية — الظهر', ...d.idBack },
    ...(d.certificates ?? []).map((c, i) => ({ key: `cert${i}`, label: `شهادة ${i + 1}`, ...c })),
  ].filter(Boolean);
  return mockResponse(
    {
      ...verificationRow(p),
      email: p.email,
      experience: p.experience,
      joinedAt: p.joinedAt,
      rejectReason: p.rejectReason ?? '',
      adminNote: p.adminNote ?? '',
      docs,
    },
    350,
  );
}

/** decision: 'approve' | 'reject'. A rejection needs the reason the provider will read (21). */
export function decideVerification(providerId, { decision, reason = '', note = '' }) {
  if (!USE_MOCKS) return api.post(`/admin/verifications/${providerId}/decision`, { decision, reason, note });
  const p = providers.find((x) => x.id === providerId);
  if (!p) return Promise.reject(new ApiError('مقدم الخدمة غير موجود', 404));
  if (p.verification !== 'pending') return Promise.reject(new ApiError('تم اتخاذ قرار في هذا الطلب بالفعل', 409));
  if (decision === 'reject' && !reason.trim()) return Promise.reject(new ApiError('اكتب سبب الرفض', 422));
  const at = now();
  if (decision === 'approve') {
    Object.assign(p, { verification: 'verified', verifiedAt: at, decidedAt: at, rejectReason: '', adminNote: note });
    notify('provider', p.id, 'verification', 'تم توثيق حسابك', 'التوثيق', { kind: 'none' });
  } else {
    Object.assign(p, { verification: 'rejected', verifiedAt: null, decidedAt: at, rejectReason: reason.trim(), adminNote: note });
    notify('provider', p.id, 'rejected', 'لم تتم الموافقة على طلب التوثيق', 'التوثيق', { kind: 'none' });
  }
  return mockResponse({ status: p.verification }, 600);
}

// A4 ------------------------------------------------------------------------
function userRow(u) {
  const role = roleOf(u.id);
  const own = requests.filter((r) => (role === 'provider' ? r.providerId : r.customerId) === u.id);
  const status = u.status === 'suspended' ? 'suspended' : role === 'provider' && u.verification === 'pending' ? 'pending_verification' : 'active';
  return {
    id: u.id,
    role,
    kind: u.kind ?? 'individual',
    name: u.name,
    contact: u.email || u.phone,
    phone: u.phone,
    email: u.email,
    joinedAt: u.joinedAt,
    requests: own.length,
    status,
    verified: role === 'provider' && u.verification === 'verified',
  };
}

export function listUsers({ type = 'all', q = '' } = {}) {
  if (!USE_MOCKS) return api.get('/admin/users', { params: { type, q } });
  const all = [...customers, ...providers].map(userRow).sort((a, b) => b.joinedAt.localeCompare(a.joinedAt));
  const term = q.trim();
  const matches = all.filter((u) => !term || u.name.includes(term) || u.phone?.includes(term) || u.email?.includes(term));
  const counts = {
    all: matches.length,
    customer: matches.filter((u) => u.role === 'customer').length,
    provider: matches.filter((u) => u.role === 'provider').length,
    company: matches.filter((u) => u.kind === 'company').length,
    suspended: matches.filter((u) => u.status === 'suspended').length,
  };
  const items = matches.filter((u) => (type === 'all' ? true : type === 'suspended' ? u.status === 'suspended' : type === 'company' ? u.kind === 'company' : u.role === type));
  return mockResponse({ items, counts }, 350);
}

export function getUser(id) {
  if (!USE_MOCKS) return api.get(`/admin/users/${id}`);
  const u = userRecord(id);
  if (!u) return Promise.reject(new ApiError('المستخدم غير موجود', 404));
  const row = userRow(u);
  const own = requests.filter((r) => (row.role === 'provider' ? r.providerId : r.customerId) === id);
  const got = reviews.filter((r) => r.providerId === id);
  const activity = [
    ...own.map((r) => ({ at: r.history?.at(-1)?.at ?? r.createdAt, text: `${r.status === 'completed' ? 'أكمل' : 'طلب'} «${r.title}»`, tone: r.status === 'completed' ? 'success' : 'info' })),
    ...reports.filter((r) => r.targetId === id).map((r) => ({ at: r.at, text: `استلم بلاغ «${r.reason}»`, tone: 'warning' })),
  ]
    .sort((a, b) => b.at.localeCompare(a.at))
    .slice(0, 4);
  return mockResponse(
    {
      ...row,
      categoryName: u.categoryName,
      area: u.area,
      completed: own.filter((r) => r.status === 'completed').length,
      rating: got.length ? Math.round((got.reduce((s, r) => s + r.stars, 0) / got.length) * 10) / 10 : null,
      reportsAgainst: reports.filter((r) => r.targetId === id).length,
      suspendReason: u.suspendReason ?? '',
      activity,
    },
    300,
  );
}

/** status: 'suspended' (needs a reason) | 'active'. */
export function setUserStatus(id, { status, reason = '' }) {
  if (!USE_MOCKS) return api.post(`/admin/users/${id}/status`, { status, reason });
  const u = userRecord(id);
  if (!u) return Promise.reject(new ApiError('المستخدم غير موجود', 404));
  if (status === 'suspended' && !reason) return Promise.reject(new ApiError('اختار سبب الإيقاف', 422));
  Object.assign(u, { status, suspendReason: status === 'suspended' ? reason : '' });
  return mockResponse(userRow(u), 500);
}

// A5 ------------------------------------------------------------------------
const REQUEST_GROUPS = {
  all: null,
  pending: ['pending'],
  accepted: ['accepted', 'in_progress', 'awaiting_confirmation', 'completed'],
  rejected: ['rejected', 'cancelled'],
};

export function listAllRequests({ tab = 'all', q = '' } = {}) {
  if (!USE_MOCKS) return api.get('/admin/requests', { params: { tab, q } });
  const term = q.trim().replace(/^#/, '');
  const matches = requests
    .map(enrich)
    .filter((r) => !term || String(r.number).includes(term) || r.title.includes(term) || r.customerName.includes(term) || r.providerName.includes(term))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const counts = Object.fromEntries(Object.entries(REQUEST_GROUPS).map(([k, g]) => [k, matches.filter((r) => !g || g.includes(r.status)).length]));
  const group = REQUEST_GROUPS[tab];
  return mockResponse({ items: matches.filter((r) => !group || group.includes(r.status)), counts }, 350);
}

export function getAdminRequest(id) {
  if (!USE_MOCKS) return api.get(`/admin/requests/${id}`);
  const r = requests.find((x) => x.id === id);
  if (!r) return Promise.reject(new ApiError('الطلب غير موجود', 404));
  return mockResponse({ ...enrich(r), reports: reports.filter((p) => p.context?.includes(`#${r.number}`)).length }, 300);
}

export function cancelRequestAsAdmin(id, { reason }) {
  if (!USE_MOCKS) return api.post(`/admin/requests/${id}/cancel`, { reason });
  const r = requests.find((x) => x.id === id);
  if (!r) return Promise.reject(new ApiError('الطلب غير موجود', 404));
  if (!ACTIVE_STATUSES.includes(r.status)) return Promise.reject(new ApiError('الطلب منتهي بالفعل', 409));
  if (!reason?.trim()) return Promise.reject(new ApiError('اكتب سبب الإلغاء', 422));
  Object.assign(r, { status: 'cancelled', cancelReason: reason.trim(), cancelledBy: 'admin' });
  r.history = [...(r.history ?? []), { status: 'cancelled', at: now() }];
  const text = `ألغت الإدارة طلب «${r.title}»`;
  notify('customer', r.customerId, 'cancelled', text, 'تم الإلغاء', { kind: 'request', id });
  notify('provider', r.providerId, 'cancelled', text, 'تم الإلغاء', { kind: 'request', id });
  return mockResponse(enrich(r), 500);
}

// A6 ------------------------------------------------------------------------
const PRIORITY_ORDER = { urgent: 0, medium: 1, low: 2 };
function reportRow(r) {
  return {
    ...r,
    reporterName: nameOf(r.reporterRole, r.reporterId),
    targetName: nameOf(r.targetRole, r.targetId),
    targetReports: reports.filter((x) => x.targetId === r.targetId).length,
    targetStatus: userRecord(r.targetId)?.status ?? 'active',
  };
}

export function listReports() {
  if (!USE_MOCKS) return api.get('/admin/reports');
  const items = reports
    .map(reportRow)
    .sort((a, b) => (a.status === 'resolved') - (b.status === 'resolved') || PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority] || a.at.localeCompare(b.at));
  return mockResponse(items, 350);
}

export function resolveReport(id, { note = '' } = {}) {
  if (!USE_MOCKS) return api.post(`/admin/reports/${id}/resolve`, { note });
  const r = reports.find((x) => x.id === id);
  if (!r) return Promise.reject(new ApiError('البلاغ غير موجود', 404));
  Object.assign(r, { status: 'resolved', adminNote: note, resolvedAt: now() });
  return mockResponse(reportRow(r), 500);
}
