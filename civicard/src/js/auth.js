window.CIVICARD_AUTH = (() => {
  const USERS_KEY = 'civicard_users';
  const SESSION_KEY = 'civicard_session';
  const SESSION_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours

  function randomHex(bytes = 16) {
    const arr = new Uint8Array(bytes);
    crypto.getRandomValues(arr);
    return Array.from(arr, (b) => b.toString(16).padStart(2, '0')).join('');
  }

  async function hashPassword(password, salt) {
    const data = new TextEncoder().encode(`${salt}:${password}`);
    const digest = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
  }

  function loadUsers() {
    try {
      return JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
    } catch (_) {
      return [];
    }
  }

  function saveUsers(users) {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  }

  function createSession(user, remember = true) {
    const session = {
      token: randomHex(24),
      email: user.email,
      name: user.name,
      phone: user.phone,
      issuedAt: Date.now(),
      expiresAt: Date.now() + SESSION_TTL_MS
    };
    const storage = remember ? localStorage : sessionStorage;
    storage.setItem(SESSION_KEY, JSON.stringify(session));
    return session;
  }

  function getSession() {
    const raw = localStorage.getItem(SESSION_KEY) || sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    try {
      const session = JSON.parse(raw);
      if (!session.token || Date.now() > session.expiresAt) {
        clearSession();
        return null;
      }
      return session;
    } catch (_) {
      clearSession();
      return null;
    }
  }

  function clearSession() {
    localStorage.removeItem(SESSION_KEY);
    sessionStorage.removeItem(SESSION_KEY);
    localStorage.removeItem('civicard_auth_email');
  }

  async function register({ name, email, phone, password }) {
    const normalized = email.trim().toLowerCase();
    const users = loadUsers();
    if (users.some((u) => u.email === normalized)) {
      throw new Error('An account with this email already exists.');
    }
    const salt = randomHex(16);
    const passwordHash = await hashPassword(password, salt);
    const user = { name: name.trim(), email: normalized, phone, salt, passwordHash, createdAt: Date.now() };
    users.push(user);
    saveUsers(users);
    localStorage.setItem('civicard_user', JSON.stringify({ name: user.name, email: user.email, phone: user.phone }));
    localStorage.setItem('civicard_auth_email', user.email);
    return createSession(user, true);
  }

  async function login({ email, password, remember = true }) {
    const normalized = email.trim().toLowerCase();
    const users = loadUsers();
    const user = users.find((u) => u.email === normalized);
    if (!user) {
      throw new Error('Invalid email or password.');
    }
    const computed = await hashPassword(password, user.salt);
    if (computed !== user.passwordHash) {
      throw new Error('Invalid email or password.');
    }
    localStorage.setItem('civicard_user', JSON.stringify({ name: user.name, email: user.email, phone: user.phone }));
    if (remember) localStorage.setItem('civicard_auth_email', user.email);
    return createSession(user, remember);
  }

  async function resetPassword(email, newPassword) {
    const normalized = email.trim().toLowerCase();
    const users = loadUsers();
    const idx = users.findIndex((u) => u.email === normalized);
    if (idx === -1) {
      throw new Error('No account found with that email address.');
    }
    const salt = randomHex(16);
    users[idx].salt = salt;
    users[idx].passwordHash = await hashPassword(newPassword, salt);
    saveUsers(users);
    return true;
  }

  return { register, login, logout: clearSession, getSession, resetPassword };
})();
