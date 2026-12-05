import { api, ApiError, mockResponse } from './apiClient.js';
import { USE_MOCKS } from './config.js';
import { normalizeDigits } from '../utils/validation.js';
import { CURRENT, customers } from './mock/db.js';
import { providers } from './mock/providers.js';

// Mock sign-in always lands on the demo accounts so every screen has data.
function mockUser(role, identifier) {
  // Demo: a provider identifier that starts with «company» signs in as the company account (08c / 09c).
  const companyDemo = role === 'provider' && /^company/i.test(identifier);
  const rec =
    role === 'provider'
      ? providers.find((p) => p.id === (companyDemo ? 'p7' : CURRENT.providerId))
      : customers.find((c) => c.id === CURRENT.customerId);
  return { id: rec.id, name: rec.name, role, identifier, kind: rec.kind ?? 'individual' };
}

// Endpoint paths are placeholders: there is no API contract yet.
// Open decision (dev notes, 02 Login): sign-in by email, phone or both. The field accepts both for now.
export async function login({ identifier, password, role }) {
  const payload = { identifier: normalizeDigits(identifier.trim()), password, role };

  if (USE_MOCKS) {
    // Mock rule: any password of 8+ characters signs in; anything shorter fails like a wrong password.
    if (password.length < 8) {
      await mockResponse(null, 600);
      throw new ApiError('البيانات غير صحيحة', 401);
    }
    return mockResponse(
      {
        token: `mock-token-${role}`,
        user: mockUser(role, payload.identifier),
      },
      600,
    );
  }

  return api.post('/auth/login', payload);
}

export function logout() {
  if (USE_MOCKS) return mockResponse(null, 0);
  return api.post('/auth/logout');
}

// ---------- Forgot password (02a → 02b → 02c) ----------
// Mock rules: any valid identifier gets a code; any 6-digit code except 000000 is accepted.

export function requestPasswordReset({ identifier }) {
  const payload = { identifier: normalizeDigits(identifier.trim()) };
  if (USE_MOCKS) return mockResponse({ sent: true, resendAfter: 60 }, 600);
  return api.post('/auth/password/forgot', payload);
}

export async function verifyResetCode({ identifier, code }) {
  if (USE_MOCKS) {
    if (code === '000000') {
      await mockResponse(null, 600);
      throw new ApiError('الرمز غير صحيح', 422);
    }
    return mockResponse({ resetToken: 'mock-reset-token' }, 600);
  }
  return api.post('/auth/password/verify', { identifier: normalizeDigits(identifier.trim()), code });
}

export function resetPassword({ resetToken, password }) {
  if (USE_MOCKS) return mockResponse({ ok: true }, 600);
  return api.post('/auth/password/reset', { resetToken, password });
}

// ---------- Register (R1–R5 / M08–M16) ----------
// Sent as multipart/form-data because the provider flow includes ID images and certificates.
// Mock rule: phone 01000000000 is "already registered" (to test the error path).
export async function register(data) {
  const form = new FormData();
  Object.entries(data).forEach(([key, value]) => {
    if (value == null || value === '') return;
    if (Array.isArray(value)) value.forEach((v) => form.append(`${key}[]`, v));
    else form.append(key, value);
  });

  if (USE_MOCKS) {
    await mockResponse(null, 800);
    if (normalizeDigits(data.phone) === '01000000000') {
      throw new ApiError('رقم الهاتف مسجّل بالفعل', 409, { field: 'phone' });
    }
    return { ok: true };
  }
  return api.post('/auth/register', form);
}
