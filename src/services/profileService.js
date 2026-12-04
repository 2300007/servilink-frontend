import { api, ApiError, mockResponse } from './apiClient.js';
import { USE_MOCKS } from './config.js';
import { currentUser } from './session.js';
import { CURRENT, customers, requests } from './mock/db.js';
import { locations } from './mock/locations.js';
import { ACTIVE_STATUSES } from '../utils/requestStatus.js';
import { normalizeDigits } from '../utils/validation.js';

// 07 / 18 / M35 / M36: the signed-in customer's own profile.
const areaByName = (name) => {
  for (const g of locations) {
    const a = g.areas.find((x) => x.name === name || x.id === name);
    if (a) return { areaId: a.id, areaLabel: `${a.name}، ${g.name}` };
  }
  return { areaId: '', areaLabel: name ?? '' };
};

const meCustomer = () => customers.find((c) => c.id === (currentUser()?.id ?? CURRENT.customerId));

function view(c) {
  const mine = requests.filter((r) => r.customerId === c.id);
  return {
    id: c.id,
    name: c.name,
    phone: c.phone,
    email: c.email,
    gender: c.gender,
    birthDate: c.birthDate,
    photo: c.photo ?? null,
    joinedAt: c.joinedAt,
    ...areaByName(c.area),
    stats: {
      completed: mine.filter((r) => r.status === 'completed').length,
      active: mine.filter((r) => ACTIVE_STATUSES.includes(r.status)).length,
      reviews: mine.filter((r) => r.rating).length,
    },
  };
}

export function getMyProfile() {
  if (USE_MOCKS) {
    const c = meCustomer();
    if (!c) return Promise.reject(new ApiError('الحساب غير موجود', 404));
    return mockResponse(view(c), 300);
  }
  return api.get('/me/profile');
}

/** photo: File to upload, null to remove, undefined to keep. */
export function updateMyProfile({ name, phone, email, gender, birthDate, areaId, photo }) {
  if (USE_MOCKS) {
    const c = meCustomer();
    if (!c) return Promise.reject(new ApiError('الحساب غير موجود', 404));
    const area = locations.flatMap((g) => g.areas).find((a) => a.id === areaId);
    Object.assign(c, {
      name: name.trim(),
      phone: normalizeDigits(phone).replace(/[\s-]/g, ''),
      email: email.trim(),
      gender,
      birthDate,
      area: area?.name ?? c.area,
    });
    if (photo === null) c.photo = null;
    else if (photo) c.photo = URL.createObjectURL(photo);
    return mockResponse(view(c), 600);
  }
  const form = new FormData();
  Object.entries({ name, phone, email, gender, birthDate, areaId }).forEach(([k, v]) => form.append(k, v ?? ''));
  if (photo) form.append('photo', photo);
  if (photo === null) form.append('removePhoto', 'true');
  return api.put('/me/profile', form);
}
