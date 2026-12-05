import { api, ApiError, mockResponse } from './apiClient.js';
import { USE_MOCKS } from './config.js';
import { currentUser } from './session.js';
import { providers } from './mock/providers.js';
import * as X from './mock/expansion.js';

/*
 * Rewards (30–35), Roadside (40–47), Community (50–56) and the admin sections A7–A17.
 * Endpoint paths are placeholders: there is no API contract yet.
 * `demo` lets the pages show their designed states: 'empty' | 'error'.
 */
const fail = async () => {
  await mockResponse(null, 400);
  throw new ApiError('تعذّر تحميل البيانات', 500);
};
const uid = (p) => `${p}${Math.random().toString(36).slice(2, 8)}`;

// ---------- Rewards ----------
export function levelFor(points) {
  const list = X.LEVELS;
  let i = 0;
  list.forEach((l, k) => points >= l.min && (i = k));
  const next = list[i + 1] ?? null;
  return { level: list[i], next, toNext: next ? next.min - points : 0, progress: next ? (points - list[i].min) / (next.min - list[i].min) : 1 };
}

export function getRewardsHome({ demo } = {}) {
  if (!USE_MOCKS) return api.get('/rewards');
  if (demo === 'error') return fail();
  if (demo === 'empty')
    return mockResponse({ wallet: { balance: 0, earned: 0, redeemed: 0, expiring: 0 }, ...levelFor(0), rewards: X.rewards, coupons: [], offers: X.partnerOffers, history: [] }, 400);
  return mockResponse(
    { wallet: { ...X.wallet }, ...levelFor(X.wallet.lifetime), rewards: X.rewards, coupons: X.coupons.filter((c) => c.status === 'active'), offers: X.partnerOffers, history: X.pointsHistory.slice(0, 4) },
    400,
  );
}

export function getReward(id) {
  if (!USE_MOCKS) return api.get(`/rewards/${id}`);
  const r = X.rewards.find((x) => x.id === id) ?? X.partnerOffers.map((o) => ({ ...o, partner: o.partner, kind: 'partner', validDays: 30, terms: ['حسب شروط الشريك'] })).find((x) => x.id === id);
  return mockResponse(r ? { ...r, balance: X.wallet.balance } : null, 300);
}

export async function redeemReward(id) {
  if (!USE_MOCKS) return api.post(`/rewards/${id}/redeem`);
  const r = X.rewards.find((x) => x.id === id) ?? X.partnerOffers.find((x) => x.id === id);
  if (!r || X.wallet.balance < r.points) {
    await mockResponse(null, 500);
    throw new ApiError('رصيد النقاط غير كافٍ', 422);
  }
  X.wallet.balance -= r.points;
  X.wallet.redeemed += r.points;
  const code = `SL-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;
  const coupon = { id: uid('cp'), title: r.title, code, expiresAt: new Date(Date.now() + (r.validDays ?? 30) * 864e5).toISOString(), status: 'active' };
  X.coupons.unshift(coupon);
  X.pointsHistory.unshift({ id: uid('ph'), at: new Date().toISOString(), kind: 'redeem', label: `استبدال: ${r.title}`, points: -r.points });
  return mockResponse({ coupon, balance: X.wallet.balance }, 600);
}

export function getPointsHistory({ kind = 'all' } = {}) {
  if (!USE_MOCKS) return api.get('/rewards/history', { params: { kind } });
  return mockResponse(X.pointsHistory.filter((h) => kind === 'all' || h.kind === kind), 300);
}

export function getCoupons() {
  if (!USE_MOCKS) return api.get('/rewards/coupons');
  return mockResponse({ coupons: X.coupons, offers: X.partnerOffers, balance: X.wallet.balance }, 300);
}

export function getLevels() {
  if (!USE_MOCKS) return api.get('/rewards/levels');
  return mockResponse({ levels: X.LEVELS, ...levelFor(X.wallet.lifetime), lifetime: X.wallet.lifetime }, 250);
}

// ---------- Roadside ----------
export const ROADSIDE_PROBLEMS = X.ROADSIDE_PROBLEMS;

export function findRoadsideProviders({ demo } = {}) {
  if (!USE_MOCKS) return api.get('/roadside/providers');
  if (demo === 'none') return mockResponse([], 700);
  return mockResponse(X.roadsideProviders, 700);
}

export async function sendRoadsideRequest(draft) {
  if (!USE_MOCKS) return api.post('/roadside/requests', draft);
  if (draft.demo === 'error') {
    await mockResponse(null, 600);
    throw new ApiError('تعذّر إرسال الطلب، جرّب تاني', 500);
  }
  const p = X.roadsideProviders.find((x) => x.id === draft.providerId);
  const u = currentUser();
  const now = new Date().toISOString();
  const req = {
    id: uid('rs'), number: `RS-${2100 + X.roadsideRequests.length}`, customerId: u?.id, customerName: u?.name ?? 'عميل', problem: draft.problem,
    providerId: p.id, providerName: p.name, location: draft.location, car: draft.car, notes: draft.notes, status: 'accepted', createdAt: now,
    etaMin: p.etaMin, cost: p.cost, history: [{ status: 'sent', at: now }, { status: 'accepted', at: now }],
  };
  X.roadsideRequests.unshift(req);
  return mockResponse(req, 700);
}

export function getRoadsideRequest(id) {
  if (!USE_MOCKS) return api.get(`/roadside/requests/${id}`);
  return mockResponse(X.roadsideRequests.find((r) => r.id === id) ?? null, 300);
}

export function advanceRoadside(id, status) {
  if (!USE_MOCKS) return api.post(`/roadside/requests/${id}/status`, { status });
  const r = X.roadsideRequests.find((x) => x.id === id);
  if (r) {
    r.status = status;
    r.history.push({ status, at: new Date().toISOString() });
  }
  return mockResponse(r, 300);
}

// ---------- Community ----------
export const POST_TYPES = X.POST_TYPES;
export const COMMUNITY_RULES = X.COMMUNITY_RULES;

const author = (id) => X.members.find((m) => m.id === id);
const withAuthor = (p) => ({
  ...p,
  author: p.sponsored ? { name: p.sponsor } : author(p.authorId),
  community: X.communities.find((c) => c.id === p.communityId),
  mentionProvider: p.mention ? providers.find((x) => x.id === p.mention) : null,
  comments: p.comments.map((c) => ({ ...c, author: author(c.authorId), mentionProvider: c.mention ? providers.find((x) => x.id === c.mention) : null })),
});

export function getFeed({ communityId, demo } = {}) {
  if (!USE_MOCKS) return api.get('/community/feed', { params: { communityId } });
  if (demo === 'error') return fail();
  const primary = X.communities.find((c) => c.primary);
  const cid = communityId ?? primary.id;
  const list = demo === 'empty' ? [] : X.posts.filter((p) => p.communityId === cid).map(withAuthor);
  return mockResponse({ community: X.communities.find((c) => c.id === cid), posts: list, joined: X.communities.filter((c) => c.joined) }, 400);
}

export function listCommunities({ q = '', joined } = {}) {
  if (!USE_MOCKS) return api.get('/community/communities', { params: { q, joined } });
  const t = q.trim();
  return mockResponse(X.communities.filter((c) => (!joined || c.joined) && (!t || c.name.includes(t) || c.area.includes(t))), 300);
}

export function getCommunity(id) {
  if (!USE_MOCKS) return api.get(`/community/communities/${id}`);
  const c = X.communities.find((x) => x.id === id);
  return mockResponse(c ? { ...c, rules: X.COMMUNITY_RULES, posts: X.posts.filter((p) => p.communityId === id).map(withAuthor), activeMembers: X.members.slice(0, 4) } : null, 300);
}

export function setJoined(id, joined) {
  if (!USE_MOCKS) return api.post(`/community/communities/${id}/${joined ? 'join' : 'leave'}`);
  const c = X.communities.find((x) => x.id === id);
  if (c) {
    c.joined = joined;
    c.members += joined ? 1 : -1;
  }
  return mockResponse(c, 250);
}

export function setPrimary(id) {
  if (!USE_MOCKS) return api.post(`/community/communities/${id}/primary`);
  X.communities.forEach((c) => (c.primary = c.id === id));
  return mockResponse(true, 200);
}

export function getPost(id) {
  if (!USE_MOCKS) return api.get(`/community/posts/${id}`);
  const p = X.posts.find((x) => x.id === id);
  return mockResponse(p ? withAuthor(p) : null, 300);
}

export function savePost({ id, communityId, type, body }) {
  if (!USE_MOCKS) return id ? api.put(`/community/posts/${id}`, { type, body }) : api.post('/community/posts', { communityId, type, body });
  if (id) {
    const p = X.posts.find((x) => x.id === id);
    Object.assign(p, { type, body });
    return mockResponse(p, 400);
  }
  const p = { id: uid('ps'), communityId, authorId: currentUser()?.id ?? 'c1', type, body, at: new Date().toISOString(), likes: 0, comments: [] };
  X.posts.unshift(p);
  return mockResponse(p, 500);
}

export function addComment(postId, body) {
  if (!USE_MOCKS) return api.post(`/community/posts/${postId}/comments`, { body });
  const p = X.posts.find((x) => x.id === postId);
  p.comments.push({ id: uid('cmt'), authorId: currentUser()?.id ?? 'c1', at: new Date().toISOString(), body });
  return mockResponse(withAuthor(p), 300);
}

export function reportPost(postId, { reason, details }) {
  if (!USE_MOCKS) return api.post(`/community/posts/${postId}/report`, { reason, details });
  const p = X.posts.find((x) => x.id === postId);
  X.moderationQueue.unshift({
    id: uid('mq'), postId, community: X.communities.find((c) => c.id === p?.communityId)?.name ?? '', reason, reporter: currentUser()?.name ?? 'عضو',
    at: new Date().toISOString(), status: 'open', excerpt: (p?.body ?? '').slice(0, 40) + '…',
  });
  return mockResponse(true, 400);
}

export function getMember(id) {
  if (!USE_MOCKS) return api.get(`/community/members/${id}`);
  const m = author(id);
  return mockResponse(m ? { ...m, posts: X.posts.filter((p) => p.authorId === id).map(withAuthor), communities: X.communities.filter((c) => c.joined) } : null, 300);
}

// ---------- Companies ----------
export async function requestQuote(providerId, data) {
  if (!USE_MOCKS) return api.post(`/providers/${providerId}/quotes`, data);
  return mockResponse({ id: uid('q'), ...data }, 600);
}

// ---------- Admin ----------
export function getRewardsOverview() {
  if (!USE_MOCKS) return api.get('/admin/rewards/overview');
  return mockResponse(
    { issued: 48200, redeemed: 21650, activeMembers: 3120, disputes: X.pointsTransactions.filter((t) => t.status === 'disputed').length, recent: X.pointsTransactions.slice(0, 4), levels: X.LEVELS },
    350,
  );
}
export const adminList = (key) => {
  const map = { rules: X.pointsRules, transactions: X.pointsTransactions, coupons: X.coupons, partners: X.partners, levels: X.LEVELS, redemptions: X.redemptions, categories: X.serviceCategories, communities: X.communities, moderation: X.moderationQueue, roadside: X.roadsideRequests };
  if (!USE_MOCKS) return api.get(`/admin/${key}`);
  return mockResponse(map[key].map((x) => ({ ...x })), 300);
};

export function toggleRule(id) {
  const r = X.pointsRules.find((x) => x.id === id);
  if (USE_MOCKS) r.active = !r.active;
  return USE_MOCKS ? mockResponse(r, 150) : api.post(`/admin/rewards/rules/${id}/toggle`);
}

export function adjustPoints({ user, points, reason }) {
  if (!USE_MOCKS) return api.post('/admin/rewards/adjust', { user, points, reason });
  X.pointsTransactions.unshift({ id: uid('pt'), user, kind: 'adjust', reason: `تعديل يدوي: ${reason}`, points, at: new Date().toISOString(), status: 'done' });
  return mockResponse(true, 400);
}

export function resolveDispute(id, decision) {
  if (!USE_MOCKS) return api.post(`/admin/rewards/disputes/${id}`, { decision });
  const t = X.pointsTransactions.find((x) => x.id === id);
  t.status = 'done';
  if (decision === 'approve') X.pointsTransactions.unshift({ id: uid('pt'), user: t.user, kind: 'adjust', reason: 'تسوية نزاع: نقاط خدمة مكتملة', points: 120, at: new Date().toISOString(), status: 'done' });
  return mockResponse(true, 400);
}

export function moderate(id, action) {
  if (!USE_MOCKS) return api.post(`/admin/moderation/${id}`, { action });
  const m = X.moderationQueue.find((x) => x.id === id);
  m.status = 'resolved';
  m.action = action;
  if (action === 'remove') {
    const i = X.posts.findIndex((p) => p.id === m.postId);
    if (i >= 0) X.posts.splice(i, 1);
  }
  return mockResponse(true, 300);
}

export function toggleCategory(id) {
  const c = X.serviceCategories.find((x) => x.id === id);
  if (USE_MOCKS) c.active = !c.active;
  return USE_MOCKS ? mockResponse(c, 150) : api.post(`/admin/categories/${id}/toggle`);
}
