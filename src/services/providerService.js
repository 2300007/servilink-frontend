import { api, ApiError, mockResponse } from './apiClient.js';
import { USE_MOCKS } from './config.js';
import { currentUser } from './session.js';
import { CURRENT, reviews } from './mock/db.js';
import { providers } from './mock/providers.js';
import { categories } from './mock/categories.js';
import { locations } from './mock/locations.js';
import { normalizeDigits } from '../utils/validation.js';

// The signed-in provider's own profile (09 / 19 / 08 banner) and verification (21 / M45).
const now = () => new Date().toISOString();
const me = () => providers.find((p) => p.id === (currentUser()?.id ?? CURRENT.providerId));
const areaOf = (id) => {
  for (const g of locations) {
    const a = g.areas.find((x) => x.id === id);
    if (a) return a;
  }
  return null;
};

// «كمّل ملفك الشخصي»: five steps; the banner hides once all are done.
export function completeness(p) {
  const steps = [
    { key: 'photo', label: 'صورة شخصية', done: !!p.photo },
    { key: 'bio', label: 'نبذة عنك', done: !!p.bio?.trim() },
    { key: 'services', label: 'خدماتك', done: p.services?.length > 0 },
    { key: 'gallery', label: 'معرض الأعمال', done: p.gallery?.length > 0 },
    { key: 'verification', label: 'التوثيق', done: p.verification === 'verified' },
  ];
  const done = steps.filter((s) => s.done).length;
  return { steps, done, total: steps.length, percent: Math.round((done / steps.length) * 100) };
}

function view(p) {
  const own = reviews.filter((r) => r.providerId === p.id);
  const linkOf = (kind) => p.links?.find((l) => l.kind === kind || l.label === LINK_LABELS[kind])?.url ?? '';
  return {
    id: p.id,
    name: p.name,
    kind: p.kind ?? 'individual',
    commercialReg: p.commercialReg ?? '',
    teamSize: p.teamSize ?? 0,
    projects: p.projects ?? [],
    team: p.team ?? [],
    photo: p.photo ?? null,
    phone: p.phone,
    email: p.email ?? '',
    categoryId: p.categoryId,
    categoryName: p.categoryName,
    specialty: p.specialty ?? '',
    bio: p.bio ?? '',
    areaId: p.workAreas?.[0] ?? '',
    workAreas: p.workAreas ?? [],
    services: [...(p.services ?? [])],
    gallery: [...(p.gallery ?? [])],
    links: { facebook: linkOf('facebook'), instagram: linkOf('instagram'), website: linkOf('website'), whatsapp: linkOf('whatsapp') },
    verification: p.verification,
    certificates: p.documents?.certificates ?? [],
    rating: own.length ? Math.round((own.reduce((s, r) => s + r.stars, 0) / own.length) * 10) / 10 : 0,
    reviews: own.length,
    completeness: completeness(p),
  };
}

const LINK_LABELS = { facebook: 'فيسبوك', instagram: 'إنستجرام', website: 'موقع إلكتروني', whatsapp: 'واتساب' };

export function getMyProviderProfile() {
  if (USE_MOCKS) {
    const p = me();
    if (!p) return Promise.reject(new ApiError('الحساب غير موجود', 404));
    return mockResponse(view(p), 300);
  }
  return api.get('/provider/profile');
}

/** photo: File | null (remove) | undefined (keep). gallery: array of existing urls/null + new Files. */
export function updateMyProviderProfile(data) {
  if (USE_MOCKS) {
    const p = me();
    if (!p) return Promise.reject(new ApiError('الحساب غير موجود', 404));
    const category = categories.find((c) => c.id === data.categoryId);
    const primary = areaOf(data.areaId);
    Object.assign(p, {
      name: data.name.trim(),
      phone: normalizeDigits(data.phone).replace(/[\s-]/g, ''),
      email: data.email.trim(),
      categoryId: data.categoryId,
      categoryName: category?.name ?? p.categoryName,
      specialty: data.specialty.trim(),
      bio: data.bio.trim(),
      area: primary?.name ?? p.area,
      workAreas: [data.areaId, ...p.workAreas.filter((a) => a !== data.areaId)],
      services: data.services,
      gallery: data.gallery.map((g) => (g instanceof File ? URL.createObjectURL(g) : g)),
      links: Object.entries(data.links)
        .filter(([, url]) => url.trim())
        .map(([kind, url]) => ({ kind, label: LINK_LABELS[kind], url: url.trim() })),
    });
    if (data.photo === null) p.photo = null;
    else if (data.photo) p.photo = URL.createObjectURL(data.photo);
    return mockResponse(view(p), 700);
  }
  const form = new FormData();
  form.append('data', JSON.stringify({ ...data, photo: undefined, gallery: data.gallery.filter((g) => !(g instanceof File)) }));
  if (data.photo) form.append('photo', data.photo);
  if (data.photo === null) form.append('removePhoto', 'true');
  data.gallery.filter((g) => g instanceof File).forEach((f) => form.append('gallery', f));
  return api.put('/provider/profile', form);
}

export function getMyVerification() {
  if (USE_MOCKS) {
    const p = me();
    if (!p) return Promise.reject(new ApiError('الحساب غير موجود', 404));
    return mockResponse(
      {
        status: p.verification,
        submittedAt: p.submittedAt ?? null,
        decidedAt: p.verifiedAt ?? p.decidedAt ?? null,
        rejectReason: p.rejectReason ?? '',
        documents: p.documents ?? null,
      },
      300,
    );
  }
  return api.get('/provider/verification');
}

/** Re-upload after a rejection (or first upload): goes back to «قيد المراجعة». */
export function submitVerification({ idFront, idBack, certificates = [] }) {
  if (USE_MOCKS) {
    const p = me();
    const doc = (f) => ({ name: f.name, type: f.type });
    Object.assign(p, {
      verification: 'pending',
      submittedAt: now(),
      decidedAt: null,
      verifiedAt: null,
      rejectReason: '',
      documents: { idFront: doc(idFront), idBack: doc(idBack), certificates: certificates.map(doc) },
    });
    return mockResponse({ status: 'pending' }, 800);
  }
  const form = new FormData();
  form.append('idFront', idFront);
  form.append('idBack', idBack);
  certificates.forEach((f) => form.append('certificates', f));
  return api.post('/provider/verification', form);
}
