import { api, mockResponse } from './apiClient.js';
import { USE_MOCKS } from './config.js';
import { categories, featuredCategoryIds } from './mock/categories.js';
import { providers } from './mock/providers.js';
import { locations } from './mock/locations.js';
import { requests, reviews } from './mock/db.js';
import { currentUser } from './session.js';

// Endpoint paths are placeholders: there is no API contract yet.
export function getCategories() {
  if (USE_MOCKS) return mockResponse(categories);
  return api.get('/categories');
}

export function getFeaturedCategories() {
  if (USE_MOCKS) return mockResponse(categories.filter((c) => featuredCategoryIds.includes(c.id)));
  return api.get('/categories', { params: { featured: true } });
}

// Public shape of a provider: rating comes from real customer reviews only.
export function withStats(p) {
  const own = reviews.filter((r) => r.providerId === p.id);
  const rating = own.length ? Math.round((own.reduce((s, r) => s + r.stars, 0) / own.length) * 10) / 10 : 0;
  return { ...p, verified: p.verification === 'verified', rating, reviews: own.length };
}

const areaName = (id) => locations.flatMap((g) => g.areas).find((a) => a.id === id)?.name ?? id;

export function getFeaturedProviders({ limit = 3 } = {}) {
  if (USE_MOCKS) return mockResponse(providers.map(withStats).filter((p) => p.verified).slice(0, limit));
  return api.get('/providers', { params: { featured: true, limit } });
}

/*
 * 04 Find Services: q (name, category or service), categoryId, area (area id), minRating, sort (relevance | rating | reviews).
 * Only active providers are listed (suspended accounts are hidden).
 */
export function searchProviders({ q = '', categoryId, area, minRating, sort = 'relevance' } = {}) {
  if (USE_MOCKS) {
    const needle = q.trim();
    let list = providers
      .filter((p) => p.status === 'active')
      .map(withStats)
      .filter(
        (p) =>
          (!categoryId || p.categoryId === categoryId) &&
          (!area || p.workAreas.includes(area)) &&
          (!minRating || p.rating >= Number(minRating)) &&
          (!needle || [p.name, p.categoryName, ...p.services].some((t) => t.includes(needle))),
      );
    if (sort === 'rating') list = [...list].sort((a, b) => b.rating - a.rating);
    if (sort === 'reviews') list = [...list].sort((a, b) => b.reviews - a.reviews);
    return mockResponse(list, 500);
  }
  return api.get('/providers', { params: { q, category: categoryId, area, minRating, sort } });
}

export function getProvider(id) {
  if (USE_MOCKS) {
    const p = providers.find((x) => x.id === id);
    if (!p) return mockResponse(null);
    // Privacy: phone/email only for the provider themself or a customer whose request they accepted.
    const u = currentUser();
    const contactVisible =
      (u?.role === 'provider' && u.id === id) ||
      (u?.role === 'customer' && requests.some((r) => r.customerId === u.id && r.providerId === id && ['accepted', 'in_progress', 'awaiting_confirmation', 'completed'].includes(r.status)));
    const { phone, email, documents, ...pub } = withStats(p);
    return mockResponse({
      ...pub,
      ...(contactVisible ? { phone, email } : {}),
      contactVisible,
      workAreaNames: p.workAreas.map(areaName),
      reviewList: reviews.filter((r) => r.providerId === id).sort((a, b) => b.at.localeCompare(a.at)),
    });
  }
  return api.get(`/providers/${id}`);
}

// Governorates with their areas, shaped for <Select>/<MultiSelect> option groups.
export async function getLocationOptions() {
  const data = USE_MOCKS ? await mockResponse(locations, 150) : await api.get('/locations');
  return data.map((g) => ({ label: g.name, options: g.areas.map((a) => ({ value: a.id, label: a.name })) }));
}

export { areaName };
