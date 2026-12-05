import { toAdminReview, toCommunityPost, toMessages, toRequest, toRoadsideTrack, PATHS } from '../routes/paths.js';

// Where a notification leads, per role.
export function notificationLink(n, role) {
  const { kind, id } = n.link ?? {};
  if (kind === 'request') {
    if (role === 'admin') return PATHS.adminRequests;
    return toRequest(id, role) + (n.type === 'accepted' ? '?view=accepted' : '');
  }
  if (kind === 'chat') return toMessages(role, id);
  if (kind === 'verification') return toAdminReview(id);
  if (kind === 'report') return PATHS.adminReports;
  if (kind === 'points') return PATHS.pointsHistory;
  if (kind === 'reward') return PATHS.coupons;
  if (kind === 'community') return toCommunityPost(id);
  if (kind === 'roadside') return toRoadsideTrack(id);
  return null;
}
