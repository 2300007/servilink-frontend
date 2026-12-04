// Route paths. Names follow the screen inventory (02 - Developer Handoff/Screen Inventory).
export const PATHS = {
  landing: '/', // 01 Landing / M01
  login: '/login', // 02 Login / M03
  forgotPassword: '/forgot-password', // 02a / M04
  register: '/register', // R1–R5 / M08–M16  (?role=provider for the provider flow)
  findServices: '/services', // 04 Find Services / M21  (?q= & ?category=)
  providerPublic: '/providers/:providerId', // 05 Provider Profile — Public / M22
  requestForm: '/providers/:providerId/request', // 12 Request Form / M23
  aiAssistant: '/assistant', // 11 AI Assistant

  // Customer
  customerDashboard: '/customer', // 06 Customer Dashboard / M20
  myRequests: '/customer/requests', // 16 My Requests / M25
  customerRequest: '/customer/requests/:requestId', // 13 Request Details / M26
  rateRequest: '/customer/requests/:requestId/rate', // 15 Rating Form / M29
  customerMessages: '/customer/messages', // 10 Chat / M31–M32
  customerHistory: '/customer/history', // 14 History / M37
  customerNotifications: '/customer/notifications', // 22 Notifications / M34
  customerProfile: '/customer/profile', // 07 Customer Profile — View / M35
  customerProfileEdit: '/customer/profile/edit', // 18 Customer Profile — Edit / M36

  // Provider
  providerDashboard: '/provider', // 08 Provider Dashboard / M40
  incomingRequests: '/provider/requests', // 23 Incoming Requests / M41
  providerRequest: '/provider/requests/:requestId', // 13 (provider) / M42
  providerMessages: '/provider/messages', // 10b Chat (provider) / M46
  providerHistory: '/provider/history', // 14b History (provider)
  providerNotifications: '/provider/notifications', // 22b / M47
  providerProfileEditor: '/provider/profile', // 09 Provider Profile Editor
  providerProfilePreview: '/provider/profile/preview', // 19 Provider Profile — Preview
  providerVerification: '/provider/verification', // 21 Provider Verification Status / M45

  // Admin
  adminLogin: '/admin/login', // A0 Admin Login (+ A0b 2FA)
  adminDashboard: '/admin', // A1 Admin Dashboard
  adminVerifications: '/admin/verifications', // A2
  adminVerificationReview: '/admin/verifications/:providerId', // A3
  adminUsers: '/admin/users', // A4
  adminRequests: '/admin/requests', // A5
  adminReports: '/admin/reports', // A6
};

export const toProvider = (id) => `/providers/${id}`;
export const toRequestForm = (providerId) => `/providers/${providerId}/request`;
export const toFindServices = (params = {}) => {
  const qs = new URLSearchParams(Object.entries(params).filter(([, v]) => v)).toString();
  return qs ? `${PATHS.findServices}?${qs}` : PATHS.findServices;
};
export const toRegister = (role) => (role ? `${PATHS.register}?role=${role}` : PATHS.register);

// Role-aware helpers: customer and provider share several screens under their own prefix.
export const homeFor = (role) =>
  ({ customer: PATHS.customerDashboard, provider: PATHS.providerDashboard, admin: PATHS.adminDashboard })[role] ?? PATHS.landing;
export const toRequest = (id, role = 'customer') => `/${role}/requests/${id}`;
export const toRateRequest = (id) => `/customer/requests/${id}/rate`;
export const toMessages = (role = 'customer', conversationId) =>
  `/${role}/messages${conversationId ? `?c=${conversationId}` : ''}`;
export const toAdminReview = (providerId) => `/admin/verifications/${providerId}`;
