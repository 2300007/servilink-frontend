// The signed-in user as stored by AuthContext (mocks use it to scope data to "me").
const USER_KEY = 'servilink.user';

export function currentUser() {
  const raw = window.localStorage.getItem(USER_KEY) ?? window.sessionStorage.getItem(USER_KEY);
  try {
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}
