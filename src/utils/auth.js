import {
  STORAGE_KEYS,
  DEFAULT_TIME_SLOTS,
  formatDoctorName,
  generateId,
  getISODate,
  readStorage,
  removeStorage,
  writeStorage,
} from './localStorage';

const AVATAR_COLORS = ['#0d9488', '#0f2942', '#0284c7', '#0891b2', '#0f766e', '#1e3a5f', '#0369a1'];

export function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email).trim());
}

export function getAllUsers() {
  return readStorage(STORAGE_KEYS.USERS, []);
}

export function getRegisteredDoctors() {
  return getAllUsers().filter((u) => u.role === 'doctor');
}

export function getCurrentSession() {
  return readStorage(STORAGE_KEYS.CURRENT_SESSION, null);
}

export function registerUser(payload) {
  const users = getAllUsers();
  const normalizedEmail = payload.email.trim().toLowerCase();

  if (users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
    return {
      ok: false,
      error: 'An account with this email address already exists. Please log in instead.',
    };
  }

  const isDoctor = payload.role === 'doctor';
  const newUser = {
    id: generateId(isDoctor ? 'doc' : 'pat'),
    name: isDoctor ? formatDoctorName(payload.name) : payload.name.trim(),
    email: normalizedEmail,
    phone: payload.phone.trim(),
    password: payload.password,
    role: payload.role,
    createdAt: new Date().toISOString(),
    ...(isDoctor
      ? {
          specialization: payload.specialization,
          experience: String(payload.experience).trim(),
          qualification: payload.qualification.trim(),
          bio: `${formatDoctorName(payload.name)} is a dedicated ${payload.specialization} specialist providing patient-centered care at CARESOFT.`,
          avatarColor: AVATAR_COLORS[users.length % AVATAR_COLORS.length],
        }
      : {
          age: String(payload.age).trim(),
          gender: payload.gender,
        }),
  };

  const nextUsers = [...users, newUser];
  writeStorage(STORAGE_KEYS.USERS, nextUsers);

  // Give newly registered doctors a starter set of available dates so they can be discovered immediately
  if (isDoctor) {
    const availability = readStorage(STORAGE_KEYS.DOCTOR_AVAILABILITY, {});
    const starterDates = {};
    const today = new Date();
    for (let i = 1; i <= 7; i += 1) {
      const d = new Date(today);
      d.setDate(today.getDate() + i);
      starterDates[getISODate(d)] = {
        status: 'available',
        slots: [...DEFAULT_TIME_SLOTS],
      };
    }
    availability[newUser.id] = starterDates;
    writeStorage(STORAGE_KEYS.DOCTOR_AVAILABILITY, availability);
  }

  return { ok: true, user: newUser };
}

export function loginUser(email, password) {
  const users = getAllUsers();
  const normalizedEmail = email.trim().toLowerCase();
  const user = users.find((u) => u.email.toLowerCase() === normalizedEmail);

  if (!user) {
    return {
      ok: false,
      code: 'NOT_FOUND',
      error: 'No account found with that email address. Please register to create a new CARESOFT account.',
    };
  }

  if (user.password !== password) {
    return {
      ok: false,
      code: 'WRONG_PASSWORD',
      error: 'Incorrect password. Please double-check your credentials and try again.',
    };
  }

  const session = {
    userId: user.id,
    role: user.role,
    email: user.email,
    name: user.name,
    loggedInAt: new Date().toISOString(),
  };

  writeStorage(STORAGE_KEYS.CURRENT_SESSION, session);
  return { ok: true, user, session };
}

export function logoutUser() {
  removeStorage(STORAGE_KEYS.CURRENT_SESSION);
}

export function updateUserProfile(userId, updates) {
  const users = getAllUsers();
  const idx = users.findIndex((u) => u.id === userId);
  if (idx === -1) return { ok: false, error: 'User not found.' };

  const current = users[idx];
  const updatedUser = {
    ...current,
    ...updates,
    id: current.id,
    role: current.role,
    email: current.email,
    name:
      current.role === 'doctor' && updates.name
        ? formatDoctorName(updates.name)
        : (updates.name ?? current.name),
  };

  const nextUsers = [...users];
  nextUsers[idx] = updatedUser;
  writeStorage(STORAGE_KEYS.USERS, nextUsers);

  const session = getCurrentSession();
  if (session && session.userId === userId) {
    writeStorage(STORAGE_KEYS.CURRENT_SESSION, {
      ...session,
      name: updatedUser.name,
    });
  }

  return { ok: true, user: updatedUser };
}

export function resetDemoPassword(email, newPassword) {
  const users = getAllUsers();
  const normalizedEmail = email.trim().toLowerCase();
  const idx = users.findIndex((u) => u.email.toLowerCase() === normalizedEmail);
  if (idx === -1) {
    return { ok: false, error: 'No registered account matches this email address.' };
  }
  const nextUsers = [...users];
  nextUsers[idx] = { ...nextUsers[idx], password: newPassword };
  writeStorage(STORAGE_KEYS.USERS, nextUsers);
  return { ok: true };
}
