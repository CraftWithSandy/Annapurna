const STORAGE_KEYS = {
  currentUser: 'annapurna_current_user',
  donations: 'annapurna_donations',
  activeDonation: 'annapurna_active_donation',
  completedDeliveries: 'annapurna_completed_deliveries',
  authUsers: 'annapurna_auth_users'
};

const ROLE_LABELS = {
  giver: 'Giver',
  driver: 'Driver',
  admin: 'Admin'
};

function getJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (error) {
    return fallback;
  }
}

function saveJson(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function getAuthUsers() {
  return getJson(STORAGE_KEYS.authUsers, []);
}

function saveAuthUsers(users) {
  saveJson(STORAGE_KEYS.authUsers, users);
}

function ensureDefaultAuthUsers() {
  const users = getAuthUsers();

  if (users.length) {
    return;
  }

  saveAuthUsers([
    { role: 'giver', username: 'giver', password: 'giver123' },
    { role: 'driver', username: 'driver', password: 'driver123' },
    { role: 'admin', username: 'admin', password: 'admin123' }
  ]);
}

function findAuthUser(role, username) {
  return getAuthUsers().find((user) => user.role === role && user.username.toLowerCase() === username.toLowerCase()) || null;
}

function registerAuthUser(role, username, password) {
  const users = getAuthUsers();
  const normalizedUsername = username.trim();

  if (!normalizedUsername || !password) {
    return { ok: false, message: 'Fill all registration fields.' };
  }

  if (users.some((user) => user.role === role && user.username.toLowerCase() === normalizedUsername.toLowerCase())) {
    return { ok: false, message: 'An account already exists for this role and username.' };
  }

  users.push({ role, username: normalizedUsername, password });
  saveAuthUsers(users);
  return { ok: true, message: 'Account created successfully.' };
}

function updateAuthPassword(role, username, newPassword) {
  const users = getAuthUsers();
  const index = users.findIndex((user) => user.role === role && user.username.toLowerCase() === username.trim().toLowerCase());

  if (index === -1) {
    return { ok: false, message: 'No matching account found.' };
  }

  users[index].password = newPassword;
  saveAuthUsers(users);
  return { ok: true, message: 'Password updated successfully.' };
}

function goHome() {
  localStorage.removeItem(STORAGE_KEYS.currentUser);
  window.location.href = 'login.html';
}

function getCurrentUser() {
  return getJson(STORAGE_KEYS.currentUser, null);
}

function getDonations() {
  return getJson(STORAGE_KEYS.donations, []);
}

function saveDonations(donations) {
  saveJson(STORAGE_KEYS.donations, donations);
}

function getActiveDonation() {
  return getJson(STORAGE_KEYS.activeDonation, null);
}

function setActiveDonation(donation) {
  saveJson(STORAGE_KEYS.activeDonation, donation);
}

function clearActiveDonation() {
  localStorage.removeItem(STORAGE_KEYS.activeDonation);
}

function getCompletedDeliveries() {
  return getJson(STORAGE_KEYS.completedDeliveries, []);
}

function saveCompletedDeliveries(deliveries) {
  saveJson(STORAGE_KEYS.completedDeliveries, deliveries);
}

function updateDonationStatus(id, status) {
  const donations = getDonations();
  const updated = donations.map((item) => {
    if (String(item.id) !== String(id)) {
      return item;
    }
    return { ...item, status };
  });

  saveDonations(updated);
  return updated.find((item) => String(item.id) === String(id)) || null;
}

function getCurrentRoleLabel() {
  const user = getCurrentUser();
  if (!user || !ROLE_LABELS[user.role]) {
    return '';
  }
  return ROLE_LABELS[user.role];
}

function requireRole(role, redirectTo) {
  const user = getCurrentUser();
  if (!user || user.role !== role) {
    window.location.href = redirectTo || 'login.html';
    return false;
  }
  return true;
}

function escapeHtml(value) {
  if (value === null || value === undefined) {
    return '';
  }

  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function formatDateTime(value) {
  if (!value) {
    return '';
  }

  try {
    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) {
      return String(value);
    }
    return parsed.toLocaleString();
  } catch (error) {
    return String(value);
  }
}

function countByStatus(status) {
  return getDonations().filter((item) => item.status === status).length;
}

function createDonationId() {
  return `${Date.now()}_${Math.floor(Math.random() * 1000000)}`;
}

ensureDefaultAuthUsers();