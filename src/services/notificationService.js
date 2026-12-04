import { api, mockResponse } from './apiClient.js';
import { USE_MOCKS } from './config.js';
import { currentUser } from './session.js';
import { notifications } from './mock/db.js';

// 22 / 22b Notifications and the bell menus. Newest first.
const mine = (n, u = currentUser()) => u && n.role === u.role && n.userId === u.id;

export function listNotifications({ limit } = {}) {
  if (USE_MOCKS) {
    const list = notifications.filter((n) => mine(n)).sort((a, b) => b.at.localeCompare(a.at));
    return mockResponse(limit ? list.slice(0, limit) : list, 250);
  }
  return api.get('/notifications', { params: { limit } });
}

export function markNotificationRead(id) {
  if (USE_MOCKS) {
    const n = notifications.find((x) => x.id === id && mine(x));
    if (n) n.read = true;
    return mockResponse(null, 50);
  }
  return api.post(`/notifications/${id}/read`);
}

export function markAllNotificationsRead() {
  if (USE_MOCKS) {
    notifications.filter((n) => mine(n)).forEach((n) => (n.read = true));
    return mockResponse(null, 150);
  }
  return api.post('/notifications/read-all');
}
